const RULES = [
  { id: 'DKR-001', sev: 'HIGH', test: (s) => /^FROM\s+[^\s:]+(:latest)?\s*$/im.test(s), msg: 'Unpinned or :latest base image tag.', fix: 'Pin an explicit digest or version tag (e.g., node:22-alpine).' },
  { id: 'DKR-002', sev: 'CRITICAL', test: (s) => !/^USER\s+(?!root)\S+/im.test(s), msg: 'Container runs as root by default.', fix: 'Add a non-root USER instruction before CMD/ENTRYPOINT.' },
  { id: 'DKR-003', sev: 'CRITICAL', test: (s) => /(AWS_SECRET|API_KEY|PASSWORD|TOKEN)\s*=/i.test(s), msg: 'Hardcoded secret detected in ENV/ARG.', fix: 'Inject secrets at runtime via vault or secret mount.' },
  { id: 'DKR-004', sev: 'MEDIUM', test: (s) => /curl\s+.*\|\s*(sh|bash)/i.test(s), msg: 'Piping remote script directly into shell.', fix: 'Download, verify SHA256 checksum, then execute.' },
  { id: 'DKR-005', sev: 'LOW', test: (s) => !/^HEALTHCHECK\s+/im.test(s), msg: 'Missing HEALTHCHECK instruction.', fix: 'Add HEALTHCHECK to let orchestrators detect stalled containers.' },
  { id: 'DKR-006', sev: 'HIGH', test: (s) => /^EXPOSE\s+.*\b22\b/im.test(s), msg: 'SSH port 22 exposed inside container.', fix: 'Remove port 22 and use orchestrator exec instead.' },
];

export function scanDockerfile(dockerfile = '') {
  const findings = RULES.filter((r) => r.test(dockerfile)).map(({ id, sev, msg, fix }) => ({ id, severity: sev, message: msg, remediation: fix }));
  const penalty = findings.reduce((s, f) => s + (f.severity === 'CRITICAL' ? 28 : f.severity === 'HIGH' ? 18 : f.severity === 'MEDIUM' ? 10 : 5), 0);
  const postureScore = Math.max(0, 100 - penalty);
  return { postureScore, findingCount: findings.length, grade: postureScore >= 85 ? 'A' : postureScore >= 70 ? 'B' : postureScore >= 50 ? 'C' : 'F', findings };
}
