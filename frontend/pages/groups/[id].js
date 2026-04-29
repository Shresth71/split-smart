import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import ExpenseModal from '../../components/ExpenseModal';
import SettlementCard from '../../components/SettlementCard';
import { useAuth } from '../../context/AuthContext';
import { Frown, Mailbox, PartyPopper, CheckCircle2, UserPlus } from 'lucide-react';

// Category icons replaced with clean SVG later in render
const CATEGORY_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
);

export default function GroupDetail() {
  const router = useRouter();
  const { id } = router.query;
  const auth = useAuth();
  const api = auth?.api;
  const user = auth?.user;
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExpense, setShowExpense] = useState(false);
  const [addEmail, setAddEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);
  const [tab, setTab] = useState('expenses');
  const [userAvailable, setUserAvailable] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!addEmail || !addEmail.includes('@')) {
      setUserAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await api.get(`/api/users/search?q=${encodeURIComponent(addEmail)}`);
        setUserAvailable(data.available);
      } catch (e) {
        setUserAvailable(false);
      } finally {
        setSearching(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [addEmail, api]);

  const load = async () => {
    if (!id) return;
    try {
      const [g, e, s] = await Promise.all([
        api.get(`/api/groups/${id}`),
        api.get(`/api/expenses/group/${id}`),
        api.get(`/api/settlements/group/${id}`),
      ]);
      setGroup(g.data); setExpenses(e.data); setSettlements(s.data.transactions || []);
    } catch { toast.error('Failed to load group'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const addMember = async (e) => {
    e.preventDefault();
    if (!addEmail) return;
    setAddingMember(true);
    try {
      const { data } = await api.post(`/api/groups/${id}/members`, { email: addEmail });
      setGroup(data); 
      setAddEmail(''); 
      setUserAvailable(null);
      toast.success('Member added!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setAddingMember(false); }
  };

  if (loading) return <Layout title="Group"><div className="skeleton" style={{ height: 200, borderRadius: 12 }} /></Layout>;
  if (!group) return <Layout title="Not Found"><div className="empty"><div className="empty-icon"><Frown size={32} /></div><p>Group not found</p></div></Layout>;

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const isCreator = group.createdBy?._id === user?._id;

  return (
    <Layout title={group.name}>
      <Head><title>{group.name} — SplitSmart</title></Head>

      {/* Group header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ marginBottom: 24, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', padding: 28 }}>
        <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(99,102,241,0.1))', border: '1px solid rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.8px', marginBottom: 4 }}>{group.name}</h2>
          {group.description && <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8 }}>{group.description}</p>}
          <div style={{ display: 'flex', gap: 20, marginTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-subtle)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              {group.members.length} Members
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-subtle)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              ₹{totalExpenses.toFixed(0)} Total
            </div>
          </div>
          {isCreator && (
            <form onSubmit={addMember} style={{ display: 'flex', gap: 10, marginTop: 16, alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
                <input
                  type="email"
                  placeholder="Add member by email..."
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    paddingRight: 40,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--surface2)',
                    fontSize: 14,
                    color: 'var(--text)',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
                {userAvailable && !searching && (
                  <CheckCircle2 size={18} color="#10b981" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }} title="User found!" />
                )}
                {searching && (
                  <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--text-muted)' }}>...</div>
                )}
              </div>
              <button type="submit" disabled={!addEmail || addingMember} style={{
                padding: '10px 16px', borderRadius: 8, border: 'none', background: 'var(--surface2)', color: 'var(--text)', fontWeight: 600, cursor: (!addEmail || addingMember) ? 'not-allowed' : 'pointer', opacity: (!addEmail || addingMember) ? 0.5 : 1, display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => { if (addEmail && !addingMember) { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text)'; }}
              >
                <UserPlus size={16} /> Add
              </button>
            </form>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setShowExpense(true)} style={{ borderRadius: 99, padding: '10px 24px' }}>Add Expense</button>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
        {['expenses','settlements'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ 
            padding: '12px 24px', 
            background: 'none',
            border: 'none',
            borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            cursor: 'pointer', 
            fontSize: 14, 
            fontWeight: 600, 
            fontFamily: 'inherit', 
            color: tab === t ? 'var(--text)' : 'var(--text-muted)', 
            transition: 'all 0.2s',
            marginBottom: -1
          }}>
            {t === 'expenses' ? `Expenses` : `Settlements`}
          </button>
        ))}
      </div>

      {/* Expenses tab */}
      {tab === 'expenses' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {expenses.length === 0 ? (
            <div className="empty"><div className="empty-icon"><Mailbox size={32} /></div><p>No expenses yet</p><button className="btn btn-primary" onClick={() => setShowExpense(true)}>Add first expense</button></div>
          ) : expenses.map((e, i) => (
            <motion.div key={e._id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="card" style={{ marginBottom: 10, display: 'flex', gap: 16, alignItems: 'center', padding: '16px 20px' }}>
              <div style={{ color: 'var(--text-muted)', flexShrink: 0, opacity: 0.7 }}>{CATEGORY_ICON}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{e.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Paid by {e.paidBy?.name} · {new Date(e.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>₹{e.amount.toFixed(2)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>÷{e.splits?.length}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Settlements tab */}
      {tab === 'settlements' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {settlements.length === 0 ? (
            <div className="empty"><div className="empty-icon"><PartyPopper size={32} /></div><p>All settled up!</p></div>
          ) : settlements.map((txn, i) => (
            <SettlementCard key={i} txn={txn} groupId={id} index={i} onPaid={load} />
          ))}
        </motion.div>
      )}

      {showExpense && <ExpenseModal groupId={id} onClose={() => setShowExpense(false)} onAdded={() => load()} />}
    </Layout>
  );
}
