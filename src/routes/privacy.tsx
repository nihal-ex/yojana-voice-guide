import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resetApp } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "गोपनीयता सूचना — YojanaVaani" },
      { name: "description", content: "YojanaVaani आपकी जानकारी कैसे संभालता है।" },
      { property: "og:title", content: "गोपनीयता सूचना — YojanaVaani" },
      { property: "og:description", content: "YojanaVaani आपकी जानकारी कैसे संभालता है।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 text-3xl font-bold"><ShieldCheck className="size-8 text-primary" /> गोपनीयता सूचना</h1>
      <ul className="list-disc space-y-3 pl-5 text-lg">
        <li>YojanaVaani एक <b>प्रोटोटाइप</b> है। योजनाओं की जानकारी नमूना है और कोई आवेदन किसी सरकारी पोर्टल पर नहीं भेजा जाता।</li>
        <li>हम <b>आधार नंबर, बैंक खाता, OTP, पासवर्ड</b> या कोई पहचान नंबर नहीं माँगते। कृपया इन्हें कहीं न लिखें।</li>
        <li>आपकी प्रोफ़ाइल और सहेजी योजनाएँ सिर्फ़ <b>इसी फ़ोन/ब्राउज़र</b> में रहती हैं।</li>
        <li>बातचीत के जवाब के लिए आपका संदेश AI सेवा को भेजा जाता है। डेमो मोड में कुछ भी बाहर नहीं जाता।</li>
        <li>स्कैन किए दस्तावेज़ सिर्फ़ पढ़ने के लिए भेजे जाते हैं और <b>कहीं सेव नहीं होते</b>। सिर्फ़ नमूना दस्तावेज़ इस्तेमाल करें।</li>
      </ul>
      <Button variant="destructive" size="lg" onClick={() => { resetApp(); toast.success("आपकी सारी जानकारी मिटा दी गई"); }}>
        मेरी सारी जानकारी मिटाएँ
      </Button>
    </div>
  );
}
