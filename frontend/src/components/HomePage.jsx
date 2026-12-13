import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  MapPin,
  Clock,
  Mail,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Globe,
  CreditCard,
} from "lucide-react";

const SLIDES = [
  {
    eyebrow: "01 · End-to-End QA",
    title: "Zero Manual QA Across Call, Chat, Bot & Email",
    desc: "Audit 100% of interactions automatically with language segregation, FCR tracking, and real-time coaching alerts.",
    metrics: [
      { value: "100%", label: "Coverage" },
      { value: "4", label: "Channels" },
      { value: "3+", label: "Languages" },
    ],
  },
  {
    eyebrow: "02 · Product to SOP & Script",
    title: "Upload Product Rules to Build Parameters & Scripts",
    desc: "Turn product documents and business goals into weighted QA parameters, call scripts, and objection playbooks.",
    metrics: [
      { value: "100%", label: "Weighted Rubric" },
      { value: "4", label: "Channel Scripts" },
      { value: "v2.4", label: "SOP Versioning" },
    ],
  },
  {
    eyebrow: "03 · QA Lead & Manager Intelligence",
    title: "RCA, Re-Auditing, Agent Tiers, PIP & Training",
    desc: "Diagnose root causes, run re-audits, classify Top/Core/Less/Lower performers, flag PIPs, and assign training.",
    metrics: [
      { value: "RCA", label: "Cluster Engine" },
      { value: "4 Tiers", label: "Agent Grouping" },
      { value: "+18.5%", label: "Re-Audit Lift" },
    ],
  },
  {
    eyebrow: "04 · Reports & Trends",
    title: "Agent, Quality, Score Value, Email & Chat Reports",
    desc: "Track multi-week trends, CSAT impact, and dedicated role and channel reports from a single workspace.",
    metrics: [
      { value: "6,420", label: "Audited Monthly" },
      { value: "85.8", label: "Avg Score" },
      { value: "79.4%", label: "FCR Rate" },
    ],
  },
];

const CHANNEL_PREVIEWS = {
  Call: {
    meta: "English (EN) · Call #5091",
    score: "Score 67 / 100",
    status: "FCR Unresolved",
    statusColor: "#f87171",
    cta: "Inspect in Call Suite",
    targetTab: "transcripts",
    inputLabel: "Customer Input",
    inputText: "I've been with you for 2 years—why wasn't my annual renewal discount applied?",
    responseLabel: "Original Call Response",
    responseText: "System didn't apply it automatically, so there's nothing I can do today.",
    flagText: "-18 pts · Missed customer tenure recognition & priority credit workflow",
    betterText: '"I value your 2 years with us—let me log a priority billing adjustment right now and confirm the exact credit timeline on your invoice."',
  },
  Chat: {
    meta: "Hindi / Hinglish (HI) · Chat #8820",
    score: "Score 89 / 100",
    status: "FCR Resolved",
    statusColor: "#34d399",
    cta: "Inspect in Chat Suite",
    targetTab: "transcripts",
    inputLabel: "Customer Input",
    inputText: "Kya hum calls, chats, aur emails ko Hindi aur English dono mein audit kar sakte hain?",
    responseLabel: "Original Chat Response",
    responseText: "Yes, Qalyzer segregates languages automatically and generates separate channel and agent reports.",
    flagText: "-6 pts · Missed confirming 200-ticket pilot batch timeline",
    betterText: '"Haan bilkul—Qalyzer English aur Hindi queues ko alag segregate karke reports generate karta hai. Hum 200-ticket pilot batch se start kar sakte hain."',
  },
  Bot: {
    meta: "Tamil (TA) · Bot #3104",
    score: "Score 71 / 100",
    status: "Loop Escalated",
    statusColor: "#fcd34d",
    cta: "Inspect in Bot Suite",
    targetTab: "transcripts",
    inputLabel: "Customer Input",
    inputText: "Ennudaiya ticket status enna? (Status of my support ticket?)",
    responseLabel: "Original Bot Response",
    responseText: "Bot: Please choose 1 for sales or 2 for support. (Repeated twice)",
    flagText: "-19 pts · Bot loop on Tamil free-text inquiry; delayed specialist handoff",
    betterText: "Automated Rule: Escalate immediately on turn-2 mismatch to Tamil specialist queue with pre-attached conversation context.",
  },
  Email: {
    meta: "English (EN) · Email #4412",
    score: "Score 88 / 100",
    status: "SLA Compliant",
    statusColor: "#34d399",
    cta: "Inspect in Email Suite",
    targetTab: "scores",
    inputLabel: "Customer Input",
    inputText: "When will my prorated annual downgrade refund reach my card?",
    responseLabel: "Original Email Response",
    responseText: "Your refund request has been submitted and will be processed shortly.",
    flagText: "-12 pts · Omitted exact 3–5 business day credit window & reference ID",
    betterText: '"Your prorated refund of ₹142.00 has been initiated under our 14-day policy and will reflect within 3–5 business days (Ref #RF-2094)."',
  },
};

const WORKFLOW_CARDS = [
  {
    num: "01.",
    title: "Product & SOP Ingestion Studio",
    desc: "Upload product offers, refund windows, and escalation policies to generate 100%-weighted QA rubrics, channel scripts, and objection rebuttals.",
    cta: "Open Studio",
    targetTab: "dashboard",
  },
  {
    num: "02.",
    title: "Multilingual Audit & Transcript Diagnostics",
    desc: "Segregate English, Hindi/Hinglish, and Tamil queues automatically across Call, Chat, Bot, and Email with turn-by-turn deduction notes.",
    cta: "Inspect Transcripts",
    targetTab: "transcripts",
  },
  {
    num: "03.",
    title: "Agent Tiering, PIP Governance & Dedicated Reports",
    desc: "Classify Top, Core, Less, and Lower performers, manage 14-day PIP reviews and training topics, and export Score Value, Email, and Chat/Bot views.",
    cta: "View Agent Report",
    targetTab: "agents",
  },
];

const PLANS = [
  {
    id: "Pilot Batch",
    eyebrow: "For evaluation teams",
    name: "Pilot Batch",
    price: "₹0",
    sub: "14-day historical audit pilot",
    specs: [
      ["Audit Volume", "200 interactions"],
      ["Channels", "Up to 2 (Call / Chat)"],
      ["Languages", "EN + 1 regional queue"],
      ["Deliverables", "RCA + Score Value readout"],
    ],
  },
  {
    id: "Growth QA",
    eyebrow: "For scaling operations",
    name: "Growth QA",
    price: "₹1,490",
    sub: "Per month · 14-day refund window",
    specs: [
      ["Audit Volume", "10,000 interactions / mo"],
      ["Channels", "All 4 (Call, Chat, Bot, Email)"],
      ["Languages", "EN, HI, TA segregated"],
      ["Deliverables", "SOP Studio, PIP & Re-Audits"],
    ],
  },
  {
    id: "Enterprise Suite",
    eyebrow: "For multi-site QA centers",
    name: "Enterprise Suite",
    price: "Custom",
    sub: "Annual agreement · Zero setup fee",
    specs: [
      ["Audit Volume", "100,000+ interactions / mo"],
      ["Channels", "All 4 + custom CRM webhooks"],
      ["Languages", "Unlimited custom queues"],
      ["Deliverables", "Dedicated AI-human calibration"],
    ],
  },
];

const BUBBLES = [
  { size: 120, left: "8%", duration: "22s", delay: "0s" },
  { size: 70, left: "24%", duration: "18s", delay: "3s" },
  { size: 150, left: "48%", duration: "26s", delay: "1s" },
  { size: 90, left: "72%", duration: "20s", delay: "5s" },
  { size: 60, left: "88%", duration: "16s", delay: "2s" },
  { size: 110, left: "60%", duration: "24s", delay: "7s" },
];

const LEGAL_POLICIES = {
  privacy: {
    eyebrow: "DPDP ACT, 2023 · IT ACT, 2000 & SPDI RULES, 2011",
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Statutory Compliance (DPDP Act, 2023 & IT Act, 2000)",
        body: "This Privacy Policy is governed by the Digital Personal Data Protection Act, 2023 (DPDP Act), the Information Technology Act, 2000, and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.",
      },
      {
        heading: "2. Purpose Limitation & Consent",
        body: "Personal data, call audio recordings, transcripts, chat logs, and email threads are processed strictly for quality assurance (QA) auditing, compliance monitoring, and agent coaching on behalf of the client organization (Data Fiduciary) based on explicit consent and legitimate workspace use.",
      },
      {
        heading: "3. Data Principal Rights & Grievance Redressal",
        body: "Under the DPDP Act, 2023, Data Principals have the right to access, correct, update, or request erasure of their personal data, and to nominate a representative. Workspace administrators may export or delete records at any time, or contact our Grievance Officer at grievance@qalyzer.in (resolution within 15 days).",
      },
      {
        heading: "4. Security Safeguards & Tenant Isolation",
        body: "All recordings and transcripts are encrypted in transit (TLS 1.3) and at rest (AES-256) in private, tenant-isolated storage. Data is never sold or shared across client tenants.",
      },
    ],
  },
  terms: {
    eyebrow: "IT ACT, 2000 · IT RULES, 2021 · INDIAN CONTRACT ACT, 1872",
    title: "Terms and Conditions",
    sections: [
      {
        heading: "1. Acceptance & Electronic Contract",
        body: "These Terms and Conditions constitute a binding electronic record under the Information Technology Act, 2000 and the Indian Contract Act, 1872. By accessing or using the platform, you agree to comply with all applicable Indian laws and workspace governance policies.",
      },
      {
        heading: "2. Authorized Use & Intermediary Guidelines",
        body: "Users shall not upload unlawful, defamatory, or unauthorized content in violation of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021. Clients are responsible for obtaining customer call-recording disclosures/consents required under Indian telecom regulations.",
      },
      {
        heading: "3. Intellectual Property & Confidentiality",
        body: "All platform software, scoring engines, UI, and documentation remain the intellectual property of the platform provider. Client SOPs, call recordings, transcripts, and audit reports remain the exclusive property of the respective client.",
      },
      {
        heading: "4. Governing Law & Jurisdiction",
        body: "These Terms shall be governed by and construed in accordance with the laws of the Republic of India, and any disputes shall be subject to the exclusive jurisdiction of competent courts in India.",
      },
    ],
  },
  refund: {
    eyebrow: "CONSUMER PROTECTION ACT, 2019 · E-COMMERCE RULES, 2020 · RBI & GST NORMS",
    title: "Refund Policy",
    sections: [
      {
        heading: "1. 14-Day Pilot & Annual Plan Cancellation",
        body: "In accordance with the Consumer Protection Act, 2019 and Consumer Protection (E-Commerce) Rules, 2020, eligible annual subscription plans include a 14-day cancellation window from the date of initial purchase if platform usage has not exceeded the pilot threshold.",
      },
      {
        heading: "2. Usage-Based AI & Transcription Charges",
        body: "Metered usage charges already consumed for speech-to-text transcription, AI scoring, or external CRM/email syncs are non-refundable once the processing job has completed.",
      },
      {
        heading: "3. Refund Timeline & Payment Method",
        body: "Approved refunds are processed within 5–7 business days to the original payment instrument (UPI, NetBanking, Card, or Corporate Transfer) in compliance with RBI Payment Aggregator guidelines, accompanied by a GST-compliant credit note where applicable.",
      },
      {
        heading: "4. Billing Disputes & Nodal Support",
        body: "For duplicate charges or billing discrepancies, write to billing@qalyzer.in with your transaction reference ID within 7 days of the invoice date.",
      },
    ],
  },
  agreement: {
    eyebrow: "INDIAN CONTRACT ACT, 1872 · DPDP ACT, 2023 (SECTION 8) · SLA",
    title: "Agreement Policy",
    sections: [
      {
        heading: "1. Master Service & Data Processing Agreement (DPA)",
        body: "This Agreement Policy governs the relationship between the Client (Data Fiduciary) and the Platform (Data Processor) under Section 8 of the Digital Personal Data Protection Act, 2023 and the Indian Contract Act, 1872.",
      },
      {
        heading: "2. Processor Obligations & Confidentiality",
        body: "The Platform processes customer interactions solely on documented instructions from the Client, enforces role-based access control (RBAC), and binds personnel to strict confidentiality obligations.",
      },
      {
        heading: "3. Breach Notification & Auditability",
        body: "In the event of any personal data breach affecting Client data, the Platform shall notify the Client and cooperate with reporting obligations to the Data Protection Board of India as mandated under the DPDP Act, 2023.",
      },
      {
        heading: "4. Term, Termination & Data Return",
        body: "Upon termination or expiry of the service agreement, the Client may export all audit logs, transcripts, and reports within 30 days, after which tenant data is securely purged unless retention is required by Indian law.",
      },
    ],
  },
  corporate: {
    eyebrow: "QALYZER CORPORATE GOVERNANCE · FY 2026–2027",
    title: "Corporate Policy (2026–2027)",
    sections: [
      {
        heading: "1. Corporate Governance & Ethical AI Charter (2026–2027)",
        body: "Qalyzer operates under strict zero-hallucination evidence verification, client-isolated multi-tenancy, and transparent human-in-the-loop QA governance for FY 2026–2027.",
      },
      {
        heading: "2. Anti-Bribery, Data Ethics & Model Non-Training",
        body: "No client call recording, chat log, or email thread is ever used to train third-party foundation models without explicit written consent. All AI vendors operate under zero-retention / non-training agreements.",
      },
      {
        heading: "3. Security Certifications & Trust Centre",
        body: "Qalyzer maintains active compliance readiness for DPDP Act 2023, IT Act 2000, ISO 27001, and SOC 2 Type II, with independent penetration testing and encrypted daily backups.",
      },
      {
        heading: "4. Grievance & Escalation Matrix",
        body: "Corporate, compliance, and privacy escalations may be directed to our designated Grievance Officer at grievance@qalyzer.in or Customer Care at support@qalyzer.in.",
      },
    ],
  },
};

export default function HomePage({ onOpenAdminLogin, onOpenClientLogin, onEnterConsole }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeChannel, setActiveChannel] = useState("Call");
  const [selectedPlan, setSelectedPlan] = useState("Growth QA");
  const [pilotForm, setPilotForm] = useState({
    name: "",
    email: "",
    teamSize: "25–100 agents",
    plan: "Growth QA",
    channels: ["Call", "Chat"],
  });
  const [pilotSubmitted, setPilotSubmitted] = useState(false);
  const [activeLegalKey, setActiveLegalKey] = useState(null); // 'refund' | 'terms' | 'privacy' | 'agreement'

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const activeSlide = SLIDES[slideIdx];
  const channelData = CHANNEL_PREVIEWS[activeChannel];

  function toggleChannel(ch) {
    setPilotForm((prev) => {
      const exists = prev.channels.includes(ch);
      return {
        ...prev,
        channels: exists ? prev.channels.filter((c) => c !== ch) : [...prev.channels, ch],
      };
    });
  }

  function handlePilotSubmit(e) {
    e.preventDefault();
    setPilotSubmitted(true);
    setTimeout(() => setPilotSubmitted(false), 5000);
  }

  return (
    <div
      id="top"
      style={{
        minHeight: "100vh",
        backgroundColor: "#070b14",
        color: "#f1f5f9",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Ambient Floating Orbs */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
        {BUBBLES.map((b, i) => (
          <div
            key={i}
            className="qalyzer-bubble"
            style={{
              width: b.size,
              height: b.size,
              left: b.left,
              animationDuration: b.duration,
              animationDelay: b.delay,
            }}
          />
        ))}
      </div>

      {/* Top Navbar */}
      <header
        style={{
          position: "relative",
          zIndex: 10,
          borderBottom: "1px solid rgba(36, 50, 82, 0.7)",
          padding: "20px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <a
            href="#top"
            className="font-display"
            style={{ fontSize: 20, fontWeight: 700, color: "#ffffff", letterSpacing: "-0.02em", textDecoration: "none" }}
          >
            Qalyzer
          </a>

          <nav aria-label="Primary navigation" style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
            <a href="#channels" style={{ color: "#cbd5e1", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
              Channels
            </a>
            <a href="#workflow" style={{ color: "#cbd5e1", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
              Workflow
            </a>
            <a href="#plans" style={{ color: "#cbd5e1", fontSize: 14, fontWeight: 500, textDecoration: "none" }}>
              Plans
            </a>
            <button
              type="button"
              onClick={() => onEnterConsole && onEnterConsole("dashboard")}
              style={{ background: "none", border: "none", color: "#cbd5e1", fontSize: 14, fontWeight: 500, cursor: "pointer" }}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onOpenClientLogin && onOpenClientLogin()}
              style={{ background: "none", border: "none", color: "#cbd5e1", fontSize: 14, fontWeight: 500, cursor: "pointer" }}
            >
              Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onEnterConsole && onEnterConsole("dashboard")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "#6366f1",
              color: "#ffffff",
              border: "none",
              borderRadius: 8,
              padding: "9px 16px",
              fontSize: 13.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Start Demo Class <ArrowRight size={15} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ position: "relative", zIndex: 10, maxWidth: 1200, margin: "0 auto", padding: "56px 24px 72px" }}>
        {/* Hero 12-Col Grid */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 40,
            alignItems: "center",
          }}
        >
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ color: "#22d3ee", fontSize: 13, fontWeight: 600 }}>
              Zero-Manual-QA Platform · Call, Chat, Bot &amp; Email · Multilingual
            </div>

            <h1
              className="font-display"
              style={{
                fontSize: "clamp(2.25rem, 4vw, 3rem)",
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: "-0.025em",
                color: "#ffffff",
                margin: 0,
              }}
            >
              Replace Manual QA &amp; Lead Workflows With{" "}
              <span style={{ color: "#22d3ee" }}>Qalyzer AI</span>
            </h1>

            <p style={{ color: "#cbd5e1", fontSize: 15.5, lineHeight: 1.625, maxWidth: 560, margin: 0 }}>
              Upload your product rules and SOPs, generate weighted parameters and scripts
              automatically, segregate languages, audit 100% of calls, chats, bots, and emails,
              run RCA and re-audits, tier agents for coaching or PIP, and track every report.
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", paddingTop: 4 }}>
              <button
                type="button"
                onClick={() => onEnterConsole && onEnterConsole("dashboard")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: "#6366f1",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: 8,
                  padding: "11px 20px",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Run Interactive Demo Class <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => onEnterConsole && onEnterConsole("dashboard")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: "#151f36",
                  color: "#f1f5f9",
                  border: "1px solid #243252",
                  borderRadius: 8,
                  padding: "11px 20px",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Open Full Dashboard
              </button>
            </div>
          </div>

          {/* Right Column — 4-Slide Showcase Card */}
          <div
            style={{
              backgroundColor: "rgba(14, 21, 37, 0.95)",
              border: "1px solid #243252",
              borderRadius: 12,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div>
              <div style={{ color: "#22d3ee", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
                {activeSlide.eyebrow}
              </div>
              <h2 className="font-display" style={{ color: "#ffffff", fontSize: 20, fontWeight: 700, margin: "0 0 8px" }}>
                {activeSlide.title}
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                {activeSlide.desc}
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                borderTop: "1px solid #243252",
                borderBottom: "1px solid #243252",
                padding: "16px 0",
              }}
            >
              {activeSlide.metrics.map((m, idx) => (
                <div key={idx}>
                  <div
                    style={{
                      color: "#ffffff",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontVariantNumeric: "tabular-nums",
                      fontSize: 20,
                      fontWeight: 700,
                    }}
                  >
                    {m.value}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 2 }}>{m.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div role="tablist" aria-label="Showcase slides" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    style={{
                      height: 8,
                      width: idx === slideIdx ? 28 : 10,
                      borderRadius: 9999,
                      border: "none",
                      backgroundColor: idx === slideIdx ? "#22d3ee" : "#243252",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  />
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => setSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: "#151f36",
                    border: "1px solid #243252",
                    color: "#cbd5e1",
                    cursor: "pointer",
                  }}
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    height: 32,
                    padding: "0 12px",
                    borderRadius: 8,
                    backgroundColor: "#151f36",
                    border: "1px solid #243252",
                    color: "#f1f5f9",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Next Slide <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* KPI Stat Strip */}
        <section
          id="capabilities"
          aria-label="Platform coverage benchmarks"
          style={{
            marginTop: 56,
            borderTop: "1px solid rgba(36, 50, 82, 0.7)",
            borderBottom: "1px solid rgba(36, 50, 82, 0.7)",
            padding: "28px 0",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 24,
          }}
        >
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums", fontSize: 26, fontWeight: 700, color: "#ffffff" }}>100%</div>
            <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>Autonomous audit coverage across Call, Chat, Bot &amp; Email</div>
          </div>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums", fontSize: 26, fontWeight: 700, color: "#ffffff" }}>6,420</div>
            <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>Monthly interactions audited in EN, HI &amp; TA queues</div>
          </div>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums", fontSize: 26, fontWeight: 700, color: "#34d399" }}>+18.5%</div>
            <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>Verified pass-rate lift after RCA &amp; re-audit loop</div>
          </div>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums", fontSize: 26, fontWeight: 700, color: "#22d3ee" }}>79.4%</div>
            <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>First Contact Resolution tracked by root-cause cluster</div>
          </div>
        </section>

        {/* Live Channel Audit Preview */}
        <section id="channels" style={{ marginTop: 64 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
            <div>
              <h2 className="font-display" style={{ color: "#ffffff", fontSize: 24, fontWeight: 700, margin: 0 }}>
                Live Channel Audit Preview
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6, marginBottom: 0 }}>
                Select a support channel to see how Qalyzer scores real interactions, isolates deductions, and produces coaching rewrites.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Channel audit preview"
              style={{
                display: "inline-flex",
                backgroundColor: "#0e1525",
                border: "1px solid #243252",
                borderRadius: 10,
                padding: 4,
                gap: 4,
              }}
            >
              {["Call", "Chat", "Bot", "Email"].map((ch) => (
                <button
                  key={ch}
                  type="button"
                  role="tab"
                  aria-selected={activeChannel === ch}
                  onClick={() => setActiveChannel(ch)}
                  style={{
                    backgroundColor: activeChannel === ch ? "#6366f1" : "transparent",
                    color: activeChannel === ch ? "#ffffff" : "#94a3b8",
                    border: "none",
                    borderRadius: 7,
                    padding: "7px 16px",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: "#0e1525", border: "1px solid #243252", borderRadius: 12, overflow: "hidden" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
                padding: "14px 20px",
                borderBottom: "1px solid #243252",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", fontSize: 13 }}>
                <span style={{ color: "#e2e8f0", fontWeight: 600 }}>{channelData.meta}</span>
                <span style={{ color: "#22d3ee", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{channelData.score}</span>
                <span style={{ color: channelData.statusColor, fontWeight: 600 }}>{channelData.status}</span>
              </div>
              <button
                type="button"
                onClick={() => onEnterConsole && onEnterConsole(channelData.targetTab)}
                style={{
                  backgroundColor: "#151f36",
                  border: "1px solid #243252",
                  color: "#e2e8f0",
                  borderRadius: 8,
                  padding: "6px 12px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {channelData.cta}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
              <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16, borderRight: "1px solid rgba(36, 50, 82, 0.7)" }}>
                <div>
                  <div style={{ color: "#94a3b8", fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>{channelData.inputLabel}</div>
                  <div style={{ color: "#f1f5f9", fontSize: 14, lineHeight: 1.6 }}>{channelData.inputText}</div>
                </div>
                <div style={{ borderTop: "1px solid rgba(36, 50, 82, 0.7)", paddingTop: 16 }}>
                  <div style={{ color: "#94a3b8", fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>{channelData.responseLabel}</div>
                  <div style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.6 }}>{channelData.responseText}</div>
                </div>
              </div>

              <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <div style={{ color: "#f87171", fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>AI Deduction Flag</div>
                  <div style={{ color: "#fca5a5", fontSize: 14, lineHeight: 1.6 }}>{channelData.flagText}</div>
                </div>
                <div
                  style={{
                    backgroundColor: "rgba(16, 185, 129, 0.08)",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                    borderRadius: 10,
                    padding: 14,
                  }}
                >
                  <div style={{ color: "#34d399", fontSize: 11.5, fontWeight: 600, marginBottom: 6 }}>What Could Have Been Done Better</div>
                  <div style={{ color: "#d1fae5", fontSize: 13.5, lineHeight: 1.6 }}>{channelData.betterText}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* End-to-End Quality Engine Architecture */}
        <section id="workflow" style={{ marginTop: 64 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
            <div>
              <h2 className="font-display" style={{ color: "#ffffff", fontSize: 24, fontWeight: 700, margin: 0 }}>
                End-to-End Quality Engine Architecture
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6, marginBottom: 0 }}>
                Every workflow in the live demo platform connects product policies directly to auditing, coaching, and stakeholder reporting.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterConsole && onEnterConsole("dashboard")}
              style={{ background: "none", border: "none", color: "#22d3ee", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}
            >
              Launch 5-Step Guided Walkthrough →
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
            {WORKFLOW_CARDS.map((card) => (
              <div
                key={card.num}
                style={{
                  backgroundColor: "#0e1525",
                  border: "1px solid #243252",
                  borderRadius: 12,
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div>
                  <div style={{ color: "#22d3ee", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                    {card.num}
                  </div>
                  <h3 className="font-display" style={{ color: "#ffffff", fontSize: 18, fontWeight: 700, margin: "0 0 8px" }}>
                    {card.title}
                  </h3>
                  <p style={{ color: "#94a3b8", fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                    {card.desc}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onEnterConsole && onEnterConsole(card.targetTab)}
                    style={{
                      backgroundColor: "#151f36",
                      border: "1px solid #243252",
                      color: "#f1f5f9",
                      borderRadius: 8,
                      padding: "8px 14px",
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {card.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pilot & Deployment Tiers */}
        <section id="plans" style={{ marginTop: 64 }}>
          <div style={{ marginBottom: 24 }}>
            <h2 className="font-display" style={{ color: "#ffffff", fontSize: 24, fontWeight: 700, margin: 0 }}>
              Pilot &amp; Deployment Tiers
            </h2>
            <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 6, marginBottom: 0 }}>
              Start with a 200-interaction historical audit pilot before rolling out 100% coverage across all support queues.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
            {PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  style={{
                    backgroundColor: "#0e1525",
                    border: `1px solid ${isSelected ? "rgba(129, 140, 248, 0.7)" : "#243252"}`,
                    borderRadius: 12,
                    padding: 24,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 20,
                  }}
                >
                  <div>
                    <div style={{ color: "#22d3ee", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{plan.eyebrow}</div>
                    <h3 className="font-display" style={{ color: "#ffffff", fontSize: 20, fontWeight: 700, margin: 0 }}>{plan.name}</h3>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ color: "#ffffff", fontFamily: "'JetBrains Mono', monospace", fontSize: 28, fontWeight: 700 }}>{plan.price}</div>
                      <div style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 2 }}>{plan.sub}</div>
                    </div>

                    <div style={{ borderTop: "1px solid #243252", marginTop: 18, paddingTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                      {plan.specs.map(([k, v]) => (
                        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13 }}>
                          <span style={{ color: "#94a3b8" }}>{k}</span>
                          <span style={{ color: "#e2e8f0", fontWeight: 600, textAlign: "right" }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <a
                    href="#request-pilot"
                    onClick={() => {
                      setSelectedPlan(plan.id);
                      setPilotForm((prev) => ({ ...prev, plan: plan.id }));
                    }}
                    style={{
                      display: "block",
                      textAlign: "center",
                      textDecoration: "none",
                      backgroundColor: isSelected ? "#6366f1" : "#151f36",
                      border: `1px solid ${isSelected ? "#6366f1" : "#243252"}`,
                      color: "#ffffff",
                      borderRadius: 8,
                      padding: "10px 16px",
                      fontSize: 13.5,
                      fontWeight: 600,
                    }}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Choose ${plan.name}`}
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        {/* Book a Live Demo or Start a 200-Ticket Pilot */}
        <section
          id="request-pilot"
          style={{
            marginTop: 64,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 32,
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 className="font-display" style={{ color: "#ffffff", fontSize: 24, fontWeight: 700, margin: 0 }}>
              Book a Live Demo or Start a 200-Ticket Pilot
            </h2>
            <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
              Share your team size and active support channels to schedule a guided walkthrough with your own SOPs and multilingual sample transcripts.
            </p>
            <dl style={{ borderTop: "1px solid #243252", paddingTop: 16, display: "flex", flexDirection: "column", gap: 10, fontSize: 13.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "#94a3b8" }}>Pilot Setup Fee</dt>
                <dd style={{ color: "#ffffff", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, margin: 0 }}>₹0</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "#94a3b8" }}>Historical Batch Audit</dt>
                <dd style={{ color: "#e2e8f0", fontWeight: 600, margin: 0 }}>200 tickets in 48h</dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <dt style={{ color: "#94a3b8" }}>Supported Queues</dt>
                <dd style={{ color: "#22d3ee", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, margin: 0 }}>EN · HI · TA</dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={handlePilotSubmit}
            style={{
              backgroundColor: "#0e1525",
              border: "1px solid #243252",
              borderRadius: 12,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
              <div>
                <label style={{ display: "block", color: "#cbd5e1", fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Full Name</label>
                <input
                  value={pilotForm.name}
                  onChange={(e) => setPilotForm({ ...pilotForm, name: e.target.value })}
                  placeholder="Priya Sharma"
                  style={{ width: "100%", backgroundColor: "#151f36", border: "1px solid #243252", borderRadius: 8, padding: "9px 12px", color: "#ffffff", fontSize: 13.5 }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: "#cbd5e1", fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Work Email</label>
                <input
                  type="email"
                  value={pilotForm.email}
                  onChange={(e) => setPilotForm({ ...pilotForm, email: e.target.value })}
                  placeholder="priya@company.com"
                  style={{ width: "100%", backgroundColor: "#151f36", border: "1px solid #243252", borderRadius: 8, padding: "9px 12px", color: "#ffffff", fontSize: 13.5 }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
              <div>
                <label style={{ display: "block", color: "#cbd5e1", fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Support Team Size</label>
                <select
                  value={pilotForm.teamSize}
                  onChange={(e) => setPilotForm({ ...pilotForm, teamSize: e.target.value })}
                  style={{ width: "100%", backgroundColor: "#151f36", border: "1px solid #243252", borderRadius: 8, padding: "9px 12px", color: "#ffffff", fontSize: 13.5 }}
                >
                  <option value="10–25 agents">10–25 agents</option>
                  <option value="25–100 agents">25–100 agents</option>
                  <option value="100–500 agents">100–500 agents</option>
                  <option value="500+ agents">500+ agents</option>
                </select>
              </div>
              <div>
                <label style={{ display: "block", color: "#cbd5e1", fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Deployment Plan</label>
                <select
                  value={pilotForm.plan}
                  onChange={(e) => {
                    setPilotForm({ ...pilotForm, plan: e.target.value });
                    setSelectedPlan(e.target.value);
                  }}
                  style={{ width: "100%", backgroundColor: "#151f36", border: "1px solid #243252", borderRadius: 8, padding: "9px 12px", color: "#ffffff", fontSize: 13.5 }}
                >
                  <option value="Pilot Batch">Pilot Batch</option>
                  <option value="Growth QA">Growth QA</option>
                  <option value="Enterprise Suite">Enterprise Suite</option>
                </select>
              </div>
            </div>

            <div>
              <div style={{ color: "#cbd5e1", fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Channels to Audit</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["Call", "Chat", "Bot", "Email"].map((ch) => {
                  const pressed = pilotForm.channels.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => toggleChannel(ch)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        backgroundColor: pressed ? "rgba(99, 102, 241, 0.2)" : "#151f36",
                        border: `1px solid ${pressed ? "rgba(129, 140, 248, 0.55)" : "#243252"}`,
                        color: pressed ? "#ffffff" : "#94a3b8",
                        borderRadius: 8,
                        padding: "7px 14px",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {pressed && <Check size={13} color="#22d3ee" />} {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            {pilotSubmitted && (
              <div style={{ backgroundColor: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.4)", color: "#34d399", borderRadius: 8, padding: "10px 12px", fontSize: 13 }}>
                ✓ Pilot request received. Click Open Full Dashboard above to explore the live console.
              </div>
            )}

            <button
              type="submit"
              style={{
                backgroundColor: "#6366f1",
                color: "#ffffff",
                border: "none",
                borderRadius: 8,
                padding: "11px 18px",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Request Pilot &amp; Live Demo
            </button>
          </form>
        </section>
      </main>

      {/* Enterprise Footer */}
      <footer
        style={{
          position: "relative",
          zIndex: 10,
          borderTop: "1px solid rgba(36, 50, 82, 0.85)",
          background: "linear-gradient(180deg, rgba(14, 21, 37, 0.65) 0%, #070b14 100%)",
          padding: "56px 24px 28px",
          overflow: "hidden",
        }}
      >
        {/* Transparent Watermark / Branding Callout */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "clamp(48px, 9vw, 124px)",
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: "rgba(255, 255, 255, 0.03)",
            WebkitTextStroke: "1px rgba(34, 211, 238, 0.09)",
            whiteSpace: "nowrap",
            pointerEvents: "none",
            userSelect: "none",
            fontFamily: "'Sora', 'Plus Jakarta Sans', sans-serif",
          }}
        >
          QALYZER · 100% QA
        </div>

        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 2 }}>
          {/* Transparent Tagline Callout Banner */}
          <div
            style={{
              background: "rgba(21, 31, 54, 0.45)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(36, 50, 82, 0.85)",
              borderRadius: 14,
              padding: "16px 22px",
              marginBottom: 36,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ color: "#22d3ee", fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1 }}>
                BRAND CALLOUT
              </span>
              <span style={{ color: "rgba(241, 245, 249, 0.78)", fontSize: 14.5, fontWeight: 500 }}>
                “Audit 100% of every customer conversation — zero blind spots, zero hallucinated evidence.”
              </span>
            </div>
            <button
              type="button"
              onClick={() => onEnterConsole && onEnterConsole("dashboard")}
              style={{
                background: "rgba(99, 102, 241, 0.2)",
                border: "1px solid rgba(129, 140, 248, 0.55)",
                color: "#ffffff",
                borderRadius: 8,
                padding: "7px 14px",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              Launch Qalyzer Console <ArrowRight size={13} />
            </button>
          </div>

          {/* 4-Column Footer Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 28,
              paddingBottom: 32,
              borderBottom: "1px solid rgba(36, 50, 82, 0.7)",
            }}
          >
            {/* Column 1: Brand, Logo Placeholder & Social Media */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "linear-gradient(135deg, #6366f1 0%, #22d3ee 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 16,
                    boxShadow: "0 4px 16px rgba(99, 102, 241, 0.35)",
                  }}
                >
                  <Sparkles size={18} />
                </div>
                <div>
                  <div className="font-display" style={{ color: "#ffffff", fontWeight: 700, fontSize: 17 }}>Qalyzer</div>
                  <div style={{ color: "#22d3ee", fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace" }}>END-TO-END QA SUITE</div>
                </div>
              </div>
              <p style={{ color: "#94a3b8", fontSize: 12.5, lineHeight: 1.6, margin: 0 }}>
                Enterprise multi-tenant AI &amp; human quality assurance platform for Call, Chat, Bot &amp; Email teams across India and global contact centres.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                {[
                  {
                    label: "LinkedIn",
                    href: "https://linkedin.com",
                    svg: (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#38bdf8">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    ),
                  },
                  {
                    label: "X",
                    href: "https://x.com",
                    svg: (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="#e2e8f0">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    ),
                  },
                  {
                    label: "YouTube",
                    href: "https://youtube.com",
                    svg: (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#f87171">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    ),
                  },
                  {
                    label: "GitHub",
                    href: "https://github.com",
                    svg: (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#cbd5e1">
                        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                      </svg>
                    ),
                  },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: "#151f36",
                      border: "1px solid #243252",
                      color: "#cbd5e1",
                      borderRadius: 8,
                      padding: "6px 10px",
                      fontSize: 11.5,
                      fontWeight: 600,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {s.svg} {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Legal & Corporate Policies */}
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              <div style={{ color: "#ffffff", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Policies &amp; Quick Links</div>
              {[
                ["Refund Policy", () => setActiveLegalKey("refund")],
                ["Terms and Conditions", () => setActiveLegalKey("terms")],
                ["Privacy Policy", () => setActiveLegalKey("privacy")],
                ["Agreement Policy", () => setActiveLegalKey("agreement")],
                ["Corporate Policy (2026–2027)", () => setActiveLegalKey("corporate")],
                ["Demo Class", () => onEnterConsole && onEnterConsole("dashboard")],
                ["Dashboard", () => onEnterConsole && onEnterConsole("dashboard")],
              ].map(([label, handler]) => (
                <button
                  key={label}
                  type="button"
                  onClick={handler}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    textAlign: "left",
                    color: label === "Dashboard" ? "#22d3ee" : "#cbd5e1",
                    fontSize: 12.5,
                    fontWeight: label === "Dashboard" ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Column 3: Customer Care, Working Hours & Grievance Officer */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ color: "#ffffff", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>Support &amp; Grievance Officer</div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "#cbd5e1", fontSize: 12.5 }}>
                <Mail size={14} color="#22d3ee" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ color: "#94a3b8", fontSize: 11 }}>Customer Care Email</div>
                  <a href="mailto:support@qalyzer.in" style={{ color: "#ffffff", textDecoration: "none", fontWeight: 600 }}>support@qalyzer.in</a>
                  <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>Billing: billing@qalyzer.in</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "#cbd5e1", fontSize: 12.5 }}>
                <Clock size={14} color="#22d3ee" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ color: "#94a3b8", fontSize: 11 }}>Working Hours</div>
                  <div>Mon – Sat · 09:00 AM – 07:00 PM IST</div>
                  <div style={{ color: "#34d399", fontSize: 11 }}>24×7 Automated QA Pipeline</div>
                </div>
              </div>
              <div style={{ background: "#0e1525", border: "1px solid #243252", borderRadius: 8, padding: "9px 11px", fontSize: 11.5, color: "#cbd5e1" }}>
                <div style={{ color: "#22d3ee", fontWeight: 700, fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace" }}>GRIEVANCE OFFICER (DPDP ACT, 2023)</div>
                <div style={{ marginTop: 3 }}>Email: <strong style={{ color: "#ffffff" }}>grievance@qalyzer.in</strong></div>
                <div style={{ color: "#94a3b8", fontSize: 11 }}>Redressal SLA: Within 15 business days</div>
              </div>
            </div>

            {/* Column 4: Company Address & Map Location */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ color: "#ffffff", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>Registered Office &amp; Map</div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "#cbd5e1", fontSize: 12.5, lineHeight: 1.5 }}>
                <MapPin size={15} color="#22d3ee" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <strong style={{ color: "#ffffff" }}>Qalyzer Technologies Pvt. Ltd.</strong><br />
                  Hitech City, Madhapur, Hyderabad,<br />
                  Telangana 500081, India
                </div>
              </div>
              <a
                href="https://maps.google.com/?q=HITEC+City+Madhapur+Hyderabad+500081"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  background: "linear-gradient(135deg, rgba(21, 31, 54, 0.95) 0%, rgba(14, 21, 37, 0.95) 100%)",
                  border: "1px solid #243252",
                  borderRadius: 10,
                  padding: "12px 14px",
                  textDecoration: "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ color: "#22d3ee", fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>17.4435° N, 78.3772° E</span>
                  <ExternalLink size={12} color="#94a3b8" />
                </div>
                <div style={{ color: "#ffffff", fontSize: 12.5, fontWeight: 600 }}>View Interactive Map Location →</div>
                <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>HITEC City Tech Corridor · India Data Residency</div>
              </a>
            </div>
          </div>

          {/* Secured Payment Gateways & Copyright Strip */}
          <div
            style={{
              paddingTop: 22,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div style={{ color: "#94a3b8", fontSize: 12 }}>
              © 2026–2027 <strong style={{ color: "#ffffff" }}>Qalyzer</strong>. All rights reserved. ·{" "}
              <button
                type="button"
                onClick={() => setActiveLegalKey("corporate")}
                style={{ background: "none", border: "none", color: "#22d3ee", fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0 }}
              >
                Corporate Policy 2026–2027
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#34d399", fontSize: 11.5, fontWeight: 600, marginRight: 2 }}>
                <ShieldCheck size={14} /> 256-Bit SSL Secured ·
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#cbd5e1", fontSize: 11.5, fontWeight: 600, marginRight: 4 }}>
                <CreditCard size={14} color="#22d3ee" /> Credit &amp; Debit Cards:
              </span>
              {[
                { name: "PayU", src: "https://upload.wikimedia.org/wikipedia/commons/f/f3/PayU.svg", h: 16 },
                { name: "Razorpay", src: "https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg", h: 15 },
                { name: "Visa", src: "https://upload.wikimedia.org/wikipedia/commons/9/98/Visa_Inc._logo_%282021%E2%80%93present%29.svg", h: 13 },
                { name: "Mastercard", src: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg", h: 17 },
                { name: "RuPay", src: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Rupay-Logo.png", h: 16 },
                { name: "UPI", src: "https://upload.wikimedia.org/wikipedia/commons/a/a2/UPI-Logo.png", h: 15 },
                { name: "BHIM", src: "https://upload.wikimedia.org/wikipedia/commons/6/65/BHIM_logo.svg", h: 16 },
              ].map((gw) => (
                <div
                  key={gw.name}
                  title={`Accepted: ${gw.name}`}
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    borderRadius: 6,
                    padding: "4px 9px",
                    height: 28,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
                  }}
                >
                  <img
                    src={gw.src}
                    alt={gw.name}
                    style={{ height: gw.h, width: "auto", objectFit: "contain", display: "block" }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = "inline";
                    }}
                  />
                  <span style={{ display: "none", color: "#0f172a", fontSize: 10.5, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace" }}>
                    {gw.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {activeLegalKey && LEGAL_POLICIES[activeLegalKey] && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(7, 11, 20, 0.82)", backdropFilter: "blur(4px)", zIndex: 90, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 660, maxHeight: "85vh", overflowY: "auto", backgroundColor: "#0e1525", border: "1px solid #243252", borderRadius: 12, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #243252", paddingBottom: 12 }}>
              <div>
                <div style={{ color: "#22d3ee", fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{LEGAL_POLICIES[activeLegalKey].eyebrow}</div>
                <h3 className="font-display" style={{ color: "#ffffff", fontSize: 19, fontWeight: 700, margin: "4px 0 0" }}>{LEGAL_POLICIES[activeLegalKey].title}</h3>
              </div>
              <button type="button" onClick={() => setActiveLegalKey(null)} style={{ background: "#151f36", border: "1px solid #243252", color: "#cbd5e1", borderRadius: 8, padding: "6px 12px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                Close
              </button>
            </div>
            <div style={{ color: "#cbd5e1", fontSize: 13.5, lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 12 }}>
              {LEGAL_POLICIES[activeLegalKey].sections.map((sec) => (
                <div key={sec.heading}>
                  <div style={{ color: "#ffffff", fontWeight: 700, marginBottom: 4 }}>{sec.heading}</div>
                  <p style={{ margin: 0 }}>{sec.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
