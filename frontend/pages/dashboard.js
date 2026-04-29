import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Banknote, User, Users, ClipboardList, PieChart, Mailbox, Pizza, Car, Film, Package } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const CAT_COLORS = {
  food: '#f97316', transport: '#3b82f6', accommodation: '#8b5cf6',
  entertainment: '#ec4899', shopping: '#06b6d4', utilities: '#84cc16', other: '#64748b',
};

export default function Dashboard() {
  const { api, user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/api/expenses'), api.get('/api/groups')])
      .then(([e, g]) => { setExpenses(e.data); setGroups(g.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Stats
  const totalSpent = expenses.reduce((s, e) => s + (e.paidBy?._id === user?._id ? e.amount : 0), 0);
  const myShare = expenses.reduce((s, e) => {
    const split = e.splits?.find(sp => sp.user?._id === user?._id);
    return s + (split?.amount || 0);
  }, 0);

  // Category breakdown
  const catTotals = {};
  expenses.forEach(e => {
    if (e.paidBy?._id === user?._id) catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
  });

  const doughnutData = {
    labels: Object.keys(catTotals).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{
      data: Object.values(catTotals),
      backgroundColor: Object.keys(catTotals).map(k => CAT_COLORS[k] || '#64748b'),
      borderColor: 'transparent',
      borderWidth: 0,
      hoverOffset: 6,
    }],
  };

  // Monthly spending (last 6 months)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    return { label: d.toLocaleString('default', { month: 'short' }), month: d.getMonth(), year: d.getFullYear() };
  });
  const monthlyData = months.map(m => expenses
    .filter(e => {
      const d = new Date(e.createdAt);
      return e.paidBy?._id === user?._id && d.getMonth() === m.month && d.getFullYear() === m.year;
    })
    .reduce((s, e) => s + e.amount, 0)
  );

  const barData = {
    labels: months.map(m => m.label),
    datasets: [{
      label: 'Spent (₹)',
      data: monthlyData,
      backgroundColor: 'rgba(124,58,237,0.7)',
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const chartOpts = {
    responsive: true,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#18181f', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1 } },
    scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } } },
  };

  const stats = [
    { label: 'Total Paid', value: `₹${totalSpent.toFixed(0)}`, icon: <Banknote size={20} />, color: '#7c3aed' },
    { label: 'My Share', value: `₹${myShare.toFixed(0)}`, icon: <User size={20} />, color: '#6366f1' },
    { label: 'Groups', value: groups.length, icon: <Users size={20} />, color: '#10b981' },
    { label: 'Expenses', value: expenses.length, icon: <ClipboardList size={20} />, color: '#f59e0b' },
  ];

  return (
    <Layout title="Dashboard">
      <Head><title>Dashboard — SplitSmart</title></Head>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 28 }}>
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="card stat-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="stat-label">{s.label}</span>
                  <span style={{ fontSize: 20 }}>{s.icon}</span>
                </div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20, marginBottom: 28 }}>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, color: 'var(--text-subtle)' }}>Spending by Category</h3>
              {Object.keys(catTotals).length > 0
                ? <Doughnut data={doughnutData} options={{ ...chartOpts, scales: undefined, plugins: { ...chartOpts.plugins, legend: { display: true, position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12, padding: 12 } } } }} />
                : <div className="empty"><div className="empty-icon"><PieChart size={32} /></div><span>No expenses yet</span></div>
              }
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }} className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, color: 'var(--text-subtle)' }}>Monthly Spending</h3>
              <Bar data={barData} options={chartOpts} />
            </motion.div>
          </div>

          {/* Recent expenses */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-subtle)' }}>Recent Expenses</h3>
            {expenses.slice(0, 8).length === 0
              ? <div className="empty"><div className="empty-icon"><Mailbox size={32} /></div><span>No expenses yet. Add one in a group!</span></div>
              : expenses.slice(0, 8).map(e => (
                <div key={e._id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>{e.category === 'food' ? <Pizza size={20} /> : e.category === 'transport' ? <Car size={20} /> : e.category === 'entertainment' ? <Film size={20} /> : <Package size={20} />}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.group?.name} · {e.paidBy?.name}</div>
                  </div>
                  <div style={{ fontWeight: 600, color: e.paidBy?._id === user?._id ? 'var(--success)' : 'var(--text)' }}>
                    ₹{e.amount.toFixed(2)}
                  </div>
                </div>
              ))
            }
          </motion.div>
        </>
      )}
    </Layout>
  );
}
