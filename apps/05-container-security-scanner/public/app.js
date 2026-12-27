async function run() {
  const d = await (await fetch('/api/05-container-security-scanner/scan', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ dockerfile: document.getElementById('df').value })
  })).json();
  const gCls = d.grade === 'A' ? 'ok' : d.grade === 'B' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.postureScore + '/100</strong><span>POSTURE SCORE</span></div>' +
      '<div class="kpi"><strong class="pill ' + gCls + '">GRADE ' + d.grade + '</strong><span>SECURITY GRADE</span></div>' +
      '<div class="kpi"><strong>' + d.findingCount + '</strong><span>FINDINGS</span></div>' +
    '</div>' +
    d.findings.map((f) => '<div class="item"><span class="pill ' + (f.severity === 'CRITICAL' || f.severity === 'HIGH' ? 'bad' : 'warn') + '">' + f.id + ' · ' + f.severity + '</span> <strong>' + f.message + '</strong><div style="color:#9eaab8;font-size:12px;margin-top:4px">Fix: ' + f.remediation + '</div></div>').join('');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
