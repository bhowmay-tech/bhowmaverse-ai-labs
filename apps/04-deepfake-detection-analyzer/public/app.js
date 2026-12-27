async function run() {
  const d = await (await fetch('/api/04-deepfake-detection-analyzer/analyze', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      blinkRate: Number(document.getElementById('blink').value),
      lipSyncLagMs: Number(document.getElementById('lag').value),
      compressionAnomaly: Number(document.getElementById('comp').value),
      hfNoiseRatio: Number(document.getElementById('hf').value),
      metadataEdited: document.getElementById('meta').value === 'true',
    })
  })).json();
  const cls = d.classification === 'LIKELY_AUTHENTIC' ? 'ok' : d.classification === 'INCONCLUSIVE' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.syntheticProbability + '%</strong><span>SYNTHETIC RISK</span></div>' +
      '<div class="kpi"><strong class="pill ' + cls + '">' + d.classification + '</strong><span>CLASSIFICATION</span></div>' +
    '</div>' +
    d.checks.map((c) => '<div class="item"><strong>' + c.metric + '</strong> — ' + c.value + ' <span class="pill bad">+' + c.pts + '</span></div>').join('');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
