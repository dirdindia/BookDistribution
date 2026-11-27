import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Flame,
  Award,
  Sparkles,
  TrendingUp,
  Clock,
  MapPin,
  Calendar,
  CheckCircle2,
  Quote,
  ShieldCheck,
  X,
  History,
  Send,
  Users,
  Phone,
  Mail,
  MessageCircle,
  UserCheck,
  Check,
  Filter,
  ExternalLink,
  Tag,
  ArrowRight,
  Search,
  Download,
  Trash2,
  CalendarClock,
  AlertCircle,
  Loader2,
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import BatchDistributionList from '../../components/BatchDistributionList';
import RecordBatchModal from '../../components/RecordBatchModal';
import api from '../../api';

export default function DevoteeDashboard({ defaultTab = 'status' }) {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();
  const location = useLocation();

  // Active Tab: 'status' (Book Distribution & Logs) or 'leads' (Outreach & Follow-ups)
  const [activeTab, setActiveTab] = useState(
    location.pathname.includes('/leads') || defaultTab === 'leads' ? 'leads' : 'status'
  );

  useEffect(() => {
    if (location.pathname.includes('/leads') || defaultTab === 'leads') {
      setActiveTab('leads');
    } else {
      setActiveTab('status');
    }
  }, [location.pathname, defaultTab]);

  // Devotee profile record from API
  const [activeDevotee, setActiveDevotee] = useState({
    id: '',
    materialName: currentUser?.materialName || '',
    spiritualName: currentUser?.spiritualName || currentUser?.materialName || 'Devotee',
    guideName: currentUser?.spiritualGuide || currentUser?.guideName || '',
    centerName: currentUser?.centerName || currentUser?.center || '',
    templeName: currentUser?.templeName || currentUser?.temple || '',
    locationName: currentUser?.location || '',
    targetQty: 0,
    targetLaxmi: 0,
    achievedQty: 0,
    achievedLaxmi: 0,
    badge: 'Sankirtan Soldier'
  });

  // Distribution Logs State
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [masterBooks, setMasterBooks] = useState([]);
  const [devoteeTargetBooks, setDevoteeTargetBooks] = useState({});

  // Campaign options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns',
        badge: `${campaigns.length} Total`
      },
      ...campaigns.map((c) => ({
        value: c._id || c.id,
        label: c.title,
        subtext: c.theme || undefined,
        badge: c.status || 'Active'
      }))
    ];
  }, [campaigns]);

  // Selected Campaign Object
  const selectedCampObj = useMemo(() => {
    if (selectedCampaignId === 'All') return null;
    return campaigns.find(c => (c._id || c.id) === selectedCampaignId) || campaigns[0];
  }, [campaigns, selectedCampaignId]);

  // Fetch Master Books
  useEffect(() => {
    api.get('/books?limit=all', { skipLoader: true })
      .then(res => {
        if (res?.data?.data?.books) setMasterBooks(res.data.data.books);
      })
      .catch(() => {});
  }, []);

  // Filter books strictly to those in devotee's target or campaign
  const modalBooks = useMemo(() => {
    const active = masterBooks.filter(b => b.status === 'Active');
    const catalog = active.length > 0 ? active : masterBooks;

    const devoteeBooks = catalog.filter(b => (devoteeTargetBooks[b.code] || 0) > 0);
    if (devoteeBooks.length > 0) return devoteeBooks;

    if (selectedCampObj?.books) {
      const campBooks = catalog.filter(b => (selectedCampObj.books[b.code] || 0) > 0);
      if (campBooks.length > 0) return campBooks;
    }

    return catalog;
  }, [masterBooks, devoteeTargetBooks, selectedCampObj]);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsSearch, setLogsSearch] = useState('');

  // Leads State
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsTotalPages, setLeadsTotalPages] = useState(1);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadsSearch, setLeadsSearch] = useState('');
  const [leadFilter, setLeadFilter] = useState('All');

  // Remarks / Circulars State
  const [devoteeRemarks, setDevoteeRemarks] = useState([]);
  const [remarksLoading, setRemarksLoading] = useState(false);

  // Modals & Feedback
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Daily Log Form
  const [logFormData, setLogFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    bookCode: '',
    bookType: '',
    qty: 1,
    amountCollected: 250,
    distributionSpot: 'Street Sankirtan (Metro Station)',
    remarks: '',
    includeBuyer: false,
    buyerName: '',
    buyerPhone: '',
    buyerEmail: '',
    buyerOccupation: 'Student / Professional',
    followUpDate: ''
  });

  // Lead Form
  const [leadFormData, setLeadFormData] = useState({
    contactName: '',
    phone: '',
    email: '',
    cityArea: 'Campus / Metro Station',
    occupation: 'Student / Professional',
    type: 'Prospective Lead',
    bookInterest: 'Bhagavad Gita Hindi',
    status: 'Follow-up Scheduled',
    nextFollowUpDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    notes: ''
  });

  // 1. Fetch Devotee details matching user
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const res = await api.get('/campaigns?limit=all', { skipLoader: true });
        const list = res.data?.data?.campaigns || [];
        setCampaigns(list);
        const active = list.find((c) => c.status === 'Active') || list[0];
        if (active) {
          setSelectedCampaignId(active._id || active.id);
        }
      } catch (e) {
        console.error('Failed to load campaigns in devotee dashboard:', e);
      }
    };
    fetchCampaigns();
  }, []);

  useEffect(() => {
    const fetchCampaignTargetAndStats = async () => {
      const devId = activeDevotee.id || currentUser?.devoteeId;
      if (!devId) return;

      try {
        // 1. Fetch Target strictly for this campaign & devotee
        const tParams = {
          targetLevel: 'DEVOTEE',
          devoteeId: devId,
          limit: 100
        };
        if (selectedCampaignId && selectedCampaignId !== 'All') {
          tParams.campaignId = selectedCampaignId;
        }

        const res = await api.get('/targets', { params: tParams, skipLoader: true });
        const targets = res.data?.data?.targets || [];
        let tQty = 0;
        let tLaxmi = 0;
        const bMap = {};

        targets.forEach((t) => {
          tQty += Number(t.totalQty) || 0;
          tLaxmi += Number(t.totalLaxmi) || 0;
          if (t.books) {
            Object.entries(t.books).forEach(([code, qty]) => {
              bMap[code] = (bMap[code] || 0) + (Number(qty) || 0);
            });
          }
        });

        setDevoteeTargetBooks(bMap);

        // 2. Fetch verified distribution strictly for this campaign
        let campAchievedQty = 0;
        let campAchievedLaxmi = 0;

        try {
          const bParams = {
            devoteeId: devId,
            status: 'Verified',
            limit: 1000
          };
          if (selectedCampaignId && selectedCampaignId !== 'All') {
            bParams.campaignId = selectedCampaignId;
          }
          const bRes = await api.get('/distribution-batches', { params: bParams, skipLoader: true });
          const batches = bRes.data?.data?.batches || [];
          batches.forEach((b) => {
            campAchievedQty += Number(b.totalQty) || 0;
            campAchievedLaxmi += Number(b.totalAmount) || 0;
          });
        } catch (e) {}

        try {
          const lParams = {
            devoteeId: devId,
            status: 'Verified',
            limit: 1000
          };
          if (selectedCampaignId && selectedCampaignId !== 'All') {
            lParams.campaignId = selectedCampaignId;
          }
          const lRes = await api.get('/distribution-logs', { params: lParams, skipLoader: true });
          const logsList = lRes.data?.data?.logs || [];
          logsList.forEach((l) => {
            campAchievedQty += Number(l.qty) || 0;
            campAchievedLaxmi += Number(l.amountCollected) || 0;
          });
        } catch (e) {}

        setActiveDevotee((prev) => ({
          ...prev,
          targetQty: tQty,
          targetLaxmi: tLaxmi,
          achievedQty: campAchievedQty,
          achievedLaxmi: campAchievedLaxmi
        }));
      } catch (e) {
        console.error('Failed to fetch campaign target for devotee:', e);
      }
    };

    fetchCampaignTargetAndStats();
  }, [activeDevotee.id, currentUser?.devoteeId, selectedCampaignId]);

  useEffect(() => {
    const fetchDevoteeProfile = async () => {
      try {
        const queryTerm = currentUser?.email || currentUser?.username || '';
        const res = await api.get('/devotees', {
          params: { search: queryTerm, limit: 1 },
          skipLoader: true
        });
        const found = res.data?.data?.devotees?.[0];
        if (found) {
          setActiveDevotee({
            id: found._id || found.id,
            materialName: found.materialName || currentUser?.materialName || '',
            spiritualName: found.spiritualName || currentUser?.spiritualName || 'Devotee',
            guideName: found.guideName || currentUser?.spiritualGuide || '',
            centerName: found.centerId?.name || currentUser?.centerName || '',
            templeName: found.templeId?.name || currentUser?.templeName || '',
            locationName: found.locationName || currentUser?.location || '',
            targetQty: found.targetQty || 0,
            targetLaxmi: found.targetLaxmi || 0,
            achievedQty: found.achievedQty || 0,
            achievedLaxmi: found.achievedLaxmi || 0,
            badge: found.badge || 'Sankirtan Soldier'
          });
        }
      } catch (err) {
        console.error('Failed to load devotee profile:', err);
      }
    };
    fetchDevoteeProfile();
  }, [currentUser]);

  // Fetch Devotee Guidance Remarks & Daily Sutras
  const fetchDevoteeRemarks = useCallback(async () => {
    try {
      setRemarksLoading(true);
      const res = await api.get('/remarks', {
        params: { limit: 5 },
        skipLoader: true
      });
      const list = res.data?.data?.remarks || [];
      setDevoteeRemarks(list);
    } catch (e) {
      console.error('Failed to load devotee remarks in dashboard:', e);
    } finally {
      setRemarksLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevoteeRemarks();
  }, [fetchDevoteeRemarks]);

  // 2. Fetch paginated distribution batches
  const fetchLogs = useCallback(async (page = 1, search = logsSearch) => {
    try {
      setLogsLoading(true);
      const res = await api.get('/distribution-batches', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          devoteeId: currentUser?.devoteeId || activeDevotee.id || undefined,
          campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined
        }
      });
      const data = res.data?.data || {};
      const items = data.batches || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setLogs(items);
      setLogsPage(pagination.page || page);
      setLogsTotalPages(pagination.totalPages || 1);
      setLogsTotal(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotee batches:', err);
    } finally {
      setLogsLoading(false);
    }
  }, [logsSearch, currentUser?.devoteeId, activeDevotee.id, selectedCampaignId]);

  // 3. Fetch paginated leads
  const fetchLeads = useCallback(async (page = 1, search = leadsSearch, filter = leadFilter) => {
    try {
      setLeadsLoading(true);
      const params = {
        page,
        limit: 10,
        search: search.trim() || undefined,
        devoteeId: currentUser?.devoteeId || activeDevotee.id || undefined
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (filter === 'Prospective') params.type = 'Prospective Lead';
      if (filter === 'Buyers') params.type = 'Book Buyer';
      if (filter === 'Scheduled') params.status = 'Follow-up Scheduled';

      const res = await api.get('/leads', { params });
      const data = res.data?.data || {};
      const items = data.leads || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setLeads(items);
      setLeadsPage(pagination.page || page);
      setLeadsTotalPages(pagination.totalPages || 1);
      setLeadsTotal(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotee leads:', err);
    } finally {
      setLeadsLoading(false);
    }
  }, [leadsSearch, leadFilter, currentUser?.devoteeId, activeDevotee.id, selectedCampaignId]);

  useEffect(() => {
    setLogsPage(1);
    setLeadsPage(1);
  }, [selectedCampaignId]);

  useEffect(() => {
    fetchLogs(logsPage, logsSearch);
  }, [logsPage, logsSearch, fetchLogs]);

  useEffect(() => {
    fetchLeads(leadsPage, leadsSearch, leadFilter);
  }, [leadsPage, leadsSearch, leadFilter, fetchLeads]);

  // Default to first book in modalBooks whenever modal is opened
  useEffect(() => {
    if (logModalOpen && modalBooks.length > 0) {
      const currentExists = modalBooks.some(b => b.code === logFormData.bookCode || b.title === logFormData.bookType);
      if (!currentExists) {
        const first = modalBooks[0];
        const rate = first.laxmiPrice || first.mrp || 250;
        setLogFormData(prev => ({
          ...prev,
          bookType: first.title,
          bookCode: first.code,
          amountCollected: (Number(prev.qty) || 1) * rate
        }));
      }
    }
  }, [logModalOpen, modalBooks]);

  // Handle Book Code change with exact master book rate
  const handleBookCodeChange = (code) => {
    const selected = modalBooks.find(b => b.code === code) || modalBooks[0];
    const rate = selected?.laxmiPrice || selected?.mrp || 250;
    setLogFormData((prev) => ({
      ...prev,
      bookCode: selected ? selected.code : code,
      bookType: selected ? selected.title : code,
      amountCollected: (Number(prev.qty) || 1) * rate
    }));
  };

  const handleQtyChange = (qtyNum) => {
    const qty = Math.max(1, Number(qtyNum) || 1);
    const selected = modalBooks.find(b => b.code === logFormData.bookCode || b.title === logFormData.bookType) || modalBooks[0];
    const rate = selected?.laxmiPrice || selected?.mrp || 250;

    setLogFormData((prev) => ({
      ...prev,
      qty,
      amountCollected: qty * rate
    }));
  };

  // Submit Daily Log
  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!logFormData.qty || logFormData.qty <= 0) {
      setSubmitError('Please enter a valid book quantity.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        campaignId: selectedCampaignId || undefined,
        devoteeId: activeDevotee.id || currentUser?.devoteeId || undefined,
        devoteeName: activeDevotee.spiritualName || activeDevotee.materialName,
        centerId: currentUser?.centerId || undefined,
        categoryId: currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId || undefined,
        date: logFormData.date,
        bookCode: logFormData.bookCode || undefined,
        bookType: logFormData.bookType,
        qty: Number(logFormData.qty),
        amountCollected: Number(logFormData.amountCollected),
        distributionSpot: logFormData.distributionSpot,
        remarks: logFormData.remarks || 'Distributed with love and prayer to Srila Prabhupada.',
        includeBuyer: logFormData.includeBuyer,
        buyerName: logFormData.includeBuyer ? logFormData.buyerName : undefined,
        buyerPhone: logFormData.includeBuyer ? logFormData.buyerPhone : undefined,
        buyerEmail: logFormData.includeBuyer ? logFormData.buyerEmail : undefined,
        buyerOccupation: logFormData.includeBuyer ? logFormData.buyerOccupation : undefined,
        nextFollowUpDate: logFormData.includeBuyer ? logFormData.followUpDate : undefined
      };

      await api.post('/distribution-logs', payload);

      setLogModalOpen(false);
      setSuccessToast('Daily Book Log Saved and Submitted! All Glories to Srila Prabhupada!');
      setTimeout(() => setSuccessToast(''), 4000);

      // Reset form & reload
      setLogFormData({
        date: new Date().toISOString().split('T')[0],
        bookCode: '',
        bookType: '',
        qty: 1,
        amountCollected: 250,
        distributionSpot: 'Street Sankirtan (Metro Station)',
        remarks: '',
        includeBuyer: false,
        buyerName: '',
        buyerPhone: '',
        buyerEmail: '',
        buyerOccupation: 'Student / Professional',
        followUpDate: ''
      });

      // Instantly refresh devotee profile and logs from server to show real-time achieved numbers
      await fetchDevoteeProfile();
      fetchLogs(1, '');
      setLogsPage(1);
      if (logFormData.includeBuyer) {
        fetchLeads(1, '', leadFilter);
      }
    } catch (err) {
      console.error('Failed to submit log:', err);
      setSubmitError(err.response?.data?.message || 'Could not record book log.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit New Lead
  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!leadFormData.contactName?.trim()) {
      setSubmitError('Contact Name is required.');
      return;
    }
    if (!leadFormData.phone?.trim()) {
      setSubmitError('Phone Number is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        campaignId: selectedCampaignId || undefined,
        devoteeId: activeDevotee.id || currentUser?.devoteeId || undefined,
        centerId: currentUser?.centerId || undefined,
        categoryId: currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId || undefined,
        contactName: leadFormData.contactName.trim(),
        phone: leadFormData.phone.trim(),
        email: leadFormData.email.trim().toLowerCase(),
        cityArea: leadFormData.cityArea.trim(),
        occupation: leadFormData.occupation.trim(),
        type: leadFormData.type,
        bookInterest: leadFormData.bookInterest,
        status: leadFormData.status,
        nextFollowUpDate: leadFormData.nextFollowUpDate || undefined,
        notes: leadFormData.notes.trim()
      };

      await api.post('/leads', payload);

      setLeadModalOpen(false);
      setSuccessToast(`Follow-up contact for "${leadFormData.contactName}" successfully recorded!`);
      setTimeout(() => setSuccessToast(''), 3500);

      setLeadFormData({
        contactName: '',
        phone: '',
        email: '',
        cityArea: 'Campus / Metro Station',
        occupation: 'Student / Professional',
        type: 'Prospective Lead',
        bookInterest: 'Bhagavad Gita Hindi',
        status: 'Follow-up Scheduled',
        nextFollowUpDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        notes: ''
      });

      fetchLeads(1, '', leadFilter);
      setLeadsPage(1);
    } catch (err) {
      console.error('Failed to create lead:', err);
      setSubmitError(err.response?.data?.message || 'Could not record outreach lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Log
  const handleDeleteLog = (log) => {
    showConfirm(
      'Delete Distribution Log',
      `Are you sure you want to delete this log entry (${log.bookType}, ${log.qty} pcs)?`,
      async () => {
        try {
          await api.delete(`/distribution-logs/${log._id || log.id}`);
          showAlert('Deleted', 'Distribution log deleted.');
          fetchLogs(logsPage, logsSearch);
        } catch (err) {
          showAlert('Error', 'Failed to delete log.');
        }
      }
    );
  };

  // Delete Lead
  const handleDeleteLead = (lead) => {
    showConfirm(
      'Delete Outreach Contact',
      `Are you sure you want to delete contact "${lead.contactName}"?`,
      async () => {
        try {
          await api.delete(`/leads/${lead._id || lead.id}`);
          showAlert('Deleted', 'Contact removed successfully.');
          fetchLeads(leadsPage, leadsSearch, leadFilter);
        } catch (err) {
          showAlert('Error', 'Failed to delete contact.');
        }
      }
    );
  };

  // Update Lead Status (e.g., mark as Converted)
  const handleUpdateLeadStatus = async (lead, newStatus) => {
    try {
      await api.put(`/leads/${lead._id || lead.id}`, { status: newStatus });
      showAlert('Status Updated', `Contact status set to "${newStatus}".`);
      fetchLeads(leadsPage, leadsSearch, leadFilter);
    } catch (err) {
      showAlert('Error', 'Failed to update lead status.');
    }
  };

  // Export CSV
  const exportLeadsCSV = () => {
    const headers = ['Contact Name,Phone,Email,Occupation,Location,Type,Interest,Status,Follow-up Date,Notes'];
    const rows = leads.map(
      (l) =>
        `"${l.contactName}","${l.phone}","${l.email || ''}","${l.occupation || ''}","${l.cityArea || ''}","${l.type}","${l.bookInterest}","${l.status}","${l.nextFollowUpDate || ''}","${(l.notes || '').replace(/"/g, '""')}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sankirtan_Leads_${activeDevotee.spiritualName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Live rollups from active profile (synced directly with MongoDB)
  const currentAchievedQty = activeDevotee.achievedQty ?? 0;
  const currentAchievedLaxmi = activeDevotee.achievedLaxmi ?? 0;
  const remainingQty = Math.max(0, (activeDevotee.targetQty || 0) - currentAchievedQty);
  const percentMet =
    activeDevotee.targetQty > 0
      ? Math.min(100, Math.round((currentAchievedQty / activeDevotee.targetQty) * 100))
      : 0;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toast Notification */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast('')} className="text-white hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= SRS SPECIFIED DEVOTEE PROFILE HEADER (2.4.1) ================= */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-300 text-xs font-bold uppercase tracking-wider font-mono">
                Level 4: Devotee (Sankirtan Distributor)
              </span>
              <span className="text-xs text-amber-200/80 font-mono">
                SRS Specification 2.4.1
              </span>
            </div>

            {/* SRS Header Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 text-xs">
              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Material Legal Name:</span>
                <strong className="text-sm text-white block mt-0.5">{activeDevotee.materialName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Spiritual Initiated Name:</span>
                <strong className="text-sm font-serif text-saffron-300 block mt-0.5">{activeDevotee.spiritualName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Guiding Mentor:</span>
                <strong className="text-sm text-white block mt-0.5">{activeDevotee.guideName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Preaching Center:</span>
                <strong className="text-sm text-white block mt-0.5">{activeDevotee.centerName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Temple Mandir:</span>
                <strong className="text-sm text-white block mt-0.5">{activeDevotee.templeName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Location Zone:</span>
                <strong className="text-sm text-white block mt-0.5">{activeDevotee.locationName}</strong>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
            <Link
              to="/devotee/monitoring"
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-saffron-500 via-amber-500 to-saffron-600 hover:from-saffron-600 hover:to-amber-600 text-white font-bold text-xs shadow-lg shadow-saffron-600/30 transition-all cursor-pointer"
            >
              <Award className="w-4 h-4" />
              Live Sankirtan Tracker
            </Link>

            <button
              onClick={() => {
                setSubmitError('');
                setLeadModalOpen(true);
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-bold text-xs transition-all cursor-pointer"
            >
              <Users className="w-4 h-4" />
              + Add Lead / Contact
            </button>
          </div>
        </div>
      </div>

      {/* ================= DYNAMIC SANKIRTAN SUTRA & GUIDANCE BANNER ================= */}
      {devoteeRemarks.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/15 via-saffron-500/10 to-amber-500/5 border border-amber-400/40 rounded-3xl p-5 shadow-xs relative overflow-hidden text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-gradient-to-br from-saffron-500 to-amber-600 rounded-2xl text-white shadow-sm shrink-0">
                <Quote className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full font-mono">
                    {devoteeRemarks[0].level === 'NATIONAL_BROADCAST'
                      ? 'National Directorate'
                      : devoteeRemarks[0].level === 'TEMPLE_TO_CATEGORY'
                      ? 'Temple Guidance'
                      : devoteeRemarks[0].level === 'CATEGORY_TO_CENTER'
                      ? 'Category Instruction'
                      : 'Daily Center Sutra'}
                  </span>
                  <span className="text-xs text-stone-700 font-bold font-cinzel">
                    {devoteeRemarks[0].title}
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">
                    • By {devoteeRemarks[0].senderName || devoteeRemarks[0].sender || 'Center Incharge'}
                  </span>
                </div>
                {(devoteeRemarks[0].sutraQuote || devoteeRemarks[0].quote) && (
                  <p className="text-stone-800 font-serif italic text-xs sm:text-sm font-medium">
                    "{devoteeRemarks[0].sutraQuote || devoteeRemarks[0].quote}"
                  </p>
                )}
                <p className="text-xs text-stone-600 line-clamp-2">
                  {devoteeRemarks[0].content || devoteeRemarks[0].message}
                </p>
              </div>
            </div>

            <Link
              to="/devotee/remarks"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-saffron-800 border border-amber-300 font-bold text-xs hover:bg-amber-50 transition-all shrink-0 self-start sm:self-center shadow-xs"
            >
              <Send className="w-3.5 h-3.5 text-saffron-600" />
              <span>All Guidance ({devoteeRemarks.length})</span>
            </Link>
          </div>
        </div>
      )}

      {/* Campaign Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-amber-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-saffron-600" />
          <span className="text-xs font-bold text-stone-900 font-cinzel">Campaign Target & Progress:</span>
          <span className="text-xs font-semibold text-saffron-800">
            {selectedCampaignId === 'All'
              ? 'All Campaigns (Consolidated)'
              : (campaigns.find(c => (c._id || c.id) === selectedCampaignId)?.title || 'Selected Campaign')}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-full sm:w-64">
            <SearchableSelect
              value={selectedCampaignId}
              onChange={(val) => setSelectedCampaignId(val)}
              options={campaignOptions}
              placeholder="Select Campaign"
              searchPlaceholder="Search campaign..."
            />
          </div>
          <Link
            to="/devotee/targets"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-saffron-800 text-xs font-bold font-mono transition-colors whitespace-nowrap"
          >
            <span>Book Quotas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-500 block">Marathon Target</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {activeDevotee.targetQty} <span className="text-xs font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-stone-500 block">Goal: ₹{(activeDevotee.targetLaxmi || 25000).toLocaleString('en-IN')}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-500 block">Verified Distributed</span>
          <div className="text-2xl font-bold font-serif text-saffron-700">
            {currentAchievedQty} <span className="text-xs font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block">{percentMet}% Target Met ({remainingQty} left)</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-500 block">Laxmi Collected</span>
          <div className="text-2xl font-bold font-serif text-emerald-700">
            ₹{currentAchievedLaxmi.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-stone-500 block">BBT Book Valuation</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-stone-500 block">Outreach Contacts</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {leadsTotal} <span className="text-xs font-normal text-stone-500">leads</span>
          </div>
          <span className="text-[11px] text-amber-700 font-semibold block">Prospective Sankirtan Seeds</span>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-amber-200">
        <button
          onClick={() => setActiveTab('status')}
          className={`pb-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'status'
              ? 'border-saffron-600 text-saffron-800'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Distribution Logs ({logsTotal})
        </button>

        <button
          onClick={() => setActiveTab('leads')}
          className={`pb-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'leads'
              ? 'border-saffron-600 text-saffron-800'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Outreach Leads Directory ({leadsTotal})
        </button>

        <button
          onClick={() => setActiveTab('remarks')}
          className={`pb-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'remarks'
              ? 'border-saffron-600 text-saffron-800'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          <Send className="w-4 h-4" />
          Guidance & Circulars ({devoteeRemarks.length})
        </button>
      </div>

      {/* ================= TAB 1: DISTRIBUTION BATCHES ================= */}
      {activeTab === 'status' && (
        <div className="space-y-4">
          {/* Table Header & Search */}
          <div className="bg-white rounded-3xl border border-amber-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
                <History className="w-4 h-4 text-saffron-700" />
                My Daily Sankirtan Settlement Batches ({logsTotal})
              </h2>
              <p className="text-xs text-stone-500">
                Daily batches formatted with Day Name & Date. Click "Buyers (X)" on any row to expand recipient details.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search batches, spots..."
                  value={logsSearch}
                  onChange={(e) => setLogsSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                />
              </div>
              {logsSearch && (
                <button
                  onClick={() => {
                    setLogsSearch('');
                    setLogsPage(1);
                  }}
                  className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Batch Distribution List with Expandable Buyer Accordion */}
          <BatchDistributionList
            batches={logs}
            loading={logsLoading}
            currentPage={logsPage}
            totalPages={logsTotalPages}
            totalItems={logsTotal}
            onPageChange={(p) => {
              setLogsPage(p);
              fetchLogs(p, logsSearch);
            }}
            emptyMessage="No distribution batches recorded yet. Click 'Log Book Distribution' above to record books given!"
          />
        </div>
      )}

      {/* ================= TAB 2: OUTREACH LEADS ================= */}
      {activeTab === 'leads' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Prospective', 'Buyers', 'Scheduled'].map((flt) => (
                <button
                  key={flt}
                  onClick={() => {
                    setLeadFilter(flt);
                    setLeadsPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    leadFilter === flt
                      ? 'bg-stone-900 text-white font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {flt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={leadsSearch}
                  onChange={(e) => setLeadsSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                />
              </div>

              <button
                onClick={exportLeadsCSV}
                className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Export CSV"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>
          </div>

          {/* Leads Table */}
          <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-50/60 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-5">Contact Name</th>
                    <th className="py-3.5 px-4">Phone / WhatsApp</th>
                    <th className="py-3.5 px-4">Location & Occupation</th>
                    <th className="py-3.5 px-4">Book Interest</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Follow-up Date</th>
                    <th className="py-3.5 px-4">Notes</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {leadsLoading ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-stone-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                        Fetching contacts from live database...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-stone-500">
                        <Users className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                        No contacts found. Click "+ Add Lead / Contact" to record prospective readers!
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => {
                      const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');
                      const waUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=Hare%20Krishna%20${encodeURIComponent(lead.contactName)}!%20Thank%20you%20for%20connecting%20during%20our%20Gita%20Marathon.`;

                      return (
                        <tr key={lead._id || lead.id} className="hover:bg-amber-50/40 transition-colors">
                          <td className="py-3.5 px-5 font-bold text-stone-900">
                            {lead.contactName}
                            <span className="block text-[11px] font-normal text-stone-400 font-mono">{lead.type}</span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-stone-800">{lead.phone}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <a
                                href={`tel:${lead.phone}`}
                                className="p-1 rounded bg-amber-50 text-amber-800 hover:bg-amber-100"
                                title="Call Contact"
                              >
                                <Phone className="w-3 h-3" />
                              </a>
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                title="WhatsApp Contact"
                              >
                                <MessageCircle className="w-3 h-3" />
                              </a>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-stone-600">
                            <div>{lead.cityArea || 'General Area'}</div>
                            <div className="text-[11px] text-stone-400">{lead.occupation || 'Student / Professional'}</div>
                          </td>

                          <td className="py-3.5 px-4 font-medium text-stone-800">
                            {lead.bookInterest || 'Bhagavad Gita'}
                          </td>

                          <td className="py-3.5 px-4">
                            <select
                              value={lead.status}
                              onChange={(e) => handleUpdateLeadStatus(lead, e.target.value)}
                              className="px-2 py-1 bg-stone-50 border border-stone-200 rounded-lg text-[11px] font-semibold text-stone-800 cursor-pointer"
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

                          <td className="py-3.5 px-5 text-right">
                            <button
                              onClick={() => handleDeleteLead(lead)}
                              className="p-1 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete Contact"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
            <Pagination
              page={leadsPage}
              totalPages={leadsTotalPages}
              totalItems={leadsTotal}
              pageSize={10}
              isLoading={leadsLoading}
              onPageChange={(p) => setLeadsPage(p)}
            />
          </div>
        </div>
      )}

      {/* ================= TAB 3: GUIDANCE & REMARKS ================= */}
      {activeTab === 'remarks' && (
        <div className="space-y-4 text-left">
          <div className="bg-white rounded-3xl border border-amber-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-saffron-700" />
                Guidance Circulars & Daily Sankirtan Sutras ({devoteeRemarks.length})
              </h2>
              <p className="text-xs text-stone-500">
                Live circulars & inspiration received from Center Incharge, Temple, and National Board.
              </p>
            </div>

            <Link
              to="/devotee/remarks"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs shadow-md hover:from-saffron-700 hover:to-amber-700 transition-all cursor-pointer self-start sm:self-center"
            >
              <span>View All Circulars & Archive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {remarksLoading ? (
              <div className="py-12 text-center text-stone-400 bg-white rounded-3xl border border-stone-200">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                <span className="text-xs">Loading circulars...</span>
              </div>
            ) : devoteeRemarks.length === 0 ? (
              <div className="py-12 text-center text-stone-400 bg-white rounded-3xl border border-stone-200">
                <Send className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                <p className="text-sm font-semibold text-stone-600">No Guidance Circulars Available</p>
                <p className="text-xs text-stone-400 mt-1">Instructions posted by your center or temple will appear here.</p>
              </div>
            ) : (
              devoteeRemarks.map((item) => (
                <div
                  key={item._id || item.id}
                  className="bg-white rounded-3xl p-5 border border-stone-200 hover:border-amber-300 shadow-xs space-y-2.5 transition-all text-left"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 uppercase font-mono">
                        {item.level === 'NATIONAL_BROADCAST'
                          ? 'National Board'
                          : item.level === 'TEMPLE_TO_CATEGORY'
                          ? 'Temple Directorate'
                          : item.level === 'CATEGORY_TO_CENTER'
                          ? 'Category'
                          : 'Center Incharge'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                          item.priority === 'Urgent'
                            ? 'bg-rose-100 text-rose-800'
                            : item.priority === 'Important' || item.priority === 'High'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {item.priority || 'Normal'}
                      </span>
                      <span className="text-xs text-stone-400">•</span>
                      <span className="text-xs text-stone-600 font-medium">
                        {item.senderName || item.sender || item.fromRole || 'Sankirtan Authority'}
                      </span>
                    </div>

                    <span className="text-xs text-stone-400 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}
                    </span>
                  </div>

                  <h3 className="text-base font-serif font-bold text-stone-900">
                    {item.title}
                  </h3>

                  {(item.sutraQuote || item.quote) && (
                    <div className="flex items-start gap-2 bg-amber-50/70 p-3 rounded-2xl border border-amber-200/60">
                      <Quote className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <p className="text-xs font-serif italic text-amber-950">
                        {item.sutraQuote || item.quote}
                      </p>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                    {item.content || item.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: RECORD BATCH SETTLEMENT ================= */}
      <RecordBatchModal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        onSuccess={() => {
          setSuccessToast('Daily Sankirtan Settlement Batch Submitted for Audit! All Glories to Srila Prabhupada!');
          setTimeout(() => setSuccessToast(''), 4000);
          fetchDevoteeProfile();
          fetchLogs(1, '');
          setLogsPage(1);
          fetchLeads(1, '', leadFilter);
        }}
        campaign={selectedCampObj}
        selectedCampaignId={selectedCampaignId}
        devoteeData={activeDevotee}
        currentUser={currentUser}
        modalTargetBooks={modalBooks}
      />

      {/* ================= MODAL: ADD LEAD ================= */}
      <AnimatePresence>
        {leadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-amber-300 flex flex-col max-h-[90vh] my-auto overflow-hidden text-left"
            >
              {/* Pinned Header */}
              <div className="flex items-center justify-between p-5 sm:p-6 pb-4 border-b border-amber-100 bg-white shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-900 border border-amber-200">
                    <Users className="w-5 h-5 text-saffron-700" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-stone-900">
                      Add Outreach Lead / Contact
                    </h3>
                    <p className="text-xs text-stone-500">Schedule follow-ups with interested book recipients.</p>
                  </div>
                </div>
                <button
                  onClick={() => setLeadModalOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <form id="add-lead-form" onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Contact Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Arvind Joshi"
                        value={leadFormData.contactName}
                        onChange={(e) => setLeadFormData({ ...leadFormData, contactName: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98101 99887"
                        value={leadFormData.phone}
                        onChange={(e) => setLeadFormData({ ...leadFormData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Location / Campus
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Rohini Sector 17"
                        value={leadFormData.cityArea}
                        onChange={(e) => setLeadFormData({ ...leadFormData, cityArea: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Occupation
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Software Engineer / Student"
                        value={leadFormData.occupation}
                        onChange={(e) => setLeadFormData({ ...leadFormData, occupation: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Book of Interest
                      </label>
                      <select
                        value={leadFormData.bookInterest}
                        onChange={(e) => setLeadFormData({ ...leadFormData, bookInterest: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                      >
                        <option value="Bhagavad Gita Hindi">Bhagavad Gita Hindi</option>
                        <option value="Bhagavad Gita English">Bhagavad Gita English</option>
                        <option value="Krishna Book">Krishna Book Deluxe</option>
                        <option value="Other Books">Small Introductory Books</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Next Follow-Up Date
                      </label>
                      <input
                        type="date"
                        value={leadFormData.nextFollowUpDate}
                        onChange={(e) => setLeadFormData({ ...leadFormData, nextFollowUpDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Notes / Satsang Interest
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Interested in Sunday youth class or weekly online Gita session..."
                      value={leadFormData.notes}
                      onChange={(e) => setLeadFormData({ ...leadFormData, notes: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    />
                  </div>
                </form>
              </div>

              {/* Pinned Footer */}
              <div className="flex items-center justify-end gap-3 p-4 sm:p-5 border-t border-stone-200 bg-stone-50 shrink-0">
                <button
                  type="button"
                  onClick={() => setLeadModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="add-lead-form"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Outreach Contact
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
