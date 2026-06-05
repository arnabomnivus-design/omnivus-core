"use client";
import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function VocalTrainer() {
  // 📡 OMNIVUS LIVE DATA PIPELINE SUBMITTER
  const saveVocalScoreToCloud = async (detectedNode: string, exactHz: number) => {
    try {
      const { data, error } = await supabase
        .from('vocal_scores')
        .insert([
          { 
            note_name: detectedNode, 
            frequency: exactHz
          }
        ]);

      if (error) throw error;
      console.log("🚀 Pitch Coordinates Transmitted Successfully to Mumbai Database Tables!");
    } catch (err) {
      console.error("❌ Data Pipeline Latency Hook Error:", err);
    }
  };
 
  const [isListening, setIsListening] = useState(false);
  const [currentNote, setCurrentNote] = useState('-');
  const [currentFreq, setCurrentFreq] = useState(0);
  const [vocalStyle, setVocalStyle] = useState('Select a Target Profile');
  const [vocalScore, setVocalScore] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  // 🎵 Frequency to Musical Note Converter Matrix
  const getNoteFromFrequency = (frequency: number) => {
    if (!frequency || frequency < 20) return '-';
    const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const c0 = 16.35; 
    const cents = 1200 * Math.log2(frequency / c0);
    const noteNum = Math.round(cents / 100);
    const index = noteNum % 12;
    const octave = Math.floor(noteNum / 12);
    return NOTE_NAMES[index] + octave;
  };

  // 🎤 Real-Time Microphone Frequency Scanner
  const startVocalTracking = async () => {
    if (typeof window === "undefined") return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsListening(true);
      trackPitch();
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Please allow microphone access to test your vocal pitch tracking engine, bro!");
    }
  };

  const stopVocalTracking = () => {
    setIsListening(false);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (audioContextRef.current) audioContextRef.current.close();
    setCurrentNote('-');
    setCurrentFreq(0);
    setVocalScore(0);
  };

  // 🧠 Autocorrelation Algorithm for Precise Pitch Tracking
  const trackPitch = () => {
    if (!analyserRef.current) return;
    const bufferLength = analyserRef.current.fftSize;
    const dataArray = new Float32Array(bufferLength);
    
    (analyserRef.current as any).getFloat32TimeDomainData(dataArray);

    // Calculate signal power volume
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / bufferLength);

    if (rms > 0.01) {
      let r1 = 0, r2 = bufferLength - 1, thres = 0.2;
      for (let i = 0; i < bufferLength / 2; i++) {
        if (Math.abs(dataArray[i]) < thres) { r1 = i; break; }
      }
      for (let i = bufferLength - 1; i >= bufferLength / 2; i--) {
        if (Math.abs(dataArray[i]) < thres) { r2 = i; break; }
      }

      const signal = dataArray.subarray(r1, r2);
      if (signal.length > 0) {
        let maxVal = -1;
        let maxIndex = -1;
        for (let i = 0; i < signal.length; i++) {
          if (signal[i] > maxVal) {
            maxVal = signal[i];
            maxIndex = i;
          }
        }
        
        if (audioContextRef.current && maxIndex !== -1) {
          const sampleRate = audioContextRef.current.sampleRate;
          const estimatedFreq = sampleRate / (maxIndex + 1);
          
          if (estimatedFreq > 60 && estimatedFreq < 1000) {
            const finalFreq = Math.round(estimatedFreq);
            setCurrentFreq(finalFreq);
            const note = getNoteFromFrequency(finalFreq);
            setCurrentNote(note);
            
            // 📡 AUTO TRIGGER CLOUD TRANSMISSION HERE!
            saveVocalScoreToCloud(note, finalFreq);
            
            // Dynamic Singing Feedback Logic!
            if (finalFreq > 100 && finalFreq < 160) {
              setVocalStyle("Warm Chest Resonance (Arijit / Jubin Mode) 💎");
              setVocalScore(prev => Math.min(prev + 1, 100));
            } else if (finalFreq >= 160 && finalFreq < 300) {
              setVocalStyle("Smooth Romantic Delivery (Mohammed Irfan Mode) ✨");
              setVocalScore(prev => Math.min(prev + 1, 100));
            } else if (finalFreq >= 300) {
              setVocalStyle("High Octave Belt / Airy Edge (Atif Aslam Mode) 🔥");
              setVocalScore(prev => Math.min(prev + 1, 100));
            }
          }
        }
      }
    }

    animationRef.current = requestAnimationFrame(trackPitch);
  };

  useEffect(() => {
    return () => stopVocalTracking();
  }, []);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full justify-between">
      <div>
        <h2 className="text-2xl font-bold mb-1">Omnivus Vocal Analytics Lab</h2>
        <p className="text-neutral-400 text-sm mb-6">Train your muscle memory. Track frequency signatures and match your dream vocal nodes live.</p>

        {/* 🎛️ DASHBOARD MATRIX METRICS */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center">
            <div className="text-xs font-mono text-neutral-500 mb-1">CURRENT DETECTED NODE</div>
            <div className="text-5xl font-black text-indigo-400 tracking-tight font-mono">{currentNote}</div>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center">
            <div className="text-xs font-mono text-neutral-500 mb-1">EXACT FREQUENCY</div>
            <div className="text-5xl font-black text-emerald-400 tracking-tight font-mono">{currentFreq || "-"} <span className="text-xs font-normal text-neutral-500">Hz</span></div>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center">
            <div className="text-xs font-mono text-neutral-500 mb-1">STAMINA SCORE</div>
            <div className="text-5xl font-black text-amber-400 tracking-tight font-mono">{vocalScore}%</div>
          </div>
        </div>

        {/* 🎙️ LIVE STYLE ANALYSIS RADAR */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mb-8 flex flex-col items-center justify-center min-h-[200px]">
          <span className="text-xs font-mono text-neutral-500 mb-3 tracking-widest uppercase">Live Vector Texture Profile</span>
          <div className="text-xl font-bold text-center text-neutral-100 font-mono transition-all duration-300">
            {isListening ? vocalStyle : "Engine Idle. Toggle microphone capture stream below to map coordinates."}
          </div>
          
          {isListening && (
            <div className="flex items-center gap-1.5 mt-6 justify-center">
              <span className="w-1 bg-indigo-500 h-4 animate-pulse rounded-full" />
              <span className="w-1 bg-indigo-400 h-8 animate-pulse rounded-full" />
              <span className="w-1 bg-indigo-600 h-12 animate-pulse rounded-full" />
            </div>
          )}
        </div>
      </div>

      {/* 🔘 STREAM ACTUATOR TRIGGER FOOTER */}
      <div className="flex gap-4 mt-4">
        {!isListening ? (
          <button onClick={startVocalTracking} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-4 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-950/50">
            Initialize Live Vocal Calibration Engine
          </button>
        ) : (
          <button onClick={stopVocalTracking} className="w-full bg-rose-600 hover:bg-rose-500 text-white font-medium py-4 rounded-xl transition-all duration-200 shadow-lg shadow-rose-950/50">
            Terminate Stream Capture Node
          </button>
        )}
      </div>
    </div>
  );
}
