import { useState } from "react";
import { getMapCommand } from "../services/chatApi";
import "./ChatPanel.css";

function ChatPanel({ onCommand }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const message = input.trim();
    if (!message || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setInput("");
    setLoading(true);

    try {
      const command = await getMapCommand(message);
      onCommand(command);

      const reply =
        command.action === "flyTo" && command.target
          ? `Flying to ${command.target.city}`
          : command.message || 'Only "fly to jaipur" or "fly to delhi" is supported.';

      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Could not reach backend/Ollama. Please ensure both are running."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <aside className="chat-panel">
      <div className="chat-panel__header">
        <h2 className="chat-panel__title">Chat Control</h2>
      </div>

      <div className="chat-panel__messages">
        {messages.map((item, idx) => (
          <div
            key={`${item.role}-${idx}`}
            className={`chat-panel__message chat-panel__message--${item.role}`}
          >
            {item.text}
          </div>
        ))}
      </div>

      <div className="chat-panel__input-wrap">
        <input
          className="chat-panel__input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Type "fly to jaipur"'
        />
        <button className="chat-panel__button" type="button" onClick={sendMessage} disabled={loading}>
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </aside>
  );
}

export default ChatPanel;
