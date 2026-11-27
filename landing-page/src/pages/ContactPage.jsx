import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  Building2, 
  BookOpen, 
  Users, 
  HelpCircle, 
  ChevronDown,
  MessageSquare,
  ShieldCheck,
  Globe
} from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    spiritualName: '',
    email: '',
    phone: '',
    role: 'devotee',
    temple: 'ISKCON Delhi (Glory of India)',
    subject: 'marathon',
    message: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  const directorateDesks = [
    {
      title: 'National Marathon Directorate',
      role: 'Level 0 & 1 Coordination',
      icon: Building2,
      desc: 'Temple Super Master setup, national targets allocation, and inter-temple quota management.',
      email: 'marathon.hq@iskcon.org',
      phone: '+91 98101 23456',
      hours: '9:00 AM – 7:00 PM IST',
      color: 'from-amber-500 to-saffron-600'
    },
    {
      title: 'BBT Literature & Dispatch',
      role: 'Bhaktivedanta Book Trust',
      icon: BookOpen,
      desc: 'Bulk printing queries, regional language editions (Hindi, English, Bengali, Tamil, Telugu), and dispatch logistics.',
      email: 'bbt.orders@iskcon.org',
      phone: '+91 98202 34567',
      hours: '10:00 AM – 6:00 PM IST',
      color: 'from-saffron-500 to-red-600'
    },
    {
      title: 'Youth Forum & BACE Desk',
      role: 'Level 2 & 3 Support',
      icon: Users,
      desc: 'Assistance for student youth centers, college preaching book stalls, and volunteer training kits.',
      email: 'youth.sankirtan@iskcon.org',
      phone: '+91 98303 45678',
      hours: '8:00 AM – 8:00 PM IST',
      color: 'from-orange-500 to-amber-600'
    },
    {
      title: 'Technical & Portal Desk',
      role: '5-Tier Software Operations',
      icon: ShieldCheck,
      desc: 'Login access recovery, SRS table data roll-up questions, and bug reports for Center Incharges.',
      email: 'support.sankirtan@iskcon.org',
      phone: '+91 98404 56789',
      hours: '24/7 Monitoring Desk',
      color: 'from-yellow-500 to-saffron-700'
    }
  ];

  const templeHubs = [
    {
      name: 'Sridham Mayapur (World HQ)',
      deity: 'Sri Sri Radha Madhava & Pancha Tattva',
      address: 'ISKCON Mayapur, Nadia District, West Bengal 741313',
      contact: '+91 3472 245212',
      tag: 'Global Headquarters'
    },
    {
      name: 'Sri Sri Krishna Balaram Mandir',
      deity: 'Sri Sri Krishna Balaram & Radha Shyamsundar',
      address: 'Bhaktivedanta Swami Marg, Raman Reti, Vrindavan, UP 281121',
      contact: '+91 565 2540021',
      tag: 'Sacred Heart of Sankirtan'
    },
    {
      name: 'ISKCON Delhi (Glory of India)',
      deity: 'Sri Sri Radha Parthasarathi',
      address: 'Sant Nagar, East of Kailash, New Delhi 110065',
      contact: '+91 11 26235141',
      tag: 'National Distribution Hub'
    },
    {
      name: 'ISKCON Mumbai (Juhu)',
      deity: 'Sri Sri Radha Rasabihari',
      address: 'Hare Krishna Land, Juhu, Mumbai, Maharashtra 400049',
      contact: '+91 22 26206860',
      tag: 'Western Zonal Secretariat'
    }
  ];

  const faqs = [
    {
      q: 'How can a new ISKCON Center or BACE be registered on this platform?',
      a: 'A new center must be authorized by its parent Temple Super Master Admin (Level 1) or Category Master Admin (Level 2). Once verified, the Center Incharge receives automated login credentials with access to register frontline devotees.'
    },
    {
      q: 'How are bulk Bhagavad Gita cartons ordered for the Annual Marathon?',
      a: 'Bulk orders (10+ cartons) can be placed directly through the BBT Literature Desk. The system auto-links your temple target so inventory dispatched reflects directly against your center quota.'
    },
    {
      q: 'What is the standard formula for SRS Laxmi point calculations?',
      a: 'The system automatically multiplies the number of distributed copies by the BBT authorized seva price (e.g. BG Hindi/English @ ₹250, Krishna Book @ ₹400, Small books @ ₹100). Both Target Qty and Target Laxmi roll up seamlessly from Devotee up to Super Admin.'
    },
    {
      q: 'Can devotees who distribute books independently log their scores?',
      a: 'Yes! Devotees can register under their local congregation center or Youth Forum wing. If your local center is not listed, contact the National Marathon Directorate to get assigned to a regional pool.'
    }
  ];

  return (
    <div className="bg-[#FAF8F5]">
      
      {/* 1. DEDICATED PAGE HERO WITH SPLIT STUDIO (Exact Matching Height: h-[480px] sm:h-[540px]) */}
      <PageHero
        badge="Contact & Seva Support"
        title="Connect With Sankirtan Directorate"
        subtitle="Have questions about the 5-Tier Book Distribution network, BBT literature supply, center registration, or Marathon quotas? Our seva team is here to assist you."
        image="/images/iskcon-vrindavan-temple.jpg"
        imageAlt="Sri Sri Krishna Balaram Mandir, Vrindavan Dham"
        tagline="Central Seva Directorate"
      >
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-white border border-amber-200 shadow-2xs text-slate-700">
            <Phone className="w-4 h-4 text-saffron-600" />
            <span>Toll-Free Seva Desk: 1800-108-1008</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-white border border-amber-200 shadow-2xs text-slate-700">
            <Mail className="w-4 h-4 text-saffron-600" />
            <span>sankirtan@iskcon.org</span>
          </div>
        </div>
      </PageHero>

      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-20">
        
        {/* 2. FOUR CORE DIRECTORATE DESKS */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-900 bg-saffron-100 px-3 py-1 rounded-full border border-saffron-300">
              Departmental Contacts
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel">
              Direct Access to Preaching Departments
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Reach out directly to the specialized desk handling your level of preaching operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {directorateDesks.map((desk, idx) => {
              const Icon = desk.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  className="luxury-card p-6 rounded-3xl bg-white relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1.5 transition-all duration-300 border border-amber-200/80 shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${desk.color} flex items-center justify-center text-white shadow-md shadow-saffron-600/25 group-hover:scale-105 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                        {desk.role}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 font-cinzel group-hover:text-saffron-700 transition-colors">
                      {desk.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {desk.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Mail className="w-3.5 h-3.5 text-saffron-600 flex-shrink-0" />
                      <a href={`mailto:${desk.email}`} className="hover:text-saffron-700 font-medium truncate">
                        {desk.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone className="w-3.5 h-3.5 text-saffron-600 flex-shrink-0" />
                      <span className="font-mono font-medium">{desk.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{desk.hours}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 3. INTERACTIVE CONTACT & SEVA FORM + DIRECT DHAM OFFICES */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Form (7 Columns) */}
          <div className="lg:col-span-7 luxury-card p-8 sm:p-10 rounded-3xl bg-white border border-amber-200 shadow-xl">
            <div className="space-y-2 mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 bg-saffron-100 px-3 py-1 rounded-full border border-saffron-300">
                Send an Official Dispatch
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel">
                Online Seva Enquiry & Support
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Submit your query below. The Central Sankirtan Directorate will coordinate and route response to your email and WhatsApp.
              </p>
            </div>

            {isSubmitted ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-4"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
                  ✓
                </div>
                <h4 className="text-xl font-bold font-cinzel text-emerald-950">
                  Hare Krishna! Message Dispatched
                </h4>
                <p className="text-sm text-emerald-800 leading-relaxed max-w-md mx-auto">
                  Thank you, <strong>{formData.spiritualName || formData.name}</strong>. Your message has been received by the Central Sankirtan Secretariat. A representative from your designated zonal desk will contact you via WhatsApp ({formData.phone}) and Email ({formData.email}) shortly.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md"
                >
                  Submit Another Query
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Full Legal Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all"
                    />
                  </div>

                  {/* Spiritual Name */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Spiritual / Initiated Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.spiritualName}
                      onChange={(e) => setFormData({ ...formData, spiritualName: e.target.value })}
                      placeholder="e.g. Radhavallabh Das"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="devotee@iskcon.org"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all"
                    />
                  </div>

                  {/* Phone / WhatsApp */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      WhatsApp Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Preaching Role */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Your Preaching Role
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all bg-white"
                    >
                      <option value="devotee">Frontline Devotee (Level 4)</option>
                      <option value="center_incharge">Center Incharge (Level 3)</option>
                      <option value="category_admin">Category Admin (Level 2 - BACE/IYF)</option>
                      <option value="temple_admin">Temple Super Master (Level 1)</option>
                      <option value="volunteer">New Volunteer / Congregation</option>
                    </select>
                  </div>

                  {/* ISKCON Temple / Center */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Assigned Temple / Dham
                    </label>
                    <input
                      type="text"
                      value={formData.temple}
                      onChange={(e) => setFormData({ ...formData, temple: e.target.value })}
                      placeholder="e.g. ISKCON Delhi / Mumbai / Mayapur"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-700 block">
                    Enquiry Subject
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all bg-white"
                  >
                    <option value="marathon">Gita Marathon Quota & Participation</option>
                    <option value="bulk_books">BBT Bulk Literature Order</option>
                    <option value="center_reg">Register New Center or BACE</option>
                    <option value="technical">Technical / Portal Login Support</option>
                    <option value="other">General Seva Inquiry</option>
                  </select>
                </div>

                {/* Message */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-700 block">
                    Message / Seva Details <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Please specify your request, center location, number of books, or portal difficulty..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 outline-none text-xs text-slate-900 transition-all resize-none"
                  ></textarea>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-sm shadow-lg shadow-saffron-600/30 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 border border-saffron-400"
                >
                  <Send className="w-4 h-4" />
                  <span>Dispatch Message to Directorate</span>
                </button>

              </form>
            )}

          </div>

          {/* Right Information: 4 Major ISKCON Dhams & Hubs (5 Columns) */}
          <div className="lg:col-span-5 space-y-4 text-left">
            <div className="p-4 rounded-2xl bg-saffron-50 border border-saffron-200 text-xs">
              <span className="font-bold text-saffron-900 uppercase tracking-wider block font-cinzel">Physical Headquarters</span>
              <p className="text-slate-600 mt-1">Official nodal hubs coordinating pan-India book distribution and dispatch.</p>
            </div>

            <div className="space-y-3">
              {templeHubs.map((hub, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs space-y-1.5 hover:border-saffron-400 transition-colors">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 font-cinzel">{hub.name}</h4>
                    <span className="text-[10px] font-bold text-saffron-800 bg-saffron-100 px-2 py-0.5 rounded-full border border-saffron-200">
                      {hub.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-900 font-semibold">{hub.deity}</p>
                  <p className="text-xs text-slate-600 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-saffron-600 flex-shrink-0 mt-0.5" />
                    <span>{hub.address}</span>
                  </p>
                  <p className="text-xs text-slate-700 font-mono flex items-center gap-1.5 pt-0.5">
                    <Phone className="w-3.5 h-3.5 text-saffron-600 flex-shrink-0" />
                    <span>{hub.contact}</span>
                  </p>
                </div>
              ))}
            </div>

            {/* Spiritual Quote Callout */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500 to-saffron-600 text-white shadow-lg space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">Founder-Acharya Guidance</span>
              <p className="text-xs italic font-serif leading-relaxed">
                "Whatever is done in our temples, our publications and book distribution are the life. Therefore do it with all enthusiasm and cooperation."
              </p>
              <span className="text-[10px] font-bold uppercase tracking-widest block text-right">— Srila Prabhupada</span>
            </div>

          </div>

        </div>

        {/* 4. FREQUENTLY ASKED QUESTIONS ACCORDION */}
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-900 bg-saffron-100 px-3 py-1 rounded-full border border-saffron-300">
              Clear Guidance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Find quick answers regarding registration, quotas, and bulk distribution protocols.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-amber-200/80 bg-white overflow-hidden shadow-2xs transition-colors"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left font-bold text-slate-900 font-cinzel text-sm sm:text-base hover:text-saffron-700 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <HelpCircle className="w-4 h-4 text-saffron-600 flex-shrink-0" />
                      <span>{faq.q}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180 text-saffron-600' : ''}`} />
                  </button>

                  {isOpen && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
