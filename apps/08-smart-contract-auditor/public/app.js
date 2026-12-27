async function run() {
  const d = await (await fetch('/api/08-smart-contract-auditor/audit', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ code: document.getElementById('sol').value })
  })).json();
  const cls = d.risk === 'LOW' ? 'ok' : d.risk === 'MEDIUM' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.securityScore + '/100</strong><span>SECURITY SCORE</span></div>' +
      '<div class="kpi"><strong class="pill ' + cls + '">' + d.risk + ' RISK</strong><span>RISK LEVEL</span></div>' +
      '<div class="kpi"><strong>' + d.issueCount + '</strong><span>SWC ISSUES</span></div>' +
    '</div>' +
    d.issues.map((i) => '<div class="item"><span class="pill ' + (i.severity === 'CRITICAL' || i.severity === 'HIGH' ? 'bad' : 'warn') + '">' + i.id + ' · ' + i.severity + '</span> <strong>' + i.title + '</strong><div style="color:#9eaab8;font-size:12px;margin-top:4px">Fix: ' + i.remediation + '</div></div>').join('');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
