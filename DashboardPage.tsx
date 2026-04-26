import { useEffect, useState, useCallback } from "react";
import { clearToken } from "@/lib/auth";

interface Props {
  onLogout: () => void;
}

interface PendingCaptain {
  id: number;
  name: string;
  phone: string;
  status: string;
  verified: boolean;
}

const BASE = import.meta.env.BASE_URL;

async function fetchDrivers(): Promise<PendingCaptain[]> {
  try {
    const res = await fetch(`${BASE}drivers`);
    const data: PendingCaptain[] = await res.json();
    return data.filter((d) => d.status !== "approved");
  } catch {
    return [];
  }
}

const GOLD = "#D4AF37";
const GOLD_LIGHT = "#E5C46A";
const CARD_BG = "rgba(20,16,4,0.85)";
const BORDER = "rgba(212,175,55,0.18)";

const STATS = [
  { label: "Total Customers", value: "1,248", icon: "👤", delta: "+12 today" },
  { label: "Active Captains", value: "86", icon: "🚗", delta: "34 online" },
  { label: "Trips Today", value: "427", icon: "📍", delta: "↑ 18% vs yesterday" },
  { label: "Revenue (JOD)", value: "8,340", icon: "💰", delta: "This month" },
];

const RECENT_TRIPS = [
  { id: "#T-9021", customer: "Ahmad Al-Khalil", captain: "Nour Qasim", from: "Amman / 7th Circle", to: "Queen Alia Airport", fare: "18.50 JOD", status: "Completed" },
  { id: "#T-9020", customer: "Sara Mansour", captain: "Khaled Issa", from: "Zarqa / Downtown", to: "Mecca Mall", fare: "9.00 JOD", status: "Completed" },
  { id: "#T-9019", customer: "Omar Haddad", captain: "Bilal Nasser", from: "Aqaba / Beach", to: "Wadi Rum Gate", fare: "42.00 JOD", status: "In Progress" },
  { id: "#T-9018", customer: "Rania Tabbaa", captain: "—", from: "Irbid / University", to: "Amman / Abdali", fare: "—", status: "Searching" },
  { id: "#T-9017", customer: "Faisal Al-Rashid", captain: "Majid Saleh", from: "Amman / 4th Circle", to: "Dabouq", fare: "6.50 JOD", status: "Cancelled" },
];


function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    Completed: { bg: "rgba(22,163,74,0.15)", text: "#4ade80" },
    "In Progress": { bg: "rgba(234,179,8,0.15)", text: "#fbbf24" },
    Searching: { bg: "rgba(99,102,241,0.15)", text: "#a5b4fc" },
    Cancelled: { bg: "rgba(239,68,68,0.12)", text: "#fca5a5" },
  };
  const c = colors[status] ?? { bg: "rgba(255,255,255,0.05)", text: "#ccc" };
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        padding: "3px 10px",
        borderRadius: "999px",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.3px",
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}

export default function DashboardPage({ onLogout }: Props) {
  const [pending, setPending] = useState<PendingCaptain[]>([]);

  const refresh = useCallback(() => {
    fetchDrivers().then(setPending);
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    const iv = window.setInterval(refresh, 4000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(iv);
    };
  }, [refresh]);

  const approveCaptain = async (id: number) => {
    await fetch(`${BASE}approve-driver/${id}`, { method: "POST" });
    refresh();
  };

  const rejectCaptain = async (d: PendingCaptain) => {
    if (!confirm(`رفض الكابتن ${d.name}؟`)) return;
    await fetch(`${BASE}reject-driver/${d.id}`, { method: "POST" });
    refresh();
  };

  const handleExport = () => {
    window.open(`${BASE}export`, "_blank");
  };

  const handleLogout = () => {
    clearToken();
    onLogout();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080600",
        fontFamily: "'Inter', sans-serif",
        color: "#f0e8c0",
      }}
    >
      {/* Top Nav */}
      <nav
        style={{
          background: "rgba(10,8,0,0.95)",
          borderBottom: "1px solid " + BORDER,
          padding: "0 28px",
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          backdropFilter: "blur(10px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "rgba(212,175,55,0.12)",
              border: "1px solid rgba(212,175,55,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="2" strokeLinecap="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <span style={{ fontSize: "15px", fontWeight: 700, color: GOLD, letterSpacing: "3px" }}>NASHMI</span>
            <span style={{ fontSize: "10px", color: "rgba(212,175,55,0.45)", letterSpacing: "2px", marginLeft: "8px", textTransform: "uppercase" }}>Admin</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontSize: "12px", color: "rgba(212,175,55,0.5)" }}>
            {new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
          </span>
          <button
            onClick={handleExport}
            title="تصدير البيانات"
            style={{
              background: "rgba(212,175,55,0.08)",
              border: "1px solid rgba(212,175,55,0.25)",
              borderRadius: "8px",
              color: GOLD_LIGHT,
              padding: "7px 14px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            ⬇ تصدير
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: "rgba(212,175,55,0.08)",
              border: "1px solid rgba(212,175,55,0.25)",
              borderRadius: "8px",
              color: GOLD_LIGHT,
              padding: "7px 14px",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,175,55,0.16)";
            }}
            onMouseOut={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(212,175,55,0.08)";
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={GOLD_LIGHT} strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ padding: "28px", maxWidth: "1280px", margin: "0 auto" }}>
        {/* Page Title */}
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ fontSize: "22px", fontWeight: 700, color: GOLD, margin: 0, letterSpacing: "0.5px" }}>
            Operations Overview
          </h1>
          <p style={{ fontSize: "13px", color: "rgba(212,175,55,0.45)", margin: "4px 0 0" }}>
            Live summary — Jordan Region
          </p>
        </div>

        {/* Stats Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          {STATS.map((s) => (
            <div
              key={s.label}
              style={{
                background: CARD_BG,
                border: "1px solid " + BORDER,
                borderRadius: "12px",
                padding: "20px 22px",
                boxShadow: "0 2px 16px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ fontSize: "11px", color: "rgba(212,175,55,0.5)", textTransform: "uppercase", letterSpacing: "1px", margin: "0 0 8px" }}>
                    {s.label}
                  </p>
                  <p style={{ fontSize: "28px", fontWeight: 700, color: GOLD, margin: "0 0 4px", lineHeight: 1 }}>
                    {s.value}
                  </p>
                  <p style={{ fontSize: "11px", color: "rgba(229,196,106,0.45)", margin: 0 }}>
                    {s.delta}
                  </p>
                </div>
                <span style={{ fontSize: "28px", opacity: 0.7 }}>{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Two-column grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px", alignItems: "start" }}>
          {/* Recent Trips */}
          <div
            style={{
              background: CARD_BG,
              border: "1px solid " + BORDER,
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 2px 16px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                padding: "18px 22px",
                borderBottom: "1px solid " + BORDER,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2 style={{ fontSize: "14px", fontWeight: 600, color: GOLD_LIGHT, margin: 0 }}>Recent Trips</h2>
              <span style={{ fontSize: "11px", color: "rgba(212,175,55,0.45)" }}>Last 24 hrs</span>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(212,175,55,0.08)" }}>
                    {["Trip", "Customer", "Captain", "Route", "Fare", "Status"].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "10px 16px",
                          textAlign: "left",
                          fontSize: "10px",
                          fontWeight: 600,
                          color: "rgba(212,175,55,0.4)",
                          letterSpacing: "1px",
                          textTransform: "uppercase",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RECENT_TRIPS.map((trip, i) => (
                    <tr
                      key={trip.id}
                      style={{
                        borderBottom: i < RECENT_TRIPS.length - 1 ? "1px solid rgba(212,175,55,0.06)" : "none",
                        transition: "background 0.15s",
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.04)")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "13px 16px", fontSize: "12px", color: "rgba(212,175,55,0.6)", fontWeight: 600, whiteSpace: "nowrap" }}>{trip.id}</td>
                      <td style={{ padding: "13px 16px", fontSize: "13px", color: "#f0e8c0", whiteSpace: "nowrap" }}>{trip.customer}</td>
                      <td style={{ padding: "13px 16px", fontSize: "13px", color: "#f0e8c0", whiteSpace: "nowrap" }}>{trip.captain}</td>
                      <td style={{ padding: "13px 16px", fontSize: "11px", color: "rgba(240,232,192,0.55)", lineHeight: 1.4 }}>
                        <div>{trip.from}</div>
                        <div style={{ color: "rgba(212,175,55,0.5)" }}>→ {trip.to}</div>
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: "13px", color: GOLD_LIGHT, whiteSpace: "nowrap", fontWeight: 600 }}>{trip.fare}</td>
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                        <StatusBadge status={trip.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Captain Approvals */}
          <div
            style={{
              background: CARD_BG,
              border: "1px solid " + BORDER,
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 2px 16px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                padding: "18px 20px",
                borderBottom: "1px solid " + BORDER,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h2 style={{ fontSize: "14px", fontWeight: 600, color: GOLD_LIGHT, margin: 0 }}>Pending Captains</h2>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  onClick={refresh}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(212,175,55,0.3)",
                    borderRadius: "6px",
                    color: GOLD,
                    fontSize: "12px",
                    padding: "2px 8px",
                    cursor: "pointer",
                  }}
                >
                  🔄
                </button>
                <span
                  style={{
                    background: "rgba(234,179,8,0.15)",
                    color: "#fbbf24",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {pending.length}
                </span>
              </div>
            </div>
            <div style={{ padding: "8px 0" }}>
              {pending.length === 0 && (
                <div
                  style={{
                    padding: "28px 20px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: "rgba(212,175,55,0.45)",
                  }}
                >
                  لا توجد طلبات معلّقة حالياً
                </div>
              )}
              {pending.map((captain, i) => (
                <div
                  key={captain.id}
                  style={{
                    padding: "14px 20px",
                    borderBottom: i < pending.length - 1 ? "1px solid rgba(212,175,55,0.06)" : "none",
                  }}
                >
                  <div style={{ marginBottom: "4px" }}>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "#f0e8c0" }}>{captain.name}</span>
                  </div>
                  <div style={{ fontSize: "11px", color: "rgba(212,175,55,0.5)", marginBottom: "6px" }}>{captain.phone}</div>
                  <div style={{ fontSize: "10px", color: "rgba(212,175,55,0.35)", marginBottom: "10px" }}>
                    الحالة: {captain.status === "pending" ? "⏳ قيد المراجعة" : captain.status}
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => approveCaptain(captain.id)}
                      style={{
                        flex: 1,
                        padding: "7px 0",
                        background: "rgba(22,163,74,0.12)",
                        border: "1px solid rgba(22,163,74,0.3)",
                        borderRadius: "6px",
                        color: "#4ade80",
                        fontSize: "11px",
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "rgba(22,163,74,0.22)")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "rgba(22,163,74,0.12)")}
                    >
                      ✓ موافقة
                    </button>
                    <button
                      onClick={() => rejectCaptain(captain)}
                      style={{
                        flex: 1,
                        padding: "7px 0",
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.25)",
                        borderRadius: "6px",
                        color: "#fca5a5",
                        fontSize: "11px",
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.18)")}
                      onMouseOut={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
                    >
                      ✕ رفض
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: "32px",
            paddingTop: "16px",
            borderTop: "1px solid rgba(212,175,55,0.08)",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: "11px", color: "rgba(212,175,55,0.25)", margin: 0 }}>
            © 2026 NASHMI Jordan • Admin Panel • Restricted Access
          </p>
        </div>
      </main>
    </div>
  );
}
