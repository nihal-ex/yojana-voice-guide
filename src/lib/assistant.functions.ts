import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { chatReply, ocrDocument } from "./ai.server";

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      lang: z.string().max(12),
      profile: z.record(z.string(), z.string()),
      messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) })).min(1).max(40),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, ...(await chatReply(data)) };
    } catch (e) {
      console.error("assistant error", e);
      return { ok: false as const, error: "AI सेवा अभी उपलब्ध नहीं है" };
    }
  });

export const scanDocument = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ image: z.string().startsWith("data:image/").max(6_000_000) }).parse(d))
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, result: await ocrDocument(data.image) };
    } catch (e) {
      console.error("ocr error", e);
      return { ok: false as const, error: "दस्तावेज़ पढ़ा नहीं जा सका" };
    }
  });
