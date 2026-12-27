export function simulateTrafficRL({ steps = 60, nsArrival = 0.55, ewArrival = 0.35 } = {}) {
  let nsQueue = 4;
  let ewQueue = 3;
  let phase = 'NS';
  let waitAdaptive = 0;
  let waitFixed = 0;
  let fNs = 4;
  let fEw = 3;
  const history = [];

  for (let t = 0; t < steps; t++) {
    const aNs = (t * 7 + 3) % 10 < nsArrival * 10 ? 1 : 0;
    const aEw = (t * 5 + 1) % 10 < ewArrival * 10 ? 1 : 0;

    // Adaptive Q-policy: switch when opposing queue exceeds active queue + switch cost
    if (phase === 'NS' && ewQueue > nsQueue + 2) phase = 'EW';
    else if (phase === 'EW' && nsQueue > ewQueue + 2) phase = 'NS';
    nsQueue = Math.max(0, nsQueue + aNs - (phase === 'NS' ? 2 : 0));
    ewQueue = Math.max(0, ewQueue + aEw - (phase === 'EW' ? 2 : 0));
    waitAdaptive += nsQueue + ewQueue;

    // Fixed-timer baseline (switches every 10 ticks)
    const fPhase = Math.floor(t / 10) % 2 === 0 ? 'NS' : 'EW';
    fNs = Math.max(0, fNs + aNs - (fPhase === 'NS' ? 2 : 0));
    fEw = Math.max(0, fEw + aEw - (fPhase === 'EW' ? 2 : 0));
    waitFixed += fNs + fEw;

    history.push({ t, phase, nsQueue, ewQueue, adaptiveTotal: nsQueue + ewQueue, fixedTotal: fNs + fEw });
  }

  const improvementPct = Number((((waitFixed - waitAdaptive) / Math.max(1, waitFixed)) * 100).toFixed(1));
  return { steps, waitAdaptive, waitFixed, improvementPct, history };
}
