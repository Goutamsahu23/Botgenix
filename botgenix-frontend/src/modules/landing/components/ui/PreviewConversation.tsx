"use client";

import { useEffect, useRef, useState } from "react";

const question = "Can I change plans later?";
const answer = "Yes. You can switch plans anytime. Your new limits apply immediately.";
const typingStart = 420;
const keyDelay = 44;
const sendAt = typingStart + question.length * keyDelay + 260;
const answerAt = sendAt + 650;
const replyDelay = 24;
const doneAt = answerAt + answer.length * replyDelay;
const loopDuration = doneAt + 2800;

export function PreviewConversation() {
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const playhead = useRef(0);

  useEffect(() => {
    if (paused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now() - playhead.current;
    let frame: number;
    let previousTick = -1;

    function tick(now: number) {
      const reduce = motion.matches;
      playhead.current = reduce ? doneAt : (now - startedAt) % loopDuration;
      const time = Math.min(playhead.current, doneAt);
      const rounded = time === doneAt ? doneAt : Math.floor(time / 32) * 32;
      if (rounded !== previousTick) {
        previousTick = rounded;
        setElapsed(rounded);
      }
      if (!reduce) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  const sent = elapsed >= sendAt;
  const replying = elapsed >= answerAt;
  const finished = elapsed >= doneAt;
  const draft = question.slice(0, Math.max(0, Math.floor((elapsed - typingStart) / keyDelay)));
  const response = answer.slice(0, Math.max(1, Math.floor((elapsed - answerAt) / replyDelay)));

  return (
    <div className="preview-chat">
      <div className="chat-head">
        <div className="chat-avatar" aria-hidden="true">B</div>
        <div className="preview-chat-identity">
          <strong>Acme Assistant</strong>
          <small><i /> Online</small>
        </div>
        <button
          type="button"
          className="preview-replay"
          onClick={() => setPaused((previous) => !previous)}
          aria-label={paused ? "Resume sample conversation" : "Pause sample conversation"}
          title={paused ? "Resume conversation" : "Pause conversation"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {paused ? <path d="m9 5 11 7-11 7z" /> : <path d="M9 5v14m6-14v14" />}
          </svg>
        </button>
      </div>
      <p className="sr-only">Sample question: {question} Sample answer: {answer} Source: product-guide.pdf.</p>
      <div className={`chat-body${paused ? " preview-paused" : ""}`} aria-hidden="true">
        <div className="chat-bubble bot">Hi! What can I help you find?</div>
        {sent ? <div className="chat-bubble user preview-message-enter">{question}</div> : null}
        {sent && !replying ? (
          <div className="chat-bubble bot preview-reply-dots"><i /><i /><i /></div>
        ) : null}
        {replying ? (
          <div className="chat-bubble bot preview-message-enter">
            {response}{!finished ? <i className="preview-caret" /> : null}
            {finished ? <small>From product-guide.pdf</small> : null}
          </div>
        ) : null}
      </div>
      <div className={`chat-input${paused ? " preview-paused" : ""}`} aria-hidden="true">
        <span>{!sent && draft ? <span className="preview-draft">{draft}<i className="preview-caret" /></span> : "Ask a question…"}</span>
        <b className={draft && !sent ? "preview-send-ready" : undefined}>↑</b>
      </div>
    </div>
  );
}
