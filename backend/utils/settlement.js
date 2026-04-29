/**
 * Min-Cash-Flow greedy algorithm.
 * Minimizes the number of transactions needed to settle all debts in a group.
 * @param {Object} balances - { userId: netBalance }  (positive = owed money, negative = owes money)
 * @returns {Array} [{from, to, amount}]
 */
function computeSettlements(balances) {
  const debts = [];   // people who owe money
  const credits = []; // people who are owed money

  for (const [userId, amount] of Object.entries(balances)) {
    const rounded = Math.round(amount * 100) / 100;
    if (rounded < -0.01) debts.push({ userId, amount: rounded });
    else if (rounded > 0.01) credits.push({ userId, amount: rounded });
  }

  // Sort: largest debtor first, largest creditor first
  debts.sort((a, b) => a.amount - b.amount);
  credits.sort((a, b) => b.amount - a.amount);

  const transactions = [];
  let i = 0, j = 0;

  while (i < debts.length && j < credits.length) {
    const payAmount = Math.min(Math.abs(debts[i].amount), credits[j].amount);
    transactions.push({
      from: debts[i].userId,
      to: credits[j].userId,
      amount: Math.round(payAmount * 100) / 100,
    });
    debts[i].amount += payAmount;
    credits[j].amount -= payAmount;
    if (Math.abs(debts[i].amount) < 0.01) i++;
    if (credits[j].amount < 0.01) j++;
  }

  return transactions;
}

module.exports = { computeSettlements };
