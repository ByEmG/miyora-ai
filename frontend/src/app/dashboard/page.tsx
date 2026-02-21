"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WeeklyReport from "@/components/WeeklyReport";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ScanResult {
  acne: number;
  dark_spots: number;
  oiliness: number;
  pores: number;
}

interface Report {
  id: string;
  report: string;
  week_number: number;
  scan_results: ScanResult;
  previous_scan_results: ScanResult;
  changes: Record<string, string>;
  created_at: string;
}

interface Diagnostic {
  id: string;
  recommendation: string;
  created_at: string;
  scan_acne: string | null;
  scan_dark_spots: string | null;
  scan_oiliness: string | null;
  scan_pores: string | null;
}

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [diagnostics, setDiagnostics] = useState<Diagnostic[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "reports" | "settings">("overview");

  useEffect(() => {
    const email = sessionStorage.getItem("miyora_email");
    if (!email) {
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/user-history/${encodeURIComponent(email)}`)
      .then((res) => res.json())
      .then((data) => {
        setReports(data.weekly_reports || []);
        setDiagnostics(data.diagnostics || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const latestReport = reports[0];
  const totalWeeks = reports.length;

  // Calculate next scan day (next Sunday)
  const now = new Date();
  const daysUntilSunday = (7 - now.getDay()) % 7 || 7;

  // Build trend data from reports
  const trendData = reports
    .slice()
    .reverse()
    .map((r) => ({
      week: r.week_number,
      ...r.scan_results,
    }));

  return (
    <main className="bg-black min-h-screen">
      {/* Header */}
      <nav className="border-b border-gold/10 px-6 md:px-12 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-gold text-xl tracking-[0.3em] font-light"
        >
          MIYORA AI
        </Link>
        <div className="flex items-center gap-6">
          {(["overview", "reports", "settings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`font-mono text-[10px] tracking-widest uppercase transition-colors ${
                activeTab === tab ? "text-gold" : "text-muted-grey hover:text-cream"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {loading ? (
          <div className="text-center py-20">
            <p className="font-mono text-xs text-muted-grey">Loading your data...</p>
          </div>
        ) : activeTab === "overview" ? (
          <>
            {/* Dashboard Header */}
            <div className="mb-12">
              <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-2">
                Dashboard
              </p>
              <h1 className="font-heading text-3xl md:text-4xl text-cream font-light">
                Your Skin Intelligence
              </h1>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              <div className="card-dark text-center">
                <p className="font-heading text-3xl text-gold">{totalWeeks}</p>
                <p className="font-mono text-[10px] text-muted-grey mt-1">Weeks Tracked</p>
              </div>
              <div className="card-dark text-center">
                <p className="font-heading text-3xl text-gold">{diagnostics.length}</p>
                <p className="font-mono text-[10px] text-muted-grey mt-1">Consultations</p>
              </div>
              <div className="card-dark text-center">
                <p className="font-heading text-3xl text-gold">{daysUntilSunday}</p>
                <p className="font-mono text-[10px] text-muted-grey mt-1">Days to Next Scan</p>
              </div>
              <div className="card-dark text-center">
                <p className="font-heading text-3xl text-gold">
                  {latestReport ? `W${latestReport.week_number}` : "--"}
                </p>
                <p className="font-mono text-[10px] text-muted-grey mt-1">Latest Report</p>
              </div>
            </div>

            {/* Trend Chart (text-based) */}
            {trendData.length > 0 && (
              <div className="card-dark mb-8">
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Skin Condition Trends
                </p>
                <div className="space-y-4">
                  {(["acne", "dark_spots", "oiliness", "pores"] as const).map(
                    (metric) => (
                      <div key={metric}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-mono text-[10px] text-cream/60 capitalize">
                            {metric.replace("_", " ")}
                          </p>
                          <p className="font-mono text-[10px] text-gold">
                            {trendData[trendData.length - 1]?.[metric] ?? "--"}
                          </p>
                        </div>
                        <div className="h-2 bg-gold/5 relative">
                          <div className="flex h-full gap-px">
                            {trendData.map((d, i) => {
                              const val = d[metric] ?? 0;
                              return (
                                <div
                                  key={i}
                                  className="flex-1 bg-gold/30 relative"
                                  style={{ opacity: 0.3 + (val / 100) * 0.7 }}
                                  title={`Week ${d.week}: ${val}`}
                                >
                                  <div
                                    className="absolute bottom-0 left-0 right-0 bg-gold"
                                    style={{ height: `${Math.min(val, 100)}%` }}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
                <div className="flex items-center justify-between mt-3">
                  <p className="font-mono text-[10px] text-muted-grey">
                    Week {trendData[0]?.week}
                  </p>
                  <p className="font-mono text-[10px] text-muted-grey">
                    Week {trendData[trendData.length - 1]?.week}
                  </p>
                </div>
              </div>
            )}

            {/* Latest Report */}
            {latestReport && (
              <div className="mb-8">
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Latest Weekly Report
                </p>
                <WeeklyReport
                  report={latestReport.report}
                  weekNumber={latestReport.week_number}
                  changes={latestReport.changes}
                />
              </div>
            )}

            {/* Empty state */}
            {reports.length === 0 && diagnostics.length === 0 && (
              <div className="card-dark text-center py-12">
                <h2 className="font-heading text-2xl text-cream mb-4">
                  No data yet
                </h2>
                <p className="font-mono text-xs text-muted-grey mb-6">
                  Complete your first consultation to start tracking your skin
                  journey.
                </p>
                <Link href="/quiz" className="btn-primary">
                  Begin Your Consultation
                </Link>
              </div>
            )}
          </>
        ) : activeTab === "reports" ? (
          <>
            <div className="mb-8">
              <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-2">
                History
              </p>
              <h1 className="font-heading text-3xl text-cream font-light">
                Weekly Reports
              </h1>
            </div>
            <div className="space-y-6">
              {reports.map((r) => (
                <WeeklyReport
                  key={r.id}
                  report={r.report}
                  weekNumber={r.week_number}
                  changes={r.changes}
                />
              ))}
              {reports.length === 0 && (
                <p className="font-mono text-xs text-muted-grey text-center py-12">
                  No weekly reports yet. Your first report will appear after your
                  second scan.
                </p>
              )}
            </div>
          </>
        ) : (
          /* Settings Tab */
          <>
            <div className="mb-8">
              <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase mb-2">
                Account
              </p>
              <h1 className="font-heading text-3xl text-cream font-light">
                Settings
              </h1>
            </div>
            <div className="space-y-6">
              <div className="card-dark">
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Subscription
                </p>
                <p className="font-mono text-xs text-cream/70 mb-4">
                  Manage your subscription tier and billing details.
                </p>
                <Link href="/pricing" className="btn-secondary text-xs inline-block">
                  Manage Subscription
                </Link>
              </div>
              <div className="card-dark">
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Notifications
                </p>
                <p className="font-mono text-xs text-cream/70">
                  Weekly scan reminders are sent every Sunday at 9:00 AM.
                </p>
              </div>
              <div className="card-dark">
                <p className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase mb-4">
                  Data & Privacy
                </p>
                <p className="font-mono text-xs text-cream/70">
                  Your scan images are processed instantly and never stored. Only
                  anonymised skin metrics are saved to track your progress.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
