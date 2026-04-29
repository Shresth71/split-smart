import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import Layout from '../../components/Layout';
import SettlementCard from '../../components/SettlementCard';
import { useAuth } from '../../context/AuthContext';
import * as Icons from 'lucide-react';
import { Handshake, ScrollText, PartyPopper, Pointer, CheckCircle, Hourglass } from 'lucide-react';

const GroupIcon = ({ name, size = 14 }) => {
  if (!name) return null;
  const Icon = Icons[name];
  if (Icon) return <span style={{ display: 'inline-flex', verticalAlign: 'text-bottom', marginRight: 4 }}><Icon size={size} /></span>;
  return <span>{name} </span>;
};

export default function Settlements() {
  const { api } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState('');
  const [txns, setTxns] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('settle');

  useEffect(() => {
    api.get('/api/groups').then(r => setGroups(r.data)).catch(() => {});
    api.get('/api/settlements/history').then(r => setHistory(r.data)).catch(() => {});
  }, []);

  const loadSettlements = async (groupId) => {
    setSelected(groupId);
    setLoading(true);
    try {
      const { data } = await api.get(`/api/settlements/group/${groupId}`);
      setTxns(data.transactions || []);
    } catch { setTxns([]); }
    finally { setLoading(false); }
  };

  const reload = () => selected && loadSettlements(selected);

  return (
    <Layout title="Settlements">
      <Head><title>Settlements — SplitSmart</title></Head>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {['settle', 'history'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 20px', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', background: tab === t ? 'var(--accent)' : 'transparent', color: tab === t ? '#fff' : 'var(--text-muted)', transition: 'all 0.15s' }}>
            {t === 'settle' ? <><Handshake size={16} /> Settle Up</> : <><ScrollText size={16} /> History</>}
          </button>
        ))}
      </div>

      {tab === 'settle' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>Select a group to see who owes what</p>
            <select className="input" value={selected} onChange={e => loadSettlements(e.target.value)} style={{ maxWidth: 320 }}>
              <option value="">Select a group…</option>
              {groups.map(g => <option key={g._id} value={g._id}>{Icons[g.emoji] ? g.name : `${g.emoji} ${g.name}`}</option>)}
            </select>
          </div>

          {loading && <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'var(--text-muted)', fontSize: 14 }}><div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--accent)', borderTopColor: 'transparent', animation: 'spin 0.7s linear infinite' }} />Computing optimal settlements…<style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>}

          {!loading && selected && txns.length === 0 && (
            <div className="empty"><div className="empty-icon"><PartyPopper size={32} /></div><p>All settled up in this group!</p></div>
          )}

          {!loading && txns.map((txn, i) => (
            <SettlementCard key={i} txn={txn} groupId={selected} index={i} onPaid={reload} />
          ))}

          {!selected && !loading && (
            <div className="empty"><div className="empty-icon"><Pointer size={32} /></div><p>Select a group above to see settlements</p></div>
          )}
        </motion.div>
      )}

      {tab === 'history' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {history.length === 0 ? (
            <div className="empty"><div className="empty-icon"><ScrollText size={32} /></div><p>No payment history yet</p></div>
          ) : history.map((s, i) => (
            <motion.div key={s._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card" style={{ marginBottom: 10, display: 'flex', gap: 14, alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', color: s.status === 'paid' ? 'var(--success)' : 'var(--warning)' }}>{s.status === 'paid' ? <CheckCircle size={22} /> : <Hourglass size={22} />}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{s.from?.name} → {s.to?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}><GroupIcon name={s.group?.emoji} />{s.group?.name} · {new Date(s.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>₹{s.amount?.toFixed(2)}</div>
              <span className={`badge ${s.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>{s.status}</span>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" />
    </Layout>
  );
}
