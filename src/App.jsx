import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "https://message-app-backend-g64d.onrender.com/messages";

function App() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setError("");
        const res = await axios.get(API_URL);
        setMessages(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
        setError("Failed to load messages. The server may be waking up—please refresh in a moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const sendMessage = async () => {
    if (submitting) return;
    if (!name.trim() || !message.trim()) {
      alert("Enter your name and message!");
      return;
    }

    try {
      setSubmitting(true);
      const res = await axios.post(API_URL, {
        name: name.trim(),
        message: message.trim()
      });
      setMessages((prev) => [...prev, res.data.data]);
      setMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
      alert("Failed to save message. Make sure the backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (msg) => {
    setEditingId(msg._id);
    setEditText(msg.message);
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) {
      alert("Message cannot be empty!");
      return;
    }

    try {
      const res = await axios.put(`${API_URL}/${id}`, {
        message: editText.trim()
      });
      setMessages((prev) =>
        prev.map((msg) => (msg._id === id ? res.data.data : msg))
      );
      setEditingId(null);
      setEditText("");
    } catch (err) {
      console.error("Failed to update message:", err);
      alert("Failed to update message.");
    }
  };

  const deleteMessage = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessages((prev) => prev.filter((msg) => msg._id !== id));
    } catch (err) {
      console.error("Failed to delete message:", err);
      alert("Failed to delete message.");
    }
  };

  return (
    <div className="container">
      <h1>Message App</h1>
      <p>Send your message</p>

      <input
        type="text"
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <textarea
        placeholder="Write your message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button onClick={sendMessage} disabled={submitting}>
        {submitting ? "Sending..." : "Send Message"}
      </button>

      <h2>Messages</h2>

      {loading && <p>Loading messages...</p>}
      {error && <p style={{ color: "#e74c3c" }}>{error}</p>}
      {!loading && !error && messages.length === 0 && <p>No messages yet.</p>}

      {messages.map((msg) => (
        <div className="message" key={msg._id}>
          <h3>{msg.name}</h3>
          {editingId === msg._id ? (
            <>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
              <button
                style={{ marginRight: "8px", background: "#635bff" }}
                onClick={() => saveEdit(msg._id)}
              >
                Save
              </button>
              <button
                style={{ background: "#7f8c8d" }}
                onClick={() => setEditingId(null)}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <p>{msg.message}</p>
              <button
                style={{ marginRight: "8px", background: "#635bff" }}
                onClick={() => startEdit(msg)}
              >
                Edit
              </button>
              <button onClick={() => deleteMessage(msg._id)}>Delete</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default App;
