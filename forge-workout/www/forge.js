/* Generated from the readable source files. Run npm run bundle after edits. */
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(function() {
  "use strict";
  if (!Object.fromEntries) Object.fromEntries = function(entries) {
    const out = {};
    for (const pair of entries) Object.defineProperty(out, pair[0], { value: pair[1], enumerable: true, writable: true, configurable: true });
    return out;
  };
  if (!String.prototype.replaceAll) Object.defineProperty(String.prototype, "replaceAll", { value: function(search, replacement) {
    if (search instanceof RegExp) return this.replace(search, replacement);
    return this.split(String(search)).join(String(replacement));
  }, writable: true, configurable: true });
})();
(function(root) {
  "use strict";
  const blocks = [
    { id: "chest", name: "Chest & Triceps", short: "Chest / Triceps", icon: "bench", color: "#ff795b", subtitle: "Push with purpose" },
    { id: "back", name: "Biceps & Back", short: "Back / Biceps", icon: "pull", color: "#bba6ff", subtitle: "Build your foundation" },
    { id: "legs", name: "Legs", short: "Legs", icon: "legs", color: "#b8d98b", subtitle: "Strength from the ground up" },
    { id: "abs", name: "Abs", short: "Abs", icon: "abs", color: "#f5cb78", subtitle: "Own your center" },
    { id: "shoulders", name: "Shoulders", short: "Shoulders", icon: "shoulders", color: "#88cbe0", subtitle: "Make room to grow" },
    { id: "forearms", name: "Forearms", short: "Forearms", icon: "grip", color: "#e9a2c0", subtitle: "Grip. Carry. Repeat." }
  ];
  const rows = [
    // id, name, block, pair group, type, min, max, equipment, conservative suggestion, increment, muscle
    ["bench-press", "Bench Press", "chest", "PRESS", "weighted", 6, 10, "barbell", 20, 2.5, "Chest"],
    ["incline-bench", "Incline Bench", "chest", "PRESS", "weighted", 8, 12, "barbell", 20, 2.5, "Chest"],
    ["dips", "Dips", "chest", "TRI", "bodyweight", 8, 12, "bodyweight", 0, 2.5, "Triceps"],
    ["push-ups", "Push Ups", "chest", "PRESS", "bodyweight", 10, 15, "bodyweight", 0, 2.5, "Chest"],
    ["push-down", "Push Down", "chest", "TRI", "weighted", 10, 15, "cable", 10, 1.25, "Triceps"],
    ["skull-crushers", "Skull Crushers", "chest", "TRI", "weighted", 10, 12, "dumbbell", 6, 1, "Triceps"],
    ["deadlift", "Deadlift", "back", "SOLO", "weighted", 6, 10, "barbell", 20, 2.5, "Back"],
    ["hammer-curls", "Hammer Curls", "back", "BI", "weighted", 8, 12, "dumbbell", 6, 1, "Biceps"],
    ["pull-ups", "Pull Ups", "back", "ROW_PULL", "bodyweight", 6, 10, "bodyweight", 0, 2.5, "Back"],
    ["pull-down", "Pull Down", "back", "ROW_PULL", "weighted", 8, 12, "cable", 15, 1.25, "Back"],
    ["cable-rows", "Cable Rows", "back", "ROW_PULL", "weighted", 8, 12, "cable", 15, 1.25, "Back"],
    ["incline-curls", "Incline Curls", "back", "BI", "weighted", 8, 12, "dumbbell", 6, 1, "Biceps"],
    ["squats", "Squats", "legs", "SOLO", "weighted", 6, 10, "barbell", 20, 2.5, "Quads"],
    ["lunges", "Lunges", "legs", "LUNGES", "weighted", 10, 12, "dumbbell", 6, 1, "Quads"],
    ["leg-extensions", "Leg Extensions", "legs", "LEG_ISO", "weighted", 10, 15, "machine", 10, 2.5, "Quads"],
    ["leg-curls", "Leg Curls", "legs", "LEG_ISO", "weighted", 10, 15, "machine", 10, 2.5, "Hamstrings"],
    ["calf-raises", "Calf Raises", "legs", "LEG_ISO", "weighted", 15, 20, "machine", 20, 2, "Calves"],
    ["sit-ups", "Sit Ups", "abs", "ABS", "bodyweight", 10, 15, "bodyweight", 0, 2.5, "Abs"],
    ["crunches", "Crunches", "abs", "ABS", "bodyweight", 15, 20, "bodyweight", 0, 2.5, "Abs"],
    ["leg-raises", "Leg Raises", "abs", "ABS", "bodyweight", 10, 15, "bodyweight", 0, 2.5, "Abs"],
    ["plank", "Plank", "abs", "ABS", "timed", 30, 60, "bodyweight", 0, 2.5, "Abs"],
    ["overhead-press", "Overhead Press", "shoulders", "OHP", "weighted", 6, 10, "barbell", 20, 2.5, "Shoulders"],
    ["lateral-raises", "Lateral Raises", "shoulders", "LATERAL", "weighted", 10, 15, "dumbbell", 4, 1, "Shoulders"],
    ["face-pulls", "Face Pulls", "shoulders", "REAR_SHOULDER", "weighted", 15, 20, "cable", 5, 1.25, "Rear delts"],
    ["rear-delt-flies", "Rear Delt Flies", "shoulders", "REAR_SHOULDER", "weighted", 12, 15, "dumbbell", 4, 1, "Rear delts"],
    ["wrist-curls", "Wrist Curls", "forearms", "WRIST", "weighted", 12, 15, "dumbbell", 4, 1, "Forearms"],
    ["reverse-wrist-curl", "Reverse Wrist Curl", "forearms", "WRIST", "weighted", 12, 15, "dumbbell", 2, 1, "Forearms"],
    ["farmer-carries", "Farmer Carries", "forearms", "SOLO", "timed", 40, 40, "dumbbell", 10, 1, "Forearms"],
    ["reverse-curls", "Reverse Curls", "forearms", "WRIST", "weighted", 10, 12, "barbell", 20, 2.5, "Forearms"],
    ["dumbbell-bench-press", "Dumbbell Bench Press", "chest", "PRESS", "weighted", 6, 10, "dumbbell", 8, 1, "Chest"],
    ["incline-dumbbell-press", "Incline Dumbbell Press", "chest", "PRESS", "weighted", 8, 12, "dumbbell", 6, 1, "Chest"],
    ["bench-dips", "Bench Dips", "chest", "TRI", "bodyweight", 8, 12, "bodyweight", 0, 2.5, "Triceps"],
    ["close-grip-push-ups", "Close-Grip Push Ups", "chest", "TRI", "bodyweight", 8, 12, "bodyweight", 0, 2.5, "Triceps"],
    ["overhead-dumbbell-triceps-extension", "Overhead Dumbbell Triceps Extension", "chest", "TRI", "weighted", 10, 15, "dumbbell", 6, 1, "Triceps"],
    ["band-pulldown", "Band Pulldown", "back", "ROW_PULL", "weighted", 8, 12, "cable", 5, 1.25, "Back"],
    ["one-arm-dumbbell-row", "One-Arm Dumbbell Row", "back", "ROW_PULL", "weighted", 8, 12, "dumbbell", 8, 1, "Back"],
    ["goblet-squat", "Goblet Squat", "legs", "SOLO", "weighted", 6, 10, "dumbbell", 8, 1, "Quads"],
    ["sissy-squat", "Sissy Squat", "legs", "LEG_ISO", "bodyweight", 10, 15, "bodyweight", 0, 2.5, "Quads"],
    ["dumbbell-romanian-deadlift", "Dumbbell Romanian Deadlift", "legs", "LEG_ISO", "weighted", 10, 15, "dumbbell", 8, 1, "Hamstrings"],
    ["standing-calf-raise-step", "Standing Calf Raise on a Step", "legs", "LEG_ISO", "bodyweight", 15, 20, "bodyweight", 0, 2, "Calves"]
  ];
  const substitutes = {
    "bench-press": ["dumbbell-bench-press", "push-ups"],
    "incline-bench": ["incline-dumbbell-press"],
    "dips": ["bench-dips", "close-grip-push-ups"],
    "push-down": ["overhead-dumbbell-triceps-extension"],
    "skull-crushers": ["overhead-dumbbell-triceps-extension"],
    "pull-down": ["pull-ups", "band-pulldown"],
    "cable-rows": ["one-arm-dumbbell-row"],
    "pull-ups": ["pull-down"],
    "squats": ["goblet-squat", "lunges"],
    "leg-extensions": ["sissy-squat", "lunges"],
    "leg-curls": ["dumbbell-romanian-deadlift"],
    "calf-raises": ["standing-calf-raise-step"],
    "face-pulls": ["rear-delt-flies"],
    "rear-delt-flies": ["face-pulls"],
    "incline-curls": ["hammer-curls"]
  };
  const warmup = ["bench-press", "incline-bench", "deadlift", "squats", "overhead-press"];
  const compounds = [...warmup];
  function createState() {
    const exercises = rows.map((r, i) => ({
      id: r[0],
      name: r[1],
      block: r[2],
      group: r[3],
      type: r[4],
      min: r[5],
      max: r[6],
      equipment: r[7],
      suggested: r[8],
      increment: r[9],
      muscle: r[10],
      sets: r[0] === "pull-ups" ? 4 : 3,
      rest: r[5] === 6 ? 150 : null,
      priority: compounds.includes(r[0]) ? 1 : 2,
      compound: compounds.includes(r[0]),
      warmup: warmup.includes(r[0]),
      primary: i < 29,
      active: true,
      order: i,
      note: "",
      equipmentTag: r[0] === "band-pulldown" ? "Resistance band (kg-equivalent)" : "",
      substitutes: substitutes[r[0]] || []
    }));
    const targets = {};
    exercises.forEach((e) => targets[e.id] = { weight: e.equipment === "bodyweight" ? 0 : null, reps: e.min });
    return {
      version: 2,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      exercises,
      targets,
      suggestions: {},
      sessions: [],
      session: null,
      bodyweights: [],
      pairOverrides: {},
      settings: {
        rest: 90,
        transition: 10,
        warmupRest: 45,
        keepAwake: true,
        sound: true,
        vibrate: true,
        warmups: true,
        triples: false,
        effort: true,
        safeJump: 5,
        stallSessions: 3,
        barWeight: 20,
        plates: [{ weight: 1.25, pairs: 2 }, { weight: 2.5, pairs: 2 }, { weight: 5, pairs: 2 }, { weight: 10, pairs: 2 }, { weight: 15, pairs: 2 }, { weight: 20, pairs: 2 }],
        dumbbells: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40],
        cables: Array.from({ length: 40 }, (_, i) => 5 + i * 2.5),
        machines: Array.from({ length: 30 }, (_, i) => 5 + i * 5),
        addedLoads: [0, 1.25, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 25, 30, 35, 40, 45, 50],
        reminders: { days: [], time: "18:00" },
        selectedBlocks: ["chest", "back"],
        budget: null
      }
    };
  }
  const api = { blocks, createState };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ForgeSeed = api;
})(typeof window !== "undefined" ? window : globalThis);
(function(root) {
  "use strict";
  const GROUPS = {
    PRESS: ["ROW_PULL", "REAR_SHOULDER", "BI", "ABS", "LEG_ISO"],
    OHP: ["ROW_PULL", "BI", "ABS", "LEG_ISO"],
    LATERAL: ["ROW_PULL", "BI", "ABS", "LEG_ISO", "WRIST"],
    TRI: ["ROW_PULL", "BI", "REAR_SHOULDER", "ABS", "LEG_ISO"],
    BI: ["PRESS", "TRI", "REAR_SHOULDER", "ABS", "LEG_ISO"],
    ROW_PULL: ["PRESS", "TRI", "OHP", "LATERAL", "ABS", "LEG_ISO"],
    REAR_SHOULDER: ["PRESS", "TRI", "BI", "ABS", "LEG_ISO", "WRIST"],
    LEG_ISO: ["PRESS", "TRI", "BI", "ROW_PULL", "REAR_SHOULDER", "OHP", "LATERAL", "WRIST", "ABS", "LEG_ISO"],
    LUNGES: ["ABS", "WRIST"],
    ABS: [],
    WRIST: ["PRESS", "TRI", "LATERAL", "REAR_SHOULDER", "LEG_ISO", "ABS", "LUNGES"],
    SOLO: []
  };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const uid = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  const ex = (s, id) => s.exercises.find((e) => e.id === id);
  const key = (a, b) => [a, b].sort().join("|");
  const number = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
  const rounded = (n) => Math.round(n * 100) / 100;
  const LIMITS = { weight: { min: 0, max: 1e3 }, reps: { min: 1, max: 3600 } };
  function canPair(s, a, b) {
    if (a.id === b.id) return false;
    const ga = a.pairGroup || a.group, gb = b.pairGroup || b.group;
    if (ga === "SOLO" || gb === "SOLO" || [a.id, b.id, a.sourceId, b.sourceId].some((id) => ["deadlift", "squats", "farmer-carries"].includes(id))) return false;
    const k = key(a.id, b.id);
    if (Object.prototype.hasOwnProperty.call(s.pairOverrides, k)) return s.pairOverrides[k] === true;
    const is = (x, id) => x.id === id || x.sourceId === id;
    const either = (id, predicate) => is(a, id) && predicate(b) || is(b, id) && predicate(a);
    if (either("plank", (x) => ["push-ups", "dips", "overhead-press"].some((id) => is(x, id)))) return false;
    if (either("leg-raises", (x) => (x.pairGroup || x.group) === "LEG_ISO" || is(x, "pull-ups"))) return false;
    if (ga === "ABS" && gb === "ABS") return false;
    return (GROUPS[ga] || []).includes(gb) || (GROUPS[gb] || []).includes(ga);
  }
  function loadable(s, e) {
    const cfg = s.settings;
    if (e.equipment === "barbell") {
      let vals = /* @__PURE__ */ new Set([Math.round(number(cfg.barWeight, 20) * 100)]);
      for (const p of cfg.plates) {
        const next = /* @__PURE__ */ new Set();
        for (const v of vals) for (let count = 0; count <= Math.min(12, p.pairs); count++) {
          const w = v + Math.round(p.weight * 200) * count;
          if (w <= 1e5) next.add(w);
        }
        vals = next;
      }
      return [...vals].sort((a, b) => a - b).map((v) => v / 100);
    }
    const field = e.type === "bodyweight" ? "addedLoads" : { dumbbell: "dumbbells", cable: "cables", machine: "machines", bodyweight: "addedLoads" }[e.equipment];
    return [...new Set((cfg[field] || cfg.addedLoads).map(Number))].filter((v) => v >= 0 && Number.isFinite(v)).sort((a, b) => a - b);
  }
  function roundWeight(s, e, w, mode = "nearest") {
    var _a, _b;
    const vals = loadable(s, e);
    if (!vals.length) return rounded(Math.max(0, w));
    if (mode === "down") return (_a = vals.filter((v) => v <= w + 1e-3).pop()) != null ? _a : vals[0];
    if (mode === "up") return (_b = vals.find((v) => v >= w - 1e-3)) != null ? _b : vals[vals.length - 1];
    return vals.reduce((best, v) => Math.abs(v - w) < Math.abs(best - w) ? v : best, vals[0]);
  }
  function target(s, e) {
    const t = s.targets[e.id] || { weight: null, reps: e.min };
    if (t.manual === true && t.weight !== null && Number.isFinite(Number(t.weight))) {
      const weight2 = Math.max(LIMITS.weight.min, Math.min(LIMITS.weight.max, Number(t.weight)));
      const reps = Math.max(LIMITS.reps.min, Math.min(LIMITS.reps.max, Math.round(number(t.reps, e.min))));
      return { weight: weight2, reps, configured: true, manual: true, loadable: loadable(s, e).some((v) => Math.abs(v - weight2) < 1e-3) };
    }
    const weight = roundWeight(s, e, t.weight === null ? e.suggested : t.weight);
    return {
      weight,
      reps: Math.max(e.min, Math.min(e.max, number(t.reps, e.min))),
      configured: t.weight !== null,
      manual: false,
      loadable: loadable(s, e).some((v) => Math.abs(v - weight) < 1e-3)
    };
  }
  function isManual(s, id) {
    var _a;
    return ((_a = s.targets[id]) == null ? void 0 : _a.manual) === true;
  }
  const DECISIONS = ["pending", "accepted", "rejected", "deferred"];
  function suggestionSignature(q, id) {
    return [id, q.kind, rounded(q.weight), Math.round(q.reps), q.sourceSessionId].join("|");
  }
  function decided(q) {
    return q.decision === "accepted" || q.decision === "rejected";
  }
  function outstanding(q) {
    return q.decision === "pending" || q.decision === "deferred";
  }
  function staleDecision(prev, q) {
    return !!prev && decided(prev) && prev.sourceSessionId !== q.sourceSessionId;
  }
  function normalizeSuggestion(q) {
    return __spreadProps(__spreadValues({}, q), { decision: DECISIONS.includes(q.decision) ? q.decision : q.accepted === true ? "accepted" : "pending", decidedAt: Number.isFinite(q.decidedAt) ? q.decidedAt : null });
  }
  function adoptDecision(prev, q) {
    var _a;
    if (!prev) return q;
    const same = prev.signature === q.signature || prev.sourceSessionId === q.sourceSessionId && prev.kind === q.kind && prev.weight === q.weight && prev.reps === q.reps;
    if (!same) return q;
    const out = __spreadProps(__spreadValues({}, q), { decision: prev.decision, decidedAt: (_a = prev.decidedAt) != null ? _a : null });
    if (Number.isFinite(prev.createdAt)) out.createdAt = prev.createdAt;
    for (const f of ["deferredAt", "rejectedAt", "manualOverrideAt", "targetSnapshot"]) if (prev[f] !== void 0) out[f] = prev[f];
    if (prev.decision !== "rejected") delete out.rejectedAt;
    if (prev.decision !== "deferred") delete out.deferredAt;
    return out;
  }
  function recordSuggestions(s, session, now = Date.now()) {
    const stored = s.suggestions || (s.suggestions = {});
    for (const en of session.entries) {
      const e = ex(s, en.exerciseId);
      if (!e || en.skipped) continue;
      const sug = suggestion(s, e, session);
      if (!sug) continue;
      const q = normalizeSuggestion(__spreadProps(__spreadValues({}, sug), { sourceSessionId: session.id, createdAt: now }));
      q.signature = suggestionSignature(q, e.id);
      stored[e.id] = adoptDecision(stored[e.id], q);
    }
    retireSuggestions(s);
  }
  function retireSuggestions(s) {
    const stored = s.suggestions;
    if (!stored) return;
    for (const [id, q] of Object.entries(stored)) {
      const e = ex(s, id);
      if (!e) {
        delete stored[id];
        continue;
      }
      if (!sourceIsCurrent(s, e, q)) delete stored[id];
    }
  }
  function sourceIsCurrent(s, e, q) {
    const session = s.sessions.find((x) => x.id === q.sourceSessionId);
    if (!session) return false;
    const history = exerciseHistory(s, e.id);
    if (!history.length) return false;
    return history[history.length - 1].session.id === session.id;
  }
  function recomputeSuggestions(s, now = Date.now()) {
    const stored = s.suggestions || (s.suggestions = {});
    const seen = /* @__PURE__ */ new Set();
    for (const [id, q] of Object.entries(stored)) {
      if (q.notQualifying) continue;
      if (!s.sessions.some((x) => x.id === q.sourceSessionId)) delete stored[id];
    }
    for (const e of s.exercises) {
      const last = exerciseHistory(s, e.id).pop();
      if (!last) {
        continue;
      }
      seen.add(e.id);
      const sug = suggestion(s, e, last.session);
      if (!sug) continue;
      const q = normalizeSuggestion(__spreadProps(__spreadValues({}, sug), { sourceSessionId: last.session.id, createdAt: now }));
      q.signature = suggestionSignature(q, e.id);
      const prev = stored[e.id];
      if (!prev || prev.signature !== q.signature) {
        if (!prev || !sourceIsCurrent(s, e, prev) || staleDecision(prev, q)) stored[e.id] = q;
        else stored[e.id] = adoptDecision(prev, q);
      }
    }
    for (const id of Object.keys(stored)) if (!seen.has(id)) delete stored[id];
    retireSuggestions(s);
    return stored;
  }
  function outstandingSuggestions(s) {
    return Object.values(s.suggestions || {}).filter(outstanding);
  }
  function findSuggestion(s, id) {
    var _a;
    return ((_a = s.suggestions) == null ? void 0 : _a[id]) || null;
  }
  function setTarget(s, e, weight, reps) {
    var _a;
    const w = Number(weight), r = Number(reps);
    const unit = e.type === "timed" ? "seconds" : "reps";
    if (!Number.isFinite(w) || weight === "" || weight === null) return { error: "Enter a weight between " + LIMITS.weight.min + " and " + LIMITS.weight.max + " kg." };
    if (w < LIMITS.weight.min || w > LIMITS.weight.max) return { error: "Weights must be between " + LIMITS.weight.min + " and " + LIMITS.weight.max + " kg." };
    if (reps === "" || reps === null || !Number.isFinite(r) || !Number.isInteger(r)) return { error: "Enter a whole number of " + unit + "." };
    if (r < LIMITS.reps.min || r > LIMITS.reps.max) return { error: "Target " + unit + " must be between " + LIMITS.reps.min + " and " + LIMITS.reps.max + "." };
    const stored = { weight: rounded(w), reps: r, manual: true, overriddenAt: Date.now() };
    s.targets[e.id] = stored;
    const record = (_a = s.suggestions) == null ? void 0 : _a[e.id];
    let settled = false;
    if (record && outstanding(record)) {
      const at = Date.now();
      record.decision = "rejected";
      record.accepted = false;
      record.decidedAt = at;
      record.rejectedAt = at;
      delete record.deferredAt;
      record.targetSnapshot = { weight: stored.weight, reps: stored.reps };
      record.decisionNote = "manual target kept";
      settled = true;
    } else if (record && record.decision === "accepted") {
      record.manualOverrideAt = Date.now();
    }
    return { ok: true, target: __spreadValues({}, stored), outsideRange: r < e.min || r > e.max, loadable: loadable(s, e).some((v) => Math.abs(v - stored.weight) < 1e-3), settled };
  }
  function rest(s, e) {
    return e.rest === null || e.rest === void 0 ? s.settings.rest : e.rest;
  }
  function makeEntries(s, selected) {
    return s.exercises.filter((e) => e.active && e.primary && selected.includes(e.block)).sort((a, b) => a.order - b.order).map((e) => {
      const t = target(s, e);
      return { id: uid(), exerciseId: e.id, sourceId: e.id, pairGroup: e.group, sets: e.sets, targetWeight: t.weight, targetReps: t.reps, manualTarget: t.manual === true, skipped: false };
    });
  }
  function planEntries(s, entries, records = []) {
    const pending = entries.filter((en) => !en.skipped).map((en) => {
      const e = ex(s, en.exerciseId);
      if (!e) return null;
      const done = records.filter((r) => !r.warmup && r.entryId === en.id).length;
      return __spreadProps(__spreadValues(__spreadValues({}, e), en), { id: e.id, entryId: en.id, remaining: Math.max(0, en.sets - done), done });
    }).filter((e) => e && e.remaining > 0).sort((a, b) => Number(b.compound) - Number(a.compound) || a.order - b.order);
    const groups = [];
    const pool = [...pending];
    while (pool.length) {
      const a = pool.shift();
      let group = [a];
      const candidates = pool.filter((b) => canPair(s, a, b)).sort((b, c) => Number(c.remaining === a.remaining) - Number(b.remaining === a.remaining) || Math.abs(a.remaining - b.remaining) - Math.abs(a.remaining - c.remaining) || Number(c.compound) - Number(b.compound) || b.order - c.order);
      if (candidates.length) {
        group.push(candidates[0]);
        pool.splice(pool.indexOf(candidates[0]), 1);
      }
      if (s.settings.triples && group.length === 2) {
        const c = pool.filter((x) => group.every((g) => canPair(s, g, x))).sort((b, c2) => Number(c2.remaining === a.remaining) - Number(b.remaining === a.remaining) || b.order - c2.order)[0];
        if (c) {
          group.push(c);
          pool.splice(pool.indexOf(c), 1);
        }
      }
      groups.push(group);
    }
    const queue = [];
    let warmupSeconds = 0;
    for (let g = 0; g < groups.length; g++) {
      const group = groups[g];
      for (const e of group) {
        if (s.settings.warmups && e.warmup && e.done === 0) {
          const ramps = [[0.4, 8], [0.6, 5], [0.8, 3]];
          for (let wi = 0; wi < ramps.length; wi++) {
            if (records.some((r) => r.warmup && r.entryId === e.entryId && r.setIndex === wi + 1)) continue;
            const weight = roundWeight(s, e, e.targetWeight * ramps[wi][0], "down");
            const task = {
              id: uid(),
              entryId: e.entryId,
              exerciseId: e.id,
              setIndex: wi + 1,
              sets: 3,
              warmup: true,
              weight,
              reps: ramps[wi][1],
              min: e.min,
              max: e.max,
              kind: "warmup",
              group: g,
              restAfter: s.settings.warmupRest
            };
            queue.push(task);
            warmupSeconds += task.reps * 3 + task.restAfter;
          }
        }
      }
      const rounds = Math.max(...group.map((e) => e.remaining));
      for (let r = 0; r < rounds; r++) {
        const active = group.filter((e) => r < e.remaining);
        for (let i = 0; i < active.length; i++) {
          const e = active[i];
          const last = i === active.length - 1;
          const floor = e.manualTarget ? Math.min(e.min, Math.max(1, Math.round(number(e.targetReps, e.min)))) : e.min;
          queue.push({
            id: uid(),
            entryId: e.entryId,
            exerciseId: e.id,
            setIndex: e.done + r + 1,
            sets: e.sets,
            warmup: false,
            weight: e.targetWeight,
            reps: e.targetReps,
            min: floor,
            max: e.max,
            manualTarget: e.manualTarget === true,
            kind: group.length === 3 ? "triple" : group.length === 2 ? "superset" : "straight",
            transition: !last,
            group: g,
            restAfter: last ? Math.max(...active.map((x) => rest(s, x))) : s.settings.transition
          });
        }
      }
    }
    const workSeconds = queue.reduce((a, t) => a + (ex(s, t.exerciseId).type === "timed" && !t.warmup ? t.reps : t.reps * 3), 0);
    const seconds = queue.reduce((a, t) => a + t.restAfter, workSeconds) + pending.length * 10;
    const straightSeconds = pending.reduce((a, e) => a + e.remaining * ((e.type === "timed" ? e.targetReps : e.targetReps * 3) + rest(s, e)), warmupSeconds) + pending.length * 10;
    return { queue, groups: groups.map((g) => g.map((e) => e.entryId)), seconds, straightSeconds, savedSeconds: Math.max(0, straightSeconds - seconds), workingSets: pending.reduce((a, e) => a + e.remaining, 0) };
  }
  function plan(s, selected, budget = null) {
    let entries = makeEntries(s, selected);
    let result = planEntries(s, entries);
    const dropped = [];
    if (budget && budget > 0) {
      while (result.seconds > budget * 60 && entries.length > 1) {
        const candidates = [...entries].sort((a, b) => {
          const ea = ex(s, a.exerciseId), eb = ex(s, b.exerciseId);
          return Number(ea.compound) - Number(eb.compound) || eb.priority - ea.priority || eb.order - ea.order;
        });
        const drop = candidates[0];
        entries = entries.filter((x) => x.id !== drop.id);
        dropped.push(drop.exerciseId);
        result = planEntries(s, entries);
      }
    }
    return __spreadProps(__spreadValues({}, result), { entries, dropped, overBudget: !!budget && result.seconds > budget * 60 });
  }
  function newSession(s, planned) {
    return {
      id: uid(),
      startedAt: Date.now(),
      endedAt: null,
      blocks: clone(s.settings.selectedBlocks),
      entries: clone(planned.entries),
      queue: clone(planned.queue),
      records: [],
      timer: null,
      workTimer: null,
      pendingLogId: null,
      note: "",
      estimateSeconds: planned.seconds,
      straightSeconds: planned.straightSeconds,
      dropped: planned.dropped || [],
      exerciseSnapshot: Object.fromEntries(s.exercises.map((e) => [e.id, clone(e)]))
    };
  }
  function bodyweight(s, at = Date.now()) {
    var _a, _b;
    return (_b = (_a = s.bodyweights.filter((b) => b.date <= localDate(at)).sort((a, b) => b.date.localeCompare(a.date))[0]) == null ? void 0 : _a.weight) != null ? _b : null;
  }
  function completeSet(s, actual = null) {
    const session = s.session;
    if (!session || !session.queue.length) return null;
    if (session.workTimer) return null;
    const task = session.queue[0], e = ex(s, task.exerciseId);
    if (e && e.type === "timed" && !task.warmup && !actual) return null;
    session.queue.shift();
    const elapsed = actual && Number.isFinite(Number(actual.reps)) ? Math.max(0, Math.min(LIMITS.reps.max, Math.round(Number(actual.reps)))) : null;
    const reps = elapsed === null ? task.reps : elapsed;
    const rec = __spreadProps(__spreadValues({}, clone(task)), {
      id: uid(),
      task: clone(task),
      at: Date.now(),
      weight: task.weight,
      reps,
      plannedReps: task.reps,
      early: !!(actual && actual.early) && reps < task.reps,
      confirmed: false,
      rir: null,
      note: "",
      failed: false,
      bodyweight: bodyweight(s)
    });
    session.records.push(rec);
    session.pendingLogId = rec.id;
    session.timer = { deadline: Date.now() + task.restAfter * 1e3, total: task.restAfter, kind: task.warmup ? "warmup" : task.transition ? "transition" : "rest" };
    return rec;
  }
  function startWork(s, at = Date.now()) {
    const session = s.session;
    if (!session) return { error: "No active workout." };
    if (session.workTimer) return { error: "A work timer is already running." };
    if (session.pendingLogId) return { error: "Confirm the set you just finished first." };
    if (session.timer) return { error: "Your rest timer is still running. Skip it before starting the next set." };
    const task = session.queue[0];
    if (!task) return { error: "No sets left in this workout." };
    const e = ex(s, task.exerciseId);
    if (!e) return { error: "This exercise is no longer available." };
    if (e.type !== "timed" || task.warmup) return { error: "This set is not timed by the clock. Use Set done." };
    const total = Math.max(1, Math.min(LIMITS.reps.max, Math.round(number(task.reps, e.min))));
    const timer = { deadline: Math.round(at) + total * 1e3, total, startedAt: Math.round(at), taskId: task.id, entryId: task.entryId, exerciseId: e.id };
    session.workTimer = timer;
    return { ok: true, timer: __spreadValues({}, timer), exercise: e, total };
  }
  function finishWork(s, options = {}) {
    const session = s.session, timer = session && session.workTimer;
    if (!timer) return null;
    const at = Number.isFinite(Number(options.at)) ? Number(options.at) : Date.now();
    let seconds;
    if (options.elapsed !== null && options.elapsed !== void 0 && options.elapsed !== "" && Number.isFinite(Number(options.elapsed))) {
      seconds = Math.round(Number(options.elapsed));
    } else {
      const started = timer.deadline - timer.total * 1e3;
      seconds = Math.round((Math.min(at, timer.deadline) - started) / 1e3);
    }
    seconds = Math.max(0, Math.min(timer.total, Math.min(LIMITS.reps.max, seconds)));
    session.workTimer = null;
    const rec = completeSet(s, { reps: seconds, early: seconds < timer.total });
    return rec ? { record: rec, seconds, early: rec.early } : null;
  }
  function cancelWork(s) {
    const session = s.session;
    if (!session || !session.workTimer) return false;
    session.workTimer = null;
    return true;
  }
  function undoSet(s) {
    const session = s.session;
    if (!session || !session.records.length) return false;
    const rec = session.records.pop();
    const en = session.entries.find((x) => x.id === rec.entryId);
    if (en && !en.skipped) session.queue.unshift(clone(rec.task));
    session.pendingLogId = null;
    session.timer = null;
    session.workTimer = null;
    return true;
  }
  function fullRecords(session, id) {
    const en = session.entries.find((e) => e.exerciseId === id);
    if (!en) return null;
    const recs = session.records.filter((r) => r.exerciseId === id && !r.warmup && r.confirmed);
    if (recs.length < en.sets) return null;
    return { entry: en, records: recs.slice(0, en.sets) };
  }
  function exerciseHistory(s, id) {
    return s.sessions.filter((x) => fullRecords(x, id)).sort((a, b) => a.startedAt - b.startedAt).map((x) => __spreadValues({ session: x }, fullRecords(x, id)));
  }
  function lastRecords(s, id) {
    return [...s.sessions].sort((a, b) => b.startedAt - a.startedAt).map((x) => x.records.filter((r) => r.exerciseId === id && !r.warmup && r.confirmed)).find((r) => r.length) || [];
  }
  function targetRepsFor(entry, records, e) {
    if (entry && entry.manualTarget === true) return Math.round(number(entry.targetReps, e.min));
    return null;
  }
  function belowTarget(record, manualReps, e) {
    var _a;
    if (record.failed) return true;
    return record.reps < ((_a = manualReps != null ? manualReps : record.min) != null ? _a : e.min);
  }
  function missed(e, records, manualReps = null) {
    return records.filter((r) => belowTarget(r, manualReps, e)).length >= Math.ceil(records.length / 2);
  }
  function benchmark(e, entry, records) {
    const manual = !!entry && entry.manualTarget === true;
    const reps = manual ? targetRepsFor(entry, records, e) : null;
    return {
      manual,
      base: number(entry && entry.targetWeight, 0),
      reps: manual ? reps : number(entry && entry.targetReps, e.min),
      // A manual target is the ceiling the user chose; the default tests against the range top.
      top: manual ? reps : e.max,
      // A manual target is a single point, not a range: the chosen reps are both the ceiling
      // the user must reach and the rep target a deload/hold must preserve. Automatic
      // proposals keep the exercise minimum, so their maths are unchanged.
      floor: manual ? reps : e.min
    };
  }
  function suggestion(s, e, session) {
    var _a;
    const current = fullRecords(session, e.id);
    if (!current) return null;
    const { entry, records } = current;
    const b = benchmark(e, entry, records);
    const base = b.base;
    const reps = b.reps;
    const top = b.top;
    const floor = b.floor;
    const prev = exerciseHistory(s, e.id).filter((x) => x.session.id !== session.id && x.session.startedAt < session.startedAt).pop();
    const obj = { sessionId: session.id, exerciseId: e.id, weight: base, reps, kind: "hold", accepted: false, reason: "Repeat this load and build clean reps." };
    if (missed(e, records, b.manual ? reps : null)) {
      const prevMissed = prev && missed(e, prev.records, targetRepsFor(prev.entry, prev.records, e));
      if (prevMissed) {
        const reduced = roundWeight(s, e, base * 0.9, "down");
        obj.kind = "deload";
        obj.weight = reduced;
        obj.reps = floor;
        obj.reason = "Below the " + (b.manual ? "target of " + reps + (e.type === "timed" ? " seconds" : " reps") : "minimum") + " on at least half your sets twice in a row. Consider a 10% deload.";
        if (reduced >= base) obj.reason += " Your equipment cannot load a lighter weight; use an easier variation.";
      } else obj.reason = (b.manual ? "Target of " + reps + (e.type === "timed" ? " seconds" : " reps") + " missed" : "Minimum missed") + ". Repeat this load; skipped and incomplete exercises never count as misses.";
      return obj;
    }
    const isTop = records.every((r) => r.reps >= top && !r.failed && r.weight >= base);
    if (e.type === "timed" && e.id !== "farmer-carries" && e.max > e.min) {
      if (records.every((r) => r.reps >= reps) && reps < e.max) {
        obj.kind = "time";
        obj.reps = Math.min(e.max, reps + 5);
        obj.reason = "All timed sets completed. Add 5 seconds next session.";
        return obj;
      }
      if (!isTop) {
        obj.reason = "Keep this duration until every set is complete.";
        return obj;
      }
      obj.kind = "variation";
      obj.reason = "Time ceiling reached. Add load or choose a harder variation.";
      return obj;
    }
    if (!isTop) {
      const minDone = Math.min(...records.map((r) => r.reps));
      obj.reps = Math.min(top, Math.max(floor, Math.min(reps + 1, minDone + 1)));
      obj.kind = obj.reps > reps ? "reps" : "hold";
      obj.reason = "Keep the load. Aim for " + obj.reps + (e.type === "timed" ? " seconds" : " reps") + " on every set.";
      return obj;
    }
    obj.reps = top;
    const prevTop = prev ? (_a = targetRepsFor(prev.entry, prev.records, e)) != null ? _a : e.max : null;
    const previousHeld = prev && prev.entry.targetWeight === base && prev.records.every((r) => r.reps >= prevTop && r.weight >= base) && prev.records.some((r) => r.rir === 0);
    if (records.some((r) => r.rir === 0) && !previousHeld) {
      obj.reason = "Top of range, but 0 reps in reserve. Hold this load for one more session.";
      return obj;
    }
    const double = !b.manual && e.type !== "timed" && records.every((r) => r.reps >= e.max + 2);
    const inc = e.increment * (double ? 2 : 1);
    let load = Math.min(...records.map((r) => r.weight));
    const bw = e.type === "bodyweight" ? bodyweight(s, session.startedAt) : 0;
    if (load === 0 && (!bw || bw === 0)) {
      obj.kind = "variation";
      obj.weight = roundWeight(s, e, e.increment, "up");
      obj.reps = floor;
      obj.reason = "All sets at the top. Consider added load or a harder variation. Log body weight to enforce the 5% total-load cap.";
      return obj;
    }
    const cap = load + (load + (bw || 0)) * s.settings.safeJump / 100;
    const desired = load + inc;
    const next = loadable(s, e).filter((w) => w > load + 1e-3 && w <= cap + 1e-3 && w <= desired + 1e-3).pop();
    if (next === void 0) {
      obj.weight = load;
      obj.reason = "Top of range reached, but the next loadable step exceeds your " + s.settings.safeJump + "% safe-jump cap. Edit the target to override.";
      return obj;
    }
    obj.kind = "raise";
    obj.weight = next;
    obj.reps = floor;
    obj.reason = (double ? "Every set beat the ceiling by 2+ reps. Double increment, capped at " + s.settings.safeJump + "%." : b.manual ? "Every set reached your " + reps + (e.type === "timed" ? "-second" : " -rep") + " target. Raise to the next safe, loadable weight." : "Every set reached the top of the range. Raise to the next safe, loadable weight.") + (e.type === "bodyweight" ? " Added weight; total load includes your body weight." : "");
    return obj;
  }
  function finishSession(s) {
    const session = s.session;
    if (!session) return null;
    session.records.forEach((r) => {
      r.confirmed = true;
      r.failed = r.failed || !r.warmup && r.reps < (r.min || ex(s, r.exerciseId).min);
    });
    session.endedAt = Date.now();
    session.durationSeconds = Math.max(0, Math.round((session.endedAt - session.startedAt) / 1e3));
    session.timer = null;
    session.workTimer = null;
    session.pendingLogId = null;
    session.queue = [];
    session.records.forEach((r) => {
      delete r.task;
    });
    session.exerciseSnapshot = Object.fromEntries(session.entries.map((en) => [en.exerciseId, session.exerciseSnapshot[en.exerciseId]]));
    s.sessions.push(clone(session));
    recordSuggestions(s, session, Date.now());
    s.session = null;
    return session;
  }
  function accept(s, id, weight = null, reps = null) {
    const sug = findSuggestion(s, id);
    if (!sug || !outstanding(sug)) return false;
    s.targets[id] = { weight: weight === null ? sug.weight : weight, reps: reps === null ? sug.reps : reps, manual: false };
    sug.decision = "accepted";
    sug.accepted = true;
    sug.decidedAt = Date.now();
    sug.targetSnapshot = { weight: s.targets[id].weight, reps: s.targets[id].reps };
    delete sug.deferredAt;
    return true;
  }
  function defer(s, id) {
    const sug = findSuggestion(s, id);
    if (!sug || !outstanding(sug)) return false;
    sug.decision = "deferred";
    sug.accepted = false;
    sug.deferredAt = Date.now();
    sug.decidedAt = null;
    return true;
  }
  function reject(s, id) {
    const sug = findSuggestion(s, id);
    if (!sug || !outstanding(sug)) return false;
    const t = target(s, ex(s, id));
    const at = Date.now();
    sug.decision = "rejected";
    sug.accepted = false;
    sug.rejectedAt = at;
    sug.decidedAt = at;
    sug.targetSnapshot = { weight: t.weight, reps: t.reps };
    delete sug.deferredAt;
    return true;
  }
  function substitute(s, entryId) {
    const sess = s.session, en = sess == null ? void 0 : sess.entries.find((x) => x.id === entryId);
    if (!en) return { error: "No exercise to replace." };
    const original = ex(s, en.sourceId);
    const candidates = original.substitutes || [];
    const used = new Set(sess.entries.map((x) => x.exerciseId));
    const next = candidates.find((id) => {
      var _a;
      return !used.has(id) && ((_a = ex(s, id)) == null ? void 0 : _a.active);
    });
    if (!next) return { error: "No unused substitutes left. Edit the substitute list or skip today." };
    en.skipped = true;
    const e = ex(s, next), t = target(s, e);
    const replacement = {
      id: uid(),
      exerciseId: e.id,
      sourceId: en.sourceId,
      pairGroup: en.pairGroup,
      sets: e.sets,
      targetWeight: t.weight,
      targetReps: t.reps,
      manualTarget: t.manual === true,
      skipped: false
    };
    sess.entries.push(replacement);
    sess.exerciseSnapshot[e.id] = clone(e);
    sess.queue = planEntries(s, sess.entries, sess.records).queue;
    return { exercise: e, entry: replacement, needsWeight: !t.configured };
  }
  function skip(s, entryId) {
    const en = s.session.entries.find((x) => x.id === entryId);
    if (!en) return;
    en.skipped = true;
    s.session.queue = planEntries(s, s.session.entries, s.session.records).queue;
  }
  function actualLoad(r, e) {
    return r.weight + (e.type === "bodyweight" && r.bodyweight ? r.bodyweight : 0);
  }
  function epley(weight, reps) {
    return weight > 0 && reps > 0 ? weight * (1 + reps / 30) : 0;
  }
  function stats(s, id) {
    const e = ex(s, id);
    const hist = s.sessions.map((session) => ({ session, records: session.records.filter((r) => r.exerciseId === id && !r.warmup && r.confirmed) })).filter((x) => x.records.length).sort((a, b) => a.session.startedAt - b.session.startedAt);
    const points = hist.map(({ session, records }) => {
      var _a;
      const original = ((_a = session.exerciseSnapshot) == null ? void 0 : _a[id]) || e;
      return {
        date: session.endedAt || session.startedAt,
        weight: Math.max(...records.map((r) => r.weight)),
        reps: Math.max(...records.map((r) => r.reps)),
        e1rm: original.type === "timed" ? 0 : Math.max(...records.map((r) => epley(actualLoad(r, original), r.reps))),
        volume: records.reduce((a, r) => a + actualLoad(r, original) * r.reps, 0),
        seconds: original.type === "timed" ? Math.max(...records.map((r) => r.reps)) : 0
      };
    });
    return {
      points,
      prWeight: Math.max(0, ...points.map((p) => p.weight)),
      prReps: Math.max(0, ...points.map((p) => p.reps)),
      pr1rm: Math.max(0, ...points.map((p) => p.e1rm)),
      prVolume: Math.max(0, ...points.map((p) => p.volume))
    };
  }
  function stalled(s) {
    return s.exercises.filter((e) => {
      const h = exerciseHistory(s, e.id).slice(-s.settings.stallSessions);
      if (h.length < s.settings.stallSessions) return false;
      const score = ({ records }) => Math.max(...records.map((r) => e.type === "timed" ? r.reps * Math.max(1, r.weight) : actualLoad(r, e) > 0 ? epley(actualLoad(r, e), r.reps) : r.reps));
      const first = score(h[0]);
      return h.slice(1).every((x) => score(x) <= first + 1e-3);
    });
  }
  function weeklyVolume(s, now = Date.now()) {
    const out = {};
    for (const e of s.exercises) out[e.muscle] = 0;
    for (const sess of s.sessions.filter((x) => (x.endedAt || x.startedAt) >= now - 7 * 864e5)) {
      for (const r of sess.records.filter((r2) => !r2.warmup && r2.confirmed)) {
        const e = ex(s, r.exerciseId);
        if (e) out[e.muscle] = (out[e.muscle] || 0) + 1;
      }
    }
    return out;
  }
  function localDate(time = Date.now()) {
    const d = new Date(time);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function streak(s) {
    const days = new Set(s.sessions.filter((x) => x.records.some((r) => !r.warmup && r.confirmed)).map((x) => localDate(x.endedAt || x.startedAt)));
    let d = /* @__PURE__ */ new Date();
    d.setHours(12, 0, 0, 0);
    if (!days.has(localDate(d))) d.setDate(d.getDate() - 1);
    let count = 0;
    while (days.has(localDate(d))) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }
  const SCHEMA_MIN_VERSION = 1, SCHEMA_CURRENT_VERSION = 2;
  const DEFAULT_SETTINGS = () => ({
    rest: 90,
    transition: 10,
    warmupRest: 45,
    keepAwake: true,
    sound: true,
    vibrate: true,
    warmups: true,
    triples: false,
    effort: true,
    safeJump: 5,
    stallSessions: 3,
    barWeight: 20,
    plates: [{ weight: 1.25, pairs: 2 }, { weight: 2.5, pairs: 2 }, { weight: 5, pairs: 2 }, { weight: 10, pairs: 2 }, { weight: 15, pairs: 2 }, { weight: 20, pairs: 2 }],
    dumbbells: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40],
    cables: Array.from({ length: 40 }, (_, i) => 5 + i * 2.5),
    machines: Array.from({ length: 30 }, (_, i) => 5 + i * 5),
    addedLoads: [0, 1.25, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 25, 30, 35, 40, 45, 50],
    reminders: { days: [], time: "18:00" },
    selectedBlocks: ["chest", "back"],
    budget: null
  });
  function fillOptionalDefaults(s) {
    if (!s || typeof s !== "object" || Array.isArray(s)) return s;
    if (s.pairOverrides === void 0) s.pairOverrides = {};
    if (s.suggestions === void 0) s.suggestions = {};
    if (s.sessions === void 0) s.sessions = [];
    if (s.session === void 0) s.session = null;
    if (s.bodyweights === void 0) s.bodyweights = [];
    if (Array.isArray(s.exercises)) {
      for (const e of s.exercises) {
        if (!e || typeof e !== "object" || Array.isArray(e)) continue;
        if (e.note === void 0) e.note = "";
        if (e.rest === void 0) e.rest = null;
        if (e.substitutes === void 0) e.substitutes = [];
        if (e.compound === void 0) e.compound = false;
        if (e.warmup === void 0) e.warmup = false;
        if (e.primary === void 0) e.primary = true;
        if (e.active === void 0) e.active = true;
        if (e.priority === void 0) e.priority = e.compound ? 1 : 2;
        if (e.suggested === void 0) e.suggested = e.equipment === "bodyweight" ? 0 : 10;
      }
      if (s.targets && typeof s.targets === "object" && !Array.isArray(s.targets)) {
        for (const e of s.exercises) {
          if (!e || typeof e.id !== "string" || ["__proto__", "constructor", "prototype"].includes(e.id)) continue;
          if (!Object.prototype.hasOwnProperty.call(s.targets, e.id)) {
            s.targets[e.id] = { weight: e.equipment === "bodyweight" ? 0 : null, reps: Number.isInteger(e.min) && e.min >= 1 ? e.min : 8 };
          } else if (s.targets[e.id] && typeof s.targets[e.id] === "object" && !Array.isArray(s.targets[e.id]) && s.targets[e.id].weight === void 0) {
            s.targets[e.id].weight = e.equipment === "bodyweight" && s.targets[e.id].manual !== true ? 0 : null;
          }
        }
      }
    }
    if (s.settings && typeof s.settings === "object" && !Array.isArray(s.settings)) {
      const defs = DEFAULT_SETTINGS();
      for (const [k, v] of Object.entries(defs)) {
        if (s.settings[k] === void 0) s.settings[k] = v;
      }
      if (s.settings.reminders && typeof s.settings.reminders === "object" && !Array.isArray(s.settings.reminders)) {
        if (s.settings.reminders.days === void 0) s.settings.reminders.days = [];
        if (s.settings.reminders.time === void 0) s.settings.reminders.time = "18:00";
      }
    }
    if (Array.isArray(s.sessions)) {
      for (const sess of s.sessions) {
        if (!sess || typeof sess !== "object" || Array.isArray(sess)) continue;
        if (sess.queue === void 0) sess.queue = [];
        if (sess.pendingLogId === void 0) sess.pendingLogId = null;
        if (sess.timer === void 0) sess.timer = null;
        if (sess.note === void 0) sess.note = "";
        if (sess.blocks === void 0) sess.blocks = [];
        if (Array.isArray(sess.entries)) for (const en of sess.entries) {
          if (en && typeof en === "object" && en.skipped === void 0) en.skipped = false;
        }
        if (Array.isArray(sess.records)) for (const r of sess.records) {
          if (!r || typeof r !== "object") continue;
          if (r.confirmed === void 0) r.confirmed = true;
          if (r.warmup === void 0) r.warmup = false;
          if (r.rir === void 0) r.rir = null;
          if (r.note === void 0) r.note = "";
          if (r.failed === void 0) r.failed = false;
        }
      }
    }
    if (s.session && typeof s.session === "object" && !Array.isArray(s.session)) {
      const sess = s.session;
      if (sess.pendingLogId === void 0) sess.pendingLogId = null;
      if (sess.timer === void 0) sess.timer = null;
      if (sess.note === void 0) sess.note = "";
      if (Array.isArray(sess.entries)) for (const en of sess.entries) {
        if (en && typeof en === "object" && en.skipped === void 0) en.skipped = false;
      }
      if (Array.isArray(sess.records)) for (const r of sess.records) {
        if (!r || typeof r !== "object") continue;
        if (r.confirmed === void 0) r.confirmed = false;
        if (r.warmup === void 0) r.warmup = false;
        if (r.rir === void 0) r.rir = null;
        if (r.note === void 0) r.note = "";
        if (r.failed === void 0) r.failed = false;
      }
    }
    return s;
  }
  function migrateV1ToV2(s) {
    var _a;
    const stored = s.suggestions;
    if (stored && typeof stored === "object" && !Array.isArray(stored)) {
      for (const [id, q] of Object.entries(stored)) {
        if (!q || typeof q !== "object" || Array.isArray(q)) continue;
        const normalized = normalizeSuggestion(q);
        if (q.decision && DECISIONS.includes(q.decision)) normalized.decision = q.decision;
        else normalized.decision = q.accepted === true ? "accepted" : "pending";
        normalized.accepted = normalized.decision === "accepted";
        if (typeof normalized.sourceSessionId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(normalized.sourceSessionId)) {
          normalized.sourceSessionId = typeof q.sessionId === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(q.sessionId) ? q.sessionId : null;
        }
        if (!normalized.acceptedAt) normalized.acceptedAt = normalized.decision === "accepted" ? (_a = normalized.decidedAt) != null ? _a : null : null;
        stored[id] = normalized;
      }
    }
    s.version = 2;
    return s;
  }
  const MIGRATIONS = { 1: migrateV1ToV2 };
  function migrate(s, now = Date.now()) {
    if (!s || typeof s !== "object" || Array.isArray(s)) throw new Error("Invalid backup: workspace must be a JSON object");
    if (!Number.isInteger(s.version) || s.version < SCHEMA_MIN_VERSION || s.version > SCHEMA_CURRENT_VERSION) {
      const err = new Error("Invalid backup: unsupported version");
      err.code = "UNSUPPORTED_VERSION";
      throw err;
    }
    const working = clone(s);
    fillOptionalDefaults(working);
    while (working.version < SCHEMA_CURRENT_VERSION) {
      const step = MIGRATIONS[working.version];
      if (!step) throw new Error("Invalid backup: missing migration step from version " + working.version);
      const prevVersion = working.version;
      step(working, now);
      if (working.version <= prevVersion) throw new Error("Invalid backup: migration did not advance from version " + prevVersion);
    }
    validate(working);
    for (const k of Object.keys(s)) {
      if (!Object.prototype.hasOwnProperty.call(working, k)) delete s[k];
    }
    Object.assign(s, working);
    return s;
  }
  function validate(s) {
    const fail = (msg) => {
      throw new Error("Invalid backup: " + msg);
    };
    if (!s || typeof s !== "object" || Array.isArray(s) || s.version !== 1 && s.version !== 2) fail("unsupported version");
    if (!Array.isArray(s.exercises) || s.exercises.length < 1 || s.exercises.length > 1e3) fail("exercise list");
    const ids = /* @__PURE__ */ new Set();
    const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
    for (const e of s.exercises) {
      if (!e || typeof e !== "object" || typeof e.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(e.id) || ["__proto__", "constructor", "prototype"].includes(e.id) || ids.has(e.id)) fail("exercise IDs");
      ids.add(e.id);
      if (typeof e.name !== "string" || !e.name.trim() || e.name.length > 200 || typeof e.muscle !== "string" || !e.muscle.trim() || e.muscle.length > 80 || e.note !== void 0 && (typeof e.note !== "string" || e.note.length > 2e3) || !["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(e.block) || !Number.isFinite(e.order) || !["weighted", "bodyweight", "timed"].includes(e.type) || !Object.keys(GROUPS).includes(e.group) || !["barbell", "dumbbell", "cable", "machine", "bodyweight"].includes(e.equipment)) fail("exercise fields");
      if (!Number.isInteger(e.sets) || !Number.isInteger(e.min) || !Number.isInteger(e.max) || !finite(e.sets, 1, 20) || !finite(e.min, 1, 3600) || !finite(e.max, e.min, 3600) || !finite(e.increment, 0.01, 100) || e.priority !== void 0 && !finite(e.priority, 1, 3)) fail("ranges");
      if (e.rest !== null && e.rest !== void 0 && !finite(e.rest, 0, 1800)) fail("rest");
      if (e.equipmentTag !== void 0 && (typeof e.equipmentTag !== "string" || e.equipmentTag.length > 120)) fail("equipment tag");
      if (e.substitutes !== void 0 && (!Array.isArray(e.substitutes) || e.substitutes.some((x) => typeof x !== "string"))) fail("substitutes");
    }
    for (const e of s.exercises) if ((e.substitutes || []).some((id) => !ids.has(id) || id === e.id)) fail("unknown substitute");
    if (!s.settings || typeof s.settings !== "object" || Array.isArray(s.settings) || !s.targets || typeof s.targets !== "object" || Array.isArray(s.targets) || s.pairOverrides !== void 0 && (!s.pairOverrides || typeof s.pairOverrides !== "object" || Array.isArray(s.pairOverrides)) || s.suggestions !== void 0 && (!s.suggestions || typeof s.suggestions !== "object" || Array.isArray(s.suggestions)) || s.sessions !== void 0 && (!Array.isArray(s.sessions) || s.sessions.length > 1e4) || s.bodyweights !== void 0 && !Array.isArray(s.bodyweights)) fail("missing data");
    for (const id of ids) {
      const t = s.targets[id];
      if (!t || typeof t !== "object" || Array.isArray(t) || t.weight !== null && !finite(t.weight, 0, 1e3) || !Number.isInteger(t.reps) || !finite(t.reps, 1, 3600)) fail("targets");
      if (t.manual !== void 0 && typeof t.manual !== "boolean") fail("targets");
      if (t.overriddenAt !== void 0 && t.overriddenAt !== null && !finite(t.overriddenAt, 0, 1e14)) fail("targets");
    }
    for (const [k, v] of Object.entries(s.pairOverrides || {})) {
      const pair = k.split("|");
      if (pair.length !== 2 || pair.some((id) => !ids.has(id)) || typeof v !== "boolean") fail("pairing override");
    }
    for (const [id, q] of Object.entries(s.suggestions || {})) {
      if (!ids.has(id) || !q || typeof q !== "object" || q.exerciseId !== id || !["hold", "raise", "reps", "time", "deload", "variation"].includes(q.kind) || !finite(q.weight, 0, 1e3) || !finite(q.reps, 1, 3600) || typeof q.reason !== "string" || typeof q.accepted !== "boolean") fail("progression suggestion");
      if (s.version === 2) {
        if (!DECISIONS.includes(q.decision)) fail("progression decision");
        if (q.accepted !== (q.decision === "accepted")) fail("progression decision flag");
        if (q.sourceSessionId !== null && q.sourceSessionId !== void 0 && (typeof q.sourceSessionId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(q.sourceSessionId))) fail("progression source");
        if (q.signature !== void 0 && typeof q.signature !== "string") fail("progression signature");
        for (const f of ["createdAt", "decidedAt", "deferredAt", "rejectedAt", "manualOverrideAt"]) if (q[f] !== null && q[f] !== void 0 && !finite(q[f], 0, 1e14)) fail("progression timestamps");
      }
    }
    const cfg = s.settings;
    for (const f of ["keepAwake", "sound", "vibrate", "warmups", "triples", "effort"]) if (cfg[f] !== void 0 && typeof cfg[f] !== "boolean") fail("training preferences");
    for (const field of ["dumbbells", "cables", "machines", "addedLoads"]) if (!Array.isArray(cfg[field]) || !cfg[field].length || cfg[field].length > 1e3 || cfg[field].some((x) => !finite(x, 0, 1e3))) fail("equipment weights");
    if (!Array.isArray(cfg.plates) || cfg.plates.length > 20 || cfg.plates.some((p) => !p || !finite(p.weight, 0.1, 100) || !Number.isInteger(p.pairs) || p.pairs < 0 || p.pairs > 12) || !finite(cfg.barWeight, 0, 100)) fail("plates");
    for (const f of ["rest", "transition", "warmupRest"]) if (cfg[f] !== void 0 && !finite(cfg[f], 0, 1800)) fail("timer settings");
    if (cfg.safeJump !== void 0 && !finite(cfg.safeJump, 0, 100) || cfg.stallSessions !== void 0 && !finite(cfg.stallSessions, 2, 20) || cfg.selectedBlocks !== void 0 && (!Array.isArray(cfg.selectedBlocks) || cfg.selectedBlocks.some((id) => !["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(id))) || cfg.budget !== null && cfg.budget !== void 0 && !finite(cfg.budget, 5, 240) || cfg.reminders !== void 0 && (!cfg.reminders || !Array.isArray(cfg.reminders.days) || cfg.reminders.days.some((d) => !Number.isInteger(d) || d < 0 || d > 6) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(cfg.reminders.time))) fail("settings");
    for (const b of s.bodyweights || []) if (!b || !finite(b.weight, 1, 500) || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !Number.isFinite((/* @__PURE__ */ new Date(b.date + "T12:00:00")).getTime())) fail("bodyweight log");
    for (const sess of [...s.sessions || [], ...s.session ? [s.session] : []]) {
      const isActive = sess === s.session;
      const queue = sess && sess.queue === void 0 && !isActive ? [] : sess && sess.queue;
      if (!sess || typeof sess !== "object" || typeof sess.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(sess.id) || !Array.isArray(sess.blocks) || sess.blocks.some((id) => !["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(id)) || !finite(sess.startedAt, 0, 1e14) || !Array.isArray(sess.entries) || !Array.isArray(sess.records) || !Array.isArray(queue)) fail("session");
      for (const en of sess.entries) {
        if (!en || !ids.has(en.exerciseId) || !ids.has(en.sourceId) || !Number.isInteger(en.sets) || !finite(en.sets, 1, 20) || typeof en.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(en.id) || typeof en.skipped !== "boolean" || !finite(en.targetWeight, 0, 1e3) || !finite(en.targetReps, 1, 3600)) fail("session exercise");
        if (en.manualTarget !== void 0 && typeof en.manualTarget !== "boolean") fail("session exercise");
      }
      for (const r of [...sess.records, ...queue]) if (!r || !ids.has(r.exerciseId) || !finite(r.weight, 0, 1e3) || !finite(r.reps, 0, 3600) || typeof r.entryId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(r.entryId) || !sess.entries.some((en) => en.id === r.entryId)) fail("set data");
      for (const r of sess.records) if (typeof r.confirmed !== "boolean" || typeof r.warmup !== "boolean" || r.rir !== null && r.rir !== void 0 && (!Number.isInteger(r.rir) || r.rir < 0 || r.rir > 3) || r.note !== void 0 && typeof r.note !== "string") fail("logged set");
      if (isActive && sess.records.some((r) => !r.task || typeof r.task.exerciseId !== "string")) fail("active set undo data");
      if (sess.pendingLogId !== null && sess.pendingLogId !== void 0 && !sess.records.some((r) => r.id === sess.pendingLogId)) fail("pending log");
      if (sess.timer && (!finite(sess.timer.deadline, 0, 1e14) || !finite(sess.timer.total, 0, 86400))) fail("active timer");
      if (sess.workTimer) {
        const w = sess.workTimer;
        if (typeof w.taskId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(w.taskId) || typeof w.entryId !== "string" || !finite(w.deadline, 0, 1e14) || !finite(w.total, 1, 3600) || !finite(w.startedAt, 0, 1e14)) fail("active work timer");
        if (sess.timer) fail("overlapping rest and work timers");
      }
      for (const r of sess.records) if (r.early !== void 0 && typeof r.early !== "boolean") fail("logged set");
    }
    return true;
  }
  function validTargetRecord(t) {
    const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
    if (!t || typeof t !== "object" || Array.isArray(t)) return false;
    if (t.weight !== null && t.weight !== void 0 && !finite(t.weight, 0, 1e3)) return false;
    if (!Number.isInteger(t.reps) || !finite(t.reps, 1, 3600)) return false;
    if (t.manual !== void 0 && typeof t.manual !== "boolean") return false;
    if (t.overriddenAt !== void 0 && t.overriddenAt !== null && !finite(t.overriddenAt, 0, 1e14)) return false;
    return true;
  }
  function validExerciseRecord(e) {
    const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
    if (!e || typeof e !== "object" || Array.isArray(e)) return false;
    if (typeof e.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(e.id) || ["__proto__", "constructor", "prototype"].includes(e.id)) return false;
    if (typeof e.name !== "string" || !e.name.trim() || e.name.length > 200 || typeof e.muscle !== "string" || !e.muscle.trim() || e.muscle.length > 80) return false;
    if (e.note !== void 0 && (typeof e.note !== "string" || e.note.length > 2e3)) return false;
    if (!["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(e.block) || !Number.isFinite(e.order) || !["weighted", "bodyweight", "timed"].includes(e.type) || !Object.keys(GROUPS).includes(e.group) || !["barbell", "dumbbell", "cable", "machine", "bodyweight"].includes(e.equipment)) return false;
    if (!Number.isInteger(e.sets) || !Number.isInteger(e.min) || !Number.isInteger(e.max) || !finite(e.sets, 1, 20) || !finite(e.min, 1, 3600) || !finite(e.max, e.min, 3600) || !finite(e.increment, 0.01, 100) || e.priority !== void 0 && !finite(e.priority, 1, 3)) return false;
    if (e.rest !== null && e.rest !== void 0 && !finite(e.rest, 0, 1800)) return false;
    if (e.equipmentTag !== void 0 && (typeof e.equipmentTag !== "string" || e.equipmentTag.length > 120)) return false;
    return true;
  }
  function validSessionRecord(sess, ids, isActive = false) {
    const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
    if (!sess || typeof sess !== "object" || Array.isArray(sess)) return false;
    if (typeof sess.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(sess.id)) return false;
    const blocks = sess.blocks === void 0 ? [] : sess.blocks;
    const queue = sess.queue === void 0 && !isActive ? [] : sess.queue;
    if (!Array.isArray(blocks) || blocks.some((id) => !["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(id))) return false;
    if (!finite(sess.startedAt, 0, 1e14) || !Array.isArray(sess.entries) || !Array.isArray(sess.records) || !Array.isArray(queue)) return false;
    for (const en of sess.entries) {
      if (!en || typeof en !== "object" || !ids.has(en.exerciseId) || !ids.has(en.sourceId) || !Number.isInteger(en.sets) || !finite(en.sets, 1, 20) || typeof en.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(en.id) || en.skipped !== void 0 && typeof en.skipped !== "boolean" || !finite(en.targetWeight, 0, 1e3) || !finite(en.targetReps, 1, 3600)) return false;
      if (en.manualTarget !== void 0 && typeof en.manualTarget !== "boolean") return false;
    }
    for (const r of [...sess.records, ...queue]) {
      if (!r || typeof r !== "object" || !ids.has(r.exerciseId) || !finite(r.weight, 0, 1e3) || !finite(r.reps, 0, 3600) || typeof r.entryId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(r.entryId) || !sess.entries.some((en) => en.id === r.entryId)) return false;
    }
    for (const r of sess.records) {
      if (r.confirmed !== void 0 && typeof r.confirmed !== "boolean" || r.warmup !== void 0 && typeof r.warmup !== "boolean" || r.rir !== null && r.rir !== void 0 && (!Number.isInteger(r.rir) || r.rir < 0 || r.rir > 3) || r.note !== void 0 && typeof r.note !== "string" || r.early !== void 0 && typeof r.early !== "boolean") return false;
    }
    if (isActive && sess.records.some((r) => !r.task || typeof r.task.exerciseId !== "string")) return false;
    if (sess.pendingLogId !== null && sess.pendingLogId !== void 0 && !sess.records.some((r) => r.id === sess.pendingLogId)) return false;
    if (sess.timer && (!finite(sess.timer.deadline, 0, 1e14) || !finite(sess.timer.total, 0, 86400))) return false;
    if (sess.workTimer) {
      const w = sess.workTimer;
      if (typeof w.taskId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(w.taskId) || typeof w.entryId !== "string" || !finite(w.deadline, 0, 1e14) || !finite(w.total, 1, 3600) || !finite(w.startedAt, 0, 1e14)) return false;
      if (sess.timer) return false;
    }
    return true;
  }
  function inspectWorkspace(raw) {
    if (typeof raw !== "string") {
      return { ok: false, category: "corrupt-json", error: "Workspace data is not a JSON string.", issues: [], canSalvage: false };
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      return { ok: false, category: "corrupt-json", error: "Corrupt JSON: " + e.message, issues: [], canSalvage: false };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, category: "invalid-document", error: "Invalid backup: workspace must be a JSON object", issues: [], canSalvage: false };
    }
    if (parsed.storageError === true) {
      return { ok: false, category: "storage-read-error", error: "SQLite storage read error" + (parsed.nativeError ? ": " + parsed.nativeError : "."), issues: [], canSalvage: false };
    }
    if (!Number.isInteger(parsed.version) || parsed.version < SCHEMA_MIN_VERSION || parsed.version > SCHEMA_CURRENT_VERSION) {
      const newer = Number.isInteger(parsed.version) && parsed.version > SCHEMA_CURRENT_VERSION;
      return {
        ok: false,
        category: "unsupported-version",
        version: parsed.version,
        newerVersion: newer,
        error: newer ? "Invalid backup: unsupported version (saved by newer Forge schema v" + parsed.version + "; this build supports v" + SCHEMA_MIN_VERSION + "–v" + SCHEMA_CURRENT_VERSION + ")" : "Invalid backup: unsupported version",
        issues: [],
        canSalvage: false
      };
    }
    try {
      const candidate = clone(parsed);
      const fromVersion = candidate.version;
      migrate(candidate);
      return {
        ok: true,
        category: fromVersion < SCHEMA_CURRENT_VERSION ? "migrated" : "valid",
        migratedFrom: fromVersion < SCHEMA_CURRENT_VERSION ? fromVersion : null,
        state: candidate,
        error: null,
        issues: [],
        canSalvage: false
      };
    } catch (err) {
      if (!Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
        return { ok: false, category: "invalid-document", error: err.message, issues: [], canSalvage: false };
      }
      const report = buildSalvagePlan(parsed);
      return {
        ok: false,
        category: "invalid-records",
        error: err.message,
        issues: report.issues,
        salvageSummary: report.summary,
        canSalvage: report.recoverable
      };
    }
  }
  function loadWorkspace(raw) {
    return inspectWorkspace(raw);
  }
  function buildSalvagePlan(parsed) {
    const issues = [];
    const exercises = [];
    const ids = /* @__PURE__ */ new Set();
    if (Array.isArray(parsed.exercises)) {
      for (let i = 0; i < parsed.exercises.length; i++) {
        const e = parsed.exercises[i];
        if (validExerciseRecord(e) && !ids.has(e.id)) {
          const copy = clone(e);
          exercises.push(copy);
          ids.add(copy.id);
        } else {
          issues.push({ section: "exercises", id: e && typeof e.id === "string" ? e.id : "index-" + i, reason: "Invalid exercise definition" });
        }
      }
    }
    if (!exercises.length) {
      return { recoverable: false, issues, summary: null, state: null };
    }
    for (const e of exercises) {
      if (!Array.isArray(e.substitutes)) {
        if (e.substitutes !== void 0) issues.push({ section: "substitutes", id: e.id, reason: "Malformed substitutes list" });
        e.substitutes = [];
      } else {
        const validSubs = e.substitutes.filter((subId) => typeof subId === "string" && ids.has(subId) && subId !== e.id);
        if (validSubs.length !== e.substitutes.length) {
          issues.push({ section: "substitutes", id: e.id, reason: "Removed unknown substitute reference" });
        }
        e.substitutes = validSubs;
      }
    }
    const targets = {};
    let validManualTargets = 0, validConfiguredTargets = 0;
    const rawTargets = parsed.targets && typeof parsed.targets === "object" && !Array.isArray(parsed.targets) ? parsed.targets : {};
    if (parsed.targets !== void 0 && (!parsed.targets || typeof parsed.targets !== "object" || Array.isArray(parsed.targets))) {
      issues.push({ section: "targets", id: "root", reason: "Malformed targets container" });
    }
    for (const e of exercises) {
      if (Object.prototype.hasOwnProperty.call(rawTargets, e.id)) {
        const t = rawTargets[e.id];
        if (validTargetRecord(t)) {
          const tc = clone(t);
          if (tc.weight === void 0) tc.weight = e.equipment === "bodyweight" && tc.manual !== true ? 0 : null;
          targets[e.id] = tc;
          if (tc.manual === true) validManualTargets++;
          else if (tc.weight !== null && (e.equipment !== "bodyweight" || tc.weight !== 0 || tc.reps !== e.min)) validConfiguredTargets++;
        } else {
          issues.push({ section: "targets", id: e.id, reason: "Invalid target record" });
          targets[e.id] = { weight: e.equipment === "bodyweight" ? 0 : null, reps: e.min };
        }
      } else {
        targets[e.id] = { weight: e.equipment === "bodyweight" ? 0 : null, reps: e.min };
      }
    }
    const defs = DEFAULT_SETTINGS();
    const rawCfg = parsed.settings && typeof parsed.settings === "object" && !Array.isArray(parsed.settings) ? clone(parsed.settings) : {};
    const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
    for (const f of ["keepAwake", "sound", "vibrate", "warmups", "triples", "effort"]) {
      if (typeof rawCfg[f] !== "boolean") {
        if (rawCfg[f] !== void 0) issues.push({ section: "settings", id: f, reason: "Invalid boolean preference" });
        rawCfg[f] = defs[f];
      }
    }
    for (const field of ["dumbbells", "cables", "machines", "addedLoads"]) {
      if (!Array.isArray(rawCfg[field]) || !rawCfg[field].length || rawCfg[field].length > 1e3 || rawCfg[field].some((x) => !finite(x, 0, 1e3))) {
        if (rawCfg[field] !== void 0) issues.push({ section: "settings", id: field, reason: "Invalid equipment load list" });
        rawCfg[field] = defs[field];
      }
    }
    if (!Array.isArray(rawCfg.plates) || rawCfg.plates.length > 20 || rawCfg.plates.some((p) => !p || !finite(p.weight, 0.1, 100) || !Number.isInteger(p.pairs) || p.pairs < 0 || p.pairs > 12)) {
      if (rawCfg.plates !== void 0) issues.push({ section: "settings", id: "plates", reason: "Invalid plate configuration" });
      rawCfg.plates = defs.plates;
    }
    if (!finite(rawCfg.barWeight, 0, 100)) {
      if (rawCfg.barWeight !== void 0) issues.push({ section: "settings", id: "barWeight", reason: "Invalid bar weight" });
      rawCfg.barWeight = defs.barWeight;
    }
    for (const f of ["rest", "transition", "warmupRest"]) {
      if (!finite(rawCfg[f], 0, 1800)) {
        if (rawCfg[f] !== void 0) issues.push({ section: "settings", id: f, reason: "Invalid timer setting" });
        rawCfg[f] = defs[f];
      }
    }
    if (!finite(rawCfg.safeJump, 0, 100)) {
      if (rawCfg.safeJump !== void 0) issues.push({ section: "settings", id: "safeJump", reason: "Invalid safeJump" });
      rawCfg.safeJump = defs.safeJump;
    }
    if (!finite(rawCfg.stallSessions, 2, 20)) {
      if (rawCfg.stallSessions !== void 0) issues.push({ section: "settings", id: "stallSessions", reason: "Invalid stallSessions" });
      rawCfg.stallSessions = defs.stallSessions;
    }
    if (!Array.isArray(rawCfg.selectedBlocks) || rawCfg.selectedBlocks.some((id) => !["chest", "back", "legs", "abs", "shoulders", "forearms"].includes(id))) {
      if (rawCfg.selectedBlocks !== void 0) issues.push({ section: "settings", id: "selectedBlocks", reason: "Invalid selectedBlocks" });
      rawCfg.selectedBlocks = defs.selectedBlocks;
    }
    if (rawCfg.budget !== null && rawCfg.budget !== void 0 && !finite(rawCfg.budget, 5, 240)) {
      issues.push({ section: "settings", id: "budget", reason: "Invalid budget" });
      rawCfg.budget = null;
    } else if (rawCfg.budget === void 0) {
      rawCfg.budget = null;
    }
    if (!rawCfg.reminders || !Array.isArray(rawCfg.reminders.days) || rawCfg.reminders.days.some((d) => !Number.isInteger(d) || d < 0 || d > 6) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(rawCfg.reminders.time)) {
      if (rawCfg.reminders !== void 0) issues.push({ section: "settings", id: "reminders", reason: "Invalid reminders" });
      rawCfg.reminders = defs.reminders;
    }
    const pairOverrides = {};
    if (parsed.pairOverrides && typeof parsed.pairOverrides === "object" && !Array.isArray(parsed.pairOverrides)) {
      for (const [k, v] of Object.entries(parsed.pairOverrides)) {
        const pair = k.split("|");
        if (pair.length === 2 && pair.every((id) => ids.has(id)) && typeof v === "boolean") pairOverrides[k] = v;
        else issues.push({ section: "pairOverrides", id: k, reason: "Invalid pairing override" });
      }
    }
    const bodyweights = [];
    if (Array.isArray(parsed.bodyweights)) {
      for (let i = 0; i < parsed.bodyweights.length; i++) {
        const b = parsed.bodyweights[i];
        if (b && finite(b.weight, 1, 500) && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && Number.isFinite((/* @__PURE__ */ new Date(b.date + "T12:00:00")).getTime())) bodyweights.push(clone(b));
        else issues.push({ section: "bodyweights", id: "index-" + i, reason: "Invalid bodyweight entry" });
      }
    }
    const sessions = [];
    if (Array.isArray(parsed.sessions)) {
      for (let i = 0; i < parsed.sessions.length; i++) {
        const sess = parsed.sessions[i];
        if (validSessionRecord(sess, ids, false)) sessions.push(clone(sess));
        else issues.push({ section: "sessions", id: sess && typeof sess.id === "string" ? sess.id : "index-" + i, reason: "Invalid historical session" });
      }
    }
    let activeSession = null;
    if (parsed.session !== null && parsed.session !== void 0) {
      if (validSessionRecord(parsed.session, ids, true)) activeSession = clone(parsed.session);
      else issues.push({ section: "session", id: "active", reason: "Invalid active session state" });
    }
    const suggestions = {};
    if (parsed.suggestions && typeof parsed.suggestions === "object" && !Array.isArray(parsed.suggestions)) {
      for (const [id, q] of Object.entries(parsed.suggestions)) {
        if (ids.has(id) && q && typeof q === "object" && !Array.isArray(q) && q.exerciseId === id && ["hold", "raise", "reps", "time", "deload", "variation"].includes(q.kind) && finite(q.weight, 0, 1e3) && finite(q.reps, 1, 3600) && typeof q.reason === "string" && (typeof q.accepted === "boolean" || DECISIONS.includes(q.decision))) {
          const qc = clone(q);
          const dec = DECISIONS.includes(qc.decision) ? qc.decision : qc.accepted === true ? "accepted" : "pending";
          qc.decision = dec;
          qc.accepted = dec === "accepted";
          if (qc.sourceSessionId !== null && qc.sourceSessionId !== void 0 && (typeof qc.sourceSessionId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(qc.sourceSessionId))) {
            qc.sourceSessionId = typeof qc.sessionId === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(qc.sessionId) ? qc.sessionId : null;
          }
          for (const f of ["createdAt", "decidedAt", "deferredAt", "rejectedAt", "manualOverrideAt"]) {
            if (qc[f] !== null && qc[f] !== void 0 && !finite(qc[f], 0, 1e14)) delete qc[f];
          }
          if (qc.signature !== void 0 && typeof qc.signature !== "string") delete qc.signature;
          suggestions[id] = qc;
        } else {
          issues.push({ section: "suggestions", id, reason: "Invalid progression suggestion" });
        }
      }
    }
    const base = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!["version", "exercises", "targets", "settings", "pairOverrides", "bodyweights", "sessions", "session", "suggestions"].includes(k)) {
        base[k] = clone(v);
      }
    }
    const salvaged = __spreadProps(__spreadValues({}, base), {
      version: parsed.version === 1 ? 1 : 2,
      createdAt: finite(parsed.createdAt, 0, 1e14) ? parsed.createdAt : Date.now(),
      updatedAt: Date.now(),
      exercises,
      targets,
      suggestions,
      sessions,
      session: activeSession,
      bodyweights,
      pairOverrides,
      settings: rawCfg
    });
    try {
      migrate(salvaged);
      validate(salvaged);
      return {
        recoverable: true,
        issues,
        summary: {
          exercises: exercises.length,
          manualTargets: validManualTargets,
          configuredTargets: validConfiguredTargets,
          sessions: sessions.length,
          quarantinedRecordCount: issues.length
        },
        state: salvaged
      };
    } catch (e) {
      return { recoverable: false, issues, summary: null, state: null };
    }
  }
  function salvageWorkspace(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : clone(raw);
    const plan2 = buildSalvagePlan(parsed);
    if (!plan2.recoverable || !plan2.state) throw new Error("Workspace could not be safely salvaged.");
    return plan2;
  }
  const api = {
    GROUPS,
    LIMITS,
    SCHEMA_MIN_VERSION,
    SCHEMA_CURRENT_VERSION,
    clone,
    uid,
    ex,
    key,
    canPair,
    loadable,
    roundWeight,
    target,
    isManual,
    setTarget,
    rest,
    makeEntries,
    planEntries,
    plan,
    newSession,
    bodyweight,
    completeSet,
    startWork,
    finishWork,
    cancelWork,
    undoSet,
    fullRecords,
    exerciseHistory,
    lastRecords,
    suggestion,
    finishSession,
    accept,
    substitute,
    skip,
    actualLoad,
    epley,
    stats,
    stalled,
    weeklyVolume,
    localDate,
    streak,
    validate,
    migrate,
    inspectWorkspace,
    loadWorkspace,
    salvageWorkspace,
    DECISIONS,
    suggestionSignature,
    outstanding,
    decided,
    normalizeSuggestion,
    recordSuggestions,
    retireSuggestions,
    recomputeSuggestions,
    outstandingSuggestions,
    findSuggestion,
    defer,
    reject
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ForgeEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
(function(root) {
  "use strict";
  const E = root.ForgeEngine || (typeof require === "function" ? require("./engine.js") : null);
  const FORMAT = "forge-target-backup";
  const SCHEMA_VERSION = 1;
  const MAX_QUEUE_ITEMS = 25;
  const MAX_DELIVERED_KEYS = 200;
  const LS_CONFIG = "forge.workout.v1.emailConfig";
  const LS_QUEUE = "forge.workout.v1.emailQueue";
  const LS_DELIVERED = "forge.workout.v1.emailDelivered";
  const LS_META = "forge.workout.v1.emailMeta";
  const UNSAFE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
  const finite = (n, lo, hi) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
  function pad2(n) {
    return String(n).padStart(2, "0");
  }
  function buildBackupFilename(atMs = Date.now(), suffix = "") {
    const d = new Date(atMs);
    const stamp = d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()) + "_" + pad2(d.getUTCHours()) + "-" + pad2(d.getUTCMinutes()) + "-" + pad2(d.getUTCSeconds());
    const cleanSuffix = suffix ? "-" + String(suffix).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) : "";
    return "forge-targets-" + stamp + cleanSuffix + ".json";
  }
  function isValidEmail(email) {
    return typeof email === "string" && email.trim().length >= 3 && email.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }
  function isValidHttpsUrl(rawUrl) {
    if (typeof rawUrl !== "string") return false;
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed.length > 2048 || /\s/.test(trimmed)) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" && !!parsed.hostname && !parsed.username && !parsed.password;
    } catch (e) {
      return false;
    }
  }
  function validateConfig(cfg, { requireComplete = false } = {}) {
    if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) {
      throw new Error("Invalid email backup configuration.");
    }
    const enabled = cfg.enabled === true;
    const recipient = typeof cfg.recipient === "string" ? cfg.recipient.trim() : "";
    const endpointUrl = typeof cfg.endpointUrl === "string" ? cfg.endpointUrl.trim() : "";
    const sharedToken = typeof cfg.sharedToken === "string" ? cfg.sharedToken : "";
    const hasSavedToken = cfg.hasSavedToken === true;
    if (endpointUrl && !isValidHttpsUrl(endpointUrl)) {
      throw new Error("Apps Script Web App URL must be a valid https:// URL.");
    }
    if (recipient && !isValidEmail(recipient)) {
      throw new Error("Enter a valid recipient email address.");
    }
    if (sharedToken && (sharedToken.length < 8 || sharedToken.length > 512)) {
      throw new Error("Shared secret token must be between 8 and 512 characters.");
    }
    if (enabled || requireComplete) {
      if (!isValidEmail(recipient)) {
        throw new Error("Enter a valid recipient Gmail address.");
      }
      if (!isValidHttpsUrl(endpointUrl)) {
        throw new Error("Enter your https:// Google Apps Script Web App URL.");
      }
      if (!sharedToken && !hasSavedToken) {
        throw new Error("Enter your shared secret token (at least 8 characters).");
      }
    }
    return {
      enabled,
      recipient,
      endpointUrl,
      sharedToken,
      includeHistory: cfg.includeHistory === true
    };
  }
  function classifyTarget(state, exercise, rawTarget) {
    var _a;
    if (!rawTarget || typeof rawTarget !== "object") {
      return { mode: "default", manual: false, weight: exercise.equipment === "bodyweight" ? 0 : null, reps: exercise.min, overriddenAt: null };
    }
    if (rawTarget.manual === true) {
      return {
        mode: "manual",
        manual: true,
        weight: rawTarget.weight,
        reps: rawTarget.reps,
        overriddenAt: finite(rawTarget.overriddenAt, 0, 1e14) ? rawTarget.overriddenAt : null
      };
    }
    if (exercise.equipment !== "bodyweight") {
      if (rawTarget.weight !== null && rawTarget.weight !== void 0) {
        return { mode: "automatic", manual: false, weight: rawTarget.weight, reps: rawTarget.reps, overriddenAt: null };
      }
      return { mode: "default", manual: false, weight: null, reps: rawTarget.reps, overriddenAt: null };
    }
    const acceptedSug = state.suggestions && state.suggestions[exercise.id] && state.suggestions[exercise.id].decision === "accepted";
    if (rawTarget.weight !== 0 || rawTarget.reps !== exercise.min || acceptedSug) {
      return { mode: "automatic", manual: false, weight: (_a = rawTarget.weight) != null ? _a : 0, reps: rawTarget.reps, overriddenAt: null };
    }
    return { mode: "default", manual: false, weight: 0, reps: rawTarget.reps, overriddenAt: null };
  }
  function buildTargetBackup(state, options = {}) {
    if (!state || typeof state !== "object" || !Array.isArray(state.exercises) || !state.targets) {
      throw new Error("Cannot build target backup from invalid workspace state.");
    }
    const nowMs = finite(options.now, 0, 1e14) ? options.now : Date.now();
    const createdAt = new Date(nowMs).toISOString();
    const targets = {};
    let manualTargets = 0, configuredAutomaticTargets = 0, unconfiguredDefaults = 0;
    for (const ex of state.exercises) {
      if (!ex || typeof ex.id !== "string" || UNSAFE_KEYS.has(ex.id)) continue;
      const raw = state.targets[ex.id];
      const classified = classifyTarget(state, ex, raw);
      if (classified.mode === "manual") manualTargets++;
      else if (classified.mode === "automatic") configuredAutomaticTargets++;
      else unconfiguredDefaults++;
      targets[ex.id] = {
        exerciseId: ex.id,
        name: ex.name,
        block: ex.block,
        type: ex.type,
        equipment: ex.equipment,
        mode: classified.mode,
        manual: classified.manual,
        weight: classified.weight,
        reps: classified.reps,
        overriddenAt: classified.overriddenAt
      };
    }
    const doc = {
      format: FORMAT,
      schemaVersion: SCHEMA_VERSION,
      createdAt,
      createdAtMs: nowMs,
      reason: typeof options.reason === "string" ? options.reason : "workout-commit",
      sourceWorkspaceVersion: state.version || 2,
      summary: {
        totalExercises: Object.keys(targets).length,
        manualTargets,
        configuredAutomaticTargets,
        unconfiguredDefaults
      },
      targets
    };
    if (options.session && typeof options.session === "object") {
      const sess = options.session;
      doc.sessionSummary = {
        sessionId: sess.id,
        startedAt: sess.startedAt,
        endedAt: sess.endedAt || nowMs,
        blocks: Array.isArray(sess.blocks) ? [...sess.blocks] : [],
        workingSets: Array.isArray(sess.records) ? sess.records.filter((r) => r && !r.warmup && r.confirmed).length : 0
      };
    }
    if (options.includeHistory === true && Array.isArray(state.sessions)) {
      doc.history = E.clone(state.sessions);
    }
    return doc;
  }
  function validateTargetBackup(doc) {
    const fail = (msg) => {
      throw new Error("Invalid target backup: " + msg);
    };
    if (!doc || typeof doc !== "object" || Array.isArray(doc)) fail("backup must be a JSON object");
    if (doc.format !== FORMAT) fail('unrecognized backup format (expected "' + FORMAT + '")');
    if (!Number.isInteger(doc.schemaVersion) || doc.schemaVersion < 1 || doc.schemaVersion > SCHEMA_VERSION) {
      if (Number.isInteger(doc.schemaVersion) && doc.schemaVersion > SCHEMA_VERSION) {
        fail("unsupported newer backup schemaVersion " + doc.schemaVersion + " (this app supports v1)");
      }
      fail("unsupported schemaVersion");
    }
    if (typeof doc.createdAt !== "string" || !Number.isFinite(Date.parse(doc.createdAt))) {
      fail("missing or invalid createdAt timestamp");
    }
    if (!doc.targets || typeof doc.targets !== "object" || Array.isArray(doc.targets)) {
      fail("missing targets object");
    }
    const entries = Object.entries(doc.targets);
    if (entries.length < 1 || entries.length > 1e3) fail("targets count must be between 1 and 1,000");
    for (const [id, entry] of entries) {
      if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || UNSAFE_KEYS.has(id)) {
        fail('invalid exercise ID "' + String(id).slice(0, 40) + '"');
      }
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) fail("malformed target entry for " + id);
      if (entry.exerciseId !== id) fail("mismatched exerciseId for " + id);
      if (!["manual", "automatic", "default"].includes(entry.mode)) fail("invalid target mode for " + id);
      if (typeof entry.manual !== "boolean" || entry.manual !== (entry.mode === "manual")) {
        fail("inconsistent manual flag for " + id);
      }
      if (!Number.isInteger(entry.reps) || !finite(entry.reps, 1, 3600)) {
        fail("invalid target reps for " + id);
      }
      if (entry.mode === "manual" || entry.mode === "automatic") {
        if (!finite(entry.weight, 0, 1e3)) fail("invalid target weight for " + id);
      } else {
        if (entry.weight !== null && !finite(entry.weight, 0, 1e3)) fail("invalid default weight for " + id);
      }
      if (entry.overriddenAt !== null && entry.overriddenAt !== void 0 && !finite(entry.overriddenAt, 0, 1e14)) {
        fail("invalid overriddenAt timestamp for " + id);
      }
    }
    if (doc.history !== void 0) {
      if (!Array.isArray(doc.history) || doc.history.length > 1e4) fail("invalid optional history array");
    }
    return true;
  }
  function parseTargetBackup(raw) {
    if (typeof raw !== "string") throw new Error("Invalid target backup: file content must be text.");
    if (raw.length > 16 * 1024 * 1024) throw new Error("Invalid target backup: file exceeds 16 MB limit.");
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      throw new Error("Invalid target backup: corrupt JSON (" + e.message + ")");
    }
    validateTargetBackup(parsed);
    return parsed;
  }
  function applyTargetBackup(state, backupDocOrText) {
    const doc = typeof backupDocOrText === "string" ? parseTargetBackup(backupDocOrText) : backupDocOrText;
    validateTargetBackup(doc);
    if (!state || typeof state !== "object") throw new Error("Current workspace state is invalid.");
    const next = E.clone(state);
    const exerciseMap = /* @__PURE__ */ new Map();
    for (const ex of next.exercises) {
      exerciseMap.set(ex.id, ex);
    }
    const skippedUnknownExercises = [];
    let restoredManual = 0, restoredAutomatic = 0, restoredDefaults = 0;
    const now = Date.now();
    for (const [id, entry] of Object.entries(doc.targets)) {
      const ex = exerciseMap.get(id);
      if (!ex) {
        skippedUnknownExercises.push({ exerciseId: id, name: typeof entry.name === "string" ? entry.name : id });
        continue;
      }
      if (entry.mode === "manual") {
        const t = { weight: entry.weight, reps: entry.reps, manual: true };
        if (finite(entry.overriddenAt, 0, 1e14)) t.overriddenAt = entry.overriddenAt;
        else t.overriddenAt = now;
        next.targets[id] = t;
        const sug = next.suggestions && next.suggestions[id];
        if (sug && E.outstanding && E.outstanding(sug)) {
          sug.decision = "rejected";
          sug.accepted = false;
          if (!sug.decidedAt) sug.decidedAt = now;
          if (!sug.rejectedAt) sug.rejectedAt = now;
          sug.manualOverrideAt = t.overriddenAt;
        }
        restoredManual++;
      } else if (entry.mode === "automatic") {
        next.targets[id] = { weight: entry.weight, reps: entry.reps };
        restoredAutomatic++;
      } else {
        next.targets[id] = { weight: ex.equipment === "bodyweight" ? 0 : null, reps: ex.min };
        restoredDefaults++;
      }
      if (next.session && Array.isArray(next.session.entries)) {
        const effective = E.target(next, ex);
        for (const en of next.session.entries) {
          if (en.exerciseId === id) {
            en.targetWeight = effective.weight;
            en.targetReps = effective.reps;
            en.manualTarget = effective.manual === true;
          }
        }
      }
    }
    E.migrate(next);
    E.validate(next);
    return {
      state: next,
      backupCreatedAt: doc.createdAt,
      restoredManual,
      restoredAutomatic,
      restoredDefaults,
      skippedUnknownExercises
    };
  }
  function createController(opts = {}) {
    const storage = opts.localStorage || (typeof root.localStorage !== "undefined" ? root.localStorage : null);
    const getNative = () => opts.native !== void 0 ? opts.native : typeof root.Native !== "undefined" ? root.Native : null;
    const getFetch = () => opts.fetch || (typeof root.fetch === "function" ? root.fetch.bind(root) : null);
    const getOnline = () => opts.isOnline ? opts.isOnline() : typeof root.navigator !== "undefined" && root.navigator.onLine === false ? false : true;
    const onStatusChange = typeof opts.onStatusChange === "function" ? opts.onStatusChange : () => {
    };
    let drainPromise = null;
    let lastNativeStatus = null;
    function readJson(key, fallback) {
      if (!storage) return fallback;
      try {
        const raw = storage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }
    function writeJson(key, val) {
      if (!storage) return;
      storage.setItem(key, JSON.stringify(val));
    }
    function hasNativeEmailBridge() {
      const nat = getNative();
      return !!(nat && typeof nat.getEmailBackupStatus === "function" && typeof nat.enqueueEmailBackup === "function");
    }
    function getStatus() {
      if (hasNativeEmailBridge()) {
        try {
          const s = JSON.parse(getNative().getEmailBackupStatus() || "{}");
          lastNativeStatus = s;
          return {
            enabled: !!s.enabled,
            recipient: s.recipient || "",
            endpointUrl: s.endpointUrl || "",
            hasToken: !!s.hasToken,
            includeHistory: !!s.includeHistory,
            pendingCount: Number(s.pendingCount) || 0,
            lastSuccessAt: Number(s.lastSuccessAt) || 0,
            lastTestAt: Number(s.lastTestAt) || 0,
            lastAttemptAt: Number(s.lastAttemptAt) || 0,
            lastError: s.lastError || "",
            lastFilename: s.lastFilename || ""
          };
        } catch (e) {
          if (lastNativeStatus) return lastNativeStatus;
        }
      }
      const cfg = readJson(LS_CONFIG, { enabled: false, recipient: "", endpointUrl: "", sharedToken: "", includeHistory: false });
      const queue = readJson(LS_QUEUE, []);
      const meta = readJson(LS_META, {});
      return {
        enabled: !!cfg.enabled,
        recipient: cfg.recipient || "",
        endpointUrl: cfg.endpointUrl || "",
        hasToken: typeof cfg.sharedToken === "string" && cfg.sharedToken.length >= 8,
        includeHistory: !!cfg.includeHistory,
        pendingCount: Array.isArray(queue) ? queue.length : 0,
        lastSuccessAt: Number(meta.lastSuccessAt) || 0,
        lastTestAt: Number(meta.lastTestAt) || 0,
        lastAttemptAt: Number(meta.lastAttemptAt) || 0,
        lastError: meta.lastError || "",
        lastFilename: meta.lastFilename || ""
      };
    }
    function saveConfig(input) {
      const current = getStatus();
      const typedToken = typeof input.sharedToken === "string" ? input.sharedToken.trim() : "";
      const validated = validateConfig({
        enabled: !!input.enabled,
        recipient: input.recipient,
        endpointUrl: input.endpointUrl,
        sharedToken: typedToken,
        hasSavedToken: current.hasToken && input.keepExistingToken !== false,
        includeHistory: !!input.includeHistory
      });
      if (hasNativeEmailBridge()) {
        const res = getNative().saveEmailBackupConfig(JSON.stringify({
          enabled: validated.enabled,
          recipient: validated.recipient,
          endpointUrl: validated.endpointUrl,
          sharedToken: typedToken,
          keepExistingToken: typedToken === "",
          includeHistory: validated.includeHistory
        }));
        if (res !== "ok") throw new Error(res || "Could not save email backup settings.");
        onStatusChange(getStatus());
        return getStatus();
      }
      const existingCfg = readJson(LS_CONFIG, {});
      const tokenToStore = typedToken !== "" ? typedToken : existingCfg.sharedToken || "";
      writeJson(LS_CONFIG, {
        enabled: validated.enabled,
        recipient: validated.recipient,
        endpointUrl: validated.endpointUrl,
        sharedToken: tokenToStore,
        includeHistory: validated.includeHistory,
        updatedAt: Date.now()
      });
      const status = getStatus();
      onStatusChange(status);
      if (validated.enabled && status.pendingCount > 0) {
        drainQueue().catch(() => {
        });
      }
      return status;
    }
    async function postJsonHttps(endpointUrl, bodyObj) {
      if (!isValidHttpsUrl(endpointUrl)) {
        return { ok: false, error: "HTTPS endpoint URL is required.", retryable: false };
      }
      const fetchFn = getFetch();
      if (!fetchFn) {
        return { ok: false, error: "Network fetch is unavailable in this environment.", retryable: true };
      }
      try {
        const resp = await fetchFn(endpointUrl, {
          method: "POST",
          redirect: "follow",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(bodyObj)
        });
        if (resp && typeof resp.url === "string" && resp.url && !isValidHttpsUrl(resp.url)) {
          return { ok: false, error: "Blocked insecure non-HTTPS redirect.", retryable: false };
        }
        if (!resp.ok) {
          const retryable = resp.status === 408 || resp.status === 429 || resp.status >= 500;
          return { ok: false, error: "HTTP " + resp.status + " from Apps Script endpoint.", retryable };
        }
        let data;
        try {
          const text = await resp.text();
          data = JSON.parse(text);
        } catch (parseErr) {
          return { ok: false, error: 'Apps Script did not return valid JSON. Check Web App access ("Anyone").', retryable: false };
        }
        if (data && data.ok === true) {
          return { ok: true, filename: data.filename || bodyObj.filename, sentAt: data.sentAt || (/* @__PURE__ */ new Date()).toISOString() };
        }
        const code = data && data.code || "";
        const err = data && data.error || "Apps Script rejected the backup request.";
        return {
          ok: false,
          code,
          error: String(err).slice(0, 220),
          retryable: code === "QUOTA_EXCEEDED" || code === "INTERNAL_ERROR"
        };
      } catch (netErr) {
        return {
          ok: false,
          error: "Network error: " + String(netErr && netErr.message ? netErr.message : "offline").slice(0, 180),
          retryable: true
        };
      }
    }
    function enqueueLocal(idempotencyKey, filename, backupDoc) {
      const delivered = readJson(LS_DELIVERED, []);
      if (Array.isArray(delivered) && delivered.some((d) => d && d.key === idempotencyKey)) {
        return { queued: false, duplicate: true };
      }
      let queue = readJson(LS_QUEUE, []);
      if (!Array.isArray(queue)) queue = [];
      if (queue.some((item) => item && item.idempotencyKey === idempotencyKey)) {
        return { queued: false, duplicate: true };
      }
      queue.push({
        idempotencyKey,
        filename,
        backup: backupDoc,
        createdAt: Date.now(),
        attempts: 0,
        lastAttemptAt: 0,
        lastError: ""
      });
      if (queue.length > MAX_QUEUE_ITEMS) {
        queue = queue.slice(queue.length - MAX_QUEUE_ITEMS);
      }
      writeJson(LS_QUEUE, queue);
      onStatusChange(getStatus());
      return { queued: true, duplicate: false };
    }
    async function drainQueue() {
      if (hasNativeEmailBridge()) {
        getNative().retryEmailBackups();
        return { ok: true, delegatedToNative: true };
      }
      if (drainPromise) return drainPromise;
      drainPromise = (async () => {
        let queue = readJson(LS_QUEUE, []);
        if (!Array.isArray(queue) || queue.length === 0) {
          return { ok: true, sent: 0 };
        }
        const cfg = readJson(LS_CONFIG, {});
        const meta = readJson(LS_META, {});
        try {
          validateConfig(__spreadProps(__spreadValues({}, cfg), { hasSavedToken: false }), { requireComplete: true });
        } catch (cfgErr) {
          meta.lastError = cfgErr.message;
          meta.lastAttemptAt = Date.now();
          writeJson(LS_META, meta);
          onStatusChange(getStatus());
          return { ok: false, sent: 0, error: cfgErr.message };
        }
        if (!getOnline()) {
          const msg = "Offline — backup safely queued and will send automatically when online.";
          meta.lastError = msg;
          meta.lastAttemptAt = Date.now();
          writeJson(LS_META, meta);
          onStatusChange(getStatus());
          return { ok: false, sent: 0, offline: true, error: msg };
        }
        let sent = 0;
        while (queue.length > 0) {
          const item = queue[0];
          let delivered = readJson(LS_DELIVERED, []);
          if (!Array.isArray(delivered)) delivered = [];
          if (delivered.some((d) => d && d.key === item.idempotencyKey)) {
            queue.shift();
            writeJson(LS_QUEUE, queue);
            continue;
          }
          const res = await postJsonHttps(cfg.endpointUrl, {
            action: "backup",
            token: cfg.sharedToken,
            recipient: cfg.recipient,
            filename: item.filename,
            backup: item.backup
          });
          const now = Date.now();
          if (res.ok) {
            delivered.unshift({ key: item.idempotencyKey, deliveredAt: now });
            if (delivered.length > MAX_DELIVERED_KEYS) delivered = delivered.slice(0, MAX_DELIVERED_KEYS);
            writeJson(LS_DELIVERED, delivered);
            queue = readJson(LS_QUEUE, []).filter((q) => q && q.idempotencyKey !== item.idempotencyKey);
            writeJson(LS_QUEUE, queue);
            meta.lastSuccessAt = now;
            meta.lastFilename = item.filename;
            meta.lastAttemptAt = now;
            meta.lastError = "";
            writeJson(LS_META, meta);
            sent++;
            onStatusChange(getStatus());
          } else {
            queue = readJson(LS_QUEUE, []);
            if (queue[0] && queue[0].idempotencyKey === item.idempotencyKey) {
              queue[0].attempts = (Number(queue[0].attempts) || 0) + 1;
              queue[0].lastAttemptAt = now;
              queue[0].lastError = res.error;
              writeJson(LS_QUEUE, queue);
            }
            meta.lastAttemptAt = now;
            meta.lastError = res.error;
            writeJson(LS_META, meta);
            onStatusChange(getStatus());
            return { ok: false, sent, error: res.error, retryable: res.retryable };
          }
        }
        return { ok: true, sent };
      })().finally(() => {
        drainPromise = null;
      });
      return drainPromise;
    }
    function enqueueCommittedSession(state, committedSession) {
      try {
        const status = getStatus();
        if (!status.enabled) return { skipped: true, reason: "disabled" };
        if (!committedSession || typeof committedSession.id !== "string") {
          return { skipped: true, reason: "missing-session" };
        }
        const idempotencyKey = "session:" + committedSession.id;
        const nowMs = Date.now();
        const doc = buildTargetBackup(state, {
          now: nowMs,
          reason: "workout-commit",
          session: committedSession,
          includeHistory: status.includeHistory
        });
        const filename = buildBackupFilename(nowMs, committedSession.id.slice(0, 8));
        if (hasNativeEmailBridge()) {
          const nativeRes = getNative().enqueueEmailBackup(idempotencyKey, filename, JSON.stringify(doc));
          onStatusChange(getStatus());
          return { queued: nativeRes === "queued", duplicate: nativeRes === "duplicate", idempotencyKey, filename };
        }
        const localRes = enqueueLocal(idempotencyKey, filename, doc);
        if (localRes.queued) {
          Promise.resolve().then(() => drainQueue()).catch(() => {
          });
        }
        return __spreadProps(__spreadValues({}, localRes), { idempotencyKey, filename });
      } catch (e) {
        return { queued: false, error: e.message };
      }
    }
    async function sendTestEmail(state) {
      const status = getStatus();
      const nowMs = Date.now();
      const filename = buildBackupFilename(nowMs, "test");
      const sampleDoc = buildTargetBackup(state, { now: nowMs, reason: "test-email", includeHistory: false });
      if (hasNativeEmailBridge()) {
        validateConfig({
          enabled: true,
          recipient: status.recipient,
          endpointUrl: status.endpointUrl,
          sharedToken: "",
          hasSavedToken: status.hasToken
        }, { requireComplete: true });
        getNative().sendTestEmailBackup(filename, JSON.stringify(sampleDoc));
        return { ok: true, asyncNative: true };
      }
      const cfg = readJson(LS_CONFIG, {});
      validateConfig(__spreadProps(__spreadValues({}, cfg), { hasSavedToken: false }), { requireComplete: true });
      const meta = readJson(LS_META, {});
      if (!getOnline()) {
        const msg = "Device is offline. Connect to the internet to send a test email.";
        meta.lastError = msg;
        meta.lastAttemptAt = nowMs;
        writeJson(LS_META, meta);
        onStatusChange(getStatus());
        return { ok: false, error: msg };
      }
      const res = await postJsonHttps(cfg.endpointUrl, {
        action: "test",
        token: cfg.sharedToken,
        recipient: cfg.recipient,
        filename,
        backup: sampleDoc
      });
      if (res.ok) {
        meta.lastTestAt = Date.now();
        meta.lastAttemptAt = Date.now();
        meta.lastError = "";
      } else {
        meta.lastAttemptAt = Date.now();
        meta.lastError = res.error;
      }
      writeJson(LS_META, meta);
      onStatusChange(getStatus());
      return res;
    }
    async function sendBackupNow(state) {
      const status = getStatus();
      const nowMs = Date.now();
      const filename = buildBackupFilename(nowMs, "manual");
      const doc = buildTargetBackup(state, { now: nowMs, reason: "manual-send", includeHistory: status.includeHistory });
      if (hasNativeEmailBridge()) {
        validateConfig({
          enabled: true,
          recipient: status.recipient,
          endpointUrl: status.endpointUrl,
          sharedToken: "",
          hasSavedToken: status.hasToken
        }, { requireComplete: true });
        getNative().sendEmailBackupNow(filename, JSON.stringify(doc));
        return { ok: true, asyncNative: true };
      }
      const cfg = readJson(LS_CONFIG, {});
      validateConfig(__spreadProps(__spreadValues({}, cfg), { hasSavedToken: false }), { requireComplete: true });
      if (!getOnline()) {
        enqueueLocal("manual:" + nowMs, filename, doc);
        const meta2 = readJson(LS_META, {});
        meta2.lastError = "Offline — manual backup queued and will send when connected.";
        meta2.lastAttemptAt = nowMs;
        writeJson(LS_META, meta2);
        onStatusChange(getStatus());
        return { ok: false, queuedOffline: true, error: meta2.lastError };
      }
      const res = await postJsonHttps(cfg.endpointUrl, {
        action: "backup",
        token: cfg.sharedToken,
        recipient: cfg.recipient,
        filename,
        backup: doc
      });
      const meta = readJson(LS_META, {});
      if (res.ok) {
        meta.lastSuccessAt = Date.now();
        meta.lastFilename = filename;
        meta.lastAttemptAt = Date.now();
        meta.lastError = "";
        writeJson(LS_META, meta);
        if ((readJson(LS_QUEUE, []) || []).length > 0) {
          await drainQueue();
        }
      } else {
        meta.lastAttemptAt = Date.now();
        meta.lastError = res.error;
        writeJson(LS_META, meta);
      }
      onStatusChange(getStatus());
      return res;
    }
    return {
      getStatus,
      saveConfig,
      enqueueCommittedSession,
      drainQueue,
      retryPending: drainQueue,
      sendTestEmail,
      sendBackupNow
    };
  }
  const api = {
    FORMAT,
    SCHEMA_VERSION,
    MAX_QUEUE_ITEMS,
    buildBackupFilename,
    isValidEmail,
    isValidHttpsUrl,
    validateConfig,
    classifyTarget,
    buildTargetBackup,
    validateTargetBackup,
    parseTargetBackup,
    applyTargetBackup,
    createController
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.ForgeBackup = api;
})(typeof window !== "undefined" ? window : globalThis);
(function(root) {
  "use strict";
  const native = typeof root.Native !== "undefined";
  const store = { native, error: null, locked: false, diagnosis: null, rawUnreadable: null, migratedFrom: null, state: null };
  const CURRENT = "forge.workout.v1", PREVIOUS = "forge.workout.v1.previous", QUARANTINE = "forge.workout.v1.quarantine";
  const fingerprint = (s) => s ? JSON.stringify(__spreadProps(__spreadValues({}, s), { updatedAt: 0 })) : null;
  let lastPersistedFingerprint = null;
  try {
    const raw = native ? root.Native.loadState() : localStorage.getItem(CURRENT);
    if (raw) {
      const report = root.ForgeEngine.loadWorkspace(raw);
      if (report.ok) {
        store.state = report.state;
        store.migratedFrom = report.migratedFrom || null;
        if (!store.migratedFrom) lastPersistedFingerprint = fingerprint(store.state);
      } else {
        store.error = report.error || "Workspace could not be loaded.";
        store.diagnosis = report;
        store.rawUnreadable = raw;
        store.locked = true;
        if (native && typeof root.Native.setWriteLock === "function") {
          try {
            root.Native.setWriteLock(true);
          } catch (e) {
          }
        }
      }
    }
  } catch (e) {
    store.error = e.message;
    store.locked = true;
    if (native && typeof root.Native.setWriteLock === "function") {
      try {
        root.Native.setWriteLock(true);
      } catch (err) {
      }
    }
  }
  if (!store.state) store.state = root.ForgeSeed.createState();
  const keepPrevious = (raw) => {
    if (raw === null || raw === void 0 || raw === "") return;
    localStorage.setItem(PREVIOUS, raw);
    localStorage.setItem(PREVIOUS + ".modified", String(Date.now()));
  };
  const archiveQuarantineLocal = (raw, reason) => {
    if (raw === null || raw === void 0 || raw === "") return true;
    let list = [];
    try {
      const existing = JSON.parse(localStorage.getItem(QUARANTINE) || "[]");
      if (Array.isArray(existing)) list = existing;
    } catch (e) {
      list = [];
    }
    const entry = { raw, reason: String(reason || "unreadable-workspace"), quarantinedAt: Date.now() };
    list.unshift(entry);
    if (list.length > 10) list = list.slice(0, 10);
    const serialized = JSON.stringify(list);
    localStorage.setItem(QUARANTINE, serialized);
    const verify = localStorage.getItem(QUARANTINE);
    if (verify !== serialized) throw new Error("Could not persist quarantine archive.");
    return true;
  };
  store.quarantine = function() {
    if (native && typeof root.Native.quarantineState === "function") {
      try {
        const info = JSON.parse(root.Native.quarantineState() || "{}");
        return { available: !!info.available, quarantinedAt: Number(info.quarantinedAt) || null, reason: info.reason || null, text: typeof info.state === "string" ? info.state : "" };
      } catch (e) {
        return { available: false, quarantinedAt: null, reason: null, text: "" };
      }
    }
    try {
      const list = JSON.parse(localStorage.getItem(QUARANTINE) || "[]");
      if (!Array.isArray(list) || !list.length) return { available: false, quarantinedAt: null, reason: null, text: "" };
      const latest = list[0];
      return { available: typeof latest.raw === "string", quarantinedAt: Number(latest.quarantinedAt) || null, reason: latest.reason || null, text: latest.raw || "" };
    } catch (e) {
      return { available: false, quarantinedAt: null, reason: null, text: "" };
    }
  };
  store.save = function() {
    if (store.locked) return false;
    const nextFp = fingerprint(store.state);
    if (lastPersistedFingerprint !== null && nextFp === lastPersistedFingerprint) return true;
    store.state.updatedAt = Date.now();
    const raw = JSON.stringify(store.state);
    if (native) {
      const result = root.Native.saveState(raw);
      if (result !== "ok") throw new Error(result || "SQLite save failed");
      lastPersistedFingerprint = nextFp;
      return true;
    }
    const priorCurrent = localStorage.getItem(CURRENT);
    const priorPrev = localStorage.getItem(PREVIOUS);
    const priorPrevMod = localStorage.getItem(PREVIOUS + ".modified");
    try {
      keepPrevious(priorCurrent);
      localStorage.setItem(CURRENT, raw);
      if (localStorage.getItem(CURRENT) !== raw) throw new Error("Browser storage write verification failed");
      lastPersistedFingerprint = nextFp;
      return true;
    } catch (e) {
      try {
        if (priorCurrent === null) localStorage.removeItem(CURRENT);
        else localStorage.setItem(CURRENT, priorCurrent);
        if (priorPrev === null) localStorage.removeItem(PREVIOUS);
        else localStorage.setItem(PREVIOUS, priorPrev);
        if (priorPrevMod === null) localStorage.removeItem(PREVIOUS + ".modified");
        else localStorage.setItem(PREVIOUS + ".modified", priorPrevMod);
      } catch (rollbackErr) {
      }
      throw e;
    }
  };
  store.previous = function() {
    if (native) {
      try {
        const info = JSON.parse(root.Native.previousState() || "{}");
        return { available: !!info.available, modified: Number(info.modified) || null, text: typeof info.state === "string" ? info.state : "", error: info.error || null };
      } catch (e) {
        return { available: false, modified: null, text: "", error: e.message };
      }
    }
    try {
      const raw = localStorage.getItem(PREVIOUS);
      const modified = Number(localStorage.getItem(PREVIOUS + ".modified")) || null;
      return raw ? { available: true, modified, text: raw, error: null } : { available: false, modified: null, text: "", error: null };
    } catch (e) {
      return { available: false, modified: null, text: "", error: e.message };
    }
  };
  store.restorePrevious = function(text) {
    const parsed = JSON.parse(text);
    root.ForgeEngine.migrate(parsed);
    root.ForgeEngine.validate(parsed);
    const canonical = JSON.stringify(parsed);
    if (native) {
      const result = root.Native.restorePrevious(canonical);
      if (result !== "ok") throw new Error(result || "The recovery copy could not be restored.");
      store.locked = false;
      store.error = null;
      store.diagnosis = null;
      store.rawUnreadable = null;
      lastPersistedFingerprint = fingerprint(parsed);
      return parsed;
    }
    const priorCurrent = localStorage.getItem(CURRENT);
    const priorPrev = localStorage.getItem(PREVIOUS);
    const priorPrevMod = localStorage.getItem(PREVIOUS + ".modified");
    try {
      if (store.locked) {
        archiveQuarantineLocal(store.rawUnreadable || priorCurrent, "before-restore-previous: " + (store.error || "locked"));
      } else {
        keepPrevious(priorCurrent);
      }
      localStorage.setItem(CURRENT, canonical);
      const readBack = localStorage.getItem(CURRENT);
      if (readBack !== canonical) throw new Error("Restored workspace read-back verification failed.");
      const check = JSON.parse(readBack);
      root.ForgeEngine.validate(check);
      store.locked = false;
      store.error = null;
      store.diagnosis = null;
      store.rawUnreadable = null;
      lastPersistedFingerprint = fingerprint(parsed);
      return parsed;
    } catch (e) {
      try {
        if (priorCurrent === null) localStorage.removeItem(CURRENT);
        else localStorage.setItem(CURRENT, priorCurrent);
        if (priorPrev === null) localStorage.removeItem(PREVIOUS);
        else localStorage.setItem(PREVIOUS, priorPrev);
        if (priorPrevMod === null) localStorage.removeItem(PREVIOUS + ".modified");
        else localStorage.setItem(PREVIOUS + ".modified", priorPrevMod);
      } catch (rollbackErr) {
      }
      throw e;
    }
  };
  store.replaceState = function(nextState, options = {}) {
    const candidate = root.ForgeEngine.clone(nextState);
    root.ForgeEngine.migrate(candidate);
    root.ForgeEngine.validate(candidate);
    candidate.updatedAt = Date.now();
    const canonical = JSON.stringify(candidate);
    const reason = options.reason || "replace-state";
    if (native) {
      if (store.locked) {
        if (typeof root.Native.replaceLockedState === "function") {
          const res = root.Native.replaceLockedState(canonical, reason);
          if (res !== "ok") throw new Error(res || "Could not persist recovered workspace.");
        } else {
          if (typeof root.Native.quarantineCurrent === "function") {
            const qRes = root.Native.quarantineCurrent(reason);
            if (qRes !== "ok") throw new Error(qRes || "Could not quarantine unreadable workspace.");
          }
          if (typeof root.Native.setWriteLock === "function") root.Native.setWriteLock(false);
          const res = root.Native.saveState(canonical);
          if (res !== "ok") {
            if (typeof root.Native.setWriteLock === "function") root.Native.setWriteLock(true);
            throw new Error(res || "SQLite save failed");
          }
        }
      } else {
        const res = root.Native.saveState(canonical);
        if (res !== "ok") throw new Error(res || "SQLite save failed");
      }
      store.state = candidate;
      store.locked = false;
      store.error = null;
      store.diagnosis = null;
      store.rawUnreadable = null;
      lastPersistedFingerprint = fingerprint(candidate);
      return candidate;
    }
    const priorCurrent = localStorage.getItem(CURRENT);
    const priorPrev = localStorage.getItem(PREVIOUS);
    const priorPrevMod = localStorage.getItem(PREVIOUS + ".modified");
    try {
      if (store.locked) {
        archiveQuarantineLocal(store.rawUnreadable || priorCurrent, reason + ": " + (store.error || "locked"));
      } else {
        keepPrevious(priorCurrent);
      }
      localStorage.setItem(CURRENT, canonical);
      const readBack = localStorage.getItem(CURRENT);
      if (readBack !== canonical) throw new Error("Workspace persistence verification failed.");
      root.ForgeEngine.validate(JSON.parse(readBack));
      store.state = candidate;
      store.locked = false;
      store.error = null;
      store.diagnosis = null;
      store.rawUnreadable = null;
      lastPersistedFingerprint = fingerprint(candidate);
      return candidate;
    } catch (e) {
      try {
        if (priorCurrent === null) localStorage.removeItem(CURRENT);
        else localStorage.setItem(CURRENT, priorCurrent);
        if (priorPrev === null) localStorage.removeItem(PREVIOUS);
        else localStorage.setItem(PREVIOUS, priorPrev);
        if (priorPrevMod === null) localStorage.removeItem(PREVIOUS + ".modified");
        else localStorage.setItem(PREVIOUS + ".modified", priorPrevMod);
      } catch (rollbackErr) {
      }
      throw e;
    }
  };
  store.permissions = function() {
    if (!native) return { notifications: false, exact: false, native: false };
    try {
      return JSON.parse(root.Native.permissions());
    } catch (e) {
      return { native: true, notifications: false, exact: false };
    }
  };
  root.ForgeStore = store;
})(window);
(function(root) {
  "use strict";
  const E = root.ForgeEngine, Store = root.ForgeStore, Seed = root.ForgeSeed, BackupLib = root.ForgeBackup;
  const paths = {
    home: "M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9",
    workout: "M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12",
    chart: "M4 4v16h16M8 15l4-4 4 2 4-6",
    history: "M8 3v4m8-4v4M4 9h16M6 5h12a2 2 0 0 1 2 2v13H4V7a2 2 0 0 1 2-2M8 13h2m4 0h2m-8 4h2",
    library: "M4 4h6v16H4zM10 4h5v16h-5M17 5l3-1 3 15-3 1z",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M9 3h6l.5 3 2 1 3-.8 2.5 5-2.5 2v2l2.5 2-2.5 5-3-.8-2 1-.5 3H9l-.5-3-2-1-3 .8-2.5-5L3.5 13v-2L1 9l2.5-5 3 .8 2-1z",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    chevron: "m9 5 7 7-7 7",
    left: "m15 5-7 7 7 7",
    check: "m5 12 4 4 10-10",
    close: "m6 6 12 12M18 6 6 18",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
    timer: "M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9v4l3 2m3-9 2-2",
    shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z m-4 9 3 3 5-6",
    bolt: "m13 2-8 12h6l-1 8 9-13h-6z",
    fire: "M13 3s0 5-3 7c-2-2-3-3-3-3s-5 6-3 11c2 5 11 5 15 0 4-6-3-12-6-15zM10 15c-2 3-1 5 2 5s4-3 2-5l-1 2z",
    layers: "m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
    scale: "M4 8a8 8 0 0 1 16 0v12H4zM8 8h8m-4 0 2-3",
    edit: "m16 3 5 5-12 12H4v-5zM13 6l5 5",
    undo: "M8 4 3 9l5 5M3 9h10a7 7 0 0 1 0 14",
    swap: "M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4",
    skip: "m5 5 11 7-11 7zM19 5v14",
    bell: "M18 8a6 6 0 0 0-12 0v7l-2 3h16l-2-3zM10 21h4",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    upload: "M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5",
    mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm0 2 8 6 8-6",
    search: "M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15m5.5 13 5 5",
    info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6m0-10h.01",
    trophy: "M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 15v6m-4 0h8",
    note: "M5 3h14v18H5zM8 7h8m-8 4h8m-8 4h5",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7m10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    bench: "M4 4v7m3-9v11m10-11v11m3-9v7M7 7h10M4 17h13m-10 0v4m9-4v4",
    pull: "M3 3h18M5 3v18m14-18v18M8 8l4 3 4-3m-4 3v6m-4 4 4-4 4 4",
    legs: "M10 3h4l1 8-3 3-3-3zM9 11l-3 8H3m12-8 3 8h3M12 14v7",
    abs: "M8 3h8l3 5-2 13H7L5 8zM12 6v13M9 9h6m-6 4h6m-6 4h6",
    shoulders: "M5 19v-8l-2-3 4-4h3m4 0h3l4 4-2 3v8M8 4l4 5 4-5M8 12h8m-4-3v10",
    grip: "M5 13V8a2 2 0 0 1 4 0v6-9a2 2 0 0 1 4 0v9-7a2 2 0 0 1 4 0v7-4a2 2 0 0 1 4 0v7c0 4-4 6-8 6-5 0-7-2-9-5l-2-4a2 2 0 0 1 3-2l3 3"
  };
  const A = { E, Store, Seed, BackupLib, pages: {}, ui: { route: Store.state.session ? "session" : "today", planned: null, libraryBlock: "all", search: "", showSubs: false, showArchived: false, progressExercise: "bench-press", chartMode: "weight", previewBlock: "all", calendar: /* @__PURE__ */ new Date(), historyDate: null, modal: null, lastCommitted: null, reviewed: false }, s: () => Store.state };
  A.Backup = BackupLib.createController({
    onStatusChange: () => {
      var _a;
      if (A.ui.route === "settings" && !A.ui.modal && !["INPUT", "TEXTAREA"].includes((_a = document.activeElement) == null ? void 0 : _a.tagName)) {
        A.render();
      }
    }
  });
  A.escape = (v) => String(v != null ? v : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  A.icon = (name, cls = "") => '<svg class="icon '.concat(cls, '" viewBox="0 0 24 24" aria-hidden="true"><path d="').concat(paths[name] || paths.workout, '"/></svg>');
  A.kg = (v) => v === null || v === void 0 ? "—" : Number(v).toLocaleString(void 0, { maximumFractionDigits: 2 });
  A.time = (v) => {
    const sec = Math.max(0, Math.ceil(v));
    return "".concat(Math.floor(sec / 60), ":").concat(String(sec % 60).padStart(2, "0"));
  };
  A.minutes = (v) => Math.max(1, Math.round(v / 60));
  A.actualMinutes = (v) => v < 60 ? "<1" : Math.round(v / 60);
  A.savedMinutes = (v) => Math.max(0, Math.round(v / 60));
  A.date = (v, opts = { month: "short", day: "numeric" }) => new Date(v).toLocaleDateString("en-GB", opts);
  A.fullDate = (v) => A.date(v, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  A.block = (id) => Seed.blocks.find((b) => b.id === id);
  A.load = (e, w, r) => "".concat(e.equipment === "bodyweight" ? w ? "+" + A.kg(w) + " kg" : "Bodyweight" : A.kg(w) + " kg", " × ").concat(r).concat(e.type === "timed" ? " sec" : " reps");
  A.metric = (icon, value, label, suffix = "") => '<div class="metric"><div class="between"><span class="metric-label">'.concat(label, '</span><span class="metric-icon">').concat(A.icon(icon, "sm"), '</span></div><div class="metric-value">').concat(value, "<span>").concat(suffix, "</span></div></div>");
  A.empty = (icon, title, copy, action = "") => '<div class="card empty-state"><div class="empty-icon">'.concat(A.icon(icon, "lg"), "</div><h3>").concat(title, "</h3><p>").concat(copy, "</p>").concat(action, "</div>");
  A.switch = (key, label, desc = "") => '<div class="setting-row"><div><strong>'.concat(label, "</strong><small>").concat(desc, '</small></div><button class="switch ').concat(A.s().settings[key] ? "on" : "", '" role="switch" aria-checked="').concat(A.s().settings[key], '" aria-label="').concat(label, '" data-action="setting-toggle" data-key="').concat(key, '"></button></div>');
  A.chart = (points, field, color = "#ff795b", bars = false) => {
    if (!points.length) return '<div class="chart-blank">Your first session draws the first line.</div>';
    const p = points.slice(-12), w = 500, h = 166, x0 = 43, y0 = 12, ww = 440, hh = 120;
    const max = Math.max(...p.map((x) => x[field]), 1) * 1.12;
    const X = (i) => x0 + (p.length === 1 ? ww / 2 : i * ww / (p.length - 1));
    const Y = (v) => y0 + hh * (1 - v / max);
    let out = '<svg viewBox="0 0 '.concat(w, " ").concat(h, '" role="img" aria-label="').concat(field, " over your last ").concat(p.length, ' sessions">');
    for (let i = 0; i < 4; i++) {
      const v = max * i / 3, y = Y(v);
      out += '<line x1="'.concat(x0, '" x2="').concat(x0 + ww, '" y1="').concat(y, '" y2="').concat(y, '" stroke="#ffffff08"/><text x="').concat(x0 - 9, '" y="').concat(y + 3, '" text-anchor="end">').concat(Math.round(v), "</text>");
    }
    if (bars) {
      p.forEach((v, i) => {
        const bw = Math.min(26, ww / p.length * 0.5);
        out += '<rect x="'.concat(X(i) - bw / 2, '" y="').concat(Y(v[field]), '" width="').concat(bw, '" height="').concat(Math.max(2, y0 + hh - Y(v[field])), '" rx="4" fill="').concat(color, '" opacity=".7"><title>').concat(A.date(v.date), ": ").concat(A.kg(v[field]), "</title></rect>");
      });
    } else {
      const pts = p.map((v, i) => "".concat(X(i), ",").concat(Y(v[field]))).join(" ");
      out += '<defs><linearGradient id="area-'.concat(field, '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="').concat(color, '" stop-opacity=".2"/><stop offset="1" stop-color="').concat(color, '" stop-opacity="0"/></linearGradient></defs><polygon points="').concat(X(0), ",").concat(y0 + hh, " ").concat(pts, " ").concat(X(p.length - 1), ",").concat(y0 + hh, '" fill="url(#area-').concat(field, ')"/><polyline points="').concat(pts, '" fill="none" stroke="').concat(color, '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>');
      p.forEach((v, i) => out += '<circle cx="'.concat(X(i), '" cy="').concat(Y(v[field]), '" r="3.5" fill="#191a1f" stroke="').concat(color, '" stroke-width="2"><title>').concat(A.date(v.date), ": ").concat(A.kg(v[field]), "</title></circle>"));
    }
    const labels = [.../* @__PURE__ */ new Set([0, Math.floor((p.length - 1) / 2), p.length - 1])];
    labels.forEach((i) => out += '<text x="'.concat(X(i), '" y="157" text-anchor="middle">').concat(A.date(p[i].date), "</text>"));
    return '<div class="chart">' + out + "</svg></div>";
  };
  let toastTimeout;
  A.toast = (text, ms = 3500) => {
    const t = document.getElementById("toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => t.classList.remove("show"), ms);
  };
  A.save = () => {
    var _a;
    if (Store.locked) return false;
    try {
      Store.save();
      (_a = A.screenAwake) == null ? void 0 : _a.call(A);
      return true;
    } catch (e) {
      A.toast("Could not save: " + e.message + ". Export a backup now.", 9e3);
      console.error(e);
      return false;
    }
  };
  A.targetFlags = (t) => {
    if (!t) return "";
    const out = [];
    if (t.manual) out.push('<span class="badge orange" title="Manual target, saved exactly as entered">MANUAL</span>');
    if (t.configured && t.loadable === false) out.push('<span class="badge" title="Not one of your loadable equipment weights">CUSTOM LOAD</span>');
    return out.join(" ");
  };
  A.dialog = (type, title, body, footer = "", data = {}, wide = false) => {
    var _a;
    A.lastFocus = document.activeElement;
    A.ui.modal = { type, data };
    document.getElementById("modal-root").innerHTML = '<div class="modal-shade"><section class="modal '.concat(wide ? "wide" : "", '" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">').concat(title, '</h2><button class="icon-btn" data-action="close-modal" aria-label="Close dialog">').concat(A.icon("close"), '</button></header><div class="modal-body">').concat(body, "</div>").concat(footer ? '<footer class="modal-footer">'.concat(footer, "</footer>") : "", "</section></div>");
    document.body.style.overflow = "hidden";
    (_a = document.querySelector(".modal-header button")) == null ? void 0 : _a.focus();
  };
  A.close = () => {
    var _a, _b;
    document.getElementById("modal-root").innerHTML = "";
    A.ui.modal = null;
    document.body.style.overflow = "";
    (_b = (_a = A.lastFocus) == null ? void 0 : _a.focus) == null ? void 0 : _b.call(_a);
  };
  const navs = [["today", "home", "Overview"], ["session", "workout", "Workout"], ["progress", "chart", "Progress"], ["history", "history", "History"], ["library", "library", "Exercises"], ["settings", "settings", "Settings"]];
  A.render = () => {
    var _a;
    const s = A.s();
    const route = A.ui.route;
    const nav = navs.map(([id, ico, label]) => '<button class="nav-item '.concat(route === id ? "active" : "", '" data-action="nav" data-route="').concat(id, '">').concat(A.icon(ico), "<span>").concat(label, "</span>").concat(id === "session" && s.session ? '<span class="nav-dot"></span>' : "", "</button>")).join("");
    const bottom = navs.map(([id, ico, label]) => '<button class="'.concat(route === id ? "active" : "", '" data-action="nav" data-route="').concat(id, '" aria-label="').concat(label, '">').concat(A.icon(ico), "<span>").concat(id === "today" ? "Today" : id === "session" ? "Train" : id === "library" ? "Library" : label, "</span>").concat(id === "session" && s.session ? '<i class="nav-dot"></i>' : "", "</button>")).join("");
    const page = A.pages[route] ? A.pages[route]() : "";
    const lockBanner = Store.locked ? '<div class="notice between wrap" style="margin-bottom:20px" id="storage-lock-banner"><span>'.concat(A.icon("shield", "sm"), " <b>Read-only recovery mode:</b> Saved workspace could not be loaded (").concat(A.escape(Store.error || "needs attention"), '). Automatic saves are locked so your data cannot be overwritten.</span><button class="btn secondary sm" data-action="open-storage-recovery">Recovery options</button></div>') : "";
    document.getElementById("app").innerHTML = '<div class="shell"><aside class="sidebar"><div class="brand"><img src="assets/icon.svg" alt=""><span class="wordmark">FORGE</span><span class="version">01</span></div><div class="nav-caption">YOUR TRAINING</div><nav aria-label="Main navigation">'.concat(nav, '</nav><div class="sidebar-bottom"><div class="privacy-card">').concat(A.icon("shield"), '<h4>Your progress. Yours only.</h4><p>No accounts. No cloud. Just you,<br>getting a little stronger.</p></div><div class="profile"><div class="avatar">YOU</div><div class="grow"><strong>Personal workspace</strong><small>All weights in kilograms</small></div>').concat(A.icon("settings", "sm"), '</div></div></aside><main class="workspace"><header class="topbar"><div class="breadcrumbs"><span class="mobile-brand hidden"><img src="assets/icon.svg" alt="">FORGE</span><span class="crumb-part">Your training</span><span class="crumb-part soft">/</span><b class="crumb-part">').concat((_a = navs.find((x) => x[0] === route)) == null ? void 0 : _a[2], '</b></div><div class="top-actions"><span class="local-status"><i class="dot"></i>On this device</span>').concat(!Store.native ? '<button class="preview-pill" data-action="preview-info">BROWSER PREVIEW</button>' : "", '<span class="date-label">').concat(A.date(Date.now(), { day: "numeric", month: "short", year: "numeric" }), '</span></div></header><div class="content">').concat(lockBanner).concat(page, '<div class="footer-note">').concat(A.icon("shield", "sm"), ' Fully offline. No accounts, ads, or analytics.</div></div></main><nav class="bottom-nav" aria-label="Main navigation">').concat(bottom, "</nav>").concat(s.session && route !== "session" ? '<button class="floating-timer" data-action="nav" data-route="session">'.concat(A.icon(s.session.timer ? "timer" : "workout"), '<span>Workout in progress</span><b id="floating-timer-text">').concat(s.session.timer ? A.time((s.session.timer.deadline - Date.now()) / 1e3) : "Resume", "</b></button>") : "", "</div>");
  };
  A.navigate = (route) => {
    A.ui.route = route;
    A.render();
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  root.ForgeApp = A;
})(window);
(function(root) {
  "use strict";
  const A = root.ForgeApp, E = A.E, h = A.escape, I = A.icon;
  const header = (title, desc = "", action = "", eyebrow = "YOUR NEXT REP STARTS HERE") => '<div class="page-heading"><div><div class="eyebrow">'.concat(eyebrow, "</div><h1>").concat(title, "</h1>").concat(desc ? "<p>".concat(desc, "</p>") : "", "</div>").concat(action, "</div>");
  const heroArt = '<svg class="hero-art" viewBox="0 0 340 260" aria-hidden="true"><defs><linearGradient id="plate" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#615058"/><stop offset="1" stop-color="#211e25"/></linearGradient><linearGradient id="metal" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#908087"/><stop offset="1" stop-color="#332c34"/></linearGradient></defs><circle cx="211" cy="124" r="105" fill="none" stroke="#ff795b0c"/><circle cx="211" cy="124" r="83" fill="none" stroke="#ff795b10"/><path d="M68 233 330 92M111 249 338 126" stroke="#ff795b0c"/><g transform="rotate(-32 205 142)"><rect x="72" y="125" width="230" height="23" rx="9" fill="url(#metal)"/><rect x="105" y="97" width="27" height="88" rx="12" fill="#322b34" stroke="#7c626b"/><rect x="126" y="80" width="35" height="121" rx="13" fill="url(#plate)" stroke="#80646d"/><rect x="235" y="80" width="34" height="121" rx="13" fill="#3b303a" stroke="#735561"/><rect x="218" y="80" width="35" height="121" rx="13" fill="url(#plate)" stroke="#886570"/><rect x="160" y="131" width="57" height="11" rx="4" fill="#9e828a"/><path d="M178 132v10m5-10v10m5-10v10m5-10v10m5-10v10" stroke="#69535f"/><rect x="136" y="99" width="9" height="81" rx="4" fill="#ac817e" opacity=".35"/><rect x="229" y="99" width="9" height="81" rx="4" fill="#bd8c86" opacity=".3"/></g><circle cx="300" cy="48" r="4" fill="#ff795b" opacity=".5"/><path d="M280 219h24m-12-12v24" stroke="#ff795b" opacity=".2"/></svg>';
  A.pages.today = () => {
    const s = A.s(), selected = s.settings.selectedBlocks, p = E.plan(s, selected, s.settings.budget);
    const volume = E.weeklyVolume(s), sets = Object.values(volume).reduce((a, v) => a + v, 0);
    const today = /* @__PURE__ */ new Date(), start = /* @__PURE__ */ new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    const thisWeek = s.sessions.filter((x) => (x.endedAt || x.startedAt) >= start.getTime()).length;
    const trained = new Set(s.sessions.filter((x) => x.records.some((r) => !r.warmup && r.confirmed)).map((x) => E.localDate(x.endedAt || x.startedAt)));
    const weekdays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return '<div class="week-day">'.concat(["M", "T", "W", "T", "F", "S", "S"][i], '<div class="week-circle ').concat(E.localDate(d) === E.localDate() ? "today" : "", " ").concat(trained.has(E.localDate(d)) ? "trained" : "", '">').concat(trained.has(E.localDate(d)) ? I("check", "sm") : d.getDate(), "</div></div>");
    }).join("");
    const pair = p.groups.find((g) => g.length > 1);
    const pairEntries = pair == null ? void 0 : pair.map((id) => p.entries.find((e) => e.id === id));
    const blocks = A.Seed.blocks.map((b) => {
      const list = s.exercises.filter((e) => e.active && e.primary && e.block === b.id);
      return '<button class="block-card '.concat(selected.includes(b.id) ? "selected" : "", '" style="--block-color:').concat(b.color, '" data-action="block-toggle" data-id="').concat(b.id, '" role="checkbox" aria-checked="').concat(selected.includes(b.id), '" aria-label="').concat(b.name, '"><span class="block-check">').concat(selected.includes(b.id) ? I("check", "sm") : "", '</span><span class="block-icon">').concat(I(b.icon), "</span><strong>").concat(b.name, "</strong><small>").concat(list.length, " exercises · ").concat(list.reduce((a, e) => a + e.sets, 0), " sets</small></button>");
    }).join("");
    return header("Make today count.", "Choose your focus. We’ll take care of the next rep.", '<button class="btn ghost sm" data-action="bodyweight">'.concat(I("scale", "sm"), "<span>").concat(E.bodyweight(s) ? A.kg(E.bodyweight(s)) + " kg" : "Log body weight", "</span></button>"), A.date(Date.now(), { weekday: "long", day: "numeric", month: "long" }).toUpperCase()) + "\n  ".concat(s.session ? '<div class="notice success between" style="margin-bottom:20px"><span>'.concat(I("workout", "sm"), ' Your workout is saved. Pick up exactly where you left off.</span><button class="btn secondary sm" data-action="nav" data-route="session">Resume ').concat(I("arrow", "sm"), "</button></div>") : "", '\n  <div class="dashboard-grid"><div class="stack dashboard-main"><section class="hero"><div class="hero-copy"><div class="eyebrow">A LITTLE BETTER. EVERY SESSION.</div><h2>Progress isn’t luck.<br>It’s a <span class="accent">plan.</span></h2><p>Your routine. Smarter supersets. A clear target for every set.</p><div class="hero-badges"><span>').concat(I("bolt", "sm"), " Strength + muscle</span><span>").concat(I("shield", "sm"), " 100% offline</span></div></div>").concat(heroArt, '</section>\n  <div class="metrics">').concat(A.metric("history", thisWeek, "Sessions this week", "sessions")).concat(A.metric("layers", sets, "Working sets · 7 days", "sets")).concat(A.metric("fire", E.streak(s), "Current streak", "days"), '</div>\n  <section><div class="between section-heading"><div><h2>What are we training?</h2><p>Select one or more muscle blocks.</p></div><span class="badge">').concat(selected.length, ' SELECTED</span></div><div class="block-grid">').concat(blocks, '</div><div class="plan-footer"><div class="between budget-row"><label for="time-budget">').concat(I("clock", "sm"), ' Time budget</label><div class="flex gap-sm"><input class="budget-input" id="time-budget" type="number" min="5" max="240" inputmode="numeric" value="').concat(s.settings.budget || "", '" placeholder="∞" aria-label="Time budget in minutes"><span>min</span></div></div><button class="btn primary" data-action="plan-workout" ').concat(!p.entries.length || s.session ? "disabled" : "", "><span>").concat(I("bolt"), "Plan my workout</span><span><small>").concat(p.entries.length, " exercises · ~").concat(p.entries.length ? A.minutes(p.seconds) : 0, " min</small>").concat(I("arrow"), '</span></button></div></section></div>\n  <aside class="stack dashboard-side"><section class="card"><div class="between"><h3>Your week</h3><span class="badge">').concat(A.date(start, { month: "short", day: "numeric" }), '</span></div><p class="muted" style="font-size:10px;margin-top:6px">Consistency is the real personal record.</p><div class="week-days">').concat(weekdays, '</div><hr class="card-rule"><div class="week-summary"><div class="symbol">').concat(I("chart", "sm"), "</div><div><strong>").concat(thisWeek ? thisWeek + " session" + (thisWeek === 1 ? "" : "s") + " in the bank." : "A fresh week. A fresh start.", "</strong><p>").concat(thisWeek ? "Keep showing up for yourself." : "Your first session starts right here.", '</p></div></div></section>\n  <section class="card pair-card"><span class="badge purple">').concat(I("layers", "sm"), ' SMART SUPERSETS</span><h3 style="margin-top:14px">Less waiting.<br>More working.</h3><p class="muted" style="font-size:10px;margin-top:10px">Pair compatible exercises. Keep the heavy lifts first. Make every minute count.</p><div class="pair-visual">').concat(pairEntries ? pairEntries.map((en, i) => '<div class="pair-ex"><span class="pair-letter">'.concat("ABC"[i], "</span><span>").concat(h(E.ex(s, en.exerciseId).name), "</span></div>").concat(i < pairEntries.length - 1 ? '<div class="pair-line"></div>' : "")).join("") : '<div class="pair-ex">' + I("shield", "sm") + "Your selected exercises stay solo.</div>", '</div><div class="saving">').concat(I("clock", "sm")).concat(p.savedSeconds ? "~" + A.minutes(p.savedSeconds) + " min saved with this selection" : "Only pairings you allow. No shortcuts.", '</div></section>\n  <section class="card quote-card"><p>“The goal isn’t to lift more than someone else. It’s to do a little more than last time.”</p><small>The progressive overload principle</small></section></aside></div>');
  };
  A.pages.session = () => {
    const s = A.s();
    if (!s.session) return A.ui.planned ? renderPlan() : header("Ready when you are.", "Build today’s workout from your own routine.", "", "THE TRAINING FLOOR") + A.empty("workout", "One plan. One set at a time.", "Select your muscle blocks, set an optional time budget, and let Forge arrange your session.", '<button class="btn primary" data-action="nav" data-route="today">Choose today’s focus '.concat(I("arrow"), "</button>"));
    const session = s.session, t = session.queue[0], pending = session.records.find((r) => r.id === session.pendingLogId);
    const completed = session.records.filter((r) => !r.warmup).length, total = completed + session.queue.filter((r) => !r.warmup).length;
    const timer = session.timer;
    const seconds = timer ? Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1e3)) : 0;
    let main = "";
    if (timer) {
      const e = t ? E.ex(s, t.exerciseId) : null;
      main += '<section class="card timer-card"><div class="between"><span class="badge orange">'.concat(I("timer", "sm"), " ").concat(timer.kind === "transition" ? "TRANSITION" : timer.kind === "warmup" ? "WARM-UP REST" : "REST IS RUNNING", '</span><span class="soft" style="font-size:9px">Starts at the tap. Always.</span></div><div class="timer-main"><div class="timer-dial"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" fill="none" stroke="#ff795b12" stroke-width="4"/><circle id="timer-ring" cx="60" cy="60" r="51" fill="none" stroke="#ff795b" stroke-width="4" stroke-linecap="round" stroke-dasharray="320.44" stroke-dashoffset="').concat(320.44 * (1 - Math.min(1, seconds / Math.max(timer.total, 1))), '"/></svg><div class="timer-readout"><strong id="timer-text">').concat(A.time(seconds), "</strong><small>").concat(timer.kind === "transition" ? "switch stations" : "breathe. reset.", '</small></div></div><div class="timer-next"><div class="eyebrow">').concat(e ? "UP NEXT" : "LAST SET COMPLETE", "</div><h3>").concat(e ? h(e.name) : "Finish strong.", "</h3><p>").concat(e ? h(A.load(e, t.weight, t.reps)) : "Confirm your log, then COMMIT.", '</p><small class="soft">').concat(t ? "Set " + t.setIndex + " of " + t.sets : "", '</small></div></div><div class="timer-controls"><button class="btn ghost" data-action="timer-adjust" data-delta="-15">−15 sec</button><button class="btn ghost" data-action="timer-adjust" data-delta="15">+15 sec</button><button class="btn secondary" data-action="timer-skip">Skip rest ').concat(I("skip", "sm"), "</button></div></section>");
    }
    const work = session.workTimer;
    if (work) {
      const we = E.ex(s, work.exerciseId), wt = session.queue[0];
      const left = Math.max(0, Math.ceil((work.deadline - Date.now()) / 1e3));
      main += '<section class="card timer-card work-timer"><div class="between"><span class="badge green">'.concat(I("timer", "sm"), " TIMED WORK · ").concat(work.total, ' SEC TARGET</span><span class="soft" style="font-size:9px">Keep holding</span></div><div class="timer-main"><div class="timer-dial"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" fill="none" stroke="#b8d98b1a" stroke-width="4"/><circle id="work-timer-ring" cx="60" cy="60" r="51" fill="none" stroke="#b8d98b" stroke-width="4" stroke-linecap="round" stroke-dasharray="320.44" stroke-dashoffset="').concat(320.44 * (1 - Math.min(1, left / Math.max(work.total, 1))), '"/></svg><div class="timer-readout"><strong id="work-timer-text">').concat(A.time(left), "</strong><small>of ").concat(work.total, ' sec</small></div></div><div class="timer-next"><div class="eyebrow">TIMED EXERCISE</div><h3>').concat(we ? h(we.name) : "Hold", "</h3><p>").concat(wt && we ? h(A.load(we, wt.weight, work.total)) : "Hold the target position", '</p><small class="soft">Rest starts when this hold ends.</small></div></div><div class="timer-controls"><button class="btn secondary" data-action="work-finish">Finish early ').concat(I("check", "sm"), '</button><button class="btn ghost" data-action="work-cancel">Cancel timer ').concat(I("close", "sm"), '</button></div><p class="form-hint text-center">Finish early logs the seconds you actually held. Cancelling records no set.</p></section>');
    }
    if (pending) {
      const e = E.ex(s, pending.exerciseId);
      main += '<section class="card log-panel" id="log-panel"><div class="between"><div><span class="eyebrow purple">'.concat(pending.warmup ? "WARM-UP LOG" : "LOG THIS SET", '</span><h3 style="margin-top:6px">').concat(h(e.name), ' <span class="soft">· ').concat(pending.setIndex, '</span></h3></div><span class="badge purple">').concat(timer ? "DURING YOUR REST" : "ONE TAP TO CONFIRM", "</span></div>").concat(pending.early ? '<div class="notice">'.concat(I("info", "sm"), " Ended early: held <b>").concat(pending.reps, "</b> of ").concat(pending.plannedReps, " seconds. Edit the seconds below if needed.</div>") : "", '<div class="log-grid"><label><span class="field-label">').concat(e.type === "timed" && !pending.warmup ? "Seconds completed" : "Reps done", '</span><input id="log-reps" type="number" min="0" max="3600" step="1" inputmode="numeric" value="').concat(pending.reps, '"></label><label><span class="field-label">').concat(e.equipment === "bodyweight" ? "Added weight" : "Weight used", " · kg").concat(e.equipment === "dumbbell" ? " / hand" : "", '</span><input id="log-weight" type="number" min="0" max="1000" step=".25" inputmode="decimal" value="').concat(pending.weight, '"></label></div>').concat(s.settings.effort && !pending.warmup ? '<div class="effort-row"><small>Reps left in the tank <span class="soft">(optional)</span></small><div class="rir-buttons">'.concat([0, 1, 2, 3].map((v) => '<button class="rir '.concat(pending.rir === v ? "active" : "", '" data-action="set-rir" data-value="').concat(v, '">').concat(v === 3 ? "3+" : v, "</button>")).join(""), "</div></div>") : "").concat(!pending.warmup && e.type === "bodyweight" ? '<label class="check-label"><input id="log-failed" type="checkbox" '.concat(pending.failed ? "checked" : "", '>Attempted but failed <span class="soft">(auto if below ').concat(e.min, ")</span></label>") : "", '<textarea id="log-note" placeholder="Set note · pain, form, energy…" aria-label="Set note">').concat(h(pending.note), '</textarea><button class="btn secondary full" data-action="confirm-set">').concat(I("check"), 'Confirm set</button><p class="form-hint text-center">').concat(timer ? "Your timer is already running. Logging never delays it." : "Prefilled with your target. Edit only what changed.", "</p></section>");
    }
    if (t) {
      const e = E.ex(s, t.exerciseId), last = E.lastRecords(s, e.id).find((r) => r.setIndex === t.setIndex);
      const note = e.note;
      main += '<section class="card active-exercise"><div class="between"><span class="badge '.concat(t.warmup ? "yellow" : t.kind === "straight" ? "" : "purple", '">').concat(t.warmup ? "WARM-UP RAMP" : t.kind === "superset" ? "SUPERSET" : t.kind === "triple" ? "TRIPLE SET" : "STRAIGHT SET", '</span><span class="muted" style="font-size:11px">Set <b>').concat(t.setIndex, "</b> / ").concat(t.sets, "</span></div><h2>").concat(h(e.name), '</h2><div class="exercise-meta">').concat(h(e.equipmentTag || (e.equipment === "bodyweight" ? "Bodyweight" : e.equipment.charAt(0).toUpperCase() + e.equipment.slice(1))), " · ").concat(t.warmup ? "Warm-ups never affect progression" : e.min + "–" + e.max + (e.type === "timed" ? " seconds" : " reps") + " · " + E.rest(s, e) + " sec rest").concat(e.equipment === "dumbbell" ? " · kg per hand" : "", "</div>").concat(note ? '<div class="notice info">'.concat(I("note", "sm"), " ").concat(h(note), "</div>") : "", '<div class="target-display">').concat(e.equipment === "bodyweight" && t.weight === 0 ? '<span class="value" style="font-size:30px">Bodyweight</span>' : '<span class="value">'.concat(e.equipment === "bodyweight" ? "+" : "").concat(A.kg(t.weight), '<span class="unit">kg').concat(e.equipment === "dumbbell" ? " / hand" : "", "</span></span>"), '<span class="times">×</span><span class="value">').concat(t.reps, '<span class="unit">').concat(e.type === "timed" && !t.warmup ? "sec" : "reps", "</span></span></div>").concat(e.type === "timed" && !t.warmup ? '<div class="notice info">'.concat(I("clock", "sm"), " Target duration <b>").concat(t.reps, " seconds</b>. The app runs the countdown, alerts you at zero and logs the actual hold.</div>") : "").concat(e.type === "bodyweight" && ["pull-ups", "dips"].includes(e.id) ? '<p class="form-hint">Total load: '.concat(E.bodyweight(s) ? A.kg(E.bodyweight(s) + t.weight) + " kg (body weight + added load)" : "log your body weight to see total load", ".</p>") : "", '<div class="last-set"><span class="eyebrow" style="font-size:8px;display:block;margin-bottom:5px">LAST SESSION · SET ').concat(t.setIndex, "</span>").concat(last && !t.warmup ? "<strong>".concat(h(A.load(e, last.weight, last.reps)), "</strong>").concat(last.rir !== null ? " · " + last.rir + " RIR" : "") : "No previous working set. Start conservatively.", "</div>").concat(e.type === "timed" && !t.warmup ? '<button class="btn primary full jumbo" data-action="work-start" '.concat(timer || pending || work ? "disabled" : "", ">").concat(I("timer"), " Start ").concat(t.reps, '-second timer <span style="font-size:11px;font-weight:500;margin-left:auto">').concat(work ? "Timer is running" : timer ? "Rest is running" : pending ? "Confirm your last set" : "Countdown, alert, then log", "</span></button>") : '<button class="btn primary full jumbo" data-action="set-done" '.concat(timer || pending || work ? "disabled" : "", ">").concat(I("check"), ' Set done <span style="font-size:11px;font-weight:500;margin-left:auto">').concat(timer ? "Rest is running" : pending ? "Confirm your last set" : t.transition ? "Next exercise · " + t.restAfter + "s" : "Start " + A.time(t.restAfter) + " rest", "</span></button>"), '<div class="set-actions"><button class="link-btn" data-action="unavailable" data-entry="').concat(t.entryId, '">').concat(I("swap", "sm"), 'Unavailable today</button><button class="link-btn" data-action="skip-exercise" data-entry="').concat(t.entryId, '">').concat(I("skip", "sm"), "Skip today</button></div></section>");
    } else if (!pending) {
      main += '<section class="card session-complete"><div class="success-emblem">'.concat(I("check", "lg"), '</div><span class="eyebrow green">WORK DONE. PROGRESS EARNED.</span><h2 style="margin-top:12px">That’s a wrap.</h2><p>').concat(completed, ' working sets logged. Finish and save your workout to review your next targets.</p><textarea id="finish-note" placeholder="Session note · sleep, mood, how it felt…" aria-label="Session note">').concat(h(session.note), '</textarea><button class="btn primary full jumbo" data-action="commit" style="margin-top:16px">COMMIT ').concat(I("check"), '<span style="font-size:11px;font-weight:500">Finish & save workout</span></button></section>');
    }
    const queue = session.queue.slice(0, 7).map((r, i) => {
      const e = E.ex(s, r.exerciseId);
      return '<div class="queue-row '.concat(i === 0 ? "current" : "", '"><div class="exercise-num">').concat(i === 0 ? I("arrow", "sm") : i + 1, '</div><div class="grow"><strong>').concat(h(e.name), "</strong><small>").concat(r.warmup ? "Warm-up" : "Set " + r.setIndex + " / " + r.sets, " · ").concat(h(A.load(e, r.weight, r.reps)), "</small></div></div>");
    }).join("");
    const done = session.records.slice(-6).reverse().map((r) => '<div class="completed-row">'.concat(I(r.confirmed ? "check" : "edit", "sm"), '<div class="grow">').concat(h(E.ex(s, r.exerciseId).name), " <small>· ").concat(r.warmup ? "warm-up" : r.setIndex, "</small></div><span>").concat(A.kg(r.weight), " × ").concat(r.reps).concat(E.ex(s, r.exerciseId).type === "timed" ? "s" : "", "</span></div>")).join("");
    return header("Your only job: the next set.", "Targets ready. Timer ready. You’ve got this.", '<button class="icon-btn" data-action="undo" '.concat(!session.records.length ? "disabled" : "", ' aria-label="Undo last set">').concat(I("undo"), "</button>"), "WORKOUT IN PROGRESS") + '<div class="session-progress"><div class="between"><span class="muted">'.concat(completed, " / ").concat(total, ' working sets</span><span class="soft">').concat(A.actualMinutes((Date.now() - session.startedAt) / 1e3), " min elapsed · ~").concat(A.minutes(session.estimateSeconds), ' min planned</span></div><div class="progress-bar"><i style="width:').concat(total ? completed / total * 100 : 100, '%"></i></div></div><div class="layout-two"><div class="stack">').concat(main, '</div><aside class="stack side-stack"><section class="card"><div class="between"><h3>The road ahead</h3><span class="badge">').concat(session.queue.length, ' SETS</span></div><div style="margin-top:13px">').concat(queue || '<p class="muted" style="font-size:11px;margin-top:20px">All sets complete. Time to COMMIT.</p>', "</div>").concat(session.queue.length > 7 ? '<p class="form-hint">+ '.concat(session.queue.length - 7, " more sets in your plan</p>") : "", "</section>").concat(session.records.length ? '<section class="card"><h3>In the bank</h3><div style="margin-top:12px">'.concat(done, '</div><button class="link-btn" data-action="undo">').concat(I("undo", "sm"), "Undo last set</button></section>") : "", '<section class="card"><button class="btn ghost full" data-action="session-note">').concat(I("note", "sm"), 'Session notes</button><button class="link-btn" data-action="end-early" style="margin-top:11px">Finish early & save completed sets</button><button class="link-btn danger-text" data-action="discard-session" style="display:flex;font-size:10px">Discard this session without saving</button></section></aside></div>');
  };
  function renderPlan() {
    const s = A.s(), p = A.ui.planned;
    const list = p.groups.map((group, i) => '<section class="card plan-group"><div class="plan-group-head"><span>'.concat(group.length > 1 ? I("layers", "sm") + " " + (group.length === 3 ? "TRIPLE SET" : "SUPERSET") : I("workout", "sm") + " STRAIGHT SET", " ").concat(String(i + 1).padStart(2, "0"), "</span><span>").concat(Math.max(...group.map((id) => E.rest(s, E.ex(s, p.entries.find((en) => en.id === id).exerciseId)))), " SEC REST</span></div>").concat(group.map((id, j) => {
      const en = p.entries.find((e2) => e2.id === id), e = E.ex(s, en.exerciseId);
      return '<div class="plan-ex-row"><div class="exercise-num">'.concat(group.length > 1 ? "ABC"[j] : I("workout", "sm"), '</div><div class="grow"><h4>').concat(h(e.name), " ").concat(e.compound ? '<span class="badge orange" style="font-size:8px">COMPOUND</span>' : "", "</h4><small>").concat(en.sets, " sets · ").concat(e.min, "–").concat(e.max).concat(e.type === "timed" ? " sec" : " reps").concat(s.settings.warmups && e.warmup ? " + 3 warm-ups" : "").concat(e.equipment === "dumbbell" ? " · per hand" : "", "</small>").concat(e.note ? '<p class="form-hint">'.concat(I("note", "sm"), " ").concat(h(e.note), "</p>") : "", '</div><div class="text-right"><div class="load">').concat(h(A.load(e, en.targetWeight, en.targetReps)), "</div>").concat(en.manualTarget ? '<span class="badge orange">MANUAL</span> ' : "", '<button class="link-btn" data-action="target-edit" data-id="').concat(e.id, '" style="font-size:9px">Edit target ').concat(I("edit", "sm"), "</button></div></div>");
    }).join(""), "</section>")).join("");
    return header("Your session, streamlined.", "Heavy lifts first. Compatible supersets. Nothing left to guess.", '<button class="btn ghost sm" data-action="nav" data-route="today">'.concat(I("left", "sm"), "Change focus</button>"), "THE PLAN") + '<div class="layout-two"><div class="stack"><div class="metrics">'.concat(A.metric("clock", A.minutes(p.seconds), "Estimated duration", "min")).concat(A.metric("layers", p.workingSets, "Working sets", "sets")).concat(A.metric("bolt", p.savedSeconds ? A.minutes(p.savedSeconds) : 0, "Planned time saved", "min"), "</div>").concat(p.overBudget ? '<div class="notice">Your final compound alone exceeds this budget. It is kept rather than silently dropping the entire workout.</div>' : "").concat(p.dropped.length ? '<div class="notice info">Time budget: '.concat(p.dropped.map((id) => h(E.ex(s, id).name)).join(", "), " left out today. No progression penalty.</div>") : "", '<div class="plan-list">').concat(list, '</div></div><aside class="stack side-stack"><section class="card"><span class="eyebrow accent">TODAY’S FOCUS</span><h3 style="margin-top:12px">').concat(s.settings.selectedBlocks.map((id) => {
      var _a;
      return (_a = A.block(id)) == null ? void 0 : _a.short;
    }).filter(Boolean).join(" + "), '</h3><div class="summary-values"><div class="summary-line"><span>Exercises</span><strong>').concat(p.entries.length, '</strong></div><div class="summary-line"><span>Supersets / triples</span><strong>').concat(p.groups.filter((g) => g.length > 1).length, '</strong></div><div class="summary-line"><span>Warm-up ramp</span><strong>').concat(s.settings.warmups ? "On" : "Off", '</strong></div><div class="summary-line"><span>Without supersets</span><strong>~').concat(A.minutes(p.straightSeconds), ' min</strong></div><div class="summary-line"><span>Your plan</span><strong class="accent">~').concat(A.minutes(p.seconds), ' min</strong></div></div><button class="btn primary full jumbo" data-action="start-workout">Let’s get to work ').concat(I("arrow"), '</button><p class="form-hint text-center">Autosaved after every set. Always resumable.</p></section><div class="notice info">').concat(I("info", "sm"), ' Superset: A → B → rest. Every pairing follows your editable rules. Time is an estimate, not a promise.</div><div class="notice">').concat(I("shield", "sm"), " Starting loads are suggestions, not personalized assessments. Use a weight you can move with control.</div></aside></div>");
  }
  A.pages.progress = () => {
    const s = A.s(), id = A.ui.progressExercise, e = E.ex(s, id) || s.exercises[0], st = E.stats(s, e.id), volume = E.weeklyVolume(s), stalls = E.stalled(s);
    const sug = E.outstandingSuggestions(s);
    const options = s.exercises.filter((x) => x.active || E.exerciseHistory(s, x.id).length).map((x) => '<option value="'.concat(x.id, '" ').concat(x.id === e.id ? "selected" : "", ">").concat(h(x.name), "</option>")).join("");
    const mode = e.type === "timed" ? "reps" : A.ui.chartMode;
    const pending = sug.length ? '<section class="card"><div class="between"><h3>Raise? / To?</h3><span class="badge orange">'.concat(sug.length, ' TO REVIEW</span></div><p class="card-desc" style="margin:8px 0 0">').concat(sug.filter((x) => x.decision === "deferred").length ? "Deferred items return before your next workout. " : "", "Accept, Reject or Defer each recommendation. Decisions are saved until your next qualifying session.</p>").concat(sug.map((q) => A.recommendationCard(q)).join(""), "</section>") : "";
    const next = s.exercises.filter((x) => x.active && x.primary && (A.ui.previewBlock === "all" || x.block === A.ui.previewBlock)).sort((a, b) => a.order - b.order).map((x) => {
      const t = E.target(s, x);
      return '<div class="next-target"><div class="grow"><strong>'.concat(h(x.name), " ").concat(A.targetFlags(t), "</strong><small>").concat(x.sets, " sets · ").concat(t.configured ? t.manual ? "manual override, saved exactly as entered" : "saved target" : "starting load not confirmed", '</small></div><span class="load">').concat(h(A.load(x, t.weight, t.reps)), '</span><button data-action="target-edit" data-id="').concat(x.id, '" aria-label="Edit ').concat(h(x.name), ' target">').concat(I("edit", "sm"), "</button></div>");
    }).join("");
    const committed = A.ui.lastCommitted ? s.sessions.find((x) => x.id === A.ui.lastCommitted) : null;
    const maxVolume = Math.max(12, ...Object.values(volume));
    return header("Small steps. Stronger you.", "See the work add up, one session at a time.", "", "PROGRESS, NOT PERFECTION") + "".concat(committed ? '<div class="notice success" style="margin-bottom:22px">'.concat(I("check", "sm"), " <b>COMMITTED.</b> ").concat(committed.records.filter((r) => !r.warmup).length, " working sets saved · ").concat(A.actualMinutes(committed.durationSeconds), " min actual / ~").concat(A.minutes(committed.estimateSeconds), " min estimated. Review your next targets below.</div>") : "", '<div class="stack">').concat(pending, '<div class="between wrap"><h2>Your lift, over time</h2><select id="progress-exercise" style="max-width:270px;font-size:12px">').concat(options, '</select></div><div class="pr-grid">').concat(A.metric("trophy", st.points.length ? A.kg(st.prWeight) : "—", "Best recorded load", "kg")).concat(A.metric("bolt", st.points.length && e.type !== "timed" ? A.kg(st.pr1rm) : "—", "Best estimated 1RM", "kg")).concat(A.metric("layers", st.points.length ? st.prReps : "—", e.type === "timed" ? "Longest set" : "Best rep count", e.type === "timed" ? "sec" : "reps")).concat(A.metric("chart", st.points.length ? A.kg(st.prVolume) : "—", "Best session volume", e.type === "timed" ? "kg·sec" : "kg·reps"), '</div><div class="settings-grid"><section class="card"><div class="between"><h3>').concat(e.type === "timed" ? "Duration trend" : A.ui.chartMode === "e1rm" ? "Estimated 1RM" : "Load over time", "</h3>").concat(e.type !== "timed" ? '<div class="flex gap-sm"><button class="tab '.concat(A.ui.chartMode === "weight" ? "active" : "", '" data-action="chart-mode" data-value="weight">kg</button><button class="tab ').concat(A.ui.chartMode === "e1rm" ? "active" : "", '" data-action="chart-mode" data-value="e1rm">1RM</button></div>') : "", "</div>").concat(A.chart(st.points, mode), '<p class="form-hint">').concat(e.type === "timed" ? "Seconds on your longest set. Timed holds do not have an estimated 1RM." : "Epley: load × (1 + reps / 30). An estimate, not a tested max.").concat(e.type === "bodyweight" ? " Total load uses the body weight saved with each set." : "", '</p></section><section class="card"><h3>Volume per session</h3>').concat(A.chart(st.points, "volume", "#bba6ff", true), '<p class="form-hint">').concat(e.type === "timed" ? "Recorded kg × seconds." : "Sum of recorded load × reps. Dumbbell load is per hand.", ' Warm-ups excluded.</p></section></div><div class="layout-two"><section class="card"><div class="between"><h3>Weekly muscle balance</h3><span class="badge purple">LAST 7 DAYS</span></div><p class="card-desc" style="margin:8px 0 17px">Completed working sets, by primary muscle. Warm-ups excluded.</p>').concat(Object.entries(volume).map(([name, n]) => '<div class="volume-row"><span>'.concat(h(name), '</span><div class="progress-bar"><i style="width:').concat(n / maxVolume * 100, '%"></i></div><b>').concat(n, "</b></div>")).join(""), '</section><section class="card"><div class="between"><h3>Stalled lifts</h3><span class="badge">').concat(stalls.length, '</span></div><p class="card-desc" style="margin-top:9px">No improvement in the last ').concat(s.settings.stallSessions, " complete sessions.</p>").concat(stalls.length ? stalls.map((x) => '<div class="queue-row"><div class="grow"><strong>'.concat(h(x.name), '</strong><small>Review effort, rest, and load.</small></div><button class="icon-btn" data-action="analyze" data-id="').concat(x.id, '" aria-label="Analyze ').concat(h(x.name), '">').concat(I("arrow", "sm"), "</button></div>")).join("") : '<div class="notice success">'.concat(I("check", "sm"), " ").concat(s.sessions.length ? "Nothing flagged. Keep stacking good sessions." : "Your first sessions establish a baseline.", "</div>"), '</section></div><section class="card"><div class="between wrap"><div><h3>Next session preview</h3><p class="form-hint">Your currently accepted targets. Edit any lift before you train.</p></div><select id="preview-block" style="max-width:180px;font-size:11px"><option value="all">All muscle blocks</option>').concat(A.Seed.blocks.map((b) => '<option value="'.concat(b.id, '" ').concat(A.ui.previewBlock === b.id ? "selected" : "", ">").concat(b.name, "</option>")).join(""), '</select></div><div class="next-targets">').concat(next, "</div></section></div>");
  };
  A.pages.history = () => {
    const s = A.s(), d = A.ui.calendar, y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    const trained = new Set(s.sessions.filter((x) => x.records.some((r) => !r.warmup && r.confirmed)).map((x) => E.localDate(x.endedAt || x.startedAt)));
    let grid = ["M", "T", "W", "T", "F", "S", "S"].map((v) => '<div class="cal-weekday">'.concat(v, "</div>")).join("");
    grid += Array.from({ length: first }, () => "<span></span>").join("");
    for (let i = 1; i <= days; i++) {
      const date = E.localDate(new Date(y, m, i));
      grid += '<button class="cal-day '.concat(trained.has(date) ? "trained" : "", " ").concat(date === E.localDate() ? "today" : "", " ").concat(A.ui.historyDate === date ? "chosen" : "", '" data-action="history-day" data-date="').concat(date, '" aria-label="').concat(date).concat(trained.has(date) ? ", trained" : "", '">').concat(i, "</button>");
    }
    const sessions = [...s.sessions].reverse().filter((x) => !A.ui.historyDate || E.localDate(x.endedAt || x.startedAt) === A.ui.historyDate);
    const rows = sessions.map((x) => {
      const date = new Date(x.endedAt || x.startedAt);
      const sets = x.records.filter((r) => !r.warmup).length;
      return '<button class="history-row" data-action="history-session" data-id="'.concat(x.id, '"><div class="history-date"><b>').concat(date.getDate(), "</b><small>").concat(A.date(date, { month: "short" }), '</small></div><div class="grow"><h4>').concat(x.blocks.map((id) => {
        var _a;
        return (_a = A.block(id)) == null ? void 0 : _a.short;
      }).filter(Boolean).join(" + ") || "Custom workout", "</h4><p>").concat(sets, " working sets · ").concat(x.records.filter((r) => r.warmup).length, " warm-ups · ").concat(A.date(date, { weekday: "short", hour: "2-digit", minute: "2-digit" }), '</p></div><div class="right-time">').concat(A.actualMinutes(x.durationSeconds), " min</div>").concat(I("chevron", "sm"), "</button>");
    }).join("");
    const totalSets = s.sessions.reduce((a, x) => a + x.records.filter((r) => !r.warmup).length, 0);
    return header("Proof you showed up.", "Every session has a story. Yours stays on this device.", "", "YOUR TRAINING LOG") + '<div class="layout-two"><div class="stack"><div class="metrics">'.concat(A.metric("history", s.sessions.length, "Sessions saved", "total")).concat(A.metric("layers", totalSets, "Working sets", "total")).concat(A.metric("fire", E.streak(s), "Training-day streak", "days"), '</div><div class="between"><h2>').concat(A.ui.historyDate ? A.date(A.ui.historyDate + "T12:00:00", { day: "numeric", month: "long" }) : "Session history", "</h2>").concat(A.ui.historyDate ? '<button class="link-btn" data-action="history-clear">Show all sessions</button>' : '<span class="soft" style="font-size:10px">Newest first</span>', "</div>").concat(rows || A.empty("history", A.ui.historyDate ? "No session on this day." : "Your story starts with a set.", A.ui.historyDate ? "Choose another day or show your full history." : "Completed workouts appear here with every set, note, and next-step decision.", '<button class="btn primary" data-action="'.concat(A.ui.historyDate ? "history-clear" : "nav", '" data-route="today">').concat(A.ui.historyDate ? "Show all sessions" : "Plan your first workout", " ").concat(I("arrow", "sm"), "</button>")), '</div><aside class="stack side-stack"><section class="card"><div class="between calendar-header"><h3>').concat(A.date(d, { month: "long", year: "numeric" }), '</h3><div class="flex gap-sm"><button class="icon-btn" data-action="calendar-month" data-delta="-1" aria-label="Previous month">').concat(I("left", "sm"), '</button><button class="icon-btn" data-action="calendar-month" data-delta="1" aria-label="Next month">').concat(I("chevron", "sm"), '</button></div></div><div class="calendar-grid">').concat(grid, '</div><hr class="card-rule"><div class="flex" style="font-size:10px;color:var(--muted)"><span class="dot accent"></span>Workout saved <span class="soft" style="margin-left:auto">Tap a day to filter</span></div></section><section class="card"><div class="between"><h3>Body weight</h3><button class="icon-btn" data-action="bodyweight" aria-label="Log body weight">').concat(I("plus", "sm"), '</button></div><p class="card-desc" style="margin-top:7px">A weekly check-in for total-load tracking.</p>').concat(s.bodyweights.length ? [...s.bodyweights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((b) => '<div class="summary-line" style="padding:9px 0"><span>'.concat(A.date(b.date + "T12:00:00"), "</span><strong>").concat(A.kg(b.weight), " kg</strong></div>")).join("") : '<div class="notice info">Log your weight to include it in Pull Up and Dip loads.</div>', "</section></aside></div>");
  };
  A.pages.library = () => {
    const s = A.s(), list = s.exercises.filter((e) => (A.ui.showArchived || e.active) && (A.ui.showSubs || e.primary) && (A.ui.libraryBlock === "all" || e.block === A.ui.libraryBlock) && e.name.toLowerCase().includes(A.ui.search.toLowerCase())).sort((a, b) => a.order - b.order);
    const tabs = ["all", ...A.Seed.blocks.map((b) => b.id)].map((id) => '<button class="tab '.concat(A.ui.libraryBlock === id ? "active" : "", '" data-action="library-filter" data-id="').concat(id, '">').concat(id === "all" ? "All exercises" : A.block(id).short, "</button>")).join("");
    const cards = list.map((e) => {
      const b = A.block(e.block), t = E.target(s, e);
      return '<section class="card exercise-card"><div class="between"><span class="badge" style="color:'.concat((b == null ? void 0 : b.color) || "#aaa", '">').concat(h(e.muscle), '</span><button class="icon-btn" style="height:29px;width:29px;border:0" data-action="analyze" data-id="').concat(e.id, '" aria-label="Analyze ').concat(h(e.name), '">').concat(I("chart", "sm"), "</button></div><h3>").concat(h(e.name)).concat(!e.active ? ' <span class="soft">(archived)</span>' : "", '</h3><div class="tags"><span>').concat(e.sets, " sets</span><span>").concat(e.min, "–").concat(e.max, " ").concat(e.type === "timed" ? "sec" : "reps", "</span><span>").concat(h(e.equipmentTag || e.equipment), "</span><span>").concat(E.rest(s, e), "s rest</span>").concat(!e.primary ? "<span>substitute</span>" : "", '</div><div class="exercise-card-footer"><div><small>Next target</small><strong style="display:block">').concat(t.configured ? h(A.load(e, t.weight, t.reps)) : "Set starting load", "</strong>").concat(A.targetFlags(t), '</div><button class="btn ghost sm" data-action="exercise-edit" data-id="').concat(e.id, '">').concat(I("edit", "sm"), 'Edit</button></div><div class="reorder-buttons"><button data-action="exercise-reorder" data-id="').concat(e.id, '" data-delta="-1" aria-label="Move ').concat(h(e.name), ' earlier">↑ Earlier</button><button data-action="exercise-reorder" data-id="').concat(e.id, '" data-delta="1" aria-label="Move ').concat(h(e.name), ' later">↓ Later</button></div></section>');
    }).join("");
    return header("Your routine. Your rules.", "Every exercise, target, substitute, and pairing is editable.", '<button class="btn primary sm" data-action="exercise-add">'.concat(I("plus", "sm"), "Add exercise</button>"), "THE EXERCISE LIBRARY") + '<div class="section-tabs">'.concat(tabs, '</div><div class="library-tools"><div class="search-wrap">').concat(I("search"), '<input id="exercise-search" type="search" placeholder="Find an exercise…" value="').concat(h(A.ui.search), '" aria-label="Search exercises"></div><label class="check-label"><input type="checkbox" id="show-subs" ').concat(A.ui.showSubs ? "checked" : "", '>Substitutes</label><label class="check-label"><input type="checkbox" id="show-archived" ').concat(A.ui.showArchived ? "checked" : "", '>Archived</label><span class="soft" style="font-size:10px;margin-left:auto">').concat(list.length, ' exercises</span></div><div class="library-grid">').concat(cards, "</div>").concat(!list.length ? A.empty("search", "No exercises found.", "Try another name, or include substitutes and archived exercises.") : "");
  };
  A.pages.settings = () => {
    const s = A.s(), cfg = s.settings, permissions = A.Store.permissions();
    const eb = A.Backup ? A.Backup.getStatus() : { enabled: false, recipient: "", endpointUrl: "", hasToken: false, includeHistory: false, pendingCount: 0, lastSuccessAt: 0, lastError: "" };
    const lastBackupText = eb.lastSuccessAt ? A.date(eb.lastSuccessAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Never sent yet";
    const queueStateText = eb.pendingCount > 0 ? eb.pendingCount + " queued" + (eb.lastError ? " · waiting to retry" : "") : eb.lastError ? "Last attempt failed" : "Idle · up to date";
    const emailCard = '<section class="card" id="email-backup-card"><div class="between wrap"><div class="card-title" style="margin-bottom:0">'.concat(I("mail"), '<h3>Email target backups</h3></div><button class="link-btn" data-action="email-backup-guide">Setup guide ').concat(I("arrow", "sm"), '</button></div><p class="card-desc" style="margin-top:8px">Automatically email a versioned JSON backup of your exercise targets to your Gmail after every committed workout via your own Google Apps Script.</p><div class="summary-values" style="margin-bottom:14px"><div class="summary-line"><span>Auto-backup</span><strong id="email-backup-status-mode">').concat(eb.enabled ? "Enabled" : "Off", '</strong></div><div class="summary-line"><span>Last successful backup</span><strong id="email-backup-last-success">').concat(h(lastBackupText), '</strong></div><div class="summary-line"><span>Queue status</span><strong id="email-backup-queue-status">').concat(h(queueStateText), "</strong></div></div>").concat(eb.lastError ? '<div class="notice" id="email-backup-error" style="margin-bottom:14px;overflow-wrap:anywhere">'.concat(h(eb.lastError), "</div>") : "", '<div class="stack" style="gap:12px"><label class="check-label"><input type="checkbox" id="email-backup-enabled" ').concat(eb.enabled ? "checked" : "", '>Auto-email after every committed workout</label><label class="check-label"><input type="checkbox" id="email-backup-history" ').concat(eb.includeHistory ? "checked" : "", '>Include workout session history in email backup</label><label style="display:block;min-width:0"><span class="field-label">Recipient Gmail address</span><input type="email" id="email-backup-recipient" value="').concat(h(eb.recipient), '" maxlength="254" placeholder="you@gmail.com" autocomplete="off"></label><label style="display:block;min-width:0"><span class="field-label">Apps Script Web App URL (https://)</span><input type="url" id="email-backup-url" value="').concat(h(eb.endpointUrl), '" maxlength="2048" placeholder="https://script.google.com/macros/s/.../exec" autocomplete="off"></label><label style="display:block;min-width:0"><span class="field-label">Shared secret token</span><input type="password" id="email-backup-token" value="" maxlength="512" placeholder="').concat(eb.hasToken ? "Saved on device · enter new token to replace" : "Minimum 8 characters", '" autocomplete="new-password"></label></div><div class="setting-save" style="margin-top:14px"><button class="btn secondary sm full" data-action="save-email-backup">Save email settings ').concat(I("check", "sm"), '</button></div><div class="backup-buttons" style="margin-top:10px"><button class="btn ghost" data-action="email-backup-test">Test email</button><button class="btn secondary" data-action="email-backup-send-now">Send backup now</button>').concat(eb.pendingCount > 0 || eb.lastError ? '<button class="btn ghost" data-action="email-backup-retry">Retry ('.concat(eb.pendingCount, ")</button>") : "", '</div><hr class="card-rule"><div class="stack" style="gap:8px"><div><strong>Target-only JSON backup</strong><p class="form-hint" style="margin:4px 0 0">Restores manual &amp; automatic exercise targets by ID (after saving a safety snapshot) without overwriting workout history or app settings.</p></div><div class="backup-buttons"><button class="btn ghost" data-action="export-target-backup">').concat(I("download", "sm"), 'Export targets</button><button class="btn ghost" data-action="import-target-backup">').concat(I("upload", "sm"), "Restore targets</button></div></div></section>");
    const num = (id, label, desc, min, max) => '<div class="setting-row"><div><strong>'.concat(label, "</strong><small>").concat(desc, '</small></div><input type="number" id="setting-').concat(id, '" value="').concat(cfg[id], '" min="').concat(min, '" max="').concat(max, '" inputmode="numeric" aria-label="').concat(label, '"></div>');
    return header("Set it up your way.", "Built for your equipment, your schedule, and your next rep.", "", "THE DETAILS THAT MATTER") + '<div class="settings-grid"><div class="stack"><section class="card"><div class="card-title">'.concat(I("timer"), '<h3>Rest & transitions</h3></div><p class="card-desc">Heavy 6–10-rep lifts default to 150 seconds. Each exercise can override this global default.</p>').concat(num("rest", "Default rest", "Seconds · used without an exercise override", 0, 1800)).concat(num("transition", "Superset transition", "Seconds between exercises A and B", 0, 120)).concat(num("warmupRest", "Warm-up rest", "Seconds after each ramp set", 0, 300), '<div class="setting-save"><button class="btn secondary sm" data-action="save-timers">Save timer defaults ').concat(I("check", "sm"), "</button></div>").concat(A.switch("sound", "Completion sound", "A short two-tone cue when your timer ends.")).concat(A.switch("vibrate", "Completion vibration", "Feel the cue without watching the screen.")).concat(A.switch("keepAwake", "Keep screen awake", "On while a session is active and Forge is open."), '<button class="link-btn" data-action="test-alert">').concat(I("bell", "sm"), 'Test completion alert</button></section><section class="card"><div class="card-title">').concat(I("layers"), '<h3>Training preferences</h3></div><p class="card-desc">Small details that keep the session moving.</p>').concat(A.switch("warmups", "Warm-up ramps", "3 loadable ramp sets before the five main compounds.")).concat(A.switch("triples", "Allow triple sets", "Only if every pair in the triple is compatible.")).concat(A.switch("effort", "Optional effort rating", "Log 0, 1, 2, or 3+ reps left after a working set.")).concat(num("safeJump", "Safe-jump cap", "Maximum suggested increase in percent", 1, 100)).concat(num("stallSessions", "Stall window", "Complete sessions with no improvement", 2, 20), '<div class="setting-save"><button class="btn secondary sm" data-action="save-progression">Save progression preferences</button></div></section><section class="card"><div class="card-title">').concat(I("swap"), '<h3>Pairing rules</h3></div><p class="card-desc">Forge follows your table, not guesses about muscles. Substitutes inherit their source exercise’s group. Deadlift, Squats, and Farmer Carries remain solo.</p><button class="btn ghost full" data-action="pairing">').concat(I("layers", "sm"), 'Edit allowed pairings</button></section></div><div class="stack"><section class="card"><div class="card-title">').concat(I("workout"), '<h3>Your loadable weights</h3></div><p class="card-desc">Every target rounds to weights you actually have. Dumbbell weights are per hand; barbell plates are entered as pairs.</p><div class="summary-values"><div class="summary-line"><span>Bar weight</span><strong>').concat(A.kg(cfg.barWeight), ' kg</strong></div><div class="summary-line"><span>Plate denominations</span><strong>').concat(cfg.plates.length, '</strong></div><div class="summary-line"><span>Dumbbell options</span><strong>').concat(cfg.dumbbells.length, '</strong></div><div class="summary-line"><span>Cable stack options</span><strong>').concat(cfg.cables.length, '</strong></div></div><button class="btn ghost full" data-action="equipment">').concat(I("edit", "sm"), 'Configure equipment</button></section><section class="card"><div class="card-title">').concat(I("bell"), '<h3>Training reminders</h3></div><p class="card-desc">Optional local notifications. No messages, no server. ').concat(A.Store.native ? "" : "Android APK required for reliable reminders.", '</p><div class="reminder-days">').concat([1, 2, 3, 4, 5, 6, 0].map((d, i) => '<button class="reminder-day '.concat(cfg.reminders.days.includes(d) ? "selected" : "", '" data-action="reminder-day" data-day="').concat(d, '" aria-label="').concat(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i], '">').concat(["M", "T", "W", "T", "F", "S", "S"][i], "</button>")).join(""), '</div><label class="field-label" for="reminder-time">Local time</label><input type="time" id="reminder-time" value="').concat(cfg.reminders.time, '"><p class="form-hint">').concat(cfg.reminders.days.length ? cfg.reminders.days.length + " day(s) selected." : "Off. Select a day to enable.", '</p></section><section class="card"><div class="card-title">').concat(I("shield"), '<h3>Background readiness</h3></div><p class="card-desc">').concat(A.Store.native ? "A native foreground timer and wake lock keep countdowns running with the screen off. An exact alarm is a process-kill fallback." : "This browser is an interactive preview. Install the APK for native screen-off timers, sound, vibration, and scheduled reminders.", '</p><div class="setting-row"><div><strong>Notifications</strong><small>').concat(permissions.notifications ? "Allowed" : "Allow for timer status and reminders", '</small></div><button class="btn ghost sm" data-action="notification-permission">').concat(permissions.notifications ? "Review" : "Allow", '</button></div><div class="setting-row"><div><strong>Exact alarm fallback</strong><small>').concat(permissions.exact ? "Allowed" : "Recommended for timer recovery if Android kills the app", '</small></div><button class="btn ghost sm" data-action="alarm-permission">').concat(permissions.exact ? "Review" : "Allow", '</button></div><p class="form-hint">Android “Force stop” disables timers and reminders. Some manufacturers require unrestricted battery use; test one timer with the screen off.</p></section>').concat(emailCard, '<section class="card"><div class="card-title">').concat(I("download"), '<h3>Backup & restore</h3></div><p class="card-desc">Your entire workspace in one JSON file: exercises, settings, targets, every set, and your active session. Keep a copy somewhere safe.</p><div class="backup-buttons"><button class="btn secondary" data-action="export">').concat(I("download", "sm"), 'Export JSON</button><button class="btn ghost" data-action="import">').concat(I("upload", "sm"), 'Restore JSON</button></div><hr class="card-rule"><div class="between"><div class="grow"><strong>Previous workspace</strong><small>The state saved just before your latest save, kept on this device only.</small></div><button class="btn ghost sm" data-action="recover-previous">').concat(I("undo", "sm"), 'Inspect</button></div></section><section class="card"><div class="card-title">').concat(I("info"), '<h3>Forge 1.0</h3></div><p class="card-desc">Personal-use training. No login, advertising, or analytics. Android stores data in private SQLite with optional HTTPS-only target backup to your own Apps Script.</p><button class="link-btn" data-action="help">How progression works ').concat(I("arrow", "sm"), "</button></section></div></div>");
  };
})(window);
(function(root) {
  "use strict";
  const A = root.ForgeApp, E = A.E, h = A.escape, I = A.icon;
  const close = '<button class="btn ghost" data-action="close-modal">Cancel</button>';
  A.confirm = (title, text, action, label = "Confirm", data = {}) => A.dialog("confirm", title, '<p class="intro">'.concat(text, "</p>"), close + '<button class="btn primary" data-action="confirm-dialog">'.concat(label, "</button>"), __spreadValues({ action }, data));
  A.openStarts = (ids, purpose = "plan", entryId = null) => {
    const s = A.s();
    ids = [...new Set(ids)];
    A.dialog("starts", "Find your starting point.", '<p class="intro">Enter a comfortable working load for each exercise. Unknown? Use conservative starts, then check them against your ability and equipment. Dumbbells are kg <b>per hand</b>; barbells include the bar.</p><button class="btn ghost full" data-action="conservative-starts">Unknown · suggest conservative starts '.concat(I("bolt", "sm"), '</button><div style="margin-top:12px">').concat(ids.map((id) => {
      var _a;
      const e = E.ex(s, id), t = E.target(s, e);
      return '<div class="setup-row"><div><strong>'.concat(h(e.name), "</strong><small>").concat(h(e.equipment), " · ").concat(e.min, "–").concat(e.max, " ").concat(e.type === "timed" ? "sec" : "reps", '</small></div><div class="input-unit"><input class="start-weight" data-id="').concat(id, '" type="number" min="0" max="1000" step=".25" inputmode="decimal" placeholder="?" value="').concat((_a = s.targets[id].weight) != null ? _a : "", '" aria-label="').concat(h(e.name), ' starting weight"><span>kg</span></div></div>');
    }).join(""), '</div><p class="form-hint">Starting loads you type are saved exactly as entered. “Suggest conservative starts” fills loads that already round to your equipment. You can change them at any time. An empty bar may be the lightest available warm-up.</p>'), close + '<button class="btn primary" data-action="save-starts">Save starting weights ' + I("arrow", "sm") + "</button>", { ids, purpose, entryId });
  };
  const decisionBadge = (q) => q.decision === "deferred" ? '<span class="badge yellow">DEFERRED</span>' : '<span class="badge orange">PENDING</span>';
  const kindBadge = (x) => '<span class="badge '.concat(x.kind === "deload" ? "yellow" : x.kind === "raise" ? "green" : "purple", '">').concat({ raise: "RAISE", reps: "MORE REPS", time: "MORE TIME", hold: "HOLD", deload: "DELOAD", variation: "LOAD / VARIATION" }[x.kind], "</span>");
  A.recommendationCard = (q, { review = false } = {}) => {
    const s = A.s(), e = E.ex(s, q.exerciseId);
    if (!e) return "";
    const t = E.target(s, e);
    const where = q.sourceSessionId ? (() => {
      const sess = s.sessions.find((x) => x.id === q.sourceSessionId);
      return sess ? " · from " + A.date(sess.endedAt || sess.startedAt) : "";
    })() : "";
    const actions = review ? '<div class="flex gap-sm wrap"><button class="btn secondary sm" data-action="review-accept" data-id="'.concat(e.id, '">').concat(I("check", "sm"), 'Accept</button><button class="btn ghost sm" data-action="review-reject" data-id="').concat(e.id, '">').concat(I("skip", "sm"), 'Reject</button><button class="btn ghost sm" data-action="review-defer" data-id="').concat(e.id, '">').concat(I("clock", "sm"), 'Defer</button><button class="icon-btn" data-action="suggestion-edit" data-id="').concat(e.id, '" aria-label="Edit ').concat(h(e.name), ' target">').concat(I("edit", "sm"), "</button></div>") : '<div class="flex gap-sm wrap"><button class="btn secondary sm" data-action="accept-suggestion" data-id="'.concat(e.id, '">').concat(I("check", "sm"), 'Accept</button><button class="btn ghost sm" data-action="reject-suggestion" data-id="').concat(e.id, '">Reject</button><button class="btn ghost sm" data-action="defer-suggestion" data-id="').concat(e.id, '">Defer</button><button class="icon-btn" data-action="suggestion-edit" data-id="').concat(e.id, '" aria-label="Edit ').concat(h(e.name), ' target">').concat(I("edit", "sm"), "</button></div>");
    return '<div class="suggestion-row"><div class="grow">'.concat(kindBadge(q), " ").concat(decisionBadge(q), "<h4>").concat(h(e.name), " → ").concat(h(A.load(e, q.weight, q.reps)), "</h4><p>").concat(h(q.reason), '</p><p class="form-hint">Current target: ').concat(h(A.load(e, t.weight, t.reps))).concat(t.manual ? " · MANUAL" : "").concat(where ? h(where) : "", "</p></div>").concat(actions, "</div>");
  };
  A.openReview = () => {
    const s = A.s();
    const list = E.outstandingSuggestions(s).sort((a, b) => Number(a.decision === "deferred") - Number(b.decision === "deferred"));
    if (!list.length) {
      A.close();
      A.toast("No recommendations to review. Your decisions are saved.", 4e3);
      return;
    }
    const rows = list.map((q) => A.recommendationCard(q, { review: true })).join("");
    A.dialog("review", "Before you train.", '<p class="intro">'.concat(list.length, " recommendation").concat(list.length === 1 ? "" : "s", " from your last recorded session").concat(list.length === 1 ? "" : "s", ". Accept to apply a new target, Reject to keep your current target, or Defer to decide later — nothing changes unless you accept. You can start without deciding.</p>").concat(rows), '<button class="btn ghost" data-action="review-defer-all">Defer all</button><button class="btn ghost" data-action="review-dismiss">Close</button><button class="btn primary" data-action="review-start">Start workout '.concat(I("arrow", "sm"), "</button>"), {}, true);
  };
  A.openTarget = (id, suggestion = false) => {
    const s = A.s(), e = E.ex(s, id), t = E.target(s, e), sug = s.suggestions[id];
    const weight = suggestion && sug ? sug.weight : t.weight, reps = suggestion && sug ? sug.reps : t.reps;
    const loads = E.loadable(s, e);
    const nearest = [...loads].sort((a, b) => Math.abs(a - Number(weight)) - Math.abs(b - Number(weight))).slice(0, 4);
    const unitLabel = e.type === "timed" ? "Seconds" : "Target reps";
    A.dialog("target", h(e.name), '<p class="intro">Set the next target for this lift. Values you enter are saved <b>exactly</b>: not rounded to your equipment and not clamped to the exercise range.</p>'.concat(suggestion && sug ? '<div class="notice info" style="margin-bottom:18px">'.concat(h(sug.reason), "</div>") : "").concat(t.manual ? '<div class="notice info" style="margin-bottom:18px">'.concat(I("edit", "sm"), " Current manual override: ").concat(h(A.load(e, t.weight, t.reps)), ", saved exactly as entered.</div>") : "", '<div class="form-grid"><label><span class="field-label">').concat(e.equipment === "bodyweight" ? "Added weight" : "Weight", " · kg ").concat(e.equipment === "dumbbell" ? "per hand" : "", '</span><input id="target-weight" type="number" min="').concat(E.LIMITS.weight.min, '" max="').concat(E.LIMITS.weight.max, '" step="any" inputmode="decimal" value="').concat(weight, '" aria-label="Target weight in kilograms"></label><label><span class="field-label">').concat(unitLabel, " · normal range ").concat(e.min, "–").concat(e.max, '</span><input id="target-reps" type="number" min="').concat(E.LIMITS.reps.min, '" max="').concat(E.LIMITS.reps.max, '" step="1" inputmode="numeric" value="').concat(reps, '" aria-label="').concat(unitLabel, '"></label></div><p class="form-hint">Absolute limits: ').concat(E.LIMITS.weight.min, "–").concat(E.LIMITS.weight.max, " kg and ").concat(E.LIMITS.reps.min, "–").concat(E.LIMITS.reps.max, " ").concat(e.type === "timed" ? "seconds" : "reps", ". Anything inside those limits is kept as a manual override; the ").concat(e.min, "–").concat(e.max, " range only guides automatic progression.").concat(nearest.length ? " Closest saved loads: " + nearest.map((v) => A.kg(v) + " kg").join(", ") + "." : "", "</p>"), close + '<button class="btn primary" data-action="save-target">Save target ' + I("check", "sm") + "</button>", { id, suggestion });
  };
  A.openRecovery = () => {
    const info = A.Store.previous();
    if (!info.available) {
      A.dialog("recovery", "No previous workspace yet.", '<p class="intro">Forge keeps a recovery copy of the state saved just before your most recent save. Nothing has been saved twice yet, so there is nothing to recover.'.concat(info.error ? " The recovery store reported: " + h(info.error) : "", "</p>"), '<button class="btn primary" data-action="close-modal">Close '.concat(I("check", "sm"), "</button>"));
      return;
    }
    let parsed = null, problem = null;
    try {
      parsed = JSON.parse(info.text);
      E.migrate(parsed);
      E.validate(parsed);
    } catch (e) {
      problem = e.message;
    }
    const when = info.modified ? A.fullDate(info.modified) + " at " + new Date(info.modified).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "time unknown";
    if (problem) {
      A.dialog("recovery", "That recovery copy is not usable.", '<p class="intro">Saved '.concat(h(when), '. It failed validation, so it cannot be restored:</p><div class="notice">').concat(h(problem), '</div><p class="form-hint">Your current workspace has not been touched. Use Export JSON to keep a healthy copy.</p>'), '<button class="btn primary" data-action="close-modal">Keep my current data '.concat(I("check", "sm"), "</button>"));
      return;
    }
    const manual = Object.values(parsed.targets || {}).filter((t) => t && t.manual === true).length;
    const note = A.Store.locked ? "Restoring is atomic and stays on this device. Your unreadable current workspace will be archived safely in local quarantine instead of overwriting the recovery slot." : "Restoring is all-or-nothing and stays on this device. The workspace you are using now becomes the new recovery copy, so you can come back to it.";
    A.dialog("recovery", "Restore the previous workspace?", '<div class="notice info" style="margin-bottom:16px">'.concat(I("clock", "sm"), " Saved ").concat(h(when), " · ").concat(h(parsed.updatedAt ? A.date(parsed.updatedAt) : "unknown date"), '</div><div class="summary-values"><div class="summary-line"><span>Exercises</span><strong>').concat(parsed.exercises.length, '</strong></div><div class="summary-line"><span>Saved sessions</span><strong>').concat(parsed.sessions.length, '</strong></div><div class="summary-line"><span>Body weight entries</span><strong>').concat(parsed.bodyweights.length, '</strong></div><div class="summary-line"><span>Manual target overrides</span><strong>').concat(manual, '</strong></div><div class="summary-line"><span>Active workout</span><strong>').concat(parsed.session ? "Yes · will resume" : "No", '</strong></div></div><div class="notice">').concat(h(note), "</div>"), '<button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="recover-confirm">Restore previous workspace '.concat(I("undo", "sm"), "</button>"), { text: info.text }, true);
  };
  A.openStorageRecovery = () => {
    const diag = A.Store.diagnosis || { category: "unknown", error: A.Store.error || "Unreadable workspace", issues: [], canSalvage: false };
    const categoryLabel = {
      "corrupt-json": "Corrupt JSON syntax",
      "storage-read-error": "Native SQLite read error",
      "invalid-document": "Malformed workspace document",
      "unsupported-version": diag.newerVersion ? "Newer workspace schema version" : "Unsupported schema version",
      "invalid-records": "Individual record validation issue"
    }[diag.category] || "Workspace validation issue";
    const prev = A.Store.previous();
    let prevValid = false, prevManual = 0, prevSessions = 0;
    if (prev.available) {
      try {
        const p = JSON.parse(prev.text);
        E.migrate(p);
        E.validate(p);
        prevValid = true;
        prevManual = Object.values(p.targets || {}).filter((t) => t && t.manual === true).length;
        prevSessions = Array.isArray(p.sessions) ? p.sessions.length : 0;
      } catch (e) {
        prevValid = false;
      }
    }
    const hasRaw = typeof A.Store.rawUnreadable === "string" && A.Store.rawUnreadable.length > 0;
    const salvageBlock = diag.canSalvage && diag.salvageSummary ? '<div class="notice info" style="margin-top:12px"><div><strong>Recoverable records found:</strong> '.concat(diag.salvageSummary.manualTargets, " manual target override").concat(diag.salvageSummary.manualTargets === 1 ? "" : "s", ", ").concat(diag.salvageSummary.exercises, " exercises, and ").concat(diag.salvageSummary.sessions, " session").concat(diag.salvageSummary.sessions === 1 ? "" : "s", " are intact (").concat(diag.salvageSummary.quarantinedRecordCount, " damaged record").concat(diag.salvageSummary.quarantinedRecordCount === 1 ? "" : "s", " isolated).</div></div>") : "";
    const prevBlock = prevValid ? '<div class="notice info" style="margin-top:12px"><div><strong>Previous workspace available:</strong> '.concat(prevManual, " manual target override").concat(prevManual === 1 ? "" : "s", " · ").concat(prevSessions, " saved session").concat(prevSessions === 1 ? "" : "s", ".</div></div>") : "";
    const newerHint = diag.newerVersion ? '<p class="form-hint" style="margin-top:10px">This workspace was saved by a newer version of Forge. Installing the updated APK will open it directly without losing any data.</p>' : "";
    const buttons = [
      hasRaw ? '<button class="btn ghost sm" data-action="export-raw-unreadable">'.concat(I("download", "sm"), "Export raw JSON</button>") : "",
      prevValid ? '<button class="btn secondary sm" data-action="recover-previous">'.concat(I("undo", "sm"), "Previous workspace</button>") : "",
      diag.canSalvage ? '<button class="btn secondary sm" data-action="salvage-preview">Recover valid data</button>' : "",
      '<button class="btn primary sm" data-action="import">'.concat(I("upload", "sm"), "Restore a backup</button>"),
      '<button class="btn danger sm" data-action="reset-locked-prompt">Start fresh…</button>'
    ].filter(Boolean).join("");
    A.dialog("storage-error", "Saved workspace needs attention.", '<p class="intro">Forge detected a problem loading your saved workspace (<b>'.concat(h(categoryLabel), '</b>) and locked automatic saves so your stored data is <b>never overwritten</b> by a blank routine.</p><div class="notice">').concat(h(A.Store.error || diag.error || "Unknown error"), "</div>").concat(prevBlock).concat(salvageBlock).concat(newerHint, '<p class="form-hint" style="margin-top:12px">Export the raw workspace first if you want an untouched copy, restore your previous workspace or a JSON backup, or explicitly start fresh after archiving the unreadable data.</p>'), '<div class="flex gap-sm wrap" style="width:100%;justify-content:flex-end">'.concat(buttons, "</div>"), {}, true);
  };
  A.openSalvagePreview = () => {
    if (!A.Store.rawUnreadable) {
      A.toast("No raw workspace available to inspect.");
      return;
    }
    let plan;
    try {
      plan = E.salvageWorkspace(A.Store.rawUnreadable);
    } catch (e) {
      A.toast("Could not safely recover records: " + e.message, 7e3);
      return;
    }
    const issueList = plan.issues.slice(0, 8).map((x) => '<div class="summary-line"><span>'.concat(h(x.section), " · ").concat(h(x.id), "</span><strong>").concat(h(x.reason), "</strong></div>")).join("");
    A.dialog("salvage-preview", "Recover intact training data?", '<p class="intro">Forge verified all intact records in an isolated copy. Nothing is changed until you confirm, and your original raw workspace will first be archived in local quarantine.</p><div class="summary-values"><div class="summary-line"><span>Intact exercises</span><strong>'.concat(plan.summary.exercises, '</strong></div><div class="summary-line"><span>Intact manual targets</span><strong>').concat(plan.summary.manualTargets, '</strong></div><div class="summary-line"><span>Intact sessions</span><strong>').concat(plan.summary.sessions, '</strong></div><div class="summary-line"><span>Damaged records isolated</span><strong>').concat(plan.summary.quarantinedRecordCount, "</strong></div></div>").concat(issueList ? '<h3 style="margin:14px 0 8px">Isolated damaged records</h3><div class="summary-values">'.concat(issueList, "</div>") : ""), '<button class="btn ghost" data-action="open-storage-recovery">Back</button><button class="btn primary" data-action="salvage-confirm">Archive raw & recover '.concat(I("check", "sm"), "</button>"), {}, true);
  };
  A.openResetLockedPrompt = () => {
    A.dialog("reset-locked", "Archive unreadable data and start fresh?", '<p class="intro">This will archive your unreadable workspace in local quarantine first and initialize a new default workspace. Your previous workspace recovery slot is left untouched if available.</p><div class="notice">Only continue if you do not want to restore from Previous workspace or a JSON backup right now.</div>', '<button class="btn ghost" data-action="open-storage-recovery">Back</button><button class="btn danger" data-action="reset-locked-confirm">Archive & start fresh</button>');
  };
  A.openExercise = (id = null) => {
    var _a;
    const s = A.s(), e = id ? E.clone(E.ex(s, id)) : { id: "custom-" + E.uid(), name: "", block: "chest", group: "SOLO", type: "weighted", min: 6, max: 10, equipment: "dumbbell", suggested: 4, increment: 1, muscle: "Chest", sets: 3, rest: null, priority: 2, compound: false, warmup: false, primary: true, active: true, order: Math.max(...s.exercises.map((x) => x.order)) + 1, note: "", equipmentTag: "", substitutes: [] };
    const opts = (values, v) => values.map((x) => '<option value="'.concat(x, '" ').concat(x === v ? "selected" : "", ">").concat(h(x.replaceAll("_", " ")), "</option>")).join("");
    const field = (id2, label, type, value, attrs = "") => '<label><span class="field-label">'.concat(label, '</span><input id="edit-').concat(id2, '" type="').concat(type, '" value="').concat(h(value), '" ').concat(attrs, "></label>");
    A.dialog("exercise", id ? "Make this lift yours." : "Add to your routine.", '<div class="form-grid"><label class="span-two"><span class="field-label">Exercise name</span><input id="edit-name" maxlength="200" value="'.concat(h(e.name), '" placeholder="e.g. Dumbbell Bench Press"></label><label><span class="field-label">Muscle block</span><select id="edit-block">').concat(A.Seed.blocks.map((b) => '<option value="'.concat(b.id, '" ').concat(b.id === e.block ? "selected" : "", ">").concat(b.name, "</option>")).join(""), '</select></label><label><span class="field-label">Logging type</span><select id="edit-type">').concat(opts(["weighted", "bodyweight", "timed"], e.type), "</select></label>").concat(field("min", "Range bottom · reps / sec", "number", e.min, 'min="1" max="3600" inputmode="numeric"')).concat(field("max", "Range top · reps / sec", "number", e.max, 'min="1" max="3600" inputmode="numeric"')).concat(field("sets", "Working sets", "number", e.sets, 'min="1" max="20" inputmode="numeric"')).concat(field("rest", "Rest override · seconds (blank = global)", "number", (_a = e.rest) != null ? _a : "", 'min="0" max="1800" inputmode="numeric"'), '<label><span class="field-label">Equipment / loadable weights</span><select id="edit-equipment">').concat(opts(["barbell", "dumbbell", "cable", "machine", "bodyweight"], e.equipment), "</select></label>").concat(field("increment", "Weight increment · kg", "number", e.increment, 'min=".01" max="100" step=".25" inputmode="decimal"'), '<label><span class="field-label">Priority · budget trimming</span><select id="edit-priority"><option value="1" ').concat(e.priority === 1 ? "selected" : "", '>1 · Essential</option><option value="2" ').concat(e.priority === 2 ? "selected" : "", '>2 · Standard</option><option value="3" ').concat(e.priority === 3 ? "selected" : "", '>3 · Optional</option></select></label><label><span class="field-label">Pairing group</span><select id="edit-group">').concat(opts(Object.keys(E.GROUPS), e.group), '</select></label><label class="span-two"><span class="field-label">Equipment tag · optional</span><input id="edit-equipment-tag" maxlength="120" value="').concat(h(e.equipmentTag || ""), '" placeholder="EZ bar · Smith machine · red band…"></label><label class="span-two"><span class="field-label">Primary muscle · weekly volume</span><input id="edit-muscle" maxlength="80" value="').concat(h(e.muscle), '" placeholder="e.g. Chest"></label><label class="check-label"><input id="edit-primary" type="checkbox" ').concat(e.primary ? "checked" : "", '>Include in this block’s routine</label><label class="check-label"><input id="edit-compound" type="checkbox" ').concat(e.compound ? "checked" : "", '>Progression-critical compound</label><label class="check-label"><input id="edit-warmup" type="checkbox" ').concat(e.warmup ? "checked" : "", '>Show 3 warm-up ramp sets</label><label class="check-label"><input id="edit-active" type="checkbox" ').concat(e.active ? "checked" : "", '>Active (not archived)</label><label class="span-two"><span class="field-label">Machine settings / setup memory</span><textarea id="edit-note" maxlength="2000" placeholder="Seat height, pad position, grip width…">').concat(h(e.note), '</textarea></label></div><hr class="card-rule"><h3>Substitutes, in order</h3><p class="form-hint">Each has its own targets and history. Already-used exercises are not duplicated in the same workout.</p><div id="sub-list"></div><div class="flex gap-sm"><select id="sub-add-select" style="font-size:11px">').concat(s.exercises.filter((x) => x.id !== e.id && x.active).map((x) => '<option value="'.concat(x.id, '">').concat(h(x.name), "</option>")).join(""), '</select><button class="btn ghost sm" data-action="sub-add">').concat(I("plus", "sm"), "Add</button></div>"), (id ? '<button class="btn danger sm" style="margin-right:auto" data-action="archive-exercise" data-id="'.concat(id, '">').concat(I("trash", "sm"), "Archive</button>") : "") + close + '<button class="btn primary" data-action="save-exercise">Save exercise ' + I("check", "sm") + "</button>", { e, id, substitutes: [...e.substitutes] }, true);
    A.renderSubs();
  };
  A.renderSubs = () => {
    const s = A.s(), subs = A.ui.modal.data.substitutes;
    document.getElementById("sub-list").innerHTML = subs.map((id, i) => {
      var _a;
      return '<div class="sub-row"><span class="grow">'.concat(i + 1, ". ").concat(h(((_a = E.ex(s, id)) == null ? void 0 : _a.name) || "Archived exercise"), '</span><button class="icon-btn" data-action="sub-move" data-index="').concat(i, '" data-delta="-1" aria-label="Move substitute earlier">↑</button><button class="icon-btn" data-action="sub-move" data-index="').concat(i, '" data-delta="1" aria-label="Move substitute later">↓</button><button class="icon-btn" data-action="sub-remove" data-index="').concat(i, '" aria-label="Remove substitute">').concat(I("close", "sm"), "</button></div>");
    }).join("") || '<p class="form-hint" style="margin:16px 0">No substitutes yet. Add one below.</p>';
  };
  A.openEquipment = () => {
    const cfg = A.s().settings;
    A.dialog("equipment", "Weights you can really load.", '<p class="intro">Barbell weight includes the bar and matching plates on both sides. Enter plates as <b>kg × number of pairs</b>. All other lists are individual available loads, comma-separated.</p><div class="form-grid"><label class="span-two"><span class="field-label">Bar weight · kg</span><input id="equipment-bar" type="number" min="0" max="100" step=".25" inputmode="decimal" value="'.concat(cfg.barWeight, '"></label><label class="span-two"><span class="field-label">Plates · kg x pairs</span><input id="equipment-plates" value="').concat(cfg.plates.map((p) => p.weight + "x" + p.pairs).join(", "), '"><p class="form-hint">Example: 1.25x2, 2.5x2, 5x2, 10x2, 15x2, 20x2</p></label>').concat([["dumbbells", "Dumbbells · kg per hand"], ["cables", "Cable stack · kg"], ["machines", "Machine stack · kg"], ["addedLoads", "Bodyweight / backpack / belt added loads · kg"]].map(([key, label]) => '<label class="span-two"><span class="field-label">'.concat(label, '</span><textarea id="equipment-').concat(key, '" style="min-height:65px">').concat(cfg[key].join(", "), "</textarea></label>")).join(""), '</div><div class="notice info">Targets use the nearest loadable weight. Raises round down within the safe-jump cap. If no available step fits, the app holds the weight instead of breaking the cap.</div>'), close + '<button class="btn primary" data-action="save-equipment">Save equipment ' + I("check", "sm") + "</button>");
  };
  A.openPairing = (id = null) => {
    const s = A.s();
    id = id || s.exercises.find((e2) => e2.active).id;
    const e = E.ex(s, id);
    const opts = s.exercises.filter((x) => x.active).map((x) => '<option value="'.concat(x.id, '" ').concat(x.id === id ? "selected" : "", ">").concat(h(x.name), "</option>")).join("");
    const rows = s.exercises.filter((x) => x.active && x.id !== id).map((x) => {
      const locked = e.group === "SOLO" || x.group === "SOLO", checked = E.canPair(s, e, x);
      return '<label class="pair-rule"><span>'.concat(h(x.name)).concat(locked ? ' <span class="soft">· solo</span>' : "", '</span><input class="pair-check" type="checkbox" data-a="').concat(id, '" data-b="').concat(x.id, '" ').concat(checked ? "checked" : "", " ").concat(locked ? "disabled" : "", "></label>");
    }).join("");
    A.dialog("pairing", "You control the pairings.", '<p class="intro">Allowed pairs are symmetric. Changes save immediately. Solo exercises stay locked; every member of a triple must be compatible with every other member.</p><label class="field-label" for="pair-exercise">Choose an exercise</label><select id="pair-exercise" style="margin-bottom:20px">'.concat(opts, '</select><div class="pair-rule-list">').concat(rows, "</div>"), '<button class="btn ghost" data-action="reset-pairs">Reset all overrides</button><button class="btn primary" data-action="close-modal">Done '.concat(I("check", "sm"), "</button>"), { id }, true);
  };
  A.openBodyweight = () => {
    const s = A.s(), last = E.bodyweight(s);
    A.dialog("bodyweight", "A weekly check-in.", '<p class="intro">Record your body weight in kg. Pull Ups and Dips display body weight + added load. Each set keeps a snapshot of the body weight available that day.</p><div class="form-grid"><label><span class="field-label">Body weight · kg</span><input id="body-weight" type="number" min="1" max="500" step=".1" inputmode="decimal" value="'.concat(last != null ? last : "", '" placeholder="kg"></label><label><span class="field-label">Date</span><input id="body-date" type="date" value="').concat(E.localDate(), '" max="').concat(E.localDate(), '"></label></div><p class="form-hint">One entry per date. Saving the same date updates that entry. Past set snapshots do not change.</p>').concat(s.bodyweights.length ? '<hr class="card-rule">' + [...s.bodyweights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((b) => '<div class="between" style="padding:6px 0;font-size:11px"><span class="muted">'.concat(A.date(b.date + "T12:00:00"), '</span><strong class="grow text-right">').concat(A.kg(b.weight), ' kg</strong><button class="icon-btn" style="height:30px;width:30px;border:0" data-action="delete-bodyweight" data-date="').concat(b.date, '" aria-label="Remove bodyweight entry">').concat(I("close", "sm"), "</button></div>")).join("") : ""), close + '<button class="btn primary" data-action="save-bodyweight">Log weight ' + I("check", "sm") + "</button>");
  };
  A.openHistory = (id, editing = false) => {
    const s = A.s(), sess = s.sessions.find((x) => x.id === id);
    if (!sess) return;
    const datetime = E.localDate(sess.startedAt) + "T" + String(new Date(sess.startedAt).getHours()).padStart(2, "0") + ":" + String(new Date(sess.startedAt).getMinutes()).padStart(2, "0");
    const now = /* @__PURE__ */ new Date(), maxDatetime = E.localDate() + "T" + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const rows = sess.records.map((r, i) => {
      const e = E.ex(s, r.exerciseId);
      return '<div class="history-set"><div class="history-set-name"><strong>'.concat(h(e.name), "</strong><small>").concat(r.warmup ? "Warm-up" : "Set", " ").concat(r.setIndex, " · ").concat(e.type === "timed" ? "seconds" : "reps").concat(r.rir !== null ? " · " + r.rir + " RIR" : "").concat(r.failed ? " · attempted / failed" : "", "</small></div>").concat(editing ? '<label><span class="soft" style="font-size:9px">kg</span><input class="history-weight" data-index="'.concat(i, '" type="number" min="0" max="1000" step=".25" value="').concat(r.weight, '" aria-label="').concat(h(e.name), ' weight"></label><label><span class="soft" style="font-size:9px">').concat(e.type === "timed" ? "sec" : "reps", '</span><input class="history-reps" data-index="').concat(i, '" type="number" min="0" max="3600" value="').concat(r.reps, '" aria-label="').concat(h(e.name), ' reps or seconds"></label><textarea class="history-note" data-index="').concat(i, '" aria-label="Set note" placeholder="Set note">').concat(h(r.note), "</textarea>").concat(!r.warmup ? '<div class="flex" style="grid-column:1/-1"><label class="check-label grow"><input class="history-failed" data-index="'.concat(i, '" type="checkbox" ').concat(r.failed ? "checked" : "", '>Attempted but failed</label><label class="flex"><span class="soft" style="font-size:9px">RIR</span><select class="history-rir" data-index="').concat(i, '" style="min-height:34px;padding:5px;font-size:10px;width:65px"><option value="">—</option>').concat([0, 1, 2, 3].map((v) => '<option value="'.concat(v, '" ').concat(r.rir === v ? "selected" : "", ">").concat(v === 3 ? "3+" : v, "</option>")).join(""), "</select></label></div>") : "") : '<div class="text-right">'.concat(A.kg(r.weight), ' kg</div><div class="text-right">').concat(r.reps).concat(e.type === "timed" ? "s" : "", "</div>").concat(r.note ? '<small style="grid-column:1/-1">'.concat(h(r.note), "</small>") : ""), "</div>");
    }).join("");
    A.dialog("history", A.fullDate(sess.startedAt), '<div class="notice info" style="margin-bottom:18px">'.concat(sess.records.filter((r) => !r.warmup).length, " working sets · ").concat(A.actualMinutes(sess.durationSeconds), " min actual / ~").concat(A.minutes(sess.estimateSeconds), " min estimated · ~").concat(A.savedMinutes(Math.max(0, sess.straightSeconds - sess.estimateSeconds)), " min planned superset saving. Actual savings are not directly measurable.</div>").concat(editing ? '<div class="form-grid"><label><span class="field-label">Session started</span><input id="history-date-edit" type="datetime-local" value="'.concat(datetime, '" max="').concat(maxDatetime, '"></label><label><span class="field-label">Duration · minutes</span><input id="history-duration" type="number" min="0" max="1440" step=".1" value="').concat(Math.round(sess.durationSeconds / 6) / 10, '"></label></div>') : "", '<div style="margin-top:15px">').concat(rows, '</div><div class="form-row" style="margin-top:20px"><label class="field-label">Session notes</label>').concat(editing ? '<textarea id="history-session-note">'.concat(h(sess.note), "</textarea>") : '<p class="intro">'.concat(sess.note ? h(sess.note) : "No session note.", "</p>"), "</div>"), editing ? close + '<button class="btn primary" data-action="save-history">Save changes ' + I("check", "sm") + "</button>" : '<button class="btn ghost" data-action="history-edit" data-id="'.concat(id, '">').concat(I("edit", "sm"), 'Edit this session</button><button class="btn primary" data-action="close-modal">Done</button>'), { id, editing }, true);
  };
  A.previewInfo = () => A.dialog("info", "The same app. Native where it matters.", '<p class="intro">This is the fully interactive browser preview of Forge. Try planning, logging, editing, charts, and JSON backups. Preview data stays in this browser.</p><div class="notice info">The Android APK adds private SQLite storage, a foreground rest-timer service, screen-off alarms, sound, vibration, local reminders, and Android’s file picker.</div><p class="intro" style="margin-top:18px">Browser tabs may be suspended in the background. For the gym, install the APK; do not rely on this preview for a screen-off timer. Export a JSON backup here if you want to move your preview data to Android.</p>', '<button class="btn primary" data-action="close-modal">Got it '.concat(I("check", "sm"), "</button>"));
  A.openEmailBackupGuide = () => A.dialog("email-guide", "One-time Gmail backup setup.", '<div class="stack"><div><h3>1. Create your Apps Script</h3><p class="form-hint">In any browser signed into Gmail, open <b>script.google.com</b> → New project, paste <code>google-apps-script/Code.gs</code> from this repository, and save.</p></div><div><h3>2. Set your secret token</h3><p class="form-hint">In Project Settings → Script Properties, add <code>FORGE_BACKUP_TOKEN</code> with a random secret (at least 16 characters) and optionally <code>ALLOWED_RECIPIENT</code> with your Gmail address.</p></div><div><h3>3. Deploy &amp; authorize once</h3><p class="form-hint">Click Deploy → New deployment → Web app → Execute as <b>Me</b>, Who has access <b>Anyone</b>. Authorize once in your browser and copy the <code>https://script.google.com/macros/s/.../exec</code> URL.</p></div><div><h3>4. Connect in Forge</h3><p class="form-hint">Paste your Gmail address, Web App URL, and shared token in Settings → Email target backups, save, and tap <b>Test email</b>. No Google Drive app, SMTP, App Password, or 2-Step Verification is needed.</p></div><div class="notice info">Your token is stored only in private device storage (never exported in backup files) and sent exclusively over HTTPS.</div></div>', '<button class="btn primary" data-action="close-modal">Got it '.concat(I("check", "sm"), "</button>"), {}, true);
  A.openTargetRestoreModal = (rawText) => {
    try {
      const doc = A.BackupLib.parseTargetBackup(rawText);
      const preview = A.BackupLib.applyTargetBackup(A.s(), doc);
      const skippedNote = preview.skippedUnknownExercises.length ? '<div class="notice" style="margin-top:14px">'.concat(preview.skippedUnknownExercises.length, " unknown/removed exercise(s) in the backup will be safely skipped: ").concat(h(preview.skippedUnknownExercises.slice(0, 5).map((x) => x.name || x.exerciseId).join(", ")), ".</div>") : "";
      A.dialog("restore-targets", "Restore targets from backup?", '<p class="intro">This restores exercise target weights and reps by exercise ID. Your workout history, body-weight log, and app settings remain <b>untouched</b>, and Forge saves your current workspace to <b>Previous workspace</b> first.</p><div class="summary-values"><div class="summary-line"><span>Backup created</span><strong>'.concat(h(A.date(Date.parse(doc.createdAt), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })), '</strong></div><div class="summary-line"><span>Manual target overrides</span><strong>').concat(preview.restoredManual, '</strong></div><div class="summary-line"><span>Configured automatic targets</span><strong>').concat(preview.restoredAutomatic, '</strong></div><div class="summary-line"><span>Default / unconfigured</span><strong>').concat(preview.restoredDefaults, '</strong></div><div class="summary-line"><span>Skipped unknown exercises</span><strong>').concat(preview.skippedUnknownExercises.length, "</strong></div></div>").concat(skippedNote), "".concat(close, '<button class="btn primary" data-action="restore-targets-confirm">Restore targets ').concat(I("check", "sm"), "</button>"), { doc }, true);
    } catch (e) {
      A.toast("Target restore rejected: " + e.message, 8e3);
    }
  };
  A.help = () => A.dialog("help", "A clear next step.", '<div class="stack"><div><h3>Double progression</h3><p class="form-hint">Reach the range ceiling on every working set at the target load, then review a higher load and reset to the range bottom. Otherwise, keep the load and build reps.</p></div><div><h3>Safe, loadable jumps</h3><p class="form-hint">Raises fit both your increment and the default 5% cap. Beat the ceiling by 2+ on every set for a double increment. If your smallest available step is too large, the app holds and lets you override manually.</p></div><div><h3>Effort & failure</h3><p class="form-hint">0 RIR at the ceiling holds the load for one more session. Miss the minimum on at least half of your sets twice consecutively for a 10% deload suggestion. Incomplete, skipped, substituted-original, and warm-up sets never cause a penalty.</p></div><div><h3>Timed & bodyweight work</h3><p class="form-hint">Timed holds build by 5 seconds until their ceiling, then suggest load or a harder variation. Farmer Carries raise load after all 40-second sets. Bodyweight work tracks attempts and successes; added-load raises use total body load when a weigh-in exists.</p></div><div><h3>You’re in charge</h3><p class="form-hint">COMMIT saves the session and generates Raise? / To? suggestions. Accept or edit each target in Progress. Nothing silently raises your weight. Charts are training estimates, not medical advice.</p></div></div>', '<button class="btn primary" data-action="close-modal">Back to training '.concat(I("arrow", "sm"), "</button>"));
})(window);
(function(root) {
  "use strict";
  var _a, _b;
  const A = root.ForgeApp, E = A.E, h = A.escape, I = A.icon;
  const $ = (id) => document.getElementById(id);
  const n = (id, min, max, integer = false) => {
    const el = $(id);
    if (!el || el.value.trim() === "") throw new Error("Please fill in " + ((el == null ? void 0 : el.getAttribute("aria-label")) || id.replaceAll("-", " ")) + ".");
    const value = Number(el.value);
    if (!Number.isFinite(value) || value < min || value > max || integer && !Number.isInteger(value)) throw new Error("Use " + (integer ? "a whole number" : "a number") + " from " + min + " to " + max + ".");
    return value;
  };
  let audio, wakeLock, requestingWake = false;
  const wantsScreenAwake = () => !!(A.s().session && A.s().settings.keepAwake);
  A.screenAwake = async () => {
    const keep = wantsScreenAwake();
    if (A.Store.native) {
      try {
        root.Native.keepScreenAwake(keep);
      } catch (e) {
      }
      return;
    }
    if (!navigator.wakeLock) return;
    if (keep && document.visibilityState === "visible") {
      if (wakeLock && !wakeLock.released || requestingWake) return;
      requestingWake = true;
      try {
        wakeLock = await navigator.wakeLock.request("screen");
      } catch (e) {
      } finally {
        requestingWake = false;
      }
    } else if (wakeLock) {
      try {
        await wakeLock.release();
      } catch (e) {
      }
      wakeLock = null;
    }
  };
  const enableAudio = () => {
    try {
      if (!audio) audio = new (root.AudioContext || root.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
    } catch (e) {
    }
  };
  A.alert = () => {
    if (A.Store.native) {
      root.Native.testAlert(A.s().settings.sound, A.s().settings.vibrate);
      return;
    }
    if (A.s().settings.vibrate && navigator.vibrate) navigator.vibrate([180, 80, 180]);
    if (A.s().settings.sound) {
      enableAudio();
      if (audio) {
        [880, 660].forEach((freq, i) => {
          const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.23;
          o.type = "sine";
          o.frequency.value = freq;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.14, t + 0.02);
          g.gain.exponentialRampToValueAtTime(1e-3, t + 0.2);
          o.connect(g);
          g.connect(audio.destination);
          o.start(t);
          o.stop(t + 0.22);
        });
      }
    }
  };
  A.scheduleTimer = () => {
    var _a2;
    const s = A.s(), timer = (_a2 = s.session) == null ? void 0 : _a2.timer;
    if (!timer) return;
    const task = s.session.queue[0];
    const label = task ? E.ex(s, task.exerciseId).name + " · " + A.load(E.ex(s, task.exerciseId), task.weight, task.reps) : "Last set complete · confirm and COMMIT";
    if (A.Store.native) root.Native.startTimer(Math.round(timer.deadline), timer.kind, label, s.settings.sound, s.settings.vibrate, "rest");
    else enableAudio();
  };
  A.cancelTimer = () => {
    if (A.Store.native) root.Native.cancelTimer("rest");
    if (A.s().session) A.s().session.timer = null;
  };
  A.scheduleWorkTimer = () => {
    var _a2;
    const s = A.s(), timer = (_a2 = s.session) == null ? void 0 : _a2.workTimer;
    if (!timer) return;
    const e = E.ex(s, timer.exerciseId);
    const label = (e ? e.name + " · " : "") + "hold " + A.time(timer.total);
    if (A.Store.native) root.Native.startTimer(Math.round(timer.deadline), "work", label, s.settings.sound, s.settings.vibrate, "work");
    else enableAudio();
  };
  A.cancelWorkTimer = () => {
    if (A.Store.native) root.Native.cancelTimer("work");
    if (A.s().session) A.s().session.workTimer = null;
  };
  const workElapsed = (timer) => Math.max(0, Math.min(timer.total, Math.round((Math.min(Date.now(), timer.deadline) - (timer.deadline - timer.total * 1e3)) / 1e3)));
  A.finishWorkTimer = (options) => {
    var _a2;
    const s = A.s();
    if (!((_a2 = s.session) == null ? void 0 : _a2.workTimer)) return null;
    const result = E.finishWork(s, options || {});
    if (!result) {
      return null;
    }
    if (A.Store.native) root.Native.cancelTimer("work");
    A.scheduleTimer();
    A.save();
    A.render();
    return result;
  };
  A.captureLog = (strict = false) => {
    var _a2;
    const sess = A.s().session, rec = sess == null ? void 0 : sess.records.find((r) => r.id === sess.pendingLogId);
    if (!rec || !$("log-reps")) return;
    if (strict) {
      rec.reps = n("log-reps", 0, 3600, true);
      rec.weight = n("log-weight", 0, 1e3);
    } else {
      const rr = Number($("log-reps").value), ww = Number($("log-weight").value);
      if (Number.isInteger(rr) && rr >= 0 && rr <= 3600) rec.reps = rr;
      if (Number.isFinite(ww) && ww >= 0 && ww <= 1e3) rec.weight = ww;
    }
    rec.note = ((_a2 = $("log-note")) == null ? void 0 : _a2.value.slice(0, 2e3)) || "";
    if ($("log-failed")) rec.failed = $("log-failed").checked;
  };
  A.buildPlan = () => {
    const s = A.s();
    A.ui.planned = E.plan(s, s.settings.selectedBlocks, s.settings.budget);
    if (!A.ui.planned.entries.length) {
      A.toast("Select a muscle block with active exercises.");
      return;
    }
    A.navigate("session");
  };
  A.refreshPlanned = () => {
    if (A.ui.planned && !A.s().session) A.ui.planned = E.plan(A.s(), A.s().settings.selectedBlocks, A.s().settings.budget);
  };
  const syncReminders = () => {
    if (A.Store.native) root.Native.setReminders(JSON.stringify(A.s().settings.reminders));
  };
  const refreshActiveTimer = () => {
    var _a2;
    if ((_a2 = A.s().session) == null ? void 0 : _a2.timer) A.scheduleTimer();
  };
  const confirmPending = () => {
    const sess = A.s().session, rec = sess == null ? void 0 : sess.records.find((r) => r.id === sess.pendingLogId);
    if (!rec) return;
    A.captureLog(true);
    rec.confirmed = true;
    rec.failed = rec.failed || !rec.warmup && rec.reps < rec.min;
    sess.pendingLogId = null;
  };
  const commitActual = () => {
    var _a2, _b2;
    const sess = A.s().session;
    if (!sess) return;
    confirmPending();
    if ($("finish-note")) sess.note = $("finish-note").value.slice(0, 5e3);
    A.cancelTimer();
    A.cancelWorkTimer();
    const done = E.finishSession(A.s());
    A.ui.lastCommitted = done.id;
    A.ui.planned = null;
    A.ui.reviewed = false;
    const first = done.records.find((r) => !r.warmup);
    if (first) A.ui.progressExercise = first.exerciseId;
    A.save();
    A.screenAwake();
    try {
      (_b2 = (_a2 = A.Backup) == null ? void 0 : _a2.enqueueCommittedSession) == null ? void 0 : _b2.call(_a2, A.s(), done);
    } catch (err) {
    }
    A.navigate("progress");
    A.toast("COMMITTED. Every set is saved.");
  };
  const recomputeSuggestions = () => E.recomputeSuggestions(A.s());
  const applyTargetToSession = (id, weight, reps, manual) => {
    const s = A.s(), session = s.session;
    if (!session) return false;
    let touched = false;
    for (const en of session.entries) {
      if (en.exerciseId !== id) continue;
      en.targetWeight = weight;
      en.targetReps = reps;
      en.manualTarget = manual === true;
      touched = true;
    }
    if (touched && !session.workTimer && !session.pendingLogId) session.queue = E.planEntries(s, session.entries, session.records).queue;
    return touched;
  };
  A.importData = (text) => {
    try {
      if (text.length > 64 * 1024 * 1024) throw new Error("Backup is larger than the 64 MB safety limit.");
      const imported = JSON.parse(text);
      E.migrate(imported);
      E.validate(imported);
      A.dialog("restore", "Restore this workspace?", '<p class="intro">This replaces <b>all current data</b>. Export a backup first if you want to keep it.</p><div class="summary-values"><div class="summary-line"><span>Exercises</span><strong>'.concat(imported.exercises.length, '</strong></div><div class="summary-line"><span>Saved sessions</span><strong>').concat(imported.sessions.length, '</strong></div><div class="summary-line"><span>Body weight entries</span><strong>').concat(imported.bodyweights.length, '</strong></div><div class="summary-line"><span>Active workout</span><strong>').concat(imported.session ? "Yes · will resume" : "No", '</strong></div></div><div class="notice">Restoring is all-or-nothing. Invalid or unsupported files are rejected without changing your data.</div>'), '<button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="restore-confirm">Restore all data '.concat(I("upload", "sm"), "</button>"), { imported });
    } catch (e) {
      A.toast("Restore rejected: " + e.message, 7e3);
    }
  };
  A.restorePreviousWorkspace = (text) => {
    var _a2;
    const parsed = JSON.parse(text);
    E.migrate(parsed);
    E.validate(parsed);
    A.captureLog();
    const persisted = A.Store.restorePrevious(text);
    A.cancelTimer();
    A.cancelWorkTimer();
    A.Store.state = E.clone(persisted || parsed);
    if (!A.Store.state.session) A.Store.state.session = null;
    A.ui.planned = null;
    A.ui.lastCommitted = null;
    A.ui.progressExercise = ((_a2 = A.Store.state.exercises[0]) == null ? void 0 : _a2.id) || "bench-press";
    const session = A.Store.state.session;
    if (session) {
      if (session.timer && session.timer.deadline <= Date.now()) session.timer = null;
      if (session.workTimer && session.workTimer.deadline <= Date.now()) session.workTimer = null;
    }
    syncReminders();
    if (session == null ? void 0 : session.timer) A.scheduleTimer();
    if (session == null ? void 0 : session.workTimer) A.scheduleWorkTimer();
    A.screenAwake();
    A.render();
    return A.Store.state;
  };
  const actions = {
    "nav": (d) => {
      A.captureLog();
      A.save();
      A.navigate(d.route);
    },
    "open-storage-recovery": () => A.openStorageRecovery(),
    "export-raw-unreadable": () => {
      const raw = A.Store.rawUnreadable;
      if (!raw) {
        A.toast("No raw workspace data is available to export.");
        return;
      }
      const name = "forge-unreadable-raw-" + E.localDate() + ".json";
      if (A.Store.native) {
        root.Native.exportBackup(raw, name);
        A.toast("Choose where to save the raw workspace file.");
      } else {
        const url = URL.createObjectURL(new Blob([raw], { type: "application/json" })), a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2e3);
        A.toast("Raw workspace file exported.");
      }
    },
    "salvage-preview": () => A.openSalvagePreview(),
    "salvage-confirm": () => {
      var _a2, _b2, _c;
      try {
        if (!A.Store.rawUnreadable) throw new Error("No raw workspace available to recover.");
        const plan = E.salvageWorkspace(A.Store.rawUnreadable);
        const persisted = A.Store.replaceState(plan.state, { reason: "salvage-invalid-records" });
        A.cancelTimer();
        A.cancelWorkTimer();
        A.ui.planned = null;
        A.ui.lastCommitted = null;
        A.ui.progressExercise = ((_a2 = persisted.exercises[0]) == null ? void 0 : _a2.id) || "bench-press";
        syncReminders();
        if ((_b2 = persisted.session) == null ? void 0 : _b2.timer) A.scheduleTimer();
        if ((_c = persisted.session) == null ? void 0 : _c.workTimer) A.scheduleWorkTimer();
        A.close();
        A.navigate(persisted.session ? "session" : "today");
        A.toast("Recovered intact workspace (" + plan.summary.manualTargets + " manual target(s) preserved). Original raw data archived safely.", 8e3);
      } catch (e) {
        A.toast("Recovery failed: " + e.message + " Your saved data was not changed.", 9e3);
      }
    },
    "reset-locked-prompt": () => A.openResetLockedPrompt(),
    "reset-locked-confirm": () => {
      try {
        const fresh = A.Seed.createState();
        A.Store.replaceState(fresh, { reason: "explicit-user-reset" });
        A.cancelTimer();
        A.cancelWorkTimer();
        A.ui.planned = null;
        A.ui.lastCommitted = null;
        A.ui.progressExercise = fresh.exercises[0].id;
        syncReminders();
        A.close();
        A.navigate("today");
        A.toast("Unreadable workspace archived in local quarantine and fresh workspace started.", 7e3);
      } catch (e) {
        A.toast("Could not reset workspace: " + e.message + " Your saved data was not changed.", 9e3);
      }
    },
    "recover-previous": () => A.openRecovery(),
    "recover-confirm": () => {
      const data = A.ui.modal.data;
      const wasLocked = A.Store.locked;
      try {
        const restored = A.restorePreviousWorkspace(data.text);
        A.close();
        A.navigate(restored.session ? "session" : "today");
        A.toast(wasLocked ? "Previous workspace restored. Unreadable workspace archived in local quarantine." : "Previous workspace restored. The workspace you were using is kept as the new recovery copy.", 7e3);
      } catch (e) {
        A.toast("Recovery failed: " + e.message + " Your current workspace is unchanged.", 9e3);
      }
    },
    "close-modal": () => {
      var _a2;
      if (((_a2 = A.ui.modal) == null ? void 0 : _a2.type) === "review") A.ui.reviewed = true;
      A.close();
    },
    "preview-info": () => A.previewInfo(),
    "help": () => A.help(),
    "confirm-dialog": () => {
      const data = A.ui.modal.data;
      A.close();
      if (data.action === "commit-actual") commitActual();
      else if (data.action === "discard-session-actual") {
        A.cancelTimer();
        A.cancelWorkTimer();
        A.s().session = null;
        A.ui.planned = null;
        A.save();
        A.screenAwake();
        A.navigate("today");
        A.toast("Session discarded. Saved history is unchanged.");
      } else if (data.action === "reset-pairs-actual") {
        A.s().pairOverrides = {};
        A.save();
        A.openPairing(data.id);
      } else if (data.action === "archive-actual") {
        const e = E.ex(A.s(), data.id);
        e.active = false;
        A.save();
        A.refreshPlanned();
        A.render();
        A.toast("Archived. History and targets are preserved.");
      }
    },
    "block-toggle": (d) => {
      const s = A.s(), sel = s.settings.selectedBlocks;
      s.settings.selectedBlocks = sel.includes(d.id) ? sel.filter((id) => id !== d.id) : [...sel, d.id];
      A.ui.planned = null;
      A.save();
      A.render();
    },
    "plan-workout": () => {
      if (A.s().session) {
        A.navigate("session");
        return;
      }
      const p = E.plan(A.s(), A.s().settings.selectedBlocks, A.s().settings.budget);
      if (!p.entries.length) {
        A.toast("Choose at least one muscle block.");
        return;
      }
      if (!A.ui.reviewed && E.outstandingSuggestions(A.s()).length) {
        A.openReview();
        return;
      }
      actions["continue-plan"]();
    },
    "continue-plan": () => {
      if (A.s().session) {
        A.navigate("session");
        return;
      }
      const p = E.plan(A.s(), A.s().settings.selectedBlocks, A.s().settings.budget);
      if (!p.entries.length) {
        A.toast("Choose at least one muscle block.");
        return;
      }
      const unknown = p.entries.map((x) => x.exerciseId).filter((id) => A.s().targets[id].weight === null);
      if (unknown.length) A.openStarts(unknown);
      else A.buildPlan();
    },
    "review-dismiss": () => {
      A.ui.reviewed = true;
      A.close();
      A.render();
    },
    "review-accept": (d) => {
      const s = A.s();
      if (!E.accept(s, d.id)) {
        A.toast("That recommendation changed. Reopen the review.", 5e3);
        A.openReview();
        return;
      }
      const e = E.ex(s, d.id), t = E.target(s, e);
      applyTargetToSession(d.id, t.weight, t.reps, t.manual === true);
      A.save();
      A.refreshPlanned();
      A.openReview();
      A.toast("Accepted: " + e.name + " → " + A.load(e, t.weight, t.reps), 4e3);
    },
    "review-reject": (d) => {
      const s = A.s(), e = E.ex(s, d.id), t = E.target(s, e);
      if (!E.reject(s, d.id)) {
        A.toast("That recommendation changed. Reopen the review.", 5e3);
        A.openReview();
        return;
      }
      A.save();
      A.refreshPlanned();
      A.openReview();
      A.toast("Set aside. " + e.name + " stays at " + A.load(e, t.weight, t.reps) + ".", 4e3);
    },
    "review-defer": (d) => {
      const s = A.s();
      if (!E.defer(s, d.id)) {
        A.toast("That recommendation changed. Reopen the review.", 5e3);
        A.openReview();
        return;
      }
      A.save();
      A.openReview();
      A.toast(E.ex(s, d.id).name + " deferred. It returns before your next workout.", 4e3);
    },
    "review-defer-all": () => {
      const s = A.s();
      let count = 0;
      for (const q of E.outstandingSuggestions(s)) if (E.defer(s, q.exerciseId)) count++;
      A.save();
      A.openReview();
      A.toast(count ? count + " recommendation(s) deferred to your next workout." : "Nothing is outstanding.", 4e3);
    },
    "review-start": () => {
      A.ui.reviewed = true;
      A.close();
      actions["continue-plan"]();
    },
    "conservative-starts": () => {
      document.querySelectorAll(".start-weight").forEach((input) => {
        const e = E.ex(A.s(), input.dataset.id);
        input.value = E.roundWeight(A.s(), e, e.suggested);
      });
      A.toast("Conservative suggestions filled. Review them before continuing.", 5e3);
    },
    "save-starts": () => {
      const data = A.ui.modal.data, s = A.s();
      const values = [];
      document.querySelectorAll(".start-weight").forEach((input) => {
        if (input.value.trim() === "") throw new Error("Enter every weight, or use conservative starts.");
        const w = Number(input.value);
        if (!Number.isFinite(w) || w < 0 || w > 1e3) throw new Error("Weights must be between 0 and 1,000 kg.");
        values.push([input.dataset.id, w]);
      });
      for (const [id, w] of values) {
        const e = E.ex(s, id), current = s.targets[id] || { reps: e.min };
        const reps = Number.isInteger(Number(current.reps)) ? Math.min(3600, Math.max(1, Number(current.reps))) : e.min;
        const result = E.setTarget(s, e, w, reps);
        if (result.error) throw new Error(e.name + ": " + result.error);
        applyTargetToSession(id, result.target.weight, result.target.reps, true);
      }
      if (data.purpose === "substitute") {
        const en = s.session.entries.find((x) => x.id === data.entryId);
        const t = E.target(s, E.ex(s, en.exerciseId));
        en.targetWeight = t.weight;
        en.targetReps = t.reps;
        en.manualTarget = t.manual === true;
        s.session.queue = E.planEntries(s, s.session.entries, s.session.records).queue;
      }
      A.save();
      A.close();
      if (data.purpose === "plan") A.buildPlan();
      else {
        refreshActiveTimer();
        A.render();
      }
    },
    "start-workout": () => {
      if (A.s().session) {
        A.navigate("session");
        return;
      }
      if (!A.ui.planned) return;
      A.s().session = E.newSession(A.s(), A.ui.planned);
      A.save();
      A.render();
      window.scrollTo({ top: 0, behavior: "instant" });
      if (A.Store.native && !A.Store.permissions().notifications) root.Native.requestNotifications();
    },
    "set-done": () => {
      const s = A.s(), sess = s.session;
      if (!sess || sess.pendingLogId || sess.timer || sess.workTimer) return;
      const task = sess.queue[0], exercise = task && E.ex(s, task.exerciseId);
      if (exercise && exercise.type === "timed" && !task.warmup) {
        actions["work-start"]();
        return;
      }
      enableAudio();
      const rec = E.completeSet(s);
      if (!rec) return;
      A.scheduleTimer();
      A.save();
      A.render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    "work-start": () => {
      const s = A.s();
      if (!s.session) return;
      const result = E.startWork(s);
      if (result.error) {
        A.toast(result.error, 5e3);
        return;
      }
      enableAudio();
      A.scheduleWorkTimer();
      A.save();
      A.render();
      A.toast(result.exercise.name + " · hold timer started for " + result.total + " seconds.", 2600);
    },
    "work-finish": () => {
      var _a2;
      const s = A.s(), timer = (_a2 = s.session) == null ? void 0 : _a2.workTimer;
      if (!timer) return;
      const result = A.finishWorkTimer({ elapsed: workElapsed(timer) });
      if (!result) {
        A.toast("That hold was already saved. Nothing was recorded twice.", 4e3);
        return;
      }
      A.toast("Hold ended after " + result.seconds + " seconds" + (result.early ? " (early)" : "") + ". Edit the seconds if needed, then confirm.", 5e3);
    },
    "work-cancel": () => {
      var _a2;
      const s = A.s();
      if (!((_a2 = s.session) == null ? void 0 : _a2.workTimer)) return;
      A.cancelWorkTimer();
      A.save();
      A.render();
      A.toast("Hold timer cancelled. No set was recorded.", 4e3);
    },
    "confirm-set": () => {
      confirmPending();
      A.save();
      A.render();
      A.toast("Set saved.", 1400);
    },
    "set-rir": (d) => {
      A.captureLog();
      const sess = A.s().session, rec = sess == null ? void 0 : sess.records.find((r) => r.id === sess.pendingLogId);
      if (!rec) return;
      const v = Number(d.value);
      rec.rir = rec.rir === v ? null : v;
      A.save();
      A.render();
    },
    "timer-adjust": (d) => {
      var _a2;
      const t = (_a2 = A.s().session) == null ? void 0 : _a2.timer;
      if (!t) return;
      A.captureLog();
      const delta = Number(d.delta);
      t.deadline = Math.max(Date.now() + 1e3, t.deadline + delta * 1e3);
      t.total = Math.max(1, t.total + delta);
      A.scheduleTimer();
      A.save();
      A.render();
    },
    "timer-skip": () => {
      A.captureLog();
      A.cancelTimer();
      A.save();
      A.render();
    },
    "undo": () => {
      var _a2;
      if (!((_a2 = A.s().session) == null ? void 0 : _a2.records.length)) return;
      A.cancelTimer();
      E.undoSet(A.s());
      A.save();
      A.render();
      A.toast("Last set undone. No history or progression penalty.");
    },
    "unavailable": (d) => {
      var _a2;
      if ((_a2 = A.s().session) == null ? void 0 : _a2.pendingLogId) {
        A.toast("Confirm the set you just finished first.");
        return;
      }
      const result = E.substitute(A.s(), d.entry);
      if (result.error) {
        A.toast(result.error, 5e3);
        return;
      }
      A.save();
      refreshActiveTimer();
      A.render();
      A.toast("Swapped to " + result.exercise.name + ". Original progression is untouched.", 5e3);
      if (result.needsWeight) A.openStarts([result.exercise.id], "substitute", result.entry.id);
    },
    "skip-exercise": (d) => {
      var _a2;
      if ((_a2 = A.s().session) == null ? void 0 : _a2.pendingLogId) {
        A.toast("Confirm your previous set first.");
        return;
      }
      E.skip(A.s(), d.entry);
      A.save();
      refreshActiveTimer();
      A.render();
      A.toast("Skipped today. No progression penalty.");
    },
    "session-note": () => {
      const sess = A.s().session;
      if (!sess) return;
      A.captureLog();
      A.dialog("session-note", "How did today feel?", '<p class="intro">Sleep, mood, energy, pain, or anything worth remembering.</p><textarea id="session-note-edit" maxlength="5000" placeholder="A note to your future self…">'.concat(h(sess.note), "</textarea>"), '<button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary" data-action="save-session-note">Save note '.concat(I("check", "sm"), "</button>"));
    },
    "save-session-note": () => {
      A.s().session.note = $("session-note-edit").value.slice(0, 5e3);
      A.save();
      A.close();
      A.render();
    },
    "end-early": () => {
      A.captureLog();
      A.confirm("Finish early?", "COMMIT saves your completed sets. Incomplete or skipped exercises do not affect progression. Any unconfirmed target-prefilled set will be saved as shown.", "commit-actual", "COMMIT & save");
    },
    "discard-session": () => A.confirm("Discard this workout?", "Completed sets in this active session will be removed. Your saved history and accepted targets are not changed.", "discard-session-actual", "Discard workout"),
    "commit": () => {
      var _a2;
      if ((_a2 = A.s().session) == null ? void 0 : _a2.queue.length) {
        actions["end-early"]();
        return;
      }
      commitActual();
    },
    "target-edit": (d) => A.openTarget(d.id),
    "suggestion-edit": (d) => A.openTarget(d.id, true),
    "save-target": () => {
      var _a2, _b2, _c, _d;
      const s = A.s(), e = E.ex(s, A.ui.modal.data.id);
      const weight = (_b2 = (_a2 = $("target-weight")) == null ? void 0 : _a2.value.trim()) != null ? _b2 : "", reps = (_d = (_c = $("target-reps")) == null ? void 0 : _c.value.trim()) != null ? _d : "";
      if (weight === "" || reps === "") throw new Error("Enter both a weight and a " + (e.type === "timed" ? "duration in seconds" : "rep target") + ".");
      const result = E.setTarget(s, e, Number(weight), Number(reps));
      if (result.error) throw new Error(result.error);
      applyTargetToSession(e.id, result.target.weight, result.target.reps, true);
      A.save();
      A.refreshPlanned();
      refreshActiveTimer();
      A.close();
      A.render();
      A.screenAwake();
      let message = "Manual target saved: " + A.load(e, result.target.weight, result.target.reps);
      if (result.outsideRange) message += " · outside the normal " + e.min + "–" + e.max + " range, kept as entered.";
      else if (!result.loadable) message += " · kept as entered; it is not one of your loadable weights.";
      A.toast(message, 6500);
    },
    "accept-suggestion": (d) => {
      const s = A.s();
      if (!E.accept(s, d.id)) {
        A.toast("That suggestion is no longer available.", 4e3);
        return;
      }
      const e = E.ex(s, d.id), t = E.target(s, e);
      applyTargetToSession(d.id, t.weight, t.reps, t.manual === true);
      A.save();
      A.refreshPlanned();
      refreshActiveTimer();
      A.render();
      A.toast("Next target accepted: " + A.load(e, t.weight, t.reps), 5e3);
    },
    "reject-suggestion": (d) => {
      const s = A.s(), e = E.ex(s, d.id);
      if (!E.reject(s, d.id)) {
        A.toast("That recommendation is no longer available.", 4e3);
        return;
      }
      const t = E.target(s, e);
      A.save();
      A.refreshPlanned();
      A.render();
      A.toast("Set aside. " + e.name + " stays at " + A.load(e, t.weight, t.reps) + ". It returns after your next qualifying session.", 5500);
    },
    "defer-suggestion": (d) => {
      const s = A.s(), e = E.ex(s, d.id);
      if (!E.defer(s, d.id)) {
        A.toast("That recommendation is no longer available.", 4e3);
        return;
      }
      A.save();
      A.render();
      A.toast(e.name + " deferred. It returns before your next workout.", 5e3);
    },
    "chart-mode": (d) => {
      A.ui.chartMode = d.value;
      A.render();
    },
    "analyze": (d) => {
      A.ui.progressExercise = d.id;
      A.navigate("progress");
    },
    "history-day": (d) => {
      A.ui.historyDate = A.ui.historyDate === d.date ? null : d.date;
      A.render();
    },
    "history-clear": () => {
      A.ui.historyDate = null;
      A.render();
    },
    "calendar-month": (d) => {
      const c = A.ui.calendar;
      A.ui.calendar = new Date(c.getFullYear(), c.getMonth() + Number(d.delta), 1);
      A.render();
    },
    "history-session": (d) => A.openHistory(d.id),
    "history-edit": (d) => A.openHistory(d.id, true),
    "save-history": () => {
      const sess = A.s().sessions.find((x) => x.id === A.ui.modal.data.id);
      const recs = E.clone(sess.records);
      document.querySelectorAll(".history-weight").forEach((el) => {
        const v = Number(el.value);
        if (el.value === "" || !Number.isFinite(v) || v < 0 || v > 1e3) throw new Error("Invalid set weight.");
        recs[Number(el.dataset.index)].weight = v;
      });
      document.querySelectorAll(".history-reps").forEach((el) => {
        const v = Number(el.value);
        if (el.value === "" || !Number.isInteger(v) || v < 0 || v > 3600) throw new Error("Invalid reps or seconds.");
        recs[Number(el.dataset.index)].reps = v;
      });
      document.querySelectorAll(".history-note").forEach((el) => recs[Number(el.dataset.index)].note = el.value.slice(0, 2e3));
      document.querySelectorAll(".history-failed").forEach((el) => {
        const r = recs[Number(el.dataset.index)];
        r.failed = el.checked || r.reps < r.min;
      });
      document.querySelectorAll(".history-rir").forEach((el) => recs[Number(el.dataset.index)].rir = el.value === "" ? null : Number(el.value));
      const startedAt = new Date($("history-date-edit").value).getTime();
      if (!Number.isFinite(startedAt)) throw new Error("Invalid session date.");
      if (startedAt > Date.now()) throw new Error("Choose a session date up to today.");
      const durationSeconds = Math.round(n("history-duration", 0, 1440) * 60);
      sess.records = recs;
      sess.startedAt = startedAt;
      sess.durationSeconds = durationSeconds;
      sess.endedAt = startedAt + durationSeconds * 1e3;
      sess.note = $("history-session-note").value.slice(0, 5e3);
      A.s().sessions.sort((a, b) => a.startedAt - b.startedAt);
      recomputeSuggestions();
      A.save();
      A.close();
      A.render();
      A.toast("Session updated. Suggestions recalculated; accepted targets stay under your control.", 5500);
    },
    "bodyweight": () => A.openBodyweight(),
    "save-bodyweight": () => {
      const weight = n("body-weight", 1, 500), date = $("body-date").value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > E.localDate()) throw new Error("Choose a valid date up to today.");
      A.s().bodyweights = A.s().bodyweights.filter((b) => b.date !== date);
      A.s().bodyweights.push({ date, weight });
      A.save();
      A.close();
      A.render();
      A.toast("Body weight logged.");
    },
    "delete-bodyweight": (d) => {
      A.s().bodyweights = A.s().bodyweights.filter((b) => b.date !== d.date);
      A.save();
      A.openBodyweight();
      A.render();
    },
    "library-filter": (d) => {
      A.ui.libraryBlock = d.id;
      A.render();
    },
    "exercise-add": () => {
      if (A.s().session) {
        A.toast("Finish your active workout before changing exercise definitions.");
        return;
      }
      A.openExercise();
    },
    "exercise-edit": (d) => {
      if (A.s().session) {
        A.toast("Finish your active workout before changing exercise definitions.");
        return;
      }
      A.openExercise(d.id);
    },
    "exercise-reorder": (d) => {
      const e = E.ex(A.s(), d.id);
      const list = A.s().exercises.filter((x) => x.active && x.primary === e.primary && x.block === e.block).sort((a, b) => a.order - b.order), idx = list.indexOf(e), other = list[idx + Number(d.delta)];
      if (other) {
        [e.order, other.order] = [other.order, e.order];
        A.save();
        A.refreshPlanned();
        A.render();
      }
    },
    "sub-add": () => {
      const id = $("sub-add-select").value, subs = A.ui.modal.data.substitutes;
      if (!subs.includes(id)) subs.push(id);
      A.renderSubs();
    },
    "sub-remove": (d) => {
      A.ui.modal.data.substitutes.splice(Number(d.index), 1);
      A.renderSubs();
    },
    "sub-move": (d) => {
      const subs = A.ui.modal.data.substitutes, i = Number(d.index), j = i + Number(d.delta);
      if (j >= 0 && j < subs.length) [subs[i], subs[j]] = [subs[j], subs[i]];
      A.renderSubs();
    },
    "save-exercise": () => {
      const data = A.ui.modal.data, e = E.clone(data.e);
      e.name = $("edit-name").value.trim();
      e.muscle = $("edit-muscle").value.trim();
      if (!e.name || !e.muscle) throw new Error("Name and primary muscle are required.");
      e.block = $("edit-block").value;
      e.type = $("edit-type").value;
      e.min = n("edit-min", 1, 3600, true);
      e.max = n("edit-max", e.min, 3600, true);
      e.sets = n("edit-sets", 1, 20, true);
      e.rest = $("edit-rest").value === "" ? null : n("edit-rest", 0, 1800, true);
      e.equipment = $("edit-equipment").value;
      e.equipmentTag = $("edit-equipment-tag").value.trim().slice(0, 120);
      e.increment = n("edit-increment", 0.01, 100);
      e.priority = Number($("edit-priority").value);
      e.group = $("edit-group").value;
      if (["deadlift", "squats", "farmer-carries"].includes(e.id)) e.group = "SOLO";
      e.primary = $("edit-primary").checked;
      e.compound = $("edit-compound").checked;
      e.warmup = $("edit-warmup").checked;
      e.active = $("edit-active").checked;
      e.note = $("edit-note").value.slice(0, 2e3);
      e.substitutes = [...data.substitutes];
      if (data.id) {
        A.s().exercises = A.s().exercises.map((x) => x.id === e.id ? e : x);
        const t = A.s().targets[e.id];
        if (t.manual !== true) {
          t.reps = Math.min(e.max, Math.max(e.min, t.reps));
          if (t.weight !== null) t.weight = E.roundWeight(A.s(), e, t.weight);
        }
      } else {
        A.s().exercises.push(e);
        A.s().targets[e.id] = { weight: e.type === "bodyweight" || e.equipment === "bodyweight" ? 0 : null, reps: e.min };
      }
      A.save();
      A.refreshPlanned();
      A.close();
      A.render();
      A.toast("Exercise saved.");
    },
    "archive-exercise": (d) => A.confirm("Archive this exercise?", "It is removed from new routines, not from your history. Show archived exercises in the Library to bring it back.", "archive-actual", "Archive", { id: d.id }),
    "setting-toggle": (d) => {
      A.captureLog();
      A.s().settings[d.key] = !A.s().settings[d.key];
      A.save();
      A.refreshPlanned();
      if (["sound", "vibrate"].includes(d.key)) refreshActiveTimer();
      A.render();
    },
    "save-timers": () => {
      const next = { rest: n("setting-rest", 0, 1800, true), transition: n("setting-transition", 0, 120, true), warmupRest: n("setting-warmupRest", 0, 300, true) };
      Object.assign(A.s().settings, next);
      A.save();
      A.refreshPlanned();
      A.toast("Defaults saved. New plans use these times; the current countdown is unchanged.");
    },
    "save-progression": () => {
      A.s().settings.safeJump = n("setting-safeJump", 1, 100);
      A.s().settings.stallSessions = n("setting-stallSessions", 2, 20, true);
      recomputeSuggestions();
      A.save();
      A.render();
      A.toast("Progression preferences saved.");
    },
    "equipment": () => A.openEquipment(),
    "save-equipment": () => {
      const cfg = E.clone(A.s().settings);
      cfg.barWeight = n("equipment-bar", 0, 100);
      cfg.plates = $("equipment-plates").value.split(",").map((v) => v.trim()).filter(Boolean).map((v) => {
        const m = v.match(/^(\d+(?:\.\d+)?)\s*[x×:]\s*(\d+)$/i);
        if (!m) throw new Error("Use plates like 1.25x2, 5x2.");
        const weight = Number(m[1]), pairs = Number(m[2]);
        if (weight < 0.1 || weight > 100 || pairs < 0 || pairs > 12) throw new Error("Plate weight 0.1–100 kg; 0–12 pairs.");
        return { weight, pairs };
      });
      if (cfg.plates.length > 20) throw new Error("Use at most 20 plate denominations.");
      for (const key of ["dumbbells", "cables", "machines", "addedLoads"]) {
        const values = $("equipment-" + key).value.split(",").map((v) => v.trim()).filter(Boolean).map(Number);
        if (!values.length || values.length > 1e3 || values.some((v) => !Number.isFinite(v) || v < 0 || v > 1e3)) throw new Error("Enter a nonempty comma-separated load list from 0 to 1,000 kg.");
        cfg[key] = [...new Set(values)].sort((a, b) => a - b);
      }
      if (!cfg.addedLoads.includes(0)) cfg.addedLoads.unshift(0);
      A.s().settings = cfg;
      let kept = 0;
      for (const e of A.s().exercises) {
        const t = A.s().targets[e.id];
        if (t.manual === true) {
          kept++;
          continue;
        }
        if (t.weight !== null) t.weight = E.roundWeight(A.s(), e, t.weight);
      }
      recomputeSuggestions();
      A.save();
      A.refreshPlanned();
      A.close();
      A.render();
      A.toast("Loadable weights updated." + (kept ? " " + kept + " manual target" + (kept === 1 ? "" : "s") + " kept exactly as saved." : ""), 5500);
    },
    "pairing": () => A.openPairing(),
    "reset-pairs": () => A.confirm("Reset pairing overrides?", "This clears your per-exercise overrides and restores the default symmetric group rules. Exercise group assignments stay as you edited them.", "reset-pairs-actual", "Reset", { id: A.ui.modal.data.id }),
    "reminder-day": (d) => {
      const days = A.s().settings.reminders.days, day = Number(d.day);
      A.s().settings.reminders.days = days.includes(day) ? days.filter((x) => x !== day) : [...days, day];
      A.save();
      syncReminders();
      A.render();
    },
    "notification-permission": () => {
      if (!A.Store.native) {
        A.previewInfo();
        return;
      }
      root.Native.requestNotifications();
    },
    "alarm-permission": () => {
      if (!A.Store.native) {
        A.previewInfo();
        return;
      }
      root.Native.requestExactAlarms();
    },
    "test-alert": () => {
      A.alert();
      A.toast("Completion alert tested. Check media / alarm volume if silent.");
    },
    "export": () => {
      A.captureLog();
      A.save();
      const json = JSON.stringify(__spreadProps(__spreadValues({}, E.clone(A.s())), { exportedAt: (/* @__PURE__ */ new Date()).toISOString() }), null, 2), name = "forge-backup-" + E.localDate() + ".json";
      if (A.Store.native) {
        root.Native.exportBackup(json, name);
        A.toast("Choose where to save your backup.");
      } else {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" })), a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2e3);
        A.toast("JSON backup exported.");
      }
    },
    "import": () => {
      if (A.Store.native) root.Native.importBackup();
      else $("backup-file").click();
    },
    "save-email-backup": () => {
      var _a2, _b2, _c, _d, _e;
      const enabled = !!((_a2 = $("email-backup-enabled")) == null ? void 0 : _a2.checked);
      const includeHistory = !!((_b2 = $("email-backup-history")) == null ? void 0 : _b2.checked);
      const recipient = ((_c = $("email-backup-recipient")) == null ? void 0 : _c.value) || "";
      const endpointUrl = ((_d = $("email-backup-url")) == null ? void 0 : _d.value) || "";
      const sharedToken = ((_e = $("email-backup-token")) == null ? void 0 : _e.value) || "";
      A.Backup.saveConfig({ enabled, includeHistory, recipient, endpointUrl, sharedToken });
      if ($("email-backup-token")) $("email-backup-token").value = "";
      A.render();
      A.toast(enabled ? "Email target backup settings saved and active." : "Email target backup settings saved (auto-send is off).", 5e3);
    },
    "email-backup-test": () => {
      var _a2, _b2, _c, _d, _e;
      if ($("email-backup-recipient") || $("email-backup-url") || $("email-backup-token")) {
        const cur = A.Backup.getStatus();
        const recipient = (_b2 = (_a2 = $("email-backup-recipient")) == null ? void 0 : _a2.value) != null ? _b2 : cur.recipient;
        const endpointUrl = (_d = (_c = $("email-backup-url")) == null ? void 0 : _c.value) != null ? _d : cur.endpointUrl;
        const sharedToken = ((_e = $("email-backup-token")) == null ? void 0 : _e.value) || "";
        const enabled = $("email-backup-enabled") ? $("email-backup-enabled").checked : cur.enabled;
        const includeHistory = $("email-backup-history") ? $("email-backup-history").checked : cur.includeHistory;
        if (recipient.trim() || endpointUrl.trim() || sharedToken.trim()) {
          A.Backup.saveConfig({ enabled, includeHistory, recipient, endpointUrl, sharedToken });
          if ($("email-backup-token")) $("email-backup-token").value = "";
        }
      }
      A.toast("Sending test email…", 3500);
      Promise.resolve(A.Backup.sendTestEmail(A.s())).then((res) => {
        if (res && res.asyncNative) return;
        A.render();
        if (res && res.ok) A.toast("Test email sent. Check your Gmail inbox.", 5500);
        else A.toast("Test email failed: " + ((res == null ? void 0 : res.error) || "Unknown error"), 7500);
      }).catch((e) => A.toast("Test email failed: " + e.message, 7500));
    },
    "email-backup-send-now": () => {
      var _a2, _b2, _c, _d, _e;
      if ($("email-backup-recipient") || $("email-backup-url") || $("email-backup-token")) {
        const cur = A.Backup.getStatus();
        const recipient = (_b2 = (_a2 = $("email-backup-recipient")) == null ? void 0 : _a2.value) != null ? _b2 : cur.recipient;
        const endpointUrl = (_d = (_c = $("email-backup-url")) == null ? void 0 : _c.value) != null ? _d : cur.endpointUrl;
        const sharedToken = ((_e = $("email-backup-token")) == null ? void 0 : _e.value) || "";
        const enabled = $("email-backup-enabled") ? $("email-backup-enabled").checked : cur.enabled;
        const includeHistory = $("email-backup-history") ? $("email-backup-history").checked : cur.includeHistory;
        if (recipient.trim() || endpointUrl.trim() || sharedToken.trim()) {
          A.Backup.saveConfig({ enabled, includeHistory, recipient, endpointUrl, sharedToken });
          if ($("email-backup-token")) $("email-backup-token").value = "";
        }
      }
      A.toast("Sending target backup…", 3500);
      Promise.resolve(A.Backup.sendBackupNow(A.s())).then((res) => {
        if (res && res.asyncNative) return;
        A.render();
        if (res && res.ok) A.toast("Target backup emailed to your inbox.", 5500);
        else A.toast((res == null ? void 0 : res.queuedOffline) ? res.error : "Email backup failed: " + ((res == null ? void 0 : res.error) || "Unknown error"), 7500);
      }).catch((e) => A.toast("Email backup failed: " + e.message, 7500));
    },
    "email-backup-retry": () => {
      A.toast("Retrying queued email backup(s)…", 3500);
      Promise.resolve(A.Backup.retryPending()).then((res) => {
        if (res && res.delegatedToNative) return;
        A.render();
        if (res && res.ok) A.toast("Queued email backup(s) delivered.", 5500);
        else A.toast("Retry incomplete: " + ((res == null ? void 0 : res.error) || "Still offline or rejected."), 7500);
      }).catch((e) => A.toast("Retry failed: " + e.message, 7500));
    },
    "email-backup-guide": () => A.openEmailBackupGuide(),
    "export-target-backup": () => {
      A.captureLog();
      A.save();
      const status = A.Backup.getStatus();
      const doc = A.BackupLib.buildTargetBackup(A.s(), { reason: "local-export", includeHistory: status.includeHistory });
      const json = JSON.stringify(doc, null, 2);
      const name = A.BackupLib.buildBackupFilename(Date.now());
      if (A.Store.native) {
        root.Native.exportBackup(json, name);
        A.toast("Choose where to save your target backup.");
      } else {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" })), a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2e3);
        A.toast("Target backup exported.");
      }
    },
    "import-target-backup": () => {
      if (A.Store.native && typeof root.Native.importTargetBackup === "function") root.Native.importTargetBackup();
      else $("target-backup-file").click();
    },
    "restore-targets-confirm": () => {
      try {
        const doc = A.ui.modal.data.doc;
        const applied = A.BackupLib.applyTargetBackup(A.s(), doc);
        A.Store.replaceState(applied.state, { reason: "restore-target-backup" });
        A.refreshPlanned();
        A.close();
        A.render();
        const skipMsg = applied.skippedUnknownExercises.length ? " (" + applied.skippedUnknownExercises.length + " unknown exercise(s) skipped)" : "";
        A.toast("Targets restored (" + applied.restoredManual + " manual, " + applied.restoredAutomatic + " automatic)" + skipMsg + ". Safety snapshot saved in Previous workspace.", 7500);
      } catch (e) {
        A.toast("Target restore failed: " + e.message + " Your current workspace is unchanged.", 9e3);
      }
    },
    "restore-confirm": () => {
      var _a2, _b2, _c;
      try {
        const imported = E.clone(A.ui.modal.data.imported);
        if (((_a2 = imported.session) == null ? void 0 : _a2.timer) && imported.session.timer.deadline <= Date.now()) imported.session.timer = null;
        if (imported.session) {
          if (!imported.session.workTimer || imported.session.workTimer.deadline <= Date.now()) imported.session.workTimer = null;
        }
        const persisted = A.Store.replaceState(imported, { reason: "import-backup" });
        A.cancelTimer();
        A.cancelWorkTimer();
        A.ui.planned = null;
        A.ui.lastCommitted = null;
        A.ui.progressExercise = persisted.exercises[0].id;
        syncReminders();
        if ((_b2 = persisted.session) == null ? void 0 : _b2.timer) A.scheduleTimer();
        if ((_c = persisted.session) == null ? void 0 : _c.workTimer) A.scheduleWorkTimer();
        A.close();
        A.navigate(persisted.session ? "session" : "today");
        A.toast("Workspace restored. All data stays on this device.");
      } catch (e) {
        A.toast("Restore failed: " + e.message + " Your current workspace is unchanged.", 9e3);
      }
    }
  };
  A.actions = actions;
  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    const action = actions[target.dataset.action];
    if (!action) return;
    event.preventDefault();
    try {
      action(target.dataset, event, target);
    } catch (e) {
      A.toast(e.message, 5e3);
      console.warn("Forge:", e.message);
    }
  });
  document.addEventListener("change", (event) => {
    var _a2, _b2;
    const el = event.target, s = A.s();
    try {
      if (el.id === "time-budget") {
        const v = el.value === "" ? null : Number(el.value);
        if (v !== null && (!Number.isFinite(v) || v < 5 || v > 240)) throw new Error("Time budget: 5–240 minutes, or leave blank.");
        s.settings.budget = v;
        A.ui.planned = null;
        A.save();
        A.render();
      }
      if (el.id === "progress-exercise") {
        A.ui.progressExercise = el.value;
        A.render();
      }
      if (el.id === "preview-block") {
        A.ui.previewBlock = el.value;
        A.render();
      }
      if (el.id === "show-subs") {
        A.ui.showSubs = el.checked;
        A.render();
      }
      if (el.id === "show-archived") {
        A.ui.showArchived = el.checked;
        A.render();
      }
      if (el.id === "pair-exercise") A.openPairing(el.value);
      if (el.classList.contains("pair-check")) {
        const ea = E.ex(s, el.dataset.a), eb = E.ex(s, el.dataset.b), k = E.key(ea.id, eb.id), defaultValue = E.canPair(__spreadProps(__spreadValues({}, s), { pairOverrides: {} }), ea, eb);
        if (defaultValue === el.checked) delete s.pairOverrides[k];
        else s.pairOverrides[k] = el.checked;
        A.save();
        A.refreshPlanned();
      }
      if (el.id === "reminder-time") {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(el.value)) throw new Error("Choose a valid reminder time.");
        s.settings.reminders.time = el.value;
        A.save();
        syncReminders();
      }
      if (["log-reps", "log-weight", "log-note", "log-failed"].includes(el.id)) {
        A.captureLog();
        A.save();
      }
      if (el.id === "edit-type" && el.value === "bodyweight") $("edit-equipment").value = "bodyweight";
      if (el.id === "backup-file" && ((_a2 = el.files) == null ? void 0 : _a2.length)) {
        const file = el.files[0];
        if (file.size > 64 * 1024 * 1024) throw new Error("Backup exceeds the 64 MB limit.");
        file.text().then(A.importData).catch((e) => A.toast(e.message));
        el.value = "";
      }
      if (el.id === "target-backup-file" && ((_b2 = el.files) == null ? void 0 : _b2.length)) {
        const file = el.files[0];
        if (file.size > 16 * 1024 * 1024) throw new Error("Target backup exceeds the 16 MB limit.");
        file.text().then(A.openTargetRestoreModal).catch((e) => A.toast(e.message));
        el.value = "";
      }
    } catch (e) {
      A.toast(e.message, 6e3);
    }
  });
  document.addEventListener("input", (event) => {
    var _a2, _b2;
    const el = event.target;
    if (el.id === "exercise-search") {
      const caret = el.selectionStart;
      A.ui.search = el.value;
      A.render();
      (_a2 = $("exercise-search")) == null ? void 0 : _a2.focus();
      (_b2 = $("exercise-search")) == null ? void 0 : _b2.setSelectionRange(caret, caret);
    }
    if (["log-reps", "log-weight", "log-note", "log-failed"].includes(el.id)) {
      A.captureLog();
      A.save();
    }
    if (el.id === "finish-note" && A.s().session) {
      A.s().session.note = el.value.slice(0, 5e3);
      A.save();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (!A.ui.modal) return;
    if (event.key === "Escape") {
      A.close();
      return;
    }
    if (event.key === "Tab") {
      const focusable = [...document.querySelectorAll(".modal button:not(:disabled),.modal input:not(:disabled),.modal select,.modal textarea")].filter((e) => e.offsetParent !== null);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last == null ? void 0 : last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first == null ? void 0 : first.focus();
      }
    }
  });
  const expire = () => {
    var _a2;
    if (!((_a2 = A.s().session) == null ? void 0 : _a2.timer)) return;
    A.captureLog();
    A.s().session.timer = null;
    A.save();
    if (!A.Store.native) A.alert();
    A.render();
    A.toast(A.s().session.queue.length ? "Rest complete. Your next set is ready." : "Final rest complete. Confirm and COMMIT.", 2200);
  };
  const expireWork = (complete) => {
    var _a2;
    const s = A.s(), timer = (_a2 = s.session) == null ? void 0 : _a2.workTimer;
    if (!timer) return false;
    const result = E.finishWork(s, complete ? { elapsed: timer.total, at: Date.now() } : { at: Date.now() });
    if (!result) return false;
    if (A.Store.native) root.Native.cancelTimer("work");
    if (!A.Store.native) A.alert();
    A.scheduleTimer();
    A.save();
    A.render();
    A.toast((result.early ? "Hold ended after " : "Hold complete: ") + result.seconds + "s. Confirm the set, then rest.", 3800);
    return true;
  };
  setInterval(() => {
    const session = A.s().session;
    if (!session) return;
    const work = session.workTimer;
    if (work) {
      const remaining = Math.max(0, Math.ceil((work.deadline - Date.now()) / 1e3));
      if ($("work-timer-text")) $("work-timer-text").textContent = A.time(remaining);
      if ($("work-timer-ring")) $("work-timer-ring").setAttribute("stroke-dashoffset", String(320.44 * (1 - Math.min(1, remaining / Math.max(1, work.total)))));
      if (work.deadline <= Date.now()) expireWork();
      return;
    }
    const timer = session.timer;
    if (!timer) return;
    const left = Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1e3));
    if ($("timer-text")) $("timer-text").textContent = A.time(left);
    if ($("floating-timer-text")) $("floating-timer-text").textContent = A.time(left);
    if ($("timer-ring")) $("timer-ring").setAttribute("stroke-dashoffset", String(320.44 * (1 - Math.min(1, left / Math.max(1, timer.total)))));
    if (timer.deadline <= Date.now()) expire();
  }, 250);
  A.syncNativeTimer = (text = null) => {
    var _a2, _b2;
    if (!A.Store.native || !root.Native.timerState) return;
    try {
      const status = JSON.parse(text || root.Native.timerState()), s = A.s();
      const t = (_a2 = s.session) == null ? void 0 : _a2.timer;
      if (t && (Number(status.cancelled) === t.deadline || Number(status.delivered) === t.deadline)) {
        A.captureLog();
        s.session.timer = null;
        A.save();
        A.render();
      }
      const w = (_b2 = s.session) == null ? void 0 : _b2.workTimer;
      if (w && Number(status.workDelivered) === w.deadline) expireWork(true);
      else if (w && Number(status.workCancelled) === w.deadline) {
        s.session.workTimer = null;
        A.save();
        A.render();
      }
    } catch (e) {
    }
  };
  root.onNativeTimerState = (text) => A.syncNativeTimer(text);
  root.onNativeTimerFinished = (deadline) => {
    var _a2;
    const t = (_a2 = A.s().session) == null ? void 0 : _a2.timer;
    if (t && Math.abs(t.deadline - Number(deadline)) < 500) expire();
  };
  root.onNativeTimerCancelled = (deadline) => {
    var _a2;
    const t = (_a2 = A.s().session) == null ? void 0 : _a2.timer;
    if (t && Math.abs(t.deadline - Number(deadline)) < 500) {
      A.captureLog();
      A.s().session.timer = null;
      A.save();
      A.render();
    }
  };
  root.onNativeWorkFinished = (deadline) => {
    var _a2;
    const w = (_a2 = A.s().session) == null ? void 0 : _a2.workTimer;
    if (w && Math.abs(w.deadline - Number(deadline)) < 500) expireWork(true);
  };
  root.onNativeWorkCancelled = (deadline) => {
    var _a2;
    const s = A.s(), w = (_a2 = s.session) == null ? void 0 : _a2.workTimer;
    if (w && Math.abs(w.deadline - Number(deadline)) < 500) {
      s.session.workTimer = null;
      A.save();
      A.render();
    }
  };
  root.onNativeImport = (text) => A.importData(text);
  root.onNativeTargetBackupImport = (text) => A.openTargetRestoreModal(text);
  root.onNativeEmailBackupStatus = () => {
    if (A.ui.route === "settings" && !A.ui.modal) A.render();
  };
  root.onNativeMessage = (text) => A.toast(text, 5e3);
  root.onNativePermissions = () => {
    if (A.ui.route === "settings" && !A.ui.modal) A.render();
  };
  root.onNativeResume = () => {
    var _a2;
    A.screenAwake();
    A.syncNativeTimer();
    if (((_a2 = A.Backup) == null ? void 0 : _a2.getStatus().pendingCount) > 0) Promise.resolve(A.Backup.retryPending()).catch(() => {
    });
  };
  root.onNativeBack = () => {
    if (A.ui.modal) {
      A.close();
      return true;
    }
    if (A.ui.route !== "today" && !A.s().session) {
      A.navigate("today");
      return true;
    }
    if (A.ui.route !== "session" && A.s().session) {
      A.navigate("session");
      return true;
    }
    return false;
  };
  root.addEventListener("online", () => {
    var _a2;
    if (((_a2 = A.Backup) == null ? void 0 : _a2.getStatus().pendingCount) > 0) Promise.resolve(A.Backup.retryPending()).catch(() => {
    });
  });
  document.addEventListener("visibilitychange", () => {
    var _a2;
    if (document.visibilityState === "visible") {
      A.screenAwake();
      if (((_a2 = A.s().session) == null ? void 0 : _a2.timer) && A.s().session.timer.deadline <= Date.now()) expire();
    } else {
      A.captureLog();
      A.save();
    }
  });
  A.render();
  A.screenAwake();
  if (A.Store.native) syncReminders();
  if (!A.Store.native && ((_a = A.Backup) == null ? void 0 : _a.getStatus().pendingCount) > 0) {
    Promise.resolve(A.Backup.retryPending()).catch(() => {
    });
  }
  if (A.s().session) {
    A.syncNativeTimer();
    if (A.s().session.timer) {
      if (A.s().session.timer.deadline <= Date.now()) A.s().session.timer = null;
      else A.scheduleTimer();
    }
    let workResumed = false;
    const pendingWork = (_b = A.s().session) == null ? void 0 : _b.workTimer;
    if (pendingWork) {
      if (pendingWork.deadline <= Date.now()) workResumed = expireWork(pendingWork.deadline < Date.now() - 2e3);
      else A.scheduleWorkTimer();
    }
    if (!workResumed) A.toast("Workout resumed. Your last set is safe.", 4e3);
    A.render();
  }
  if (!A.Store.error && !A.Store.locked) A.save();
  if (A.Store.error || A.Store.locked) A.openStorageRecovery();
})(window);
