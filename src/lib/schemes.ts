import schemesData from "@/data/schemes.json";

export type Scheme = {
  id: string;
  name: string;
  short: string;
  level: string;
  tags: string[];
  benefits: string;
  eligibility: string[];
  documents: string[];
  steps: string[];
  url: string;
};

export const SCHEMES = schemesData as Scheme[];

export type Profile = {
  name: string;
  state: string;
  district: string;
  age: "" | "lt18" | "18-40" | "40-60" | "60-70" | "70+";
  gender: "" | "female" | "male" | "other";
  occupation: "" | "farmer" | "labour" | "student" | "homemaker" | "self" | "salaried" | "other";
  income: "" | "lt1" | "1-2.5" | "2.5-5" | "gt5";
  farmer: "" | "yes" | "no";
  land: "" | "none" | "lt2" | "2-5" | "gt5";
  student: "" | "yes" | "no";
  category: "" | "general" | "obc" | "sc" | "st" | "minority" | "na";
  area: "" | "rural" | "urban";
};

export const EMPTY_PROFILE: Profile = {
  name: "", state: "", district: "", age: "", gender: "", occupation: "", income: "",
  farmer: "", land: "", student: "", category: "", area: "",
};

export const DEMO_PROFILE: Profile = {
  ...EMPTY_PROFILE,
  name: "रामलाल", state: "मध्य प्रदेश", district: "सीहोर", age: "40-60", gender: "male",
  occupation: "farmer", income: "1-2.5", farmer: "yes", land: "lt2", student: "no", area: "rural",
};

export type Status = "likely" | "possible" | "info" | "no";
export const STATUS_LABEL: Record<Status, string> = {
  likely: "संभवतः पात्र",
  possible: "शायद पात्र",
  info: "और जानकारी चाहिए",
  no: "अभी शर्तें मेल नहीं खातीं",
};

export type Match = { scheme: Scheme; status: Status; reasons: string[] };

const isMP = (p: Profile) => /madhya|मध्य|^mp$/i.test(p.state.trim());
const lowIncome = (p: Profile) => p.income === "lt1" || p.income === "1-2.5";

/** Simplified demo rules based on public summaries. Never a guarantee. */
export function evaluate(scheme: Scheme, p: Profile): Match {
  const r: string[] = [];
  const out = (status: Status) => ({ scheme, status, reasons: r });
  switch (scheme.id) {
    case "pm-kisan":
      if (p.farmer === "") { r.push("आप किसान हैं या नहीं, यह बताएँ"); return out("info"); }
      if (p.farmer === "no") { r.push("यह योजना किसानों के लिए है"); return out("no"); }
      if (p.land === "none") { r.push("नाम पर खेती की ज़मीन होना ज़रूरी है"); return out("no"); }
      if (p.land === "") { r.push("ज़मीन कितनी है, यह बताएँ"); return out("info"); }
      if (p.income === "gt5") { r.push("अधिक आय/आयकर दाता होने पर लाभ नहीं मिलता"); return out("possible"); }
      r.push("आप किसान हैं और ज़मीन आपके पास है");
      return out("likely");
    case "mp-kisan-kalyan":
      if (!p.state) { r.push("आपका राज्य बताएँ"); return out("info"); }
      if (!isMP(p)) { r.push("यह केवल मध्य प्रदेश के लिए है"); return out("no"); }
      if (p.farmer === "") { r.push("आप किसान हैं या नहीं, यह बताएँ"); return out("info"); }
      if (p.farmer === "no" || p.land === "none") { r.push("ज़मीन वाले किसानों के लिए"); return out("no"); }
      r.push("मध्य प्रदेश के किसान — PM-KISAN पंजीकरण ज़रूरी");
      return out("likely");
    case "pm-jay":
      if (p.age === "70+") { r.push("70+ उम्र के सभी बुज़ुर्ग शामिल किए गए हैं"); return out("likely"); }
      if (p.income === "") { r.push("परिवार की आय बताएँ"); return out("info"); }
      if (lowIncome(p)) { r.push("कम आय — पर सूची में नाम होना ज़रूरी है"); return out("possible"); }
      r.push("यह योजना गरीब/कमज़ोर परिवारों के लिए है");
      return out("no");
    case "nsp":
      if (p.student === "" && p.occupation !== "student") { r.push("क्या परिवार में कोई छात्र है?"); return out("info"); }
      if (p.student === "no" && p.occupation !== "student") { r.push("यह छात्रों के लिए है"); return out("no"); }
      if (p.income === "") { r.push("परिवार की आय बताएँ"); return out("info"); }
      if (!lowIncome(p)) { r.push("ज़्यादातर छात्रवृत्तियों में आय सीमा ₹2.5 लाख है"); return out("possible"); }
      if (["sc", "st", "obc", "minority"].includes(p.category)) { r.push("छात्र, कम आय और आपके वर्ग की योजनाएँ उपलब्ध"); return out("likely"); }
      r.push("छात्र और कम आय — योजना के अनुसार जाँचें");
      return out("possible");
    case "pmay":
      if (p.income === "") { r.push("परिवार की आय बताएँ"); return out("info"); }
      if (p.income === "gt5") { r.push("यह कम आय वाले परिवारों के लिए है"); return out("no"); }
      r.push("पक्का घर न होने पर सर्वे/सूची के आधार पर मिल सकता है");
      return out("possible");
    case "mgnrega":
      if (p.age === "lt18") { r.push("18 वर्ष से कम उम्र"); return out("no"); }
      if (p.area === "urban") { r.push("यह ग्रामीण क्षेत्र के लिए है"); return out("no"); }
      if (p.area === "" && p.farmer === "" && p.occupation === "") { r.push("आप गाँव में रहते हैं या शहर में?"); return out("info"); }
      r.push("ग्रामीण वयस्क — जॉब कार्ड बनवा सकते हैं");
      return out(p.area === "rural" || p.occupation === "labour" || p.farmer === "yes" ? "likely" : "possible");
    case "mp-ladli-behna":
      if (p.gender === "male") { r.push("यह महिलाओं के लिए है"); return out("no"); }
      if (p.state && !isMP(p)) { r.push("यह केवल मध्य प्रदेश के लिए है"); return out("no"); }
      if (p.gender === "" || !p.state) { r.push("राज्य और लिंग की जानकारी चाहिए (वैकल्पिक)"); return out("info"); }
      if (p.age === "lt18" || p.age === "60-70" || p.age === "70+") { r.push("उम्र सीमा लगभग 21–60 वर्ष"); return out("no"); }
      if (p.income === "") { r.push("परिवार की आय बताएँ"); return out("info"); }
      if (!lowIncome(p)) { r.push("परिवार की आय ₹2.5 लाख से कम होनी चाहिए"); return out("no"); }
      r.push("MP की महिला, उम्र और आय शर्तों के अंदर");
      return out("likely");
    case "nsap-oldage":
      if (p.age === "") { r.push("आपकी उम्र बताएँ"); return out("info"); }
      if (p.age !== "60-70" && p.age !== "70+") { r.push("60 वर्ष या अधिक उम्र ज़रूरी"); return out("no"); }
      if (p.income === "") { r.push("परिवार की आय बताएँ"); return out("info"); }
      if (lowIncome(p)) { r.push("60+ और कम आय — BPL सूची में नाम ज़रूरी"); return out("possible"); }
      r.push("यह BPL परिवारों के लिए है");
      return out("no");
    default:
      r.push("जानकारी उपलब्ध नहीं");
      return out("info");
  }
}

const ORDER: Record<Status, number> = { likely: 0, possible: 1, info: 2, no: 3 };
export function matchSchemes(p: Profile): Match[] {
  return SCHEMES.map((s) => evaluate(s, p)).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
}

/** Next missing piece of info for the guided conversation (one question at a time). */
export function nextQuestion(p: Profile): { field: keyof Profile; q: string } | null {
  if (!p.state) return { field: "state", q: "आप किस राज्य में रहते हैं?" };
  if (!p.occupation && !p.farmer) return { field: "occupation", q: "आप क्या काम करते हैं? जैसे खेती, मज़दूरी, पढ़ाई या घर का काम?" };
  if (p.farmer === "yes" && !p.land) return { field: "land", q: "आपके पास कितनी खेती की ज़मीन है?" };
  if (!p.income) return { field: "income", q: "आपके परिवार की सालाना आमदनी लगभग कितनी है?" };
  if (!p.age) return { field: "age", q: "आपकी उम्र लगभग कितनी है?" };
  return null;
}

/** Offline Hinglish/Hindi extractor used in demo mode and as an AI fallback. */
export function extractFromText(text: string): Partial<Profile> {
  const t = text.toLowerCase();
  const u: Partial<Profile> = {};
  if (/madhya pradesh|मध्य प्रदेश|मध्यप्रदेश|\bmp\b/.test(t)) u.state = "मध्य प्रदेश";
  else if (/uttar pradesh|उत्तर प्रदेश|\bup\b/.test(t)) u.state = "उत्तर प्रदेश";
  else if (/bihar|बिहार/.test(t)) u.state = "बिहार";
  else if (/rajasthan|राजस्थान/.test(t)) u.state = "राजस्थान";
  else if (/maharashtra|महाराष्ट्र/.test(t)) u.state = "महाराष्ट्र";
  if (/kisan|किसान|kheti|खेती|farmer/.test(t)) { u.farmer = "yes"; u.occupation = "farmer"; u.area = "rural"; }
  if (/mazdoor|mazdur|मज़दूर|मजदूर|labour|dihadi|दिहाड़ी/.test(t)) u.occupation = "labour";
  if (/student|छात्र|padhai|पढ़ाई|college|school/.test(t)) { u.student = "yes"; }
  if (/gaon|गाँव|गांव|village/.test(t)) u.area = "rural";
  if (/shahar|शहर|city/.test(t)) u.area = "urban";
  if (/mahila|महिला|aurat|बहन|woman/.test(t)) u.gender = "female";
  const acre = t.match(/(\d+(?:\.\d+)?)\s*(acre|एकड़|ekad|bigha|बीघा)/);
  if (acre) {
    const n = Number(acre[1]) * (/bigha|बीघा/.test(acre[2] ?? "") ? 0.6 : 1);
    u.land = n < 2 ? "lt2" : n <= 5 ? "2-5" : "gt5";
    if (n === 2) u.land = "lt2";
  } else if (/zameen nahi|ज़मीन नहीं|जमीन नहीं|no land/.test(t)) u.land = "none";
  const money = t.match(/(\d+(?:\.\d+)?)\s*(lakh|लाख|hazar|हज़ार|हजार|thousand|k\b)/);
  if (money) {
    const n = Number(money[1]);
    const lakh = /lakh|लाख/.test(money[2] ?? "") ? n : n / 100;
    const yearly = /mahina|महीना|month|maah|महीने/.test(t) ? lakh * 12 : lakh;
    u.income = yearly < 1 ? "lt1" : yearly <= 2.5 ? "1-2.5" : yearly <= 5 ? "2.5-5" : "gt5";
  }
  const age = t.match(/(\d{2})\s*(saal|साल|varsh|वर्ष|years?|ki umar|उम्र)/);
  if (age) {
    const a = Number(age[1]);
    u.age = a < 18 ? "lt18" : a <= 40 ? "18-40" : a <= 60 ? "40-60" : a < 70 ? "60-70" : "70+";
  }
  return u;
}
