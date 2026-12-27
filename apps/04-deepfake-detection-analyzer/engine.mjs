export function analyzeMediaSignals(input = {}) {
  const blinkRate = Number(input.blinkRate ?? 4);
  const lipSyncLagMs = Number(input.lipSyncLagMs ?? 140);
  const compressionAnomaly = Number(input.compressionAnomaly ?? 0.68);
  const metadataEdited = Boolean(input.metadataEdited ?? true);
  const hfNoiseRatio = Number(input.hfNoiseRatio ?? 0.25);

  const checks = [];
  let risk = 0;
  if (blinkRate < 8 || blinkRate > 35) { risk += 22; checks.push({ metric: 'Blink cadence anomaly', value: blinkRate + '/min', pts: 22 }); }
  if (lipSyncLagMs > 80) { risk += 24; checks.push({ metric: 'Audio-visual lip-sync lag', value: lipSyncLagMs + ' ms', pts: 24 }); }
  if (compressionAnomaly > 0.55) { risk += 22; checks.push({ metric: 'ELA compression inconsistency', value: compressionAnomaly.toFixed(2), pts: 22 }); }
  if (metadataEdited) { risk += 18; checks.push({ metric: 'Re-encoded / stripped EXIF metadata', value: 'Detected', pts: 18 }); }
  if (hfNoiseRatio < 0.35) { risk += 14; checks.push({ metric: 'Over-smoothed FFT spectrum', value: hfNoiseRatio.toFixed(2), pts: 14 }); }

  const probability = Math.min(99, risk);
  const classification = probability >= 60 ? 'LIKELY_SYNTHETIC' : probability >= 35 ? 'INCONCLUSIVE' : 'LIKELY_AUTHENTIC';
  return { syntheticProbability: probability, classification, checks };
}
