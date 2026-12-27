import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { explainPrediction } from '../apps/01-explainable-ai-dashboard/engine.mjs';
import { monitorDrift } from '../apps/02-mlops-model-monitoring/engine.mjs';
import { classifyEmail } from '../apps/03-phishing-email-classifier/engine.mjs';
import { analyzeMediaSignals } from '../apps/04-deepfake-detection-analyzer/engine.mjs';
import { scanDockerfile } from '../apps/05-container-security-scanner/engine.mjs';
import { simulateTrafficRL } from '../apps/06-rl-traffic-signal-optimizer/engine.mjs';
import { analyzeSensorTelemetry } from '../apps/07-iot-predictive-maintenance/engine.mjs';
import { auditSolidity } from '../apps/08-smart-contract-auditor/engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 4300);

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };
const APIS = {
  '/api/01-explainable-ai-dashboard/explain': explainPrediction,
  '/api/02-mlops-model-monitoring/monitor': monitorDrift,
  '/api/03-phishing-email-classifier/scan': classifyEmail,
  '/api/04-deepfake-detection-analyzer/analyze': analyzeMediaSignals,
  '/api/05-container-security-scanner/scan': (b) => scanDockerfile(b.dockerfile || ''),
  '/api/06-rl-traffic-signal-optimizer/simulate': simulateTrafficRL,
  '/api/07-iot-predictive-maintenance/evaluate': analyzeSensorTelemetry,
  '/api/08-smart-contract-auditor/audit': (b) => auditSolidity(b.code || ''),
};

const sendJson = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
const readJson = (req) => new Promise((resolve, reject) => {
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 2e6) { req.destroy(); reject(new Error('Too large')); } });
  req.on('end', () => { if (!raw.trim()) return resolve({}); try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON')); } });
  req.on('error', reject);
});

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost:' + PORT);
    const p = url.pathname;
    if (p === '/api/health') return sendJson(res, 200, { ok: true, labs: 8 });
    if (APIS[p] && req.method === 'POST') return sendJson(res, 200, APIS[p](await readJson(req)));

    // Serve individual lab UIs from /apps/<slug>/*
    const m = p.match(/^\/apps\/([a-z0-9-]+)(\/.*)?$/);
    if (m) {
      const slug = m[1];
      const sub = !m[2] || m[2] === '/' ? '/index.html' : m[2];
      const file = path.normalize(path.join(ROOT, 'apps', slug, 'public', sub));
      if (!file.startsWith(path.join(ROOT, 'apps', slug, 'public'))) return sendJson(res, 403, { error: 'Forbidden' });
      if (fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
        return fs.createReadStream(file).pipe(res);
      }
      return sendJson(res, 404, { error: 'Lab asset not found' });
    }

    // Serve root portal
    const target = p === '/' ? '/index.html' : p;
    const pubFile = path.normalize(path.join(ROOT, 'public', target));
    if (!pubFile.startsWith(path.join(ROOT, 'public'))) return sendJson(res, 403, { error: 'Forbidden' });
    if (fs.existsSync(pubFile) && fs.statSync(pubFile).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(pubFile)] || 'application/octet-stream' });
      return fs.createReadStream(pubFile).pipe(res);
    }
    return sendJson(res, 404, { error: 'Not found' });
  } catch (e) {
    return sendJson(res, 400, { error: e?.message || 'Bad request' });
  }
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => console.log('BHOWMAVERSE AI Labs running at http://localhost:' + PORT));
}
export { server };
