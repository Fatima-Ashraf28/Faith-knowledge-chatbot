import React from "react";
import { Link } from "react-router-dom";

export default function Header({ onMenuToggle }){
  return (
    <header className="bg-darkgreen text-white">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          {/* mobile menu button */}
          <button
            onClick={onMenuToggle}
            className="md:hidden p-2 rounded-md hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {/* simple menu icon */}
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>

          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal rounded-full flex items-center justify-center shadow-md">
              {/* small mosque/book styled icon (SVG) */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 11.5c2-2 4-3 6-3s4 1 6 3 4 3 6 3" stroke="#147B60" strokeWidth="1.4" strokeLinecap="round"/>
                <rect x="4" y="12" width="16" height="6" rx="1.5" fill="#147B60" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold">Faith Knowledge</h1>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="hover:text-teal transition">Home</Link>
          <Link to="/chat" className="hover:text-teal transition">Chat</Link>
          <Link to="/login" className="hover:text-teal transition">Login</Link>
          <Link to="/signup" className="hover:text-teal transition">Signup</Link>
        </nav>
      </div>
    </header>
  );
}
