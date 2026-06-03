import { useState, useMemo } from "react";

const CATEGORIE = ["Trasferta", "Produzione"];
const VALUTE = ["EUR", "USD", "ILS", "GBP", "CHF"];

const TIPI_PER_CATEGORIA = {
  Trasferta: ["Taxi", "Alberghi", "Pasti"],
  Produzione: [
    "Acquisto carburante/Benzina",
    "Compenso collaboratori esterni",
    "Pasti fixer",
    "Hotel fixer",
    "Spese bancarie",
  ],
};

const METODI_PAGAMENTO = [
  "Revolut",
  "DB Contocarta",
  "Credit Agri",
  "Contanti",
  "PayPal",
  "Nexi",
];

const TASSI = { EUR: 1, USD: 0.92, ILS: 0.25, GBP: 1.17, CHF: 1.05 };

function toEUR(importo, valuta) {
  return importo * (TASSI[valuta] || 1);
}

const fmt = (n) =>
  n.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtValuta = (n, v) => `${fmt(n)} ${v}`;

const METODO_ICON = {
  Revolut: "🔵",
  "DB Contocarta": "🏦",
  "Credit Agri": "🟩",
  Contanti: "💵",
  PayPal: "🅿",
  Nexi: "💳",
};

let nextId = 1;

export default function TrasfertaApp() {
  const [spese, setSpese] = useState([]);
  const [anticipi, setAnticapi] = useState([]);
  const [form, setForm] = useState({
    data: new Date().toISOString().slice(0, 10),
    descrizione: "",
    tipo: "Taxi",
    categoria: "Trasferta",
    importo: "",
    valuta: "EUR",
    metodo: "Revolut",
    nota: "",
  });
  const [anticipoForm, setAnticipoForm] = useState({ importo: "", valuta: "EUR", categoria: "Trasferta", nota: "" });
  const [tab, setTab] = useState("spese");
  const [filtroCategoria, setFiltroCategoria] = useState("Tutte");
  const [filtroMetodo, setFiltroMetodo] = useState("Tutti");
  const [showForm, setShowForm] = useState(false);
  const [showAnticipoForm, setShowAnticipoForm] = useState(false);
  const [trasfertaNome, setTrasfertaNome] = useState("Trasferta");
  const [editingNome, setEditingNome] = useState(false);

  // When categoria changes, reset tipo to first of that category
  function handleCategoriaChange(cat) {
    setForm(f => ({ ...f, categoria: cat, tipo: TIPI_PER_CATEGORIA[cat][0] }));
  }

  const totaleSpese = useMemo(() => {
    const t = { Trasferta: 0, Produzione: 0, totale: 0 };
    spese.forEach(s => {
      const eur = toEUR(parseFloat(s.importo), s.valuta);
      t[s.categoria] += eur;
      t.totale += eur;
    });
    return t;
  }, [spese]);

  const totaleAnticapi = useMemo(() => {
    const t = { Trasferta: 0, Produzione: 0, totale: 0 };
    anticipi.forEach(a => {
      const eur = toEUR(parseFloat(a.importo), a.valuta);
      t[a.categoria] = (t[a.categoria] || 0) + eur;
      t.totale += eur;
    });
    return t;
  }, [anticipi]);

  const saldo = {
    Trasferta: totaleAnticapi.Trasferta - totaleSpese.Trasferta,
    Produzione: totaleAnticapi.Produzione - totaleSpese.Produzione,
    totale: totaleAnticapi.totale - totaleSpese.totale,
  };

  const speseVis = useMemo(() => {
    return spese.filter(s =>
      (filtroCategoria === "Tutte" || s.categoria === filtroCategoria) &&
      (filtroMetodo === "Tutti" || s.metodo === filtroMetodo)
    );
  }, [spese, filtroCategoria, filtroMetodo]);

  function aggiungiSpesa() {
    if (!form.importo || !form.descrizione) return;
    setSpese(prev => [...prev, { ...form, id: nextId++ }]);
    setForm(f => ({ ...f, descrizione: "", importo: "", nota: "" }));
    setShowForm(false);
  }

  function rimuoviSpesa(id) {
    setSpese(prev => prev.filter(s => s.id !== id));
  }

  function aggiungiAnticipo() {
    if (!anticipoForm.importo) return;
    setAnticapi(prev => [...prev, { ...anticipoForm, id: nextId++ }]);
    setAnticipoForm({ importo: "", valuta: "EUR", categoria: "Trasferta", nota: "" });
    setShowAnticipoForm(false);
  }

  function rimuoviAnticipo(id) {
    setAnticapi(prev => prev.filter(a => a.id !== id));
  }

  const coloreCategoria = (cat) =>
    cat === "Trasferta" ? "#3b82f6" : "#f59e0b";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f1117",
      color: "#e8e8e8",
      fontFamily: "'DM Mono', 'Courier New', monospace",
    }}>
      {/* HEADER */}
      <div style={{
        background: "linear-gradient(135deg, #1a1f2e 0%, #0f1117 100%)",
        borderBottom: "1px solid #2a2f3e",
        padding: "20px 24px 16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <span style={{ fontSize: 22 }}>✈</span>
          {editingNome ? (
            <input
              value={trasfertaNome}
              onChange={e => setTrasfertaNome(e.target.value)}
              onBlur={() => setEditingNome(false)}
              onKeyDown={e => e.key === "Enter" && setEditingNome(false)}
              autoFocus
              style={{
                background: "transparent", border: "none", borderBottom: "1px solid #4a90d9",
                color: "#fff", fontSize: 20, fontFamily: "inherit", fontWeight: "bold",
                outline: "none", minWidth: 120
              }}
            />
          ) : (
            <span
              onClick={() => setEditingNome(true)}
              style={{ fontSize: 20, fontWeight: "bold", cursor: "pointer", color: "#fff" }}
              title="Clicca per rinominare"
            >
              {trasfertaNome}
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, color: "#666", letterSpacing: 2 }}>NOTA SPESE REPORTER</div>

        {/* KPI bar — riga 1: spese */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 16 }}>
          {[
            { label: "SPESE TOT.", val: `€ ${fmt(totaleSpese.totale)}`, color: "#e8e8e8" },
            { label: "SPESE TRASFERTA", val: `€ ${fmt(totaleSpese.Trasferta)}`, color: "#3b82f6" },
            { label: "SPESE PRODUZIONE", val: `€ ${fmt(totaleSpese.Produzione)}`, color: "#f59e0b" },
          ].map(k => (
            <div key={k.label} style={{
              background: "#1a1f2e", border: "1px solid #2a2f3e", borderRadius: 8, padding: "10px 10px 8px",
            }}>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 1.5, marginBottom: 4 }}>{k.label}</div>
              <div style={{ fontSize: 13, fontWeight: "bold", color: k.color }}>{k.val}</div>
            </div>
          ))}
        </div>
        {/* KPI bar — riga 2: saldi */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 8 }}>
          {[
            {
              label: saldo.totale >= 0 ? "SALDO TOT." : "DA RIMBORS. TOT.",
              val: `€ ${fmt(Math.abs(saldo.totale))}`,
              color: saldo.totale >= 0 ? "#22c55e" : "#ef4444",
            },
            {
              label: saldo.Trasferta >= 0 ? "SALDO TRASFERTA" : "DA RIMB. TRASFERTA",
              val: `€ ${fmt(Math.abs(saldo.Trasferta))}`,
              color: saldo.Trasferta >= 0 ? "#22c55e" : "#ef4444",
            },
            {
              label: saldo.Produzione >= 0 ? "SALDO PRODUZIONE" : "DA RIMB. PRODUZIONE",
              val: `€ ${fmt(Math.abs(saldo.Produzione))}`,
              color: saldo.Produzione >= 0 ? "#22c55e" : "#ef4444",
            },
          ].map(k => (
            <div key={k.label} style={{
              background: "#1a1f2e",
              border: `1px solid ${k.color}44`,
              borderRadius: 8, padding: "10px 10px 8px",
            }}>
              <div style={{ fontSize: 9, color: "#555", letterSpacing: 1.5, marginBottom: 4 }}>{k.label}</div>
              <div style={{ fontSize: 13, fontWeight: "bold", color: k.color }}>{k.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TABS */}
      <div style={{
        display: "flex",
        borderBottom: "1px solid #2a2f3e",
        background: "#0f1117",
        padding: "0 24px",
      }}>
        {[
          { id: "spese", label: "Spese" },
          { id: "anticipi", label: "Anticipi" },
          { id: "riepilogo", label: "Riepilogo" },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: "none", border: "none",
              borderBottom: tab === t.id ? "2px solid #4a90d9" : "2px solid transparent",
              color: tab === t.id ? "#4a90d9" : "#666",
              padding: "12px 16px 10px",
              cursor: "pointer", fontFamily: "inherit",
              fontSize: 12, letterSpacing: 1, fontWeight: tab === t.id ? "bold" : "normal",
              transition: "all .15s",
            }}
          >
            {t.label.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 700, margin: "0 auto" }}>

        {/* ===== TAB SPESE ===== */}
        {tab === "spese" && (
          <>
            {/* Filtri */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {/* Filtro categoria */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["Tutte", ...CATEGORIE].map(c => (
                    <button key={c} onClick={() => setFiltroCategoria(c)} style={{
                      background: filtroCategoria === c
                        ? (c === "Tutte" ? "#2a2f3e" : coloreCategoria(c) + "33")
                        : "transparent",
                      border: `1px solid ${filtroCategoria === c
                        ? (c === "Tutte" ? "#4a90d9" : coloreCategoria(c))
                        : "#2a2f3e"}`,
                      color: filtroCategoria === c ? "#fff" : "#666",
                      padding: "4px 12px", borderRadius: 20, cursor: "pointer",
                      fontFamily: "inherit", fontSize: 11, letterSpacing: 1,
                    }}>
                      {c.toUpperCase()}
                    </button>
                  ))}
                </div>
                {/* Filtro metodo */}
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  {["Tutti", ...METODI_PAGAMENTO].map(m => (
                    <button key={m} onClick={() => setFiltroMetodo(m)} style={{
                      background: filtroMetodo === m ? "#2a2f3e" : "transparent",
                      border: `1px solid ${filtroMetodo === m ? "#888" : "#2a2f3e"}`,
                      color: filtroMetodo === m ? "#ccc" : "#444",
                      padding: "3px 9px", borderRadius: 20, cursor: "pointer",
                      fontFamily: "inherit", fontSize: 10,
                    }}>
                      {m === "Tutti" ? "Tutti" : `${METODO_ICON[m]} ${m}`}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => setShowForm(f => !f)} style={{
                background: "#4a90d9", border: "none", color: "#fff",
                padding: "7px 14px", borderRadius: 6, cursor: "pointer",
                fontFamily: "inherit", fontSize: 12, letterSpacing: 1,
                whiteSpace: "nowrap",
              }}>
                + AGGIUNGI
              </button>
            </div>

            {/* Form aggiunta spesa */}
            {showForm && (
              <div style={{
                background: "#1a1f2e", border: "1px solid #2a2f3e",
                borderRadius: 10, padding: 16, marginBottom: 16,
              }}>
                <div style={{ fontSize: 11, color: "#4a90d9", letterSpacing: 2, marginBottom: 12 }}>NUOVA SPESA</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <Label>DATA</Label>
                    <Input type="date" value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} />
                  </div>
                  <div>
                    <Label>CATEGORIA</Label>
                    <Select value={form.categoria} onChange={e => handleCategoriaChange(e.target.value)}>
                      {CATEGORIE.map(c => <option key={c}>{c}</option>)}
                    </Select>
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>TIPO SPESA</Label>
                    <Select value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}>
                      {TIPI_PER_CATEGORIA[form.categoria].map(t => <option key={t}>{t}</option>)}
                    </Select>
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>DESCRIZIONE</Label>
                    <Input
                      placeholder="es. Taxi aeroporto → hotel"
                      value={form.descrizione}
                      onChange={e => setForm(f => ({ ...f, descrizione: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>IMPORTO</Label>
                    <Input
                      type="number" min="0" step="0.01"
                      value={form.importo}
                      onChange={e => setForm(f => ({ ...f, importo: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>VALUTA</Label>
                    <Select value={form.valuta} onChange={e => setForm(f => ({ ...f, valuta: e.target.value }))}>
                      {VALUTE.map(v => <option key={v}>{v}</option>)}
                    </Select>
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>METODO DI PAGAMENTO</Label>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
                      {METODI_PAGAMENTO.map(m => (
                        <button
                          key={m}
                          onClick={() => setForm(f => ({ ...f, metodo: m }))}
                          style={{
                            background: form.metodo === m ? "#2a2f3e" : "transparent",
                            border: `1px solid ${form.metodo === m ? "#4a90d9" : "#2a2f3e"}`,
                            color: form.metodo === m ? "#fff" : "#555",
                            padding: "6px 12px", borderRadius: 6, cursor: "pointer",
                            fontFamily: "inherit", fontSize: 11,
                            transition: "all .1s",
                          }}
                        >
                          {METODO_ICON[m]} {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>NOTE (opz.)</Label>
                    <Input value={form.nota} onChange={e => setForm(f => ({ ...f, nota: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button onClick={aggiungiSpesa} style={{
                    background: "#4a90d9", border: "none", color: "#fff",
                    padding: "8px 20px", borderRadius: 6, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 12,
                  }}>SALVA</button>
                  <button onClick={() => setShowForm(false)} style={{
                    background: "transparent", border: "1px solid #2a2f3e", color: "#666",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 12,
                  }}>ANNULLA</button>
                </div>
              </div>
            )}

            {/* Lista spese */}
            {speseVis.length === 0 ? (
              <div style={{ textAlign: "center", color: "#333", fontSize: 13, padding: "40px 0" }}>
                Nessuna spesa registrata
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[...speseVis].reverse().map(s => (
                  <div key={s.id} style={{
                    background: "#1a1f2e",
                    border: "1px solid #2a2f3e",
                    borderLeft: `3px solid ${coloreCategoria(s.categoria)}`,
                    borderRadius: 8,
                    padding: "12px 14px",
                    display: "flex", alignItems: "center", gap: 12,
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: "bold", marginBottom: 3 }}>{s.descrizione}</div>
                      <div style={{ fontSize: 10, color: "#555", display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span>{s.data}</span>
                        <span>·</span>
                        <span>{s.tipo}</span>
                        <span>·</span>
                        <span style={{ color: coloreCategoria(s.categoria) }}>{s.categoria}</span>
                        <span>·</span>
                        <span style={{ color: "#888" }}>{METODO_ICON[s.metodo]} {s.metodo}</span>
                        {s.nota && <><span>·</span><span>{s.nota}</span></>}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: "bold", color: "#e8e8e8" }}>
                        {fmtValuta(parseFloat(s.importo), s.valuta)}
                      </div>
                      {s.valuta !== "EUR" && (
                        <div style={{ fontSize: 10, color: "#555" }}>
                          ≈ € {fmt(toEUR(parseFloat(s.importo), s.valuta))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => rimuoviSpesa(s.id)} style={{
                      background: "none", border: "none", color: "#444",
                      cursor: "pointer", fontSize: 16, padding: "0 4px",
                      lineHeight: 1,
                    }} title="Elimina">×</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== TAB ANTICIPI ===== */}
        {tab === "anticipi" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", gap: 16, fontSize: 11, color: "#666", letterSpacing: 1 }}>
                <span>TRASFERTA: <span style={{ color: "#3b82f6", fontWeight: "bold" }}>€ {fmt(totaleAnticapi.Trasferta)}</span></span>
                <span>PRODUZIONE: <span style={{ color: "#f59e0b", fontWeight: "bold" }}>€ {fmt(totaleAnticapi.Produzione)}</span></span>
              </div>
              <button onClick={() => setShowAnticipoForm(f => !f)} style={{
                background: "#22c55e22", border: "1px solid #22c55e66", color: "#22c55e",
                padding: "7px 14px", borderRadius: 6, cursor: "pointer",
                fontFamily: "inherit", fontSize: 12, letterSpacing: 1,
              }}>+ ANTICIPO</button>
            </div>

            {showAnticipoForm && (
              <div style={{
                background: "#1a1f2e", border: "1px solid #2a2f3e",
                borderRadius: 10, padding: 16, marginBottom: 16,
              }}>
                <div style={{ fontSize: 11, color: "#22c55e", letterSpacing: 2, marginBottom: 12 }}>NUOVO ANTICIPO</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <Label>CATEGORIA</Label>
                    <Select value={anticipoForm.categoria}
                      onChange={e => setAnticipoForm(f => ({ ...f, categoria: e.target.value }))}>
                      {CATEGORIE.map(c => <option key={c}>{c}</option>)}
                    </Select>
                  </div>
                  <div>
                    <Label>VALUTA</Label>
                    <Select value={anticipoForm.valuta}
                      onChange={e => setAnticipoForm(f => ({ ...f, valuta: e.target.value }))}>
                      {VALUTE.map(v => <option key={v}>{v}</option>)}
                    </Select>
                  </div>
                  <div>
                    <Label>IMPORTO</Label>
                    <Input type="number" min="0" step="0.01"
                      value={anticipoForm.importo}
                      onChange={e => setAnticipoForm(f => ({ ...f, importo: e.target.value }))} />
                  </div>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>NOTE (opz.)</Label>
                    <Input value={anticipoForm.nota}
                      onChange={e => setAnticipoForm(f => ({ ...f, nota: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button onClick={aggiungiAnticipo} style={{
                    background: "#22c55e", border: "none", color: "#fff",
                    padding: "8px 20px", borderRadius: 6, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 12,
                  }}>SALVA</button>
                  <button onClick={() => setShowAnticipoForm(false)} style={{
                    background: "transparent", border: "1px solid #2a2f3e", color: "#666",
                    padding: "8px 14px", borderRadius: 6, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 12,
                  }}>ANNULLA</button>
                </div>
              </div>
            )}

            {anticipi.length === 0 ? (
              <div style={{ textAlign: "center", color: "#333", fontSize: 13, padding: "40px 0" }}>
                Nessun anticipo registrato
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[...anticipi].reverse().map(a => (
                  <div key={a.id} style={{
                    background: "#1a1f2e",
                    border: "1px solid #2a2f3e",
                    borderLeft: `3px solid ${coloreCategoria(a.categoria)}`,
                    borderRadius: 8,
                    padding: "12px 14px",
                    display: "flex", alignItems: "center", gap: 12,
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: "bold", marginBottom: 2, color: coloreCategoria(a.categoria) }}>
                        Anticipo {a.categoria}
                      </div>
                      {a.nota && <div style={{ fontSize: 10, color: "#555" }}>{a.nota}</div>}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 14, fontWeight: "bold" }}>
                        {fmtValuta(parseFloat(a.importo), a.valuta)}
                      </div>
                      {a.valuta !== "EUR" && (
                        <div style={{ fontSize: 10, color: "#555" }}>
                          ≈ € {fmt(toEUR(parseFloat(a.importo), a.valuta))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => rimuoviAnticipo(a.id)} style={{
                      background: "none", border: "none", color: "#444",
                      cursor: "pointer", fontSize: 16, padding: "0 4px",
                    }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===== TAB RIEPILOGO ===== */}
        {tab === "riepilogo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Breakdown per categoria */}
            {CATEGORIE.map(cat => {
              const spesecat = spese.filter(s => s.categoria === cat);
              const totcat = spesecat.reduce((acc, s) => acc + toEUR(parseFloat(s.importo), s.valuta), 0);
              const byTipo = {};
              spesecat.forEach(s => {
                byTipo[s.tipo] = (byTipo[s.tipo] || 0) + toEUR(parseFloat(s.importo), s.valuta);
              });
              return (
                <div key={cat} style={{
                  background: "#1a1f2e", border: "1px solid #2a2f3e",
                  borderLeft: `3px solid ${coloreCategoria(cat)}`,
                  borderRadius: 10, padding: 16,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontSize: 12, color: coloreCategoria(cat), letterSpacing: 2 }}>{cat.toUpperCase()}</span>
                    <span style={{ fontWeight: "bold" }}>€ {fmt(totcat)}</span>
                  </div>
                  {Object.entries(byTipo).sort(([, a], [, b]) => b - a).map(([tipo, tot]) => (
                    <div key={tipo} style={{
                      display: "flex", justifyContent: "space-between",
                      fontSize: 11, padding: "4px 0", borderBottom: "1px solid #1e2330"
                    }}>
                      <span style={{ color: "#888" }}>{tipo}</span>
                      <span>€ {fmt(tot)}</span>
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Breakdown per metodo */}
            <div style={{
              background: "#1a1f2e", border: "1px solid #2a2f3e",
              borderRadius: 10, padding: 16,
            }}>
              <div style={{ fontSize: 12, color: "#888", letterSpacing: 2, marginBottom: 12 }}>PER METODO DI PAGAMENTO</div>
              {METODI_PAGAMENTO.map(m => {
                const tot = spese
                  .filter(s => s.metodo === m)
                  .reduce((acc, s) => acc + toEUR(parseFloat(s.importo), s.valuta), 0);
                if (tot === 0) return null;
                return (
                  <div key={m} style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: 12, padding: "5px 0", borderBottom: "1px solid #1e2330"
                  }}>
                    <span style={{ color: "#888" }}>{METODO_ICON[m]} {m}</span>
                    <span>€ {fmt(tot)}</span>
                  </div>
                );
              })}
              {spese.length === 0 && (
                <div style={{ fontSize: 11, color: "#333" }}>Nessuna spesa</div>
              )}
            </div>

            {/* Saldo finale */}
            <div style={{
              background: "#1a1f2e",
              border: "1px solid #2a2f3e",
              borderRadius: 10, padding: 20,
            }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 16 }}>SALDO FINALE</div>
              {/* Trasferta */}
              <div style={{ marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid #2a2f3e" }}>
                <div style={{ fontSize: 10, color: "#3b82f6", letterSpacing: 1.5, marginBottom: 8 }}>TRASFERTA</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#22c55e" }}>Anticipo</span>
                    <span>+ € {fmt(totaleAnticapi.Trasferta)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#888" }}>Spese</span>
                    <span>− € {fmt(totaleSpese.Trasferta)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 13 }}>
                    <span style={{ color: saldo.Trasferta >= 0 ? "#22c55e" : "#ef4444" }}>
                      {saldo.Trasferta >= 0 ? "Residuo" : "Da rimborsare"}
                    </span>
                    <span style={{ color: saldo.Trasferta >= 0 ? "#22c55e" : "#ef4444" }}>
                      € {fmt(Math.abs(saldo.Trasferta))}
                    </span>
                  </div>
                </div>
              </div>
              {/* Produzione */}
              <div style={{ marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid #2a2f3e" }}>
                <div style={{ fontSize: 10, color: "#f59e0b", letterSpacing: 1.5, marginBottom: 8 }}>PRODUZIONE</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#22c55e" }}>Anticipo</span>
                    <span>+ € {fmt(totaleAnticapi.Produzione)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#888" }}>Spese</span>
                    <span>− € {fmt(totaleSpese.Produzione)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 13 }}>
                    <span style={{ color: saldo.Produzione >= 0 ? "#22c55e" : "#ef4444" }}>
                      {saldo.Produzione >= 0 ? "Residuo" : "Da rimborsare"}
                    </span>
                    <span style={{ color: saldo.Produzione >= 0 ? "#22c55e" : "#ef4444" }}>
                      € {fmt(Math.abs(saldo.Produzione))}
                    </span>
                  </div>
                </div>
              </div>
              {/* Totale */}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 15 }}>
                <span style={{ color: saldo.totale >= 0 ? "#22c55e" : "#ef4444" }}>
                  {saldo.totale >= 0 ? "TOTALE RESIDUO" : "TOTALE DA RIMB."}
                </span>
                <span style={{ color: saldo.totale >= 0 ? "#22c55e" : "#ef4444" }}>
                  € {fmt(Math.abs(saldo.totale))}
                </span>
              </div>
            </div>

            {/* Tassi di cambio */}
            <div style={{
              background: "#1a1f2e", border: "1px solid #2a2f3e",
              borderRadius: 10, padding: 16,
            }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 10 }}>TASSI DI CAMBIO (↔ EUR)</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                {Object.entries(TASSI).map(([v, t]) => (
                  <div key={v} style={{ fontSize: 11, color: "#666" }}>
                    1 {v} = {t} EUR
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 10, color: "#333", marginTop: 8 }}>Tassi indicativi.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{ fontSize: 9, color: "#555", letterSpacing: 1.5, marginBottom: 4 }}>
      {children}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input
      {...props}
      style={{
        width: "100%", background: "#0f1117", border: "1px solid #2a2f3e",
        borderRadius: 5, color: "#e8e8e8", padding: "7px 10px",
        fontFamily: "'DM Mono', monospace", fontSize: 12,
        outline: "none", boxSizing: "border-box",
        ...props.style,
      }}
    />
  );
}

function Select({ children, ...props }) {
  return (
    <select
      {...props}
      style={{
        width: "100%", background: "#0f1117", border: "1px solid #2a2f3e",
        borderRadius: 5, color: "#e8e8e8", padding: "7px 10px",
        fontFamily: "'DM Mono', monospace", fontSize: 12,
        outline: "none", boxSizing: "border-box",
      }}
    >
      {children}
    </select>
  );
}
