const URGENCY = ['urgent','immediately','suspended','verify now','act now','locked','expire','24 hours','final warning'];
const CREDS = ['password','otp','bank account','credit card','social security','pin','login here','wire transfer'];

export function classifyEmail({ sender = '', subject = '', body = '' } = {}) {
  const text = (subject + ' ' + body).toLowerCase();
  const signals = [];
  let score = 0;

  const uHits = URGENCY.filter((k) => text.includes(k));
  if (uHits.length) { score += Math.min(35, uHits.length * 14); signals.push({ name: 'Urgency pressure', detail: uHits.join(', '), weight: Math.min(35, uHits.length * 14) }); }

  const cHits = CREDS.filter((k) => text.includes(k));
  if (cHits.length) { score += Math.min(35, cHits.length * 18); signals.push({ name: 'Credential / payment lure', detail: cHits.join(', '), weight: Math.min(35, cHits.length * 18) }); }

  const urls = text.match(/https?:\/\/[^\s"'<>]+/g) || [];
  const riskyUrls = urls.filter((u) => /http:\/\/|\d+\.\d+\.\d+\.\d+|bit\.ly|tinyurl|@/.test(u));
  if (riskyUrls.length) { score += 25; signals.push({ name: 'Suspicious URL pattern', detail: riskyUrls.join(', '), weight: 25 }); }

  if (sender && /support|admin|security|billing/i.test(sender) && /@(gmail|yahoo|hotmail|outlook)\./i.test(sender)) {
    score += 20;
    signals.push({ name: 'Spoofed brand on free webmail', detail: sender, weight: 20 });
  }

  score = Math.min(100, score);
  const verdict = score >= 60 ? 'PHISHING' : score >= 30 ? 'SUSPICIOUS' : 'SAFE';
  return { riskScore: score, verdict, urlCount: urls.length, signals };
}
