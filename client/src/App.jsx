import { useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function TreeNode({ label, children }) {
  const [open, setOpen] = useState(true);
  const hasChildren = Object.keys(children).length > 0;
  return (
    <div className="tree-node">
      <div className="tree-label" onClick={() => hasChildren && setOpen(o => !o)}>
        {hasChildren && <span className="toggle">{open ? "▾" : "▸"}</span>}
        {!hasChildren && <span className="leaf">◆</span>}
        <span className="node-name">{label}</span>
      </div>
      {open && hasChildren && (
        <div className="tree-children">
          {Object.entries(children).map(([k, v]) => (
            <TreeNode key={k} label={k} children={v} />
          ))}
        </div>
      )}
    </div>
  );
}

function HierarchyCard({ h, index }) {
  const isCycle = !!h.has_cycle;
  const treeContent = !isCycle && h.tree[h.root];

  return (
    <div className={`hcard ${isCycle ? "hcard--cycle" : "hcard--tree"}`}>
      <div className="hcard-header">
        <span className="hcard-root">Root: <strong>{h.root}</strong></span>
        <div className="hcard-badges">
          {isCycle ? (
            <span className="badge badge--cycle">⟳ Cycle</span>
          ) : (
            <span className="badge badge--tree">depth {h.depth}</span>
          )}
        </div>
      </div>
      {isCycle ? (
        <p className="cycle-note">This group contains a cycle — no tree can be drawn.</p>
      ) : (
        <div className="tree-view">
          <TreeNode label={h.root} children={treeContent || {}} />
        </div>
      )}
    </div>
  );
}

function TagList({ items, color }) {
  if (!items || items.length === 0)
    return <span className="tag-empty">None</span>;
  return (
    <div className="tag-list">
      {items.map((t, i) => (
        <span key={i} className={`tag tag--${color}`}>{t}</span>
      ))}
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState('A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const raw = input.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
      const res = await fetch(`${API_URL}/bfhl`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: raw }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setResult(json);
    } catch (e) {
      setError(e.message || "Failed to reach the API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-logo">BFHL</div>
          <div className="header-title">
            <h1>Tree Hierarchy Analyser</h1>
            <p>Chitkara Full Stack Engineering Challenge · Round 1</p>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="input-section">
          <label className="input-label" htmlFor="nodes">
            Node edges
            <span className="input-hint">Comma or newline-separated, e.g. A→B, B→C</span>
          </label>
          <textarea
            id="nodes"
            className="input-area"
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={5}
            placeholder="A->B, A->C, B->D ..."
            spellCheck={false}
          />
          <button
            className={`submit-btn ${loading ? "submit-btn--loading" : ""}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner" /> Analysing…</>
            ) : "Analyse →"}
          </button>
        </section>

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠</span>
            <div>
              <strong>Request failed</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {result && (
          <section className="result-section">
            {/* Identity strip */}
            <div className="identity-strip">
              <div className="id-item"><span>User ID</span><strong>{result.user_id}</strong></div>
              <div className="id-item"><span>Email</span><strong>{result.email_id}</strong></div>
              <div className="id-item"><span>Roll No.</span><strong>{result.college_roll_number}</strong></div>
            </div>

            {/* Summary */}
            <div className="summary-row">
              <div className="summary-card">
                <div className="summary-num">{result.summary.total_trees}</div>
                <div className="summary-label">Valid Trees</div>
              </div>
              <div className="summary-card summary-card--cycle">
                <div className="summary-num">{result.summary.total_cycles}</div>
                <div className="summary-label">Cycles</div>
              </div>
              <div className="summary-card summary-card--root">
                <div className="summary-num">{result.summary.largest_tree_root || "—"}</div>
                <div className="summary-label">Deepest Root</div>
              </div>
            </div>

            {/* Hierarchies */}
            <h2 className="section-title">Hierarchies</h2>
            <div className="hcard-grid">
              {result.hierarchies.map((h, i) => (
                <HierarchyCard key={h.root} h={h} index={i} />
              ))}
            </div>

            {/* Invalid + Duplicates */}
            <div className="meta-row">
              <div className="meta-box">
                <h3>Invalid entries</h3>
                <TagList items={result.invalid_entries} color="red" />
              </div>
              <div className="meta-box">
                <h3>Duplicate edges</h3>
                <TagList items={result.duplicate_edges} color="amber" />
              </div>
            </div>

            {/* Raw JSON toggle */}
            <details className="raw-json">
              <summary>Raw JSON response</summary>
              <pre>{JSON.stringify(result, null, 2)}</pre>
            </details>
          </section>
        )}
      </main>
    </div>
  );
}
