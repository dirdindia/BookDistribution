import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, Shield, Sparkles, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#F8F5EE] border-t border-amber-200/80 relative overflow-hidden text-slate-600">
      {/* Subtle ambient light glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-saffron-500/10 blur-3xl pointer-events-none rounded-full"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-amber-200/80">
          
          {/* Column 1: Brand & Prabhupada Tribute */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shadow-saffron-600/20 ring-1 ring-amber-300/80 overflow-hidden">
                <img 
                  src="/images/iskcon_logo (1).jpg" 
                  alt="ISKCON Logo" 
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div>
                <span className="text-xl font-bold tracking-wider text-slate-900 font-cinzel">ISKCON Sankirtan</span>
                <p className="text-xs text-amber-800 font-medium">Central Book Distribution Directorate</p>
              </div>
            </div>
            
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Dedicated to the transcendental mission of <strong>His Divine Grace A.C. Bhaktivedanta Swami Prabhupada</strong>, who declared that book distribution is the very life-force of the Krishna consciousness movement.
            </p>

            <div className="p-3.5 rounded-xl bg-amber-100/70 border border-amber-300/80 text-xs text-amber-900 font-medium italic shadow-xs">
              "Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force."
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-slate-900 text-sm font-bold tracking-wider uppercase font-cinzel">Navigation</h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <Link to="/" className="hover:text-saffron-700 transition-colors">Home Portal</Link>
              </li>
              <li>
                <Link to="/hierarchy" className="hover:text-saffron-700 transition-colors">5-Tier Hierarchy System</Link>
              </li>
              <li>
                <Link to="/books" className="hover:text-saffron-700 transition-colors">BBT Literature Catalog</Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-saffron-700 transition-colors">Marathon Leaderboard</Link>
              </li>
              <li>
                <Link to="/quotes" className="hover:text-saffron-700 transition-colors">Prabhupada Nectar Quotes</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-saffron-700 transition-colors font-bold text-saffron-800">Contact Us & Support</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Portals by Level */}
          <div className="space-y-3">
            <h4 className="text-slate-900 text-sm font-bold tracking-wider uppercase font-cinzel">Hierarchy Portals</h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <Link to="/login?role=super_admin" className="hover:text-saffron-700 transition-colors">
                  Super Master Admin (National)
                </Link>
              </li>
              <li>
                <Link to="/login?role=temple_admin" className="hover:text-saffron-700 transition-colors">
                  Temple Super Master (Temple)
                </Link>
              </li>
              <li>
                <Link to="/login?role=category_admin" className="hover:text-saffron-700 transition-colors">
                  Category Master (BACE/IYF/Cong.)
                </Link>
              </li>
              <li>
                <Link to="/login?role=center_incharge" className="hover:text-saffron-700 transition-colors">
                  Center Incharge Portal
                </Link>
              </li>
              <li>
                <Link to="/login?role=devotee" className="hover:text-saffron-700 transition-colors text-saffron-700 font-semibold">
                  Devotee Daily Entry Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Sacred Mahamantra */}
          <div className="space-y-3">
            <h4 className="text-slate-900 text-sm font-bold tracking-wider uppercase font-cinzel">Maha-Mantra</h4>
            <div className="p-4 rounded-xl bg-white border border-amber-200/90 text-xs text-amber-950 font-serif leading-relaxed text-center shadow-xs">
              Hare Krishna Hare Krishna<br />
              Krishna Krishna Hare Hare<br />
              Hare Rama Hare Rama<br />
              Rama Rama Hare Hare
            </div>
            <p className="text-[11px] text-slate-500 text-center font-medium">
              Chant and be happy. Distribute books and liberate the world.
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} ISKCON Sankirtan Book Distribution System. All glories to Srila Prabhupada.</p>
          <div className="flex items-center gap-6 font-medium">
            <span className="hover:text-slate-700 transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-700 transition-colors">Terms of Service</span>
            <span className="text-saffron-700 font-semibold">v1.0.0 WebApp Edition</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
