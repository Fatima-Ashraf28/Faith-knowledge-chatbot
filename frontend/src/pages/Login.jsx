import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // 🔹 Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Login successful!");
      navigate("/chat"); // redirect after login
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#E6F4F1] via-[#C8E1DA] to-[#A9D1C3]">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-[#147B60]">Faith Knowledge</h2>
          <p className="text-gray-500 mt-2">Welcome back</p>
        </div>

        {/* 🔹 Login form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-gray-600 text-left mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#12ECB9] focus:ring-1 focus:ring-[#12ECB9] outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-600 text-left mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#12ECB9] focus:ring-1 focus:ring-[#12ECB9] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#147B60] hover:bg-[#12ECB9] text-white font-semibold py-3 rounded-lg transition"
          >
            Login
          </button>
        </form>

        <p className="text-gray-500 mt-6 text-center">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-[#147B60] font-medium hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
