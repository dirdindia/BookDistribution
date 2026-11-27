import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  X 
} from 'lucide-react';

const DialogContext = createContext();

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState({
    isOpen: false,
    isConfirm: false,
    title: '',
    message: '',
    type: 'info', // 'success' | 'danger' | 'warning' | 'info'
    confirmText: 'OK',
    cancelText: 'Cancel'
  });

  const resolverRef = useRef(null);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && dialog.isOpen) {
        handleCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog.isOpen]);

  /**
   * Simple Custom Alert:
   * showAlert("Book distributed successfully!", "success")
   * OR showAlert({ title: "Custom Title", message: "Details...", type: "success" })
   */
  const showAlert = (content, type = 'info') => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;

      if (typeof content === 'string') {
        const defaultTitle = 
          type === 'success' ? 'Success' : 
          type === 'error' || type === 'danger' ? 'Notice' : 
          type === 'warning' ? 'Warning' : 'Information';

        setDialog({
          isOpen: true,
          isConfirm: false,
          title: defaultTitle,
          message: content,
          type: type === 'error' ? 'danger' : type,
          confirmText: 'OK',
          cancelText: ''
        });
      } else {
        setDialog({
          isOpen: true,
          isConfirm: false,
          title: content.title || 'Information',
          message: content.message || '',
          type: content.type === 'error' ? 'danger' : (content.type || 'info'),
          confirmText: content.confirmText || 'OK',
          cancelText: ''
        });
      }
    });
  };

  /**
   * Simple Custom Confirm:
   * const isOk = await showConfirm("Kya aap delete karna chahte hain?")
   * OR await showConfirm({ title: "Delete?", message: "Cannot undo", confirmText: "Delete", type: "danger" })
   */
  const showConfirm = (content, type = 'warning') => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;

      if (typeof content === 'string') {
        setDialog({
          isOpen: true,
          isConfirm: true,
          title: 'Please Confirm',
          message: content,
          type: type === 'error' ? 'danger' : type,
          confirmText: 'Confirm',
          cancelText: 'Cancel'
        });
      } else {
        setDialog({
          isOpen: true,
          isConfirm: true,
          title: content.title || 'Please Confirm',
          message: content.message || '',
          type: content.type === 'error' ? 'danger' : (content.type || 'warning'),
          confirmText: content.confirmText || 'Confirm',
          cancelText: content.cancelText || 'Cancel'
        });
      }
    });
  };

  const handleConfirm = () => {
    setDialog(prev => ({ ...prev, isOpen: false }));
    if (resolverRef.current) {
      resolverRef.current(true);
      resolverRef.current = null;
    }
  };

  const handleCancel = () => {
    setDialog(prev => ({ ...prev, isOpen: false }));
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }
  };

  // Color theme mapping for Alert & Confirm
  const getTheme = () => {
    switch (dialog.type) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
          iconBg: 'bg-emerald-100/80 border-emerald-300',
          confirmBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30',
          badgeText: 'Success',
          badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200'
        };
      case 'danger':
        return {
          icon: <AlertCircle className="w-6 h-6 text-rose-600" />,
          iconBg: 'bg-rose-100/80 border-rose-300',
          confirmBtn: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30',
          badgeText: 'Action Notice',
          badgeColor: 'text-rose-700 bg-rose-50 border-rose-200'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-amber-600" />,
          iconBg: 'bg-amber-100/80 border-amber-300',
          confirmBtn: 'bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white shadow-saffron-600/30',
          badgeText: 'Confirmation Required',
          badgeColor: 'text-amber-800 bg-amber-50 border-amber-200'
        };
      default: // info
        return {
          icon: <Info className="w-6 h-6 text-saffron-600" />,
          iconBg: 'bg-saffron-100/80 border-saffron-300',
          confirmBtn: 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20',
          badgeText: 'Notice',
          badgeColor: 'text-saffron-800 bg-saffron-50 border-saffron-200'
        };
    }
  };

  const theme = getTheme();

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      {/* UI is directly rendered inside DialogProvider - No extra component needed */}
      <AnimatePresence>
        {dialog.isOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-center justify-center">
            
            {/* Click backdrop to cancel */}
            <div className="fixed inset-0" onClick={handleCancel} />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative w-full max-w-md bg-white rounded-3xl border border-amber-300/80 shadow-2xl p-6 sm:p-7 space-y-5 text-left z-10 overflow-hidden"
            >
              {/* Subtle Vedic Top Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-200/40 rounded-full blur-2xl pointer-events-none"></div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleCancel}
                className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header: Icon + Badge + Title */}
              <div className="flex items-start gap-3.5 relative z-10">
                <div className={`p-2.5 rounded-2xl border shrink-0 ${theme.iconBg} shadow-xs`}>
                  {theme.icon}
                </div>

                <div className="space-y-1 pr-6">
                  <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase tracking-wider ${theme.badgeColor}`}>
                    {theme.badgeText}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel leading-snug">
                    {dialog.title}
                  </h3>
                </div>
              </div>

              {/* Message Body */}
              <div className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans relative z-10 pl-1">
                {dialog.message}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-amber-100/80 relative z-10">
                {dialog.isConfirm && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {dialog.cancelText || 'Cancel'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleConfirm}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer ${theme.confirmBtn}`}
                >
                  {dialog.confirmText || 'OK'}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }
  return context;
}
