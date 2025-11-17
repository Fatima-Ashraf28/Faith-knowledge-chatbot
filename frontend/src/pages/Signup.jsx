import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
//import { auth } from "../firebase";


const Signup = () => {
  // 🔹 State for form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // 🔹 Signup handler
  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      // Create user in Firebase Authentication
      const userCred = await createUserWithEmailAndPassword(auth, email, password);

      // Save user info in Firestore
      await setDoc(doc(db, "users", userCred.user.uid), {
        name: name,
        email: email,
        createdAt: new Date(),
      });

      alert("Signup successful! You can now log in.");
      navigate("/login");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#E6F4F1] via-[#C8E1DA] to-[#A9D1C3]">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-[#147B60]">Create Account</h2>
          <p className="text-gray-500 mt-2">Join the Faith Knowledge community</p>
        </div>

        {/* 🔹 Form with handlers */}
        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="block text-gray-600 text-left mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#12ECB9] focus:ring-1 focus:ring-[#12ECB9] outline-none"
            />
          </div>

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
            Sign Up
          </button>
        </form>

        <p className="text-gray-500 mt-6 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-[#147B60] font-medium hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
