import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function App() {
  const [users, setUsers] = useState([]);
  const [activeUser, setActiveUser] = useState("");
  const [messages, setMessages] = useState({});
  const [reply, setReply] = useState("");

  useEffect(() => {
    socket.emit("join", "Company");

    const handleUserList = (list) => setUsers(list);
    const handleMessage = (data) => {
      const user = data.user;
      setMessages((prev) => ({
        ...prev,
        [user]: [...(prev[user] || []), data],
      }));
    };

    socket.on("userList", handleUserList);
    socket.on("message", handleMessage);

    return () => {
      socket.off("userList", handleUserList);
      socket.off("message", handleMessage);
    };
  }, []);

  const sendReply = () => {
  if (!activeUser || !reply.trim()) return;
  socket.emit("reply", { username: activeUser, text: reply });
  // Remove this block - message will be added when server broadcasts it back
  // setMessages((prev) => ({
  //   ...prev,
  //   [activeUser]: [...(prev[activeUser] || []), { sender: "Company", text: reply }],
  // }));
  setReply("");
};

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-blue-600 text-white flex flex-col">
        <h2 className="text-2xl font-bold text-center py-4 border-b border-blue-400">
          Users
        </h2>
        <div className="flex-1 overflow-y-auto">
          {users.map((u) => (
            <div
              key={u}
              onClick={() => setActiveUser(u)}
              className={`p-3 cursor-pointer hover:bg-blue-500 ${
                activeUser === u ? "bg-blue-500" : ""
              }`}
            >
              {u}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {activeUser ? (
          <>
            <div className="bg-white border-b border-gray-300 p-4 font-semibold">
              Chat with {activeUser}
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-2">
              {(messages[activeUser] || []).map((m, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-lg max-w-xs ${
                    m.sender === "Company"
                      ? "bg-blue-200 self-end ml-auto"
                      : "bg-gray-200 self-start mr-auto"
                  }`}
                >
                  <span className="font-medium text-sm">{m.sender || activeUser}: </span>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
            <div className="flex p-4 bg-white border-t border-gray-200">
              <input
                className="flex-1 border p-2 rounded"
                placeholder="Type reply..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendReply()}
              />
              <button
                className="ml-2 bg-green-500 text-white px-4 rounded"
                onClick={sendReply}
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center flex-1 text-gray-500">
            Select a user to chat
          </div>
        )}
      </div>
    </div>
  );
}
