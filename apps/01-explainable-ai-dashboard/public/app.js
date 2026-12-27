async function run() {
  const body = {};
  for (const id of ['income','creditScore','debtRatio','yearsEmployed','missedPayments','savingsRatio']) {
    body[id] = Number(document.getElementById(id).value);
  }
  const d = await (await fetch('/api/01-explainable-ai-dashboard/explain', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })).json();
  const maxAbs = Math.max(0.1, ...d.contributions.map((c) => Math.abs(c.attribution)));
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.probability + '%</strong><span>APPROVAL PROBABILITY</span></div>' +
      '<div class="kpi"><strong>' + d.decision + '</strong><span>DECISION</span></div>' +
      '<div class="kpi"><strong>' + d.logOdds + '</strong><span>LOG-ODDS</span></div>' +
    '</div>' +
    '<p style="color:#c8dced">' + d.counterfactual + '</p>' +
    d.contributions.map((c) => {
      const pct = Math.min(100, Math.round(Math.abs(c.attribution) / maxAbs * 100));
      const cls = c.attribution >= 0 ? 'ok' : 'bad';
      return '<div class="item"><div class="row" style="justify-content:space-between"><strong>' + c.feature + ' = ' + c.value + '</strong><span class="pill ' + cls + '">' + (c.attribution >= 0 ? '+' : '') + c.attribution + '</span></div><div class="bar-wrap"><div class="bar" style="width:' + pct + '%;background:' + (c.attribution >= 0 ? '#6ee7b7' : '#f87171') + '"></div></div></div>';
    }).join('');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
