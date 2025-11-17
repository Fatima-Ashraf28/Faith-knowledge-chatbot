import { useEffect, useState } from "react";
import { Send, Plus, Trash2, MoreVertical } from "lucide-react";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Chat() {
  const [user, setUser] = useState(null);
  const [chats, setChats] = useState([]); // all chats
  const [currentChatId, setCurrentChatId] = useState(null); // selected chat
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const BACKEND_URL = "http://127.0.0.1:5000/ask";

  // 🔹 Track login state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        loadChats(currentUser.uid);
      } else {
        navigate("/login");
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  // 🔹 Load all chats
  const loadChats = (uid) => {
    const q = query(collection(db, "users", uid, "chats"), orderBy("timestamp", "desc"));
    onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setChats(chatList);
    });
  };

  // 🔹 Load messages for selected chat
  const loadMessages = (chatId) => {
    const q = query(
      collection(db, "users", user.uid, "chats", chatId, "messages"),
      orderBy("timestamp", "asc")
    );
    onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => doc.data());
      setMessages(msgs);
    });
  };

  // 🔹 Create new chat
  const handleNewChat = async () => {
    const chatRef = await addDoc(collection(db, "users", user.uid, "chats"), {
      title: `New Chat ${new Date().toLocaleString()}`,
      timestamp: serverTimestamp(),
    });
    setCurrentChatId(chatRef.id);
    setMessages([]);
  };

  // 🔹 Delete chat
  const handleDeleteChat = async (chatId) => {
    if (!user) return;
    await deleteDoc(doc(db, "users", user.uid, "chats", chatId));
    if (chatId === currentChatId) {
      setCurrentChatId(null);
      setMessages([]);
    }
  };

  // 🔹 Send query to backend
  const sendMessageToBackend = async (queryText) => {
    try {
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText }),
      });

      if (!response.ok) throw new Error("Backend error");
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Backend error:", error);
      return { answer: "Network error. Backend not reachable.", references: [] };
    }
  };

  // 🔹 Handle send
  const handleSend = async () => {
    if (!input.trim() || !currentChatId || !user) return;
    setLoading(true);
    const userMsg = {
      sender: "user",
      text: input,
      timestamp: serverTimestamp(),
    };
    setInput("");

    await addDoc(
      collection(db, "users", user.uid, "chats", currentChatId, "messages"),
      userMsg
    );

    const res = await sendMessageToBackend(input);

    const botMsg = {
      sender: "bot",
      text: res.answer || "No answer received from backend.",
      references: res.references || [],
      timestamp: serverTimestamp(),
    };

    await addDoc(
      collection(db, "users", user.uid, "chats", currentChatId, "messages"),
      botMsg
    );
    setLoading(false);
  };

  // 🔹 Enter key handler
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) handleSend();
  };

  // 🔹 Logout
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  // 🔹 When chat changes, load its messages
  useEffect(() => {
    if (user && currentChatId) {
      loadMessages(currentChatId);
    }
  }, [currentChatId, user]);

  return (
    <div className="h-screen flex bg-[#F6F8F7]">
      {/* Sidebar */}
      <aside className="w-72 bg-[#147B60] text-white flex flex-col p-4 shadow-lg">
        <h2 className="text-2xl font-semibold mb-6">Faith Chat</h2>

        <button
          className="bg-[#12ECB9] text-[#147B60] py-2 rounded-lg font-medium mb-4 hover:bg-[#10d6a7] transition flex items-center justify-center gap-2"
          onClick={handleNewChat}
        >
          <Plus size={18} /> New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2">
          {chats.length === 0 ? (
            <p className="text-sm opacity-70">No chats yet</p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`flex justify-between items-center p-2 rounded-lg cursor-pointer transition ${
                  chat.id === currentChatId ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <span onClick={() => setCurrentChatId(chat.id)}>
                  {chat.title.slice(0, 25)}
                </span>
                <button
                  onClick={() => handleDeleteChat(chat.id)}
                  className="text-white/80 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <button
          onClick={handleLogout}
          className="mt-4 bg-white text-[#147B60] py-2 rounded-lg font-medium hover:bg-gray-200 transition"
        >
          Logout
        </button>

        <div className="mt-4 border-t border-white/20 pt-3 text-sm opacity-80">
          © 2025 Faith Chat
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col">
        <header className="border-b bg-white p-4 flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-semibold text-[#147B60]">
            {user
              ? `Assalamu Alaikum, ${user.displayName || user.email.split("@")[0]} `
              : "Faith Chat"}
          </h1>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F9FAF9]">
          {!currentChatId ? (
            <div className="flex flex-col justify-center items-center h-full text-gray-500">
              <h2 className="text-2xl font-semibold mb-2">
                How can I help you today in the light of Islam? 
              </h2>
              <p className="text-sm">Start by clicking “New Chat” or selecting a chat on the left.</p>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-3 rounded-2xl max-w-lg ${
                      msg.sender === "user"
                        ? "bg-[#12ECB9] text-[#147B60]"
                        : "bg-white border border-gray-200"
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.sender === "bot" && msg.references?.length > 0 && (
                      <div className="mt-2 text-xs italic text-gray-500">
                        References: {msg.references.join(", ")}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-center text-gray-500 text-sm">
                  Thinking...
                </div>
              )}
            </>
          )}
        </div>

        {/* Input */}
        {currentChatId && (
          <div className="border-t bg-white p-4 flex items-center gap-3 shadow-inner">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your question in light of Islam..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#12ECB9]"
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="bg-[#147B60] text-white p-3 rounded-full hover:bg-[#0f5e49] transition"
            >
              <Send size={18} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
