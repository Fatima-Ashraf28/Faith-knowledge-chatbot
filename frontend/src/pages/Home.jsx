import React from "react";

export default function Home(){
  return (
    <div className="max-w-6xl mx-auto mt-10">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="text-4xl font-extrabold text-[#147B60] mb-4">Faith Knowledge Network</h2>
          <p className="text-gray-700 mb-6">
            An Islamic knowledge assistant powered by Quran & Hadith sources. Ask questions, get referenced answers, and connect with certified scholars.
          </p>
          <div className="flex gap-4">
            <a href="/chat" className="bg-[#12ECB9] text-[#147B60] px-6 py-3 rounded-full font-semibold shadow hover:bg-[#10c9a9]">Start Chat</a>
            <a href="/signup" className="border-2 border-[#147B60] text-[#147B60] px-6 py-3 rounded-full font-semibold hover:bg-[#12ECB9] hover:text-white">Join</a>
          </div>
        </div>

        <div className="flex justify-center">
          <img src="/src/assets/mosque.png" alt="illustration" className="max-w-sm" />
        </div>
      </div>

      <section className="mt-12 grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-semibold text-[#147B60] mb-2">Verified Sources</h3>
          <p className="text-gray-600">Answers are grounded in Quran and Hadith references.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-semibold text-[#147B60] mb-2">Community</h3>
          <p className="text-gray-600">Ask and discuss in a respectful environment.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-semibold text-[#147B60] mb-2">Scholar Q&A</h3>
          <p className="text-gray-600">Option to consult certified scholars (future feature).</p>
        </div>
      </section>
    </div>
  );
}
