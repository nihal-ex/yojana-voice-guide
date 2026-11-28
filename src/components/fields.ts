import type { Profile } from "@/lib/schemes";

export const STATES = ["मध्य प्रदेश", "उत्तर प्रदेश", "बिहार", "राजस्थान", "महाराष्ट्र", "छत्तीसगढ़", "गुजरात", "झारखंड", "ओडिशा", "पश्चिम बंगाल", "कर्नाटक", "तमिलनाडु", "तेलंगाना", "आंध्र प्रदेश", "पंजाब", "हरियाणा", "अन्य"];

type Opt = { v: string; l: string };
export const OPTIONS: Partial<Record<keyof Profile, Opt[]>> = {
  age: [{ v: "lt18", l: "18 से कम" }, { v: "18-40", l: "18–40" }, { v: "40-60", l: "40–60" }, { v: "60-70", l: "60–70" }, { v: "70+", l: "70 से ज़्यादा" }],
  gender: [{ v: "female", l: "महिला" }, { v: "male", l: "पुरुष" }, { v: "other", l: "अन्य" }],
  occupation: [{ v: "farmer", l: "खेती" }, { v: "labour", l: "दिहाड़ी मज़दूरी" }, { v: "student", l: "पढ़ाई" }, { v: "homemaker", l: "घर का काम" }, { v: "self", l: "अपना काम/दुकान" }, { v: "salaried", l: "नौकरी" }, { v: "other", l: "अन्य" }],
  income: [{ v: "lt1", l: "₹1 लाख से कम" }, { v: "1-2.5", l: "₹1–2.5 लाख" }, { v: "2.5-5", l: "₹2.5–5 लाख" }, { v: "gt5", l: "₹5 लाख से ज़्यादा" }],
  farmer: [{ v: "yes", l: "हाँ" }, { v: "no", l: "नहीं" }],
  land: [{ v: "none", l: "ज़मीन नहीं" }, { v: "lt2", l: "2 एकड़ तक" }, { v: "2-5", l: "2–5 एकड़" }, { v: "gt5", l: "5 एकड़ से ज़्यादा" }],
  student: [{ v: "yes", l: "हाँ" }, { v: "no", l: "नहीं" }],
  category: [{ v: "general", l: "सामान्य" }, { v: "obc", l: "OBC" }, { v: "sc", l: "SC" }, { v: "st", l: "ST" }, { v: "minority", l: "अल्पसंख्यक" }, { v: "na", l: "नहीं बताना" }],
  area: [{ v: "rural", l: "गाँव" }, { v: "urban", l: "शहर" }],
};

export const LABELS: Record<keyof Profile, string> = {
  name: "नाम (वैकल्पिक)", state: "राज्य", district: "ज़िला", age: "उम्र", gender: "लिंग (वैकल्पिक)",
  occupation: "काम", income: "परिवार की सालाना आय", farmer: "क्या आप किसान हैं?", land: "खेती की ज़मीन",
  student: "क्या परिवार में कोई छात्र है?", category: "वर्ग (वैकल्पिक)", area: "आप कहाँ रहते हैं?",
};

export const label = (k: keyof Profile, v: string) => OPTIONS[k]?.find((o) => o.v === v)?.l ?? v;
