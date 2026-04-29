import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Lightbulb, X } from 'lucide-react';

const CATEGORIES = [
  { value: 'food', label: 'Food' },
  { value: 'transport', label: 'Transport' },
  { value: 'accommodation', label: 'Stay' },
  { value: 'entertainment', label: 'Fun' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'other', label: 'Other' },
];

export default function ExpenseModal({ groupId, onClose, onAdded }) {
  const { api } = useAuth();
  const [form, setForm] = useState({ title: '', amount: '', category: 'other', notes: '' });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return toast.error('Fill in title and amount');
    setLoading(true);
    try {
      const { data } = await api.post('/api/expenses', {
        title: form.title,
        amount: parseFloat(form.amount),
        category: form.category,
        groupId,
        notes: form.notes,
      });
      toast.success('Expense added!');
      onAdded?.(data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="modal"
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Add Expense</h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Title</label>
              <input className="input" placeholder="e.g. Dinner at restaurant" value={form.title} onChange={e => set('title', e.target.value)} />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input className="input" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={e => set('amount', e.target.value)} />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Notes (optional)</label>
              <input className="input" placeholder="Any details…" value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>

            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              <Lightbulb size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 4 }} /> Amount will be split equally among all group members
            </p>

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                {loading ? 'Adding…' : 'Add Expense'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
