import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  MapPin,
  Calendar,
  MessageCircle,
  Download,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Award,
  Building2,
  X,
  Loader2,
  AlertCircle,
  UserCheck,
  UserPlus,
  Bookmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function DevoteeLeads() {
  const { currentUser } = useAuth();
  const { showAlert, showConfirm } = useDialog();

  // Campaign Filter
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');

  // Leads State
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Add Lead Form Data
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    contactName: '',
    phone: '',
    email: '',
    cityArea: 'Metro Station / Public Stall',
    occupation: 'Student / Professional',
    bookInterest: 'Bhagavad Gita As It Is',
    status: 'Follow-up Scheduled',
    nextFollowUpDate: tomorrowStr,
    notes: ''
  });

  // Fetch Campaigns
  useEffect(() => {
    api.get('/campaigns?limit=all', { skipLoader: true })
      .then((res) => {
        setCampaigns(res.data?.data?.campaigns || []);
      })
      .catch(() => {});
  }, []);

  const campaignOptions = useMemo(() => [
    { value: 'All', label: 'All Campaigns', badge: `${campaigns.length} Total` },
    ...campaigns.map((c) => ({
      value: c._id || c.id,
      label: c.title,
      subtext: c.theme || undefined,
      badge: c.status || 'Active'
    }))
  ], [campaigns]);

  // Fetch Leads (Strictly excluding regular book buyers — only follow-up contacts)
  const fetchLeads = useCallback(async (p = page) => {
    try {
      setLoading(true);
      const params = {
        page: p,
        limit: 10,
        search: searchTerm.trim() || undefined
      };

      if (currentUser?.devoteeId) {
        params.devoteeId = currentUser.devoteeId;
      }
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (statusFilter && statusFilter !== 'All') {
        params.status = statusFilter;
      }

      const res = await api.get('/leads', { params, skipLoader: true });
      const data = res.data?.data || {};
      const items = data.leads || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setLeads(items);
      setPage(pagination.page || p);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotee leads:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.devoteeId, selectedCampaignId, statusFilter, searchTerm, page]);

  useEffect(() => {
    fetchLeads(page);
  }, [page, fetchLeads]);

  // Reset to page 1 on filter/search change
  useEffect(() => {
    setPage(1);
  }, [selectedCampaignId, statusFilter, searchTerm]);

  // Handle Add Lead Submit
  const handleAddLeadSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formData.contactName.trim()) {
      setModalError('Contact Name is required.');
      return;
    }
    if (!formData.phone.trim()) {
      setModalError('Phone number is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined,
        devoteeId: currentUser?.devoteeId || currentUser?._id || undefined,
        centerId: currentUser?.centerId || undefined,
        categoryId: currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId || undefined,
        contactName: formData.contactName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase() || undefined,
        cityArea: formData.cityArea.trim(),
        occupation: formData.occupation.trim(),
        type: 'Prospective Lead',
        bookInterest: formData.bookInterest.trim(),
        status: formData.status,
        nextFollowUpDate: formData.nextFollowUpDate || undefined,
        notes: formData.notes.trim()
      };

      await api.post('/leads', payload);

      showAlert({
        title: 'Follow-up Contact Saved',
        message: `Follow-up contact for "${formData.contactName}" successfully recorded!`,
        type: 'success'
      });

      setModalOpen(false);
      setFormData({
        contactName: '',
        phone: '',
        email: '',
        cityArea: 'Metro Station / Public Stall',
        occupation: 'Student / Professional',
        bookInterest: 'Bhagavad Gita As It Is',
        status: 'Follow-up Scheduled',
        nextFollowUpDate: tomorrowStr,
        notes: ''
      });

      fetchLeads(1);
    } catch (err) {
      console.error('Failed to create lead:', err);
      setModalError(err.response?.data?.message || err.message || 'Could not save follow-up lead.');
    } finally {
      setSubmitting(false);
    }
  };

  // Update Lead Status (e.g. Scheduled -> Interested -> Converted)
  const handleUpdateStatus = async (lead, newStatus) => {
    try {
      await api.put(`/leads/${lead._id || lead.id}`, { status: newStatus });
      fetchLeads(page);
    } catch (err) {
      console.error('Failed to update lead status:', err);
      showAlert({
        title: 'Error',
        message: 'Failed to update follow-up status.',
        type: 'error'
      });
    }
  };

  // Delete Lead
  const handleDeleteLead = (lead) => {
    showConfirm(
      'Delete Outreach Contact',
      `Are you sure you want to remove follow-up contact "${lead.contactName}"?`,
      async () => {
        try {
          await api.delete(`/leads/${lead._id || lead.id}`);
          showAlert({
            title: 'Contact Removed',
            message: 'Follow-up contact deleted.',
            type: 'success'
          });
          fetchLeads(page);
        } catch (err) {
          showAlert({
            title: 'Error',
            message: 'Failed to delete contact.',
            type: 'error'
          });
        }
      }
    );
  };

  // Export CSV
  const exportCSV = () => {
    if (leads.length === 0) return;
    const headers = ['Contact Name', 'Phone', 'Email', 'Area', 'Occupation', 'Book Interest', 'Status', 'Next Follow-up', 'Notes'];
    const rows = leads.map((l) => [
      `"${l.contactName || ''}"`,
      `"${l.phone || ''}"`,
      `"${l.email || ''}"`,
      `"${l.cityArea || ''}"`,
      `"${l.occupation || ''}"`,
      `"${l.bookInterest || ''}"`,
      `"${l.status || ''}"`,
      `"${l.nextFollowUpDate ? new Date(l.nextFollowUpDate).toLocaleDateString('en-IN') : ''}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sankirtan_Followups_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Status Filter options
  const filterOptions = [
    { id: 'All', label: 'All Contacts' },
    { id: 'Follow-up Scheduled', label: 'Scheduled' },
    { id: 'Interested (Will Buy)', label: 'Interested' },
    { id: 'Converted (Bought Book)', label: 'Converted' },
    { id: 'Not Interested', label: 'Closed' }
  ];

  return (
    <div className="space-y-8 pb-12 font-sans text-left">
      {/* Header — Level 4 Devotee Standard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Users className="w-3.5 h-3.5 text-saffron-600" />
            Level 4: Devotee Outreach Contacts & Follow-up Directory
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Outreach Leads & Follow-up Directory
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Dedicated follow-up registry for prospective book readers, spiritual seekers, and Sunday Feast invites.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-stone-700 text-xs font-semibold font-mono">
              <Building2 className="w-3 h-3 text-amber-700" />
              Temple: <strong className="text-stone-900 font-bold">{currentUser?.templeName || currentUser?.temple || 'ISKCON'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold font-mono">
              <Award className="w-3 h-3 text-emerald-700" />
              Center: <strong className="text-emerald-900 font-bold">{currentUser?.centerName || 'Distribution Center'}</strong>
            </span>
          </div>
        </div>

        {/* Header Right Action: ONLY "+ Add Follow-up Lead" */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <SearchableSelect
              value={selectedCampaignId}
              onChange={(val) => {
                setSelectedCampaignId(val);
                setPage(1);
              }}
              options={campaignOptions}
              placeholder="Select Campaign"
              searchPlaceholder="Search campaign..."
            />
          </div>

          <button
            onClick={() => {
              setModalError('');
              setModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs hover:from-saffron-700 hover:to-amber-700 transition-all shadow-md cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            + Add Follow-up Lead
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-500 block">Total Follow-ups</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {totalItems} <span className="text-xs font-normal text-stone-500">contacts</span>
          </div>
          <span className="text-[11px] text-stone-500 block">Prospective Sankirtan Seeds</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-amber-700 block">Scheduled Calls</span>
          <div className="text-2xl font-bold font-serif text-amber-800">
            {leads.filter((l) => l.status === 'Follow-up Scheduled').length}
          </div>
          <span className="text-[11px] text-amber-700 font-semibold block">Calls / WhatsApp Due</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-emerald-700 block">Interested Readers</span>
          <div className="text-2xl font-bold font-serif text-emerald-800">
            {leads.filter((l) => l.status === 'Interested (Will Buy)').length}
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">High Preaching Affinity</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-saffron-700 block">Converted (Devotees)</span>
          <div className="text-2xl font-bold font-serif text-saffron-800">
            {leads.filter((l) => l.status === 'Converted (Bought Book)').length}
          </div>
          <span className="text-[11px] text-saffron-700 font-semibold block">Attending Programs / Temple</span>
        </div>
      </div>

      {/* Main Outreach Leads Directory Card */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-md p-6 space-y-6">
        {/* Controls: Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/80">
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((flt) => (
              <button
                key={flt.id}
                onClick={() => {
                  setStatusFilter(flt.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === flt.id
                    ? 'bg-stone-900 text-white font-bold shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name, phone, area..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={exportCSV}
              disabled={leads.length === 0}
              className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/70 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Contact Name</th>
                <th className="py-3.5 px-4">Phone / WhatsApp</th>
                <th className="py-3.5 px-4">Area & Occupation</th>
                <th className="py-3.5 px-4">Book Interest</th>
                <th className="py-3.5 px-4">Follow-up Status</th>
                <th className="py-3.5 px-4">Next Follow-up</th>
                <th className="py-3.5 px-4">Notes</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    Loading follow-up contacts...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-stone-500">
                    <Users className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                    <p className="font-bold text-stone-700">No follow-up contacts found</p>
                    <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
                      Click <strong>&quot;+ Add Follow-up Lead&quot;</strong> to record people interested in book readings, Gita classes, or temple programs.
                    </p>
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');
                  const waUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=Hare%20Krishna%20${encodeURIComponent(lead.contactName)}!%20Thank%20you%20for%20connecting%20during%20our%20Sankirtan%20book%20distribution.`;

                  return (
                    <tr key={lead._id || lead.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-stone-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-saffron-100 text-saffron-800 flex items-center justify-center font-bold text-xs shrink-0">
                            {lead.contactName?.[0]?.toUpperCase() || 'L'}
                          </div>
                          <div>
                            <span className="block font-bold text-stone-900">{lead.contactName}</span>
                            <span className="text-[10px] text-stone-400 font-mono">{lead.email || 'No Email'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-800">{lead.phone}</div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <a
                            href={`tel:${lead.phone}`}
                            className="p-1 rounded bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
                            title="Call Contact"
                          >
                            <Phone className="w-3 h-3" />
                          </a>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="w-3 h-3" />
                          </a>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-stone-600">
                        <div className="font-medium text-stone-800">{lead.cityArea || 'General Area'}</div>
                        <div className="text-[11px] text-stone-400">{lead.occupation || 'Student / Professional'}</div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-stone-800">
                        {lead.bookInterest || 'Bhagavad Gita As It Is'}
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={lead.status}
                          onChange={(e) => handleUpdateStatus(lead, e.target.value)}
                          className="px-2.5 py-1 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-stone-800 cursor-pointer shadow-2xs"
                        >
                          <option value="Follow-up Scheduled">Scheduled</option>
                          <option value="Interested (Will Buy)">Interested</option>
                          <option value="Converted (Bought Book)">Converted</option>
                          <option value="Not Interested">Closed</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-stone-600">
                        {lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toLocaleDateString('en-IN') : '-'}
                      </td>

                      <td className="py-3.5 px-4 text-stone-500 max-w-[180px] truncate" title={lead.notes}>
                        {lead.notes || '-'}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteLead(lead)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Contact"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pt-2">
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      </div>

      {/* ================= MODAL: ADD FOLLOW-UP LEAD ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs font-sans text-left">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full border border-amber-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-amber-100 bg-gradient-to-r from-saffron-500/10 via-amber-500/5 to-transparent flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-saffron-600 text-white shadow-md">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-cinzel font-bold text-base sm:text-lg text-stone-900">
                      Add Follow-up Lead / Contact
                    </h3>
                    <p className="text-xs text-stone-500">
                      Record prospective reader contact for temple programs &amp; book follow-up
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleAddLeadSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {modalError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Contact Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. 9812345678"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-semibold text-stone-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. rahul@example.com"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      City / Area *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.cityArea}
                      onChange={(e) => setFormData({ ...formData, cityArea: e.target.value })}
                      placeholder="e.g. Metro Station Gate 2 / Campus"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Occupation
                    </label>
                    <input
                      type="text"
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      placeholder="e.g. Student / Software Engineer"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Book / Spiritual Interest
                    </label>
                    <input
                      type="text"
                      value={formData.bookInterest}
                      onChange={(e) => setFormData({ ...formData, bookInterest: e.target.value })}
                      placeholder="e.g. Bhagavad Gita / Meditation"
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Follow-up Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900"
                    >
                      <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                      <option value="Interested (Will Buy)">Interested (Will Buy)</option>
                      <option value="Converted (Bought Book)">Converted (Bought Book)</option>
                      <option value="Not Interested">Not Interested</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Next Follow-up Date
                    </label>
                    <input
                      type="date"
                      value={formData.nextFollowUpDate}
                      onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono text-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Follow-up Notes / Discussion Details
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. Met during afternoon distribution. Interested in Sunday youth feast or reading Chapter 2."
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 resize-none"
                  />
                </div>

                {/* Form Footer */}
                <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md hover:from-saffron-700 hover:to-amber-700 cursor-pointer disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Follow-up Contact</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
