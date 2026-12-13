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

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get(API_URL);
        setMessages(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };

    fetchMessages();
  }, []);

  const sendMessage = async () => {
    if (!name.trim() || !message.trim()) {
      alert("Enter your name and message!");
      return;
    }

    try {
      const res = await axios.post(API_URL, {
        name: name.trim(),
        message: message.trim()
      });
      setMessages((prev) => [...prev, res.data.data]);
      setMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
      alert("Failed to save message. Make sure the backend server is running.");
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

      <button onClick={sendMessage}>Send Message</button>

      <h2>Messages</h2>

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
