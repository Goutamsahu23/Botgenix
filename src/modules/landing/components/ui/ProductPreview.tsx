export function ProductPreview() {
  return (
    <div className="product-preview" aria-label="Botgenix product preview">
      <div className="preview-glow" />
      <div className="preview-shell">
        <div className="preview-toolbar">
          <div className="flex gap-1.5" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <p>Botgenix workspace</p>
          <div className="preview-status"><i /> Live</div>
        </div>

        <div className="preview-grid">
          <div className="preview-sidebar">
            <div className="preview-brand">B</div>
            <span className="active" />
            <span />
            <span />
            <span />
          </div>

          <div className="preview-upload">
            <p className="preview-kicker">KNOWLEDGE</p>
            <h3>Train your assistant</h3>
            <div className="upload-drop">
              <div className="upload-icon">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <strong>Drop your PDFs here</strong>
              <small>or browse files</small>
            </div>
            <div className="file-row">
              <div className="pdf-badge">PDF</div>
              <div>
                <strong>product-guide.pdf</strong>
                <small>24 pages · Ready</small>
              </div>
              <div className="file-check">✓</div>
            </div>
            <div className="file-row muted-row">
              <div className="pdf-badge">PDF</div>
              <div>
                <strong>support-policies.pdf</strong>
                <small>Indexing knowledge…</small>
              </div>
              <div className="loading-ring" />
            </div>
          </div>

          <div className="preview-chat">
            <div className="chat-head">
              <div className="chat-avatar">B</div>
              <div>
                <strong>Acme Assistant</strong>
                <small><i /> Online</small>
              </div>
            </div>
            <div className="chat-body">
              <div className="chat-bubble bot">Hi! What can I help you find?</div>
              <div className="chat-bubble user">Can I change plans later?</div>
              <div className="chat-bubble bot delayed">
                Absolutely. You can change your plan whenever your needs change.
                Your new limits apply immediately.
                <small>From product-guide.pdf</small>
              </div>
            </div>
            <div className="chat-input">
              <span>Ask a question…</span>
              <b>↑</b>
            </div>
          </div>
        </div>
      </div>
      <div className="preview-float float-one"><span>✓</span> Answer found in your docs</div>
      <div className="preview-float float-two"><i /> Ready to embed</div>
    </div>
  );
}
