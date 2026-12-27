const WEIGHTS = {
  income: 0.42,
  creditScore: 0.55,
  debtRatio: -0.48,
  yearsEmployed: 0.28,
  missedPayments: -0.62,
  savingsRatio: 0.31,
};
const BASE = { income: 60, creditScore: 680, debtRatio: 0.32, yearsEmployed: 4, missedPayments: 0.5, savingsRatio: 0.18 };
const SCALE = { income: 50, creditScore: 120, debtRatio: 0.2, yearsEmployed: 5, missedPayments: 1, savingsRatio: 0.15 };

function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

export function explainPrediction(input = {}) {
  const x = {
    income: Number(input.income ?? 75),
    creditScore: Number(input.creditScore ?? 720),
    debtRatio: Number(input.debtRatio ?? 0.25),
    yearsEmployed: Number(input.yearsEmployed ?? 5),
    missedPayments: Number(input.missedPayments ?? 0),
    savingsRatio: Number(input.savingsRatio ?? 0.22),
  };
  let z = 0.15;
  const contributions = [];
  for (const [k, w] of Object.entries(WEIGHTS)) {
    const norm = (x[k] - BASE[k]) / SCALE[k];
    const phi = Number((w * norm).toFixed(4));
    z += phi;
    contributions.push({ feature: k, value: x[k], baseline: BASE[k], attribution: phi, impact: phi >= 0 ? 'positive' : 'negative' });
  }
  contributions.sort((a, b) => Math.abs(b.attribution) - Math.abs(a.attribution));
  const probability = Number((sigmoid(z) * 100).toFixed(1));
  const decision = probability >= 65 ? 'APPROVED' : probability >= 45 ? 'REVIEW' : 'DECLINED';
  const topNeg = contributions.find((c) => c.attribution < 0);
  const counterfactual = topNeg
    ? `Improving ${topNeg.feature} toward ${BASE[topNeg.feature]} would remove ${Math.abs(topNeg.attribution).toFixed(2)} log-odds penalty.`
    : 'All features contribute positively or neutrally vs baseline.';
  return { probability, decision, logOdds: Number(z.toFixed(4)), baseLogOdds: 0.15, contributions, counterfactual };
}
