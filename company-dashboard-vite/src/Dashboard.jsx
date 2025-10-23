import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function Dashboard() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    socket.on("userList", (list) => setUsers(list));
    socket.on("message", (data) => {
      setMessages((prev) => [...prev, data]);
    });
  }, []);

  const sendMessage = () => {
    if (input.trim()) {
      socket.emit("message", { user: "Company", text: input });
      setInput("");
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-3">Company Dashboard</h1>

      <div className="border rounded p-3 h-80 overflow-y-auto bg-gray-50 mb-4">
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.user}: </strong>{m.text}
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        <input
          className="border flex-grow p-2 rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type company reply..."
        />
        <button
          className="bg-green-500 text-white px-4 rounded"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>

      <div className="border rounded p-3 bg-gray-50">
        <h2 className="font-semibold mb-2">Active Users</h2>
        <ul>
          {users.map((u, i) => (
            <li key={i}>👤 {u}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
