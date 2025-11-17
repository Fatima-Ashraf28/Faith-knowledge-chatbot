

import React from "react";
import { useNavigate } from "react-router-dom";

export default function LeftPanel({ isOpen, onClose }){
  const navigate = useNavigate();

  // demo list — frontend-only
  const chats = [
    { id: 1, title: "Quran: Prayer Guidance" },
    { id: 2, title: "Hadith: Daily Dua" },
    { id: 3, title: "Fasting rules" },
  ];

  return (
    <aside className={`bg-white border-r border-gray-100 w-72 h-screen flex flex-col`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-darkgreen font-semibold">Chats</h3>
          <button
            className="text-sm px-2 py-1 rounded-md bg-teal text-darkgreen font-medium hover:opacity-90"
            onClick={() => { navigate("/chat"); }}
          >
            + New
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-1">Recent conversations</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {chats.map(c => (
          <div key={c.id} className="group">
            <button
              onClick={() => navigate("/chat")}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-teal hover:text-darkgreen transition flex items-center justify-between"
            >
              <span className="font-medium">{c.title}</span>
              <span className="text-xs text-gray-400">· 2d</span>
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t">
        <button className="w-full text-left text-sm text-gray-600 hover:text-darkgreen">Settings</button>
        <button className="w-full text-left text-sm text-gray-600 hover:text-darkgreen mt-2">Logout</button>
      </div>
    </aside>
  );
}


