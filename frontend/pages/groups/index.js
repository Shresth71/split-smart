import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import GroupCard from '../../components/GroupCard';
import { useAuth } from '../../context/AuthContext';
import * as Icons from 'lucide-react';

const ICON_NAMES = ['Banknote', 'Plane', 'Home', 'PartyPopper', 'Pizza', 'Trophy', 'Gamepad2', 'Music', 'Palmtree', 'Dumbbell'];

const GroupIcon = ({ name, size = 20 }) => {
  if (!name) return <span>📦</span>;
  const Icon = Icons[name];
  if (Icon) return <Icon size={size} />;
  return <span>{name}</span>; // Fallback for old emojis in DB
};

export default function Groups() {
  const { api } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', emoji: 'Banknote' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api.get('/api/groups').then(r => setGroups(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error('Group name required');
    setCreating(true);
    try {
      const { data } = await api.post('/api/groups', form);
      setGroups(prev => [data, ...prev]);
      setShowModal(false);
      setForm({ name: '', description: '', emoji: 'Banknote' });
      toast.success('Group created!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setCreating(false); }
  };

  return (
    <Layout title="Groups">
      <Head><title>Groups — SplitSmart</title></Head>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{groups.length} group{groups.length !== 1 ? 's' : ''}</p>
        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary" onClick={() => setShowModal(true)}>
          + New Group
        </motion.button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 160 }} />)}
        </div>
      ) : groups.length === 0 ? (
        <div className="empty" style={{ marginTop: 60 }}>
          <div className="empty-icon"><Icons.Users size={32} /></div>
          <p>No groups yet</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create your first group</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 16 }}>
          {groups.map((g, i) => <GroupCard key={g._id} group={g} index={i} />)}
        </div>
      )}

      {/* Create modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => e.target === e.currentTarget && setShowModal(false)}>
            <motion.div className="modal" initial={{ scale: 0.92, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>New Group</h2>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
              </div>
              <form onSubmit={create} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label>Icon</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {ICON_NAMES.map(em => (
                      <button key={em} type="button" onClick={() => setForm(p => ({ ...p, emoji: em }))}
                        style={{ width: 44, height: 44, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: `2px solid ${form.emoji === em ? 'var(--accent)' : 'var(--border)'}`, background: form.emoji === em ? 'rgba(124,58,237,0.15)' : 'var(--surface2)', color: form.emoji === em ? 'var(--accent)' : 'var(--text)', transition: 'all 0.15s' }}>
                        <GroupIcon name={em} size={22} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Group Name</label>
                  <input className="input" placeholder="e.g. Goa Trip 2025" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Description (optional)</label>
                  <input className="input" placeholder="What's this group for?" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={creating}>{creating ? 'Creating…' : 'Create Group'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
