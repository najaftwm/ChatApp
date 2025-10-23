import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function ChatsPage({ user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    socket.emit("join", user);

    socket.on("message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => socket.disconnect();
  }, [user]);

  const sendMessage = () => {
    if (input.trim()) {
      const msg = { user, text: input };
      socket.emit("message", msg);
      setInput("");
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <div className="border rounded p-3 h-80 overflow-y-auto mb-3 bg-gray-50">
        {messages.map((m, i) => (
          <div key={i} className="mb-2">
            <strong>{m.user}: </strong>{m.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="border flex-grow p-2 rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button
          className="bg-blue-500 text-white px-4 rounded"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
}
