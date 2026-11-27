import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Flame, TrendingUp, MapPin, Building, Users } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState('TEMPLES');

  const topTemples = [
    { rank: 1, name: 'ISKCON Delhi (Glory of India)', location: 'Delhi NCR', targetQty: 150000, achievedQty: 132450, laxmi: 33112500, percent: 88.3 },
    { rank: 2, name: 'ISKCON Mayapur (Chandradoya Mandir)', location: 'West Bengal', targetQty: 180000, achievedQty: 151200, laxmi: 37800000, percent: 84.0 },
    { rank: 3, name: 'ISKCON Mumbai (Chowpatty)', location: 'Mumbai Metro', targetQty: 120000, achievedQty: 104500, laxmi: 26125000, percent: 87.1 },
    { rank: 4, name: 'ISKCON Ahmedabad (Hare Krishna Mandir)', location: 'Gujarat', targetQty: 90000, achievedQty: 79200, laxmi: 19800000, percent: 88.0 },
    { rank: 5, name: 'ISKCON Vrindavan (Krishna Balaram Mandir)', location: 'Vrindavan', targetQty: 100000, achievedQty: 85600, laxmi: 21400000, percent: 85.6 },
    { rank: 6, name: 'ISKCON Noida', location: 'Delhi NCR', targetQty: 75000, achievedQty: 62400, laxmi: 15600000, percent: 83.2 },
    { rank: 7, name: 'ISKCON Pune (NVCC)', location: 'Maharashtra', targetQty: 85000, achievedQty: 68900, laxmi: 17225000, percent: 81.1 },
  ];

  const topCenters = [
    { rank: 1, name: 'BACE Center #1 (Laxmi Nagar)', temple: 'ISKCON Delhi', category: 'BACE', targetQty: 5000, achievedQty: 4620, laxmi: 1155000, percent: 92.4 },
    { rank: 2, name: 'IYF South Campus Hub', temple: 'ISKCON Delhi', category: 'IYF', targetQty: 6000, achievedQty: 5340, laxmi: 1335000, percent: 89.0 },
    { rank: 3, name: 'Bhakti Vriksha Rohini Sector 9', temple: 'ISKCON Rohini', category: 'Congregation', targetQty: 4000, achievedQty: 3680, laxmi: 920000, percent: 92.0 },
    { rank: 4, name: 'BACE Center #4 (Patel Nagar)', temple: 'ISKCON Punjabi Bagh', category: 'BACE', targetQty: 4500, achievedQty: 3950, laxmi: 987500, percent: 87.8 },
    { rank: 5, name: 'Temple Brahmachari Ashram Party', temple: 'ISKCON Chowpatty', category: 'Temple', targetQty: 12000, achievedQty: 11200, laxmi: 2800000, percent: 93.3 },
  ];

  const topDevotees = [
    { rank: 1, spiritualName: 'Radhavallabh Das', guide: 'HH Gopal Krishna Goswami', center: 'BACE Center 1', temple: 'ISKCON Delhi', achievedQty: 780, targetQty: 600, percent: 130.0 },
    { rank: 2, spiritualName: 'Sundar Nimai Das', guide: 'HH Lokanath Swami', center: 'IYF North Hub', temple: 'ISKCON Delhi', achievedQty: 690, targetQty: 550, percent: 125.4 },
    { rank: 3, spiritualName: 'Gauranga Prema Das', guide: 'HH Radhanath Swami', center: 'Youth BACE 3', temple: 'ISKCON Chowpatty', achievedQty: 640, targetQty: 500, percent: 128.0 },
    { rank: 4, spiritualName: 'Bhakta Deepak Sharma', guide: 'HG Sundar Gopal Das', center: 'BACE Center 4', temple: 'ISKCON Noida', achievedQty: 580, targetQty: 500, percent: 116.0 },
    { rank: 5, spiritualName: 'Achyuta Govinda Das', guide: 'HH Bhakti Charu Swami', center: 'Congregation Zone 2', temple: 'ISKCON Mayapur', achievedQty: 540, targetQty: 450, percent: 120.0 },
  ];

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* Dedicated Page Hero with Harinam Sankirtan Image & Zoom Animation (No Blur) */}
      <PageHero
        badge="Annual Gita Marathon Live"
        title="National Marathon Leaderboard"
        subtitle="Celebrating the sincere transcendental service of temples, preaching centers, and sankirtan warriors across Bharat distributing transcendental knowledge."
        image="/images/harinam-sankirtan.jpg"
        imageAlt="Harinam & Book Distribution Sankirtan"
        tagline="Live Marathon Rankings"
      >
        <div className="pt-1 flex items-center gap-4 text-xs font-semibold text-slate-600">
          <span className="flex items-center gap-1.5 text-amber-800">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>108+ Participating Temples</span>
          </span>
          <span className="flex items-center gap-1.5 text-emerald-700">
            <Flame className="w-4 h-4 text-saffron-600" />
            <span>1.48 Million Books Distributed</span>
          </span>
        </div>
      </PageHero>

      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        {/* Tabs */}
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setActiveTab('TEMPLES')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'TEMPLES'
                ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/30 border border-saffron-500'
                : 'bg-white text-slate-700 hover:text-slate-900 border border-amber-200/80 hover:bg-amber-50'
            }`}
          >
            Top ISKCON Temples
          </button>
          <button
            onClick={() => setActiveTab('CENTERS')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'CENTERS'
                ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/30 border border-saffron-500'
                : 'bg-white text-slate-700 hover:text-slate-900 border border-amber-200/80 hover:bg-amber-50'
            }`}
          >
            Top Centers & BACEs
          </button>
          <button
            onClick={() => setActiveTab('DEVOTEES')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'DEVOTEES'
                ? 'bg-gradient-to-r from-saffron-600 to-amber-600 text-white shadow-md shadow-saffron-600/30 border border-saffron-500'
                : 'bg-white text-slate-700 hover:text-slate-900 border border-amber-200/80 hover:bg-amber-50'
            }`}
          >
            Top Sankirtan Warriors
          </button>
        </div>

        {/* Leaderboard Table Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-amber-200/90 shadow-xl">
          
          {/* Table 1: Temples */}
          {activeTab === 'TEMPLES' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 pb-3 text-xs uppercase tracking-wider font-cinzel">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Temple Name</th>
                    <th className="py-3 px-3">Location</th>
                    <th className="py-3 px-3 text-center">Target (Qty)</th>
                    <th className="py-3 px-3 text-center">Achieved (Qty)</th>
                    <th className="py-3 px-3 text-right">Laxmi (₹)</th>
                    <th className="py-3 px-3 text-right pr-2">% Achieved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                  {topTemples.map((temple) => (
                    <tr key={temple.rank} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-3.5 px-3">
                        {temple.rank === 1 && <span className="inline-flex items-center gap-1 text-amber-600 font-bold"><Trophy className="w-4 h-4 text-amber-500" /> #1</span>}
                        {temple.rank === 2 && <span className="inline-flex items-center gap-1 text-slate-600 font-bold"><Medal className="w-4 h-4 text-slate-400" /> #2</span>}
                        {temple.rank === 3 && <span className="inline-flex items-center gap-1 text-amber-800 font-bold"><Award className="w-4 h-4 text-amber-700" /> #3</span>}
                        {temple.rank > 3 && <span className="text-slate-500 font-semibold">#{temple.rank}</span>}
                      </td>
                      <td className="py-3.5 px-3 font-sans font-bold text-slate-900">{temple.name}</td>
                      <td className="py-3.5 px-3 font-sans text-slate-600">{temple.location}</td>
                      <td className="py-3.5 px-3 text-center text-slate-600">{temple.targetQty.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-center text-amber-800 font-bold">{temple.achievedQty.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-right text-slate-700 font-semibold">₹{temple.laxmi.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-right pr-2 text-emerald-700 font-bold">{temple.percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table 2: Centers */}
          {activeTab === 'CENTERS' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 pb-3 text-xs uppercase tracking-wider font-cinzel">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Center Name</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Temple</th>
                    <th className="py-3 px-3 text-center">Target (Qty)</th>
                    <th className="py-3 px-3 text-center">Achieved (Qty)</th>
                    <th className="py-3 px-3 text-right pr-2">% Achieved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                  {topCenters.map((c) => (
                    <tr key={c.rank} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-saffron-700">#{c.rank}</td>
                      <td className="py-3.5 px-3 font-sans font-bold text-slate-900">{c.name}</td>
                      <td className="py-3.5 px-3 font-sans">
                        <span className="px-2 py-0.5 rounded text-xs bg-saffron-100 text-saffron-800 border border-saffron-300 font-medium">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-sans text-slate-600">{c.temple}</td>
                      <td className="py-3.5 px-3 text-center text-slate-600">{c.targetQty.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-center text-amber-800 font-bold">{c.achievedQty.toLocaleString()}</td>
                      <td className="py-3.5 px-3 text-right pr-2 text-emerald-700 font-bold">{c.percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table 3: Devotees */}
          {activeTab === 'DEVOTEES' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 pb-3 text-xs uppercase tracking-wider font-cinzel">
                    <th className="py-3 px-3">Rank</th>
                    <th className="py-3 px-3">Devotee Spiritual Name</th>
                    <th className="py-3 px-3">Spiritual Guide</th>
                    <th className="py-3 px-3">Center / Temple</th>
                    <th className="py-3 px-3 text-center">Target</th>
                    <th className="py-3 px-3 text-center">Achieved Books</th>
                    <th className="py-3 px-3 text-right pr-2">% Achieved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                  {topDevotees.map((d) => (
                    <tr key={d.rank} className="hover:bg-amber-50/50 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-saffron-700">#{d.rank}</td>
                      <td className="py-3.5 px-3 font-sans font-bold text-slate-900">{d.spiritualName}</td>
                      <td className="py-3.5 px-3 font-sans text-amber-800 italic text-xs font-medium">{d.guide}</td>
                      <td className="py-3.5 px-3 font-sans text-slate-600">{d.center} ({d.temple})</td>
                      <td className="py-3.5 px-3 text-center text-slate-600">{d.targetQty}</td>
                      <td className="py-3.5 px-3 text-center text-amber-800 font-bold">{d.achievedQty}</td>
                      <td className="py-3.5 px-3 text-right pr-2 text-emerald-700 font-bold">{d.percent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
