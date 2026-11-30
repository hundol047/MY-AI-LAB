// 보폭 최종 결과 보고 (새 디자인). 실행: node build2.js <출력 폴더> <assets 폴더>
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const Fa = require("react-icons/fa6");
const { applyTheme } = require("/root/.claude/skills/synced/1afa45ce-5809-4f3a-b9dd-d577d5391e19_daff9d3f-af1c-4f07-b917-cc1223211c92/pptx/scripts/apply_theme.js");

const OUT = process.argv[2], A = process.argv[3];
const STORE = "/home/user/MY-AI-LAB/travel-planner/store";
const SIZES = JSON.parse(fs.readFileSync(path.join(A, "sizes.json"), "utf8"));
const REPO = "https://github.com/hundol047/MY-AI-LAB";
const WEB = "https://hundol047.github.io/MY-AI-LAB/";

const THEME = {
  name: "Bopok Night",
  headFontFace: "Malgun Gothic", bodyFontFace: "Malgun Gothic",
  colors: { dk1: "1B2238", lt1: "FFFFFF", dk2: "0F1B3D", lt2: "F3F5FB", accent1: "34479A", accent2: "F2784B", accent3: "1FA67A", accent4: "E04848", accent5: "F6B73C", accent6: "7C86A2", hlink: "34479A", folHlink: "7C86A2" },
};
const H = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "보폭 최종 결과 보고"; pres.author = "보폭";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// ---------- 레이아웃 ----------
pres.defineSlideMaster({ title: "COVER", background: { path: path.join(A, "bg-cover.jpg") }, objects: [] });
pres.defineSlideMaster({
  title: "SECTION", background: { path: path.join(A, "bg-section.jpg") },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.75, w: 9, h: 1.1, fontSize: 48, bold: true, color: C.background1, align: "left", valign: "middle", margin: 0 }, text: "" } }],
});
pres.defineSlideMaster({ title: "CLOSE", background: { path: path.join(A, "bg-close.jpg") }, objects: [] });
pres.defineSlideMaster({
  title: "CONTENT", background: { color: H.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.65, y: 0.62, w: 12.0, h: 0.75, fontSize: 32, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "보폭 · 최종 결과 보고", options: { x: 0.65, y: 7.05, w: 5, h: 0.28, fontSize: 9, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.35, y: 7.05, w: 0.6, h: 0.28, fontSize: 9, color: C.accent6, align: "right" },
});

// ---------- 도우미 ----------
const iconCache = new Map();
async function icon(name, color = "FFFFFF") {
  const k = name + color; if (iconCache.has(k)) return iconCache.get(k);
  const svg = renderToStaticMarkup(React.createElement(Fa[name], { size: 256, color: "#" + color }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  const d = "image/png;base64," + buf.toString("base64"); iconCache.set(k, d); return d;
}
const tb = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, valign: "top", fontSize: 14, color: C.text1, ...o });
const kicker = (s, text, dark) => tb(s, text, { x: 0.65, y: 0.3, w: 8, h: 0.3, fontSize: 12, bold: true, color: dark ? C.accent5 : C.accent2, charSpacing: 2 });
const shadow = () => ({ type: "outer", color: "1B2238", opacity: 0.12, blur: 8, offset: 3, angle: 90 });
const card = (s, x, y, w, h, fill = C.background2, o = {}) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.16, fill: { color: fill }, line: { color: fill }, ...o });
const whiteCard = (s, x, y, w, h) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.16, fill: { color: C.background1 }, line: { color: "E6E9F2", width: 0.75 }, shadow: shadow() });
async function badge(s, x, y, size, iconName, fill = C.accent1) {
  s.addShape(pres.shapes.OVAL, { x, y, w: size, h: size, fill: { color: fill }, line: { color: fill } });
  const p = size * 0.24; s.addImage({ data: await icon(iconName), x: x + p, y: y + p, w: size - 2 * p, h: size - 2 * p });
}
function mock(s, key, x, y, h, alt) {
  const [pw, ph] = SIZES[key]; const w = h * pw / ph;
  s.addImage({ path: path.join(A, key + ".png"), x, y, w, h, altText: alt || key }); return w;
}
function mockW(s, key, x, y, w, alt) {
  const [pw, ph] = SIZES[key]; const h = w * ph / pw;
  s.addImage({ path: path.join(A, key + ".png"), x, y, w, h, altText: alt || key }); return h;
}
const pill = (s, x, y, w, text, fill, color = C.background1, size = 12) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.4, rectRadius: 0.2, fill: { color: fill }, line: { color: fill } });
  tb(s, text, { x, y, w, h: 0.4, fontSize: size, bold: true, color, align: "center", valign: "middle" });
};

(async () => {
// ================= 1. 표지 =================
pres.addSection({ title: "표지" });
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: "표지" });
  tb(s, "2026 최종 결과 보고", { x: 0.9, y: 1.45, w: 6, h: 0.4, fontSize: 15, bold: true, color: C.accent5, charSpacing: 3 });
  tb(s, "보폭", { x: 0.9, y: 1.95, w: 6, h: 1.5, fontSize: 88, bold: true, color: C.background1 });
  tb(s, "걸음이 불편해도, 휠체어로도\n공식 자료로 확인한 강원 무장애 여행 일정", { x: 0.9, y: 3.55, w: 6.5, h: 1.0, fontSize: 22, color: "DCE2F5", paraSpaceAfter: 4 });
  pill(s, 0.9, 4.85, 1.75, "무장애 일정", C.accent2);
  pill(s, 2.8, 4.85, 1.75, "공식 데이터", "2B3E8C");
  pill(s, 4.7, 4.85, 1.75, "3D 미리보기", "2B3E8C");
  mock(s, "p-08-3d-overview", 7.85, 0.45, 6.6, "3D 미리보기 화면");
  mock(s, "p-17-card-context", 10.2, 1.25, 5.6, "장소 카드 화면");
  s.addNotes("보폭은 걸음이 불편한 분, 휠체어·유모차 이용자가 강원도 여행을 미리 확인하고 다닐 수 있게 만든 일정 서비스입니다. 계획서 기준으로 기획, 개발, 실증 결과와 확장 방향을 보고드립니다.");
}

// ================= 2. 한눈에 보기 =================
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "표지" });
  kicker(s, "SUMMARY");
  s.addText("한눈에 보는 결과", { placeholder: "title" });
  const st = [["567", "곳", "강원 18개 시군 장소", "FaMapLocationDot", C.accent1], ["185", "곳", "관광공사 무장애 공식 조사", "FaWheelchair", C.accent3], ["35,640", "개", "일정 조합 검증 · 충돌 0", "FaCircleCheck", C.accent2], ["0", "건", "접근성 검사 위반", "FaUniversalAccess", C.accent5]];
  for (const [i, [n, u, l, ic, col]] of st.entries()) {
    const x = 0.65 + i * 3.08;
    whiteCard(s, x, 1.7, 2.85, 2.75);
    await badge(s, x + 0.3, 1.98, 0.62, ic, col);
    s.addText([{ text: n, options: { fontSize: 40, bold: true, color: C.text2 } }, { text: " " + u, options: { fontSize: 16, bold: true, color: C.accent6 } }], { isTextBox: true, x: x + 0.3, y: 2.8, w: 2.5, h: 0.8, margin: 0, valign: "middle" });
    tb(s, l, { x: x + 0.3, y: 3.65, w: 2.4, h: 0.6, fontSize: 14, color: C.text1 });
  }
  card(s, 0.65, 4.8, 12.05, 1.85, "EEF1FB");
  tb(s, "“계단이랑 화장실 위치 하나라도 틀리면 안 돼”", { x: 1.0, y: 5.05, w: 11.4, h: 0.55, fontSize: 22, bold: true, color: C.accent1 });
  tb(s, "이 원칙으로 공식 자료만 ‘공식’, 확인 안 된 정보는 ‘미확인’, 없으면 ‘모름’으로 보여 주는 무장애 여행 일정 서비스를 만들고 수만 개의 일정으로 검증했습니다.", { x: 1.0, y: 5.65, w: 11.4, h: 0.8, fontSize: 15 });
  s.addNotes("장소 567곳, 무장애 공식 조사 185곳을 담았고, 3만 5천여 개 일정 조합에서 충돌 0건, 접근성 검사 위반 0건을 확인했습니다.");
}

// ================= 3. 목차 =================
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "표지" });
  kicker(s, "CONTENTS");
  s.addText("보고 순서", { placeholder: "title" });
  const items = [["01", "기획", "문제 정의 · 시장 규모 · 목표와 원칙"], ["02", "개발", "일정 엔진 · 무장애 정보 · 3D · 현장 안내"], ["03", "실증", "자동 검증 결과 · 실제 데이터 검증"], ["04", "확장", "지역 · 데이터 · 기능 · 운영 · 기대 효과"], ["05", "제출", "서비스 화면 · 시연 영상 · GitHub"]];
  items.forEach(([n, h, d], i) => {
    const y = 1.65 + i * 1.02;
    tb(s, n, { x: 0.65, y, w: 1.1, h: 0.8, fontSize: 36, bold: true, color: i === 2 ? C.accent2 : "C9D0E6" });
    tb(s, h, { x: 1.85, y: y + 0.06, w: 2.2, h: 0.45, fontSize: 22, bold: true, color: C.text2 });
    tb(s, d, { x: 1.85, y: y + 0.5, w: 6.4, h: 0.35, fontSize: 14, color: C.accent6 });
  });
  mock(s, "p-01-welcome", 7.6, 1.15, 5.7, "첫 화면");
  mock(s, "p-16-conditions", 10.2, 1.15, 5.7, "조건 고르기");
  s.addNotes("기획, 개발, 실증, 확장, 제출 순서로 보고드립니다.");
}

// ================= 4~6. 기획 =================
pres.addSection({ title: "기획" });
{
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: "기획" });
  tb(s, "01", { x: 0.9, y: 1.85, w: 3, h: 0.9, fontSize: 54, bold: true, color: C.accent2 });
  s.addText("기획", { placeholder: "title" });
  tb(s, "걸음이 불편한 여행자는 ‘가 보기 전에’ 알 수 없다", { x: 0.9, y: 3.95, w: 10, h: 0.5, fontSize: 20, color: "DCE2F5" });
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "기획" });
  kicker(s, "01 기획 · 문제 정의");
  s.addText("가 보기 전엔 알 수 없는 네 가지", { placeholder: "title" });
  const probs = [["FaCalendarCheck", "문 닫은 곳 추천", "일반 일정 추천은 휴무일·입장 마감·브레이크타임까지 챙기기 어려움"], ["FaStairs", "계단·경사를 모름", "입구 계단, 가파른 길, 흙길은 현장에 가서야 알 수 있음"], ["FaRestroom", "화장실이 불확실", "지도마다 위치가 다르고 장애인 화장실 여부는 더 알기 어려움"], ["FaDatabase", "정보가 흩어짐", "관광공사·지자체·공공데이터에 나뉘어 있어 혼자 모으기 어려움"]];
  for (const [i, [ic, h, d]] of probs.entries()) {
    const x = 0.65 + i * 3.08;
    whiteCard(s, x, 1.7, 2.85, 3.45);
    await badge(s, x + 0.3, 1.95, 0.75, ic, C.accent4);
    tb(s, h, { x: x + 0.3, y: 2.9, w: 2.4, h: 0.5, fontSize: 19, bold: true, color: C.text2 });
    tb(s, d, { x: x + 0.3, y: 3.45, w: 2.35, h: 1.5, fontSize: 14 });
  }
  card(s, 0.65, 5.45, 12.05, 1.3, "0F1B3D");
  tb(s, "결국 ‘갈 수 있는지’를 가 보기 전에 확인할 방법이 없다", { x: 1.0, y: 5.6, w: 11.4, h: 0.5, fontSize: 21, bold: true, color: C.background1 });
  tb(s, "보폭은 이 네 가지를 공식 자료로 채우고, 채우지 못한 것은 ‘모름’이라고 솔직하게 알려 주는 것에서 출발했습니다.", { x: 1.0, y: 6.12, w: 11.4, h: 0.45, fontSize: 14, color: "C9D0E6" });
  s.addNotes("기존 앱과 AI 일정은 휴무와 운영시간을 자주 틀리고, 걸음이 불편한 분께 중요한 계단·경사·화장실 정보는 부족하거나 흩어져 있습니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "기획" });
  kicker(s, "01 기획 · 시장 규모 ① 누가 쓰나");
  s.addText("국민 3명 중 1명이 교통약자", { placeholder: "title" });
  const T = 1.6, B = 6.7, D0 = B - T; // 원과 카드의 위·아래 기준선
  const cx = 0.7 + D0 / 2, cy = T + D0 / 2;
  s.addShape(pres.shapes.OVAL, { x: 0.7, y: T, w: D0, h: D0, fill: { color: "EEF1FB" }, line: { color: "D5DBEC", width: 1 } });
  s.addText([
    { text: "교통약자", options: { fontSize: 16, bold: true, color: C.accent1, breakLine: true } },
    { text: "1,613", options: { fontSize: 44, bold: true, color: C.text2 } }, { text: "만 명", options: { fontSize: 18, bold: true, color: C.accent6, breakLine: true } },
    { text: "전체 인구의 31.5%", options: { fontSize: 14, color: C.accent6 } },
  ], { isTextBox: true, x: 0.7, y: T + 0.45, w: D0, h: 1.75, margin: 0, align: "center", valign: "middle" });
  const inner = [[cx - 1.05, 2.3, C.accent1, "65세 이상", "1,084만 명", "DCE2F5", 26], [cx + 1.15, 1.9, C.accent2, "등록장애인", "263만 명", "FFF1EA", 22]];
  for (const [ix, d, col, lab, num, sub, fs] of inner) {
    const y = cy + 0.85 - d / 2;
    s.addShape(pres.shapes.OVAL, { x: ix - d / 2, y, w: d, h: d, fill: { color: col }, line: { color: C.background1, width: 2 } });
    s.addText([{ text: lab, options: { fontSize: 13, color: sub, breakLine: true } }, { text: num, options: { fontSize: fs, bold: true, color: C.background1 } }],
      { isTextBox: true, x: ix - d / 2, y, w: d, h: d, margin: 0, align: "center", valign: "middle" });
  }
  const why = [["FaPersonCane", "초고령사회 진입", "2024년 12월 65세 이상이 인구의 20%를 넘었고, 2025년 말 1,084만 명으로 한 해에 58만 명 늘었습니다"], ["FaArrowTrendUp", "교통약자는 해마다 늘어난다", "2021년 1,551만 명 → 2024년 1,613만 명. 등록장애인도 절반 이상(55.3%)이 65세 이상입니다"], ["FaMountainSun", "강원은 국내 대표 여행지", "숙박여행 2,369만 회로 전국 1위, 여행 지출은 제주에 이어 전국 2위 (2025)"]];
  const ch = (D0 - 0.2 * 2) / 3;
  for (const [i, [ic, h, d]] of why.entries()) {
    const y = T + i * (ch + 0.2);
    whiteCard(s, 6.55, y, 6.15, ch);
    await badge(s, 6.8, y + (ch - 0.72) / 2, 0.72, ic, i === 2 ? C.accent2 : C.accent1);
    s.addText([{ text: h, options: { fontSize: 17, bold: true, color: C.text2, breakLine: true } }, { text: d, options: { fontSize: 13, color: C.text1 } }],
      { isTextBox: true, x: 7.75, y: y + 0.12, w: 4.75, h: ch - 0.24, margin: 0, valign: "middle", paraSpaceBefore: 2 });
  }
  tb(s, "출처: 국토교통부 2024년도 교통약자 이동편의 실태조사(2025.11) · 행정안전부 주민등록 인구통계 · 보건복지부 2024년 등록장애인 현황 · 문화체육관광부 2025년 국민여행조사", { x: 0.65, y: 6.8, w: 12.05, h: 0.22, fontSize: 9, color: C.accent6 });
  s.addNotes("교통약자는 1,613만 명으로 국민의 31.5%입니다. 초고령사회에 들어서며 해마다 늘고 있고, 강원은 숙박여행 전국 1위인 대표 여행지입니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "기획" });
  kicker(s, "01 기획 · 시장 규모 ② 얼마나 큰가");
  s.addText("교통약자 국내 여행 시장 약 12조 원", { placeholder: "title" });
  const T = 1.6, B = 6.6, D0 = B - T, X0 = 0.7;
  const circ = [[D0, "EEF1FB", C.accent1, "TAM", "12조 4,400억"], [D0 * 0.64, C.accent1, C.background1, "SAM", "5,618억"], [D0 * 0.3, C.accent2, C.background1, "SOM", "56억"]];
  for (const [d, fill, col, tag, amt] of circ) {
    const x = X0 + (D0 - d) / 2, y = B - d;
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: tag === "TAM" ? "D5DBEC" : C.background1, width: tag === "TAM" ? 1 : 2 } });
    const isSom = tag === "SOM";
    s.addText([{ text: tag, options: { fontSize: isSom ? 12 : 14, bold: true, color: tag === "TAM" ? C.accent2 : (isSom ? "FFF1EA" : C.accent5), breakLine: true } }, { text: amt + " 원", options: { fontSize: isSom ? 18 : (tag === "TAM" ? 28 : 24), bold: true, color: col } }],
      { isTextBox: true, x, y: isSom ? y : y + d * 0.1, w: d, h: isSom ? d : d * (tag === "TAM" ? 0.26 : 0.4), margin: 0, align: "center", valign: "middle" });
  }
  const rows = [
    ["TAM", "전체 시장", "교통약자 국내 여행 지출", "12조 4,400억 원", "국내 여행 지출 39.5조 원 × 교통약자 31.5%", "EEF1FB", C.accent1],
    ["SAM", "유효 시장", "교통약자 강원 여행 지출", "5,618억 원", "강원 관광소비액 1조 7,834억 원 × 31.5%", C.accent1, C.background1],
    ["SOM", "목표 시장", "보폭이 3년 안에 연결할 여행 지출", "56억 원", "유효 시장의 1% 목표 (숙소·입장권 제휴)", C.accent2, C.background1],
  ];
  const rh = (D0 - 0.2 * 2) / 3;
  rows.forEach(([tag, kind, h, amt, f, fill, col], i) => {
    const y = T + i * (rh + 0.2);
    whiteCard(s, 6.55, y, 6.15, rh);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.8, y: y + (rh - 0.9) / 2, w: 1.15, h: 0.9, rectRadius: 0.12, fill: { color: fill }, line: { color: fill } });
    s.addText([{ text: tag, options: { fontSize: 18, bold: true, color: col, breakLine: true } }, { text: kind, options: { fontSize: 11, color: col } }],
      { isTextBox: true, x: 6.8, y: y + (rh - 0.9) / 2, w: 1.15, h: 0.9, margin: 0, align: "center", valign: "middle" });
    s.addText([{ text: h, options: { fontSize: 13, color: C.accent6, breakLine: true } }, { text: amt, options: { fontSize: 24, bold: true, color: C.text2, breakLine: true } }, { text: f, options: { fontSize: 11, color: C.text1 } }],
      { isTextBox: true, x: 8.2, y: y + 0.1, w: 4.35, h: rh - 0.2, margin: 0, valign: "middle" });
  });
  tb(s, "출처: 문체부 2025 국민여행조사 · 강원특별자치도 2025 관광소비액 · 국토부 교통약자 비율. 교통약자 지출 비중을 인구 비율과 같다고 본 추정, SOM은 목표 가정", { x: 0.65, y: 6.75, w: 12.05, h: 0.22, fontSize: 9, color: C.accent6 });
  s.addNotes("교통약자 국내 여행 시장은 약 12조 4천억 원, 그중 강원은 약 5,600억 원으로 추정됩니다. 보폭은 3년 안에 그 1%인 약 56억 원 규모의 여행을 숙소·입장권 제휴로 연결하는 것을 목표로 합니다. 교통약자의 여행 지출 비중을 인구 비율과 같다고 본 추정입니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "기획" });
  kicker(s, "01 기획 · 목표와 원칙");
  s.addText("모르면 ‘모름’, 확인된 것만 ‘공식’", { placeholder: "title" });
  tb(s, "계획 목표", { x: 0.65, y: 1.7, w: 6, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  const goals = ["말하거나 5개만 고르면 운영시간·휴무·이동시간이 맞는 일정", "휠체어·걷기 힘듦·유모차에 맞춰 오래 걷는 곳·계단 빼기", "가기 전에 3D로 경사·계단·화장실 미리 보기", "현장에서는 내 위치를 따라가며 안내", "로그인 없이, 개인정보는 기기 안에만"];
  for (const [i, g] of goals.entries()) {
    const y = 2.3 + i * 0.9;
    whiteCard(s, 0.65, y, 6.3, 0.75);
    s.addImage({ data: await icon("FaCircleCheck", H.accent3), x: 0.85, y: y + 0.2, w: 0.36, h: 0.36 });
    tb(s, g, { x: 1.4, y: y + 0.05, w: 5.4, h: 0.65, fontSize: 15, valign: "middle" });
  }
  card(s, 7.3, 1.7, 5.4, 4.95, "0F1B3D");
  tb(s, "모든 정보에 붙이는 확인 수준", { x: 7.65, y: 1.95, w: 4.8, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  const lv = [["공식", "정부·관광공사 자료", C.accent3], ["두 지도 확인", "서로 다른 지도가 같은 자리", C.accent1], ["미확인", "자원봉사 지도 (표시만)", "5A6585"], ["모름", "자료 없음 · 지어내지 않음", C.accent4]];
  lv.forEach(([h, d, col], i) => {
    const y = 2.6 + i * 0.95;
    pill(s, 7.65, y, 1.75, h, col, C.background1, 13);
    tb(s, d, { x: 9.6, y: y + 0.02, w: 2.9, h: 0.4, fontSize: 14, color: "DCE2F5", valign: "middle" });
  });
  tb(s, "확실하지 않은 정보는 확실한 것처럼 보여 주지 않는다", { x: 7.65, y: 6.05, w: 4.8, h: 0.4, fontSize: 12, color: C.accent5 });
  s.addNotes("계획 목표는 다섯 가지였고, 개발 내내 지킨 원칙은 확인되지 않은 정보를 확실한 것처럼 보여 주지 않는 것입니다.");
}

// ================= 7~13. 개발 =================
pres.addSection({ title: "개발" });
{
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: "개발" });
  tb(s, "02", { x: 0.9, y: 1.85, w: 3, h: 0.9, fontSize: 54, bold: true, color: C.accent2 });
  s.addText("개발", { placeholder: "title" });
  tb(s, "말하면, 확인하고, 미리 보고, 현장에서 따라간다", { x: 0.9, y: 3.95, w: 10, h: 0.5, fontSize: 20, color: "DCE2F5" });
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · 서비스 흐름");
  s.addText("다섯 단계로 이어지는 무장애 여행", { placeholder: "title" });
  const flow = [["FaMicrophone", "말하기·고르기", "“부모님이랑 강릉 1박,\n휠체어로”"], ["FaCalendarCheck", "검증 일정 엔진", "운영시간·휴무·명절\n일몰·이동시간"], ["FaWheelchair", "무장애 정보", "공식 조사·편의시설\n화장실·계단"], ["FaCube", "3D 미리보기", "경사 색칠·계단 모형\n주변 시설"], ["FaLocationCrosshairs", "현장 안내", "내 위치 따라가기\n전화 질문 목록"]];
  s.addShape(pres.shapes.LINE, { x: 1.4, y: 2.2, w: 10.5, h: 0, line: { color: "D5DBEC", width: 2, dashType: "dash" } });
  for (const [i, [ic, h, d]] of flow.entries()) {
    const x = 0.65 + i * 2.45;
    await badge(s, x + 0.55, 1.65, 1.1, ic, i === 4 ? C.accent2 : C.accent1);
    tb(s, h, { x, y: 2.9, w: 2.2, h: 0.45, fontSize: 17, bold: true, color: C.text2, align: "center" });
    tb(s, d, { x, y: 3.37, w: 2.2, h: 0.8, fontSize: 13, color: C.accent6, align: "center" });
  }
  const shots = ["p-16-conditions", "p-03-options", "p-17-card-context", "p-08-3d-overview", "p-12-3d-onsite"];
  shots.forEach((k, i) => mock(s, k, 0.98 + i * 2.45, 4.15, 2.85));
  s.addNotes("사용자는 말하거나 조건만 고르면 되고, 검증 엔진이 일정을 만들고, 무장애 정보와 3D 미리보기, 현장 안내로 이어집니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · ① 검증 일정 엔진");
  s.addText("AI가 아니라 검증 엔진이 일정을 짠다", { placeholder: "title" });
  mock(s, "p-03-options", 0.5, 1.45, 5.45, "일정 3개 비교");
  mock(s, "p-14-bigtext", 3.05, 1.45, 5.45, "큰 글씨 모드");
  const f = [["FaClock", "운영시간·휴무를 지킨다", "계절별 운영시간, 입장 마감, 브레이크타임, 요일·매월 휴무"], ["FaCalendarCheck", "명절에도 틀리지 않는다", "설·추석 당일/오전/연휴, 1월 1일 휴무 46곳을 관광공사 원문에서"], ["FaSnowflake", "겨울엔 해 지기 전에", "숲길·절 같은 야외 걷기는 일몰 전에 끝나게"], ["FaPersonWalking", "걷는 양을 지킨다", "걷기 힘듦·휠체어: 하루 걷는 양 한도, 두 곳마다 쉬는 시간"]];
  for (const [i, [ic, h, d]] of f.entries()) {
    const y = 1.6 + i * 1.3;
    await badge(s, 6.1, y + 0.05, 0.65, ic, C.accent1);
    tb(s, h, { x: 6.95, y: y + 0.02, w: 5.8, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
    tb(s, d, { x: 6.95, y: y + 0.45, w: 5.8, h: 0.6, fontSize: 14, color: C.text1 });
  }
  s.addNotes("일정은 검증 엔진이 만듭니다. 운영시간과 휴무는 물론 명절 휴무, 겨울 일몰, 하루 걷는 양까지 지킵니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · ② 무장애 정보");
  s.addText("흩어진 공식 자료를 장소 카드 한 장에", { placeholder: "title" });
  mock(s, "p-17-card-context", 0.5, 1.45, 5.45, "장소 카드");
  tb(s, "장소 카드: 무장애 정보 + 확인 수준", { x: 0.55, y: 6.75, w: 3, h: 0.25, fontSize: 10, color: C.accent6 });
  const data = [["FaWheelchair", "185곳", "관광공사 무장애 조사", C.accent3], ["FaBuildingCircleCheck", "34곳", "건물 편의시설 (사회보장정보원)", C.accent1], ["FaRestroom", "272곳", "확인된 공중화장실 (행정안전부)", C.accent1], ["FaLayerGroup", "665곳", "무장애 숙소·식당 (관광공사)", C.accent3], ["FaMountainSun", "14곳", "무장애나눔길 (산림복지진흥원)", C.accent2], ["FaUniversalAccess", "10곳", "열린관광지 (정부 무장애 정비)", C.accent2]];
  for (const [i, [ic, n, l, col]] of data.entries()) {
    const x = 3.75 + (i % 3) * 3.02, y = 1.6 + Math.floor(i / 3) * 2.65;
    whiteCard(s, x, y, 2.8, 2.4);
    await badge(s, x + 0.28, y + 0.28, 0.6, ic, col);
    tb(s, n, { x: x + 0.28, y: y + 1.0, w: 2.3, h: 0.6, fontSize: 30, bold: true, color: C.text2 });
    tb(s, l, { x: x + 0.28, y: y + 1.65, w: 2.35, h: 0.6, fontSize: 14, color: C.text1 });
  }
  s.addNotes("관광공사, 사회보장정보원, 행정안전부, 산림복지진흥원 자료를 장소마다 모아 한 카드에 보여 줍니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · ③ 3D 미리보기");
  s.addText("가기 전에 경사·계단·화장실을 눈으로", { placeholder: "title" });
  const ph = [["p-08-3d-overview", "경사 색칠", "완만 · 조금 가파름 · 가파름 (장애인등편의법 1/18·1/12)"], ["p-09-3d-stairs", "계단 3D 모형", "계단 위치에 층계 모형, 누르면 실제 높이 차"], ["p-10-3d-legend", "확인 수준 설명", "정부 자료나 두 지도가 같은 자리로 확인한 화장실만"]];
  ph.forEach(([k, h, d], i) => {
    const x = 0.65 + i * 4.15;
    mock(s, k, x - 0.2, 1.4, 4.4);
    tb(s, h, { x: x + 2.15, y: 2.2, w: 1.85, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
    tb(s, d, { x: x + 2.15, y: 2.75, w: 1.85, h: 2.2, fontSize: 13, color: C.text1 });
  });
  card(s, 0.65, 6.05, 12.05, 0.75, "EEF1FB");
  tb(s, "위성 사진 + 지형 + 건물 높이로 입체 표현  ·  주차장·정류장·쉼터·약국·병원 표시  ·  모두 ‘공식/미확인’ 표시", { x: 0.95, y: 6.18, w: 11.5, h: 0.5, fontSize: 13, color: C.accent1, valign: "middle" });
  s.addNotes("3D 화면에서는 걷는 길을 경사 기준으로 색칠하고, 계단은 층계 모형으로 세웁니다. 화장실은 정부 자료나 두 지도로 교차 확인한 곳만 보여 줍니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · ④ 현장 안내");
  s.addText("도착하면 내 위치를 따라가고, 실내까지 안내", { placeholder: "title" });
  mock(s, "p-12-3d-onsite", 0.5, 1.45, 5.45, "현장 내 위치");
  mock(s, "p-11-3d-indoor", 3.05, 1.45, 5.45, "실내 길 안내");
  const f = [["FaLocationCrosshairs", "현장 2km 안이면 자동으로 따라가기", "열자마자 내 위치가 뜨고 걸음을 따라 화면이 움직임"], ["FaDoorOpen", "실내 길 안내", "대중교통 → 주차 → 접근로 → 출입구 → 화장실 (공식 조사 순서)"], ["FaPhone", "전화할 때 물어볼 것 6가지", "공식 조사가 없는 곳: 입구 계단, 엘리베이터, 화장실 위치 …"], ["FaCloudSunRain", "그날의 기상특보 경고", "풍랑·강풍·대설 특보를 그날 장소에 바로 표시"]];
  for (const [i, [ic, h, d]] of f.entries()) {
    const y = 1.6 + i * 1.3;
    await badge(s, 6.1, y + 0.05, 0.65, ic, i === 0 ? C.accent2 : C.accent1);
    tb(s, h, { x: 6.95, y: y + 0.02, w: 5.8, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
    tb(s, d, { x: 6.95, y: y + 0.45, w: 5.8, h: 0.6, fontSize: 14 });
  }
  s.addNotes("현장에서 3D를 열면 위치를 확인해 따라가기를 켭니다. 실내 길 안내와 전화 질문 목록, 기상특보 경고까지 제공합니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "개발" });
  kicker(s, "02 개발 · ⑤ 누구나 쓰는 화면");
  s.addText("큰 글씨·화면낭독기·4개 언어, 개인정보는 기기 안에", { placeholder: "title" });
  mock(s, "p-15-english", 0.5, 1.45, 5.45, "영어 화면");
  mock(s, "p-18-guide-map", 3.05, 1.45, 5.45, "가이드와 지도");
  const t = [["FaUniversalAccess", "접근성", "큰 글씨, 화면낭독기·키보드, 44px 버튼\n접근성 검사 위반 0"], ["FaLanguage", "4개 언어", "한국어 · English\n日本語 · 中文"], ["FaShieldHalved", "개인정보 보호", "로그인 없이 모든 기능\n일정·위치는 기기 밖으로 안 보냄"], ["FaMobileScreen", "어디서나", "웹(PWA) · 안드로이드 앱\n인터넷 없이도 일정 열람"]];
  for (const [i, [ic, h, d]] of t.entries()) {
    const x = 6.1 + (i % 2) * 3.35, y = 1.6 + Math.floor(i / 2) * 2.6;
    whiteCard(s, x, y, 3.15, 2.35);
    await badge(s, x + 0.28, y + 0.28, 0.6, ic, C.accent1);
    tb(s, h, { x: x + 0.28, y: y + 1.0, w: 2.7, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
    tb(s, d, { x: x + 0.28, y: y + 1.45, w: 2.75, h: 0.8, fontSize: 13 });
  }
  s.addNotes("어르신과 장애인 이용자를 위해 큰 글씨, 화면낭독기, 키보드 조작을 지원하고 4개 언어로 제공합니다. 개인정보는 기기 밖으로 보내지 않습니다.");
}

// ================= 14~18. 실증 =================
pres.addSection({ title: "실증" });
{
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: "실증" });
  tb(s, "03", { x: 0.9, y: 1.85, w: 3, h: 0.9, fontSize: 54, bold: true, color: C.accent2 });
  s.addText("실증", { placeholder: "title" });
  tb(s, "수만 개의 일정과 실제 공공데이터로 검증하고 정확도를 높였다", { x: 0.9, y: 3.95, w: 10, h: 0.5, fontSize: 20, color: "DCE2F5" });
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "실증" });
  kicker(s, "03 실증 · 자동 검증");
  s.addText("충돌 0 · 휴무 위반 0 · 접근성 위반 0", { placeholder: "title" });
  const st = [["35,640", "일정 조합", "운영시간·휴무 충돌 0건"], ["2,160일", "일정 품질 검사", "점심·저녁 빠짐 0%"], ["310개", "겨울 일정", "휴무·겨울 휴장 위반 0"], ["0건", "접근성 위반", "16개 화면 × 밝게·어둡게·큰 글씨"]];
  st.forEach(([n, h, d], i) => {
    const x = 0.65 + i * 3.08;
    card(s, x, 1.65, 2.85, 2.35, "0F1B3D");
    tb(s, n, { x: x + 0.28, y: 1.85, w: 2.5, h: 0.85, fontSize: 36, bold: true, color: C.accent5 });
    tb(s, h, { x: x + 0.28, y: 2.75, w: 2.5, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
    tb(s, d, { x: x + 0.28, y: 3.2, w: 2.5, h: 0.6, fontSize: 12, color: "C9D0E6" });
  });
  const checks = [["FaListCheck", "시험 파일 42개", "코드가 바뀔 때마다 자동 실행"], ["FaGlobe", "실제 브라우저 시험", "4개 언어 × 4가지 이동 조건"], ["FaCalendarCheck", "명절·겨울 일정", "설·추석·신정, 겨울 휴장 반영"], ["FaMobileScreen", "다양한 환경", "오프라인 · 큰 글씨 · 작은 폰(320px)"]];
  for (const [i, [ic, h, d]] of checks.entries()) {
    const x = 0.65 + i * 3.08;
    whiteCard(s, x, 4.3, 2.85, 2.4);
    await badge(s, x + 0.28, 4.55, 0.6, ic, C.accent1);
    tb(s, h, { x: x + 0.28, y: 5.35, w: 2.4, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
    tb(s, d, { x: x + 0.28, y: 5.8, w: 2.4, h: 0.7, fontSize: 13 });
  }
  s.addNotes("일정 엔진은 3만 5천여 개 조합에서 충돌 0건, 겨울 일정 310개에서 휴무 위반 0건이었습니다. 접근성 자동 검사도 모든 화면에서 위반 0건입니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "실증" });
  kicker(s, "03 실증 · 실제 데이터 검증");
  s.addText("실제 공공데이터로 돌려 보며 정확도를 높였다", { placeholder: "title" });
  tb(s, "검증한 것", { x: 1.55, y: 1.45, w: 4.8, h: 0.3, fontSize: 12, bold: true, color: C.accent1 });
  tb(s, "반영한 결과", { x: 7.25, y: 1.45, w: 5, h: 0.3, fontSize: 12, bold: true, color: C.accent3 });
  const rows = [["FaRestroom", "화장실 위치를 여러 지도와 비교", "정부 자료·두 지도 교차 확인한 곳만 표시"], ["FaCalendarCheck", "관광공사 ‘쉬는 날’ 원문 분석", "설·추석·신정 휴무 46곳 자동 반영"], ["FaCloudSunRain", "기상청 바다 예보구역 묶음 발표", "해변 풍랑특보까지 그날 장소에 표시"], ["FaSnowflake", "겨울 일몰 시각과 야외 일정", "숲길·절은 해 지기 전에 마무리"], ["FaClock", "운영시간을 관광공사 원문과 대조", "매일 자동 대조 · 다른 곳 바로 확인"], ["FaRotate", "공공데이터 매일 자동 갱신", "일부 자료가 비어도 멈추지 않게"]];
  for (const [i, [ic, a, b]] of rows.entries()) {
    const y = 1.85 + i * 0.83;
    whiteCard(s, 0.65, y, 12.05, 0.7);
    await badge(s, 0.82, y + 0.11, 0.48, ic, C.accent1);
    tb(s, a, { x: 1.55, y: y + 0.12, w: 5.0, h: 0.46, fontSize: 15, valign: "middle" });
    s.addImage({ data: await icon("FaArrowRight", H.accent2), x: 6.65, y: y + 0.21, w: 0.28, h: 0.28 });
    tb(s, b, { x: 7.25, y: y + 0.12, w: 5.3, h: 0.46, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
  }
  s.addNotes("실제 공공데이터로 돌려 보며 화장실 교차 확인, 명절 휴무 자동 반영, 바다 특보 인식, 겨울 일몰 반영, 매일 자동 갱신까지 정확도를 높였습니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "실증" });
  kicker(s, "03 실증 · 서비스 화면");
  s.addText("실제 앱 화면", { placeholder: "title" });
  card(s, 0.4, 1.4, 12.55, 5.45, "EEF1FB");
  const list = [["p-16-conditions", "조건 고르기"], ["p-03-options", "일정 3개 비교"], ["p-17-card-context", "무장애 정보"], ["p-08-3d-overview", "3D 미리보기"], ["p-11-3d-indoor", "실내 길 안내"], ["p-12-3d-onsite", "현장 내 위치"]];
  list.forEach(([k, c], i) => {
    const x = 0.55 + i * 2.07;
    mock(s, k, x, 1.5, 4.75);
    tb(s, c, { x: x, y: 6.3, w: 2.1, h: 0.35, fontSize: 13, bold: true, color: C.text2, align: "center" });
  });
  s.addNotes("실제 웹·안드로이드 앱에서 찍은 화면입니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "실증" });
  kicker(s, "03 실증 · 시연 영상");
  s.addText("시연 영상 (32초)", { placeholder: "title" });
  // 폰 틀 안에 영상
  const vh = 5.1, vw = vh * 780 / 1688, vx = 1.3, vy = 1.7;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: vx - 0.12, y: vy - 0.12, w: vw + 0.24, h: vh + 0.24, rectRadius: 0.32, fill: { color: "16181F" }, line: { color: "46495A", width: 1 }, shadow: { type: "outer", color: "1B2238", opacity: 0.25, blur: 12, offset: 5, angle: 90 } });
  const cover = fs.readFileSync(path.join(OUT, "shots", "demo-cover.jpg")).toString("base64");
  s.addMedia({ type: "video", path: path.join(OUT, "bopok-demo.mp4"), cover: "image/jpeg;base64," + cover, x: vx, y: vy, w: vw, h: vh, objectName: "시연 영상" });
  const steps = ["로그인 없이 바로 시작", "강릉 · 부모님과 · 휠체어 조건 고르기", "검증된 일정 3개 비교", "장소마다 무장애 정보와 확인 수준", "3D로 경사·화장실 미리 보기", "실내 길 안내 (관광공사 공식 조사)"];
  steps.forEach((t, i) => {
    const y = 1.6 + i * 0.72;
    s.addShape(pres.shapes.OVAL, { x: 4.35, y, w: 0.46, h: 0.46, fill: { color: i >= 4 ? C.accent2 : C.accent1 }, line: { color: i >= 4 ? C.accent2 : C.accent1 } });
    tb(s, String(i + 1), { x: 4.35, y, w: 0.46, h: 0.46, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    tb(s, t, { x: 5.0, y: y + 0.03, w: 4.4, h: 0.42, fontSize: 15, valign: "middle" });
  });
  tb(s, "실제 앱 화면과 실제 3D 동작 녹화 · 파일: bopok-demo.mp4 (함께 제출)", { x: 4.35, y: 6.05, w: 5.2, h: 0.5, fontSize: 11, color: C.accent6 });
  whiteCard(s, 9.75, 1.45, 2.95, 5.35);
  tb(s, "직접 써 보기", { x: 9.95, y: 1.65, w: 2.6, h: 0.35, fontSize: 15, bold: true, color: C.text2, align: "center" });
  s.addImage({ path: path.join(STORE, "qr-web.png"), x: 10.47, y: 2.15, w: 1.5, h: 1.5, altText: "웹 QR" });
  tb(s, "웹 (아이폰·PC)", { x: 9.95, y: 3.7, w: 2.6, h: 0.3, fontSize: 12, align: "center" });
  s.addImage({ path: path.join(STORE, "qr-android-apk.png"), x: 10.47, y: 4.3, w: 1.5, h: 1.5, altText: "안드로이드 QR" });
  tb(s, "안드로이드 앱", { x: 9.95, y: 5.85, w: 2.6, h: 0.3, fontSize: 12, align: "center" });
  s.addNotes("시연 영상은 강릉에 부모님과 휠체어로 가는 조건으로 일정을 만들고, 무장애 정보와 3D, 실내 안내까지 보여 줍니다.");
}

// ================= 19~21. 확장 =================
pres.addSection({ title: "확장" });
{
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: "확장" });
  tb(s, "04", { x: 0.9, y: 1.85, w: 3, h: 0.9, fontSize: 54, bold: true, color: C.accent2 });
  s.addText("확장", { placeholder: "title" });
  tb(s, "강원에서 검증한 방식을 전국·실내·운영 모델로", { x: 0.9, y: 3.95, w: 10, h: 0.5, fontSize: 20, color: "DCE2F5" });
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "확장" });
  kicker(s, "04 확장 · 방향");
  s.addText("결과물은 이렇게 넓어진다", { placeholder: "title" });
  const ex = [["FaGlobe", "지역", "강원 18개 시군 → 전국", "공공데이터(관광공사·행정안전부·사회보장정보원)가 전국 단위라 같은 엔진·같은 검증으로 확장"], ["FaDatabase", "데이터", "더 많이, 더 확실하게", "장애인편의시설 전 시설, 카카오맵 화장실 대조, 이용자 현장 확인(계단·화장실) 공유"], ["FaDoorOpen", "기능", "실내 · 음성 · 동행", "시설 실내 지도 연계, 길 안내 음성, 보호자와 일정 공유, 단체 여행"], ["FaHandshake", "운영", "지속 가능한 모델", "숙소·입장권 제휴 수수료(준비 완료), 지자체·관광공사 무장애 관광 협력, 앱 스토어 출시"]];
  for (const [i, [ic, h, sub, d]] of ex.entries()) {
    const x = 0.65 + (i % 2) * 6.1, y = 1.6 + Math.floor(i / 2) * 2.6;
    whiteCard(s, x, y, 5.9, 2.35);
    await badge(s, x + 0.3, y + 0.3, 0.75, ic, i === 0 ? C.accent2 : C.accent1);
    tb(s, h, { x: x + 1.3, y: y + 0.3, w: 1.3, h: 0.4, fontSize: 19, bold: true, color: C.text2 });
    tb(s, sub, { x: x + 2.45, y: y + 0.34, w: 3.3, h: 0.4, fontSize: 14, bold: true, color: C.accent2 });
    tb(s, d, { x: x + 1.3, y: y + 0.9, w: 4.4, h: 1.3, fontSize: 15 });
  }
  s.addNotes("지역, 데이터, 기능, 운영 네 방향으로 확장할 수 있습니다. 공공데이터가 전국 단위라 같은 방식으로 전국에 적용할 수 있습니다.");
}
{
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "확장" });
  kicker(s, "04 확장 · 로드맵과 기대 효과");
  s.addText("다음 단계", { placeholder: "title" });
  const road = [["지금", "강원 무장애 일정\n웹·안드로이드 공개"], ["3개월", "이용자 현장 실증 확대\nPlay 스토어 출시"], ["6개월", "카카오 대조·현장 제보\n데이터 확대"], ["1년", "전국 확장\n지자체 협력"]];
  s.addShape(pres.shapes.LINE, { x: 1.2, y: 2.15, w: 11, h: 0, line: { color: "D5DBEC", width: 3 } });
  road.forEach(([t, d], i) => {
    const x = 0.95 + i * 3.0;
    s.addShape(pres.shapes.OVAL, { x: x + 0.05, y: 1.95, w: 0.4, h: 0.4, fill: { color: i === 0 ? C.accent2 : C.accent1 }, line: { color: C.background1, width: 2 } });
    tb(s, t, { x, y: 2.5, w: 2.8, h: 0.4, fontSize: 17, bold: true, color: i === 0 ? C.accent2 : C.text2 });
    tb(s, d, { x, y: 2.95, w: 2.8, h: 0.8, fontSize: 13 });
  });
  card(s, 0.65, 4.15, 12.05, 2.65, "0F1B3D");
  tb(s, "기대 효과", { x: 0.95, y: 4.38, w: 3, h: 0.4, fontSize: 16, bold: true, color: C.accent5 });
  const eff = [["FaUserGroup", "교통약자 여행 장벽 낮춤", "가 보기 전에 계단·경사·화장실 확인"], ["FaHandHoldingHeart", "보호자·가족 부담 줄임", "일정·이동·쉬는 시간을 한 번에"], ["FaMapLocationDot", "지역 관광 활성화", "무장애 관광지·숙소·식당 방문 연결"], ["FaBuildingColumns", "공공데이터 활용 모델", "흩어진 정부 자료를 하나로 묶어 활용"]];
  for (const [i, [ic, h, d]] of eff.entries()) {
    const x = 0.95 + (i % 2) * 5.9, y = 4.95 + Math.floor(i / 2) * 0.88;
    s.addImage({ data: await icon(ic, H.accent5), x, y: y + 0.05, w: 0.36, h: 0.36 });
    tb(s, h, { x: x + 0.55, y, w: 5.0, h: 0.38, fontSize: 15, bold: true, color: C.background1 });
    tb(s, d, { x: x + 0.55, y: y + 0.38, w: 5.0, h: 0.35, fontSize: 13, color: "C9D0E6" });
  }
  s.addNotes("다음 단계는 이용자 실증 확대와 스토어 출시, 데이터 확대, 전국 확장입니다. 교통약자의 여행 장벽을 낮추고 지역 관광을 살리는 효과를 기대합니다.");
}

// ================= 22. 제출·마무리 =================
pres.addSection({ title: "제출" });
{
  const s = pres.addSlide({ masterName: "CLOSE", sectionTitle: "제출" });
  tb(s, "05  결과물 제출", { x: 0.9, y: 0.9, w: 8, h: 0.45, fontSize: 16, bold: true, color: C.accent5, charSpacing: 2 });
  tb(s, "감사합니다", { x: 0.9, y: 1.45, w: 8, h: 1.1, fontSize: 54, bold: true, color: C.background1 });
  s.addImage({ data: await icon("FaGithub", "FFFFFF"), x: 0.9, y: 2.95, w: 0.45, h: 0.45 });
  tb(s, "GitHub 저장소 (공개)", { x: 1.5, y: 2.92, w: 5, h: 0.3, fontSize: 13, color: "C9D0E6" });
  s.addText(REPO, { isTextBox: true, x: 1.5, y: 3.2, w: 7.5, h: 0.45, margin: 0, fontSize: 22, bold: true, color: C.background1, hyperlink: { url: REPO } });
  tb(s, "웹 서비스  " + WEB + "\n안드로이드 앱  GitHub Releases (android-latest)\n시연 영상  bopok-demo.mp4", { x: 1.5, y: 3.85, w: 7.5, h: 1.1, fontSize: 14, color: "DCE2F5", paraSpaceAfter: 4 });
  whiteCard(s, 9.4, 1.0, 3.35, 3.3);
  s.addImage({ path: path.join(STORE, "qr-web.png"), x: 9.65, y: 1.3, w: 1.35, h: 1.35, altText: "웹 QR" });
  s.addImage({ path: path.join(STORE, "qr-android-apk.png"), x: 11.15, y: 1.3, w: 1.35, h: 1.35, altText: "안드로이드 QR" });
  tb(s, "웹", { x: 9.65, y: 2.7, w: 1.35, h: 0.3, fontSize: 12, align: "center" });
  tb(s, "안드로이드", { x: 11.15, y: 2.7, w: 1.35, h: 0.3, fontSize: 12, align: "center" });
  tb(s, "휴대폰 카메라로 비추면\n바로 써 볼 수 있어요", { x: 9.65, y: 3.2, w: 2.85, h: 0.8, fontSize: 13, color: C.text2, align: "center" });
  s.addNotes("결과물은 공개 GitHub 저장소와 웹 서비스, 안드로이드 앱, 시연 영상으로 제출합니다. 감사합니다.");
}

const file = path.join(OUT, "bopok-final-report.pptx");
await pres.writeFile({ fileName: file });
await applyTheme(file, THEME);
console.log("written", file);
})().catch((e) => { console.error(e); process.exit(1); });
