import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Filter, Check, Award, BookMarked, Globe2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';

export default function BooksPage() {
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = [
    { id: 'ALL', label: 'All Literature' },
    { id: 'BG', label: 'Bhagavad Gita' },
    { id: 'KRISHNA', label: 'Krishna Book' },
    { id: 'MAHA', label: 'Maha Big Books (SB & CC)' },
    { id: 'SMALL', label: 'Small Books' },
  ];

  const booksList = [
    {
      id: 1,
      category: 'BG',
      title: 'Bhagavad Gita As It Is (Hindi)',
      sanskrit: 'श्रीमद्भगवद्गीता यथारूप',
      author: 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada',
      sankirtanPoints: 2,
      basePrice: 250,
      badge: 'Bestseller Marathon Book',
      languages: ['Hindi'],
      pages: 944,
      desc: 'The timeless spiritual classic with original Sanskrit text, Roman transliteration, word-for-word synonyms, translation, and elaborate purports by Srila Prabhupada.',
      color: 'from-amber-500 to-saffron-600',
    },
    {
      id: 2,
      category: 'BG',
      title: 'Bhagavad Gita As It Is (English)',
      sanskrit: 'Bhagavad-gītā As It Is',
      author: 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada',
      sankirtanPoints: 2,
      basePrice: 250,
      badge: 'Global Edition',
      languages: ['English'],
      pages: 944,
      desc: 'The definitive edition of the Gita distributed in millions of copies worldwide across universities, corporate hubs, and homes.',
      color: 'from-saffron-500 to-red-600',
    },
    {
      id: 3,
      category: 'BG',
      title: 'Bhagavad Gita (Regional Languages)',
      sanskrit: 'श्रीमद्भगवद्गीता (प्रांतीय भाषाएँ)',
      author: 'BBT Authorized Translations',
      sankirtanPoints: 2,
      basePrice: 250,
      badge: 'Multilingual',
      languages: ['Bengali', 'Gujarati', 'Marathi', 'Tamil', 'Telugu', 'Odia'],
      pages: 900,
      desc: 'Available in all major regional languages of Bharat, allowing devotees to preach in regional mother tongues effectively.',
      color: 'from-orange-500 to-amber-600',
    },
    {
      id: 4,
      category: 'KRISHNA',
      title: 'Krishna: The Supreme Personality of Godhead',
      sanskrit: 'कृष्ण: पूर्ण पुरुषोत्तम भगवान',
      author: 'Srila Prabhupada',
      sankirtanPoints: 2,
      basePrice: 400,
      badge: 'Summary of 10th Canto',
      languages: ['Hindi', 'English'],
      pages: 750,
      desc: 'A vivid summary study of the Tenth Canto of Srimad Bhagavatam depicting the transcendental pastimes of Lord Sri Krishna in Vrindavan, Mathura, and Dvaraka.',
      color: 'from-blue-600 to-indigo-700',
    },
    {
      id: 5,
      category: 'MAHA',
      title: 'Srimad Bhagavatam (Full Set)',
      sanskrit: 'श्रीमद्भागवतम् (द्वादश स्कन्ध)',
      author: 'Srila Prabhupada & Disciples',
      sankirtanPoints: 36,
      basePrice: 12000,
      badge: 'The Amala Purana',
      languages: ['Hindi', 'English', 'Bengali'],
      pages: 18000,
      desc: 'The post-graduate study of spiritual science. Complete 18-volume masterwork that purifies any home where it is placed and revered.',
      color: 'from-purple-600 to-pink-700',
    },
    {
      id: 6,
      category: 'MAHA',
      title: 'Sri Caitanya-caritamrta (Full Set)',
      sanskrit: 'श्री चैतन्य-चरितामृत',
      author: 'Srila Krishnadasa Kaviraja Goswami / Srila Prabhupada',
      sankirtanPoints: 18,
      basePrice: 6500,
      badge: 'Gaudiya Vaisnava Jewel',
      languages: ['Hindi', 'English', 'Bengali'],
      pages: 9000,
      desc: 'The authorized biographical and philosophical nectar of Sri Caitanya Mahaprabhu, revealing the highest mellows of divine love.',
      color: 'from-emerald-600 to-teal-700',
    },
    {
      id: 7,
      category: 'SMALL',
      title: 'The Science of Self-Realization (SSR)',
      sanskrit: 'आत्म-साक्षात्कार का विज्ञान',
      author: 'Srila Prabhupada',
      sankirtanPoints: 1,
      basePrice: 150,
      badge: 'Medium Book',
      languages: ['Hindi', 'English'],
      pages: 360,
      desc: 'Interviews, lectures, and essays presenting how the timeless Vedic wisdom solves all modern social, political, and spiritual problems.',
      color: 'from-yellow-500 to-amber-600',
    },
    {
      id: 8,
      category: 'SMALL',
      title: 'Small Books Collection (Pack of 4)',
      sanskrit: 'लघु ग्रंथावली',
      author: 'Srila Prabhupada',
      sankirtanPoints: 1,
      basePrice: 100,
      badge: 'Street Sankirtan Special',
      languages: ['Hindi', 'English'],
      pages: 240,
      desc: 'Includes Beyond Birth & Death, Perfection of Yoga, Easy Journey to Other Planets, and Raja-Vidya. Perfect for introducing spiritual seekers on streets.',
      color: 'from-rose-500 to-red-600',
    },
  ];

  const filteredBooks = selectedCategory === 'ALL'
    ? booksList
    : booksList.filter(b => b.category === selectedCategory);

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* Dedicated Page Hero with Bhagavad Gita & Zoom-In Animation (No Blur) */}
      <PageHero
        badge="Bhaktivedanta Book Trust (BBT)"
        title="Transcendental Literature Catalog"
        subtitle="Authorized editions of His Divine Grace A.C. Bhaktivedanta Swami Prabhupada. Every book carries the potency to liberate human society from the ocean of material existence."
        image="/images/gita-cover.png"
        imageAlt="Bhagavad Gita As It Is"
        tagline="Bhagavad Gita As It Is"
      >
        <div className="pt-2 flex items-center gap-3">
          <Link
            to="/login?role=devotee"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-semibold text-xs sm:text-sm hover:scale-105 transition-all shadow-md shadow-saffron-600/30"
          >
            <BookOpen className="w-4 h-4" />
            <span>Log Daily Book Entry</span>
          </Link>
          <span className="text-xs text-slate-500 font-medium">Over 500+ Million BBT Books Distributed</span>
        </div>
      </PageHero>

      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {categories.map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                selectedCategory === tab.id
                  ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/25 border border-saffron-500 scale-105'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-amber-50 border border-amber-200/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredBooks.map(book => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="p-6 rounded-2xl bg-white border border-amber-200/80 hover:border-saffron-400 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group flex flex-col justify-between shadow-xs"
            >
              <div>
                {/* Category Badge & Points */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-saffron-800 px-2 py-0.5 rounded bg-saffron-100 border border-saffron-300">
                    {book.badge}
                  </span>
                  <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>{book.sankirtanPoints} Pt</span>
                  </span>
                </div>

                {/* Title & Sanskrit */}
                <h3 className="text-base font-bold text-slate-900 group-hover:text-saffron-600 transition-colors font-cinzel line-clamp-2">
                  {book.title}
                </h3>
                <p className="text-xs text-amber-800 font-serif italic mb-3 font-medium">{book.sanskrit}</p>

                {/* Description */}
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                  {book.desc}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                {/* Languages available */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                  <Globe2 className="w-3.5 h-3.5 text-saffron-600" />
                  <span className="line-clamp-1">{book.languages.join(', ')}</span>
                </div>

                {/* Price & Devotee Action */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Base Laxmi</span>
                    <span className="text-sm font-extrabold text-slate-900">₹{book.basePrice.toLocaleString()}</span>
                  </div>
                  <Link
                    to="/login?role=devotee"
                    className="text-xs text-saffron-700 font-semibold group-hover:underline flex items-center gap-0.5"
                  >
                    <span>Log Score</span>
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Book Distribution Significance Callout */}
        <div className="p-8 rounded-3xl bg-amber-50/90 border border-amber-300/80 text-center max-w-4xl mx-auto space-y-4 shadow-xs">
          <Sparkles className="w-8 h-8 text-amber-600 mx-auto" />
          <h3 className="text-2xl font-bold text-slate-900 font-cinzel">
            "These books are not just pages; they are Krishna Himself."
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl mx-auto">
            Whenever someone takes a Bhagavad Gita or Srimad Bhagavatam into their home, their spiritual journey begins. That is why our book distribution is the highest welfare work for all living beings.
          </p>
        </div>

      </div>
    </div>
  );
}
