import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Edit3, 
  Trash2,
  Check, 
  X, 
  Sparkles, 
  Filter, 
  Layers, 
  IndianRupee,
  Award,
  Loader2
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext.jsx';
import Pagination from '../../components/Pagination.jsx';
import api from '../../api.js';

export default function MasterBookCatalog() {
  const { showAlert, showConfirm } = useDialog();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverBooks, setServerBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    language: 'Hindi',
    type: 'Maha-Big',
    mrp: 250,
    laxmiPrice: 250,
    points: 1.0,
    author: 'A.C. Bhaktivedanta Swami Prabhupada'
  });

  const types = ['All', 'Maha-Big', 'Big', 'Set', 'Small'];

  // Fetch paginated books from server
  const fetchPaginatedBooks = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm.trim() || undefined,
        type: selectedType !== 'All' ? selectedType : undefined
      };
      const res = await api.get('/books', { params, skipLoader: true });
      if (res?.data?.data?.books) {
        setServerBooks(res.data.data.books);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated books', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedType]);

  useEffect(() => {
    fetchPaginatedBooks(1);
  }, [fetchPaginatedBooks]);

  const displayBooks = useMemo(() => {
    return serverBooks;
  }, [serverBooks]);

  const handleOpenAdd = () => {
    setEditingBook(null);
    setFormData({
      code: '',
      title: '',
      language: 'Hindi',
      type: 'Maha-Big',
      mrp: 250,
      laxmiPrice: 250,
      points: 1.0,
      author: 'A.C. Bhaktivedanta Swami Prabhupada'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (book) => {
    setEditingBook(book);
    setFormData({
      code: book.code,
      title: book.title,
      language: book.language,
      type: book.type,
      mrp: book.mrp,
      laxmiPrice: book.laxmiPrice,
      points: book.points,
      author: book.author
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await api.put(`/books/${editingBook.id || editingBook._id}`, {
          code: formData.code,
          title: formData.title,
          language: formData.language,
          type: formData.type,
          mrp: Number(formData.mrp),
          laxmiPrice: Number(formData.laxmiPrice),
          points: Number(formData.points),
          author: formData.author
        });
        showAlert('Book details updated successfully!', 'success');
      } else {
        await api.post('/books', {
          code: formData.code,
          title: formData.title,
          language: formData.language,
          type: formData.type,
          mrp: Number(formData.mrp),
          laxmiPrice: Number(formData.laxmiPrice),
          points: Number(formData.points),
          author: formData.author
        });
        showAlert('New BBT title added successfully!', 'success');
      }
      setModalOpen(false);
      await fetchPaginatedBooks(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Error saving book details', 'danger');
    }
  };

  const handleDeleteBook = async (book) => {
    const confirmed = await showConfirm({
      title: 'Delete Literature Title?',
      message: `Are you sure you want to remove "${book.title}" (${book.code}) from the master catalog?`,
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
      type: 'danger'
    });
    if (!confirmed) return;

    try {
      await api.delete(`/books/${book.id || book._id}`);
      showAlert(`Book "${book.title}" was successfully deleted from catalog.`, 'success');
      await fetchPaginatedBooks(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Failed to delete book', 'danger');
    }
  };

  const handleToggleStatus = async (book) => {
    try {
      await api.put(`/books/${book.id || book._id}`, {
        status: book.status === 'Active' ? 'Inactive' : 'Active'
      });
      await fetchPaginatedBooks(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Failed to toggle book status', 'danger');
    }
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Module 4.0 • BBT Literature Catalog
            </span>
            <span className="text-xs text-slate-500 font-medium">Standard Pricing & Point Rules</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Master Book Catalog & Price Lists
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Manage authorized BBT literature, official Laxmi pricing, regional languages, and point multipliers across India.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New BBT Title</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
        
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search book title, code, or language..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>

        {/* Type Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {types.map(t => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                selectedType === t
                  ? 'bg-saffron-600 text-white shadow-xs'
                  : 'bg-amber-50/70 text-slate-600 hover:bg-amber-100/70'
              }`}
            >
              {t} Books
            </button>
          ))}
        </div>

      </div>

      {/* Books Table */}
      <div className="luxury-card rounded-3xl bg-white border border-amber-200 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3.5 px-4 font-bold">Book Title & Code</th>
                <th className="py-3.5 px-4 font-bold">Language</th>
                <th className="py-3.5 px-4 font-bold">Type</th>
                <th className="py-3.5 px-4 font-bold text-right">MRP (₹)</th>
                <th className="py-3.5 px-4 font-bold text-right">Laxmi Price (₹)</th>
                <th className="py-3.5 px-4 font-bold text-center">SRS Points</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Distributed</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold text-right pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {displayBooks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2 py-4">
                        <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
                        <span>Loading BBT books from server...</span>
                      </div>
                    ) : (
                      'No BBT literature titles found. Click "+ Add New Book" to enroll one.'
                    )}
                  </td>
                </tr>
              ) : (
                displayBooks.map(book => {
                  const isActive = book.status === 'Active';
                  return (
                    <tr key={book.id || book._id} className="hover:bg-amber-50/40 transition-colors">
                      
                      {/* Title & Code */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 text-saffron-800 flex items-center justify-center font-bold flex-shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{book.title}</div>
                            <span className="text-[10px] text-slate-400 font-mono">{book.code} • {book.author?.split(' ')[0]}</span>
                          </div>
                        </div>
                      </td>

                      {/* Language */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800">{book.language}</span>
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 font-mono">
                          {book.type}
                        </span>
                      </td>

                      {/* MRP */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400 line-through">
                        ₹{book.mrp}
                      </td>

                      {/* Laxmi Price */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        ₹{book.laxmiPrice}
                      </td>

                      {/* Points */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold font-mono text-xs">
                          {book.points} pt
                        </span>
                      </td>

                      {/* Total Distributed */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-saffron-700">
                        {(book.totalDistributed || 0).toLocaleString()}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(book)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Archived'}
                        </button>
                      </td>

                      {/* Actions: Edit & Delete */}
                      <td className="py-3.5 px-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(book)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-saffron-700 hover:bg-amber-100 transition-colors cursor-pointer"
                            title="Edit Book Details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteBook(book)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Book from Catalog"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Bar */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(p) => {
            setCurrentPage(p);
            fetchPaginatedBooks(p);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* ================= ADD / EDIT BOOK MODAL ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-amber-300 shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    {editingBook ? 'Edit BBT Literature Title' : 'Add New BBT Literature Title'}
                  </h3>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Book Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Srimad Bhagavad Gita As It Is"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Code */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Catalog Code *</label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. BG-HI"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                    />
                  </div>

                  {/* Language */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Language *</label>
                    <input
                      type="text"
                      required
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      placeholder="e.g. Hindi / English / Bengali"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Type */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Book Category</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
                    >
                      <option value="Maha-Big">Maha-Big</option>
                      <option value="Big">Big</option>
                      <option value="Set">Set</option>
                      <option value="Small">Small</option>
                    </select>
                  </div>

                  {/* Laxmi Price */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Laxmi Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.laxmiPrice}
                      onChange={(e) => setFormData({ ...formData, laxmiPrice: e.target.value, mrp: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                    />
                  </div>

                  {/* Points */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Points Multiplier</label>
                    <input
                      type="number"
                      step="0.25"
                      required
                      value={formData.points}
                      onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                    />
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md shadow-saffron-600/30 hover:scale-105 transition-all"
                  >
                    {editingBook ? 'Update Catalog' : 'Add to Catalog'}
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
