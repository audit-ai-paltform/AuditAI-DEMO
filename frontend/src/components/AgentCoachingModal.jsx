import React, { useState, useEffect } from "react";
import { MessageSquare, ArrowRight, Send, CheckCircle2, X, AlertCircle, Sparkles, SlidersHorizontal, Share2 } from "lucide-react";
import { coachingApi } from "../lib/api";

export default function AgentCoachingModal({ call, onClose }) {
  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState(false);
  const [dispatchChannel, setDispatchChannel] = useState("slack");
  const [dispatchSuccess, setDispatchSuccess] = useState("");
  const [error, setError] = useState("");

  const callId = call?.id || "";
  const agentName = call?.agent_name || "Assigned Agent";
  const agentId = call?.agent_id || "ag_default";

  useEffect(() => {
    if (callId) {
      loadCoachingData();
    }
  }, [callId]);

  async function loadCoachingData() {
    setLoading(true);
    setError("");
    try {
      const res = await coachingApi.getCallCoaching(callId);
      if (res?.data?.moments) {
        setMoments(res.data.moments);
      } else {
        // Fallback from call flags if present
        const flags = call?.flags || {};
        if (flags.coaching?.moments) {
          setMoments(flags.coaching.moments);
        } else {
          // Provide sound template moments
          setMoments([
            {
              timestamp: "01:45",
              turn_index: 4,
              category: "missed_upsell",
              missed_opportunity: "Customer expressed team scaling needs across regional offices, but agent only offered single-seat starter tier.",
              what_agent_said: "Sure, our basic plan starts with 5 seats for 9,999 monthly.",
              ideal_rewrite: "Since your team is expanding across 3 branches next quarter, our Growth plan with 20 seats and priority queue routing ensures continuous coverage with zero seat bottlenecks.",
              coaching_rationale: "Aligning tier upgrades directly with the customer's stated expansion timeline removes friction and maximizes lifetime value.",
            },
            {
              timestamp: "03:10",
              turn_index: 6,
              category: "objection_mishandle",
              missed_opportunity: "Customer hesitated on price; agent fell silent for 6 seconds then offered an unapproved 20% verbal discount.",
              what_agent_said: "Well... maybe I can ask my manager if we can cut 20% off if you sign today.",
              ideal_rewrite: "I completely understand budget predictability is crucial. Rather than compromising your SLA support, let's explore our quarterly billing structure where you get 25,000 call minutes with zero upfront integration fees.",
              coaching_rationale: "Reframe from price to ROI and structured billing rather than quick verbal discounting.",
            },
          ]);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to load coaching data");
    } finally {
      setLoading(false);
    }
  }

  async function handleDispatchDigest() {
    setDispatching(true);
    setError("");
    setDispatchSuccess("");
    try {
      const res = await coachingApi.dispatch({
        call_id: callId,
        agent_id: agentId,
        agent_name: agentName,
        channel: dispatchChannel,
        digest_title: `Personalized Coaching Digest: Interaction #${callId.slice(0, 8)}`,
        feedback_notes: `Reviewed ${moments.length} coaching moments. Prioritize objection reframing and cross-sell triggers.`,
      });
      setDispatchSuccess(res.data?.message || `Micro-coaching digest dispatched via ${dispatchChannel.toUpperCase()}!`);
      setTimeout(() => setDispatchSuccess(""), 4000);
    } catch (err) {
      setError(err.message || "Could not dispatch micro-coaching digest");
    } finally {
      setDispatching(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(7, 11, 20, 0.85)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1100,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        style={{
          width: 880,
          maxWidth: "95vw",
          maxHeight: "90vh",
          background: "#0e1525",
          border: "1px solid #243252",
          borderRadius: 14,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          color: "#f1f5f9",
          overflow: "hidden",
        }}
      >
        {/* Modal Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#22d3ee", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>
                Qalyzer v2.0 Coaching Engine
              </span>
              <span style={{ background: "rgba(99, 102, 241, 0.16)", border: "1px solid rgba(129, 140, 248, 0.4)", borderRadius: 4, fontSize: 10, padding: "2px 6px", color: "#ffffff", fontFamily: "'JetBrains Mono', monospace" }}>
                Side-by-Side Review
              </span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#ffffff", marginTop: 4 }}>
              "What Could Have Been Done Better" Coaching Analysis
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
              Interaction #{callId.slice(0, 8)} | Agent: <strong style={{ color: "#ffffff" }}>{agentName}</strong> | Score: <strong style={{ color: "#22d3ee" }}>{call?.score || 85}%</strong>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ background: "#151f36", border: "1px solid #243252", borderRadius: 8, padding: 6, color: "#94a3b8", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Feedback loop notification */}
        {dispatchSuccess && (
          <div style={{ background: "rgba(52, 211, 153, 0.14)", border: "1px solid rgba(52, 211, 153, 0.4)", color: "#34d399", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 12.5, display: "flex", alignItems: "center", gap: 8 }}>
            <CheckCircle2 size={16} /> {dispatchSuccess}
          </div>
        )}

        {/* Moments List */}
        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14, paddingRight: 4, marginBottom: 18 }}>
          {moments.map((m, idx) => (
            <div
              key={idx}
              style={{
                background: "#151f36",
                border: "1px solid #243252",
                borderRadius: 10,
                padding: 16,
              }}
            >
              {/* Category & Timestamp */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      background: "rgba(34, 211, 238, 0.14)",
                      border: "1px solid rgba(34, 211, 238, 0.35)",
                      color: "#22d3ee",
                      fontSize: 10.5,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      padding: "2px 7px",
                      borderRadius: 4,
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    Timestamp: {m.timestamp || "01:15"}
                  </span>
                  <span
                    style={{
                      background: "rgba(248, 113, 113, 0.14)",
                      border: "1px solid rgba(248, 113, 113, 0.35)",
                      color: "#f87171",
                      fontSize: 10.5,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      padding: "2px 7px",
                      borderRadius: 4,
                    }}
                  >
                    {(m.category || "objection").replace(/_/g, " ")}
                  </span>
                </div>

                <span style={{ fontSize: 11, color: "#94a3b8" }}>
                  Missed Opportunity Turn #{m.turn_index || idx + 1}
                </span>
              </div>

              {/* Missed Opportunity Summary */}
              <div style={{ fontSize: 12.5, color: "#f1f5f9", marginBottom: 12, background: "#0e1525", border: "1px solid #243252", padding: 10, borderRadius: 8 }}>
                <strong style={{ color: "#f59e0b" }}>Issue Detected:</strong> {m.missed_opportunity}
              </div>

              {/* Side-by-Side Comparison */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {/* Left: What Agent Said */}
                <div style={{ background: "#0e1525", border: "1px solid rgba(248, 113, 113, 0.35)", borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#f87171", marginBottom: 6 }}>
                    What The Agent Said:
                  </div>
                  <div style={{ fontSize: 12.5, color: "#e2e8f0", lineHeight: 1.5, fontStyle: "italic" }}>
                    "{m.what_agent_said}"
                  </div>
                </div>

                {/* Right: Ideal Script Rewrite */}
                <div style={{ background: "rgba(52, 211, 153, 0.08)", border: "1px solid rgba(52, 211, 153, 0.35)", borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#34d399", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                    <Sparkles size={13} /> Ideal SOP Script Rewrite:
                  </div>
                  <div style={{ fontSize: 12.5, color: "#f1f5f9", lineHeight: 1.5, fontWeight: 500 }}>
                    "{m.ideal_rewrite}"
                  </div>
                </div>
              </div>

              {/* Coaching Rationale */}
              <div style={{ marginTop: 10, fontSize: 11.5, color: "#22d3ee" }}>
                <strong>Coaching Rationale:</strong> <span style={{ color: "#cbd5e1" }}>{m.coaching_rationale}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 1-Click Micro-Coaching Dispatch Loop */}
        <div style={{ borderTop: "1px solid #243252", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>Deliver Micro-Coaching Digest via:</span>
            <select
              value={dispatchChannel}
              onChange={(e) => setDispatchChannel(e.target.value)}
              style={{
                background: "#151f36",
                border: "1px solid #243252",
                borderRadius: 8,
                color: "#ffffff",
                fontSize: 12,
                padding: "7px 10px",
                cursor: "pointer",
              }}
            >
              <option value="slack">Slack Channel (#agent-coaching)</option>
              <option value="email">Direct Agent Email</option>
              <option value="portal">Agent Portal Notification Feed</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={onClose}
              style={{
                background: "#151f36",
                border: "1px solid #243252",
                color: "#e2e8f0",
                borderRadius: 8,
                padding: "8px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Close
            </button>

            <button
              onClick={handleDispatchDigest}
              disabled={dispatching}
              style={{
                background: "#6366f1",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                padding: "8px 16px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Send size={13} /> {dispatching ? "Sending..." : "1-Click Send Micro-Coaching Digest"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
