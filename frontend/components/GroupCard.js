import Link from 'next/link';
import { motion } from 'framer-motion';

export default function GroupCard({ group, index = 0 }) {
  const memberCount = group.members?.length ?? 0;

  return (
    <Link href={`/groups/${group._id}`} style={{ textDecoration: 'none' }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06, duration: 0.3 }}
        whileHover={{ y: -3 }}
        className="card"
        style={{ cursor: 'pointer', height: '100%' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(99,102,241,0.05))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid rgba(124,58,237,0.15)',
            color: 'var(--accent2)',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <span className="badge badge-accent" style={{ fontSize: 10 }}>{memberCount} Members</span>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, letterSpacing: '-0.2px' }}>{group.name}</h3>
        {group.description && (
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {group.description}
          </p>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: -6, marginTop: 'auto', paddingTop: 12 }}>
          {group.members?.slice(0, 5).map((m, i) => (
            <div key={m._id} style={{ marginLeft: i > 0 ? -8 : 0, zIndex: 5 - i }}>
              {m.avatar
                ? <img src={m.avatar} alt={m.name} style={{ width: 26, height: 26, borderRadius: '50%', border: '2px solid var(--surface)' }} />
                : <div style={{ width: 26, height: 26, borderRadius: '50%', border: '2px solid var(--surface)', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--accent2)' }}>
                    {m.name?.[0]?.toUpperCase()}
                  </div>
              }
            </div>
          ))}
          {memberCount > 5 && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>+{memberCount - 5}</span>}
        </div>
      </motion.div>
    </Link>
  );
}
