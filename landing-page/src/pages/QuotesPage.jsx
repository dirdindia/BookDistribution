import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Quote, Search, BookOpen, Heart, Share2, Copy, Check } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function QuotesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const quotes = [
    {
      id: 1,
      quote: "If you sell one book, that will make a permanent impression on the reader... There is no literature throughout the whole world like Srimad-Bhagavatam and Bhagavad-gita.",
      source: "Letter to Bhargava dasa, May 29, 1974",
      topic: "Permanence",
      highlight: true
    },
    {
      id: 2,
      quote: "Our printing of books is our life. So go on printing and distributing as much as possible. This is the real preaching work.",
      source: "Letter to Jayadvaita dasa, November 27, 1971",
      topic: "Life Force",
      highlight: true
    },
    {
      id: 3,
      quote: "Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force.",
      source: "Srila Prabhupada's Four Cardinal Principles",
      topic: "Foundational Pillar",
      highlight: false
    },
    {
      id: 4,
      quote: "Whenever a book is given to someone, even if he does not read it immediately, it stays in his home. Someday, someone in that house will open it and become liberated.",
      source: "Arrival Address, San Francisco, 1975",
      topic: "Transcendental Seed",
      highlight: false
    },
    {
      id: 5,
      quote: "Book distribution is my life and soul. When I hear that my books are being distributed in huge quantities, I become very happy.",
      source: "Letter to Ramesvara dasa, January 9, 1973",
      topic: "Prabhupada's Pleasure",
      highlight: true
    },
    {
      id: 6,
      quote: "You have all done so well, now double it! Krishna will give you all intelligence and strength.",
      source: "Marathon Telegram to Sankirtan Parties, December 1974",
      topic: "Double It!",
      highlight: false
    },
    {
      id: 7,
      quote: "This book distribution is the greatest welfare work for humanity. Anyone who reads our books will become Krishna conscious, without any doubt.",
      source: "Morning Walk Conversation, Mayapur, 1976",
      topic: "Highest Welfare",
      highlight: false
    },
    {
      id: 8,
      quote: "An ordinary mrdanga can be heard for a few blocks, but the printing press can be heard all over the world. This is the Brhat Mrdanga.",
      source: "Purport to Sri Caitanya-caritamrta",
      topic: "Brhat Mrdanga",
      highlight: true
    },
  ];

  const handleCopy = (id, text, source) => {
    navigator.clipboard.writeText(`"${text}" — ${source}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredQuotes = quotes.filter(q => 
    q.quote.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.topic.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* Dedicated Page Hero with Srila Prabhupada Portrait & Zoom Animation (No Blur) */}
      <PageHero
        badge="Transcendental Inspiration"
        title="Srila Prabhupada on Book Distribution"
        subtitle="Nectarean quotes, personal letters, and instructions from His Divine Grace on why distributing books is the most pleasing service to Sri Sri Radha and Krishna."
        image="/images/prabhupada.jpg"
        imageAlt="His Divine Grace A.C. Bhaktivedanta Swami Prabhupada"
        tagline="Founder-Acharya of ISKCON"
      >
        <div className="pt-1 flex items-center gap-3">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            "Books are the Basis"
          </span>
          <span className="text-xs text-slate-500 font-medium">Over 80+ Letters on Sankirtan</span>
        </div>
      </PageHero>

      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search quotes by keyword, topic, or letter..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-amber-200/90 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-saffron-500 transition-colors shadow-xs"
          />
        </div>

        {/* Quotes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredQuotes.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 relative flex flex-col justify-between ${
                item.highlight
                  ? 'bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-white border-saffron-300 shadow-md shadow-saffron-900/5'
                  : 'bg-white border-amber-200/70 hover:border-amber-300 shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold text-saffron-800 px-2.5 py-0.5 rounded-full bg-saffron-100 border border-saffron-300 uppercase tracking-wide">
                    {item.topic}
                  </span>
                  <button
                    onClick={() => handleCopy(item.id, item.quote, item.source)}
                    className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 rounded-lg hover:bg-amber-100/50"
                    title="Copy quote"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <Quote className="w-8 h-8 text-saffron-500/40 mb-3" />
                
                <blockquote className="text-sm sm:text-base text-slate-800 font-serif leading-relaxed italic mb-4">
                  "{item.quote}"
                </blockquote>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-amber-900 font-cinzel">
                  — {item.source}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Founder-Acharya: International Society for Krishna Consciousness</p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
}
