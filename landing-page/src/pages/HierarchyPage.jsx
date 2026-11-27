import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Building2, 
  FolderGit2, 
  MapPin, 
  UserCheck, 
  CheckCircle2, 
  ArrowDown, 
  ArrowUp,
  MessageSquare, 
  Target, 
  ChevronRight,
  Database
} from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function HierarchyPage() {
  const [activeTab, setActiveTab] = useState(0);

  const hierarchyLevels = [
    {
      id: 0,
      role: 'Super Master Admin',
      level: 'Level 0 (National / Global HQ)',
      badge: 'Apex Directorate',
      color: 'from-amber-500 to-saffron-600',
      icon: Shield,
      summary: 'Manages geographical locations, adds actual ISKCON Temples, and controls the national master campaign.',
      responsibilities: [
        'Geographical Location Management (Delhi NCR, Mumbai, Mayapur, Vrindavan, Bangalore, etc.)',
        'Add & Configure Actual ISKCON Temples under locations (e.g. 12 temples in Delhi NCR)',
        'Create & provision Temple Super Master Admin credentials',
        'Set pan-India Annual / Marathon master targets & book pricing catalog',
        'National aggregated real-time leaderboards & city/zone comparative analytics',
        'Broadcast central circulars, guidance, and urgent Sankirtan alerts',
      ],
      targetsAssignedTo: 'Temple Super Master Admins (Actual Temples)',
      remarksChannel: 'Broadcast to All Temples or Specific Temple Presidents',
      demoLoginRole: 'super_admin'
    },
    {
      id: 1,
      role: 'Temple Super Master Admin',
      level: 'Level 1 (Actual Temple)',
      badge: 'Temple President / Sankirtan Head',
      color: 'from-saffron-500 to-red-600',
      icon: Building2,
      summary: 'Represents an actual ISKCON temple (e.g. ISKCON Delhi Glory of India) and organizes preaching wings.',
      responsibilities: [
        'Manage Temple profile, location binding, and contact details',
        'Create preaching categories under the temple (BACE, IYF, Congregation, Temple Devotees)',
        'Assign Category Master Admin logins for each wing',
        'Distribute temple-level book quota (Qty & ₹ Amount) across categories',
        'Monitor real-time category performance and center drill-down reports',
        'Send remarks, congratulations, and corrective guidance to Category Heads',
      ],
      targetsAssignedTo: 'Category Master Admins (BACE, IYF, Congregation)',
      remarksChannel: 'Category Heads & Temple-wide Incharges',
      demoLoginRole: 'temple_admin'
    },
    {
      id: 2,
      role: 'Category Master Admin',
      level: 'Level 2 (Preaching Category / Wing)',
      badge: 'Wing Coordinator',
      color: 'from-orange-500 to-amber-600',
      icon: FolderGit2,
      summary: 'Coordinates a specific preaching category under a temple (e.g., BACE with 16 centers, IYF with 12 centers).',
      responsibilities: [
        'Add and manage multiple centers under their category (e.g. BACE 1 to BACE 16)',
        'Assign Center Incharge logins and record mentor/guide details',
        'Divide the category book target among all center incharges (Qty & ₹)',
        'Track center-wise ranking, daily roll-up velocity, and milestone completion',
        'Send remarks, feedback, and inventory advice to Center Incharges',
      ],
      targetsAssignedTo: 'Center Incharges (Individual Centers)',
      remarksChannel: 'Center Incharges under their category',
      demoLoginRole: 'category_admin'
    },
    {
      id: 3,
      role: 'Center Incharge',
      level: 'Level 3 (Local Center / BACE Incharge)',
      badge: 'Center Leader',
      color: 'from-yellow-500 to-saffron-600',
      icon: MapPin,
      summary: 'Manages a specific center, registers devotees, sets individual targets, and verifies daily reports.',
      responsibilities: [
        'Register devotees in this center with material & spiritual names and spiritual guide',
        'Assign individual book distribution targets (Qty & ₹) to each devotee',
        'Consolidated SRS table showing: Devotee Name | Target Qty | Target ₹ | Achieved Qty | Achieved ₹ | % Achieved',
        'Review and approve daily devotee distribution logs',
        'Send personalized remarks, encouragement, and daily inspiration to devotees',
      ],
      targetsAssignedTo: 'Individual Devotees associated with this center',
      remarksChannel: 'Devotees under their Center',
      demoLoginRole: 'center_incharge'
    },
    {
      id: 4,
      role: 'Frontline Devotee',
      level: 'Level 4 (Sankirtan Distributor)',
      badge: 'Sankirtan Warrior',
      color: 'from-emerald-500 to-teal-600',
      icon: UserCheck,
      summary: 'The transcendental frontline warrior distributing books and logging daily transcendental scores.',
      responsibilities: [
        'Personal profile header: Material Name, Spiritual Name, Spiritual Guide, Center, Temple, Location',
        'Daily Book Distribution entry: BG Hindi, BG English, Krishna Book, Other Books, Qty, Amount (₹), Location',
        'Personal real-time scorecard table: Target in Qty, Target in ₹, Achievement in Qty, Achievement in ₹, % Achieved',
        'Receive remarks and motivational guidance from Center Incharge & Temple Leaders',
        'Earn marathon badges, milestone certificates, and spiritual inspiration',
      ],
      targetsAssignedTo: 'None (Receives targets and fills daily achievement)',
      remarksChannel: 'Adds field notes with daily book logs',
      demoLoginRole: 'devotee'
    },
  ];

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* Dedicated Page Hero with ISKCON Temple Image & Zoom Animation (No Blur) */}
      <PageHero
        badge="Architecture & Governance"
        title="5-Tier Preaching & Distribution Hierarchy"
        subtitle="A transparent national chain of custody: From national direction down to local devotees distributing on streets, every single book rolls up seamlessly in real time."
        image="/images/iskcon-temple-facade.jpg"
        imageAlt="ISKCON Temple Architecture"
        tagline="Transparent 5-Tier Rollup"
      >
        <div className="pt-2 flex items-center gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-semibold text-xs sm:text-sm hover:scale-105 transition-all shadow-md shadow-saffron-600/30"
          >
            <span>Test Role Portals</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
          <span className="text-xs text-slate-500 font-medium">Click on any level below to inspect capabilities</span>
        </div>
      </PageHero>

      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        
        {/* Visual Data Flow Diagram */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-amber-200/80 shadow-md">
          <h3 className="text-center text-sm font-bold uppercase tracking-wider text-amber-900 mb-8 font-cinzel">
            Two-Way Flow: Target Cascade (Top-Down) & Data Rollup (Bottom-Up)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {hierarchyLevels.map((lvl, index) => {
              const Icon = lvl.icon;
              const isSelected = activeTab === index;
              return (
                <div
                  key={lvl.id}
                  onClick={() => setActiveTab(index)}
                  className={`cursor-pointer p-5 rounded-2xl border transition-all duration-300 text-center relative flex flex-col justify-between ${
                    isSelected
                      ? 'bg-amber-50/80 border-saffron-500 shadow-md shadow-saffron-500/15 scale-[1.03] ring-1 ring-saffron-400'
                      : 'bg-[#FDFBF7] border-amber-200/70 hover:border-amber-300 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-br ${lvl.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold text-saffron-700 block mb-1">
                      {lvl.level.split(' ')[0]} {lvl.level.split(' ')[1]}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mb-1 font-cinzel">{lvl.role}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{lvl.badge}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] text-amber-800 font-semibold">
                    {isSelected ? '✓ Viewing Details' : 'Click to inspect'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Level Deep Dive Card */}
        {(() => {
          const selected = hierarchyLevels[activeTab];
          const Icon = selected.icon;
          return (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="p-8 sm:p-10 rounded-3xl bg-white border border-amber-200/90 shadow-xl relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selected.color} flex items-center justify-center text-white shadow-lg`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-800 font-bold border border-saffron-300">
                        {selected.level}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">({selected.badge})</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
                      {selected.role}
                    </h2>
                  </div>
                </div>

                <Link
                  to={`/login?role=${selected.demoLoginRole}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-semibold text-xs sm:text-sm hover:scale-105 transition-all shadow-md shadow-saffron-600/30"
                >
                  <span>Launch {selected.role} Demo</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Content Body */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8">
                
                {/* Responsibilities list */}
                <div className="lg:col-span-2 space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2 font-cinzel">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Key System Capabilities & Workflows</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {selected.responsibilities.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-[#FDFBF7] border border-amber-200/70 flex items-start gap-2.5 shadow-xs">
                        <span className="w-2 h-2 rounded-full bg-saffron-600 mt-1.5 flex-shrink-0"></span>
                        <p className="text-xs text-slate-700 leading-relaxed font-medium">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Cascade & Remarks Summary */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2 font-cinzel">
                    <Target className="w-4 h-4 text-saffron-600" />
                    <span>Target & Communication Links</span>
                  </h4>

                  <div className="p-4 rounded-xl bg-[#FDFBF7] border border-amber-200/80 space-y-3 shadow-xs">
                    <div>
                      <span className="text-[11px] text-slate-500 font-semibold block">Target Allocation Target:</span>
                      <span className="text-xs font-bold text-saffron-800">{selected.targetsAssignedTo}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 font-semibold block">Remarks & Messaging Channel:</span>
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mt-0.5">
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{selected.remarksChannel}</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/90 text-xs text-amber-950 leading-relaxed italic">
                    "Srila Prabhupada instructed that every devotee in our movement should participate in the distribution of transcendental literature."
                  </div>
                </div>

              </div>
            </motion.div>
          );
        })()}

        {/* SRS Real-Time Consolidation Tables Showcase */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-800">Exact SRS Specifications</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-cinzel">
              Standard Format at Devotee & Center Levels
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              These exact tables are rendered inside the authenticated portals for effortless daily recording and consolidated monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Devotee Login Format */}
            <div className="p-6 rounded-2xl bg-white border border-amber-200/90 space-y-4 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold text-saffron-800 uppercase tracking-wide">Format: Devotees Login</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-saffron-100 text-saffron-800 font-semibold">Level 4</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-amber-50/70 p-3 rounded-xl border border-amber-200/70">
                <div><span className="text-slate-500 font-medium">Material Name:</span> Rahul Sharma</div>
                <div><span className="text-slate-500 font-medium">Spiritual Name:</span> Radhavallabh Das</div>
                <div><span className="text-slate-500 font-medium">Spiritual Guide:</span> HH Gopal Krishna Goswami</div>
                <div><span className="text-slate-500 font-medium">Center Name:</span> BACE Center 3</div>
                <div><span className="text-slate-500 font-medium">Temple Name:</span> ISKCON Delhi (EOK)</div>
                <div><span className="text-slate-500 font-medium">Location:</span> Delhi NCR</div>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left font-mono">
                  <thead>
                    <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 text-[11px]">
                      <th className="py-2 px-2">Type of Book</th>
                      <th className="py-2 text-center">Target Qty</th>
                      <th className="py-2 text-right">Target ₹</th>
                      <th className="py-2 text-center">Achieved Qty</th>
                      <th className="py-2 text-right">Achieved ₹</th>
                      <th className="py-2 text-right pr-2">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">BG Hindi</td>
                      <td className="py-2 text-center">200</td>
                      <td className="py-2 text-right">₹50,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">120</td>
                      <td className="py-2 text-right">₹30,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">60%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">BG English</td>
                      <td className="py-2 text-center">100</td>
                      <td className="py-2 text-right">₹25,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">75</td>
                      <td className="py-2 text-right">₹18,750</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">75%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">Krishna Book</td>
                      <td className="py-2 text-center">50</td>
                      <td className="py-2 text-right">₹20,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">30</td>
                      <td className="py-2 text-right">₹12,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">60%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">Other Books</td>
                      <td className="py-2 text-center">100</td>
                      <td className="py-2 text-right">₹10,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">110</td>
                      <td className="py-2 text-right">₹11,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">110%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Center Incharge Format */}
            <div className="p-6 rounded-2xl bg-white border border-amber-200/90 space-y-4 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold text-saffron-800 uppercase tracking-wide">Format: Center Incharge Login</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-saffron-100 text-saffron-800 font-semibold">Level 3</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-amber-50/70 p-3 rounded-xl border border-amber-200/70">
                <div><span className="text-slate-500 font-medium">Center Name:</span> BACE Center 1</div>
                <div><span className="text-slate-500 font-medium">Incharge Name:</span> Govinda Das</div>
                <div><span className="text-slate-500 font-medium">Spiritual Guide:</span> HG Sundar Gopal Das</div>
                <div><span className="text-slate-500 font-medium">Temple Name:</span> ISKCON Delhi</div>
                <div className="col-span-2"><span className="text-slate-500 font-medium">Location:</span> Delhi NCR</div>
              </div>

              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left font-mono">
                  <thead>
                    <tr className="text-slate-600 border-b border-slate-200 bg-slate-50/80 text-[11px]">
                      <th className="py-2 px-2">Devotee Name</th>
                      <th className="py-2 text-center">Target Qty</th>
                      <th className="py-2 text-right">Target ₹</th>
                      <th className="py-2 text-center">Achieved Qty</th>
                      <th className="py-2 text-right">Achieved ₹</th>
                      <th className="py-2 text-right pr-2">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">ABC (Amit Das)</td>
                      <td className="py-2 text-center">100</td>
                      <td className="py-2 text-right">₹25,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">50</td>
                      <td className="py-2 text-right">₹12,500</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">50%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">DEF (Deepak Das)</td>
                      <td className="py-2 text-center">200</td>
                      <td className="py-2 text-right">₹50,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">120</td>
                      <td className="py-2 text-right">₹30,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">60%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">GHI (Gauranga Das)</td>
                      <td className="py-2 text-center">150</td>
                      <td className="py-2 text-right">₹37,500</td>
                      <td className="py-2 text-center text-amber-700 font-bold">200</td>
                      <td className="py-2 text-right">₹50,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">133%</td>
                    </tr>
                    <tr className="hover:bg-amber-50/40">
                      <td className="py-2 px-2 text-slate-900 font-sans font-medium">XYZ (Yashodadan Das)</td>
                      <td className="py-2 text-center">500</td>
                      <td className="py-2 text-right">₹125,000</td>
                      <td className="py-2 text-center text-amber-700 font-bold">400</td>
                      <td className="py-2 text-right">₹100,000</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">80%</td>
                    </tr>
                    <tr className="bg-saffron-50 font-bold text-saffron-900">
                      <td className="py-2 px-2 font-sans">TOTAL TARGET</td>
                      <td className="py-2 text-center">950</td>
                      <td className="py-2 text-right">₹237,500</td>
                      <td className="py-2 text-center">770</td>
                      <td className="py-2 text-right">₹192,500</td>
                      <td className="py-2 text-right pr-2 text-emerald-700 font-bold">81.05%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
