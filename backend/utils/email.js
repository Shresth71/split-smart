const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const base = (body) => `
  <div style="font-family:Inter,sans-serif;max-width:520px;margin:auto;background:#0f0f17;color:#e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#7c3aed,#6366f1);padding:24px 32px;">
      <h1 style="margin:0;font-size:22px;letter-spacing:-0.5px;">💸 SplitSmart</h1>
    </div>
    <div style="padding:28px 32px;">${body}</div>
    <div style="padding:16px 32px;font-size:12px;color:#64748b;border-top:1px solid #1e1e2e;">
      SplitSmart · Smart expense splitting
    </div>
  </div>`;

async function sendExpenseNotification({ toEmail, toName, expenseTitle, amount, groupName, paidByName }) {
  try {
    await transporter.sendMail({
      from: `"SplitSmart" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `New expense in ${groupName}`,
      html: base(`
        <p>Hi <strong>${toName}</strong>,</p>
        <p><strong>${paidByName}</strong> added <em>"${expenseTitle}"</em> — <strong>₹${amount}</strong> in <strong>${groupName}</strong>.</p>
        <p>Login to SplitSmart to view your share and settle up.</p>`),
    });
  } catch (e) { console.error('Email error:', e.message); }
}

async function sendSettlementConfirmation({ toEmail, toName, amount, fromName, groupName }) {
  try {
    await transporter.sendMail({
      from: `"SplitSmart" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Payment received from ${fromName}`,
      html: base(`
        <p>Hi <strong>${toName}</strong>,</p>
        <p><strong>${fromName}</strong> paid you <strong>₹${amount}</strong> for <strong>${groupName}</strong>. 🎉</p>
        <p>You're all settled up!</p>`),
    });
  } catch (e) { console.error('Email error:', e.message); }
}

module.exports = { sendExpenseNotification, sendSettlementConfirmation };
