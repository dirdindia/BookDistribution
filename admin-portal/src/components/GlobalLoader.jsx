import React from 'react';
import { useLoader } from '../context/LoaderContext';
import { Sparkles } from 'lucide-react';

export default function GlobalLoader() {
  const { isLoading, loadingMessage } = useLoader();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-stone-900/60 backdrop-blur-sm transition-all duration-300">
      <div className="relative bg-white/95 rounded-3xl p-8 max-w-sm w-full mx-4 border border-amber-300/80 shadow-2xl flex flex-col items-center text-center space-y-4">
        
        {/* Animated Sacred Glow */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-saffron-500/20 rounded-full blur-2xl pointer-events-none"></div>

        {/* Central Vedic Chakra Spinner */}
        <div className="relative w-20 h-20 flex items-center justify-center">
          {/* Outer Pulsing Ring */}
          <div className="absolute inset-0 rounded-full border-4 border-amber-200 border-t-saffron-600 border-r-amber-500 animate-spin"></div>
          
          {/* Inner Golden Ring with Reverse Spin */}
          <div className="absolute inset-2 rounded-full border-2 border-dashed border-amber-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '4s' }}></div>

          {/* Central Sacred ISKCON Emblem */}
          <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shadow-saffron-600/30 ring-1 ring-amber-300 overflow-hidden">
            <img 
              src="/images/iskcon_logo (1).jpg" 
              alt="ISKCON Logo" 
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Text Content */}
        <div className="space-y-1.5 z-10">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-saffron-700 tracking-wider uppercase font-mono">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>ISKCON Sankirtan Sync</span>
          </div>

          <h4 className="text-base font-bold text-stone-900 font-cinzel">
            {loadingMessage || 'Please wait a moment...'}
          </h4>

          <p className="text-[11px] text-stone-500 italic font-serif">
            "Param vijayate sri-krsna-sankirtanam"
          </p>
        </div>

        {/* Shimmering Progress Bar */}
        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-saffron-500 via-amber-500 to-saffron-600 rounded-full animate-pulse w-full"></div>
        </div>

      </div>
    </div>
  );
}
