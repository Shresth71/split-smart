import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Bell, Banknote, CheckCircle, Hand, Handshake } from 'lucide-react';

export default function Navbar({ title }) {
  const { user, api } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!user) return;
    api.get('/api/notifications').then(r => setNotifications(r.data)).catch(() => {});
  }, [user]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    await api.put('/api/notifications/read-all').catch(() => {});
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const typeIcon = { expense_added: <Banknote size={16} />, settlement_paid: <CheckCircle size={16} />, friend_added: <Hand size={16} />, settlement_request: <Handshake size={16} /> };

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: 32, gap: 16,
    }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.3px' }}>{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} ref={ref}>
        {/* Bell */}
        <div style={{ position: 'relative' }}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen(v => !v)}
            style={{
              width: 38, height: 38, borderRadius: 'var(--radius-sm)',
              background: 'var(--surface2)', border: '1px solid var(--border)',
              cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          ><Bell size={20} color="#FACC15" style={{ filter: 'drop-shadow(0 0 2px rgba(250, 204, 21, 0.5))' }} /></motion.button>
          {unread > 0 && (
            <span style={{
              position: 'absolute', top: -4, right: -4, width: 18, height: 18,
              background: 'var(--accent)', borderRadius: '50%', fontSize: 10,
              fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
            }}>{unread > 9 ? '9+' : unread}</span>
          )}

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute', right: 0, top: 46, width: 320,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  borderRadius: 14, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  zIndex: 200,
                }}
              >
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
                  {unread > 0 && <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--accent2)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Mark all read</button>}
                </div>
                <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>No notifications yet</div>
                  ) : notifications.map(n => (
                    <div key={n._id} style={{
                      padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'flex-start',
                      background: n.read ? 'transparent' : 'rgba(124,58,237,0.05)',
                      borderBottom: '1px solid var(--border)',
                    }}>
                      <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{typeIcon[n.type] || <Bell size={16} />}</span>
                      <div>
                        <p style={{ fontSize: 13, lineHeight: 1.4 }}>{n.message}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                          {new Date(n.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        {user?.avatar
          ? <img src={user.avatar} alt={user.name} style={{ width: 34, height: 34, borderRadius: '50%', border: '2px solid var(--border)' }} />
          : <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: 'var(--accent2)' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
        }
      </div>
    </header>
  );
}
