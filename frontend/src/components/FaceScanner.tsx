"use client";

import { useRef, useState, useCallback, useEffect } from "react";

interface FaceScannerProps {
  onCapture: (imageBlob: Blob) => void;
  onSkip: () => void;
}

export default function FaceScanner({ onCapture, onSkip }: FaceScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const startCamera = useCallback(async () => {
    try {
      setIsLoading(true);
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsLoading(false);
    } catch {
      setCameraError(
        "Camera access denied. Please allow camera access or skip this step."
      );
      setIsLoading(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror the image for selfie view
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          setCapturedBlob(blob);
          setCapturedImage(canvas.toDataURL("image/jpeg", 0.9));
          stopCamera();
        }
      },
      "image/jpeg",
      0.9
    );
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedBlob(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedBlob) {
      onCapture(capturedBlob);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Camera / Preview */}
      <div className="relative aspect-[3/4] bg-black border border-gold/20 overflow-hidden mb-6">
        {/* Oval guide overlay */}
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
          <div
            className="w-[65%] h-[75%] border-2 border-gold/40 rounded-[50%]"
            style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)" }}
          />
        </div>

        {cameraError ? (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <p className="font-mono text-xs text-muted-grey text-center leading-relaxed">
              {cameraError}
            </p>
          </div>
        ) : capturedImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={capturedImage}
            alt="Captured face"
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <p className="font-mono text-xs text-muted-grey">
                  Starting camera...
                </p>
              </div>
            )}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }}
            />
          </>
        )}
      </div>

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Controls */}
      {!capturedImage ? (
        <div className="flex flex-col gap-3">
          <button
            onClick={handleCapture}
            disabled={!!cameraError || isLoading}
            className={`btn-primary w-full text-center ${
              cameraError || isLoading ? "opacity-30 cursor-not-allowed" : ""
            }`}
          >
            Capture
          </button>
          <button
            onClick={onSkip}
            className="font-mono text-xs text-muted-grey hover:text-cream text-center py-2 transition-colors"
          >
            Skip scan — use quiz answers only
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button onClick={handleRetake} className="btn-secondary flex-1 text-center">
            Retake
          </button>
          <button onClick={handleConfirm} className="btn-primary flex-1 text-center">
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}
