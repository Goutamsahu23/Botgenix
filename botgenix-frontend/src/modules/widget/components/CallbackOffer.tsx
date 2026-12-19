import { useState } from "react";
import { BrandLoader } from "@/components/BrandLoader";
import { requestCallback } from "@/lib/api/chat";

export function CallbackOffer({ conversationId, messageId, token }: {
  conversationId: string;
  messageId: string;
  token: string;
}) {
  const [step, setStep] = useState<"offer" | "contact" | "declined" | "sent">("offer");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") ?? "").trim();
    if (!/^\+?[\d ().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))) {
      setError("Enter a phone number with 7 to 15 digits, including the country code if needed.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await requestCallback({
        conversationId,
        messageId,
        phone,
        name: String(data.get("name") ?? "").trim() || undefined,
        email: String(data.get("email") ?? "").trim() || undefined,
      }, token);
      setStep("sent");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send the callback request. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="widget-callback">
      {step === "offer" ? (
        <>
          <p>Would you like to request a callback for further assistance?</p>
          <div className="widget-callback-actions">
            <button type="button" onClick={() => setStep("contact")}>Yes</button>
            <button type="button" onClick={() => setStep("declined")}>No</button>
          </div>
        </>
      ) : null}
      {step === "contact" ? (
        <form className="widget-callback-form" onSubmit={(event) => void submit(event)}>
          <p>What number should the support team call?</p>
          <label>Phone number <input name="phone" type="tel" autoComplete="tel" maxLength={40} required disabled={saving} /></label>
          <label>Name (optional) <input name="name" autoComplete="name" maxLength={100} disabled={saving} /></label>
          <label>Email (optional) <input name="email" type="email" autoComplete="email" maxLength={254} disabled={saving} /></label>
          <small>Your contact details and a summary of this issue will be shared with the support team.</small>
          {error ? <p role="alert">{error}</p> : null}
          <div className="widget-callback-actions">
            <button type="submit" disabled={saving}>{saving ? <BrandLoader label="Sending…" inline size="small" /> : "Request callback"}</button>
            <button type="button" disabled={saving} onClick={() => { setError(""); setStep("offer"); }}>Back</button>
          </div>
        </form>
      ) : null}
      {step === "sent" ? <p role="status">Callback requested. The support team has your details.</p> : null}
      {step === "declined" ? <p role="status">No problem. You can ask another question here.</p> : null}
    </div>
  );
}
