import React, { useState } from "react";
import {
  ShieldCheck, Lock, Mail, User, Building2, Phone, Eye, EyeOff,
  AlertCircle, CheckCircle2, X, KeyRound, Smartphone, ArrowRight
} from "lucide-react";
import { authApi } from "../lib/api";

export default function EnterpriseAuthGate({ isOpen, onClose, onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [step, setStep] = useState("credentials"); // 'credentials' | 'totp'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [twoFaProvider, setTwoFaProvider] = useState("both");
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  function resetAll() {
    setStep("credentials");
    setTotpCode("");
    setError("");
    setSuccessMsg("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const session = await authApi.login({
          email: email.trim(),
          password,
          ...(step === "totp" ? { totp_code: totpCode.trim() } : {}),
        });

        if (session?.requires_2fa) {
          setTwoFaProvider(session.two_factor_provider || "both");
          setStep("totp");
          setSuccessMsg("Password verified. Enter the 6-digit code from Google or Microsoft Authenticator.");
          return;
        }

        const user = session?.user || session;
        if (onLoginSuccess) onLoginSuccess(user);
        if (onClose) onClose();
      } else {
        const res = await authApi.register({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          company: company.trim(),
          phone: phone.trim(),
        });
        setSuccessMsg(
          (res?.message || "Account created! A welcome confirmation email has been sent.") +
            " You can now sign in with your email and password."
        );
        setMode("login");
        setStep("credentials");
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#FFFFFF",
          border: "1px solid #BAE6FD",
          borderRadius: 16,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div style={{ height: 4, background: "linear-gradient(90deg, #0284C7 0%, #1D4ED8 100%)" }} />

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close login modal"
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              background: "#F8FAFC",
              border: "1px solid #CBD5E1",
              borderRadius: 8,
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#475569",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        )}

        <div style={{ padding: "28px 28px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0F172A", fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif" }}>
                AuditAI Enterprise Sign In
              </h2>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Dynamic role & organization access · 2FA Protected
              </div>
            </div>
          </div>

          {step === "credentials" && (
            <div style={{ display: "flex", gap: 6, background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 10, padding: 4, marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => { setMode("login"); resetAll(); }}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  borderRadius: 8,
                  border: "none",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  background: mode === "login" ? "#0284C7" : "transparent",
                  color: mode === "login" ? "#FFFFFF" : "#334155",
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode("register"); resetAll(); }}
                style={{
                  flex: 1,
                  padding: "8px 0",
                  borderRadius: 8,
                  border: "none",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  background: mode === "register" ? "#0284C7" : "transparent",
                  color: mode === "register" ? "#FFFFFF" : "#334155",
                }}
              >
                Create Account
              </button>
            </div>
          )}

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600, marginBottom: 14 }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#059669", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 600, marginBottom: 14 }}>
              <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {step === "credentials" ? (
              <>
                {mode === "register" && (
                  <>
                    <div>
                      <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Full Name</label>
                      <div style={{ position: "relative" }}>
                        <User size={14} color="#64748B" style={{ position: "absolute", left: 11, top: 11 }} />
                        <input
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Ananya Sharma"
                          style={{ width: "100%", padding: "9px 12px 9px 34px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#0F172A" }}
                        />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Company / Org</label>
                        <div style={{ position: "relative" }}>
                          <Building2 size={14} color="#64748B" style={{ position: "absolute", left: 10, top: 11 }} />
                          <input
                            required
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="Acme Corp"
                            style={{ width: "100%", padding: "9px 10px 9px 32px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#0F172A" }}
                          />
                        </div>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Phone</label>
                        <div style={{ position: "relative" }}>
                          <Phone size={14} color="#64748B" style={{ position: "absolute", left: 10, top: 11 }} />
                          <input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98..."
                            style={{ width: "100%", padding: "9px 10px 9px 32px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#0F172A" }}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Work Email</label>
                  <div style={{ position: "relative" }}>
                    <Mail size={14} color="#64748B" style={{ position: "absolute", left: 11, top: 11 }} />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      style={{ width: "100%", padding: "9px 12px 9px 34px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#0F172A" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: "#334155", marginBottom: 4 }}>Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={14} color="#64748B" style={{ position: "absolute", left: 11, top: 11 }} />
                    <input
                      required
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      style={{ width: "100%", padding: "9px 38px 9px 34px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#0F172A" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      style={{ position: "absolute", right: 10, top: 8, background: "none", border: "none", color: "#64748B", cursor: "pointer", padding: 2 }}
                    >
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: 12, padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Smartphone size={18} color="#0284C7" />
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>
                    Two-Factor Authentication (2FA)
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#334155", marginBottom: 12 }}>
                  Open{" "}
                  <strong>
                    {twoFaProvider === "google"
                      ? "Google Authenticator"
                      : twoFaProvider === "microsoft"
                      ? "Microsoft Authenticator"
                      : "Google or Microsoft Authenticator"}
                  </strong>{" "}
                  and enter the 6-digit verification code for <strong>{email}</strong>.
                </div>
                <div style={{ position: "relative" }}>
                  <KeyRound size={15} color="#0284C7" style={{ position: "absolute", left: 12, top: 12 }} />
                  <input
                    required
                    autoFocus
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    style={{
                      width: "100%",
                      padding: "10px 12px 10px 38px",
                      background: "#FFFFFF",
                      border: "1.5px solid #0284C7",
                      borderRadius: 8,
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: "0.35em",
                      fontFamily: "'JetBrains Mono', monospace",
                      color: "#0F172A",
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => { setStep("credentials"); setTotpCode(""); setError(""); }}
                  style={{ marginTop: 10, background: "none", border: "none", color: "#0284C7", fontSize: 11.5, fontWeight: 700, cursor: "pointer", padding: 0 }}
                >
                  ← Back to Email & Password
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px 16px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, #0284C7 0%, #1D4ED8 100%)",
                color: "#FFFFFF",
                fontSize: 13.5,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 4,
              }}
            >
              {loading
                ? "Verifying..."
                : step === "totp"
                ? "Verify 2FA & Launch Dashboard"
                : mode === "login"
                ? "Sign In to Assigned Dashboard"
                : "Register & Send Welcome Email"}
              <ArrowRight size={15} />
            </button>
          </form>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid #E2E8F0", fontSize: 11, color: "#64748B", textAlign: "center" }}>
            Your role, organization branding, and enabled modules are automatically loaded from your assigned profile.
          </div>
        </div>
      </div>
    </div>
  );
}
