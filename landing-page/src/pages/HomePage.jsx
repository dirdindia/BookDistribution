import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Award, 
  Users, 
  ShieldCheck, 
  ChevronRight, 
  Sparkles, 
  TrendingUp, 
  MapPin, 
  Flame, 
  Layers,
  ArrowUpRight,
  HeartHandshake,
  CheckCircle2,
  ChevronLeft,
  ArrowRight,
  Shield,
  Building2,
  FolderGit2,
  UserCheck,
  Activity,
  Plus,
  RefreshCw,
  Compass,
  Star,
  Play,
  Pause
} from 'lucide-react';

export default function HomePage() {
  // 5 Authentic ISKCON High-Resolution Images
  const heroImages = [
    {
      id: 0,
      url: '/images/iskcon-vrindavan-temple.jpg',
      title: 'Sri Sri Krishna Balaram Mandir',
      location: 'Vrindavan Dham',
      tag: 'Sacred Heart of Sankirtan',
      quote: '"Vrindavan is the transcendental realm where every word is a song and every step is a dance."',
      badge: 'Holy Dham'
    },
    {
      id: 1,
      url: '/images/krishna-darshan.jpg',
      title: 'Sri Sri Radha Shyamsundar Sringar',
      location: 'Transcendental Deity Darshan',
      tag: 'Supreme Personality of Godhead',
      quote: '"By distributing these books, you are directly giving Lord Krishna to the world."',
      badge: 'Divine Darshan'
    },
    {
      id: 2,
      url: '/images/prabhupada.jpg',
      title: 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada',
      location: 'Founder-Acharya of ISKCON',
      tag: 'The Transcendental Author',
      quote: '"Our printing of books is our life. Go on printing and distributing as much as possible."',
      badge: 'Founder-Acharya'
    },
    {
      id: 3,
      url: '/images/harinam-sankirtan.jpg',
      title: 'Maha-Sankirtan & Street Book Stalls',
      location: 'Worldwide Preaching Movement',
      tag: 'The Brhat Mrdanga in Action',
      quote: '"An ordinary mrdanga travels two blocks; the printing press travels across the universe."',
      badge: 'Street Sankirtan'
    },
    {
      id: 4,
      url: '/images/volunteering.jpg',
      title: 'Youth Forum & BACE Devotee Seva',
      location: 'BACE & IYF Preaching Wings',
      tag: 'Dedicated Sankirtan Warriors',
      quote: '"Engage your youthful energy in the highest welfare work for humanity."',
      badge: 'Youth Forum'
    }
  ];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [heroViewMode, setHeroViewMode] = useState('split'); // Default: 'split' (Split Studio) | 'cinema'

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % heroImages.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  // Auto-slide every 6 seconds
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPlaying, heroImages.length]);

  const activeImage = heroImages[activeImageIndex];

  // Interactive Live SRS Simulator state
  const [simulatorMode, setSimulatorMode] = useState('devotee'); // 'devotee' | 'center'
  const [devoteeAchievements, setDevoteeAchievements] = useState({
    bgHindi: 120,
    bgEnglish: 75,
    krishnaBook: 30,
    otherBooks: 110,
  });

  const targets = {
    bgHindi: 200,
    bgEnglish: 100,
    krishnaBook: 50,
    otherBooks: 100,
  };

  const prices = {
    bgHindi: 250,
    bgEnglish: 250,
    krishnaBook: 400,
    otherBooks: 100,
  };

  const totalTargetQty = Object.values(targets).reduce((a, b) => a + b, 0);
  const totalTargetLaxmi = (targets.bgHindi * prices.bgHindi) + (targets.bgEnglish * prices.bgEnglish) + (targets.krishnaBook * prices.krishnaBook) + (targets.otherBooks * prices.otherBooks);
  
  const totalAchievedQty = Object.values(devoteeAchievements).reduce((a, b) => a + b, 0);
  const totalAchievedLaxmi = (devoteeAchievements.bgHindi * prices.bgHindi) + (devoteeAchievements.bgEnglish * prices.bgEnglish) + (devoteeAchievements.krishnaBook * prices.krishnaBook) + (devoteeAchievements.otherBooks * prices.otherBooks);
  const percentAchieved = ((totalAchievedQty / totalTargetQty) * 100).toFixed(1);

  const incrementBook = (bookKey) => {
    setDevoteeAchievements(prev => ({
      ...prev,
      [bookKey]: prev[bookKey] + 5
    }));
  };

  const liveStats = [
    { label: 'Total Books Distributed', value: '1,482,920+', change: '+14.2% this week', icon: BookOpen, color: 'from-amber-500 to-saffron-600' },
    { label: 'Bhagavad Gita As It Is', value: '864,150+', change: 'Hindi & English editions', icon: Flame, color: 'from-saffron-500 to-red-600' },
    { label: 'Active ISKCON Temples', value: '108 Temples', change: 'Pan-India & International', icon: MapPin, color: 'from-yellow-500 to-amber-600' },
    { label: 'Sankirtan Warriors', value: '14,250+', change: 'BACE, IYF & Congregation', icon: Users, color: 'from-orange-500 to-saffron-700' },
  ];

  return (
    <div className="relative overflow-hidden bg-[#FAF7F2] bg-vedic-mesh">
      
      {/* Background Soft Glows */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[750px] bg-amber-200/35 rounded-full blur-[140px] pointer-events-none"></div>

      {/* ================= 1. REVOLUTIONARY HERO SECTION (TWO MODERN VIEWS) ================= */}
      
      {heroViewMode === 'cinema' ? (
        /* MODE A: CINEMATIC IMAX STAGE (Top Editorial Header + Grand Full-Width Panoramic Cinema Canvas) */
        <section className="relative z-10 pt-8 sm:pt-12 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          
          {/* TOP EDITORIAL SECTION: 100% Crisp, Pure, Uncluttered Light Typography */}
          <div className="text-center max-w-4xl mx-auto space-y-5">
            
            {/* Top Badges & Interactive Layout Mode Switcher */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-saffron-50 border border-saffron-300 text-saffron-900 text-xs font-bold shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="tracking-wide uppercase text-[11px]">Gita Jayanti & Annual Marathon Live</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-600 font-semibold text-xs">5-Tier Network</span>
              </div>

              {/* View Layout Switcher Toggle */}
              <div className="inline-flex items-center p-1 rounded-full bg-amber-100/80 border border-amber-300 text-xs font-bold shadow-2xs">
                <button
                  onClick={() => setHeroViewMode('cinema')}
                  className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                    heroViewMode === 'cinema' 
                      ? 'bg-white text-saffron-800 shadow-sm font-extrabold' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>🎬 Cinema Stage</span>
                </button>
                <button
                  onClick={() => setHeroViewMode('split')}
                  className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                    heroViewMode === 'split' 
                      ? 'bg-white text-saffron-800 shadow-sm font-extrabold' 
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>📰 Split Studio</span>
                </button>
              </div>
            </div>

            {/* Grand Main Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3.5xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 font-cinzel tracking-tight leading-[1.12]"
            >
              Spreading Transcendental Wisdom <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-saffron-600 via-amber-600 to-red-600 bg-clip-text text-transparent">
                To Every Town & Village
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2.5xl mx-auto font-sans"
            >
              The official centralized book distribution management platform for ISKCON Temples, BACEs, IYF, and frontline Sankirtan Warriors. Real-time bottom-up rollup from book-stall to national headquarters.
            </motion.p>

            {/* Primary & Secondary Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex flex-wrap items-center justify-center gap-3.5 pt-2"
            >
              <Link
                to="/login?role=devotee"
                className="px-7 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 shadow-xl shadow-saffron-600/30 hover:scale-[1.03] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 border border-saffron-400 group"
              >
                <BookOpen className="w-4 h-4" />
                <span>Enter Devotee Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/hierarchy"
                className="px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-800 bg-white hover:bg-amber-50/80 border border-amber-300 shadow-sm hover:border-saffron-400 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02]"
              >
                <Layers className="w-4 h-4 text-saffron-700" />
                <span>5-Tier Architecture</span>
              </Link>

              <Link
                to="/leaderboard"
                className="px-5 py-3.5 rounded-2xl text-sm font-bold text-amber-900 bg-amber-50/80 hover:bg-amber-100/80 border border-amber-200 transition-all flex items-center justify-center gap-1.5"
              >
                <Award className="w-4 h-4 text-amber-600" />
                <span>Live Standings</span>
              </Link>
            </motion.div>

          </div>

          {/* ================= HERO CINEMA STAGE: 100% FULL PIC + CONTINUOUS ZOOM-IN ================= */}
          <div className="mt-8 relative">
            
            {/* Widescreen Frame with Gold Outer Border & Shadow */}
            <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-300 bg-slate-950 aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/9] min-h-[440px] max-h-[640px] group">
              
              {/* THE IMAGE CANVAS: Ken-Burns continuous zoom-in animation (scale 1.0 -> 1.12 over 7s) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage.id}
                  initial={{ scale: 1.0, opacity: 0 }}
                  animate={{ 
                    scale: 1.12, 
                    opacity: 1,
                    transition: { 
                      scale: { duration: 7, ease: "linear" },
                      opacity: { duration: 0.7 }
                    } 
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.4 } }}
                  className="w-full h-full relative"
                >
                  <img
                    src={activeImage.url}
                    alt={activeImage.title}
                    className="w-full h-full object-cover object-center transform will-change-transform"
                  />
                </motion.div>
              </AnimatePresence>

              {/* ZERO DARK GRADIENT IN CENTER - PURE SHARP IMAGE. ONLY SUBTLE EDGE VIGNETTES FOR HUD VISIBILITY */}
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none"></div>

              {/* TOP-LEFT CORNER HUD: Sacred Location & Subject Badge */}
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20">
                <div className="px-4 py-2.5 rounded-2xl bg-black/45 backdrop-blur-md border border-white/25 text-white shadow-xl flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
                  </span>
                  <div className="text-left">
                    <span className="text-xs sm:text-sm font-bold font-cinzel text-amber-200 tracking-wide block">{activeImage.title}</span>
                    <span className="text-[10px] sm:text-[11px] text-slate-300 font-sans block">{activeImage.location} • {activeImage.tag}</span>
                  </div>
                </div>
              </div>

              {/* TOP-RIGHT CORNER HUD: Controls */}
              <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2">
                <button
                  onClick={prevImage}
                  className="w-9 h-9 rounded-xl bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                  title="Previous Image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-9 h-9 rounded-xl bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                  title={isPlaying ? "Pause Slideshow" : "Play Slideshow"}
                >
                  {isPlaying ? <Pause className="w-4 h-4 text-amber-300" /> : <Play className="w-4 h-4 text-amber-300" />}
                </button>

                <button
                  onClick={nextImage}
                  className="w-9 h-9 rounded-xl bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                  title="Next Image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* BOTTOM FLOATING DOCK: 5 Clickable Thumbnails With Live Progress Indicator */}
              <div className="absolute bottom-4 inset-x-4 sm:bottom-6 sm:inset-x-6 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-none">
                
                {/* Subtle Quote on bottom-left */}
                <div className="pointer-events-auto hidden md:flex items-center gap-2.5 max-w-md px-4 py-2.5 rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 text-white/95 text-xs shadow-lg">
                  <div className="w-7 h-7 rounded-xl bg-amber-400/25 text-amber-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    ॐ
                  </div>
                  <p className="italic font-serif text-[11px] leading-snug line-clamp-1">
                    {activeImage.quote}
                  </p>
                </div>

                {/* 5-Thumbnail Selector Bar */}
                <div className="pointer-events-auto p-1.5 rounded-2xl bg-black/55 backdrop-blur-md border border-white/25 shadow-2xl flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full">
                  {heroImages.map((img, idx) => {
                    const isSelected = activeImageIndex === idx;
                    return (
                      <button
                        key={img.id}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative rounded-xl overflow-hidden h-12 w-16 sm:w-20 border-2 transition-all duration-300 group flex-shrink-0 ${
                          isSelected
                            ? 'border-amber-400 ring-2 ring-amber-300 scale-105 shadow-lg shadow-amber-500/40'
                            : 'border-white/30 opacity-60 hover:opacity-100 hover:border-amber-300'
                        }`}
                        title={img.title}
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-300"
                        />
                        
                        {/* Micro Label */}
                        <span className="absolute inset-x-0 bottom-0 py-0.5 bg-black/75 text-[9px] text-white font-sans font-semibold truncate px-1 text-center">
                          {img.badge}
                        </span>

                        {/* Active Animated Progress Bar */}
                        {isSelected && isPlaying && (
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 6, ease: "linear" }}
                            className="absolute top-0 inset-x-0 h-1 bg-amber-400 z-10"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* Elegant Golden Prabhupada Quote Strip Directly Below Cinema Frame */}
            <div className="mt-4 p-4 rounded-2xl bg-white border border-amber-300 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xl">📜</span>
                <div>
                  <p className="text-xs sm:text-sm text-slate-800 font-serif italic">
                    "{activeImage.quote}"
                  </p>
                  <span className="text-[11px] text-saffron-800 font-bold uppercase tracking-wider block mt-0.5">
                    — His Divine Grace A.C. Bhaktivedanta Swami Prabhupada
                  </span>
                </div>
              </div>
              <Link 
                to="/quotes"
                className="hidden sm:flex items-center gap-1 text-xs font-bold text-saffron-700 hover:text-saffron-800 hover:underline flex-shrink-0"
              >
                <span>All Quotes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>

        </section>
      ) : (
        /* MODE B: SPLIT STUDIO VIEW (Left 50% Editorial, Right 50% Grand Framed Photo with Zoom Animation) */
        <section className="relative z-10 pt-8 sm:pt-12 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          
          {/* Top Switcher Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-amber-200/80">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-saffron-50 border border-saffron-300 text-saffron-900 text-xs font-bold shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="tracking-wide uppercase text-[11px]">Gita Jayanti Marathon 2025</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-600 font-semibold text-xs">Official 5-Tier Platform</span>
            </div>

            {/* Layout Toggle */}
            <div className="inline-flex items-center p-1 rounded-full bg-amber-100/80 border border-amber-300 text-xs font-bold shadow-2xs">
              <button
                onClick={() => setHeroViewMode('split')}
                className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                  heroViewMode === 'split' 
                    ? 'bg-white text-saffron-800 shadow-sm font-extrabold' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>📰 Split Studio</span>
              </button>
              <button
                onClick={() => setHeroViewMode('cinema')}
                className={`px-3.5 py-1 rounded-full transition-all flex items-center gap-1.5 ${
                  heroViewMode === 'cinema' 
                    ? 'bg-white text-saffron-800 shadow-sm font-extrabold' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🎬 Cinema Stage</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Clean Editorial Text & CTAs */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6 text-left"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-saffron-600"></span>
                <span>The Brhat Mrdanga Goes Digital</span>
              </div>

              <h1 className="text-3xl sm:text-4.5xl lg:text-5xl font-extrabold text-slate-900 font-cinzel tracking-tight leading-[1.12]">
                Distribute Books, <br />
                <span className="bg-gradient-to-r from-saffron-600 via-amber-600 to-red-600 bg-clip-text text-transparent">
                  Distribute Love of Godhead
                </span>
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-sans">
                The official centralized real-time book distribution management platform for ISKCON Temples, BACEs, IYF, and frontline Sankirtan Warriors.
              </p>

              {/* 3 Core Highlights */}
              <div className="space-y-2.5 pt-1">
                {[
                  'Real-Time Bottom-Up Rollup (Devotee → Center → Category → Temple → HQ)',
                  'Standard SRS Format Scorecard with Automatic Laxmi Pricing',
                  'Dedicated 5-Tier RBAC Access for all ISKCON Preaching Wings'
                ].map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/login?role=devotee"
                  className="px-7 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 shadow-xl shadow-saffron-600/30 hover:scale-[1.03] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 border border-saffron-400 group"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Devotee Portal Login</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/hierarchy"
                  className="px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-800 bg-white hover:bg-amber-50/80 border border-amber-300 shadow-sm transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Layers className="w-4 h-4 text-saffron-700" />
                  <span>5-Tier System</span>
                </Link>

                <Link
                  to="/leaderboard"
                  className="px-5 py-3.5 rounded-2xl text-sm font-bold text-amber-900 bg-amber-50/80 hover:bg-amber-100/80 border border-amber-200 transition-all flex items-center justify-center gap-1.5"
                >
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>Live Standings</span>
                </Link>
              </div>

              {/* Prabhupada Quote Pill */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-200/70 text-saffron-900 flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">
                  ॐ
                </div>
                <div>
                  <p className="text-xs text-slate-800 italic font-serif leading-relaxed">
                    "{activeImage.quote}"
                  </p>
                  <p className="text-[10px] text-saffron-800 font-bold uppercase tracking-wider mt-1">
                    — Srila Prabhupada
                  </p>
                </div>
              </div>

            </motion.div>

            {/* Right Column: Grand Arched Frame with Full Sharp Picture & Zoom Animation */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-300 bg-slate-950 h-[480px] sm:h-[540px] group">
                
                {/* Image Canvas with Continuous Zoom-In */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage.id}
                    initial={{ scale: 1.0, opacity: 0 }}
                    animate={{ 
                      scale: 1.12, 
                      opacity: 1,
                      transition: { 
                        scale: { duration: 7, ease: "linear" },
                        opacity: { duration: 0.7 }
                      } 
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.4 } }}
                    className="w-full h-full relative"
                  >
                    <img
                      src={activeImage.url}
                      alt={activeImage.title}
                      className="w-full h-full object-cover object-center transform will-change-transform"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle top & bottom shade for HUD readability */}
                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 via-transparent to-transparent pointer-events-none"></div>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none"></div>

                {/* Location Chip */}
                <div className="absolute top-4 left-4 z-20">
                  <div className="px-3.5 py-1.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/20 text-white text-xs">
                    <span className="font-bold font-cinzel text-amber-200">{activeImage.title}</span>
                    <span className="text-[10px] text-slate-300 block">{activeImage.location}</span>
                  </div>
                </div>

                {/* Arrow Controls */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
                  <button
                    onClick={prevImage}
                    className="w-8 h-8 rounded-lg bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="w-8 h-8 rounded-lg bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Bottom Thumbnails */}
                <div className="absolute bottom-4 inset-x-4 z-20 flex items-center justify-center gap-2 overflow-x-auto">
                  {heroImages.map((img, idx) => {
                    const isSelected = activeImageIndex === idx;
                    return (
                      <button
                        key={img.id}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative rounded-xl overflow-hidden h-11 w-14 border-2 transition-all duration-300 ${
                          isSelected
                            ? 'border-amber-400 ring-2 ring-amber-300 scale-105 shadow-md shadow-amber-500/40'
                            : 'border-white/30 opacity-60 hover:opacity-100 hover:border-amber-300'
                        }`}
                        title={img.title}
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-full object-cover object-center"
                        />
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Caption under right frame */}
              <div className="p-3 rounded-xl bg-white border border-amber-200 text-xs text-slate-700 flex items-center justify-between shadow-2xs">
                <span>{activeImage.title} • {activeImage.tag}</span>
                <span className="text-saffron-800 font-bold font-mono">Photo {activeImageIndex + 1} of {heroImages.length}</span>
              </div>
            </div>

          </div>

        </section>
      )}

      {/* ================= 2. SCROLL-DRIVEN STATS TICKER WITH HOVER CARDS ================= */}
      <section className="relative z-10 py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto -mt-6">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {liveStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="luxury-card p-6 rounded-3xl transition-all duration-300 hover:-translate-y-1.5 group relative overflow-hidden bg-white/95"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</span>
                  <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-md shadow-saffron-600/25 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-slate-900 tracking-tight font-cinzel">
                  {stat.value}
                </div>
                <div className="text-xs text-saffron-800 font-bold mt-1.5 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>{stat.change}</span>
                </div>
              </div>
            );
          })}
        </motion.div>
      </section>

      {/* ================= 3. MODERN BENTO GRID: 5-TIER ARCHITECTURE ================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-saffron-900 bg-saffron-100 border border-saffron-300">
            Transparent Hierarchy
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-cinzel">
            The 5-Tier Preaching & Distribution Network
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Every book distributed by a devotee on the street automatically consolidates upwards to the Center, Category, Temple, and National Directorate.
          </p>
        </div>

        {/* BENTO GRID LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Bento Tile 1 (Large 8-col card): Super Master Admin (Level 0) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-8 luxury-card p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-800 px-3 py-1 rounded-full bg-amber-100 border border-amber-300">
                  Level 0 • National Directorate
                </span>
                <span className="text-xs font-bold text-saffron-700 font-mono">Central Command</span>
              </div>
              
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                Super Master Admin (National HQ)
              </h3>
              
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                Adds and manages geographical locations (Delhi NCR, Mumbai, Mayapur, Vrindavan, Bangalore), creates actual ISKCON Temples, allocates national master quotas, and oversees pan-India leaderboards.
              </p>

              {/* Geographic Locations Pill Showcase */}
              <div className="flex flex-wrap gap-2 pt-2">
                {['Delhi NCR (12 Temples)', 'Mumbai Metro (8 Temples)', 'Mayapur Chandrodaya', 'Vrindavan Dham', 'Gujarat Zone', 'South India'].map((loc, i) => (
                  <span key={i} className="px-3 py-1 rounded-xl bg-[#FAF8F5] border border-amber-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs">
                    <MapPin className="w-3.5 h-3.5 text-saffron-600" />
                    <span>{loc}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Assigns Target to: <strong>Actual Temples</strong></span>
              <Link to="/login?role=super_admin" className="text-xs font-bold text-saffron-700 hover:text-saffron-800 flex items-center gap-1">
                <span>Open Super Admin Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Bento Tile 2 (4-col card): Temple Super Master (Level 1) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="md:col-span-4 luxury-card p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-saffron-800 px-3 py-1 rounded-full bg-saffron-100 border border-saffron-300">
                  Level 1 • Actual Temple
                </span>
                <Building2 className="w-5 h-5 text-saffron-600" />
              </div>

              <h3 className="text-xl font-bold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                Temple Super Master
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Represents an actual ISKCON temple (e.g. ISKCON Delhi - Glory of India). Configures preaching categories (BACE, IYF, Congregation) and delegates temple targets.
              </p>

              <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-1 text-slate-700">
                <div className="font-semibold text-slate-900">Preaching Wings Managed:</div>
                <div className="flex gap-2 text-[11px] font-medium text-amber-900">
                  <span>• BACE</span>
                  <span>• IYF</span>
                  <span>• Congregation</span>
                  <span>• Temple</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link to="/login?role=temple_admin" className="text-xs font-bold text-saffron-700 flex items-center gap-1">
                <span>Temple Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Bento Tile 3 (4-col card): Category Master Admin (Level 2) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="md:col-span-4 luxury-card p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-orange-800 px-3 py-1 rounded-full bg-orange-100 border border-orange-300">
                  Level 2 • Preaching Wing
                </span>
                <FolderGit2 className="w-5 h-5 text-orange-600" />
              </div>

              <h3 className="text-xl font-bold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                Category Master Admin
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Oversees multiple centers under their category (e.g. BACE has 16 centers, IYF has 12 centers). Divides targets among all Center Incharges.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link to="/login?role=category_admin" className="text-xs font-bold text-saffron-700 flex items-center gap-1">
                <span>Category Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Bento Tile 4 (4-col card): Center Incharge (Level 3) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="md:col-span-4 luxury-card p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-yellow-900 px-3 py-1 rounded-full bg-yellow-100 border border-yellow-300">
                  Level 3 • Local Center
                </span>
                <MapPin className="w-5 h-5 text-yellow-600" />
              </div>

              <h3 className="text-xl font-bold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                Center Incharge
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Registers devotees under the center, assigns individual targets, reviews daily distribution logs, and gives encouragement remarks.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link to="/login?role=center_incharge" className="text-xs font-bold text-saffron-700 flex items-center gap-1">
                <span>Center Incharge Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Bento Tile 5 (4-col card): Devotee (Level 4) */}
          <motion.div 
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="md:col-span-4 luxury-card p-8 rounded-3xl relative overflow-hidden group flex flex-col justify-between bg-gradient-to-br from-white via-amber-50/50 to-orange-50/40"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300">
                  Level 4 • Frontline Hero
                </span>
                <UserCheck className="w-5 h-5 text-emerald-600" />
              </div>

              <h3 className="text-xl font-bold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                Frontline Devotee
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Enters daily distribution data (BG Hindi, English, Krishna Book, Others) and tracks real-time personal Target vs Achievement scorecard.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link to="/login?role=devotee" className="text-xs font-bold text-saffron-700 flex items-center gap-1">
                <span>Devotee Quick Entry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= 4. INTERACTIVE LIVE SRS SCORECARD SIMULATOR ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="luxury-card p-8 sm:p-10 rounded-3xl relative overflow-hidden shadow-2xl bg-white"
        >
          {/* Header & Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-saffron-800 bg-saffron-100 px-3 py-0.5 rounded-full border border-saffron-300">
                  Live Interactive SRS Demo
                </span>
                <span className="text-xs text-slate-500 font-medium">Real-Time Mathematical Engine</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
                Standard Scorecard & Roster Format
              </h3>
            </div>

            {/* Toggle Mode */}
            <div className="flex p-1.5 rounded-2xl bg-amber-50 border border-amber-200">
              <button
                onClick={() => setSimulatorMode('devotee')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  simulatorMode === 'devotee'
                    ? 'bg-white text-saffron-800 shadow-sm border border-saffron-300'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Devotee View (Level 4)
              </button>
              <button
                onClick={() => setSimulatorMode('center')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  simulatorMode === 'center'
                    ? 'bg-white text-saffron-800 shadow-sm border border-saffron-300'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Center Incharge View (Level 3)
              </button>
            </div>
          </div>

          {/* VIEW 1: DEVOTEE LOGIN FORMAT */}
          {simulatorMode === 'devotee' && (
            <div className="pt-6 space-y-6">
              
              {/* Profile Card Header */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-4 rounded-2xl bg-[#FDFBF7] border border-amber-200/80 text-xs text-slate-700">
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Material Name:</span> <strong>Rahul Sharma</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Spiritual Name:</span> <strong className="text-saffron-800">Radhavallabh Das</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Spiritual Guide:</span> <strong>HH Gopal Krishna Goswami</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Center Name:</span> <strong>BACE Center #3</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Temple Name:</span> <strong>ISKCON Delhi (EOK)</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Location:</span> <strong>Delhi NCR</strong></div>
              </div>

              {/* Live Distribution Status Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 text-xs uppercase font-cinzel">
                      <th className="py-3 px-3">Type of Book</th>
                      <th className="py-3 text-center">Target in Qty</th>
                      <th className="py-3 text-right">Target in Amount (₹)</th>
                      <th className="py-3 text-center">Achievement in Qty</th>
                      <th className="py-3 text-right">Achievement in Amount (₹)</th>
                      <th className="py-3 text-right">Percent Achieved</th>
                      <th className="py-3 text-center pr-3">Simulate Entry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                    
                    {/* BG Hindi */}
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">BG Hindi</td>
                      <td className="py-3 text-center">{targets.bgHindi}</td>
                      <td className="py-3 text-right">₹{(targets.bgHindi * prices.bgHindi).toLocaleString()}</td>
                      <td className="py-3 text-center text-amber-800 font-bold">{devoteeAchievements.bgHindi}</td>
                      <td className="py-3 text-right">₹{(devoteeAchievements.bgHindi * prices.bgHindi).toLocaleString()}</td>
                      <td className="py-3 text-right text-emerald-700 font-bold">
                        {((devoteeAchievements.bgHindi / targets.bgHindi) * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-center pr-3">
                        <button
                          onClick={() => incrementBook('bgHindi')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold font-sans flex items-center gap-1 mx-auto"
                        >
                          <Plus className="w-3 h-3" /> 5 Books
                        </button>
                      </td>
                    </tr>

                    {/* BG English */}
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">BG English</td>
                      <td className="py-3 text-center">{targets.bgEnglish}</td>
                      <td className="py-3 text-right">₹{(targets.bgEnglish * prices.bgEnglish).toLocaleString()}</td>
                      <td className="py-3 text-center text-amber-800 font-bold">{devoteeAchievements.bgEnglish}</td>
                      <td className="py-3 text-right">₹{(devoteeAchievements.bgEnglish * prices.bgEnglish).toLocaleString()}</td>
                      <td className="py-3 text-right text-emerald-700 font-bold">
                        {((devoteeAchievements.bgEnglish / targets.bgEnglish) * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-center pr-3">
                        <button
                          onClick={() => incrementBook('bgEnglish')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold font-sans flex items-center gap-1 mx-auto"
                        >
                          <Plus className="w-3 h-3" /> 5 Books
                        </button>
                      </td>
                    </tr>

                    {/* Krishna Book */}
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">Krishna Book</td>
                      <td className="py-3 text-center">{targets.krishnaBook}</td>
                      <td className="py-3 text-right">₹{(targets.krishnaBook * prices.krishnaBook).toLocaleString()}</td>
                      <td className="py-3 text-center text-amber-800 font-bold">{devoteeAchievements.krishnaBook}</td>
                      <td className="py-3 text-right">₹{(devoteeAchievements.krishnaBook * prices.krishnaBook).toLocaleString()}</td>
                      <td className="py-3 text-right text-emerald-700 font-bold">
                        {((devoteeAchievements.krishnaBook / targets.krishnaBook) * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-center pr-3">
                        <button
                          onClick={() => incrementBook('krishnaBook')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold font-sans flex items-center gap-1 mx-auto"
                        >
                          <Plus className="w-3 h-3" /> 5 Books
                        </button>
                      </td>
                    </tr>

                    {/* Other Book */}
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">Other Books</td>
                      <td className="py-3 text-center">{targets.otherBooks}</td>
                      <td className="py-3 text-right">₹{(targets.otherBooks * prices.otherBooks).toLocaleString()}</td>
                      <td className="py-3 text-center text-amber-800 font-bold">{devoteeAchievements.otherBooks}</td>
                      <td className="py-3 text-right">₹{(devoteeAchievements.otherBooks * prices.otherBooks).toLocaleString()}</td>
                      <td className="py-3 text-right text-emerald-700 font-bold">
                        {((devoteeAchievements.otherBooks / targets.otherBooks) * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-center pr-3">
                        <button
                          onClick={() => incrementBook('otherBooks')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold font-sans flex items-center gap-1 mx-auto"
                        >
                          <Plus className="w-3 h-3" /> 5 Books
                        </button>
                      </td>
                    </tr>

                    {/* TOTAL TARGET */}
                    <tr className="bg-saffron-100/90 font-bold text-saffron-950 text-sm">
                      <td className="py-3 px-3 font-sans font-extrabold uppercase">TOTAL CONSOLIDATED</td>
                      <td className="py-3 text-center">{totalTargetQty}</td>
                      <td className="py-3 text-right">₹{totalTargetLaxmi.toLocaleString()}</td>
                      <td className="py-3 text-center text-amber-900 font-extrabold">{totalAchievedQty}</td>
                      <td className="py-3 text-right">₹{totalAchievedLaxmi.toLocaleString()}</td>
                      <td className="py-3 text-right text-emerald-800 font-extrabold">{percentAchieved}%</td>
                      <td className="py-3 text-center pr-3 font-sans text-xs text-saffron-800">Live Updating</td>
                    </tr>

                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                <span>Tip: Click <strong>"+5 Books"</strong> in any row to see how the mathematical roll-up recalculates instant achievement!</span>
                <button
                  onClick={() => setDevoteeAchievements({ bgHindi: 120, bgEnglish: 75, krishnaBook: 30, otherBooks: 110 })}
                  className="flex items-center gap-1 text-saffron-700 font-semibold hover:underline"
                >
                  <RefreshCw className="w-3 h-3" /> Reset Demo
                </button>
              </div>

            </div>
          )}

          {/* VIEW 2: CENTER INCHARGE FORMAT */}
          {simulatorMode === 'center' && (
            <div className="pt-6 space-y-6">
              
              {/* Profile Card Header */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-4 rounded-2xl bg-[#FDFBF7] border border-amber-200/80 text-xs text-slate-700">
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Center Name:</span> <strong>BACE Center #1</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Center Incharge:</span> <strong className="text-saffron-800">Govinda Das</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Spiritual Guide:</span> <strong>HG Sundar Gopal Das</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Temple Name:</span> <strong>ISKCON Delhi</strong></div>
                <div><span className="text-slate-400 font-medium block text-[10px] uppercase">Location:</span> <strong>Delhi NCR</strong></div>
              </div>

              {/* Devotees Consolidation Table (SRS Format) */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 text-xs uppercase font-cinzel">
                      <th className="py-3 px-3">Devotees Name</th>
                      <th className="py-3 text-center">Target in Qty</th>
                      <th className="py-3 text-right">Target in Amount (₹)</th>
                      <th className="py-3 text-center">Achievement in Qty</th>
                      <th className="py-3 text-right">Achievement in Amount (₹)</th>
                      <th className="py-3 text-right pr-3">Percent Achieved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">ABC (Amit Das)</td>
                      <td className="py-3 text-center">100</td>
                      <td className="py-3 text-right">₹25,000</td>
                      <td className="py-3 text-center text-amber-800 font-bold">50</td>
                      <td className="py-3 text-right">₹12,500</td>
                      <td className="py-3 text-right pr-3 text-emerald-700 font-bold">50.0%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">DEF (Deepak Das)</td>
                      <td className="py-3 text-center">200</td>
                      <td className="py-3 text-right">₹50,000</td>
                      <td className="py-3 text-center text-amber-800 font-bold">120</td>
                      <td className="py-3 text-right">₹30,000</td>
                      <td className="py-3 text-right pr-3 text-emerald-700 font-bold">60.0%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">GHI (Gauranga Das)</td>
                      <td className="py-3 text-center">150</td>
                      <td className="py-3 text-right">₹37,500</td>
                      <td className="py-3 text-center text-amber-800 font-bold">200</td>
                      <td className="py-3 text-right">₹50,000</td>
                      <td className="py-3 text-right pr-3 text-emerald-700 font-bold">133.3%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">XYZ (Yashodadan Das)</td>
                      <td className="py-3 text-center">500</td>
                      <td className="py-3 text-right">₹125,000</td>
                      <td className="py-3 text-center text-amber-800 font-bold">400</td>
                      <td className="py-3 text-right">₹100,000</td>
                      <td className="py-3 text-right pr-3 text-emerald-700 font-bold">80.0%</td>
                    </tr>

                    {/* TOTAL ROW */}
                    <tr className="bg-saffron-100/90 font-bold text-saffron-950 text-sm">
                      <td className="py-3 px-3 font-sans font-extrabold">TOTAL TARGET</td>
                      <td className="py-3 text-center font-bold">950</td>
                      <td className="py-3 text-right font-bold">₹237,500</td>
                      <td className="py-3 text-center text-amber-900 font-extrabold">770</td>
                      <td className="py-3 text-right font-bold">₹192,500</td>
                      <td className="py-3 text-right pr-3 text-emerald-800 font-extrabold">81.05%</td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </motion.div>
      </section>

      {/* ================= 5. CINEMATIC 5-PHOTO SANKIRTAN SHOWCASE ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-saffron-800 bg-saffron-100 px-3 py-1 rounded-full border border-saffron-300">
            Transcendental Heritage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-cinzel">
            Glimpses of ISKCON Sankirtan Movement
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Srila Prabhupada's vision brought to life across holy dhamas, temples, preaching centers, and street distribution worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {heroImages.map((img) => (
            <motion.div 
              key={img.id}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="group relative rounded-3xl overflow-hidden bg-slate-900 shadow-md hover:shadow-2xl transition-all duration-300 aspect-[4/5] flex flex-col justify-end p-5 border-2 border-amber-200/80 hover:border-saffron-500"
            >
              <img
                src={img.url}
                alt={img.title}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent pointer-events-none"></div>

              <div className="relative z-10 text-white space-y-1.5">
                <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                  {img.location}
                </span>
                <h4 className="text-sm font-bold font-cinzel line-clamp-2 text-white group-hover:text-amber-200 transition-colors">
                  {img.title}
                </h4>
                <p className="text-[11px] text-slate-300 line-clamp-2 italic font-serif">
                  {img.quote}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= 6. BRHAT MRDANGA TRANSCENDENTAL EXPERIENCE ================= */}
      <section className="py-20 bg-gradient-to-b from-[#F5F1E8] via-[#FAF8F5] to-white border-t border-amber-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Flame className="w-4 h-4 text-saffron-600" />
                <span>The Brhat Mrdanga</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 font-cinzel leading-tight">
                "The Great Drum That Resonates Across All Continents"
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Srila Bhaktisiddhanta Sarasvati Thakura and Srila Prabhupada taught that while an ordinary clay mrdanga can be heard for a few blocks, the printing press is the <strong>Brhat Mrdanga</strong> — reaching into every home, library, and heart across generations.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs space-y-1">
                  <div className="text-saffron-700 font-bold text-sm">Books Are The Basis</div>
                  <p className="text-xs text-slate-600">The transcendental authority of Srila Prabhupada's original Sanskrit purports.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs space-y-1">
                  <div className="text-saffron-700 font-bold text-sm">Preaching Is The Essence</div>
                  <p className="text-xs text-slate-600">Distributing love of Godhead to every town and village across Bharat.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs space-y-1">
                  <div className="text-saffron-700 font-bold text-sm">Utility Is The Principle</div>
                  <p className="text-xs text-slate-600">Employing modern software & technology exclusively in Krishna's service.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs space-y-1">
                  <div className="text-saffron-700 font-bold text-sm">Purity Is The Force</div>
                  <p className="text-xs text-slate-600">Transparent accounting where every rupee and book is respectfully logged.</p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/quotes"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-sm shadow-md shadow-saffron-600/30 hover:scale-105 transition-all"
                >
                  <span>Explore All Prabhupada Quotes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Card: Srila Prabhupada Sacred Portrait */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl p-3 bg-gradient-to-br from-amber-200 via-saffron-300 to-amber-500 shadow-2xl">
                <div className="relative h-96 rounded-2xl overflow-hidden bg-slate-900">
                  <img
                    src="/images/prabhupada.jpg"
                    alt="Srila Prabhupada"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                  
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-200 text-slate-900 shadow-lg">
                    <span className="text-[10px] font-bold text-saffron-800 uppercase tracking-widest block">Founder-Acharya</span>
                    <h4 className="text-base font-bold font-cinzel">His Divine Grace A.C. Bhaktivedanta Swami Prabhupada</h4>
                    <p className="text-xs text-slate-500 italic mt-0.5 font-serif">"Distribute books, distribute books, distribute books."</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= 7. ULTRA-LUXURY CALL TO ACTION ================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="p-10 sm:p-14 rounded-3xl bg-gradient-to-br from-amber-500 via-saffron-600 to-amber-700 text-white shadow-2xl relative overflow-hidden"
        >
          {/* Subtle light pulse glow inside */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-100 px-3.5 py-1.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-xs">
              Srila Prabhupada Marathon 2026
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-cinzel leading-tight">
              Begin Your Transcendental Book Distribution Seva
            </h2>
            <p className="text-sm sm:text-base text-amber-100 max-w-xl mx-auto leading-relaxed">
              Every single Bhagavad Gita placed in someone's hands changes the destiny of that soul forever. Access your assigned portal today.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-4">
              <Link
                to="/login"
                className="px-8 py-4 rounded-xl bg-white text-saffron-900 hover:bg-amber-50 font-extrabold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Launch Your Dashboard</span>
                <ArrowRight className="w-4 h-4 text-saffron-700" />
              </Link>
              <Link
                to="/books"
                className="px-8 py-4 rounded-xl bg-amber-900/40 text-white hover:bg-amber-900/60 border border-white/30 text-sm font-bold transition-all"
              >
                View BBT Literature
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

    </div>
  );
}
