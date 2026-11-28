import { generateResponse } from "@lovable.dev/ai-gateway";

const LANGS: Record<string, string> = {
  hi: "simple Hindi (Devanagari)", en: "simple English", hinglish: "simple Hinglish (Hindi in Latin script)",
  mr: "simple Marathi", bn: "simple Bengali", ta: "simple Tamil", te: "simple Telugu",
};

const FIELDS = {
  state: ["string", "null"], district: ["string", "null"],
  age: { enum: ["lt18", "18-40", "40-60", "60-70", "70+", null] },
  gender: { enum: ["female", "male", "other", null] },
  occupation: { enum: ["farmer", "labour", "student", "homemaker", "self", "salaried", "other", null] },
  income: { enum: ["lt1", "1-2.5", "2.5-5", "gt5", null] },
  farmer: { enum: ["yes", "no", null] },
  land: { enum: ["none", "lt2", "2-5", "gt5", null] },
  student: { enum: ["yes", "no", null] },
  category: { enum: ["general", "obc", "sc", "st", "minority", "na", null] },
  area: { enum: ["rural", "urban", null] },
} as const;

function textOf(res: unknown): string {
  const r = res as { output_text?: string; output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> };
  if (r.output_text) return r.output_text;
  return (r.output ?? []).flatMap((o) => o.content ?? []).filter((c) => c.type === "output_text").map((c) => c.text ?? "").join("");
}

export async function chatReply(input: { lang: string; profile: Record<string, string>; messages: { role: "user" | "assistant"; text: string }[] }) {
  const properties: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(FIELDS)) properties[k] = Array.isArray(v) ? { type: v } : v;
  const instructions = `You are YojanaVaani, a friendly Indian government-scheme helper for people with low digital literacy.
Reply in ${LANGS[input.lang] ?? LANGS["hi"]}. Understand Hindi, Hinglish and the user's language.
Rules: keep replies to 1-3 short sentences, no bureaucratic words. Ask exactly ONE question at a time.
Collect: state, occupation/farmer status, landholding (if farmer), annual family income, age. Category and gender are optional — only ask politely if relevant and say it's voluntary.
NEVER ask for Aadhaar number, bank account, OTP, passwords or ID numbers. If the user shares them, tell them not to.
Never guarantee eligibility or invent rules; say final eligibility is confirmed on official guidelines.
When you have state, occupation, income (and land for farmers), set ready=true and say you are showing matching schemes.
Extract profile fields from the whole conversation into "updates" (null when unknown). Income ranges are yearly in lakh rupees (lt1 <1L, 1-2.5, 2.5-5, gt5). Land in acres (lt2 means up to 2 acres).
Current known profile: ${JSON.stringify(input.profile)}`;
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: input.messages.slice(-12).map((m) => ({ role: m.role, content: m.text })),
    text: {
      format: {
        type: "json_schema", name: "reply", strict: true,
        schema: {
          type: "object", additionalProperties: false, required: ["reply", "ready", "updates"],
          properties: {
            reply: { type: "string" }, ready: { type: "boolean" },
            updates: { type: "object", additionalProperties: false, required: Object.keys(FIELDS), properties },
          },
        },
      },
    },
  });
  const parsed = JSON.parse(textOf(res)) as { reply: string; ready: boolean; updates: Record<string, string | null> };
  const updates: Record<string, string> = {};
  for (const [k, v] of Object.entries(parsed.updates)) if (v) updates[k] = v;
  return { reply: parsed.reply, ready: parsed.ready, updates };
}

export async function ocrDocument(imageDataUrl: string) {
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    input: [{
      role: "user",
      content: [
        { type: "input_text", text: "This is a SAMPLE Indian document image for a demo. Identify the document type (in Hindi, e.g. 'भूमि रिकॉर्ड (खसरा)', 'राशन कार्ड', 'आय प्रमाण पत्र'), read the visible text, and extract key fields as label/value pairs (labels in Hindi). Mask any Aadhaar/bank/ID numbers except the last 4 digits. List important fields that seem missing or unreadable, in Hindi." },
        { type: "input_image", image_url: imageDataUrl, detail: "auto" },
      ],
    }],
    text: {
      format: {
        type: "json_schema", name: "ocr", strict: true,
        schema: {
          type: "object", additionalProperties: false, required: ["docType", "rawText", "fields", "missing"],
          properties: {
            docType: { type: "string" }, rawText: { type: "string" },
            fields: { type: "array", items: { type: "object", additionalProperties: false, required: ["label", "value"], properties: { label: { type: "string" }, value: { type: "string" } } } },
            missing: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  });
  return JSON.parse(textOf(res)) as { docType: string; rawText: string; fields: { label: string; value: string }[]; missing: string[] };
}
