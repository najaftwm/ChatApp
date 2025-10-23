import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function App() {
  const [username, setUsername] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const handleMessage = (data) => {
      if (data.user === username || data.sender === "Company") {
        setMessages((prev) => [...prev, data]);
      }
    };

    socket.on("message", handleMessage);
    return () => {
      socket.off("message", handleMessage);
    };
  }, [username]);

  const handleLogin = () => {
    if (!username.trim()) return;
    socket.emit("join", username.trim());
    setLoggedIn(true);
  };

  const sendMessage = () => {
  if (!input.trim()) return;
  const msg = { user: username, text: input };
  socket.emit("message", msg);
  // Remove this line - message will be added when server broadcasts it back
  // setMessages((prev) => [...prev, msg]);
  setInput("");
};

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-blue-100">
        <div className="bg-white p-8 rounded-xl shadow-lg w-80">
          <h2 className="text-2xl font-bold mb-4 text-center">Enter Name</h2>
          <input
            className="border p-2 w-full rounded mb-4"
            placeholder="Your Name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded w-full"
            onClick={handleLogin}
          >
            Start Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-4 rounded-xl shadow-lg w-full max-w-md flex flex-col">
        <h2 className="text-xl font-bold mb-2 text-center">Chat with Company</h2>
        <div className="border rounded p-2 h-64 overflow-y-auto mb-2 bg-gray-50">
          {messages.map((m, i) => (
            <div key={i} className="mb-1">
              <strong>{m.sender || m.user}: </strong>
              {m.text}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className="border flex-grow p-2 rounded"
            placeholder="Type message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            className="bg-blue-500 text-white px-4 rounded"
            onClick={sendMessage}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
