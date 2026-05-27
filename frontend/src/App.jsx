import { useState } from "react";

const API_URL = "http://localhost:8000";

const SAMPLE_QUERIES = [
  { text: "What is the capital of France?", type: "simple" },
  { text: "Translate 'Good morning' to Japanese", type: "simple" },
  { text: "What is 15% of 340?", type: "simple" },
  { text: "Write a Python function to detect email addresses using regex", type: "complex" },
  { text: "Explain the difference between SQL and NoSQL with pros/cons", type: "complex" },
  { text: "Create a marketing strategy for a new AI startup", type: "complex" },
];

export default function App() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const handleRoute = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/route`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setResult(data);
      setHistory((prev) => [data, ...prev.slice(0, 4)]);
    } catch {
      setError("Backend se connect nahi hua. Make sure FastAPI server chal raha hai.");
    }
    setLoading(false);
  };

  const totalSaved = history.reduce((s, h) => s + h.cost_saved_usd, 0);

  return (
    <div style={{ minHeight: "100vh", background: "#f7f8fa", fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Header */}
      <div style={{ background: "#0f172a", color: "white", padding: "20px 24px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>⚡ Smart LLM Router</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.6 }}>
            Query complexity analyze karo — sahi model ko bhejo
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 16px" }}>
        {/* Stats row */}
        {history.length > 0 && (
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <StatCard label="Queries routed" value={history.length} />
            <StatCard label="Total saved" value={`$${totalSaved.toFixed(5)}`} green />
            <StatCard
              label="Fast model used"
              value={`${history.filter((h) => h.complexity === "simple").length}/${history.length}`}
            />
          </div>
        )}

        {/* Input */}
        <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", padding: 20, marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: "#374151", display: "block", marginBottom: 8 }}>
            Query likho
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRoute()}
              placeholder="Apna sawaal yahan likho..."
              style={{
                flex: 1, padding: "10px 14px", borderRadius: 8,
                border: "1px solid #d1d5db", fontSize: 14, outline: "none",
              }}
            />
            <button
              onClick={() => handleRoute()}
              disabled={loading || !query.trim()}
              style={{
                background: loading ? "#94a3b8" : "#0f172a", color: "white",
                border: "none", borderRadius: 8, padding: "10px 20px",
                fontSize: 14, fontWeight: 500, cursor: loading ? "default" : "pointer",
              }}
            >
              {loading ? "Routing..." : "Route →"}
            </button>
          </div>

          {/* Sample queries */}
          <div style={{ marginTop: 12 }}>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "0 0 6px" }}>Sample queries try karo:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {SAMPLE_QUERIES.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setQuery(q.text); handleRoute(q.text); }}
                  style={{
                    background: q.type === "simple" ? "#f0fdf4" : "#eff6ff",
                    color: q.type === "simple" ? "#15803d" : "#1d4ed8",
                    border: `1px solid ${q.type === "simple" ? "#bbf7d0" : "#bfdbfe"}`,
                    borderRadius: 20, padding: "4px 12px", fontSize: 11,
                    cursor: "pointer", fontWeight: 500,
                  }}
                >
                  {q.text.length > 35 ? q.text.slice(0, 35) + "..." : q.text}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: 14, marginBottom: 16, color: "#b91c1c", fontSize: 13 }}>
            ⚠️ {error}
          </div>
        )}

        {/* Mock mode banner */}
        {result?.mock_mode && (
          <div style={{ background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: 10, padding: "10px 14px", marginBottom: 12, fontSize: 12, color: "#92400e" }}>
            🎭 <strong>Demo Mode</strong> — Real API key nahi hai, toh simulated responses dikh rahe hain. Logic bilkul real jaisa hai!
          </div>
        )}

        {/* Result */}
        {result && <ResultCard result={result} />}

        {/* History */}
        {history.length > 1 && (
          <div style={{ marginTop: 24 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Recent queries
            </p>
            {history.slice(1).map((h, i) => (
              <div key={i} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 8, padding: "10px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 18 }}>{h.complexity === "simple" ? "⚡" : "🧠"}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#111827" }}>
                    {h.query.length > 60 ? h.query.slice(0, 60) + "..." : h.query}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                    {h.model_used} · {h.latency_ms}ms · saved ${h.cost_saved_usd.toFixed(5)}
                  </p>
                </div>
                <span style={{
                  background: h.complexity === "simple" ? "#f0fdf4" : "#eff6ff",
                  color: h.complexity === "simple" ? "#15803d" : "#1d4ed8",
                  borderRadius: 12, padding: "2px 8px", fontSize: 11, fontWeight: 500,
                }}>
                  {h.complexity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({ result }) {
  const isSimple = result.complexity === "simple";
  return (
    <div style={{
      background: "white", borderRadius: 12,
      border: `2px solid ${isSimple ? "#86efac" : "#93c5fd"}`,
      padding: 20, marginBottom: 16,
    }}>
      {/* Routing decision */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 28 }}>{isSimple ? "⚡" : "🧠"}</span>
        <div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 16, color: isSimple ? "#15803d" : "#1d4ed8" }}>
            {isSimple ? "Fast Model: GPT-3.5-Turbo" : "Smart Model: GPT-4"}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>{result.reason}</p>
        </div>
      </div>

      {/* Answer */}
      <div style={{ background: "#f8fafc", borderRadius: 8, padding: 14, marginBottom: 14 }}>
        <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase" }}>Answer</p>
        <p style={{ margin: 0, fontSize: 14, color: "#1f2937", lineHeight: 1.6 }}>{result.answer}</p>
      </div>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        <Metric label="Latency" value={`${result.latency_ms}ms`} />
        <Metric label="Actual cost" value={`$${result.cost_usd.toFixed(5)}`} />
        <Metric label="Cost saved" value={`$${result.cost_saved_usd.toFixed(5)}`} green={result.cost_saved_usd > 0} />
      </div>
    </div>
  );
}

function StatCard({ label, value, green }) {
  return (
    <div style={{
      background: "white", border: "1px solid #e5e7eb", borderRadius: 10,
      padding: "10px 16px", flex: 1, minWidth: 100,
    }}>
      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 18, fontWeight: 600, color: green ? "#15803d" : "#111827" }}>{value}</p>
    </div>
  );
}

function Metric({ label, value, green }) {
  return (
    <div style={{ background: "#f9fafb", borderRadius: 8, padding: "8px 12px" }}>
      <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", textTransform: "uppercase" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: green ? "#15803d" : "#111827" }}>{value}</p>
    </div>
  );
}
