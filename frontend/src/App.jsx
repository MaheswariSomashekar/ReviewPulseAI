import { useState } from "react"
import axios from "axios"
import { Bar, Pie } from "react-chartjs-2"
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, ArcElement, Title, Tooltip, Legend
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

export default function App() {
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analysing, setAnalysing] = useState(false)
  const [trends, setTrends] = useState(null)
  const [page, setPage] = useState("upload")

  const sentimentColor = (s) => {
    if (s === "positive") return { bg: "#D1FAE5", color: "#065F46" }
    if (s === "negative") return { bg: "#FEE2E2", color: "#991B1B" }
    if (s === "sarcastic") return { bg: "#FEF3C7", color: "#92400E" }
    return { bg: "#F3F4F6", color: "#6B7280" }
  }

  const handleUpload = async (f) => {
    if (!f) return
    setLoading(true)
    setTrends(null)
    setReviews([])
    setStats(null)
    const formData = new FormData()
    formData.append("file", f)
    try {
      const res = await axios.post("http://127.0.0.1:8000/upload", formData)
      setReviews(res.data.reviews || [])
      setStats({ total: res.data.total, duplicates: res.data.duplicates_removed })
      setPage("reviews")
    } catch (err) {
      alert("Upload failed: " + err.message)
    }
    setLoading(false)
  }

  const handleAnalyse = async (f) => {
    if (!f) return
    setAnalysing(true)
    const formData = new FormData()
    formData.append("file", f)
    try {
      const res = await axios.post("http://127.0.0.1:8000/analyse", formData)
      setReviews(res.data.results || [])
      setTrends(res.data.trends)
      setStats(s => ({ ...s, total: res.data.total }))
      setPage("dashboard")
    } catch (err) {
      alert("Analysis failed: " + err.message)
    }
    setAnalysing(false)
  }

  const getChartData = () => {
    const products = [...new Set(reviews.map(r => r.product))]
    const positive = products.map(p =>
      reviews.filter(r => r.product === p && r.sentiment?.overall === "positive").length
    )
    const negative = products.map(p =>
      reviews.filter(r => r.product === p && r.sentiment?.overall === "negative").length
    )
    return { products, positive, negative }
  }

  const sidebarItems = [
    { id: "upload", icon: "📤", label: "Upload" },
    { id: "reviews", icon: "📋", label: "Reviews" },
    { id: "dashboard", icon: "📊", label: "Dashboard" },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F8F7FF", fontFamily: "sans-serif" }}>

      {/* Sidebar */}
      <div style={{
        width: 220, background: "#1E1B4B", display: "flex",
        flexDirection: "column", padding: "24px 0", position: "fixed",
        height: "100vh", boxShadow: "2px 0 12px rgba(0,0,0,0.15)"
      }}>
        <div style={{ padding: "0 24px 32px" }}>
          <div style={{ color: "#A5B4FC", fontSize: 11, fontWeight: 700, letterSpacing: 2, marginBottom: 4 }}>
            REVIEWPULSE
          </div>
          <div style={{ color: "white", fontSize: 20, fontWeight: 700 }}>AI Platform</div>
        </div>

        {sidebarItems.map(item => (
          <div key={item.id} onClick={() => setPage(item.id)} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 24px", cursor: "pointer", transition: "all 0.2s",
            background: page === item.id ? "rgba(165,180,252,0.15)" : "transparent",
            borderLeft: page === item.id ? "3px solid #A5B4FC" : "3px solid transparent",
            color: page === item.id ? "#A5B4FC" : "#9CA3AF",
            fontSize: 15
          }}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}

        {/* Stats in sidebar */}
        {stats && (
          <div style={{ marginTop: "auto", padding: "24px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            <div style={{ color: "#9CA3AF", fontSize: 11, marginBottom: 12, letterSpacing: 1 }}>DATASET</div>
            <div style={{ color: "white", fontSize: 13, marginBottom: 8 }}>📝 {stats.total} reviews</div>
            <div style={{ color: "white", fontSize: 13, marginBottom: 8 }}>🗑️ {stats.duplicates} duplicates</div>
            <div style={{ color: "white", fontSize: 13 }}>📦 3 products</div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: 220, flex: 1, padding: 32 }}>

        {/* ── UPLOAD PAGE ── */}
        {page === "upload" && (
          <div>
            <h1 style={{ color: "#1E1B4B", marginBottom: 4 }}>Upload Reviews</h1>
            <p style={{ color: "#6B7280", marginBottom: 32 }}>Upload your CSV file to begin analysis</p>

            <div style={{
              background: "white", borderRadius: 16, padding: 60,
              textAlign: "center", border: "2px dashed #C7D2FE",
              boxShadow: "0 4px 24px rgba(0,0,0,0.06)", maxWidth: 600
            }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>📂</div>
              <h3 style={{ color: "#1E1B4B", marginBottom: 8 }}>Drop your reviews CSV here</h3>
              <p style={{ color: "#9CA3AF", marginBottom: 24, fontSize: 14 }}>
                Supports CSV with review_text, product, date, rating columns
              </p>
              <input
                type="file" accept=".csv"
                onClick={(e) => { e.target.value = null }}
                onChange={(e) => handleUpload(e.target.files[0])}
                style={{ display: "none" }} id="upload-input"
              />
              <label htmlFor="upload-input" style={{
                padding: "14px 36px", background: "#4F46E5", color: "white",
                borderRadius: 10, cursor: "pointer", fontSize: 16, fontWeight: 600
              }}>
                {loading ? "⏳ Loading..." : "Choose File"}
              </label>
            </div>

            {/* Feature cards */}
            <div style={{ display: "flex", gap: 16, marginTop: 40, maxWidth: 700 }}>
              {[
                { icon: "🔍", title: "Feature Sentiment", desc: "Per-attribute analysis with confidence scores" },
                { icon: "📈", title: "Trend Detection", desc: "Spots emerging complaint patterns automatically" },
                { icon: "🚨", title: "Smart Alerts", desc: "Flags systemic issues before they escalate" },
              ].map((f, i) => (
                <div key={i} style={{
                  flex: 1, background: "white", borderRadius: 12, padding: 20,
                  boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
                }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{f.icon}</div>
                  <div style={{ fontWeight: 600, color: "#1E1B4B", marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 13, color: "#9CA3AF" }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── REVIEWS PAGE ── */}
        {page === "reviews" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <h1 style={{ color: "#1E1B4B", marginBottom: 4 }}>Loaded Reviews</h1>
                <p style={{ color: "#6B7280" }}>{reviews.length} reviews ready for analysis</p>
              </div>
              {!trends && !analysing && (
                <div>
                  <input
                    type="file" accept=".csv" id="analyse-input"
                    style={{ display: "none" }}
                    onClick={(e) => { e.target.value = null }}
                    onChange={(e) => handleAnalyse(e.target.files[0])}
                  />
                  <label htmlFor="analyse-input" style={{
                    padding: "12px 28px", background: "#4F46E5", color: "white",
                    borderRadius: 10, cursor: "pointer", fontSize: 15, fontWeight: 600
                  }}>
                    🔍 Run AI Analysis
                  </label>
                </div>
              )}
              {analysing && (
                <div style={{ color: "#4F46E5", fontWeight: 600 }}>
                  🤖 AI analysing... please wait
                </div>
              )}
            </div>

            <div style={{ background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#4F46E5", color: "white" }}>
                    <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: 500 }}>#</th>
                    <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: 500 }}>Review</th>
                    <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: 500 }}>Product</th>
                    <th style={{ padding: "14px 16px", textAlign: "left", fontWeight: 500 }}>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #F3F4F6", background: i % 2 === 0 ? "#FAFAFA" : "white" }}>
                      <td style={{ padding: "12px 16px", color: "#9CA3AF", fontSize: 13 }}>{i + 1}</td>
                      <td style={{ padding: "12px 16px", color: "#374151" }}>{r.review_text}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ background: "#EEF2FF", color: "#4F46E5", padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                          {r.product}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>{"⭐".repeat(Number(r.rating) || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── DASHBOARD PAGE ── */}
        {page === "dashboard" && trends && (
          <div>
            <h1 style={{ color: "#1E1B4B", marginBottom: 4 }}>Analysis Dashboard</h1>
            <p style={{ color: "#6B7280", marginBottom: 24 }}>AI-powered insights from your reviews</p>

            {/* Alert */}
            {trends.alert && (
              <div style={{
                background: "#FEF2F2", border: "1px solid #FECACA",
                borderRadius: 12, padding: 20, marginBottom: 24,
                display: "flex", alignItems: "center", gap: 16
              }}>
                <div style={{ fontSize: 36 }}>🚨</div>
                <div>
                  <div style={{ color: "#991B1B", fontWeight: 700, fontSize: 16 }}>Emerging Issue Detected!</div>
                  <div style={{ color: "#7F1D1D", fontSize: 14, marginTop: 4 }}>
                    Packaging complaints at <strong>{trends.packaging_complaint_pct}%</strong> across {trends.packaging_complaints} reviews — recommend immediate QC audit
                  </div>
                </div>
              </div>
            )}

            {/* Stat Cards */}
            <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Total Reviews", value: reviews.length, bg: "#EEF2FF", color: "#4F46E5" },
                { label: "Positive", value: reviews.filter(r => r.sentiment?.overall === "positive").length, bg: "#D1FAE5", color: "#065F46" },
                { label: "Negative", value: reviews.filter(r => r.sentiment?.overall === "negative").length, bg: "#FEE2E2", color: "#991B1B" },
                { label: "Packaging Issues", value: trends.packaging_complaints, bg: "#FEF3C7", color: "#92400E" },
              ].map((c, i) => (
                <div key={i} style={{ flex: 1, background: c.bg, borderRadius: 12, padding: 20, textAlign: "center" }}>
                  <div style={{ fontSize: 32, fontWeight: 700, color: c.color }}>{c.value}</div>
                  <div style={{ color: "#6B7280", fontSize: 13, marginTop: 4 }}>{c.label}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display: "flex", gap: 20, marginBottom: 24 }}>
              <div style={{ flex: 2, background: "white", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                <h3 style={{ color: "#1E1B4B", marginTop: 0 }}>Sentiment by Product</h3>
                <Bar
                  data={{
                    labels: getChartData().products,
                    datasets: [
                      { label: "Positive", data: getChartData().positive, backgroundColor: "#6EE7B7" },
                      { label: "Negative", data: getChartData().negative, backgroundColor: "#FCA5A5" }
                    ]
                  }}
                  options={{ responsive: true, plugins: { legend: { position: "top" } }, scales: { y: { beginAtZero: true } } }}
                />
              </div>
              <div style={{ flex: 1, background: "white", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                <h3 style={{ color: "#1E1B4B", marginTop: 0 }}>Overall Sentiment</h3>
                <Pie
                  data={{
                    labels: ["Positive", "Negative", "Neutral", "Sarcastic"],
                    datasets: [{
                      data: [
                        reviews.filter(r => r.sentiment?.overall === "positive").length,
                        reviews.filter(r => r.sentiment?.overall === "negative").length,
                        reviews.filter(r => r.sentiment?.overall === "neutral").length,
                        reviews.filter(r => r.sentiment?.overall === "sarcastic").length,
                      ],
                      backgroundColor: ["#6EE7B7", "#FCA5A5", "#D1D5DB", "#FCD34D"],
                    }]
                  }}
                  options={{ responsive: true, plugins: { legend: { position: "bottom" } } }}
                />
              </div>
            </div>

            {/* Results Table */}
            <div style={{ background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #F3F4F6" }}>
                <h3 style={{ margin: 0, color: "#1E1B4B" }}>Sentiment Results</h3>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#4F46E5", color: "white" }}>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>#</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>Review</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>Product</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>Sentiment</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500 }}>Packaging</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r, i) => {
                    const overall = r.sentiment?.overall || null
                    const packaging = r.sentiment?.features?.packaging || null
                    const c = sentimentColor(overall)
                    return (
                      <tr key={i} style={{ borderBottom: "1px solid #F3F4F6", background: i % 2 === 0 ? "#FAFAFA" : "white" }}>
                        <td style={{ padding: "12px 16px", color: "#9CA3AF", fontSize: 13 }}>{i + 1}</td>
                        <td style={{ padding: "12px 16px", color: "#374151", fontSize: 14 }}>{r.review_text}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ background: "#EEF2FF", color: "#4F46E5", padding: "3px 12px", borderRadius: 20, fontSize: 12 }}>
                            {r.product}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ background: c.bg, color: c.color, padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                            {overall || "—"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {packaging && packaging !== "na" ? (
                            <span style={{ ...sentimentColor(packaging), padding: "3px 12px", borderRadius: 20, fontSize: 12 }}>
                              {packaging}
                            </span>
                          ) : <span style={{ color: "#9CA3AF" }}>—</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Dashboard not ready yet */}
        {page === "dashboard" && !trends && (
          <div style={{ textAlign: "center", padding: 80, color: "#9CA3AF" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📊</div>
            <h2>No analysis yet</h2>
            <p>Go to Reviews tab and run AI analysis first</p>
            <button onClick={() => setPage("reviews")} style={{
              padding: "12px 28px", background: "#4F46E5", color: "white",
              border: "none", borderRadius: 10, cursor: "pointer", fontSize: 15
            }}>
              Go to Reviews →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}