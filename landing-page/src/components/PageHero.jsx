import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, CheckCircle2 } from 'lucide-react';

export default function PageHero({
  badge,
  title,
  subtitle,
  image,
  imageAlt = "ISKCON Sankirtan",
  tagline,
  children
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F5F0E6] via-[#FAF8F5] to-[#FAF8F5] border-b border-amber-200/70 pt-8 pb-12 lg:pt-12 lg:pb-14 px-4 sm:px-6 lg:px-8">
      {/* Background Soft Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-300/25 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-200/20 rounded-full blur-[90px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Text Content (Sharp & Readable - Same 6-col structure as Split Studio) */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6 text-left"
          >
            {badge && (
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-saffron-50 border border-saffron-300 text-saffron-900 text-xs font-bold uppercase tracking-wider shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
                <span>{badge}</span>
              </div>
            )}

            <h1 className="text-3xl sm:text-4.5xl lg:text-5xl font-extrabold text-slate-900 font-cinzel tracking-tight leading-[1.12]">
              {title}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed font-sans max-w-xl">
              {subtitle}
            </p>

            {children}
          </motion.div>

          {/* Right Column: Hero Image with EXACT SAME HEIGHT (h-[480px] sm:h-[540px]) & Zoom-In Animation */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-300 bg-slate-950 h-[480px] sm:h-[540px] group">
              
              {/* Framer motion slow continuous zoom-in on the picture */}
              <motion.img
                src={image}
                alt={imageAlt}
                initial={{ scale: 1.0 }}
                animate={{ scale: 1.12 }}
                transition={{ 
                  duration: 7, 
                  ease: "easeOut" 
                }}
                className="w-full h-full object-cover object-center transform will-change-transform"
              />
              
              {/* Subtle top & bottom shade for HUD readability */}
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none"></div>

              {/* Location / Subject Chip */}
              <div className="absolute top-4 left-4 z-20">
                <div className="px-3.5 py-1.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/20 text-white text-xs flex items-center gap-2 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span className="font-bold font-cinzel text-amber-200">{tagline || imageAlt}</span>
                </div>
              </div>

              {/* Bottom Tagline Bar */}
              {tagline && (
                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 text-white text-xs flex items-center justify-between shadow-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-300 font-bold font-cinzel text-sm">{tagline}</span>
                  </div>
                  <span className="text-[10px] text-amber-300 font-sans uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-white/10 border border-white/10">
                    ISKCON Official
                  </span>
                </div>
              )}
            </div>

            {/* Caption under frame */}
            <div className="p-3 rounded-xl bg-white border border-amber-200 text-xs text-slate-700 flex items-center justify-between shadow-2xs">
              <span className="font-medium text-slate-600">{imageAlt}</span>
              <span className="text-saffron-800 font-bold uppercase tracking-wider text-[11px]">Transcendental Literature</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
