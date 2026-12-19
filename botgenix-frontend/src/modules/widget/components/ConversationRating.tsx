import { useState } from "react";
import { BrandLoader } from "@/components/BrandLoader";
import { StarIcon } from "@/lib/icons";
import { rateConversation } from "@/lib/api/chat";

export function ConversationRating({ conversationId, token, onDismiss, onRated }: {
  conversationId: string;
  token: string;
  onDismiss: () => void;
  onRated: () => void;
}) {
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!score || saving) return;
    setSaving(true);
    setError("");
    try {
      await rateConversation(conversationId, score, token);
      onRated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your rating. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="widget-rating" onSubmit={(event) => void submit(event)}>
      <fieldset disabled={saving}>
        <legend>How was your chat experience?</legend>
        <div className="widget-rating-stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} title={`${value} out of 5 stars`} data-selected={value <= score}>
              <input
                type="radio"
                name="chat-rating"
                value={value}
                checked={score === value}
                onChange={() => setScore(value)}
                aria-label={`${value} out of 5 stars`}
              />
              <StarIcon className="size-6" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
      {error ? <p role="alert">{error}</p> : null}
      <div className="widget-rating-actions">
        <button type="button" className="widget-chat-text-button" disabled={saving} onClick={onDismiss}>Skip</button>
        <button type="submit" className="widget-chat-retry" disabled={!score || saving}>
          {saving ? <BrandLoader label="Saving…" size="small" inline /> : "Submit rating"}
        </button>
      </div>
    </form>
  );
}
