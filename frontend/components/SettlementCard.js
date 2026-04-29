import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function SettlementCard({ txn, groupId, onPaid, index = 0 }) {
  const { api } = useAuth();
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/settlements/pay', {
        toUserId: txn.to._id,
        groupId,
        amount: txn.amount,
      });

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: 'INR',
        name: 'SplitSmart',
        description: `Pay ${txn.to.name}`,
        order_id: data.order.id,
        handler: async (response) => {
          try {
            await api.post('/api/settlements/verify', {
              ...response,
              settlementId: data.settlementId,
            });
            toast.success('Payment successful!');
            onPaid?.();
          } catch {
            toast.error('Payment verification failed');
          }
        },
        prefill: { name: txn.from?.name, email: txn.from?.email },
        theme: { color: '#7c3aed' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => toast.error('Payment failed'));
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not initiate payment');
    } finally {
      setLoading(false);
    }
  };

  const Avatar = ({ u }) => u?.avatar
    ? <img src={u.avatar} alt={u.name} style={{ width: 36, height: 36, borderRadius: '50%' }} />
    : <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--accent2)' }}>
        {u?.name?.[0]?.toUpperCase()}
      </div>;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="card"
      style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}
    >
      <Avatar u={txn.from} />
      <div style={{ flex: 1, minWidth: 160 }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>
          {txn.from?.name} → {txn.to?.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>owes</div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent2)', letterSpacing: '-0.5px' }}>
        ₹{txn.amount.toFixed(2)}
      </div>
      <Avatar u={txn.to} />
      <button
        onClick={handlePay}
        className="btn btn-primary"
        disabled={loading}
        style={{ minWidth: 90, borderRadius: 99 }}
      >
        {loading ? '…' : 'Pay Now'}
      </button>
    </motion.div>
  );
}
