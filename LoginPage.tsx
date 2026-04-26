import { useState } from "react";
import { adminLogin } from "@/lib/auth";

interface Props {
  onSuccess: () => void;
}

export default function LoginPage({ onSuccess }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password");
      return;
    }
    setLoading(true);
    setError("");
    const result = await adminLogin(username, password);
    setLoading(false);
    if (result.success) {
      onSuccess();
    } else {
      setError(result.message ?? "Login failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a0700 0%, #000000 50%, #0f0a02 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        padding: "24px",
      }}
    >
      {/* Subtle background glow */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(212,175,55,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo & Title */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: "rgba(212,175,55,0.12)",
              border: "2px solid rgba(212,175,55,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              boxShadow: "0 0 32px rgba(212,175,55,0.20)",
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h1
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "#D4AF37",
              letterSpacing: "6px",
              margin: "0 0 6px",
              textShadow: "0 0 24px rgba(212,175,55,0.35)",
            }}
          >
            NASHMI
          </h1>
          <p
            style={{
              fontSize: "11px",
              color: "rgba(212,175,55,0.55)",
              letterSpacing: "3px",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            Admin Panel
          </p>
        </div>

        {/* Login Card */}
        <div
          style={{
            background: "rgba(20,16,4,0.85)",
            border: "1px solid rgba(212,175,55,0.18)",
            borderRadius: "16px",
            padding: "36px 32px",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(212,175,55,0.05) inset",
          }}
        >
          <h2
            style={{
              fontSize: "16px",
              fontWeight: 600,
              color: "rgba(229,196,106,0.9)",
              margin: "0 0 28px",
              textAlign: "center",
            }}
          >
            Secure Admin Access
          </h2>

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "rgba(212,175,55,0.6)",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}
              >
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                autoComplete="username"
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  background: "rgba(0,0,0,0.45)",
                  border: "1px solid rgba(212,175,55,0.22)",
                  borderRadius: "10px",
                  color: "#f0e8c0",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(212,175,55,0.55)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(212,175,55,0.22)")}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "24px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "rgba(212,175,55,0.6)",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                autoComplete="current-password"
                style={{
                  width: "100%",
                  padding: "13px 16px",
                  background: "rgba(0,0,0,0.45)",
                  border: "1px solid rgba(212,175,55,0.22)",
                  borderRadius: "10px",
                  color: "#f0e8c0",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(212,175,55,0.55)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(212,175,55,0.22)")}
              />
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  background: "rgba(220,38,38,0.12)",
                  border: "1px solid rgba(220,38,38,0.3)",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  marginBottom: "20px",
                  fontSize: "13px",
                  color: "#fca5a5",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                background: loading
                  ? "rgba(212,175,55,0.3)"
                  : "linear-gradient(135deg, #E5C46A 0%, #D4AF37 50%, #A8862A 100%)",
                border: "1px solid rgba(255,235,180,0.4)",
                borderRadius: "10px",
                color: loading ? "rgba(0,0,0,0.5)" : "#0a0a0a",
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "0.5px",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                boxShadow: loading ? "none" : "0 4px 20px rgba(212,175,55,0.4)",
              }}
            >
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            marginTop: "24px",
            fontSize: "11px",
            color: "rgba(212,175,55,0.3)",
            letterSpacing: "0.5px",
          }}
        >
          © 2026 NASHMI Jordan • Authorized Personnel Only
        </p>
      </div>
    </div>
  );
}
