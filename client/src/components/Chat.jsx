
import { useState, useEffect } from 'react';

function Chat({ documentId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!documentId) return;

    fetch(`/api/history?documentId=${documentId}`, {
      credentials: 'include'
    })
      .then((r) => r.json())
      .then((data) =>
        setMessages(
          data.history.map((m) => ({
            role: m.role === 'user' ? 'user' : 'bot',
            text: m.text
          }))
        )
      );
  }, [documentId]);

  async function send(e) {
    e.preventDefault();

    const text = input.trim();
    if (!text) return;

    if (!documentId) {
      setError('Upload a document first.');
      return;
    }

    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ message: text, documentId }),
      });

      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setMessages((m) => [
          ...m,
          { role: 'bot', text: data.reply }
        ]);
      }
    } catch {
      setError('Network problem. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="docchat-chat" aria-label="DocChat">

      <div className="chat-heading">
        <div className="chat-heading-icon">✦</div>
        <div>
          <h3>Document Chat</h3>
          <span>Ask questions about your uploaded document</span>
        </div>
      </div>

      <div className="chat-log">
        {messages.length === 0 && (
          <div className="chat-empty">
            <span>✦</span>
            <h3>How can I help you?</h3>
            <p>Ask me anything about your document.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-message-row ${m.role === 'user' ? 'user-row' : 'bot-row'}`}
          >
            {m.role === 'bot' && (
              <div className="chat-avatar">✦</div>
            )}

            <div className={`chat-message ${m.role === 'user' ? 'user-message' : 'ai-message'}`}>
              {m.role === 'bot' && (
                <strong className="message-name">DocChat AI</strong>
              )}

              <p>{m.text}</p>

              {m.role === 'user' && (
                <span className="message-name user-name">You</span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message-row bot-row">
            <div className="chat-avatar">✦</div>
            <div className="chat-message ai-message typing-message">
              <strong className="message-name">DocChat AI</strong>
              <p>Studying your material…</p>
            </div>
          </div>
        )}

        {error && (
          <p className="chat-error" role="alert">{error}</p>
        )}
      </div>

      <form className="chat-composer" onSubmit={send}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this document..."
          aria-label="Your question"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Thinking...' : 'Ask'}
        </button>
      </form>

      <p className="disclaimer">
        Answers are AI-generated from the file you uploaded and may be inaccurate —
        always check against the original. This is a student course project; your
        uploaded text is sent to Google's Gemini API, so don't upload sensitive or
        copyrighted material you don't have the right to use.
      </p>

    </section>
  );
}

export default Chat;
