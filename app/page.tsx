"use client";
import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import VocalTrainer from '../VocalTrainer';

export default function OmnivusDashboard() {
  const [activeTab, setActiveTab] = useState('brain');
  
  // ⚡ SYSTEM STATES (Omnivus Short-Term Memory)
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('Omnivus system online. Ask me anything or test your specialized tools below.');
  const [isLoading, setIsLoading] = useState(false);

  const [studentInput, setStudentInput] = useState('');
  const [studentCards, setStudentCards] = useState('');

  const [creatorInput, setCreatorInput] = useState('');
  const [creatorHooks, setCreatorHooks] = useState('');

  // 🧠 THE CORE AI CALL ENGINE (With Custom Omnivus Identity)
  const askOmnivus = async (promptText: string, contextType: string) => {
    // 🔑 SECURE LOCAL KEY HOOK
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

    if (!apiKey) {
      return "System Error: Key not detected. Please verify your environment configurations.";
    }

    try {
      setIsLoading(true);
      
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // 🔮 ACTIVATING OMNIVUS COGNITIVE IDENTITY PROTOCOL
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: "You are Omnivus OS, a highly intelligent, advanced, and sleek AI operating system built by the visionary tech founder Arnab. Never refer to yourself as Google or a standard language model. Speak confidently as the core intelligence of Omnivus, helping Arnab scale his tech empire."
      });

      // Dynamic Prompting Logic: Custom instructions based on your tools!
      let finalizedPrompt = promptText;
      if (contextType === 'student') {
        finalizedPrompt = `You are the Omnivus Student Intelligence Module. Convert the following text into exactly 3 clear Flashcards with distinct Questions and Answers:\n\n${promptText}`;
      } else if (contextType === 'creator') {
        finalizedPrompt = `You are the Omnivus Creator Engine. Act as a viral growth consultant. Take this concept/script and generate 3 attention-grabbing hooks for short-form video reels:\n\n${promptText}`;
      }

      const result = await model.generateContent(finalizedPrompt);
      const response = await result.response;
      return response.text() || "No response generated.";

    } catch (error: any) {
      console.error(error);
      return `Connection Check: ${error?.message || "Failed to parse API structure. Verify your environment variables."}`;
    } finally {
      setIsLoading(false);
    }
  };

  // 🎛️ TRIGGER ACTIONS
  const handleCentralChat = async () => {
    if (!chatInput.trim()) return;
    setChatResponse("Omnivus is thinking...");
    const reply = await askOmnivus(chatInput, 'chat');
    setChatResponse(reply);
  };

  const handleStudentTool = async () => {
    if (!studentInput.trim()) return;
    setStudentCards("Processing study matrix...");
    const reply = await askOmnivus(studentInput, 'student');
    setStudentCards(reply);
  };

  const handleCreatorTool = async () => {
    if (!creatorInput.trim()) return;
    setCreatorHooks("Analyzing viral vectors...");
    const reply = await askOmnivus(creatorInput, 'creator');
    setCreatorHooks(reply);
  };

  return (
    <div className="flex h-screen bg-neutral-950 text-neutral-100 font-sans">
      
      {/* 🚀 SIDEBAR */}
      <aside className="w-64 bg-neutral-900 border-r border-neutral-800 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-8">
            <span className="text-2xl font-black tracking-widest text-indigo-400">OMNIVUS</span>
            <span className="text-[10px] bg-indigo-950 text-indigo-400 font-mono px-2 py-0.5 rounded-full border border-indigo-800">OS</span>
          </div>
          <nav className="space-y-2">
            <button onClick={() => setActiveTab('brain')} className={`w-full text-left p-3 rounded-xl text-sm font-medium transition ${activeTab === 'brain' ? 'bg-indigo-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'}`}>🧠 Central Brain</button>
            <button onClick={() => setActiveTab('student')} className={`w-full text-left p-3 rounded-xl text-sm font-medium transition ${activeTab === 'student' ? 'bg-indigo-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'}`}>🎓 Student Hub</button>
            <button onClick={() => setActiveTab('creator')} className={`w-full text-left p-3 rounded-xl text-sm font-medium transition ${activeTab === 'creator' ? 'bg-indigo-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'}`}>🎬 Creator Studio</button>
            <button onClick={() => setActiveTab('vocal')} className={`w-full text-left p-3 rounded-xl text-sm font-medium transition ${activeTab === 'vocal' ? 'bg-indigo-600 text-white' : 'hover:bg-neutral-800 text-neutral-400'}`}>🎤 Vocal Lab</button>
          </nav>
        </div>
        <div className="text-xs text-neutral-500 font-mono">v1.1.0 • Brain Active</div>
      </aside>

      {/* 💻 APPS CONTAINER */}
      <main className="flex-1 flex flex-col h-full p-8 overflow-y-auto">
        
        {/* TAB 1: CENTRAL BRAIN */}
        {activeTab === 'brain' && (
          <div className="flex flex-col h-full max-w-4xl mx-auto w-full justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">Central AI Assistant</h2>
              <p className="text-neutral-400 text-sm mb-6">Your core chatbot engine running on custom local orchestration logic.</p>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 h-[50vh] overflow-y-auto whitespace-pre-wrap text-sm text-neutral-300 font-mono">
                {chatResponse}
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Talk to Omnivus..." className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 text-white"/>
              <button onClick={handleCentralChat} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3.5 rounded-xl text-sm font-medium transition disabled:opacity-50">Send</button>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT HUB */}
        {activeTab === 'student' && (
          <div className="max-w-4xl mx-auto w-full grid grid-cols-2 gap-8 h-full">
            <div className="flex flex-col justify-between h-full">
              <div>
                <h2 className="text-2xl font-bold mb-1">Student Hub</h2>
                <p className="text-neutral-400 text-sm mb-6">Convert textbook notes into micro-study decks.</p>
                <textarea value={studentInput} onChange={(e) => setStudentInput(e.target.value)} placeholder="Paste textbook information here..." className="w-full h-64 bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-sm focus:outline-none focus:border-indigo-500 mb-4 text-white" />
              </div>
              <button onClick={handleStudentTool} disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl text-sm font-medium transition disabled:opacity-50">Generate Cards</button>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 overflow-y-auto whitespace-pre-wrap text-sm text-neutral-300 font-mono h-full">
              {studentCards || "Your generated flashcard matrix will print here."}
            </div>
          </div>
        )}

        {/* TAB 3: CREATOR STUDIO */}
        {activeTab === 'creator' && (
          <div className="max-w-4xl mx-auto w-full grid grid-cols-2 gap-8 h-full">
            <div className="flex flex-col justify-between h-full">
              <div>
                <h2 className="text-2xl font-bold mb-1">Creator Studio</h2>
                <p className="text-neutral-400 text-sm mb-6">Analyze content patterns for high-retention viral marketing vectors.</p>
                <textarea value={creatorInput} onChange={(e) => setCreatorInput(e.target.value)} placeholder="Type your video concept or topic here..." className="w-full h-64 bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-sm focus:outline-none focus:border-indigo-500 mb-4 text-white" />
              </div>
              <button onClick={handleCreatorTool} disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl text-sm font-medium transition disabled:opacity-50">Generate Hooks</button>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 overflow-y-auto whitespace-pre-wrap text-sm text-neutral-300 font-mono h-full">
              {creatorHooks || "Your high-retention hook vectors will print here."}
            </div>
          </div>
        )}

        {/* TAB 4: VOCAL LAB */}
        {activeTab === 'vocal' && (
          <VocalTrainer />
        )}

      </main>
    </div>
  );
}
