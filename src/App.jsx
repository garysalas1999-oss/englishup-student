import { useState, useEffect, useRef } from "react";

// ── Supabase config ───────────────────────────────────────────────────
const SUPABASE_URL = "https://ubqlnwmdkbobhtkhpzvq.supabase.co/rest/v1";
const SUPABASE_KEY = "sb_publishable_fehBpF18QI5COq3ZEvws8g_C_pypBHn";

const db = {
  async get(table, params = "") {
    const res = await fetch(`${SUPABASE_URL}/${table}${params}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" }
    });
    return res.json();
  },
  async post(table, body) {
    const res = await fetch(`${SUPABASE_URL}/${table}`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(body)
    });
    return res.json();
  },
  async patch(table, params, body) {
    const res = await fetch(`${SUPABASE_URL}/${table}${params}`, {
      method: "PATCH",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(body)
    });
    return res.json();
  },
  async upsert(table, body) {
    const res = await fetch(`${SUPABASE_URL}/${table}`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(body)
    });
    return res.json();
  }
};

// ── Colors ────────────────────────────────────────────────────────────
const C = {
  bg: "#0f0e17", surface: "#1a1928", card: "#221f35", border: "#2e2a45",
  accent: "#f4a261", accentSoft: "#f4a26122", blue: "#4fc3f7", blueSoft: "#4fc3f722",
  green: "#69db7c", greenSoft: "#69db7c22", red: "#ff6b6b", redSoft: "#ff6b6b22",
  purple: "#b197fc", purpleSoft: "#b197fc22", text: "#ede9fe", muted: "#8b85a8", dimmed: "#5a5475",
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');`;

// ── Grammar units (synced with DB seeds) ─────────────────────────────
const GRAMMAR_UNITS = [
  {
    id: null, dbTitle: "Verb 'to be'", emoji: "🔵", color: C.blue, colorSoft: C.blueSoft,
    theory: "Use 'to be' to describe people and things. It changes form based on who you're talking about.",
    examples: ["I am happy.", "You are my friend.", "She is a teacher.", "They are from Colombia."],
    exercises: [
      { q: "'She ___ a doctor.'", opts: ["am","is","are","be"], ans: 1, tip: "'She' → use 'is'" },
      { q: "'We ___ from Medellín.'", opts: ["is","am","are","be"], ans: 2, tip: "'We' → use 'are'" },
      { q: "'I ___ your teacher.'", opts: ["are","is","am","be"], ans: 2, tip: "'I' always → 'am'" },
      { q: "'They ___ happy today.'", opts: ["am","is","are","be"], ans: 2, tip: "'They' → use 'are'" },
    ]
  },
  {
    id: null, dbTitle: "Present Simple", emoji: "📅", color: C.green, colorSoft: C.greenSoft,
    theory: "Use present simple for habits, routines, and facts. Add -s/-es for he/she/it.",
    examples: ["I work every day.", "She drinks coffee in the morning.", "They live in Bogotá."],
    exercises: [
      { q: "'He ___ to work at 8am.' (go)", opts: ["go","goes","is going","goed"], ans: 1, tip: "'He/she/it' needs -s" },
      { q: "'They ___ English at school.' (study)", opts: ["studies","is study","study","studys"], ans: 2, tip: "'They' — no -s" },
      { q: "'She ___ coffee every morning.' (drink)", opts: ["drink","drinkes","drinks","drinking"], ans: 2, tip: "drink → drinks" },
      { q: "Which sentence is correct?", opts: ["I works in an office.","He work at home.","She works at a hospital.","They works together."], ans: 2, tip: "Only he/she/it takes -s" },
    ]
  },
  {
    id: null, dbTitle: "Present Continuous", emoji: "▶️", color: C.purple, colorSoft: C.purpleSoft,
    theory: "Use present continuous for actions happening right now. Form: am/is/are + verb-ing.",
    examples: ["I am eating lunch.", "She is reading a book.", "They are working now."],
    exercises: [
      { q: "'She ___ a book right now.' (read)", opts: ["reads","is reading","are reading","reading"], ans: 1, tip: "She + is + verb-ing" },
      { q: "'I ___ to music.' (listen)", opts: ["am listening","is listening","listens","listen"], ans: 0, tip: "I + am + verb-ing" },
      { q: "'They ___ football.' (play)", opts: ["plays","is playing","are playing","play now"], ans: 2, tip: "They + are + verb-ing" },
      { q: "Which shows something happening NOW?", opts: ["She drinks coffee.","I work at 9am.","He is sleeping.","They study every day."], ans: 2, tip: "is + -ing = right now" },
    ]
  },
  {
    id: null, dbTitle: "Basic Questions", emoji: "❓", color: C.accent, colorSoft: C.accentSoft,
    theory: "Yes/No: Am/Is/Are + subject. Wh- questions: What/Where/Who + am/is/are + subject.",
    examples: ["Are you a student?", "Is she happy?", "What is your name?", "Where are you from?"],
    exercises: [
      { q: "How do you ask someone's name?", opts: ["You name is?","What is your name?","Name what?","Is your name what?"], ans: 1, tip: "What + is + your + noun?" },
      { q: "How do you ask where someone is from?", opts: ["Are you where from?","You are from where?","Where are you from?","From where you?"], ans: 2, tip: "Where + are + you + from?" },
      { q: "'___ she a teacher?'", opts: ["Do","Does","Is","Are"], ans: 2, tip: "For yes/no with 'she', use 'Is'" },
      { q: "Which is a correct yes/no question?", opts: ["You are student?","Are you a student?","Student are you?","You student are?"], ans: 1, tip: "Am/Is/Are + subject + ...?" },
    ]
  },
  {
    id: null, dbTitle: "Can for ability", emoji: "💪", color: C.green, colorSoft: C.greenSoft,
    theory: "Use 'can' to talk about ability. 'Can' is the same for all subjects — no -s!",
    examples: ["I can swim.", "She can speak three languages.", "He can't drive.", "Can you help me?"],
    exercises: [
      { q: "'She ___ play the piano.'", opts: ["cans","is can","can","can to"], ans: 2, tip: "'Can' never changes — no -s, no 'to'" },
      { q: "How do you say 'no ability'?", opts: ["I not can swim.","I can not to swim.","I can't swim.","I don't can swim."], ans: 2, tip: "Can + not = can't" },
      { q: "'___ you drive a car?'", opts: ["Do","Are","Can","Have"], ans: 2, tip: "Ability questions: Can + subject + verb?" },
      { q: "Which sentence is correct?", opts: ["He cans cook.","She can cooks.","They can dance.","We can to sing."], ans: 2, tip: "'Can' + base verb (no -s, no 'to')" },
    ]
  },
  {
    id: null, dbTitle: "There is / There are", emoji: "📍", color: C.blue, colorSoft: C.blueSoft,
    theory: "Use 'there is' for one thing, 'there are' for more than one.",
    examples: ["There is a café near the school.", "There are three students.", "Is there a hospital here?"],
    exercises: [
      { q: "'___ a bank near the hotel.'", opts: ["There are","There is","Is there","There have"], ans: 1, tip: "Singular → There is" },
      { q: "'___ two supermarkets in my town.'", opts: ["There is","Is there","There are","There have"], ans: 2, tip: "Plural → There are" },
      { q: "How do you ask if there is a pharmacy?", opts: ["There is a pharmacy?","Is there a pharmacy?","Are there pharmacy?","There pharmacy?"], ans: 1, tip: "Question: Is there a ...?" },
      { q: "'___ any students in the classroom?'", opts: ["Is there","There is","Are there","Have there"], ans: 2, tip: "Plural question → Are there any ...?" },
    ]
  },
];

const VOCAB_UNITS = [
  { topic: "family", title: "Family", emoji: "👨‍👩‍👧", color: C.accent },
  { topic: "jobs", title: "Jobs", emoji: "💼", color: C.blue },
  { topic: "food", title: "Food & Drink", emoji: "🍎", color: C.green },
  { topic: "places", title: "Places in Town", emoji: "🏙️", color: C.purple },
  { topic: "adjectives", title: "Adjectives", emoji: "✨", color: C.accent },
];

const SPEAKING_SCENARIOS = [
  { id: "intro", title: "Introduce yourself", emoji: "👋", prompt: "You are an English teacher at A1 level for adult Spanish speakers. Role-play a simple introduction scenario. Start by greeting the student warmly and asking them to introduce themselves. After each response, give VERY short feedback on one grammar point (max 1 sentence) in format [Tip: ...], then continue the conversation. Use ONLY simple A1 vocabulary." },
  { id: "cafe", title: "Order at a café", emoji: "☕", prompt: "You are an English teacher at A1 level for adult Spanish speakers. Role-play ordering at a café. You are the barista. After each student response, give ONE short grammar tip in format [Tip: ...], then continue. Use ONLY A1 vocabulary." },
  { id: "directions", title: "Ask for directions", emoji: "🗺️", prompt: "You are an English teacher at A1 level. Role-play asking for directions. After each student response, give ONE short grammar tip in format [Tip: ...], then continue. Use ONLY A1 vocabulary: places, prepositions, there is/are." },
  { id: "shopping", title: "Buy something in a shop", emoji: "🛍️", prompt: "You are an English teacher at A1 level. Role-play buying something in a shop. You are the assistant. After each response, give ONE grammar tip in format [Tip: ...], then continue. Use ONLY A1 vocabulary." },
];

// ── Compute fluency score from session data (Lin 2015) ────────────────
function computeFluencyScore(turns) {
  if (!turns.length) return { score: 0, meanWords: 0, pauseEvents: 0, selfCorrections: 0 };
  const wordCounts = turns.map(t => t.trim().split(/\s+/).length);
  const meanWords = wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length;
  const pauseEvents = turns.filter(t => /\.\.\.|um|uh|er\b/i.test(t)).length;
  const selfCorrections = turns.filter(t => /i mean|sorry|actually/i.test(t)).length;
  // Composite: words/turn (max 10) weighted 60%, low pauses 30%, low corrections 10%
  const wordScore = Math.min(100, (meanWords / 10) * 100) * 0.6;
  const pauseScore = Math.max(0, 100 - (pauseEvents / turns.length) * 100) * 0.3;
  const corrScore = Math.max(0, 100 - (selfCorrections / turns.length) * 100) * 0.1;
  return {
    score: Math.round(wordScore + pauseScore + corrScore),
    meanWords: +meanWords.toFixed(2),
    pauseEvents,
    selfCorrections,
    totalTurns: turns.length
  };
}

// ── Student login ─────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    if (!name.trim() || !email.trim()) { setError("Please enter your name and email."); return; }
    setLoading(true); setError("");
    try {
      // Check if student exists
      let students = await db.get("students", `?email=eq.${encodeURIComponent(email.trim().toLowerCase())}&select=*`);
      let student;
      if (students.length > 0) {
        student = students[0];
        // Update last_active & streak
        await db.patch("students", `?id=eq.${student.id}`, { last_active: new Date().toISOString(), streak_days: student.streak_days + 1 });
      } else {
        // Create new student
        const created = await db.post("students", { name: name.trim(), email: email.trim().toLowerCase(), cefr_level: "A1", streak_days: 1 });
        student = created[0];
      }
      onLogin(student);
    } catch (e) { setError("Connection error. Check your internet and try again."); }
    setLoading(false);
  }

  const inp = { width: "100%", padding: "12px 14px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.text, fontSize: 14, fontFamily: "'Sora', sans-serif", outline: "none", marginBottom: 10 };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 22, fontWeight: 500, color: C.accent, letterSpacing: "0.04em", marginBottom: 6 }}>ENGLISHUP</div>
          <div style={{ fontSize: 13, color: C.muted }}>A1 English · Adult Learners</div>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 18 }}>Welcome! Enter your details</div>
          <input style={inp} placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
          <input style={inp} placeholder="Your email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          {error && <div style={{ fontSize: 12, color: C.red, marginBottom: 10 }}>{error}</div>}
          <button onClick={handleLogin} disabled={loading} style={{ width: "100%", padding: 12, background: C.accent, border: "none", borderRadius: 8, color: C.bg, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'Sora', sans-serif" }}>
            {loading ? "Loading…" : "Start learning →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────────────
export default function App() {
  const [student, setStudent] = useState(null);
  const [tab, setTab] = useState("home");
  const [grammarUnits, setGrammarUnits] = useState(GRAMMAR_UNITS);
  const [vocab, setVocab] = useState([]);
  const [grammarUnit, setGrammarUnit] = useState(null);
  const [exIdx, setExIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [progress, setProgress] = useState({ grammar: {}, vocab: {} });
  const [vocabTopic, setVocabTopic] = useState(null);
  const [flipped, setFlipped] = useState({});
  const [scenario, setScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [userTurns, setUserTurns] = useState([]);
  const chatRef = useRef(null);

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages]);

  // Load grammar unit IDs from DB on login
  useEffect(() => {
    if (!student) return;
    db.get("grammar_units", "?cefr_level=eq.A1&select=id,title").then(rows => {
      if (!rows || rows.error) return;
      setGrammarUnits(prev => prev.map(u => {
        const match = rows.find(r => r.title === u.dbTitle);
        return match ? { ...u, id: match.id } : u;
      }));
    });
    db.get("vocabulary", "?cefr_level=eq.A1&select=*").then(rows => {
      if (!rows || rows.error) return;
      setVocab(rows);
    });
  }, [student]);

  if (!student) return <LoginScreen onLogin={setStudent} />;

  const doneGrammar = Object.values(progress.grammar).filter(Boolean).length;
  const doneVocab = Object.values(progress.vocab).filter(Boolean).length;

  // ── Grammar exercise handlers ─────────────────────────────────────
  function startGrammar(unit) {
    setGrammarUnit(unit); setExIdx(0); setSelected(null); setShowFeedback(false); setScore({ correct: 0, total: 0 }); setTab("grammar-ex");
  }

  async function handleAnswer(i) {
    if (selected !== null) return;
    setSelected(i); setShowFeedback(true);
    const correct = i === grammarUnit.exercises[exIdx].ans;
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    // Save to Supabase
    if (grammarUnit.id && student?.id) {
      await db.post("grammar_attempts", {
        student_id: student.id,
        unit_id: grammarUnit.id,
        correct,
        error_type: correct ? null : grammarUnit.exercises[exIdx].tip,
        attempted_at: new Date().toISOString()
      });
    }
  }

  function nextExercise() {
    if (exIdx + 1 < grammarUnit.exercises.length) {
      setExIdx(e => e + 1); setSelected(null); setShowFeedback(false);
    } else {
      setProgress(p => ({ ...p, grammar: { ...p.grammar, [grammarUnit.dbTitle]: true } }));
      setTab("grammar-done");
    }
  }

  // ── Vocab handlers ────────────────────────────────────────────────
  function vocabForTopic(topic) { return vocab.filter(v => v.topic === topic); }

  async function markVocabReviewed(vocabId, recalled) {
    if (!student?.id) return;
    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + (recalled ? 3 : 1));
    await db.upsert("vocab_reviews", {
      student_id: student.id, vocab_id: vocabId, recalled,
      times_seen: 1, next_review_at: nextReview.toISOString(), last_seen_at: new Date().toISOString()
    });
  }

  // ── Speaking handlers ─────────────────────────────────────────────
  async function startScenario(sc) {
    setScenario(sc); setMessages([]); setUserTurns([]); setTab("speaking-chat"); setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: sc.prompt, messages: [{ role: "user", content: "start" }] })
      });
      const data = await res.json();
      setMessages([{ role: "assistant", content: data.content[0].text }]);
    } catch { setMessages([{ role: "assistant", content: "Hello! Ready to practice. Go ahead!" }]); }
    setAiLoading(false);
  }

  async function sendMessage() {
    if (!input.trim() || aiLoading) return;
    const userText = input.trim();
    setInput("");
    const newMsgs = [...messages, { role: "user", content: userText }];
    setMessages(newMsgs);
    setUserTurns(t => [...t, userText]);
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: scenario.prompt, messages: newMsgs.map(m => ({ role: m.role, content: m.content })) })
      });
      const data = await res.json();
      setMessages(m => [...m, { role: "assistant", content: data.content[0].text }]);
    } catch { setMessages(m => [...m, { role: "assistant", content: "Sorry, please try again!" }]); }
    setAiLoading(false);
  }

  async function endSession() {
    if (student?.id && userTurns.length > 0) {
      const { score: fluencyScore, meanWords, pauseEvents, selfCorrections, totalTurns } = computeFluencyScore(userTurns);
      await db.post("speaking_sessions", {
        student_id: student.id, scenario: scenario.title,
        total_turns: totalTurns, mean_words_per_turn: meanWords,
        pause_events: pauseEvents, self_corrections: selfCorrections,
        fluency_score: fluencyScore, session_at: new Date().toISOString()
      });
    }
    setTab("speaking");
  }

  // ── Styles ────────────────────────────────────────────────────────
  const st = {
    wrap: { minHeight: "100vh", background: C.bg, fontFamily: "'Sora', sans-serif", color: C.text },
    header: { background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    body: { padding: "20px 16px", maxWidth: 600, margin: "0 auto" },
    nav: { display: "flex", borderTop: `1px solid ${C.border}`, background: C.surface, position: "sticky", bottom: 0, zIndex: 10 },
    navBtn: (active) => ({ flex: 1, padding: "12px 4px 10px", background: "none", border: "none", color: active ? C.accent : C.muted, cursor: "pointer", fontSize: 11, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, borderTop: active ? `2px solid ${C.accent}` : "2px solid transparent" }),
    card: (border = C.border) => ({ background: C.card, border: `1px solid ${border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 10, cursor: "pointer" }),
    tag: (color) => ({ fontSize: 11, padding: "3px 10px", borderRadius: 999, background: color + "33", color, fontFamily: "'DM Mono', monospace", fontWeight: 500 }),
    btn: (color = C.accent) => ({ background: color, color: color === C.accent ? C.bg : "#fff", border: "none", borderRadius: 8, padding: "11px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", width: "100%", marginTop: 10, fontFamily: "'Sora', sans-serif" }),
    optBtn: (state) => ({ background: state === "correct" ? C.greenSoft : state === "wrong" ? C.redSoft : C.surface, border: `1px solid ${state === "correct" ? C.green : state === "wrong" ? C.red : C.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: C.text, cursor: "pointer", textAlign: "left", width: "100%", marginBottom: 8, fontFamily: "'Sora', sans-serif" }),
  };

  const mainTabs = ["home","grammar","vocab","speaking"];
  const activeTab = mainTabs.includes(tab) ? tab : mainTabs.find(t => tab.startsWith(t)) || "home";

  return (
    <div style={st.wrap}>
      <style>{FONTS + `* { box-sizing: border-box; margin: 0; padding: 0; } ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }`}</style>

      <div style={st.header}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 15, fontWeight: 500, color: C.accent }}>ENGLISHUP <span style={{ color: C.muted, fontSize: 12 }}>/ A1</span></span>
        <span style={{ fontSize: 13, color: C.muted }}>👋 {student.name}</span>
      </div>

      <div style={{ overflowY: "auto", maxHeight: "calc(100vh - 116px)" }}>

        {/* HOME */}
        {tab === "home" && (
          <div style={st.body}>
            <div style={{ background: `linear-gradient(135deg, ${C.card} 0%, #2a2040 100%)`, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20, marginBottom: 20 }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>👋 Welcome back!</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>A1 — Survival English</div>
              <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginBottom: 16 }}>Your progress is saved automatically. Keep going!</div>
              <div style={{ display: "flex", gap: 10 }}>
                {[
                  { label: "Grammar", val: `${doneGrammar}/${GRAMMAR_UNITS.length}`, color: C.accent },
                  { label: "Vocab", val: `${doneVocab}/${VOCAB_UNITS.length}`, color: C.blue },
                  { label: "Streak", val: `🔥 ${student.streak_days}d`, color: C.green },
                ].map((m, i) => (
                  <div key={i} style={{ flex: 1, background: C.surface, borderRadius: 10, padding: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: m.color }}>{m.val}</div>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: C.muted, marginBottom: 12 }}>Start here today</div>
            {[
              { label: "Grammar: Verb 'to be'", sub: "Most important A1 structure", go: () => startGrammar(GRAMMAR_UNITS[0]), color: C.blue, emoji: "🔵" },
              { label: "Vocabulary: Family", sub: "8 essential words", go: () => { setVocabTopic(VOCAB_UNITS[0]); setFlipped({}); setTab("vocab-cards"); }, color: C.accent, emoji: "👨‍👩‍👧" },
              { label: "Speaking: Introduce yourself", sub: "AI roleplay — live feedback", go: () => startScenario(SPEAKING_SCENARIOS[0]), color: C.purple, emoji: "👋" },
            ].map((item, i) => (
              <div key={i} style={{ ...st.card(item.color + "55"), display: "flex", alignItems: "center", gap: 12 }} onClick={item.go}>
                <div style={{ fontSize: 24 }}>{item.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{item.sub}</div>
                </div>
                <span style={{ color: C.muted }}>›</span>
              </div>
            ))}
          </div>
        )}

        {/* GRAMMAR LIST */}
        {tab === "grammar" && (
          <div style={st.body}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Grammar</div>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>6 A1 grammar points. Your answers are saved to your teacher's dashboard.</div>
            {GRAMMAR_UNITS.map(unit => (
              <div key={unit.dbTitle} style={{ ...st.card(unit.color + "44"), display: "flex", alignItems: "center", gap: 14 }} onClick={() => startGrammar(unit)}>
                <div style={{ fontSize: 26 }}>{unit.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{unit.dbTitle}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{unit.exercises.length} exercises</div>
                </div>
                {progress.grammar[unit.dbTitle] ? <span style={st.tag(C.green)}>✓ Done</span> : <span style={{ color: C.muted }}>›</span>}
              </div>
            ))}
          </div>
        )}

        {/* GRAMMAR EXERCISE */}
        {tab === "grammar-ex" && grammarUnit && (
          <div style={st.body}>
            <div onClick={() => setTab("grammar")} style={{ color: C.muted, fontSize: 13, cursor: "pointer", marginBottom: 16 }}>← Back</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 22 }}>{grammarUnit.emoji}</span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{grammarUnit.dbTitle}</div>
                <div style={{ fontSize: 12, color: C.muted }}>Exercise {exIdx + 1} of {grammarUnit.exercises.length}</div>
              </div>
            </div>
            <div style={{ height: 4, background: C.border, borderRadius: 4, marginBottom: 18 }}>
              <div style={{ height: "100%", width: `${(exIdx / grammarUnit.exercises.length) * 100}%`, background: grammarUnit.color, borderRadius: 4, transition: "width 0.3s" }} />
            </div>
            {exIdx === 0 && (
              <div style={{ background: grammarUnit.color + "18", border: `1px solid ${grammarUnit.color}44`, borderRadius: 10, padding: "12px 14px", marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: grammarUnit.color, marginBottom: 6 }}>📖 Quick rule</div>
                <div style={{ fontSize: 13, color: C.text, lineHeight: 1.7, marginBottom: 8 }}>{grammarUnit.theory}</div>
                {grammarUnit.examples.map((ex, i) => <div key={i} style={{ fontSize: 12, color: C.muted, fontFamily: "'DM Mono', monospace", marginBottom: 3 }}>• {ex}</div>)}
              </div>
            )}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 16px", marginBottom: 12 }}>
              <div style={{ fontSize: 15, lineHeight: 1.7, marginBottom: 16 }}>{grammarUnit.exercises[exIdx].q}</div>
              {grammarUnit.exercises[exIdx].opts.map((opt, i) => {
                let state = "none";
                if (selected !== null) { if (i === grammarUnit.exercises[exIdx].ans) state = "correct"; else if (i === selected) state = "wrong"; }
                return (
                  <button key={i} style={st.optBtn(state)} onClick={() => handleAnswer(i)}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: C.muted, marginRight: 8 }}>{String.fromCharCode(65 + i)}.</span>{opt}
                  </button>
                );
              })}
              {showFeedback && (
                <div style={{ marginTop: 10, padding: "10px 14px", borderRadius: 8, background: selected === grammarUnit.exercises[exIdx].ans ? C.greenSoft : C.redSoft, border: `1px solid ${selected === grammarUnit.exercises[exIdx].ans ? C.green : C.red}` }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: selected === grammarUnit.exercises[exIdx].ans ? C.green : C.red, marginBottom: 4 }}>
                    {selected === grammarUnit.exercises[exIdx].ans ? "✓ Correct!" : "✗ Not quite."}
                  </div>
                  <div style={{ fontSize: 12, color: C.text, lineHeight: 1.6 }}>{grammarUnit.exercises[exIdx].tip}</div>
                </div>
              )}
            </div>
            {showFeedback && <button style={st.btn(grammarUnit.color)} onClick={nextExercise}>{exIdx + 1 < grammarUnit.exercises.length ? "Next →" : "Finish ✓"}</button>}
          </div>
        )}

        {/* GRAMMAR DONE */}
        {tab === "grammar-done" && grammarUnit && (
          <div style={{ ...st.body, textAlign: "center", paddingTop: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{grammarUnit.dbTitle} complete!</div>
            <div style={{ fontSize: 14, color: C.muted, marginBottom: 6 }}>Score: {score.correct}/{score.total}</div>
            <div style={{ fontSize: 12, color: C.green, marginBottom: 24 }}>✓ Saved to your teacher's dashboard</div>
            <button style={st.btn()} onClick={() => setTab("grammar")}>← Back to grammar</button>
            <button style={{ ...st.btn(C.purple), marginTop: 6 }} onClick={() => setTab("speaking")}>🎤 Practice speaking</button>
          </div>
        )}

        {/* VOCAB LIST */}
        {tab === "vocab" && (
          <div style={st.body}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Vocabulary</div>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Tap a topic. Flip cards to see Spanish translations. Your reviews are saved.</div>
            {VOCAB_UNITS.map(unit => (
              <div key={unit.topic} style={{ ...st.card(unit.color + "44"), display: "flex", alignItems: "center", gap: 14 }} onClick={() => { setVocabTopic(unit); setFlipped({}); setTab("vocab-cards"); }}>
                <div style={{ fontSize: 26 }}>{unit.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{unit.title}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{vocabForTopic(unit.topic).length} words</div>
                </div>
                {progress.vocab[unit.topic] ? <span style={st.tag(C.green)}>✓ Done</span> : <span style={{ color: C.muted }}>›</span>}
              </div>
            ))}
          </div>
        )}

        {/* VOCAB CARDS */}
        {tab === "vocab-cards" && vocabTopic && (
          <div style={st.body}>
            <div onClick={() => setTab("vocab")} style={{ color: C.muted, fontSize: 13, cursor: "pointer", marginBottom: 16 }}>← Back</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 24 }}>{vocabTopic.emoji}</span>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{vocabTopic.title}</div>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>👆 Tap to reveal. Your reviews are saved automatically.</div>
            {vocabForTopic(vocabTopic.topic).map((word, i) => {
              const isFlipped = flipped[i];
              return (
                <div key={i} onClick={() => { setFlipped(f => ({ ...f, [i]: !f[i] })); if (!isFlipped) markVocabReviewed(word.id, true); }}
                  style={{ background: isFlipped ? vocabTopic.color + "18" : C.card, border: `1px solid ${isFlipped ? vocabTopic.color + "66" : C.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 8, cursor: "pointer", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 17, fontWeight: 600, fontFamily: "'DM Mono', monospace", color: isFlipped ? vocabTopic.color : C.text }}>{word.word}</div>
                    <span style={{ fontSize: 12, color: C.muted }}>{isFlipped ? "▲" : "▼"}</span>
                  </div>
                  {isFlipped && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${vocabTopic.color}33` }}>
                      <div style={{ fontSize: 13, color: C.muted, marginBottom: 6 }}>📖 {word.definition}</div>
                      <div style={{ fontSize: 13, color: C.muted, fontStyle: "italic" }}>"{word.example}"</div>
                    </div>
                  )}
                </div>
              );
            })}
            <button style={st.btn(vocabTopic.color)} onClick={() => { setProgress(p => ({ ...p, vocab: { ...p.vocab, [vocabTopic.topic]: true } })); setTab("vocab"); }}>
              ✓ Mark unit complete
            </button>
          </div>
        )}

        {/* SPEAKING LIST */}
        {tab === "speaking" && (
          <div style={st.body}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>AI Speaking Practice</div>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 16, lineHeight: 1.6 }}>
              Practice real conversations. Your fluency data (words per turn, pauses) is measured and sent to your teacher.
            </div>
            <div style={{ background: C.purpleSoft, border: `1px solid ${C.purple}44`, borderRadius: 10, padding: "10px 14px", marginBottom: 20, fontSize: 12, color: C.purple, lineHeight: 1.6 }}>
              💡 Based on research by Lin (2015): speaking in longer, smoother turns — not perfect grammar — is what makes you sound more fluent.
            </div>
            {SPEAKING_SCENARIOS.map(sc => (
              <div key={sc.id} style={{ ...st.card(C.purple + "44"), display: "flex", alignItems: "center", gap: 14 }} onClick={() => startScenario(sc)}>
                <div style={{ fontSize: 28 }}>{sc.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{sc.title}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>AI roleplay · A1 level · fluency tracked</div>
                </div>
                <span style={{ color: C.muted }}>›</span>
              </div>
            ))}
          </div>
        )}

        {/* SPEAKING CHAT */}
        {tab === "speaking-chat" && scenario && (
          <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 116px)" }}>
            <div style={{ padding: "12px 16px", background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10 }}>
              <div onClick={endSession} style={{ color: C.muted, fontSize: 13, cursor: "pointer", marginRight: 4 }}>← End & save</div>
              <span style={{ fontSize: 20 }}>{scenario.emoji}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{scenario.title}</div>
                <div style={{ fontSize: 11, color: C.muted }}>Fluency is being measured · {userTurns.length} turns</div>
              </div>
            </div>
            <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{ maxWidth: "82%", padding: "10px 14px", borderRadius: 12, fontSize: 14, lineHeight: 1.7, background: msg.role === "user" ? C.accent : C.card, color: msg.role === "user" ? C.bg : C.text, border: msg.role === "user" ? "none" : `1px solid ${C.border}` }}>
                    {msg.role === "assistant" && msg.content.includes("[Tip:") ? (
                      <>
                        <div style={{ fontSize: 12, color: C.purple, background: C.purpleSoft, padding: "5px 8px", borderRadius: 6, marginBottom: 8, fontWeight: 500 }}>
                          {msg.content.match(/\[Tip:([^\]]+)\]/)?.[1]?.trim()}
                        </div>
                        <div>{msg.content.replace(/\[Tip:[^\]]+\]\s*/, "")}</div>
                      </>
                    ) : msg.content}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div style={{ display: "flex" }}>
                  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 14px", fontSize: 13, color: C.muted, fontStyle: "italic" }}>typing…</div>
                </div>
              )}
            </div>
            <div style={{ padding: "12px 16px", background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} placeholder="Type in English…"
                style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: C.text, fontFamily: "'Sora', sans-serif", outline: "none" }} />
              <button onClick={sendMessage} disabled={aiLoading} style={{ background: C.accent, border: "none", borderRadius: 8, padding: "10px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer", color: C.bg, opacity: aiLoading ? 0.6 : 1 }}>Send</button>
            </div>
          </div>
        )}
      </div>

      {tab !== "speaking-chat" && (
        <div style={st.nav}>
          {[{ id:"home",label:"Home",icon:"🏠" },{ id:"grammar",label:"Grammar",icon:"📝" },{ id:"vocab",label:"Vocab",icon:"📚" },{ id:"speaking",label:"Speaking",icon:"🎤" }].map(t => (
            <button key={t.id} style={st.navBtn(activeTab === t.id)} onClick={() => setTab(t.id)}>
              <span style={{ fontSize: 18 }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
