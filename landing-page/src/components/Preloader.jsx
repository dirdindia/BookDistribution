import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Compass } from 'lucide-react';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  const statuses = [
    'Invoking Auspiciousness (Mangalacharan)...',
    'Syncing The Brhat Mrdanga & 5-Tier Data...',
    'Connecting 108+ ISKCON Temples & Warriors...',
    'Entering Sankirtan Yajna • Hare Krishna!'
  ];

  useEffect(() => {
    // 3000ms duration divided into smooth 30ms intervals (100 steps)
    const intervalTime = 30;
    const totalSteps = 100;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const currentPercent = Math.min(100, Math.round((step / totalSteps) * 100));
      setProgress(currentPercent);

      // Update status text based on progress
      if (currentPercent < 30) {
        setStatusIndex(0);
      } else if (currentPercent < 65) {
        setStatusIndex(1);
      } else if (currentPercent < 90) {
        setStatusIndex(2);
      } else {
        setStatusIndex(3);
      }

      if (step >= totalSteps) {
        clearInterval(timer);
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 300);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0, 
        scale: 1.03,
        filter: 'blur(8px)',
        transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } 
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FAF7F2] bg-vedic-mesh select-none cursor-wait"
    >
      {/* Background Soft Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-300/30 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-[450px] h-[450px] bg-saffron-500/15 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 max-w-md w-full px-6 flex flex-col items-center text-center space-y-7">
        
        {/* Sacred Animated Icon Container */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          
          {/* Outer Rotating Vedic Sun/Mandala Ring */}
          {/* <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/70"
          ></motion.div> */}

          {/* Middle Pulse Ring */}
          {/* <motion.div
            animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-2 rounded-full border border-saffron-400/50"
          ></motion.div> */}

          {/* Center Sacred Emblem */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="w-24 h-24 rounded-3xl bg-white p-2.5 flex items-center justify-center shadow-2xl shadow-saffron-600/40 border-2 border-amber-300 overflow-hidden"
          >
            <img 
              src="/images/iskcon_logo (1).jpg" 
              alt="ISKCON Official Logo" 
              className="w-full h-full object-contain rounded-2xl"
            />
          </motion.div>

          {/* Floating Sparkle Accents */}
          <motion.div
            animate={{ y: [-4, 4, -4], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-1 -right-1 text-saffron-600"
          >
            <Sparkles className="w-5 h-5" />
          </motion.div>
        </div>

        {/* Branding & Mission Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-extrabold tracking-widest text-slate-900 font-cinzel">
              ISKCON
            </span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gradient-to-r from-saffron-100 to-amber-100 text-saffron-900 border border-saffron-300 font-bold tracking-widest uppercase">
              SANKIRTAN
            </span>
          </div>
          <p className="text-xs text-amber-900/80 font-sans tracking-wide font-medium">
            Central Book Distribution Directorate • 5-Tier System
          </p>
        </div>

        {/* Interactive Progress Bar & Percentage */}
        <div className="w-full space-y-2 pt-2">
          
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-saffron-800 font-medium tracking-wide flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-saffron-600 animate-pulse"></span>
              <span>{statuses[statusIndex]}</span>
            </span>
            <span className="font-mono font-bold text-slate-900 text-sm">
              {progress}%
            </span>
          </div>

          {/* Progress Bar Track */}
          <div className="w-full h-2.5 rounded-full bg-amber-100/90 border border-amber-200/80 overflow-hidden p-0.5 shadow-inner">
            <motion.div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-saffron-500 via-amber-500 to-saffron-600 shadow-sm transition-all duration-75"
            ></motion.div>
          </div>

          {/* Subtext info */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
            <span>The Brhat Mrdanga Engine</span>
            <span>Gita Marathon 2025-26</span>
          </div>
        </div>

        {/* Sacred Mahamantra Banner */}
        <div className="p-3.5 rounded-2xl bg-white/90 border border-amber-200 shadow-xs text-xs text-amber-950 font-serif leading-relaxed text-center w-full">
          <p className="font-medium italic">
            Hare Krishna Hare Krishna • Krishna Krishna Hare Hare <br />
            Hare Rama Hare Rama • Rama Rama Hare Hare
          </p>
          <span className="text-[10px] text-saffron-800 font-bold uppercase tracking-widest block mt-1">
            "Books Are The Basis" — Srila Prabhupada
          </span>
        </div>

      </div>

      {/* Skip button at bottom right */}
      <button
        onClick={() => {
          if (onComplete) onComplete();
        }}
        className="absolute bottom-6 right-6 text-xs text-slate-500 hover:text-saffron-700 font-semibold px-3 py-1.5 rounded-xl hover:bg-white/80 transition-all border border-transparent hover:border-amber-200"
      >
        Skip to Portal →
      </button>

    </motion.div>
  );
}
