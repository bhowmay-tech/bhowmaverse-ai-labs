export function computePSI(expected = [], actual = [], bins = 5) {
  if (!expected.length || !actual.length) return 0;
  const all = expected.concat(actual);
  const min = Math.min(...all);
  const max = Math.max(...all) + 1e-6;
  const width = (max - min) / bins;
  const hist = (arr) => {
    const counts = new Array(bins).fill(0);
    for (const v of arr) {
      const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - min) / width)));
      counts[idx]++;
    }
    return counts.map((c) => Math.max(0.0001, c / arr.length));
  };
  const e = hist(expected);
  const a = hist(actual);
  let psi = 0;
  for (let i = 0; i < bins; i++) psi += (a[i] - e[i]) * Math.log(a[i] / e[i]);
  return Number(psi.toFixed(4));
}

export function monitorDrift(payload = {}) {
  const baseline = (payload.baseline || [0.2,0.25,0.3,0.35,0.32,0.28,0.4,0.38,0.33,0.29]).map(Number);
  const current = (payload.current || [0.55,0.62,0.7,0.68,0.74,0.8,0.61,0.58,0.72,0.66]).map(Number);
  const mean = (arr) => arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length);
  const baseMean = Number(mean(baseline).toFixed(4));
  const curMean = Number(mean(current).toFixed(4));
  const psi = computePSI(baseline, current, 5);
  const status = psi >= 0.25 ? 'CRITICAL_DRIFT' : psi >= 0.1 ? 'MODERATE_DRIFT' : 'STABLE';
  const shiftPct = Number((((curMean - baseMean) / (Math.abs(baseMean) || 1)) * 100).toFixed(1));
  return { psi, status, baseMean, curMean, shiftPct, recommendation: status === 'CRITICAL_DRIFT' ? 'Trigger retraining pipeline and inspect upstream feature schema.' : status === 'MODERATE_DRIFT' ? 'Schedule shadow model evaluation and increase logging.' : 'No action required — distribution within bounds.' };
}
