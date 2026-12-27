const SOL_RULES = [
  { id: 'SWC-107', sev: 'CRITICAL', re: /\.call\{value:/i, name: 'Potential Reentrancy', fix: 'Follow Checks-Effects-Interactions or add ReentrancyGuard.' },
  { id: 'SWC-115', sev: 'HIGH', re: /tx\.origin/i, name: 'Authorization via tx.origin', fix: 'Use msg.sender instead of tx.origin.' },
  { id: 'SWC-106', sev: 'HIGH', re: /selfdestruct\s*\(/i, name: 'Unprotected SELFDESTRUCT', fix: 'Restrict or remove selfdestruct logic.' },
  { id: 'SWC-104', sev: 'MEDIUM', re: /\.send\s*\(/i, name: 'Unchecked send() return value', fix: 'Verify boolean return or use call with checks.' },
  { id: 'SWC-102', sev: 'LOW', re: /pragma\s+solidity\s+\^?0\.[4-7]\./i, name: 'Outdated Solidity compiler', fix: 'Upgrade pragma solidity to >=0.8.20 for checked math.' },
];

export function auditSolidity(code = '') {
  const issues = SOL_RULES.filter((r) => r.re.test(code)).map(({ id, sev, name, fix }) => ({ id, severity: sev, title: name, remediation: fix }));
  const penalty = issues.reduce((s, i) => s + (i.severity === 'CRITICAL' ? 35 : i.severity === 'HIGH' ? 22 : i.severity === 'MEDIUM' ? 12 : 6), 0);
  const securityScore = Math.max(0, 100 - penalty);
  return { securityScore, issueCount: issues.length, risk: securityScore >= 85 ? 'LOW' : securityScore >= 60 ? 'MEDIUM' : 'HIGH', issues };
}
