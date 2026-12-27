async function run() {
  const d = await (await fetch('/api/06-rl-traffic-signal-optimizer/simulate', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ steps: Number(document.getElementById('steps').value), nsArrival: Number(document.getElementById('ns').value), ewArrival: Number(document.getElementById('ew').value) })
  })).json();
  document.getElementById('kpis').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.waitAdaptive + '</strong><span>ADAPTIVE WAIT</span></div>' +
      '<div class="kpi"><strong>' + d.waitFixed + '</strong><span>FIXED WAIT</span></div>' +
      '<div class="kpi"><strong>' + d.improvementPct + '%</strong><span>CONGESTION REDUCTION</span></div>' +
    '</div>';
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const maxQ = Math.max(4, ...d.history.map((h) => Math.max(h.adaptiveTotal, h.fixedTotal)));
  const draw = (key, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.beginPath();
    d.history.forEach((h, i) => {
      const x = 20 + (i / Math.max(1, d.history.length - 1)) * (cv.width - 40);
      const y = cv.height - 20 - (h[key] / maxQ) * (cv.height - 40);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  draw('fixedTotal', '#f87171');
  draw('adaptiveTotal', '#6ee7b7');
  ctx.fillStyle = '#f87171'; ctx.fillText('Fixed Timer', 22, 18);
  ctx.fillStyle = '#6ee7b7'; ctx.fillText('Adaptive Policy', 120, 18);
}
document.getElementById('runBtn').addEventListener('click', run);
run();
