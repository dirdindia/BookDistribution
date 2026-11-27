import React, { useState, useEffect, useCallback } from 'react';
import {
  Send,
  Quote,
  Clock,
  Sparkles,
  Users,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  Building2,
  Radio,
  BookOpen,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import api from '../../api';

export default function DevoteeRemarks() {
  const { currentUser } = useAuth();
  const [remarks, setRemarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const fetchRemarks = useCallback(
    async (page = 1, search = searchTerm, priority = priorityFilter) => {
      try {
        setLoading(true);
        const params = {
          page,
          limit: 10,
          search: search.trim() || undefined,
          priority: priority !== 'All' ? priority : undefined
        };

        const res = await api.get('/remarks', { params, skipLoader: true });
        const data = res.data?.data || {};
        const items = data.remarks || [];
        const pagination = data.pagination || res.data?.pagination || {};

        setRemarks(items);
        setCurrentPage(pagination.page || page);
        setTotalPages(pagination.totalPages || 1);
        setTotalItems(pagination.total ?? items.length);
      } catch (err) {
        console.error('Failed to load devotee remarks:', err);
      } finally {
        setLoading(false);
      }
    },
    [searchTerm, priorityFilter]
  );

  useEffect(() => {
    fetchRemarks(currentPage, searchTerm, priorityFilter);
  }, [currentPage, priorityFilter, fetchRemarks]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    setCurrentPage(1);
    fetchRemarks(1, val, priorityFilter);
  };

  const getSenderBadge = (item) => {
    if (item.level === 'NATIONAL_BROADCAST') {
      return {
        label: 'National Sankirtan Board',
        bg: 'bg-saffron-100 text-saffron-900 border-saffron-200'
      };
    }
    if (item.level === 'TEMPLE_TO_CATEGORY') {
      return {
        label: 'Temple Directorate',
        bg: 'bg-amber-100 text-amber-900 border-amber-200'
      };
    }
    if (item.level === 'CATEGORY_TO_CENTER') {
      return {
        label: 'Category Coordinator',
        bg: 'bg-blue-100 text-blue-900 border-blue-200'
      };
    }
    return {
      label: 'Center Incharge',
      bg: 'bg-emerald-100 text-emerald-900 border-emerald-200'
    };
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Radio className="w-3.5 h-3.5 text-saffron-600 animate-pulse" />
            Frontline Guidance & Sutras
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Daily Sankirtan Sutras & Guidance Circulars
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Direct spiritual nectar, field guidelines, and daily sutras from your Center Incharge, Temple, and the National Directorate.
          </p>
        </div>
      </div>

      {/* Inspirational Motivational Quote Banner */}
      <div className="bg-gradient-to-br from-amber-500/15 via-white to-saffron-500/10 border border-amber-400/40 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-saffron-500 to-amber-600 rounded-2xl text-white shadow-md shrink-0">
            <Quote className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 bg-amber-100 px-2.5 py-0.5 rounded-full font-mono">
                Daily Sankirtan Sutra
              </span>
              <span className="text-xs text-stone-500">• Srila Prabhupada</span>
            </div>
            <p className="text-stone-800 font-serif italic text-base md:text-lg leading-relaxed">
              "Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force."
            </p>
            <p className="text-xs text-stone-500 font-medium">
              — Srila Prabhupada Sankirtan aphorism
            </p>
          </div>
        </div>
      </div>

      {/* Controls: Search & Priority Filter */}
      <div className="bg-white p-4 rounded-3xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search instructions, sutras, keywords..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Priority:
          </span>
          {['All', 'Urgent', 'Important', 'Normal'].map((p) => (
            <button
              key={p}
              onClick={() => {
                setPriorityFilter(p);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                priorityFilter === p
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => fetchRemarks(currentPage, searchTerm, priorityFilter)}
            className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer ml-auto sm:ml-2"
            title="Refresh Circulars"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Remarks Feed */}
      <div className="space-y-4">
        {loading && remarks.length === 0 ? (
          <div className="py-12 text-center text-stone-400 bg-white rounded-3xl border border-stone-200">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
            <span className="text-xs">Loading guidance circulars...</span>
          </div>
        ) : remarks.length === 0 ? (
          <div className="py-12 text-center text-stone-400 bg-white rounded-3xl border border-stone-200">
            <Send className="w-10 h-10 mx-auto mb-2 text-stone-300" />
            <p className="text-sm font-semibold text-stone-600">No Guidance Circulars Found</p>
            <p className="text-xs text-stone-400 mt-1">Check back later for new updates from your center or temple.</p>
          </div>
        ) : (
          remarks.map((item) => {
            const badge = getSenderBadge(item);
            return (
              <div
                key={item._id || item.id}
                className={`bg-white rounded-3xl p-6 border shadow-xs space-y-3 transition-all ${
                  item.priority === 'Urgent'
                    ? 'border-red-300 hover:shadow-red-500/10'
                    : item.priority === 'Important' || item.priority === 'High'
                    ? 'border-amber-300 hover:shadow-amber-500/10'
                    : 'border-stone-200 hover:border-amber-300'
                }`}
              >
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase font-mono ${badge.bg}`}
                    >
                      {badge.label}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                        item.priority === 'Urgent'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : item.priority === 'Important' || item.priority === 'High'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {item.priority || 'Normal'}
                    </span>

                    <span className="text-xs text-stone-400">•</span>
                    <span className="text-xs text-stone-600 font-semibold">
                      {item.senderName || item.sender || item.fromRole || 'Sankirtan Authority'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-400 font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })
                        : 'Active'}
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-base sm:text-lg font-serif font-bold text-stone-900">
                  {item.title}
                </h3>

                {/* Quote Box */}
                {(item.sutraQuote || item.quote) && (
                  <div className="flex items-start gap-2.5 bg-amber-50/80 p-3.5 rounded-2xl border border-amber-200/70">
                    <Quote className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="text-xs font-serif italic text-amber-950 font-medium leading-relaxed">
                      {item.sutraQuote || item.quote}
                    </p>
                  </div>
                )}

                {/* Content Message */}
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                  {item.content || item.message}
                </p>

                {/* Footer Info */}
                <div className="pt-2 flex items-center justify-between text-xs text-stone-500 border-t border-stone-100">
                  <span className="text-[11px] font-mono text-stone-400">
                    Audience: {item.targetAudience || 'Frontline Devotees'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-saffron-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-saffron-600" />
                    Official Circular
                  </span>
                </div>
              </div>
            );
          })
        )}

        {/* Pagination */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(p) => setCurrentPage(p)}
          isLoading={loading}
        />
      </div>
    </div>
  );
}
