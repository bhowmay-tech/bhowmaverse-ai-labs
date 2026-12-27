async function run() {
  const d = await (await fetch('/api/07-iot-predictive-maintenance/evaluate', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({
      tempC: Number(document.getElementById('temp').value),
      vibrationMmS: Number(document.getElementById('vib').value),
      currentAmp: Number(document.getElementById('cur').value),
      pressureBar: Number(document.getElementById('pres').value),
    })
  })).json();
  const cls = d.status === 'HEALTHY' ? 'ok' : d.status === 'MAINTENANCE_SOON' ? 'warn' : 'bad';
  document.getElementById('out').innerHTML =
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + d.healthScore + '%</strong><span>HEALTH INDEX</span></div>' +
      '<div class="kpi"><strong>' + d.rulHours + ' h</strong><span>EST. RUL</span></div>' +
      '<div class="kpi"><strong class="pill ' + cls + '">' + d.status + '</strong><span>STATUS</span></div>' +
    '</div>' +
    d.checks.map((c) => '<div class="item"><div class="row" style="justify-content:space-between"><strong>' + c.sensor + '</strong><span class="pill ' + (c.crit ? 'bad' : c.warn ? 'warn' : 'ok') + '">' + c.value + '</span></div></div>').join('');
}
document.getElementById('runBtn').addEventListener('click', run);
run();
