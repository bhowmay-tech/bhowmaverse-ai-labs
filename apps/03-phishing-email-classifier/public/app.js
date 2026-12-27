async function run() {
  const d = await (await fetch('/api/03-phishing-email-classifier/scan', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ sender: document.getElementById('sender').value, subject: document.getElementById('subject').value, body: document.getElementById('body').value })
  })).json();
  const cls = d.verdict === 'SAFE' ? 'ok' : d.verdict === 'SUSPICIOUS' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.riskScore + '/100</strong><span>RISK SCORE</span></div>' +
      '<div class="kpi"><strong class="pill ' + cls + '">' + d.verdict + '</strong><span>VERDICT</span></div>' +
      '<div class="kpi"><strong>' + d.urlCount + '</strong><span>URLS FOUND</span></div>' +
    '</div>' +
    (d.signals.length ? d.signals.map((s) => '<div class="item"><strong>' + s.name + ' (+' + s.weight + ')</strong><div style="color:#9eaab8;font-size:13px">' + s.detail + '</div></div>').join('') : '<p class="pill ok">No phishing indicators detected.</p>');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
