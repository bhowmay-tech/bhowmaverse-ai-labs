async function run() {
  const parse = (s) => s.split(',').map((x) => Number(x.trim())).filter((x) => !Number.isNaN(x));
  const d = await (await fetch('/api/02-mlops-model-monitoring/monitor', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ baseline: parse(document.getElementById('base').value), current: parse(document.getElementById('cur').value) })
  })).json();
  const cls = d.status === 'STABLE' ? 'ok' : d.status === 'MODERATE_DRIFT' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.psi + '</strong><span>PSI SCORE</span></div>' +
      '<div class="kpi"><strong class="pill ' + cls + '">' + d.status + '</strong><span>STATUS</span></div>' +
      '<div class="kpi"><strong>' + d.baseMean + ' → ' + d.curMean + '</strong><span>MEAN SHIFT</span></div>' +
      '<div class="kpi"><strong>' + d.shiftPct + '%</strong><span>SHIFT %</span></div>' +
    '</div>' +
    '<p>' + d.recommendation + '</p>';
}
document.getElementById('runBtn').addEventListener('click', run);
run();
