import React, { useState, useEffect, useMemo } from "react";
import {
  Shield, UserPlus, Search, CheckCircle2, AlertCircle, Building2,
  Users, LayoutGrid, Upload, Download, Smartphone, QrCode, X,
  Award, Check, Sparkles, Filter, RefreshCw, Layers, Lock, Unlock
} from "lucide-react";
import { adminPortalApi, authApi } from "../lib/api";

const ALL_PLATFORM_FEATURES = [
  { id: "dashboard", label: "Audit Dashboard (Critical Alerts)", category: "Core" },
  { id: "sop_parameters", label: "SOP & Parameters (Operations)", category: "Operations" },
  { id: "scores", label: "Call Scores, Transcripts & Re-audit", category: "Operations" },
  { id: "agents", label: "Agent Mapping & 24–48h Auto-Disable", category: "Operations" },
  { id: "qctools", label: "7 QC Tools", category: "Operations" },
  { id: "csvupload", label: "CSV Upload", category: "Operations" },
  { id: "reports", label: "Reports (Daily, Weekly, Monthly)", category: "Reporting" },
  { id: "audittrail", label: "ISO Audit Trail", category: "Reporting" },
  { id: "sales_forecasting", label: "AI Sales Forecasting", category: "Intelligence" },
  { id: "data_fishing", label: "Ask Qalyzer Data Fishing", category: "Intelligence" },
  { id: "knowledge_hub", label: "Products & Effective SOPs", category: "Intelligence" },
  { id: "crm_setup", label: "CRM Setup (Knowlarity & Webhooks)", category: "Infrastructure" },
  { id: "settings", label: "Audit Configuration", category: "Infrastructure" },
  { id: "cloudflare_db", label: "Cloudflare D1 & R2", category: "Infrastructure" },
  { id: "payu_billing", label: "PayU & Razorpay Billing", category: "Billing" },
  { id: "admin_access", label: "Role Dashboards & Access Control", category: "Governance" },
  { id: "admin_home_cms", label: "Edit & Update Home Page CMS", category: "Governance" },
  { id: "admin_email", label: "Email Automation Studio", category: "Governance" },
  { id: "admin_team", label: "Team Behind Profiles", category: "Governance" },
  { id: "admin_subscriptions", label: "Billing & Dual Gateways", category: "Billing" },
  { id: "admin_enquiries", label: "Inbound Enquiries", category: "Governance" },
  { id: "admin_search", label: "Universal Search", category: "Governance" },
];

const ROLE_OPTIONS = [
  { id: "super_admin", label: "Employee: Super Admin", short: "Super Admin", group: "Platform Employees" },
  { id: "admin", label: "Employee: Administrator", short: "Administrator", group: "Platform Employees" },
  { id: "manager", label: "Employee: Manager", short: "Manager", group: "Platform Employees" },
  { id: "sales", label: "Employee: Sales Team", short: "Sales Team", group: "Platform Employees" },
  { id: "client_super_admin", label: "Client Org: Client Super Admin", short: "Client Super Admin", group: "Client Organizations" },
  { id: "client_admin", label: "Client Org: Client Admin", short: "Client Admin", group: "Client Organizations" },
  { id: "client_manager", label: "Client Org: Manager", short: "Client Manager", group: "Client Organizations" },
  { id: "client", label: "Client Org: Client Viewer", short: "Client Viewer", group: "Client Organizations" },
];

function AnimatedTogglePill({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      style={{
        width: 44,
        height: 24,
        borderRadius: 999,
        padding: 2,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        background: checked ? "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)" : "#cbd5e1",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: checked ? "flex-end" : "flex-start",
        transition: "all 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: checked ? "0 2px 10px rgba(37, 99, 235, 0.35)" : "inset 0 1px 2px rgba(15, 23, 42, 0.12)",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "#ffffff",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.25)",
          transition: "transform 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
    </button>
  );
}

export default function AdminAccessControlModule({ currentUser, onRoleFeaturesUpdated }) {
  const [subTab, setSubTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterType, setFilterType] = useState("ALL");
  const [filterCompany, setFilterCompany] = useState("ALL");
  const [filterRole, setFilterRole] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Feedback
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Role Feature Matrix
  const [roleFeatures, setRoleFeatures] = useState({});
  const [selectedMatrixRole, setSelectedMatrixRole] = useState("admin");
  const [savingMatrix, setSavingMatrix] = useState(false);

  // Per-Company Module & Logo
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [savingCompany, setSavingCompany] = useState(false);

  // 2FA QR Modal
  const [twoFaModal, setTwoFaModal] = useState(null);
  const [twoFaMap, setTwoFaMap] = useState({});

  // New User Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    user_type: "employee",
    role: "manager",
    subscription_tier: "Growth Professional",
  });
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    refreshAll();
  }, [filterType]);

  function notifySuccess(msg) {
    setErrorMsg("");
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg((prev) => (prev === msg ? "" : prev)), 4000);
  }

  async function refreshAll() {
    await Promise.all([loadUsers(), loadRoleMatrix(), loadCompanies()]);
  }

  async function loadCompanies() {
    try {
      const res = await adminPortalApi.getCompanies();
      const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      setCompanies(list);
      if (!selectedCompanyId && list[0]?.id) setSelectedCompanyId(list[0].id);
    } catch {}
  }

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await adminPortalApi.getAccessUsers(filterType === "ALL" ? "" : filterType);
      const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      setUsers(list);
      const map = {};
      list.forEach((u) => {
        if (u?.email) map[u.email] = Boolean(u.two_factor_enabled);
      });
      setTwoFaMap((prev) => ({ ...map, ...prev }));
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load access users");
    } finally {
      setLoading(false);
    }
  }

  async function loadRoleMatrix() {
    try {
      const res = await adminPortalApi.getRoleFeatures();
      const data = res?.data && typeof res.data === "object" ? res.data : res;
      if (data && typeof data === "object") setRoleFeatures(data);
    } catch {}
  }

  // One-click Status Toggle (D1 persisted)
  async function handleToggleStatus(user) {
    const nextStatus = user.status === "ACTIVE" ? "REVOKED" : "ACTIVE";
    setActionLoadingId(user.id);
    setErrorMsg("");
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)));
    try {
      await adminPortalApi.updateUserAccess(user.id, { status: nextStatus });
      notifySuccess(`ISO Access Control: ${user.name} set to ${nextStatus} (Cloudflare D1 synced).`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to update access");
      loadUsers();
    } finally {
      setActionLoadingId(null);
    }
  }

  // One-click Role Update (D1 persisted)
  async function handleQuickRoleChange(user, nextRole) {
    setActionLoadingId(user.id);
    setErrorMsg("");
    const nextType = nextRole.startsWith("client") ? "client" : "employee";
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: nextRole, user_type: nextType } : u)));
    try {
      await adminPortalApi.updateUserAccess(user.id, { role: nextRole, user_type: nextType });
      notifySuccess(`Role updated to "${nextRole}" for ${user.name}.`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to update role");
      loadUsers();
    } finally {
      setActionLoadingId(null);
    }
  }

  // One-click Client Admin Panel Allocation
  async function handleAllocateClientPanel(user) {
    setActionLoadingId(user.id);
    setErrorMsg("");
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: "client_super_admin", status: "ACTIVE" } : u)));
    try {
      const res = await adminPortalApi.allocateClientPanel(user.id, "client_super_admin");
      notifySuccess(res?.message || `Allocated Client Super Admin Panel to ${user.name}.`);
    } catch (err) {
      setErrorMsg(err?.message || "Allocation failed");
      loadUsers();
    } finally {
      setActionLoadingId(null);
    }
  }

  // One-click 2FA Toggle
  async function handleToggle2FA(user, provider = "both") {
    const currentlyEnabled = Boolean(twoFaMap[user.email]);
    const nextEnabled = !currentlyEnabled;
    setActionLoadingId(user.id);
    setErrorMsg("");
    try {
      const res = await authApi.configure2FA({ email: user.email, enabled: nextEnabled, provider });
      const data = res?.data || res;
      setTwoFaMap((prev) => ({ ...prev, [user.email]: nextEnabled }));
      if (nextEnabled && data?.qr_url) {
        setTwoFaModal({ ...data, name: user.name });
      }
      notifySuccess(`2FA (Google & Microsoft Authenticator) ${nextEnabled ? "enabled" : "disabled"} for ${user.email}.`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to update 2FA settings");
    } finally {
      setActionLoadingId(null);
    }
  }

  // One-click Role Matrix Feature Toggle (immediately persists to Cloudflare D1)
  async function handleOneClickMatrixToggle(featureId) {
    const current = Array.isArray(roleFeatures[selectedMatrixRole]) ? roleFeatures[selectedMatrixRole] : [];
    const next = current.includes(featureId) ? current.filter((f) => f !== featureId) : [...current, featureId];
    setRoleFeatures((prev) => ({ ...prev, [selectedMatrixRole]: next }));
    setSavingMatrix(true);
    try {
      const updated = await adminPortalApi.updateRoleFeatures(selectedMatrixRole, next);
      const map = updated?.data || updated;
      if (map && typeof map === "object") {
        setRoleFeatures(map);
        if (typeof onRoleFeaturesUpdated === "function") onRoleFeaturesUpdated(map);
      }
      notifySuccess(`Updated "${selectedMatrixRole}" module visibility in Cloudflare D1.`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to update role matrix");
    } finally {
      setSavingMatrix(false);
    }
  }

  // One-click Company Module Toggle (immediately persists to Cloudflare D1)
  async function handleOneClickCompanyModuleToggle(comp, featureId) {
    const curr = comp.enabled_modules || [];
    const next = curr.includes(featureId) ? curr.filter((x) => x !== featureId) : [...curr, featureId];
    const updatedComp = { ...comp, enabled_modules: next };
    setCompanies((prev) => prev.map((c) => (c.id === comp.id ? updatedComp : c)));
    setSavingCompany(true);
    try {
      await adminPortalApi.upsertCompany(updatedComp);
      notifySuccess(`Updated module "${featureId}" for ${comp.company_name} in Cloudflare D1.`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save company module");
    } finally {
      setSavingCompany(false);
    }
  }

  async function handleSaveCompanyLogo(comp, logoUrl) {
    const updatedComp = { ...comp, logo_url: logoUrl };
    setCompanies((prev) => prev.map((c) => (c.id === comp.id ? updatedComp : c)));
    setSavingCompany(true);
    try {
      await adminPortalApi.upsertCompany(updatedComp);
      notifySuccess(`Logo saved for ${comp.company_name} in Cloudflare D1.`);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save logo");
    } finally {
      setSavingCompany(false);
    }
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    setAddingUser(true);
    setErrorMsg("");
    try {
      await adminPortalApi.addAccessUser(newUser);
      notifySuccess(`Provisioned ${newUser.name} (${newUser.role}) & synced to Cloudflare D1.`);
      setShowAddModal(false);
      setNewUser({ name: "", email: "", phone: "", company_name: "", user_type: "employee", role: "manager", subscription_tier: "Growth Professional" });
      loadUsers();
    } catch (err) {
      setErrorMsg(err?.message || "Failed to create user");
    } finally {
      setAddingUser(false);
    }
  }

  function handleExportUsersCsv() {
    if (!filteredUsers.length) return;
    const headers = ["Name", "Email", "Company", "Type", "Role", "Status", "2FA"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...filteredUsers.map((u) => [u.name, u.email, u.company_name, u.user_type, u.role, u.status, twoFaMap[u.email] ? "ENABLED" : "DISABLED"].map(esc).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `auditai-iso-governance-users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const uniqueCompanies = useMemo(() => {
    const set = new Set();
    users.forEach((u) => { if (u.company_name) set.add(u.company_name); });
    companies.forEach((c) => { if (c.company_name) set.add(c.company_name); });
    return Array.from(set);
  }, [users, companies]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (filterCompany !== "ALL" && u.company_name !== filterCompany) return false;
      if (filterRole !== "ALL" && u.role !== filterRole) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.company_name || "").toLowerCase().includes(q) ||
        (u.role || "").toLowerCase().includes(q)
      );
    });
  }, [users, filterCompany, filterRole, searchQuery]);

  const isClientAdmin = (currentUser?.role || "").startsWith("client");
  const editableRoles = isClientAdmin
    ? ROLE_OPTIONS.filter((r) => r.group === "Client Organizations" && r.id !== "client_super_admin")
    : ROLE_OPTIONS.filter((r) => r.id !== "super_admin");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, fontFamily: "Inter, system-ui, sans-serif", color: "#0f172a" }}>
      <style>{`
        @keyframes isoFadeSlide {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .iso-card-anim {
          animation: isoFadeSlide 0.28s ease-out both;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .iso-card-anim:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
        }
        .iso-btn-anim {
          transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .iso-btn-anim:hover {
          transform: translateY(-1px);
          filter: brightness(1.03);
        }
      `}</style>

      {/* ISO-Certified Corporate Governance Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 60%, #eff6ff 100%)",
          border: "1px solid #cbd5e1",
          borderTop: "4px solid #0f172a",
          borderRadius: 14,
          padding: "20px 24px",
          boxShadow: "0 4px 20px rgba(15, 23, 42, 0.05)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#0f172a", color: "#ffffff", fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, letterSpacing: 0.6, textTransform: "uppercase" }}>
              <Award size={12} color="#38bdf8" /> ISO/IEC 27001:2022 Access Control
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0", fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
              <CheckCircle2 size={12} /> Cloudflare D1 Live Sync
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999 }}>
              <Sparkles size={12} /> One-Click Governance
            </span>
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, fontFamily: "Space Grotesk, Inter, sans-serif", margin: 0, display: "flex", alignItems: "center", gap: 10, color: "#0f172a" }}>
            <Shield size={22} color="#0284c7" /> Enterprise Governance &amp; Access Control Plane
          </h2>
          <div style={{ fontSize: 13, color: "#475569", marginTop: 3 }}>
            Filter by company, name, or role. Every module toggle, role assignment, and branding change updates Cloudflare D1 with a single click.
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "users", label: `Directory & Roles (${users.length})`, icon: Users },
            { id: "matrix", label: "Role Module Matrix", icon: LayoutGrid },
            ...(!isClientAdmin ? [{ id: "companies", label: `Company Modules & Logos (${companies.length})`, icon: Building2 }] : []),
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className="iso-btn-anim"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  background: active ? "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)" : "#ffffff",
                  color: active ? "#ffffff" : "#0f172a",
                  border: `1px solid ${active ? "#0f172a" : "#cbd5e1"}`,
                  borderRadius: 10,
                  padding: "9px 16px",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: active ? "0 6px 16px rgba(15, 23, 42, 0.18)" : "0 1px 2px rgba(15, 23, 42, 0.04)",
                }}
              >
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banners */}
      {successMsg && (
        <div className="iso-card-anim" style={{ display: "flex", alignItems: "center", gap: 10, background: "#ecfdf5", border: "1px solid #10b981", borderRadius: 10, padding: "11px 16px", color: "#065f46", fontSize: 13, fontWeight: 600 }}>
          <CheckCircle2 size={17} color="#059669" /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="iso-card-anim" style={{ display: "flex", alignItems: "center", gap: 10, background: "#fef2f2", border: "1px solid #ef4444", borderRadius: 10, padding: "11px 16px", color: "#991b1b", fontSize: 13, fontWeight: 600 }}>
          <AlertCircle size={17} color="#dc2626" /> {errorMsg}
        </div>
      )}

      {/* SUBTAB 1: ISO Directory & One-Click Role Control */}
      {subTab === "users" && (
        <div className="iso-card-anim" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Filter Bar */}
          <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 12, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
              <div style={{ position: "relative", minWidth: 230, flex: "1 1 230px", maxWidth: 300 }}>
                <Search size={14} color="#64748b" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, email, role..."
                  style={{ width: "100%", boxSizing: "border-box", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 12px 8px 32px", fontSize: 12.5, color: "#0f172a", outline: "none" }}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Building2 size={14} color="#475569" />
                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 10px", fontSize: 12.5, fontWeight: 600, color: "#0f172a" }}
                >
                  <option value="ALL">All Companies ({uniqueCompanies.length})</option>
                  {uniqueCompanies.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Filter size={14} color="#475569" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 10px", fontSize: 12.5, fontWeight: 600, color: "#0f172a" }}
                >
                  <option value="ALL">All Roles</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.id} value={r.id}>{r.short}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 8, padding: 3, gap: 2 }}>
                {["ALL", "employee", "client"].map((ft) => (
                  <button
                    key={ft}
                    onClick={() => setFilterType(ft)}
                    style={{
                      background: filterType === ft ? "#ffffff" : "transparent",
                      color: filterType === ft ? "#0f172a" : "#64748b",
                      border: "none",
                      borderRadius: 6,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: filterType === ft ? "0 1px 3px rgba(15, 23, 42, 0.1)" : "none",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {ft === "ALL" ? "All Types" : ft === "employee" ? "Employees" : "Clients"}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={refreshAll}
                className="iso-btn-anim"
                style={{ display: "flex", alignItems: "center", gap: 6, background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}
              >
                <RefreshCw size={14} /> Sync
              </button>
              <button
                type="button"
                onClick={handleExportUsersCsv}
                className="iso-btn-anim"
                style={{ display: "flex", alignItems: "center", gap: 6, background: "#ffffff", color: "#0284c7", border: "1px solid #bae6fd", borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="iso-btn-anim"
                style={{ display: "flex", alignItems: "center", gap: 6, background: "linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)", color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12.5, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(2, 132, 199, 0.25)" }}
              >
                <UserPlus size={14} /> Provision User
              </button>
            </div>
          </div>

          {/* Provision User Modal */}
          {showAddModal && (
            <form onSubmit={handleCreateUser} className="iso-card-anim" style={{ background: "#ffffff", border: "1.5px solid #0284c7", borderRadius: 12, padding: 20, boxShadow: "0 12px 30px rgba(2, 132, 199, 0.12)" }}>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 14, color: "#0f172a" }}>Provision New ISO-Governed User</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 14 }}>
                <input required placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, color: "#0f172a" }} />
                <input required type="email" placeholder="Work Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, color: "#0f172a" }} />
                <input placeholder="Company / Organization" value={newUser.company_name} onChange={(e) => setNewUser({ ...newUser, company_name: e.target.value })} style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, color: "#0f172a" }} />
                <select
                  value={newUser.user_type}
                  onChange={(e) => setNewUser({ ...newUser, user_type: e.target.value, role: e.target.value === "client" ? "client_super_admin" : "manager" })}
                  style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, color: "#0f172a" }}
                >
                  <option value="employee">Platform Employee</option>
                  <option value="client">Client Organization</option>
                </select>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 12px", fontSize: 12.5, color: "#0f172a" }}
                >
                  {ROLE_OPTIONS.filter((r) => (newUser.user_type === "client" ? r.group === "Client Organizations" : r.group === "Platform Employees")).map((r) => (
                    <option key={r.id} value={r.id}>{r.short}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="submit" disabled={addingUser} style={{ background: "linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)", color: "#ffffff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
                  {addingUser ? "Provisioning..." : "Create & Sync to D1"}
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 16px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Directory Table */}
          <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 12, overflowX: "auto", boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6 }}>
                  <th style={{ padding: "13px 16px" }}>Identity &amp; Organization</th>
                  <th style={{ padding: "13px 16px" }}>Assigned Role (1-Click)</th>
                  <th style={{ padding: "13px 16px" }}>Compliance Status</th>
                  <th style={{ padding: "13px 16px" }}>One-Click Controls</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ padding: 28, textAlign: "center", color: "#64748b" }}>Loading ISO directory from Cloudflare D1...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: 28, textAlign: "center", color: "#64748b" }}>No accounts match the active filters.</td></tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isActive = u.status === "ACTIVE";
                    return (
                      <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9", fontSize: 13, transition: "background 0.15s ease" }}>
                        <td style={{ padding: "13px 16px" }}>
                          <div style={{ fontWeight: 700, color: "#0f172a" }}>{u.name}</div>
                          <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                            {u.email} · <span style={{ color: "#0284c7", fontWeight: 600 }}>{u.company_name}</span>
                          </div>
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          <select
                            disabled={actionLoadingId === u.id}
                            value={u.role}
                            onChange={(e) => handleQuickRoleChange(u, e.target.value)}
                            style={{ background: "#eff6ff", color: "#1e40af", border: "1px solid #bfdbfe", borderRadius: 8, padding: "5px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r.id} value={r.id}>{r.short}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            background: isActive ? "#ecfdf5" : "#fef2f2",
                            color: isActive ? "#047857" : "#b91c1c",
                            border: `1px solid ${isActive ? "#a7f3d0" : "#fecaca"}`,
                            padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 700,
                          }}>
                            <span style={{ width: 6, height: 6, borderRadius: "50%", background: isActive ? "#10b981" : "#ef4444" }} />
                            {u.status}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                          <button
                            disabled={actionLoadingId === u.id}
                            onClick={() => handleToggleStatus(u)}
                            className="iso-btn-anim"
                            style={{
                              display: "inline-flex", alignItems: "center", gap: 5,
                              background: isActive ? "#fef2f2" : "#ecfdf5",
                              color: isActive ? "#dc2626" : "#059669",
                              border: `1px solid ${isActive ? "#fecaca" : "#a7f3d0"}`,
                              borderRadius: 8, padding: "6px 12px", fontSize: 11.5, fontWeight: 700, cursor: "pointer",
                            }}
                          >
                            {isActive ? <><Lock size={12} /> Revoke</> : <><Unlock size={12} /> Activate</>}
                          </button>

                          {u.user_type === "client" && u.role !== "client_super_admin" && (
                            <button
                              disabled={actionLoadingId === u.id}
                              onClick={() => handleAllocateClientPanel(u)}
                              className="iso-btn-anim"
                              style={{
                                background: "linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)", color: "#ffffff", border: "none",
                                borderRadius: 8, padding: "6px 12px", fontSize: 11.5, fontWeight: 700, cursor: "pointer",
                              }}
                            >
                              Promote to Client Admin
                            </button>
                          )}

                          <button
                            disabled={actionLoadingId === u.id}
                            onClick={() => handleToggle2FA(u, "both")}
                            className="iso-btn-anim"
                            style={{
                              display: "inline-flex", alignItems: "center", gap: 5,
                              background: twoFaMap[u.email] ? "#ecfdf5" : "#f8fafc",
                              color: twoFaMap[u.email] ? "#047857" : "#334155",
                              border: `1px solid ${twoFaMap[u.email] ? "#a7f3d0" : "#cbd5e1"}`,
                              borderRadius: 8, padding: "6px 12px", fontSize: 11.5, fontWeight: 700, cursor: "pointer",
                            }}
                          >
                            <Smartphone size={12} /> {twoFaMap[u.email] ? "2FA Active" : "Enable 2FA"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 2: One-Click Role Feature Visibility Matrix */}
      {subTab === "matrix" && (
        <div className="iso-card-anim" style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 18, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 }}>
              Target Role Dashboard
            </div>
            {editableRoles.map((r) => {
              const active = selectedMatrixRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedMatrixRole(r.id)}
                  className="iso-btn-anim"
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: active ? "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)" : "#ffffff",
                    color: active ? "#ffffff" : "#0f172a",
                    border: `1px solid ${active ? "#0f172a" : "#cbd5e1"}`,
                    cursor: "pointer",
                    boxShadow: active ? "0 6px 16px rgba(15, 23, 42, 0.16)" : "none",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: active ? "#93c5fd" : "#64748b", marginTop: 2 }}>
                    {(roleFeatures[r.id] || []).length} of {ALL_PLATFORM_FEATURES.length} modules active
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 14, padding: 22, boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                  Module Permissions: <span style={{ color: "#0284c7" }}>{selectedMatrixRole}</span>
                </h3>
                <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2 }}>
                  Click any switch to update Cloudflare D1 &amp; live sidebar access immediately. {savingMatrix && <strong style={{ color: "#0284c7" }}>Syncing...</strong>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={async () => {
                    const allIds = ALL_PLATFORM_FEATURES.map((f) => f.id);
                    setRoleFeatures((prev) => ({ ...prev, [selectedMatrixRole]: allIds }));
                    const updated = await adminPortalApi.updateRoleFeatures(selectedMatrixRole, allIds);
                    if (typeof onRoleFeaturesUpdated === "function") onRoleFeaturesUpdated(updated?.data || updated);
                    notifySuccess(`Enabled all ${allIds.length} modules for ${selectedMatrixRole}.`);
                  }}
                  className="iso-btn-anim"
                  style={{ background: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  Enable All
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const minimal = ["dashboard", "reports"];
                    setRoleFeatures((prev) => ({ ...prev, [selectedMatrixRole]: minimal }));
                    const updated = await adminPortalApi.updateRoleFeatures(selectedMatrixRole, minimal);
                    if (typeof onRoleFeaturesUpdated === "function") onRoleFeaturesUpdated(updated?.data || updated);
                    notifySuccess(`Set minimal ISO baseline access for ${selectedMatrixRole}.`);
                  }}
                  className="iso-btn-anim"
                  style={{ background: "#f8fafc", color: "#475569", border: "1px solid #cbd5e1", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  Minimal Baseline
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
              {ALL_PLATFORM_FEATURES.map((feat) => {
                const enabled = (roleFeatures[selectedMatrixRole] || []).includes(feat.id);
                return (
                  <div
                    key={feat.id}
                    onClick={() => handleOneClickMatrixToggle(feat.id)}
                    className="iso-card-anim"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1.5px solid ${enabled ? "#0284c7" : "#e2e8f0"}`,
                      background: enabled ? "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)" : "#f8fafc",
                      cursor: "pointer",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 800, color: enabled ? "#0284c7" : "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5 }}>{feat.category}</div>
                      <div style={{ fontSize: 12.5, fontWeight: enabled ? 700 : 500, color: "#0f172a", marginTop: 2 }}>{feat.label}</div>
                    </div>
                    <AnimatedTogglePill checked={enabled} onChange={(e) => { e.stopPropagation(); handleOneClickMatrixToggle(feat.id); }} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: Per-Company Modules & Logos (One-Click D1 Persistence) */}
      {subTab === "companies" && (
        <div className="iso-card-anim" style={{ display: "grid", gridTemplateColumns: "290px 1fr", gap: 18, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6 }}>
              Client Organizations
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newCompanyName.trim()) return;
                setSavingCompany(true);
                try {
                  const res = await adminPortalApi.upsertCompany({ company_name: newCompanyName.trim() });
                  const created = res?.data || res;
                  setNewCompanyName("");
                  await loadCompanies();
                  if (created?.id) setSelectedCompanyId(created.id);
                  notifySuccess(`Organization "${created?.company_name}" created in Cloudflare D1.`);
                } catch (err) {
                  setErrorMsg(err?.message || "Failed to add company");
                } finally {
                  setSavingCompany(false);
                }
              }}
              style={{ display: "flex", gap: 6 }}
            >
              <input
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                placeholder="New company name..."
                style={{ flex: 1, background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 10px", fontSize: 12.5, color: "#0f172a" }}
              />
              <button type="submit" disabled={savingCompany} style={{ background: "#0f172a", color: "#ffffff", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                Add
              </button>
            </form>

            {companies.map((comp) => {
              const active = comp.id === selectedCompanyId;
              return (
                <button
                  key={comp.id}
                  onClick={() => setSelectedCompanyId(comp.id)}
                  className="iso-btn-anim"
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: active ? "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)" : "#ffffff",
                    color: active ? "#ffffff" : "#0f172a",
                    border: `1px solid ${active ? "#0f172a" : "#cbd5e1"}`,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  {comp.logo_url ? (
                    <img src={comp.logo_url} alt={comp.company_name} style={{ width: 30, height: 30, borderRadius: 6, objectFit: "contain", background: "#ffffff", padding: 2 }} />
                  ) : (
                    <Building2 size={18} color={active ? "#38bdf8" : "#0284c7"} />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{comp.company_name}</div>
                    <div style={{ fontSize: 11, color: active ? "#93c5fd" : "#64748b" }}>{(comp.enabled_modules || []).length} modules active</div>
                  </div>
                </button>
              );
            })}
          </div>

          {(() => {
            const comp = companies.find((c) => c.id === selectedCompanyId);
            if (!comp) return null;
            return (
              <div style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 14, padding: 22 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {comp.logo_url && (
                      <img src={comp.logo_url} alt={comp.company_name} style={{ width: 46, height: 46, borderRadius: 8, objectFit: "contain", border: "1px solid #cbd5e1", background: "#f8fafc", padding: 4 }} />
                    )}
                    <div>
                      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>{comp.company_name}</h3>
                      <div style={{ fontSize: 12.5, color: "#64748b" }}>
                        One-click company module governance &amp; corporate logo branding. {savingCompany && <strong style={{ color: "#0284c7" }}>Syncing...</strong>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logo Upload */}
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, marginBottom: 18, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd", borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    <Upload size={14} /> Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => handleSaveCompanyLogo(comp, String(reader.result || ""));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={comp.logo_url || ""}
                    onChange={(e) => setCompanies((prev) => prev.map((c) => (c.id === comp.id ? { ...c, logo_url: e.target.value } : c)))}
                    onBlur={(e) => handleSaveCompanyLogo(comp, e.target.value)}
                    placeholder="Or paste company logo URL (auto-saves to Cloudflare D1)..."
                    style={{ flex: 1, minWidth: 220, background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 12px", fontSize: 12.5, color: "#0f172a" }}
                  />
                </div>

                {/* One-Click Module Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
                  {ALL_PLATFORM_FEATURES.map((feat) => {
                    const enabled = (comp.enabled_modules || []).includes(feat.id);
                    return (
                      <div
                        key={feat.id}
                        onClick={() => handleOneClickCompanyModuleToggle(comp, feat.id)}
                        className="iso-card-anim"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                          padding: "12px 14px",
                          borderRadius: 10,
                          border: `1.5px solid ${enabled ? "#0284c7" : "#e2e8f0"}`,
                          background: enabled ? "linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)" : "#f8fafc",
                          cursor: "pointer",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 800, color: enabled ? "#0284c7" : "#94a3b8", textTransform: "uppercase" }}>{feat.category}</div>
                          <div style={{ fontSize: 12.5, fontWeight: enabled ? 700 : 500, color: "#0f172a", marginTop: 2 }}>{feat.label}</div>
                        </div>
                        <AnimatedTogglePill checked={enabled} onChange={(e) => { e.stopPropagation(); handleOneClickCompanyModuleToggle(comp, feat.id); }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 2FA Authenticator QR Modal */}
      {twoFaModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9998, background: "rgba(15, 23, 42, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div className="iso-card-anim" style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: 14, padding: 24, maxWidth: 400, width: "100%", textAlign: "center", position: "relative" }}>
            <button onClick={() => setTwoFaModal(null)} style={{ position: "absolute", top: 12, right: 12, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, width: 28, height: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={15} />
            </button>
            <QrCode size={28} color="#0284c7" style={{ marginBottom: 8 }} />
            <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 800, color: "#0f172a" }}>Google &amp; Microsoft Authenticator 2FA</h3>
            <div style={{ fontSize: 12, color: "#475569", marginBottom: 14 }}>
              2FA activated for <strong>{twoFaModal.email}</strong>
            </div>
            {twoFaModal.qr_url && (
              <img src={twoFaModal.qr_url} alt="2FA QR Code" style={{ width: 180, height: 180, borderRadius: 10, border: "1px solid #cbd5e1", padding: 6, background: "#ffffff", marginBottom: 12 }} />
            )}
            <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, padding: "8px 12px", fontSize: 11.5, fontFamily: "JetBrains Mono", color: "#0f172a", wordBreak: "break-all" }}>
              Secret Key: <strong>{twoFaModal.secret}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
