// Builds outputs/TCS_AI_Deflation_Strategy.pptx. Every number comes from data/derived.json
// (built by src/derive.py from Project 1 and Project 2 outputs) or from data/new_sources.csv (N1-N8).
// Run: node src/build_deck.js
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
// Optional: writes the palette into the PowerPoint theme. Without it the deck still builds; only theme-linked colours fall back to Office defaults.
let applyTheme = async () => console.log("apply_theme.js not found: theme colours not embedded");
try { ({ applyTheme } = require(path.join(process.env.PPTX_SKILL || "", "scripts/apply_theme.js"))); } catch (e) { /* optional */ }

const ROOT = path.resolve(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "data/derived.json"), "utf8"));
const T = D.tcs, P = D.peers, M = D.market;
const mn = v => String(v).replace("-", "−");
const sg = (v, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d) + "%";
const OUT = path.join(ROOT, "outputs/TCS_AI_Deflation_Strategy.pptx");

// ---------- theme ----------
// Palette: purple-led, with red used sparingly for critical points.
const THEME = {
  name: "AI Deflation Case",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "3A3A3C", lt1: "FFFFFF", dk2: "301038", lt2: "F1F1F1",
    accent1: "43224D", accent2: "3265AA", accent3: "E0044E", accent4: "776EA9",
    accent5: "76767A", accent6: "A297B4", hlink: "3265AA", folHlink: "776EA9",
  },
};
const HEX = { ink: "3A3A3C", teal: "43224D", dark: "301038", amber: "3265AA", red: "E0044E", green: "3265AA", grey: "76767A", light: "F1F1F1", pale: "A297B4", line: "D6D6D6", white: "FFFFFF", hi: "F288AC", soft: "E4DDEA" };
const FONT = "+mn-lt";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.author = "Utkarsh Saxena";
pres.company = "Independent portfolio project";
pres.title = "Getting ahead of AI deflation: a growth agenda for TCS";
pres.subject = "AI-assisted consulting report (Portfolio Project 3)";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const FOOT = "© 2026 Utkarsh Saxena  ·  Independent portfolio case on public data  ·  not affiliated with or endorsed by TCS  ·  not investment advice";
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.white },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.5, y: 0.28, w: 12.3, h: 0.3, fontSize: 11, bold: true, color: C.accent3, charSpacing: 1, margin: 0, valign: "top" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.58, w: 12.3, h: 0.95, fontFace: THEME.headFontFace, fontSize: 22, bold: true, color: C.accent1, margin: 0, valign: "top", align: "left" }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 7.1, w: 10.5, h: 0.25, fontSize: 9, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.1, w: 0.5, h: 0.25, fontSize: 9, color: HEX.grey, align: "right", margin: 0 },
});
pres.defineSlideMaster({
  title: "DARK",
  background: { color: HEX.dark },
  objects: [],
});

const tb = (s, text, o) => s.addText(text, Object.assign({ margin: 0, isTextBox: true, fontSize: 14, color: C.text1, valign: "top" }, o));
const source = (s, text) => tb(s, "Source: " + text, { x: 0.5, y: 6.62, w: 12.3, h: 0.4, fontSize: 10, color: C.accent5, valign: "bottom" });
const content = (sec, kicker, title) => {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
};
const card = (s, x, y, w, h, fill = HEX.light, name) =>
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, objectName: name });
const chartBase = () => ({
  catAxisLabelColor: HEX.ink, valAxisLabelColor: HEX.grey, catAxisLabelFontSize: 11, valAxisLabelFontSize: 10,
  catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, dataLabelFontFace: FONT, dataLabelFontSize: 11, dataLabelColor: HEX.ink,
  valGridLine: { color: "E3E8E7", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  titleFontFace: FONT, titleFontSize: 12, titleColor: HEX.ink,
  catAxisLineShow: true, catAxisLineColor: "BFC9C7", valAxisLineShow: false,
});

// ================= 1. Title =================
pres.addSection({ title: "Introduction" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Introduction" });
  tb(s, "PORTFOLIO PROJECT 3 OF 3  ·  AI-ASSISTED CONSULTING REPORT", { x: 0.7, y: 0.8, w: 11.5, h: 0.35, fontSize: 12, bold: true, color: HEX.pale, charSpacing: 1 });
  tb(s, "Getting ahead of AI deflation", { x: 0.7, y: 1.6, w: 11.5, h: 1.1, fontFace: "Arial", fontSize: 44, bold: true, color: C.background1 });
  tb(s, "A growth agenda for TCS: how an Indian IT services leader should respond when AI shrinks its traditional services business", { x: 0.7, y: 2.75, w: 9.8, h: 1.0, fontSize: 20, color: C.background1 });
  const stats = [[`$${T.ai_runrate_bn.toFixed(1)} bn`, "TCS AI services revenue run-rate"], [sg(T.non_ai_growth_pct), "traditional services (non-AI) revenue growth a year"], [`~${D.ai_needed_flat_pct}%`, "AI growth needed just to stand still"]];
  stats.forEach(([big, lab], i) => {
    const x = 0.7 + i * 3.7;
    tb(s, big, { x, y: 4.25, w: 3.4, h: 0.75, fontFace: "Arial", fontSize: 36, bold: true, color: i === 0 ? C.background1 : HEX.hi });
    tb(s, lab, { x, y: 5.0, w: 3.4, h: 0.4, fontSize: 14, color: HEX.pale });
  });
  tb(s, "Utkarsh Saxena  ·  November 2026  ·  Built on Project 1 (AI competitive intelligence tracker) and Project 2 (GenAI services market analytics)", { x: 0.7, y: 6.15, w: 11.8, h: 0.35, fontSize: 12, color: C.background1 });
  tb(s, FOOT, { x: 0.7, y: 6.55, w: 11.8, h: 0.3, fontSize: 10, color: HEX.pale });
  s.addNotes("Independent case built on my two earlier projects. The client framing (TCS leadership) is hypothetical; every number is from Project 1, Project 2 or a cited public source.");
}

// ================= 2. Executive summary (one page) =================
{
  const K = D.ceo;
  const s = content("Introduction", "EXECUTIVE SUMMARY",
    `TCS is winning the AI race, but its $${T.non_ai_runrate_bn.toFixed(1)} bn traditional services business is shrinking. Fix that before chasing the AI headline`);
  const XS = { light: "F4F1F6", line: "DDD6E3", soft: "E4DDEA" };
  const box = (x, y, w, h, fill, name, line) =>
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: line || fill, width: 0.75 }, objectName: name });
  const label = (text, x, y, w, color) => tb(s, text, { x, y, w, h: 0.26, fontSize: 11, bold: true, color, charSpacing: 2 });

  // Row 1: the problem in four numbers
  label("THE PROBLEM IN FOUR NUMBERS", 0.5, 1.62, 6, C.accent5);
  const kpis = [
    [`$${T.ai_runrate_bn.toFixed(1)} bn`, `AI services revenue run-rate, up ${T.ai_3q_growth_pct}% in three quarters`, HEX.teal],
    [sg(T.non_ai_growth_pct), `a year: the $${T.non_ai_runrate_bn.toFixed(1)} bn traditional services business is shrinking`, HEX.red],
    [`+${T.yoy_usd_pct}%`, `growth vs ${M.gartner_it_services_growth_pct}% for the market (different bases): TCS trails`, HEX.red],
    [`~${D.ai_needed_flat_pct}%`, "a year of AI growth needed just to keep revenue flat", HEX.red],
  ];
  const kw = 2.925, kg = 0.2;
  kpis.forEach(([big, txt, col], i) => {
    const x = 0.5 + i * (kw + kg);
    box(x, 1.92, kw, 1.06, XS.light, "kpi-" + i);
    tb(s, big, { x: x + 0.18, y: 1.98, w: kw - 0.3, h: 0.52, fontFace: "Arial", fontSize: 28, bold: true, color: col });
    tb(s, txt, { x: x + 0.18, y: 2.5, w: kw - 0.3, h: 0.44, fontSize: 12.5, color: HEX.ink });
  });

  // Row 2 left: the insight
  const top = 3.13, hgt = 2.9;
  box(0.5, top, 5.9, hgt, HEX.dark, "insight");
  label("OUR INSIGHT", 0.75, top + 0.2, 3, HEX.hi);
  tb(s, `~${K.non_ai_vs_ai_ratio}×`, { x: 0.75, y: top + 0.5, w: 1.75, h: 0.9, fontFace: "Arial", fontSize: 54, bold: true, color: HEX.hi, valign: "middle" });
  tb(s, [
    { text: `One point of traditional services growth is worth ~${K.non_ai_vs_ai_ratio} points of AI growth.`, options: { bold: true, color: HEX.white, breakLine: true } },
    { text: `Lifting traditional services adds ~${K.non_ai_fix_total_pts} pts of growth a year (~$${K.non_ai_fix_value_bn.toFixed(1)} bn).`, options: { color: XS.soft } },
  ], { x: 2.6, y: top + 0.52, w: 3.65, h: 0.9, fontSize: 14, valign: "middle", paraSpaceAfter: 3 });
  tb(s, "Why traditional services are slipping", { x: 0.75, y: top + 1.62, w: 5.4, h: 0.26, fontSize: 12.5, bold: true, color: HEX.hi });
  tb(s, [
    { text: "Hidden price deflation: ", options: { bold: true, color: HEX.white } },
    { text: `book-to-bill ranks #${K.btb_rank} of 8, growth only #${K.growth_rank_cc}`, options: { color: XS.soft, breakLine: true } },
    { text: "Scale has become a cost: ", options: { bold: true, color: HEX.white } },
    { text: `every $1k of revenue per employee kept is ~$${K.rpe_1k_value_bn} bn`, options: { color: XS.soft, breakLine: true } },
    { text: "Breadth, not depth: ", options: { bold: true, color: HEX.white } },
    { text: `${T.p1_events} AI announcements, yet growth ranks #${K.growth_rank_cc} of 8`, options: { color: XS.soft } },
  ], { x: 0.75, y: top + 1.95, w: 5.5, h: 0.8, fontSize: 12.5, paraSpaceAfter: 3 });

  // Row 2 right: four decisions
  const dx = 6.6, dw = 6.2;
  box(dx, top, dw, hgt, HEX.white, "decisions", XS.line);
  label("FOUR DECISIONS FOR THIS QUARTER", dx + 0.25, top + 0.2, 5, C.accent3);
  const dec = [
    ["Lead the re-pricing", "Pilot outcome pricing on renewals due within 24 months"],
    ["Turn alliances into capacity", "Back 2–3 AI platforms and publish certified headcount"],
    ["Win share, not just deals", "Launch a GCC-takeover offer and a scale M&A screen"],
    ["Make traditional services growth a board KPI", "Report it next to AI services revenue every quarter"],
  ];
  dec.forEach(([h, d], i) => {
    const y = top + 0.55 + i * 0.5;
    s.addShape(pres.shapes.OVAL, { x: dx + 0.25, y: y + 0.04, w: 0.36, h: 0.36, fill: { color: HEX.teal }, line: { color: HEX.teal }, objectName: "dec-" + i });
    tb(s, String(i + 1), { x: dx + 0.25, y: y + 0.04, w: 0.36, h: 0.36, fontSize: 13, bold: true, color: HEX.white, align: "center", valign: "middle" });
    tb(s, h, { x: dx + 0.75, y, w: dw - 0.95, h: 0.24, fontSize: 13.5, bold: true, color: HEX.teal });
    tb(s, d, { x: dx + 0.75, y: y + 0.22, w: dw - 0.95, h: 0.22, fontSize: 12.5, color: HEX.ink });
  });
  tb(s, [{ text: "Stop: ", options: { bold: true, color: C.accent3 } }, { text: "chasing the AI headline and adding partnership announcements", options: { color: HEX.grey } }],
    { x: dx + 0.25, y: top + hgt - 0.34, w: dw - 0.45, h: 0.24, fontSize: 12, valign: "middle" });

  // Row 3: the 24-month test
  const ty = 6.13;
  box(0.5, ty, 12.3, 0.55, XS.soft, "test");
  tb(s, "THE 24-MONTH TEST", { x: 0.72, y: ty, w: 2.2, h: 0.55, fontSize: 11, bold: true, color: HEX.teal, charSpacing: 2, valign: "middle" });
  [["Traditional growth", `${sg(T.non_ai_growth_pct)} → ≥ 0%`], ["Outcome-priced revenue", "disclosed"], ["Revenue per employee", `$${T.rev_per_employee_k}k → $${D.rpe_peer_median_k}k`]].forEach(([k, v], i) => {
    tb(s, [{ text: k + "  ", options: { color: HEX.ink } }, { text: v, options: { bold: true, color: HEX.teal } }], { x: 3.0 + i * 3.27, y: ty, w: 3.15, h: 0.55, fontSize: 13.5, valign: "middle" });
  });
  tb(s, "Source: TCS quarterly results (latest quarter = calendar Q3 2026, run-rate = quarter × 4), Gartner IT services forecast, eight-company peer set. Insights and decisions are the author's judgement; the price-deflation point is a hypothesis to test on renewal pricing.",
    { x: 0.5, y: 6.73, w: 12.3, h: 0.32, fontSize: 9, color: C.accent5 });
  s.addNotes(`Read the title, then left to right. If there is time for one number, use the ~${K.non_ai_vs_ai_ratio}x: one point of traditional services growth is worth about ${K.non_ai_vs_ai_ratio} points of AI growth. Then ask for the four decisions and agree the 24-month test.`);
}

// ================= 3. Question and objectives =================
{
  const s = content("Introduction", "THE QUESTION",
    "How should TCS respond to AI deflation over the next 24–36 months?");
  tb(s, "Three framings considered", { x: 0.5, y: 1.62, w: 7.4, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  const hdr = { bold: true, color: HEX.white, fill: { color: HEX.teal }, fontSize: 12, fontFace: FONT };
  const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12, color: HEX.ink, fontFace: FONT, valign: "middle" }, o) });
  const rows = [
    [{ text: "Client and question", options: hdr }, { text: "Strength of evidence", options: hdr }, { text: "Verdict", options: hdr }],
    [cell("A. TCS: how to respond to AI deflation", { bold: true }), cell("Company-reported AI services revenue (grade A), four quarters of history, clearest tension: strong bookings, slow growth"), cell("Chosen", { bold: true, color: HEX.green })],
    [cell("B. Infosys: why AI is not lifting growth"), cell("Fastest traditional-services decline (−5.9%/yr), but Infosys uses the broadest AI definition, so the finding is the least robust"), cell("Not chosen", { color: HEX.grey })],
    [cell("C. A GCC / enterprise buyer: how to capture AI savings in vendor contracts"), cell("Strong question, but Projects 1 and 2 hold vendor-side data, not contract or buyer data"), cell("Not chosen", { color: HEX.grey })],
  ];
  s.addTable(rows, { x: 0.5, y: 2.05, w: 7.4, colW: [2.4, 3.9, 1.1], rowH: [0.4, 1.05, 1.05, 1.05], border: { type: "solid", color: HEX.line, pt: 0.75 }, fill: { color: HEX.white }, margin: 0.08, objectName: "options-table" });
  card(s, 8.3, 1.62, 4.5, 4.0, HEX.light, "objectives");
  tb(s, "Objectives", { x: 8.5, y: 1.78, w: 4.1, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  tb(s, [
    { text: "Test whether AI is net-additive for TCS", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "Size the gap AI has to close", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "Prioritise four moves, each with KPIs and risks", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "Sequence them into a 36-month roadmap", options: { bullet: { type: "number" } } },
  ], { x: 8.5, y: 2.2, w: 4.1, h: 1.75, fontSize: 14, paraSpaceAfter: 4 });
  tb(s, "Scope", { x: 8.5, y: 3.95, w: 4.1, h: 0.3, fontSize: 13, bold: true, color: C.accent1 });
  tb(s, `TCS vs 7 peers from Projects 1 and 2; public data; latest quarter = calendar Q3 2026. Out of scope: the HyperVault data-centre business (N6, N7; a separate capex case) and the share price.`, { x: 8.5, y: 4.27, w: 4.1, h: 0.95, fontSize: 13 });
  tb(s, "Decision owner (hypothetical): CEO and strategy office", { x: 8.5, y: 5.2, w: 4.1, h: 0.3, fontSize: 12, italic: true, color: C.accent5 });
  source(s, "Project 2 traditional-vs-AI analysis (sql/03_non_ai_vs_ai.sql) and evidence grades; author's framing.");
}

// ================= 4. Situation =================
pres.addSection({ title: "Situation and complication" });
{
  const s = content("Situation and complication", "SITUATION",
    `AI is already a $${T.ai_runrate_bn.toFixed(1)} bn, ${Math.round(T.ai_share_pct)}% business for TCS, and bookings are healthy`);
  s.addChart(pres.charts.BAR, [{ name: "Annualised AI services revenue, USD bn", labels: T.ai_series.map(r => r.period), values: T.ai_series.map(r => r.usd_bn) }], Object.assign(chartBase(), {
    x: 0.5, y: 1.65, w: 7.2, h: 4.8, barDir: "col", barGapWidthPct: 55, chartColors: [HEX.teal],
    showTitle: true, title: "TCS annualised AI services revenue, USD bn (company-reported)",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", dataLabelFontSize: 14, dataLabelFontBold: true,
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 3.6, valGridLine: { style: "none" }, catAxisLabelFontSize: 12,
  }));
  const stats = [
    [`${T.ai_share_pct}%`, "of revenue is AI", `$${T.ai_runrate_bn.toFixed(1)} bn of a $${T.revenue_runrate_bn.toFixed(1)} bn run-rate`, HEX.teal],
    [`+${T.ai_3q_growth_pct}%`, "AI growth in three quarters", "Q3 FY26 to Q2 FY27", HEX.teal],
    [T.book_to_bill.toFixed(2), "book-to-bill", `TCV $${T.tcv_q_bn} bn in the quarter; book-to-bill ranks second of the eight`, HEX.teal],
    [String(T.p1_events), "verified AI announcements", `Project 1; frontier labs: ${T.p1_frontier_labs.split(",").join(", ")} (${T.p1_bench_short})`, HEX.teal],
  ];
  stats.forEach(([big, lab, sub, col], i) => {
    const y = 1.65 + i * 1.2;
    card(s, 8.1, y, 4.7, 1.05, HEX.light, "stat-" + i);
    tb(s, big, { x: 8.3, y: y + 0.12, w: 1.6, h: 0.8, fontFace: "Arial", fontSize: 28, bold: true, color: col, valign: "middle" });
    tb(s, lab, { x: 9.95, y: y + 0.12, w: 2.75, h: 0.35, fontSize: 14, bold: true });
    tb(s, sub, { x: 9.95, y: y + 0.47, w: 2.75, h: 0.5, fontSize: 11, color: C.accent5 });
  });
  source(s, "TCS quarterly releases via Project 2 (data/raw/ai_disclosures.csv: TCS_Q3FY26_PR, TCS_Q4FY26_DH, TCS_Q1FY27_PR, TCS_Q2FY27_QUARTR); book-to-bill from Project 2 scorecard; Project 1 verified events.");
}

// ================= 5. Complication 1 =================
{
  const s = content("Situation and complication", "COMPLICATION 1",
    "But AI is replacing TCS's traditional services business rather than adding to it, and TCS is trailing the market");
  const disc = ["Infosys", "TCS", "HCLTech", "Accenture"];
  const nonAiVals = disc.map(k => P[k].non_ai_growth_pct);
  s.addChart(pres.charts.BAR, [{ name: "Traditional services growth", labels: disc, values: nonAiVals }], Object.assign(chartBase(), {
    x: 0.5, y: 1.65, w: 6.0, h: 4.25, barDir: "col", barGapWidthPct: 60,
    chartColors: nonAiVals.map((v, i) => disc[i] === "TCS" ? HEX.red : v < 0 ? HEX.hi : HEX.green),
    invertedColors: nonAiVals.map((v, i) => disc[i] === "TCS" ? HEX.red : v < 0 ? HEX.hi : HEX.green),
    showTitle: true, title: "Traditional services (non-AI) revenue growth, annualised %",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.0;−0.0", dataLabelFontBold: true,
    valAxisHidden: true, valAxisMinVal: -7, valAxisMaxVal: 6, valGridLine: { style: "none" }, catAxisLabelPos: "low",
  }));
  const aiG = disc.map(k => `${k} ${Math.round(P[k].ai_growth_pct)}%`).join(" · ");
  tb(s, `AI services revenue growth, annualised, over each firm's own window: ${aiG}`, { x: 0.5, y: 5.95, w: 6.0, h: 0.55, fontSize: 12, color: C.accent5 });

  const share = Object.fromEntries(fs.readFileSync(path.join(ROOT, "data/inputs/01_market_share.csv"), "utf8").trim().split("\n").slice(1).map(l => { const c = l.split(","); return [c[0], parseFloat(c[6])]; }));
  const order = Object.keys(share).sort((a, b) => share[b] - share[a]);
  const labs = ["IT services market", ...order];
  const vals = [M.gartner_it_services_growth_pct, ...order.map(k => share[k])];
  const cols = labs.map(l => l === "IT services market" ? HEX.amber : l === "TCS" ? HEX.red : HEX.pale);
  s.addChart(pres.charts.BAR, [{ name: "YoY growth USD", labels: labs, values: vals }], Object.assign(chartBase(), {
    x: 6.9, y: 1.65, w: 5.9, h: 4.85, barDir: "bar", barGapWidthPct: 40, chartColors: cols, invertedColors: cols,
    showTitle: true, title: "Revenue growth YoY in USD, % (latest quarter)",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", catAxisOrientation: "maxMin",
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 15, valGridLine: { style: "none" }, catAxisLabelFontSize: 11,
  }));
  source(s, "Project 2 sql/03_non_ai_vs_ai.sql (Infosys, TCS: Q3 FY26→Q2 FY27; HCLTech: Q2 FY26→Q2 FY27; Accenture FY24→FY25) and sql/01_market_share.sql; market = Gartner IT services spending growth 2026 (GARTNER_IT_FEB26). Capgemini includes the WNS acquisition.");
  s.addNotes(`Traditional-services decline is an upper bound: some 'AI growth' may be existing work relabelled. The eight firms together grew ${M.eight_yoy_usd_pct}% vs the market's ${M.gartner_it_services_growth_pct}%.`);
}

// ================= 6. Complication 2 =================
{
  const s = content("Situation and complication", "COMPLICATION 2",
    "Clients are taking the AI dividend through price, and AI announcements are not turning into growth");
  const facts = [
    ["25–30%", "lower price that clients now want for the same output", "Reuters (N1)"],
    ["~80%", "of TCS's finance, HR and BPO contracts are outcome-priced, double the late-2023 share", "Reuters (N1)"],
    ["2% to 5%", "IT services deflation, historic vs now (Everest Group estimate)", "Everest Group (N3)"],
    ["24 months", "or less after signing: when clients now renegotiate, rather than waiting for renewal", "HFS Research (N2)"],
  ];
  facts.forEach(([big, txt, src], i) => {
    const x = 0.5 + (i % 2) * 3.2, y = 1.7 + Math.floor(i / 2) * 2.35;
    card(s, x, y, 3.0, 2.15, HEX.light, "fact-" + i);
    tb(s, big, { x: x + 0.2, y: y + 0.15, w: 2.6, h: 0.65, fontFace: "Arial", fontSize: 28, bold: true, color: i < 2 ? C.accent3 : C.accent2 });
    tb(s, txt, { x: x + 0.2, y: y + 0.82, w: 2.6, h: 1.0, fontSize: 13 });
    tb(s, src, { x: x + 0.2, y: y + 1.8, w: 2.6, h: 0.28, fontSize: 10, color: C.accent5 });
  });
  const firms = Object.keys(P);
  // Firms whose dots sit close together get their own labels to the left / right of the dot (text boxes);
  // every other firm keeps the chart's own label above its dot.
  const near = (a, b) => Math.abs(P[a].p1_events - P[b].p1_events) <= 2 && Math.abs(P[a].yoy_cc_pct - P[b].yoy_cc_pct) < 1.5;
  const pairs = firms.filter(k => firms.some(j => j !== k && near(j, k)));
  const series = [{ name: "X", values: firms.map(k => P[k].p1_events) }, { name: "Revenue growth YoY cc %", values: firms.map(k => P[k].yoy_cc_pct), labels: firms.map(k => pairs.includes(k) ? "" : k) }];
  const evs = firms.map(k => P[k].p1_events), xMin = Math.min(...evs) - 2, xMax = Math.max(...evs) + 1;
  const CH = { x: 7.1, y: 1.65, w: 5.7, h: 4.55 }, PL = { x: 0.12, y: 0.13, w: 0.84, h: 0.68 }, Y_MAX = 13;
  s.addChart(pres.charts.SCATTER, series, Object.assign(chartBase(), {
    x: CH.x, y: CH.y, w: CH.w, h: CH.h, layout: PL, chartColors: [HEX.teal], lineSize: 0, lineDataSymbol: "circle", lineDataSymbolSize: 10,
    showTitle: true, title: `Project 1 AI announcements vs growth (Spearman ρ = ${mn(M.spearman_events_vs_growth)})`,
    showLabel: true, dataLabelFormatScatter: "custom", dataLabelPosition: "t", dataLabelFontSize: 10,
    valAxisMinVal: 0, valAxisMaxVal: Y_MAX, valAxisMajorUnit: 2, catAxisMinVal: xMin, catAxisMaxVal: xMax, catAxisMajorUnit: 1,
    showValAxisTitle: true, valAxisTitle: "Revenue growth YoY, constant currency %", valAxisTitleFontSize: 10, valAxisTitleColor: HEX.grey, valAxisTitleFontFace: FONT,
    showCatAxisTitle: true, catAxisTitle: `Verified AI announcements per firm, Jun 2025 – ${D.p1.window_end}`, catAxisTitleFontSize: 10, catAxisTitleColor: HEX.grey, catAxisTitleFontFace: FONT,
    catAxisLabelFontSize: 10, catGridLine: { style: "none" },
  }));
  const px = v => CH.x + CH.w * (PL.x + PL.w * (v - xMin) / (xMax - xMin)), py = v => CH.y + CH.h * (PL.y + PL.h * (1 - v / Y_MAX));
  pairs.sort((a, b) => P[a].p1_events - P[b].p1_events || P[b].yoy_cc_pct - P[a].yoy_cc_pct).forEach((k, i) => {
    const left = i % 2 === 0, cx = px(P[k].p1_events), cy = py(P[k].yoy_cc_pct), w = 1.4;
    tb(s, k, { x: left ? cx - 0.12 - w : cx + 0.12, y: cy - 0.13, w, h: 0.26, fontSize: 10, fontFace: FONT, align: left ? "right" : "left", valign: "middle", color: C.text1, objectName: "label-" + k });
  });
  const srt = [...firms].sort((a, b) => P[b].p1_events - P[a].p1_events), cut = P[srt[2]].p1_events, top = srt.filter(k => P[k].p1_events >= cut);
  const maxG = Math.max(...top.map(k => P[k].yoy_cc_pct));
  const nW = ["", "one", "two", "three", "four", "five"][top.length] || String(top.length), least = srt[srt.length - 1];
  const fastest = [...firms].sort((a, b) => P[b].yoy_cc_pct - P[a].yoy_cc_pct)[0];
  tb(s, `The ${nW} busiest announcers all grew under ${Math.ceil(maxG)}%` + (least === fastest ? `; ${least} grew fastest` : ""), { x: 7.1, y: 6.22, w: 5.7, h: 0.35, fontSize: 12, italic: true, color: C.accent5 });
  source(s, "N1 Outsource Accelerator reporting Reuters (28 Aug 2026); N2 HFS Research (30 Jun 2026); N3 Let's Data Science reporting Moneycontrol/Everest Group (27 Oct 2026); Project 2 sql/05_momentum_vs_revenue.sql. Eight firms only: directional, not proof.");
}

// ================= 7. The arithmetic =================
{
  const s = content("Situation and complication", "SO WHAT: THE ARITHMETIC",
    `At today's traditional-services decline, TCS's AI business must grow ~${D.ai_needed_flat_pct}% a year just for the company to stand still`);
  tb(s, "TCS total revenue growth over one year, % (derived)", { x: 0.5, y: 1.65, w: 7.4, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  const heat = v => (v < 1 ? "F9D0DE" : v < 5 ? "E4DDEA" : "D3E0F2");
  const H = { bold: true, color: HEX.white, fill: { color: HEX.teal }, fontSize: 13, fontFace: FONT, align: "center", valign: "middle" };
  const rows = [[{ text: "Traditional ↓ · AI growth →", options: Object.assign({}, H, { align: "left" }) }, ...D.sensitivity.ai_cases_pct.map(a => ({ text: `+${a}%`, options: H }))]];
  D.sensitivity.rows.forEach((r, i) => {
    rows.push([
      { text: (i === 0 ? `${sg(r.non_ai_growth_pct)} (today)` : sg(r.non_ai_growth_pct)), options: { bold: true, fontSize: 14, color: HEX.ink, fontFace: FONT, fill: { color: HEX.light }, valign: "middle" } },
      ...r.cells.map(v => ({ text: sg(v), options: { fontSize: 18, bold: true, color: HEX.ink, fontFace: FONT, align: "center", valign: "middle", fill: { color: heat(v) } } })),
    ]);
  });
  s.addTable(rows, { x: 0.5, y: 2.1, w: 7.4, colW: [3.2, 1.4, 1.4, 1.4], rowH: [0.5, 0.7, 0.7, 0.7, 0.7], border: { type: "solid", color: HEX.white, pt: 2 }, objectName: "sensitivity" });
  tb(s, `Base: AI services $${T.ai_runrate_bn.toFixed(1)} bn and traditional services $${T.non_ai_runrate_bn.toFixed(1)} bn run-rate. For reference, Project 2's Base scenario assumes AI growth halves to 20–35% a year.`, { x: 0.5, y: 5.85, w: 7.4, h: 0.6, fontSize: 12, color: C.accent5 });

  const call = [
    ["~" + D.elasticity.total_pts_per_non_ai_pt + " pt", `of total growth from each 1 pt of traditional services growth`],
    ["~" + D.elasticity.total_pts_per_10pt_ai.toFixed(1) + " pt", "of total growth from each 10 pts of AI growth"],
    [`${D.ai_needed_for_8pct[0].ai_growth_pct}% vs ${D.ai_needed_for_8pct[2].ai_growth_pct}%`, "AI growth needed for 8% total growth with traditional services at −3.6% vs flat"],
  ];
  call.forEach(([big, txt], i) => {
    const y = 1.65 + i * 1.42;
    card(s, 8.3, y, 4.5, 1.26, i === 2 ? HEX.teal : HEX.light, "call-" + i);
    tb(s, big, { x: 8.5, y: y + 0.12, w: 4.1, h: 0.6, fontFace: "Arial", fontSize: 26, bold: true, color: i === 2 ? HEX.hi : C.accent1 });
    tb(s, txt, { x: 8.5, y: y + 0.72, w: 4.1, h: 0.55, fontSize: 13, color: i === 2 ? C.background1 : C.text1 });
  });
  tb(s, "Implication: stopping the traditional-services decline is worth more than accelerating AI. TCS management's high-single-digit growth ambition (N4) is out of reach on AI alone.", { x: 8.3, y: 5.92, w: 4.5, h: 0.6, fontSize: 12, bold: true, color: C.accent3 });
  source(s, "Derived in src/derive.py from Project 2 TCS traditional-vs-AI split (Q2 FY27 × 4). One-year arithmetic, not a forecast. N4 Business Today reporting JM Financial (8 Sep 2026).");
}

// ================= 8. Resolution overview =================
pres.addSection({ title: "Recommendations" });
const RECS = [
  { n: 1, t: "Lead the re-pricing", what: "Move the application and infrastructure annuity book to outcome pricing on TCS's terms, before clients force renegotiation", impact: "High", time: "6–18 months", why: `The ${sg(T.non_ai_growth_pct)} traditional-services decline is the biggest drag on growth` },
  { n: 2, t: "Turn alliances into certified capacity", what: "Concentrate on 2–3 platforms; sell named, certified delivery teams rather than partnership badges", impact: "Medium", time: "6–12 months", why: `Announcements do not predict growth (ρ = ${mn(M.spearman_events_vs_growth)})` },
  { n: 3, t: "Win share, not just deals", what: "AI-led operations, GCC takeovers and scale M&A to turn strong bookings into growth", impact: "High", time: "12–36 months", why: `Book-to-bill ${T.book_to_bill.toFixed(2)}, yet growth ${T.yoy_usd_pct}% vs market ${M.gartner_it_services_growth_pct}%` },
  { n: 4, t: "Manage “net-new AI”", what: "Run and report the business on traditional services growth, AI bookings and revenue per employee, not the AI services revenue line", impact: "Enabler", time: "0–6 months", why: `AI share does not predict growth (ρ = ${mn(M.spearman_ai_vs_growth)})` },
];
{
  const s = content("Recommendations", "RESOLUTION",
    "Four moves, led by re-pricing traditional services before clients force it");
  RECS.forEach((r, i) => {
    const x = 0.5 + i * 3.1, y = 1.7, w = 2.9;
    card(s, x, y, w, 4.75, i === 0 ? HEX.teal : HEX.light, "rec-card-" + r.n);
    const dark = i === 0;
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.2, w: 0.55, h: 0.55, fill: { color: dark ? HEX.hi : HEX.teal }, line: { color: dark ? HEX.hi : HEX.teal }, objectName: "rec-ov-" + r.n });
    tb(s, String(r.n), { x: x + 0.2, y: y + 0.2, w: 0.55, h: 0.55, fontSize: 18, bold: true, align: "center", valign: "middle", color: dark ? C.text1 : C.background1 });
    tb(s, r.t, { x: x + 0.2, y: y + 0.9, w: w - 0.4, h: 0.75, fontFace: "Arial", fontSize: 17, bold: true, color: dark ? C.background1 : C.text1 });
    tb(s, r.what, { x: x + 0.2, y: y + 1.65, w: w - 0.4, h: 1.45, fontSize: 13, color: dark ? C.background1 : C.text1 });
    tb(s, "Why: " + r.why, { x: x + 0.2, y: y + 3.1, w: w - 0.4, h: 0.65, fontSize: 12, italic: true, color: dark ? HEX.soft : C.accent5 });
    tb(s, [{ text: "Impact: ", options: { bold: true } }, { text: r.impact, options: { breakLine: true } }, { text: "Time to impact: ", options: { bold: true } }, { text: r.time }],
      { x: x + 0.2, y: y + 3.9, w: w - 0.4, h: 0.65, fontSize: 12, color: dark ? HEX.hi : C.accent1 });
  });
  source(s, "Author's assessment of impact and timing, based on the evidence on slides 4–7.");
}

// ================= 9 & 10. Recommendation detail =================
const DETAIL = [
  {
    r: RECS[0],
    rationale: [
      `Traditional services (${sg(T.non_ai_growth_pct)}/yr) are the biggest drag on growth (slide 7)`,
      "Clients want 25–30% less and reopen deals within 24 months (N1, N2)",
      "A Reuters report says ~80% of TCS's finance, HR and BPO contracts run on outcomes (N1): extend the model to the larger IT annuity book",
    ],
    kpis: [
      `Traditional services (non-AI) growth: ${sg(T.non_ai_growth_pct)}/yr → ≥ 0% within 24 months`,
      "Share of revenue on outcome or transaction pricing (start disclosing)",
      "Price change achieved on renewals",
      "EBIT margin vs the FY27 exit target of 25%+ (N4)",
    ],
    risks: [
      "TCS carries delivery risk → price off measured baselines; cap downside per contract",
      "Revenue dips before it recovers → start with renewals due in the next 24 months",
    ],
  },
  {
    r: RECS[1],
    rationale: [
      `Project 1 announcement counts correlate ${mn(M.spearman_events_vs_growth)} with growth (n=8, not significant)`,
      `${T.p1_bench.charAt(0).toUpperCase() + T.p1_bench.slice(1)} and ${T.p1_partnerships} partnerships, yet slowest grower of the four largest firms`,
      `Rivals sell capacity: Cognizant has committed ${(D.deals.cognizant_openai_staff / 1000).toFixed(0)},000+ staff to OpenAI, ${(D.deals.cognizant_gemini_staff / 1000).toFixed(0)},000 to Gemini`,
    ],
    kpis: [
      "Certified practitioners per priority platform (publish the number)",
      "AI bookings and win rate per alliance",
      "Partner-sourced pipeline value",
    ],
    risks: [
      "Model leadership shifts → keep a shortlist of 2–3 platforms, review it every year",
      "Partner channel conflict → agree co-sell rules up front",
    ],
  },
  {
    r: RECS[2],
    rationale: [
      `Book-to-bill ${T.book_to_bill.toFixed(2)}, but growth ${T.yoy_usd_pct}% vs the market's ${M.gartner_it_services_growth_pct}%: bookings are not becoming share`,
      "GCC takeovers (e.g. Best Buy, Q2 FY27) win deals: two Indian firms (HCLTech, TCS) took over client GCCs in 2026 (Project 1); Infosys is building one for Truist",
      `Fastest grower Capgemini bought scale (WNS, $${(D.deals.capgemini_wns_usd_m / 1000).toFixed(1)} bn); TCS's largest: Coastal Cloud, $${(T.largest_acq_usd_m / 1000).toFixed(1)} bn`,
    ],
    kpis: [
      `Share of Gartner IT services: ${T.share_of_gartner_pct}% → rising each year`,
      "Conversion of TCV into revenue growth",
      "Number and value of GCC takeovers",
      "Inorganic revenue contribution",
    ],
    risks: [
      "Integration and overpaying → screen targets against moves 1 and 2",
      "Margin dilution on captive transfers → price on a multi-year productivity glide path",
    ],
  },
  {
    r: RECS[3],
    rationale: [
      `AI share of revenue does not predict growth (ρ = ${mn(M.spearman_ai_vs_growth)}, n=8, not significant; five AI shares are estimates)`,
      "TCS's CEO: AI-assisted delivery is not automatically AI services revenue (N5); the AI line can rise while the company stalls",
      `Revenue per employee $${T.rev_per_employee_k}k vs peer median $${D.rpe_peer_median_k}k (Accenture $${P.Accenture.rev_per_employee_k}k)`,
    ],
    kpis: [
      "Traditional services growth reported each quarter beside AI services revenue",
      "AI share of bookings (leading indicator)",
      `Revenue per employee: $${T.rev_per_employee_k}k → peer median $${D.rpe_peer_median_k}k`,
    ],
    risks: [
      "Disclosure exposes the traditional-services decline → publish it with the move-1 plan",
      "Definition gaming → audit a sample of AI-tagged contracts each year",
    ],
  },
];
const detailSlide = (pair, title) => {
  const s = content("Recommendations", "RECOMMENDATIONS IN DETAIL", title);
  const colX = [0.5, 4.75, 8.85], colW = [4.05, 3.9, 3.95];
  const heads = ["Rationale (evidence)", "KPIs to track", "Risks → mitigation"];
  heads.forEach((h, j) => tb(s, h, { x: colX[j], y: 1.6, w: colW[j], h: 0.3, fontSize: 13, bold: true, color: C.accent5 }));
  pair.forEach((d, i) => {
    const y = 1.98 + i * 2.33;
    card(s, 0.5, y, 12.3, 2.18, HEX.light, "detail-" + d.r.n);
    tb(s, `${d.r.n}. ${d.r.t}`, { x: 0.7, y: y + 0.12, w: 11.9, h: 0.35, fontFace: "Arial", fontSize: 16, bold: true, color: C.accent1 });
    [d.rationale, d.kpis, d.risks].forEach((list, j) => {
      tb(s, list.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < list.length - 1 } })),
        { x: colX[j] + 0.2, y: y + 0.52, w: colW[j] - 0.3, h: 1.6, fontSize: 12, paraSpaceAfter: 3 });
    });
  });
  return s;
};
{
  const s = detailSlide([DETAIL[0], DETAIL[1]], "Moves 1–2: re-price traditional services on TCS's terms, and sell capacity rather than partnerships");
  source(s, "N1 Reuters via Outsource Accelerator; N2 HFS Research; N4 Business Today/JM Financial; Project 1 events CTS-008, CTS-009; Project 2 sql/05. KPI targets are proposals, not forecasts.");
}
{
  const s = detailSlide([DETAIL[2], DETAIL[3]], "Moves 3–4: convert strong bookings into share, and run the business on net-new AI");
  source(s, "Project 1 events TCS-008, TCS-009, CAP-001 and key findings; Project 2 sql/01, sql/04, sql/06; N5 Business Standard interview (13 Jul 2026). KPI targets are proposals.");
}

// ================= 11. Roadmap =================
pres.addSection({ title: "Roadmap and next steps" });
{
  const s = content("Roadmap and next steps", "IMPLEMENTATION ROADMAP",
    "A 36-month roadmap: measure first, re-price in waves, then scale the share-gain plays");
  const x0 = 3.3, colW = 3.15, phases = ["Phase 1 · 0–6 months", "Phase 2 · 6–18 months", "Phase 3 · 18–36 months"];
  phases.forEach((p, j) => {
    card(s, x0 + j * colW, 1.65, colW - 0.1, 0.45, HEX.teal, "phase-" + j);
    tb(s, p, { x: x0 + j * colW, y: 1.65, w: colW - 0.1, h: 0.45, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  });
  const plan = [
    ["4. Manage “net-new AI”", ["Internal dashboard: traditional services growth, AI bookings, revenue per employee", "Disclose traditional services growth and AI bookings quarterly", "Tie leadership incentives to traditional services growth"]],
    ["1. Lead the re-pricing", ["Pilot outcome pricing on renewals due within 24 months", "Roll out across the annuity book in waves", "Outcome pricing is the default for new annuity deals"]],
    ["2. Turn alliances into certified capacity", ["Choose 2–3 priority platforms; set certification targets", "Launch named, certified delivery teams", "Annual alliance review on bookings, not announcements"]],
    ["3. Win share, not just deals", ["Package a GCC-takeover offer; build an M&A screen", "Execute GCC transfers and 1–2 scale deals", "Integrate; track share vs the market"]],
  ];
  plan.forEach(([lab, cells], i) => {
    const y = 2.22 + i * 0.98;
    tb(s, lab, { x: 0.5, y, w: 2.7, h: 0.85, fontFace: "Arial", fontSize: 14, bold: true, color: C.accent1, valign: "middle" });
    cells.forEach((t, j) => {
      card(s, x0 + j * colW, y, colW - 0.1, 0.85, j === 0 ? HEX.soft : HEX.light, `rm-${i}-${j}`);
      tb(s, t, { x: x0 + j * colW + 0.12, y: y + 0.05, w: colW - 0.34, h: 0.75, fontSize: 12, valign: "middle" });
    });
  });
  const gates = ["Gate: traditional-services-growth baseline agreed; pilot renewals chosen", "Gate: traditional services growth stops falling; first scale deal decided", "Gate: traditional services growth ≥ 0%; share of the market rising"];
  gates.forEach((g, j) => tb(s, "◆ " + g, { x: x0 + j * colW, y: 6.17, w: colW - 0.1, h: 0.45, fontSize: 11, bold: true, color: C.accent2 }));
  tb(s, "Decision gates", { x: 0.5, y: 6.17, w: 2.7, h: 0.45, fontSize: 13, bold: true, color: C.accent2 });
  source(s, "Author's proposal. Phases start from the decision date; move 4 comes first because it sets the baseline the other moves are measured against.");
}

// ================= 12. Next steps and limitations =================
{
  const s = content("Roadmap and next steps", "NEXT STEPS AND LIMITATIONS",
    "Next steps: validate the numbers, get contract-level pricing data, and test the moves with experts");
  card(s, 0.5, 1.65, 6.0, 4.85, HEX.light, "next-steps");
  tb(s, "Next 4 weeks", { x: 0.7, y: 1.8, w: 5.6, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const steps = [
    ["Validate", "Check headline figures against TCS call transcripts; close Project 2's open verification rows"],
    ["Separate deflation from relabelling", "Collect contract-level pricing evidence (renewal discounts, rate cards)"],
    ["Test with experts", "6–8 interviews with CIOs, GCC heads and former deal leads on moves 1 and 3"],
    ["Decide", "Leadership workshop to agree priorities, KPI targets and owners"],
  ];
  steps.forEach(([h, d], i) => {
    const y = 2.3 + i * 1.02;
    s.addShape(pres.shapes.OVAL, { x: 0.7, y, w: 0.42, h: 0.42, fill: { color: HEX.teal }, line: { color: HEX.teal }, objectName: "ns-" + i });
    tb(s, String(i + 1), { x: 0.7, y, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    tb(s, h, { x: 1.3, y: y - 0.02, w: 5.0, h: 0.32, fontSize: 14, bold: true });
    tb(s, d, { x: 1.3, y: y + 0.3, w: 5.0, h: 0.6, fontSize: 13 });
  });
  tb(s, "Limitations (read before quoting a number)", { x: 6.9, y: 1.65, w: 5.9, h: 0.35, fontSize: 16, bold: true, color: C.accent3 });
  const lim = [
    "AI services revenue definitions differ by firm; TCS reports “AI services” revenue",
    "Traditional-services decline is an upper bound: some AI growth may be relabelled work",
    "TCS traditional services growth rests on two points three quarters apart, annualised",
    "Run-rate = quarter × 4, which ignores seasonality",
    "Slide 7 is one-year arithmetic, not a forecast; KPI targets are proposals",
    "Correlations use 8 firms: directional, not proof",
    "Several sources are press reports of company or analyst figures (marked)",
    "HyperVault (up to 1 GW of AI data centres; revenue expected 18–24 months from kick-off, N8) is out of scope",
  ];
  tb(s, lim.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < lim.length - 1 } })), { x: 6.9, y: 2.1, w: 5.9, h: 4.4, fontSize: 13, paraSpaceAfter: 5 });
  source(s, "Project 2 README limitations; N8 People Matters (10 Oct 2025).");
}

// ================= 13. Appendix: sources =================
pres.addSection({ title: "Appendix" });
{
  const s = content("Appendix", "APPENDIX", "Sources and method");
  tb(s, "Method", { x: 0.5, y: 1.55, w: 4.0, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  tb(s, [
    { text: "Projects 1 and 2 outputs copied into data/inputs/", options: { bullet: true, breakLine: true } },
    { text: "src/derive.py computes every deck number into data/derived.json", options: { bullet: true, breakLine: true } },
    { text: "src/build_deck.js reads only derived.json and the new-source list", options: { bullet: true, breakLine: true } },
    { text: "8 new public sources (N1–N8) for pricing and strategy context", options: { bullet: true, breakLine: true } },
    { text: "Basis: calendar Q3 2026; run-rate = quarter × 4; USD", options: { bullet: true, breakLine: true } },
    { text: "Built with AI assistance (disclosed in the README); the author set the question, checked every figure and owns the conclusions", options: { bullet: true } },
  ], { x: 0.5, y: 1.95, w: 4.0, h: 2.6, fontSize: 12, paraSpaceAfter: 4 });
  tb(s, "Key terms", { x: 0.5, y: 4.6, w: 4.0, h: 0.35, fontSize: 15, bold: true, color: C.accent1 });
  tb(s, [
    { text: "AI services revenue: ", options: { bold: true } },
    { text: "AI work clients pay for (strategy, building and integrating AI, AI-led managed services); excludes productivity gains from internal AI use", options: { bullet: false, breakLine: true } },
    { text: "Traditional services revenue: ", options: { bold: true } },
    { text: "total revenue minus AI services revenue", options: {} },
  ], { x: 0.5, y: 4.95, w: 4.0, h: 1.3, fontSize: 11.5, paraSpaceAfter: 4, objectName: "key-terms" });
  const src = [
    ["P1", `AI-Powered CI Tracker: github.com/lokpriye96/ai-ci-tracker (${D.p1.events_verified} events, verified against source)`],
    ["P2", "GenAI Services Market Analytics: github.com/lokpriye96/genai-services-market-analytics (inputs used: TCS Q3 FY26–Q2 FY27 releases; Gartner IT services spending, 2026)"],
    ["N1", "Outsource Accelerator reporting Reuters, 28 Aug 2026: outcome pricing at TCS; 25–30% client ask"],
    ["N2", "HFS Research, 30 Jun 2026: contracts renegotiated within 24 months"],
    ["N3", "Let's Data Science reporting Moneycontrol, 27 Oct 2026: Everest Group deflation 2% to 5%"],
    ["N4", "Business Today reporting JM Financial, 8 Sep 2026: TCS growth ambition, margin target"],
    ["N5", "Business Standard, 13 Jul 2026: TCS CEO on what counts as AI services revenue"],
    ["N6", "Tata Group, 20 Nov 2025: TPG to invest up to Rs 8,820 crore in HyperVault; “largest AI-led technology services company”"],
    ["N7", "Inc42, 5 Sep 2026: HyperVault campus of up to 1 GW in Hyderabad"],
    ["N8", "People Matters, 10 Oct 2025: AI infrastructure revenue 18–24 months from kick-off"],
  ];
  const rows = src.map(([id, t]) => [{ text: id, options: { bold: true, color: HEX.teal, fontSize: 11, fontFace: FONT } }, { text: t, options: { fontSize: 11, color: HEX.ink, fontFace: FONT } }]);
  s.addTable(rows, { x: 4.9, y: 1.55, w: 7.9, colW: [0.55, 7.35], rowH: 0.4, border: { type: "solid", color: HEX.line, pt: 0.5 }, margin: 0.05, objectName: "sources-table" });
  tb(s, "Full URLs: data/new_sources.csv and data/inputs/p2_sources_used.csv in the GitHub repo", { x: 4.9, y: 5.82, w: 7.9, h: 0.35, fontSize: 11, italic: true, color: C.accent5 });
}

// Speaker notes (slides 1-2 set their own above)
const NOTES = {
  3: "Why TCS: company-reported AI services revenue with four quarters of history, and the clearest tension in the data: strong bookings but slow growth.",
  4: "The good news first: AI services revenue is real at TCS, $3.1 bn and growing fast, and the order book is healthy.",
  5: "The problem: traditional services revenue is shrinking at four of the firms that disclose AI services revenue, and TCS is growing well below the market.",
  6: "Two forces behind it: clients are taking AI savings through price, and partnership announcements are not converting into growth.",
  7: "The key number. With traditional services at -3.6%, AI must grow ~32% a year just to keep revenue flat. One point of traditional services growth is worth about nine points of AI growth.",
  8: "Four moves in priority order. Re-pricing comes first because it attacks the biggest drag directly.",
  9: "Moves 1 and 2: each with the evidence behind it, the KPIs to track and the main risks with mitigations.",
  10: "Moves 3 and 4: turning bookings into share, and measuring the business on net-new AI rather than the AI services revenue line.",
  11: "Measure first, so every later move has a baseline. Each phase ends with a decision gate.",
  12: "What I would do next with more access, and the limits of an outside-in view on public data.",
  13: "Every number traces to Project 1, Project 2 or one of eight cited public sources; full URLs are in the GitHub repo.",
};
pres._slides.forEach((sl, i) => { if (NOTES[i + 1]) sl.addNotes(NOTES[i + 1]); });

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
