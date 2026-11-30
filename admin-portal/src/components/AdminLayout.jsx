import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  BookOpen, 
  Award, 
  Flame, 
  Bell, 
  LogOut, 
  Menu, 
  X, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  ShieldCheck, 
  Layers, 
  Send, 
  TrendingUp,
  Users,
  ExternalLink,
  Sparkles,
  History,
  Settings
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useDialog } from '../context/DialogContext.jsx';
import api from '../api.js';

export default function AdminLayout() {
  const { currentUser, logout } = useAuth();
  const [broadcasts, setBroadcasts] = useState([]);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const { showConfirm } = useDialog();

  useEffect(() => {
    api.get('/campaigns?status=Active', { skipLoader: true })
      .then(res => {
        const camps = res?.data?.data?.campaigns || [];
        if (camps.length > 0) setActiveCampaign(camps[0]);
      })
      .catch(() => {});

    api.get('/remarks?limit=10', { skipLoader: true })
      .then(res => {
        const rmks = res?.data?.data?.remarks || [];
        setBroadcasts(rmks.map(r => ({
          ...r,
          id: r._id || r.id,
          content: r.content || r.message,
          date: new Date(r.createdAt || Date.now()).toLocaleDateString('en-IN')
        })));
      })
      .catch(() => {});
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('iskcon_sidebar_collapsed') === 'true';
    } catch (e) {
      return false;
    }
  });
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('iskcon_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  const handleLogout = async () => {
    const isConfirmed = await showConfirm({
      title: 'Sign Out Session?',
      message: 'Are you sure you want to end your current session and sign out of the Sankirtan Portal?',
      confirmText: 'Yes, Sign Out',
      cancelText: 'Stay Logged In',
      type: 'warning'
    });

    if (isConfirmed) {
      logout();
      navigate('/login');
    }
  };

  // Dynamic Navigation Items based on currentUser level
  const getNavItems = (level) => {
    switch (level) {
      case 1:
        return [
          { name: 'Temple Command Center', path: '/temple', icon: TrendingUp },
          { name: 'Category Management', path: '/temple/categories', icon: Building2 },
          { name: 'Target Allocation', path: '/temple/targets', icon: Layers },
          { name: 'Real-Time Monitoring', path: '/temple/monitoring', icon: Award },
          { name: 'Guidance & Remarks', path: '/temple/remarks', icon: Send },
          { name: 'Portal Settings', path: '/settings', icon: Settings },
        ];
      case 2:
        return [
          { name: 'Category Overview', path: '/category', icon: TrendingUp },
          { name: 'Distribution Centers', path: '/category/centers', icon: Building2 },
          { name: 'Target Allocation', path: '/category/targets', icon: Layers },
          { name: 'Real-Time Monitoring', path: '/category/monitoring', icon: Award },
          { name: 'Remarks', path: '/category/remarks', icon: Send },
          { name: 'Portal Settings', path: '/settings', icon: Settings },
        ];
      case 3:
        return [
          { name: 'Center Command Center', path: '/center', icon: TrendingUp },
          { name: 'Devotee Directory', path: '/center/devotees', icon: Users },
          { name: 'Target Allocation', path: '/center/targets', icon: Layers },
          { name: 'Real-Time Monitoring', path: '/center/monitoring', icon: Award },
          { name: 'Daily Log Verification', path: '/center/verification', icon: ShieldCheck },
          { name: 'Daily Sutras & Remarks', path: '/center/remarks', icon: Send },
          { name: 'Portal Settings', path: '/settings', icon: Settings },
        ];
      case 4:
        return [
          { name: 'My Target & Distribution', path: '/devotee', icon: BookOpen },
          { name: 'Target Breakdown & Quotas', path: '/devotee/targets', icon: Layers },
          { name: 'Live Sankirtan Tracker', path: '/devotee/monitoring', icon: Award },
          { name: 'Outreach Leads & Follow-up', path: '/devotee/leads', icon: Users },
          { name: 'Sutras & Guidance', path: '/devotee/remarks', icon: Send },
          { name: 'Portal Settings', path: '/settings', icon: Settings },
        ];
      case 0:
      default:
        return [
          { name: 'National Overview', path: '/', icon: TrendingUp },
          { name: 'Geographical Locations', path: '/locations', icon: MapPin },
          { name: 'Temple Onboarding', path: '/temples', icon: Building2 },
          { name: 'Target Allocation', path: '/targets', icon: Layers },
          { name: 'Campaigns & Quotas', path: '/campaigns', icon: Flame },
          { name: 'Master Book Catalog', path: '/books', icon: BookOpen },
          { name: 'National Analytics', path: '/analytics', icon: Award },
          { name: 'Broadcast Remarks', path: '/broadcasts', icon: Send },
          { name: 'Portal Settings', path: '/settings', icon: Settings },
        ];
    }
  };

  const navItems = getNavItems(currentUser?.level ?? 0);

  const getHomeRoute = (role) => {
    switch (role) {
      case 'temple_admin': return '/temple';
      case 'category_admin': return '/category';
      case 'center_incharge': return '/center';
      case 'devotee': return '/devotee';
      case 'super_admin':
      default: return '/';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-slate-800 overflow-x-hidden w-full max-w-full">
      
      {/* ================= TOP NAVIGATION HEADER ================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-4">
          
          {/* Left: Mobile Menu Toggle, Desktop Brand Logo */}
          <div className="flex items-center gap-2.5">
            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-saffron-900 shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              title={sidebarOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-label="Toggle navigation menu"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5 text-saffron-700" />
              ) : (
                <Menu className="w-5 h-5 text-saffron-700" />
              )}
            </button>

            <Link to={getHomeRoute(currentUser?.role)} className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shadow-saffron-600/20 ring-1 ring-amber-300 overflow-hidden">
                <img 
                  src="/images/iskcon_logo (1).jpg" 
                  alt="ISKCON Logo" 
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-wider text-slate-900 font-cinzel">ISKCON</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-bold uppercase tracking-widest border border-saffron-300 font-mono">
                    LEVEL {currentUser?.level ?? 0}
                  </span>
                </div>
                <p className="text-[11px] text-amber-900/80 font-medium">Book Distribution Portal</p>
              </div>
            </Link>
          </div>

          {/* Center: Active Campaign Banner (Desktop) */}
          <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950 shadow-2xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-cinzel text-slate-900 font-bold">{activeCampaign?.title || 'Sankirtan Portal'}</span>
            <span className="text-amber-300">•</span>
            <span className="text-emerald-700 font-bold">Live</span>
          </div>

          {/* Center-Right: Global Hierarchy Context Badge (Zone • Temple • Category/Center) */}
          <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-100/50 border border-amber-300 text-xs shadow-2xs font-medium text-stone-800">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
              <span>Zone: <strong className="text-stone-900 font-bold">{currentUser?.level === 0 ? 'All India' : (currentUser?.zoneName || currentUser?.locationName || currentUser?.location || 'National')}</strong></span>
            </div>
            <span className="text-amber-400 font-bold">•</span>
            {/* <div className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Temple: <strong className="text-stone-900 font-bold">{currentUser?.level === 0 ? 'Super Admin' : (currentUser?.templeName || currentUser?.temple || 'ISKCON')}</strong></span>
            </div> */}
            {currentUser?.categoryName && (
              <>
                <span className="text-amber-400 font-bold">•</span>
                <div className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span className="text-stone-700 font-semibold">{currentUser.categoryName}</span>
                </div>
              </>
            )}
            {currentUser?.centerName && (
              <>
                <span className="text-amber-400 font-bold">•</span>
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-stone-700 font-semibold">{currentUser.centerName}</span>
                </div>
              </>
            )}
          </div>

          {/* Right: User Role Badge, Notifications & Profile */}
          <div className="flex items-center gap-3">
            
            {/* Authenticated Role Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/90 text-xs font-bold text-amber-950 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-saffron-700" />
              <span>Level {currentUser?.level ?? 0}:</span>
              <span className="text-saffron-800 font-cinzel">
                {currentUser?.roleTitle?.split('(')[0] || (currentUser?.level === 0 ? 'Super Admin' : currentUser?.level === 1 ? 'Temple Master' : currentUser?.level === 2 ? 'Category Master' : currentUser?.level === 3 ? 'Center Incharge' : 'Devotee')}
              </span>
            </div>

            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="p-2 rounded-xl bg-amber-50/80 border border-amber-200 text-slate-700 hover:text-saffron-700 hover:bg-amber-100 transition-colors relative cursor-pointer"
                title="Circulars & Remarks"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              </button>

              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-amber-200 shadow-2xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider font-cinzel">Circulars & Instructions</span>
                    <span className="text-[10px] font-bold text-saffron-800 bg-saffron-100 px-2 py-0.5 rounded-full">{broadcasts.length} Active</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2.5 custom-modal-scroll">
                    {broadcasts.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No active circulars found.</p>
                    ) : (
                      broadcasts.map(b => (
                        <div key={b.id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/70 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 font-cinzel">{b.title}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-bold uppercase">{b.priority || 'Normal'}</span>
                          </div>
                          <p className="text-slate-600 line-clamp-2 text-[11px] leading-relaxed">{b.content}</p>
                          <span className="text-[10px] text-slate-400 block pt-0.5 font-mono">{b.date}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill & Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <img
                src={currentUser?.avatar}
                alt={currentUser?.spiritualName}
                className="w-8 h-8 rounded-full object-cover border border-amber-300"
              />
              <div className="hidden xl:block text-left">
                <span className="text-xs font-bold text-slate-900 block truncate max-w-[130px] font-cinzel">
                  {currentUser?.spiritualName}
                </span>
                {currentUser?.level !== 0 && (
                  <span className="text-[10px] text-saffron-800 font-medium block">
                    {currentUser?.location || currentUser?.temple}
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* Mobile Top Context Ribbon (Zone & Temple) */}
      <div className="lg:hidden bg-amber-100/90 border-b border-amber-300 px-4 py-1.5 flex items-center justify-between text-[11px] font-semibold text-stone-800 overflow-x-auto whitespace-nowrap shrink-0">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-saffron-600 shrink-0" />
            <span>Zone: <strong>{currentUser?.level === 0 ? 'All India' : (currentUser?.zoneName || currentUser?.locationName || currentUser?.location || 'All India')}</strong></span>
          </span>
          <span className="text-amber-400 font-bold">•</span>
          <span className="flex items-center gap-1">
            <Building2 className="w-3 h-3 text-amber-700 shrink-0" />
            <span>Temple: <strong>{currentUser?.level === 0 ? 'Super Admin' : (currentUser?.templeName || currentUser?.temple || 'ISKCON')}</strong></span>
          </span>
          {currentUser?.categoryName && (
            <>
              <span className="text-amber-400 font-bold">•</span>
              <span className="text-stone-700">{currentUser.categoryName}</span>
            </>
          )}
          {currentUser?.centerName && (
            <>
              <span className="text-amber-400 font-bold">•</span>
              <span className="text-stone-700">{currentUser.centerName}</span>
            </>
          )}
        </div>
      </div>

      {/* ================= MAIN WRAPPER (SIDEBAR + CONTENT) ================= */}
      <div className="flex-1 flex overflow-hidden w-full max-w-full min-w-0">
        
        {/* ================= SIDEBAR NAVIGATION ================= */}
        <aside className={`fixed inset-y-0 left-0 z-50 h-full bg-white border-r border-amber-200/90 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:relative lg:inset-auto lg:h-auto lg:z-30 flex flex-col justify-between shadow-2xl lg:shadow-none shrink-0 w-72 sm:w-80 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-80'}`}>
          
          {/* Desktop Floating Toggle Arrow on Sidebar Border */}
          <button
            type="button"
            onClick={toggleSidebar}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center absolute -right-3.5 top-6 z-40 w-7 h-7 rounded-full bg-white border border-amber-300 shadow-md text-slate-600 hover:text-saffron-700 hover:bg-amber-50 hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-saffron-700" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-saffron-700" />
            )}
          </button>
          
          {/* Mobile Sidebar Brand & Close Header */}
          <div className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-xs ring-1 ring-amber-300 overflow-hidden">
                <img 
                  src="/images/iskcon_logo (1).jpg" 
                  alt="ISKCON Logo" 
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div>
                <span className="text-sm font-extrabold tracking-wider text-slate-900 font-cinzel">ISKCON</span>
                <span className="text-[10px] text-amber-900/80 block -mt-0.5 font-medium">Book Distribution</span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-xl hover:bg-amber-200/60 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className={`space-y-4 overflow-y-auto custom-modal-scroll flex-1 p-4 sm:p-5 ${isCollapsed ? 'lg:p-3' : 'lg:p-5'}`}>
            
            {/* Dynamic Role Badge Card (Collapsed Icon on Desktop) */}
            {isCollapsed && (
              <div 
                title={`Level ${currentUser?.level ?? 0}: ${currentUser?.roleTitle?.split('(')[0] || 'Admin'}\n${currentUser?.level === 0 ? 'Super Admin' : (currentUser?.temple || currentUser?.location || '')}`}
                className="hidden lg:flex flex-col items-center justify-center p-2 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-amber-100/50 border border-amber-200/90 shadow-2xs"
              >
                <span className="w-9 h-9 rounded-xl bg-saffron-600 text-white text-xs font-black flex items-center justify-center font-mono shadow-xs">
                  L{currentUser?.level ?? 0}
                </span>
              </div>
            )}

            {/* Dynamic Role Badge Card (Full Width) */}
            <div className={`p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-amber-100/50 border border-amber-200/90 text-left space-y-2 shadow-2xs ${isCollapsed ? 'lg:hidden' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-saffron-600 text-white text-[10px] font-extrabold uppercase tracking-wider font-mono shadow-xs">
                  Level {currentUser?.level ?? 0}
                </span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 font-bold font-mono">
                  Authorized
                </span>
              </div>
              <div>
                <div className="text-[13px] font-bold text-slate-900 font-cinzel tracking-tight leading-snug">
                  {currentUser?.roleTitle?.split('(')[0] || 'Super Admin'}
                </div>
                <div className="mt-2 pt-2 border-t border-amber-200/80 space-y-1 text-[11px] text-stone-700 font-medium">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-saffron-600 shrink-0" />
                    <span>Zone: <strong className="text-stone-900">{currentUser?.level === 0 ? 'All India' : (currentUser?.zoneName || currentUser?.locationName || currentUser?.location || 'All India')}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Building2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>Temple: <strong className="text-stone-900">{currentUser?.level === 0 ? 'Super Admin' : (currentUser?.templeName || currentUser?.temple || '')}</strong></span>
                  </div>
                  {currentUser?.categoryName && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Layers className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>Category: <strong className="text-stone-900">{currentUser.categoryName}</strong></span>
                    </div>
                  )}
                  {currentUser?.centerName && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Center: <strong className="text-stone-900">{currentUser.centerName}</strong></span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Links (Wide, Spacious, No Right Arrows, Collapsible) */}
            <nav className="space-y-1.5">
              {!isCollapsed && (
                <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Hierarchy Navigation
                </div>
              )}
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={true}
                    title={isCollapsed ? item.name : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center ${isCollapsed ? 'lg:justify-center lg:px-0 lg:py-3 px-4 py-3 gap-3.5' : 'px-4 py-3 gap-3.5'} rounded-2xl text-[13.5px] font-semibold transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-700 text-white shadow-lg shadow-saffron-600/30 font-bold ring-1 ring-amber-400/40'
                          : 'text-slate-700 hover:text-slate-950 hover:bg-amber-50/80 font-medium'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>

          </div>

          {/* Sidebar Footer: Spiritual Quote Card */}
          <div className={`p-4 sm:p-5 border-t border-slate-100 space-y-3 shrink-0 ${isCollapsed ? 'lg:p-3 lg:space-y-0' : ''}`}>
            {isCollapsed ? (
              <div 
                title={'"Our printing of books is our life. Go on printing and distributing as much as possible." — Srila Prabhupada'}
                className="hidden lg:flex items-center justify-center p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-saffron-800 cursor-help"
              >
                <BookOpen className="w-5 h-5" />
              </div>
            ) : null}

            <div className={`space-y-3 ${isCollapsed ? 'lg:hidden' : ''}`}>
              <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-xs text-slate-700 italic font-serif leading-relaxed">
                "Our printing of books is our life. Go on printing and distributing as much as possible."
                <span className="block not-italic font-bold text-[10px] text-saffron-800 uppercase tracking-wider mt-1.5 font-sans">
                  — Srila Prabhupada
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-medium font-mono">
                <span>Admin Suite v2.0</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Active</span>
                </span>
              </div>
            </div>
          </div>

        </aside>

        {/* Backdrop for mobile sidebar */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
          ></div>
        )}

        {/* ================= MAIN CONTENT CANVA ================= */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#FAF8F5] p-4 sm:p-6 lg:p-8 min-w-0 max-w-full">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
