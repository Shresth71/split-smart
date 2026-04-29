import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import * as Icons from 'lucide-react';
import { Pizza, Car, Home, Film, ShoppingBag, Lightbulb, Package, Mailbox, Trash2 } from 'lucide-react';

const GroupIcon = ({ name, size = 14 }) => {
  if (!name) return null;
  const Icon = Icons[name];
  if (Icon) return <span style={{ display: 'inline-flex', verticalAlign: 'text-bottom' }}><Icon size={size} /></span>;
  return <span>{name}</span>;
};

const CAT_ICONS = { food: <Pizza size={16} />, transport: <Car size={16} />, accommodation: <Home size={16} />, entertainment: <Film size={16} />, shopping: <ShoppingBag size={16} />, utilities: <Lightbulb size={16} />, other: <Package size={16} /> };
const CAT_ICONS_LARGE = { food: <Pizza size={22} />, transport: <Car size={22} />, accommodation: <Home size={22} />, entertainment: <Film size={22} />, shopping: <ShoppingBag size={22} />, utilities: <Lightbulb size={22} />, other: <Package size={22} /> };
const CATS = ['all','food','transport','accommodation','entertainment','shopping','utilities','other'];

export default function Expenses() {
  const { api, user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/api/expenses').then(r => setExpenses(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = expenses.filter(e => {
    const matchCat = filter === 'all' || e.category === filter;
    const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.group?.name?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/expenses/${id}`);
      setExpenses(prev => prev.filter(e => e._id !== id));
      toast.success('Deleted');
    } catch (err) { toast.error(err.response?.data?.error || 'Cannot delete'); }
  };

  return (
    <Layout title="Expenses">
      <Head><title>Expenses — SplitSmart</title></Head>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input className="input" placeholder="🔍 Search…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 220 }} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setFilter(c)} style={{ padding: '6px 14px', borderRadius: 99, border: '1px solid', fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s', borderColor: filter === c ? 'var(--accent)' : 'var(--border)', background: filter === c ? 'rgba(124,58,237,0.15)' : 'transparent', color: filter === c ? 'var(--accent2)' : 'var(--text-muted)' }}>
              {c === 'all' ? 'All' : <><span style={{ display: 'inline-flex', verticalAlign: 'text-bottom', marginRight: 4 }}>{CAT_ICONS[c]}</span> {c.charAt(0).toUpperCase() + c.slice(1)}</>}
            </button>
          ))}
        </div>
      </div>
      {loading ? [1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 72, marginBottom: 10, borderRadius: 12 }} />) :
        filtered.length === 0 ? <div className="empty"><div className="empty-icon"><Mailbox size={32} /></div><p>No expenses found</p></div> :
        filtered.map((e, i) => (
          <motion.div key={e._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card" style={{ marginBottom: 10, display: 'flex', gap: 14, alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0, color: 'var(--text-muted)' }}>{CAT_ICONS_LARGE[e.category] || <Package size={22} />}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{e.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                <GroupIcon name={e.group?.emoji} /> {e.group?.name} · {e.paidBy?.name} · {new Date(e.createdAt).toLocaleDateString()}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>₹{e.amount.toFixed(2)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>÷{e.splits?.length}</div>
            </div>
            {e.paidBy?._id === user?._id && (
              <button onClick={() => handleDelete(e._id)} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Trash2 size={16} /></button>
            )}
          </motion.div>
        ))
      }
    </Layout>
  );
}
