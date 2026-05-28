"use client";

import { useState, useEffect } from "react";

const FOODS = [
  { name: "Whole Egg",      emoji: "🥚", unit: "eggs",    protein: 6,   calories: 70,  carbs: 0.6, fat: 5,    category: "Eggs" },
  { name: "Egg White",      emoji: "🥚", unit: "whites",  protein: 3.6, calories: 17,  carbs: 0.2, fat: 0,    category: "Eggs" },
  { name: "Protein Oats",   emoji: "🌾", unit: "serving", protein: 45,  calories: 380, carbs: 50,  fat: 7,    category: "Grains" },
  { name: "Greek Yogurt",   emoji: "🥛", unit: "serving", protein: 8,   calories: 100, carbs: 6,   fat: 0.7,  category: "Dairy" },
  { name: "Protein Powder", emoji: "💪", unit: "scoops",  protein: 25,  calories: 130, carbs: 3,   fat: 2,    category: "Supplement" },
  { name: "Chicken Breast", emoji: "🍗", unit: "100g",    protein: 31,  calories: 165, carbs: 0,   fat: 3.6,  category: "Meat" },
  { name: "Paneer",         emoji: "🧀", unit: "100g",    protein: 18,  calories: 265, carbs: 1.2, fat: 20,   category: "Dairy" },
];

const MEALS = ["🌅 Breakfast", "☀️ Lunch", "🌙 Dinner", "🍎 Snack"];
const PROTEIN_GOAL = 150;
const CALORIE_GOAL = 2000;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Food = typeof FOODS[number];

interface Entry {
  id: number;
  food: string;
  emoji: string;
  meal: string;
  qty: number;
  unit: string;
  protein: number;
  calories: number;
  carbs: number;
  fat: number;
}

type Logs = Record<string, Entry[]>;

const getDateLabel = (dayOffset: number) => {
  const today = new Date();
  const d = new Date(today);
  d.setDate(today.getDate() - today.getDay() + 1 + dayOffset);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export default function ProteinTracker() {
  const [selectedDay, setSelectedDay] = useState(0);
  const [logs, setLogs] = useState<Logs>({});
  const [form, setForm] = useState({ food: FOODS[0].name, meal: MEALS[0], qty: 1 });
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("log");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("pt_logs");
      if (stored) setLogs(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    localStorage.setItem("pt_logs", JSON.stringify(logs));
  }, [logs]);

  const dayKey = `day_${selectedDay}`;
  const dayLogs = logs[dayKey] || [];

  const selectedFood = FOODS.find((f: Food) => f.name === form.food);
  const preview = selectedFood ? {
    protein: +(selectedFood.protein * form.qty).toFixed(1),
    calories: +(selectedFood.calories * form.qty).toFixed(0),
    carbs: +(selectedFood.carbs * form.qty).toFixed(1),
    fat: +(selectedFood.fat * form.qty).toFixed(1),
  } : null;

  const addEntry = () => {
    if (!preview || !selectedFood) return;
    const entry: Entry = {
      id: Date.now(),
      food: form.food,
      emoji: selectedFood.emoji,
      meal: form.meal,
      qty: form.qty,
      unit: selectedFood.unit,
      ...preview,
      calories: +preview.calories,
    };
    setLogs(l => ({ ...l, [dayKey]: [...(l[dayKey] || []), entry] }));
    setForm(f => ({ ...f, qty: 1 }));
    setAdding(false);
  };

  const removeEntry = (id: number) => {
    setLogs(l => ({ ...l, [dayKey]: (l[dayKey] || []).filter(e => e.id !== id) }));
  };

  const dayTotals = dayLogs.reduce((a, e) => ({
    protein: +(a.protein + e.protein).toFixed(1),
    calories: a.calories + +e.calories,
    carbs: +(a.carbs + e.carbs).toFixed(1),
    fat: +(a.fat + e.fat).toFixed(1),
  }), { protein: 0, calories: 0, carbs: 0, fat: 0 });

  const proteinPct = Math.min((dayTotals.protein / PROTEIN_GOAL) * 100, 100);
  const calPct = Math.min((dayTotals.calories / CALORIE_GOAL) * 100, 100);

  const mealGroups = MEALS.map(m => ({
    meal: m,
    entries: dayLogs.filter(e => e.meal === m),
  })).filter(g => g.entries.length > 0);

  const resetWeek = () => {
    if (window.confirm("Reset all 7 days? This cannot be undone.")) setLogs({});
  };

  const getDayStatus = (di: number) => {
    const dl = logs[`day_${di}`] || [];
    const tot = dl.reduce((a, e) => a + e.protein, 0);
    if (dl.length === 0) return "empty";
    if (tot >= PROTEIN_GOAL) return "hit";
    if (tot >= PROTEIN_GOAL * 0.7) return "close";
    return "behind";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#f0ece4",
      fontFamily: "'DM Mono', 'Courier New', monospace",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a0a2e 0%, #0d1117 50%, #0a1628 100%)",
        borderBottom: "1px solid #1e293b",
        padding: "20px 20px 0",
      }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 4, color: "#64748b", marginBottom: 4 }}>WEEK TRACKER</div>
              <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#f0ece4", letterSpacing: -0.5 }}>
                💪 Protein Log
              </h1>
            </div>
            <button onClick={resetWeek} style={{
              fontSize: 10, letterSpacing: 2, color: "#ef4444", background: "transparent",
              border: "1px solid #ef444433", borderRadius: 6, padding: "6px 10px", cursor: "pointer",
            }}>RESET WEEK</button>
          </div>

          {/* Day Selector */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 16, scrollbarWidth: "none" }}>
            {DAYS.map((d, i) => {
              const status = getDayStatus(i);
              const isSelected = selectedDay === i;
              const statusColors: Record<string, string> = { hit: "#22c55e", close: "#f59e0b", behind: "#ef4444", empty: "#334155" };
              return (
                <button key={d} onClick={() => setSelectedDay(i)} style={{
                  minWidth: 52, padding: "8px 4px", borderRadius: 10, border: "none",
                  background: isSelected ? "#6366f1" : "#111827",
                  color: isSelected ? "#fff" : "#94a3b8",
                  cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
                  outline: isSelected ? "2px solid #818cf8" : "none",
                  outlineOffset: 2,
                }}>
                  <div style={{ fontSize: 10, marginBottom: 4 }}>{d}</div>
                  <div style={{ fontSize: 9, color: isSelected ? "#c7d2fe" : "#475569" }}>{getDateLabel(i)}</div>
                  <div style={{
                    width: 6, height: 6, borderRadius: "50%", margin: "6px auto 0",
                    background: isSelected ? "#fff" : statusColors[status],
                  }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px 100px" }}>

        {/* Macro Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
          {/* Protein Card */}
          <div style={{
            background: "linear-gradient(135deg, #1e1b4b, #1e293b)",
            borderRadius: 16, padding: "16px", border: "1px solid #312e81",
            gridColumn: "1 / -1",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 11, letterSpacing: 3, color: "#818cf8" }}>PROTEIN</span>
              <span style={{ fontSize: 20, fontWeight: 700 }}>
                {dayTotals.protein}
                <span style={{ fontSize: 12, color: "#64748b", fontWeight: 400 }}>/{PROTEIN_GOAL}g</span>
              </span>
            </div>
            <div style={{ background: "#0f172a", borderRadius: 99, height: 8, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 99,
                background: proteinPct >= 100 ? "#22c55e" : proteinPct >= 70 ? "#f59e0b" : "#6366f1",
                width: `${proteinPct}%`, transition: "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }} />
            </div>
            <div style={{ fontSize: 10, color: "#475569", marginTop: 6 }}>
              {proteinPct >= 100 ? "✅ Goal smashed!" : `${(PROTEIN_GOAL - dayTotals.protein).toFixed(1)}g to go`}
            </div>
          </div>

          {/* Calories */}
          <div style={{ background: "#111827", borderRadius: 14, padding: 14, border: "1px solid #1e293b" }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#64748b", marginBottom: 6 }}>CALORIES</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: calPct > 100 ? "#ef4444" : "#f0ece4" }}>
              {dayTotals.calories}
            </div>
            <div style={{ fontSize: 10, color: "#475569" }}>/ {CALORIE_GOAL} kcal</div>
            <div style={{ background: "#0f172a", borderRadius: 99, height: 4, marginTop: 8, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 99, width: `${calPct}%`,
                background: calPct > 100 ? "#ef4444" : "#f59e0b", transition: "width 0.5s ease",
              }} />
            </div>
          </div>

          {/* Carbs & Fat */}
          <div style={{ background: "#111827", borderRadius: 14, padding: 14, border: "1px solid #1e293b" }}>
            <div style={{ fontSize: 10, letterSpacing: 2, color: "#64748b", marginBottom: 6 }}>CARBS / FAT</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{dayTotals.carbs}g</div>
            <div style={{ fontSize: 12, color: "#475569" }}>{dayTotals.fat}g fat</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 16, background: "#111827", borderRadius: 10, padding: 4 }}>
          {["log", "foods"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              flex: 1, padding: "8px 0", borderRadius: 8, border: "none",
              background: activeTab === t ? "#1e293b" : "transparent",
              color: activeTab === t ? "#f0ece4" : "#475569",
              fontSize: 11, letterSpacing: 2, cursor: "pointer", fontFamily: "inherit",
            }}>{t.toUpperCase()}</button>
          ))}
        </div>

        {activeTab === "log" && (
          <>
            {!adding && (
              <button onClick={() => setAdding(true)} style={{
                width: "100%", padding: "14px", borderRadius: 14, border: "2px dashed #334155",
                background: "transparent", color: "#6366f1", fontSize: 14, cursor: "pointer",
                fontFamily: "inherit", marginBottom: 16, letterSpacing: 1,
                transition: "all 0.2s",
              }}>
                + ADD FOOD ITEM
              </button>
            )}

            {adding && (
              <div style={{
                background: "#111827", borderRadius: 16, padding: 16,
                border: "1px solid #6366f1", marginBottom: 16,
              }}>
                <div style={{ fontSize: 11, letterSpacing: 3, color: "#6366f1", marginBottom: 14 }}>NEW ENTRY</div>

                {/* Meal */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#64748b", marginBottom: 6, letterSpacing: 2 }}>MEAL</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {MEALS.map(m => (
                      <button key={m} onClick={() => setForm(f => ({ ...f, meal: m }))} style={{
                        padding: "6px 12px", borderRadius: 99, border: "none",
                        background: form.meal === m ? "#6366f1" : "#1e293b",
                        color: form.meal === m ? "#fff" : "#64748b",
                        fontSize: 11, cursor: "pointer", fontFamily: "inherit",
                      }}>{m}</button>
                    ))}
                  </div>
                </div>

                {/* Food */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#64748b", marginBottom: 6, letterSpacing: 2 }}>FOOD ITEM</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    {FOODS.map(f => (
                      <button key={f.name} onClick={() => setForm(fm => ({ ...fm, food: f.name }))} style={{
                        padding: "10px 12px", borderRadius: 10, textAlign: "left",
                        background: form.food === f.name ? "#312e81" : "#1e293b",
                        border: form.food === f.name ? "1px solid #6366f1" : "1px solid transparent",
                        color: form.food === f.name ? "#c7d2fe" : "#94a3b8",
                        fontSize: 11, cursor: "pointer", fontFamily: "inherit",
                      }}>
                        <span style={{ marginRight: 6 }}>{f.emoji}</span>
                        <span>{f.name}</span>
                        <div style={{ fontSize: 9, color: "#475569", marginTop: 2 }}>
                          {f.protein}g P · {f.calories} kcal / {f.unit}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 10, color: "#64748b", marginBottom: 6, letterSpacing: 2 }}>
                    QUANTITY ({selectedFood?.unit})
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button onClick={() => setForm(f => ({ ...f, qty: Math.max(0.5, f.qty - 0.5) }))} style={{
                      width: 36, height: 36, borderRadius: 10, border: "1px solid #334155",
                      background: "#1e293b", color: "#f0ece4", fontSize: 18, cursor: "pointer",
                    }}>−</button>
                    <input type="number" value={form.qty} min={0.5} step={0.5}
                      onChange={e => setForm(f => ({ ...f, qty: +e.target.value }))}
                      style={{
                        flex: 1, textAlign: "center", background: "#0f172a", border: "1px solid #334155",
                        color: "#f0ece4", borderRadius: 10, padding: "8px", fontSize: 18,
                        fontFamily: "inherit",
                      }} />
                    <button onClick={() => setForm(f => ({ ...f, qty: f.qty + 0.5 }))} style={{
                      width: 36, height: 36, borderRadius: 10, border: "1px solid #334155",
                      background: "#1e293b", color: "#f0ece4", fontSize: 18, cursor: "pointer",
                    }}>+</button>
                  </div>
                </div>

                {/* Preview */}
                {preview && (
                  <div style={{
                    background: "#0f172a", borderRadius: 10, padding: "10px 14px",
                    marginBottom: 14, display: "flex", justifyContent: "space-around",
                    border: "1px solid #1e293b",
                  }}>
                    {[
                      { label: "PROTEIN", value: `${preview.protein}g`, color: "#818cf8" },
                      { label: "CALS",    value: `${preview.calories}`, color: "#f59e0b" },
                      { label: "CARBS",   value: `${preview.carbs}g`,   color: "#34d399" },
                      { label: "FAT",     value: `${preview.fat}g`,     color: "#fb7185" },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color }}>{value}</div>
                        <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => setAdding(false)} style={{
                    flex: 1, padding: "12px", borderRadius: 10, border: "1px solid #334155",
                    background: "transparent", color: "#64748b", cursor: "pointer", fontFamily: "inherit",
                  }}>CANCEL</button>
                  <button onClick={addEntry} style={{
                    flex: 2, padding: "12px", borderRadius: 10, border: "none",
                    background: "#6366f1", color: "#fff", fontWeight: 700, cursor: "pointer",
                    fontFamily: "inherit", fontSize: 12, letterSpacing: 2,
                  }}>ADD ✓</button>
                </div>
              </div>
            )}

            {mealGroups.length === 0 && !adding && (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "#334155" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🍽️</div>
                <div style={{ fontSize: 12, letterSpacing: 2 }}>NO ENTRIES YET</div>
              </div>
            )}

            {mealGroups.map(({ meal, entries }) => {
              const mealTot = entries.reduce((a, e) => ({
                protein: +(a.protein + e.protein).toFixed(1),
                calories: a.calories + +e.calories,
              }), { protein: 0, calories: 0 });
              return (
                <div key={meal} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ fontSize: 12, letterSpacing: 1, color: "#94a3b8" }}>{meal}</div>
                    <div style={{ fontSize: 10, color: "#475569" }}>
                      {mealTot.protein}g P · {mealTot.calories} kcal
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {entries.map(entry => (
                      <div key={entry.id} style={{
                        background: "#111827", borderRadius: 12, padding: "12px 14px",
                        display: "flex", alignItems: "center", gap: 12, border: "1px solid #1e293b",
                      }}>
                        <span style={{ fontSize: 20 }}>{entry.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, marginBottom: 2 }}>{entry.food}</div>
                          <div style={{ fontSize: 10, color: "#475569" }}>
                            {entry.qty} {entry.unit}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#818cf8" }}>{entry.protein}g</div>
                          <div style={{ fontSize: 10, color: "#475569" }}>{entry.calories} kcal</div>
                        </div>
                        <button onClick={() => removeEntry(entry.id)} style={{
                          background: "transparent", border: "none", color: "#334155",
                          cursor: "pointer", fontSize: 16, padding: "0 4px",
                        }}>×</button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {activeTab === "foods" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#475569", marginBottom: 4 }}>FOOD LIBRARY — PER SERVING</div>
            {FOODS.map(f => (
              <div key={f.name} style={{
                background: "#111827", borderRadius: 14, padding: "14px 16px",
                border: "1px solid #1e293b", display: "flex", alignItems: "center", gap: 12,
              }}>
                <span style={{ fontSize: 24 }}>{f.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, marginBottom: 2 }}>{f.name}</div>
                  <div style={{ fontSize: 10, color: "#475569" }}>per {f.unit}</div>
                </div>
                <div style={{ display: "flex", gap: 12, textAlign: "center" }}>
                  {[
                    { label: "P",  value: `${f.protein}g`,  color: "#818cf8" },
                    { label: "C",  value: `${f.calories}`,  color: "#f59e0b" },
                    { label: "Ca", value: `${f.carbs}g`,    color: "#34d399" },
                    { label: "F",  value: `${f.fat}g`,      color: "#fb7185" },
                  ].map(({ label, value, color }) => (
                    <div key={label}>
                      <div style={{ fontSize: 13, fontWeight: 700, color }}>{value}</div>
                      <div style={{ fontSize: 9, color: "#475569" }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
