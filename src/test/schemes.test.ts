import { describe, expect, it } from "vitest";
import { DEMO_PROFILE, EMPTY_PROFILE, SCHEMES, evaluate, extractFromText } from "@/lib/schemes";

const s = (id: string) => SCHEMES.find((x) => x.id === id)!;

describe("scheme matching", () => {
  it("MP farmer with 2 acres is likely eligible for PM-KISAN and MP Kisan Kalyan", () => {
    expect(evaluate(s("pm-kisan"), DEMO_PROFILE).status).toBe("likely");
    expect(evaluate(s("mp-kisan-kalyan"), DEMO_PROFILE).status).toBe("likely");
  });
  it("non-farmer does not match PM-KISAN", () => {
    expect(evaluate(s("pm-kisan"), { ...DEMO_PROFILE, farmer: "no" }).status).toBe("no");
  });
  it("missing info asks for more", () => {
    expect(evaluate(s("pm-kisan"), EMPTY_PROFILE).status).toBe("info");
  });
  it("PM-JAY is never 'likely' on income alone", () => {
    expect(evaluate(s("pm-jay"), { ...EMPTY_PROFILE, income: "lt1" }).status).toBe("possible");
  });
  it("extracts the demo sentence", () => {
    const u = extractFromText("Main Madhya Pradesh mein rehta hoon aur ek kisan hoon. Mere paas 2 acre zameen hai.");
    expect(u).toMatchObject({ state: "मध्य प्रदेश", farmer: "yes", land: "lt2" });
    expect(extractFromText("saal ki 1.5 lakh").income).toBe("1-2.5");
  });
});
