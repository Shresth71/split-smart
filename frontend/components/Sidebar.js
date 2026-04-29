import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Zap, Users, Banknote, Handshake } from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: <Zap size={18} />, label: 'Dashboard' },
  { href: '/groups', icon: <Users size={18} />, label: 'Groups' },
  { href: '/expenses', icon: <Banknote size={18} />, label: 'Expenses' },
  { href: '/settlements', icon: <Handshake size={18} />, label: 'Settlements' },
];

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0, bottom: 0, width: 240,
      background: 'var(--surface)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 50, padding: '24px 0',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg,#7c3aed,#6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(124,58,237,0.2)',
            flexShrink: 0,
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.5px' }}>SplitSmart</span>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(item => {
          const active = router.pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
              <motion.div
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                  background: active ? 'rgba(124,58,237,0.1)' : 'transparent',
                  color: active ? 'var(--accent2)' : 'var(--text-muted)',
                  fontWeight: active ? 600 : 400,
                  fontSize: 14,
                  transition: 'all 0.15s',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                {active && (
                  <motion.div
                    layoutId="sidebarActive"
                    style={{
                      position: 'absolute', left: 0, top: '25%', bottom: '25%',
                      width: 3, borderRadius: 99, background: 'var(--accent)',
                    }}
                  />
                )}
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User profile */}
      {user && (
        <div style={{ padding: '16px 16px 0', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px 16px' }}>
            {user.avatar
              ? <img src={user.avatar} alt={user.name} style={{ width: 32, height: 32, borderRadius: '50%' }} />
              : <div className="avatar avatar-placeholder" style={{ width: 32, height: 32, fontSize: 12 }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
            }
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
            </div>
          </div>
          <button 
            onClick={logout} 
            className="btn" 
            style={{ 
              width: '100%', 
              justifyContent: 'center', 
              fontSize: 13,
              background: 'rgba(239,68,68,0.1)',
              color: '#ef4444',
              border: '1px solid rgba(239,68,68,0.2)',
              fontWeight: 600
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </aside>
  );
}
