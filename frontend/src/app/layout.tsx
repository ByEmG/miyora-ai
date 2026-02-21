import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Miyora AI — Intelligence-Driven Skincare",
  description:
    "Your skin is unique. Your routine should be too. AI-powered skin analysis and personalised skincare consultations.",
  keywords: ["skincare", "AI", "skin analysis", "personalised routine"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-cream min-h-screen">{children}</body>
    </html>
  );
}
