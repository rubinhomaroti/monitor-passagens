// Passagens Portugal 2027: melhor preço com mala para o casal, contra o alvo de R$ 9.000.
// Os dados vêm de passagens.json no GitHub, escrito pela busca diária das 8h47.
const TARGET = 9000, MID = 11200;
const SOURCE = "https://raw.githubusercontent.com/rubinhomaroti/monitor-passagens/main/viagens/portugal-2027.json";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const COBALT = P("#B5121B", "#FF7A6E"), GREEN = P("#046A38", "#3FAE6E"), GOLD = P("#D4A000", "#FFD24D"), RED = P("#DA291C", "#E8473B");
const FGREEN = P("#046A38", "#0B7A44"), FRED = P("#DA291C", "#C8261B"), FGOLD = P("#FFD100", "#FFD100"), SHIELD = P("#FFFFFF", "#FFFFFF");
const { t, second, muted, root } = system({ ground: P("#FFFBF2", "#1B1715"), ink: P("#2A1A14", "#F6EFE6"), gray: P("#2A1A14B3", "#F6EFE6B3"), muted: P("#2A1A149E", "#F6EFE68C"), accent: COBALT, well: P("#F3E7D9", "#2B2320") });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const money = v => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Math.round(v));
const ddmm = d => (typeof d === "string" && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(8, 10) + "/" + d.slice(5, 7) : "—");
const zone = v => (v <= TARGET ? "Barato" : v <= MID ? "Na média" : "Acima do esperado");
const gapLine = v => (v <= TARGET ? "R$ " + money(TARGET - v) + " abaixo do alvo" : "R$ " + money(v - TARGET) + " acima do alvo");

// O motivo: uma faixa como a bandeira de Portugal, 2/5 verde e 3/5 vermelho, com um filete dourado embaixo.
const band = (W, h) => { const n = Math.max(1, Math.round(W / h)), s = W / n, g = Math.round(W * 0.4), k = 3;
  return VStack({ spacing: 0, width: W, height: s, label: "Bandeira de Portugal" },
    HStack({ spacing: 0, width: W, height: s - k }, Rectangle({ fill: FGREEN, width: g, height: s - k }), Rectangle({ fill: FRED, width: W - g, height: s - k })),
    Rectangle({ fill: FGOLD, width: W, height: k })); };

// A régua de preço: barato, na média, acima, com o ponto do preço de hoje.
const scale = (v, w, labels) => {
  const lo = Math.min(7000, v - 500), hi = Math.max(15000, v + 500), x = p => (Math.min(Math.max(p, lo), hi) - lo) / (hi - lo) * w;
  const a = x(TARGET), b = x(MID) - x(TARGET), c = w - x(MID), dot = 16, px = Math.min(Math.max(x(v) - dot / 2, 0), w - dot);
  return VStack({ align: "leading", spacing: 4, width: w },
    ZStack({ align: "leading", width: w, height: dot },
      HStack({ spacing: 2, height: 10, width: w }, Capsule({ fill: GREEN, width: a - 2, height: 10 }), Capsule({ fill: GOLD, width: b - 2, height: 10 }), Capsule({ fill: RED, width: c, height: 10 })),
      Circle({ fill: P("#2A1A14", "#F6EFE6"), width: dot, height: dot, offset: { x: px, y: 0 }, accentable: true, label: v <= TARGET ? "Preço de hoje: barato" : v <= MID ? "Preço de hoje: na média" : "Preço de hoje: acima do esperado" })),
    labels ? HStack({ spacing: 0, width: w }, second("Barato", 13, { width: a, frameAlign: "leading" }), second("Na média", 13, { width: b, frameAlign: "leading" }), second("Acima", 13, { width: c, frameAlign: "trailing" })) : null);
};

const chart = (hist, h, o = {}) => Chart({ type: "line", data: hist.map(e => ({ x: ddmm(e.day), y: Math.round(e.price) })), color: COBALT, lineWidth: 3, fill: { from: 0.18, to: 0 }, mark: { at: -1, dot: 9 }, goal: TARGET, domain: [Math.min(TARGET - 500, ...hist.map(e => e.price)), Math.max(...hist.map(e => e.price)) + 300], xAxis: false, yAxis: false, height: h, maxWidth: "infinity", label: "Histórico de preços", ...o });

widget = {
  layout: 2,
  initialState: { at: null, best: null, hist: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(SOURCE);
    if (!r.ok) throw new Error("HTTP " + r.status + " for portugal-2027.json: " + (await r.text()).slice(0, 200));
    const d = await r.json();
    if (!d || typeof d !== "object") throw new Error("bad shape of portugal-2027.json");
    const b = d.best && typeof d.best === "object" && d.best.price > 0 ? d.best : null;
    ctx.state.at = typeof d.at === "string" ? d.at : null;
    ctx.state.best = b ? { price: +b.price, airline: String(b.airline || ""), city: String(b.city || "Lisboa"), stops: String(b.stops || ""), day: String(b.day || "") } : null;
    ctx.state.hist = (Array.isArray(d.history) ? d.history : []).filter(e => e && e.price > 0).slice(-30).map(e => ({ day: String(e.day || ""), price: +e.price, airline: String(e.airline || ""), city: String(e.city || "") }));
  },
  leftOut: { small: ["refresh"], medium: ["refresh"] },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, b = s.best, hist = s.hist || [];
    const old = s.at && ctx.now - Date.parse(s.at) > 2 * 86400000;
    const age = s.at ? Text({ date: Date.parse(s.at), style: "relative", font: 13, color: muted, lineLimit: 1 }) : null;
    const bandH = f === "small" || f === "medium" ? 24 : 32;
    const shell = (...kids) => ZStack({ ...root, fullBleed: true, padding: 0, align: "topLeading" },
      VStack({ spacing: 0, ...FULL, frameAlign: "top" }, band(W, bandH), VStack({ align: "leading", spacing: 0, padding: { horizontal: 20, top: 12, bottom: 20 }, ...FULL, frameAlign: "topLeading" }, kids)));
    const cw = W - 40;

    if (!b) {
      const msg = s.at ? "Sem preço com mala" : "Sem preço ainda";
      return shell(second("Passagens Portugal", f === "small" ? 13 : 15), Spacer({ minLength: 0 }),
        t(msg, f === "small" ? 15 : 17, "semibold", { lineLimit: 2, ...LEFT }), Spacer({ minLength: 0 }),
        second("Alvo R$ " + money(TARGET), 13), f !== "small" && hist.length ? second("Último: R$ " + money(hist[hist.length - 1].price) + " em " + ddmm(hist[hist.length - 1].day), 13, { padding: { top: 4 } }) : null);
    }

    const price = "R$ " + money(b.price), who = b.airline + (b.stops ? ", " + b.stops : "");
    if (f === "small") return shell(
      second(b.city + ", em R$", 13), t(money(b.price), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8 }),
      Spacer({ minLength: 0 }), scale(b.price, cw, false),
      HStack({ spacing: 4, padding: { top: 6 } }, old ? age : second("Alvo " + money(TARGET), 13), Spacer({ minLength: 0 }), second(ddmm(b.day), 13, { fixedSize: true })));

    if (f === "medium") return shell(
      HStack({ align: "top", spacing: 12, maxWidth: "infinity" },
        VStack({ align: "leading", spacing: 2, ...LEFT }, second(b.city + ", casal com mala", 15), t(price, 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8 })),
        hist.length > 1 ? chart(hist, 56, { width: 104, maxWidth: undefined }) : null),
      Spacer({ minLength: 0 }),
      t(gapLine(b.price), 15, "semibold"),
      HStack({ spacing: 4, padding: { top: 8 } }, second(b.airline, 13, { ...LEFT, minScale: 0.8 }), old ? age : second(ddmm(b.day), 13, { fixedSize: true })));

    const xl = f === "extraLarge";
    const top = [
      HStack({ spacing: 4 }, second(b.city + ", casal com mala", 15, LEFT), second(ddmm(b.day), 15, { fixedSize: true })),
      t(price, 34, "bold", { contentTransition: "numericText", accentable: true, padding: { top: 2 } }),
      t(gapLine(b.price), 15, "semibold", { padding: { top: 6 } }),
      HStack({ spacing: 8, padding: { top: 8 } }, second(who, 13, { ...LEFT, minScale: 0.8 }), old ? Text({ date: Date.parse(s.at), style: "relative", font: 13, color: muted, lineLimit: 1, fixedSize: true }) : null),
      VStack({ padding: { top: 16 } }, scale(b.price, cw, true)),
    ];
    const lo = hist.length ? hist.reduce((m, e) => (e.price < m.price ? e : m), hist[0]) : { price: b.price, day: b.day };
    const histBlock = (h) => hist.length > 1
      ? VStack({ align: "leading", spacing: 6, padding: { top: 16 }, maxWidth: "infinity" },
          HStack({ spacing: 4 }, second("Histórico, melhor do dia", 13, LEFT), Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Atualizar", font: 17, color: muted, width: 32, height: 32, frameAlign: "trailing" }))),
          chart(hist, h))
      : VStack({ align: "leading", spacing: 6, padding: { top: 16 }, maxWidth: "infinity" }, second("Histórico", 13), t("O gráfico começa com a próxima consulta", 15, "regular", { color: muted, lineLimit: 2 }));
    const facts = xl ? [
      ["Por pessoa", "R$ " + money(b.price / 2)], ["Alvo por pessoa", "R$ " + money(TARGET / 2)],
      ["Menor preço", "R$ " + money(lo.price)], ["Consultas", String(hist.length)],
    ] : [];
    const cell = ([k, v]) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(k, 15), t(v, 17, "semibold"));
    const factBlock = xl ? Grid({ hSpacing: 12, vSpacing: 12, padding: { top: 16 }, maxWidth: "infinity" }, GridRow(cell(facts[0]), cell(facts[1])), GridRow(cell(facts[2]), cell(facts[3]))) : null;
    return shell(...top, histBlock(Math.max(48, H - bandH - 32 - 179 - 54 - (xl ? 98 : 0))), factBlock);
  },
  lockScreen: {
    circular: ctx => { const b = ctx.state.best; return VStack({ spacing: 0 }, Icon("airplane", { font: 15, label: "Passagens" }), Text(b ? (Math.round(b.price / 100) / 10).toLocaleString("pt-BR") + " mil" : "—", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const b = ctx.state.best; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Passagens Portugal", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(b ? "R$ " + money(b.price) + " com mala" : "Sem preço ainda", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text("Alvo R$ " + money(TARGET), { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const b = ctx.state.best; return Text(b ? b.city + " R$ " + money(b.price) : "Passagens: sem preço"); },
  },
};
