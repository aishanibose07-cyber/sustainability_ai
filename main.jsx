import { useState, useRef } from "react";
import { Bar } from "recharts";
import {
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const LOCATIONS = [
  "Chennai, Tamil Nadu",
  "Mumbai, Maharashtra",
  "Delhi NCR",
  "Bangalore, Karnataka",
  "Hyderabad, Telangana",
  "Pune, Maharashtra",
];

const MATERIALS = [
  "Fly Ash Bricks",
  "AAC Blocks",
  "Recycled Concrete",
  "Hempcrete",
  "Bamboo Composite",
  "Conventional Brick",
  "Steel Frame",
];

const ORIENTATIONS = [
  "North-South",
  "East-West",
  "Northeast-Southwest",
  "Northwest-Southeast",
];

const MAT_SCORES = {
  "Fly Ash Bricks": 72,
  "AAC Blocks": 78,
  "Recycled Concrete": 75,
  Hempcrete: 88,
  "Bamboo Composite": 85,
  "Conventional Brick": 48,
  "Steel Frame": 55,
};

const ORI_SCORES = {
  "North-South": 10,
  "East-West": 4,
  "Northeast-Southwest": 8,
  "Northwest-Southeast": 6,
};

function computeBaseScore(material, orientation, floors, area) {
  let s = (MAT_SCORES[material] || 60) + (ORI_SCORES[orientation] || 5);
  if (floors <= 3) s += 5;
  else if (floors >= 8) s -= 5;
  if (area < 2000) s += 3;
  else if (area > 10000) s -= 3;
  return Math.min(Math.max(Math.round(s / 1.1), 30), 98);
}

const styles = {
  app: {
    fontFamily: "'DM Mono', monospace",
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    minHeight: "600px",
    border: "0.5px solid #d1d0c9",
    borderRadius: "12px",
    overflow: "hidden",
  },
  sidebar: {
    background: "#f5f4ef",
    borderRight: "0.5px solid #d1d0c9",
    padding: "1.5rem 1rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.1rem",
  },
  sidebarTitle: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "13px",
    color: "#1D9E75",
    letterSpacing: "0.05em",
    fontWeight: 500,
    margin: 0,
  },
  field: { display: "flex", flexDirection: "column", gap: "5px" },
  label: {
    fontSize: "10px",
    color: "#888780",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  input: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "13px",
    background: "#fff",
    border: "0.5px solid #d1d0c9",
    borderRadius: "8px",
    padding: "8px 10px",
    color: "#2c2c2a",
    width: "100%",
    outline: "none",
  },
  button: {
    marginTop: "0.5rem",
    background: "#1D9E75",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "11px",
    fontFamily: "'DM Mono', monospace",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    letterSpacing: "0.04em",
    transition: "opacity 0.15s",
  },
  main: {
    background: "#fff",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    overflowY: "auto",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    color: "#888780",
    fontSize: "13px",
    gap: "8px",
    flex: 1,
  },
  scoreRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0,1fr))",
    gap: "10px",
  },
  metric: {
    background: "#f5f4ef",
    borderRadius: "8px",
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  metricLabel: {
    fontSize: "10px",
    color: "#888780",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  },
  metricValue: {
    fontSize: "22px",
    fontFamily: "'Fraunces', serif",
    fontWeight: 300,
    color: "#2c2c2a",
  },
  metricSub: { fontSize: "11px", color: "#1D9E75", fontWeight: 500 },
  section: {
    border: "0.5px solid #d1d0c9",
    borderRadius: "12px",
    padding: "1.25rem",
  },
  sectionTitle: {
    fontSize: "11px",
    color: "#888780",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    fontFamily: "'DM Mono', monospace",
    fontWeight: 500,
    marginBottom: "1rem",
  },
  twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" },
  pill: {
    fontSize: "11px",
    fontFamily: "'DM Mono', monospace",
    padding: "4px 10px",
    borderRadius: "20px",
    background: "#E1F5EE",
    color: "#085041",
  },
  matCard: {
    background: "#E1F5EE",
    borderRadius: "8px",
    padding: "0.85rem",
    border: "0.5px solid #9FE1CB",
    marginBottom: "8px",
  },
};

export default function App() {
  const [location, setLocation] = useState("Chennai, Tamil Nadu");
  const [area, setArea] = useState(3200);
  const [floors, setFloors] = useState(3);
  const [material, setMaterial] = useState("Fly Ash Bricks");
  const [orientation, setOrientation] = useState("North-South");
  const [budget, setBudget] = useState(85);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function runAnalysis() {
    setLoading(true);
    const score = computeBaseScore(material, orientation, floors, area);
    const energySave = Math.round(15 + (score - 48) * 0.7);
    const co2 = (
      (parseFloat(area) * parseFloat(floors) * 0.0004 * (score / 100) * 1.5)
    ).toFixed(1);
    const payback = Math.round((180 / energySave) * 10) / 10;

    const chartData = [
      { name: "Heating", Conventional: 100, Design: Math.round(100 - energySave * 0.9) },
      { name: "Cooling", Conventional: 100, Design: Math.round(100 - energySave * 1.1) },
      { name: "Lighting", Conventional: 100, Design: Math.round(100 - energySave * 0.6) },
      { name: "Hot water", Conventional: 100, Design: Math.round(100 - energySave * 0.8) },
      { name: "Equipment", Conventional: 100, Design: Math.round(100 - energySave * 0.4) },
      { name: "Total", Conventional: 100, Design: Math.round(100 - energySave) },
    ];

    let assessment = "";
    let materials = [];
    let suggestions = "";

    try {
      const prompt = `You are an expert sustainable building design AI. Analyze this building project and provide a structured response.

Building Parameters:
- Location: ${location}
- Area: ${area} sq ft
- Floors: ${floors}
- Primary Material: ${material}
- Orientation: ${orientation}
- Budget: ₹${budget} lakhs
- Calculated Sustainability Score: ${score}/100

Respond in this EXACT format:

ASSESSMENT:
[2-3 sentences evaluating the sustainability of this building design]

MATERIALS:
1. [Material name] | [One line reason]
2. [Material name] | [One line reason]
3. [Material name] | [One line reason]

SUGGESTIONS:
[4-5 bullet points with specific actionable design improvements]`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await response.json();
      const text = data.content?.map((c) => c.text || "").join("") || "";

      const assessMatch = text.match(/ASSESSMENT:\s*([\s\S]*?)(?=MATERIALS:|$)/);
      const materialsMatch = text.match(/MATERIALS:\s*([\s\S]*?)(?=SUGGESTIONS:|$)/);
      const suggestMatch = text.match(/SUGGESTIONS:\s*([\s\S]*?)$/);

      if (assessMatch) assessment = assessMatch[1].trim();
      if (materialsMatch) {
        materials = materialsMatch[1]
          .trim()
          .split("\n")
          .filter((l) => l.trim())
          .slice(0, 3)
          .map((line) => {
            const parts = line.replace(/^\d+\.\s*/, "").split("|");
            return { name: parts[0]?.trim(), why: parts[1]?.trim() };
          });
      }
      if (suggestMatch) suggestions = suggestMatch[1].trim();
    } catch (e) {
      assessment = "AI analysis unavailable.";
      suggestions = "Could not connect to AI engine.";
    }

    setResult({ score, energySave, co2, payback, chartData, assessment, materials, suggestions });
    setLoading(false);
  }

  const scoreComment =
    result?.score >= 80
      ? "Excellent — exceeds green building standards"
      : result?.score >= 65
      ? "Good — meets most sustainability benchmarks"
      : result?.score >= 50
      ? "Moderate — significant improvement possible"
      : "Poor — consider sustainable alternatives";

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500&display=swap"
        rel="stylesheet"
      />
      <div style={styles.app}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          <p style={styles.sidebarTitle}>⬡ Building Parameters</p>

          {[
            { label: "Location", el: <select style={styles.input} value={location} onChange={e => setLocation(e.target.value)}>{LOCATIONS.map(l => <option key={l}>{l}</option>)}</select> },
            { label: "Building area (sq ft)", el: <input style={styles.input} type="number" value={area} onChange={e => setArea(e.target.value)} min={500} max={50000} step={100} /> },
            { label: "Number of floors", el: <input style={styles.input} type="number" value={floors} onChange={e => setFloors(e.target.value)} min={1} max={30} /> },
            { label: "Primary material", el: <select style={styles.input} value={material} onChange={e => setMaterial(e.target.value)}>{MATERIALS.map(m => <option key={m}>{m}</option>)}</select> },
            { label: "Orientation", el: <select style={styles.input} value={orientation} onChange={e => setOrientation(e.target.value)}>{ORIENTATIONS.map(o => <option key={o}>{o}</option>)}</select> },
            { label: "Budget (₹ lakhs)", el: <input style={styles.input} type="number" value={budget} onChange={e => setBudget(e.target.value)} min={10} max={5000} step={5} /> },
          ].map(({ label, el }) => (
            <div key={label} style={styles.field}>
              <label style={styles.label}>{label}</label>
              {el}
            </div>
          ))}

          <button
            style={{ ...styles.button, opacity: loading ? 0.5 : 1 }}
            disabled={loading}
            onClick={runAnalysis}
          >
            {loading ? "Analyzing..." : "Analyze Sustainability →"}
          </button>
        </div>

        {/* Main panel */}
        <div style={styles.main}>
          {!result && !loading && (
            <div style={styles.emptyState}>
              <div style={{ fontSize: "32px" }}>🌿</div>
              <span>Configure parameters and click analyze</span>
              <span style={{ fontSize: "11px", opacity: 0.6 }}>AI-powered sustainability scoring</span>
            </div>
          )}

          {(result || loading) && (
            <>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <h1 style={{ fontFamily: "'Fraunces',serif", fontWeight: 300, fontSize: "22px" }}>Sustainability Report</h1>
                <span style={styles.pill}>{loading ? "Analyzing..." : "Analysis complete"}</span>
              </div>

              {/* Metrics */}
              {result && (
                <div style={styles.scoreRow}>
                  {[
                    { label: "Sustainability", value: result.score, sub: "out of 100" },
                    { label: "Energy savings", value: result.energySave + "%", sub: "vs conventional" },
                    { label: "CO₂ reduction", value: result.co2, sub: "tonnes/year" },
                    { label: "Payback period", value: result.payback, sub: "years" },
                  ].map(({ label, value, sub }) => (
                    <div key={label} style={styles.metric}>
                      <span style={styles.metricLabel}>{label}</span>
                      <span style={styles.metricValue}>{value}</span>
                      <span style={styles.metricSub}>{sub}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Score bar */}
              {result && (
                <div style={{ ...styles.section, background: "#f5f4ef", border: "0.5px solid #d1d0c9" }}>
                  <p style={styles.sectionTitle}>Overall sustainability score</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
                    <div>
                      <div style={{ fontFamily: "'Fraunces',serif", fontSize: "48px", fontWeight: 300, color: "#1D9E75", lineHeight: 1 }}>{result.score}</div>
                      <div style={{ fontSize: "12px", color: "#888780", marginTop: "4px" }}>/100</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ height: "10px", background: "#d1d0c9", borderRadius: "20px", overflow: "hidden", marginBottom: "8px" }}>
                        <div style={{ height: "100%", width: result.score + "%", background: "linear-gradient(90deg,#1D9E75,#5DCAA5)", borderRadius: "20px", transition: "width 1s cubic-bezier(.4,0,.2,1)" }} />
                      </div>
                      <div style={{ fontSize: "11px", color: "#888780" }}>{scoreComment}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Assessment + Materials */}
              {result && (
                <div style={styles.twoCol}>
                  <div style={styles.section}>
                    <p style={styles.sectionTitle}>AI assessment</p>
                    <p style={{ fontSize: "13px", lineHeight: 1.75, color: "#2c2c2a" }}>{result.assessment || "Loading..."}</p>
                  </div>
                  <div style={styles.section}>
                    <p style={styles.sectionTitle}>Recommended materials</p>
                    {result.materials.map((m, i) => (
                      <div key={i} style={styles.matCard}>
                        <div style={{ fontSize: "13px", fontWeight: 500, color: "#085041" }}>{m.name}</div>
                        {m.why && <div style={{ fontSize: "11px", color: "#0F6E56", marginTop: "3px", lineHeight: 1.5 }}>{m.why}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chart */}
              {result && (
                <div style={styles.section}>
                  <p style={styles.sectionTitle}>Energy & carbon breakdown</p>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={result.chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#888780" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#888780" }} unit="%" domain={[0, 110]} />
                      <Tooltip formatter={(v) => v + "%"} />
                      <Bar dataKey="Conventional" fill="rgba(136,135,128,0.35)" radius={[4,4,0,0]} />
                      <Bar dataKey="Design" fill="rgba(29,158,117,0.7)" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Suggestions */}
              {result && (
                <div style={styles.section}>
                  <p style={styles.sectionTitle}>Design suggestions</p>
                  <p style={{ fontSize: "13px", lineHeight: 1.75, color: "#2c2c2a", whiteSpace: "pre-wrap" }}>{result.suggestions}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
