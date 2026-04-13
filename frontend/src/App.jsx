import { useState, useEffect } from "react";

const API_BASE = "http://localhost:8002";

const STATUS_COLORS = {
  "Draft":       { bg: "#f3f4f6", text: "#374151", border: "#d1d5db" },
  "In Review":   { bg: "#fef3c7", text: "#d97706", border: "#fcd34d" },
  "Approved":    { bg: "#dcfce7", text: "#16a34a", border: "#86efac" },
  "Rejected":    { bg: "#fee2e2", text: "#dc2626", border: "#fca5a5" },
  "Implemented": { bg: "#dbeafe", text: "#2563eb", border: "#93c5fd" },
  "Cancelled":   { bg: "#f3f4f6", text: "#9ca3af", border: "#e5e7eb" },
};

const PRIORITY_COLORS = {
  "Critical": "#dc2626",
  "High":     "#d97706",
  "Medium":   "#2563eb",
  "Low":      "#6b7280",
};

function StatusBadge({ status }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS["Draft"];
  return (
    <span style={{
      background: colors.bg, color: colors.text,
      border: `1px solid ${colors.border}`,
      fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4
    }}>{status}</span>
  );
}

function PriorityDot({ priority }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{
        width: 8, height: 8, borderRadius: "50%",
        background: PRIORITY_COLORS[priority] || "#6b7280",
        display: "inline-block"
      }} />
      <span style={{ fontSize: 12, color: "#374151" }}>{priority}</span>
    </span>
  );
}

function StatCard({ label, value, color, subtitle }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 12, padding: "20px 24px",
      border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
    }}>
      <div style={{ fontSize: 13, color: "#6b7280", fontWeight: 500, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: color || "#111827" }}>{value}</div>
      {subtitle && <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>{subtitle}</div>}
    </div>
  );
}

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [ecos, setEcos] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newEco, setNewEco] = useState({
    title: "", priority: "Medium", program: "",
    change_type: "Design Change", description: "",
    affected_parts: 1, assigned_to: ""
  });

  useEffect(() => {
    fetchDashboard();
    fetchEcos();
  }, []);

  useEffect(() => {
    fetchEcos();
  }, [filterStatus, filterPriority]);

  async function fetchDashboard() {
    try {
      const res = await fetch(`${API_BASE}/api/dashboard`);
      const data = await res.json();
      setDashboard(data);
    } catch {}
    setLoading(false);
  }

  async function fetchEcos() {
    try {
      let url = `${API_BASE}/api/ecos?`;
      if (filterStatus) url += `status=${filterStatus}&`;
      if (filterPriority) url += `priority=${filterPriority}`;
      const res = await fetch(url);
      const data = await res.json();
      setEcos(data.ecos || []);
    } catch {}
  }

  async function createEco() {
    try {
      await fetch(`${API_BASE}/api/ecos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEco)
      });
      setShowCreate(false);
      fetchEcos();
      fetchDashboard();
    } catch {}
  }

  const tabs = ["dashboard", "change orders", "overdue"];

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ textAlign: "center", color: "#6b7280" }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⚙️</div>
        <div>Loading ECO Tracker...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{
        background: "#0f172a", color: "#fff", padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64, boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, background: "#f59e0b", borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18
          }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>ECO/ECR Tracker</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Engineering Change Management Dashboard</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: activeTab === tab ? "#f59e0b" : "transparent",
              color: activeTab === tab ? "#000" : "#fff",
              border: "none", padding: "8px 16px",
              borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500,
              textTransform: "capitalize"
            }}>{tab}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && dashboard && (
          <>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: "0 0 4px" }}>
                Program Overview
              </h2>
              <p style={{ fontSize: 14, color: "#6b7280", margin: 0 }}>
                Real-time engineering change order status across all programs
              </p>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
              <StatCard label="Total ECOs" value={dashboard.total_ecos} />
              <StatCard label="Overdue" value={dashboard.overdue_count} color="#dc2626" subtitle="Requires immediate action" />
              <StatCard label="Critical Open" value={dashboard.critical_open} color="#d97706" />
              <StatCard label="Avg Cycle Time" value={`${dashboard.avg_cycle_time_days}d`} color="#2563eb" />
            </div>

            {/* Status breakdown */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
              <div style={{
                background: "#fff", borderRadius: 12, padding: 24,
                border: "1px solid #e5e7eb"
              }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#111827" }}>
                  Status Breakdown
                </h3>
                {Object.entries(dashboard.by_status || {}).map(([status, count]) => (
                  <div key={status} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: 10
                  }}>
                    <StatusBadge status={status} />
                    <span style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}>{count}</span>
                  </div>
                ))}
              </div>

              <div style={{
                background: "#fff", borderRadius: 12, padding: 24,
                border: "1px solid #e5e7eb"
              }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#111827" }}>
                  By Program
                </h3>
                {Object.entries(dashboard.by_program || {}).map(([prog, count]) => (
                  <div key={prog} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: 10,
                    padding: "8px 12px", background: "#f9fafb", borderRadius: 6
                  }}>
                    <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>{prog}</span>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent ECOs */}
            <div style={{
              background: "#fff", borderRadius: 12, padding: 24,
              border: "1px solid #e5e7eb"
            }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Recently Updated</h3>
              {(dashboard.recent_ecos || []).map((eco, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0", borderBottom: i < 4 ? "1px solid #f3f4f6" : "none"
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{eco.eco_id}</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>{eco.title.substring(0, 50)}...</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <PriorityDot priority={eco.priority} />
                    <StatusBadge status={eco.status} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* CHANGE ORDERS TAB */}
        {activeTab === "change orders" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: 0 }}>
                All Change Orders ({ecos.length})
              </h2>
              <button onClick={() => setShowCreate(true)} style={{
                background: "#0f172a", color: "#fff", border: "none",
                padding: "10px 20px", borderRadius: 8, fontSize: 13,
                fontWeight: 600, cursor: "pointer"
              }}>+ New ECO</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{
                padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db",
                fontSize: 13, background: "#fff"
              }}>
                <option value="">All Statuses</option>
                {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{
                padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db",
                fontSize: 13, background: "#fff"
              }}>
                <option value="">All Priorities</option>
                {["Critical","High","Medium","Low"].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            {/* ECO Table */}
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f9fafb" }}>
                    {["ECO ID", "Title", "Priority", "Status", "Program", "Parts", "Due Date"].map(h => (
                      <th key={h} style={{
                        padding: "12px 16px", textAlign: "left",
                        fontSize: 12, fontWeight: 600, color: "#6b7280",
                        borderBottom: "1px solid #e5e7eb"
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ecos.map((eco, i) => (
                    <tr key={i} style={{
                      borderBottom: "1px solid #f3f4f6",
                      background: eco.is_overdue ? "#fff7ed" : "#fff"
                    }}>
                      <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: "#1e3a5f" }}>
                        {eco.eco_id}
                        {eco.is_overdue && <span style={{ marginLeft: 6, fontSize: 10, color: "#dc2626" }}>⚠️ OVERDUE</span>}
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: 13, color: "#374151", maxWidth: 200 }}>
                        {eco.title.substring(0, 40)}...
                      </td>
                      <td style={{ padding: "12px 16px" }}><PriorityDot priority={eco.priority} /></td>
                      <td style={{ padding: "12px 16px" }}><StatusBadge status={eco.status} /></td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: "#6b7280" }}>{eco.program}</td>
                      <td style={{ padding: "12px 16px", fontSize: 13 }}>{eco.affected_parts}</td>
                      <td style={{ padding: "12px 16px", fontSize: 12, color: eco.is_overdue ? "#dc2626" : "#6b7280" }}>
                        {new Date(eco.due_date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* OVERDUE TAB */}
        {activeTab === "overdue" && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#dc2626", marginBottom: 20 }}>
              ⚠️ Overdue Change Orders
            </h2>
            {ecos.filter(e => e.is_overdue).map((eco, i) => (
              <div key={i} style={{
                background: "#fff", border: "1px solid #fca5a5",
                borderRadius: 12, padding: 20, marginBottom: 12,
                borderLeft: "4px solid #dc2626"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>{eco.eco_id}</span>
                  <PriorityDot priority={eco.priority} />
                </div>
                <div style={{ fontSize: 14, color: "#374151", marginBottom: 8 }}>{eco.title}</div>
                <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#6b7280" }}>
                  <span>Program: {eco.program}</span>
                  <span>Assigned: {eco.assigned_to}</span>
                  <span style={{ color: "#dc2626", fontWeight: 600 }}>
                    Due: {new Date(eco.due_date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
            {ecos.filter(e => e.is_overdue).length === 0 && (
              <div style={{ textAlign: "center", padding: 60, color: "#16a34a" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>No overdue change orders</div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create ECO Modal */}
      {showCreate && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.5)", display: "flex",
          alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div style={{
            background: "#fff", borderRadius: 16, padding: 32,
            width: 500, maxHeight: "90vh", overflowY: "auto"
          }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700 }}>Create New ECO</h3>
            {[
              { label: "Title", key: "title", type: "text" },
              { label: "Program", key: "program", type: "text" },
              { label: "Description", key: "description", type: "text" },
              { label: "Assigned To", key: "assigned_to", type: "text" },
              { label: "Affected Parts", key: "affected_parts", type: "number" },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={newEco[field.key]}
                  onChange={e => setNewEco({ ...newEco, [field.key]: e.target.value })}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: 8,
                    border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box"
                  }}
                />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Priority</label>
              <select value={newEco.priority} onChange={e => setNewEco({ ...newEco, priority: e.target.value })} style={{
                width: "100%", padding: "10px 14px", borderRadius: 8,
                border: "1px solid #d1d5db", fontSize: 14
              }}>
                {["Critical","High","Medium","Low"].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button onClick={() => setShowCreate(false)} style={{
                background: "#f3f4f6", color: "#374151", border: "none",
                padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 600
              }}>Cancel</button>
              <button onClick={createEco} style={{
                background: "#0f172a", color: "#fff", border: "none",
                padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 600
              }}>Create ECO</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
