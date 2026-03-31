import { useState, useEffect, useRef } from "react";

export default function Chat({ systemPrompt }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your student well-being assistant. I have full context of the survey data — ask me about trends, individual students, stress patterns, or anything else!",
    },
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");

    const newMessages = [...messages, { role: "user", text: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Format messages for backend (role + content)
      const apiMessages = newMessages.map((m) => ({
        role:    m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      }));

      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, system: systemPrompt }),
      });

      const data  = await res.json();
      const reply = data.reply || "Sorry, I couldn't get a response.";
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "⚠️ Could not reach the server. Make sure backend is running on port 5000." },
      ]);
    }

    setLoading(false);
  }

  return (
    <div className="chat-wrap fade-up">
      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role === "user" ? "user" : "ai"}`}>
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble ai" style={{ color: "var(--muted)" }}>
            <span className="spin">⟳</span> Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-footer">
        <textarea
          className="chat-input"
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about trends, student profiles, advice…"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
          }}
        />
        <button className="chat-send" onClick={send} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
