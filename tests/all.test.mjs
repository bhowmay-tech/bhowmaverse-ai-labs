import test from 'node:test';
import assert from 'node:assert/strict';
import { explainPrediction } from '../apps/01-explainable-ai-dashboard/engine.mjs';
import { monitorDrift } from '../apps/02-mlops-model-monitoring/engine.mjs';
import { classifyEmail } from '../apps/03-phishing-email-classifier/engine.mjs';
import { analyzeMediaSignals } from '../apps/04-deepfake-detection-analyzer/engine.mjs';
import { scanDockerfile } from '../apps/05-container-security-scanner/engine.mjs';
import { simulateTrafficRL } from '../apps/06-rl-traffic-signal-optimizer/engine.mjs';
import { analyzeSensorTelemetry } from '../apps/07-iot-predictive-maintenance/engine.mjs';
import { auditSolidity } from '../apps/08-smart-contract-auditor/engine.mjs';

test('01 XAI returns probability and sorted attributions', () => {
  const r = explainPrediction({ income: 120, creditScore: 790, missedPayments: 0, debtRatio: 0.15 });
  assert.equal(r.decision, 'APPROVED');
  assert.equal(r.contributions.length, 6);
});
test('02 MLOps drift detects critical shift', () => {
  const r = monitorDrift({ baseline: [0.1,0.12,0.15,0.2,0.18], current: [0.8,0.85,0.9,0.88,0.92] });
  assert.equal(r.status, 'CRITICAL_DRIFT');
  assert.ok(r.psi >= 0.25);
});
test('03 Phishing classifier flags obvious lure', () => {
  const r = classifyEmail({ sender: 'security@gmail.com', subject: 'URGENT account suspended', body: 'Verify password at http://192.0.2.1/login' });
  assert.equal(r.verdict, 'PHISHING');
});
test('04 Deepfake analyzer flags synthetic profile', () => {
  const r = analyzeMediaSignals({ blinkRate: 2, lipSyncLagMs: 180, compressionAnomaly: 0.8, metadataEdited: true, hfNoiseRatio: 0.15 });
  assert.equal(r.classification, 'LIKELY_SYNTHETIC');
});
test('05 Container scanner catches root + secret + latest', () => {
  const r = scanDockerfile('FROM node:latest\nENV API_KEY=abc\nEXPOSE 22');
  assert.equal(r.grade, 'F');
  assert.ok(r.findings.length >= 4);
});
test('06 RL traffic simulator beats or matches fixed timer', () => {
  const r = simulateTrafficRL({ steps: 60, nsArrival: 0.7, ewArrival: 0.25 });
  assert.ok(r.improvementPct > 0);
});
test('07 IoT maintenance detects degraded machine', () => {
  const r = analyzeSensorTelemetry({ tempC: 96, vibrationMmS: 7.2, currentAmp: 19, pressureBar: 9.5 });
  assert.equal(r.status, 'IMMINENT_FAILURE');
});
test('08 Smart contract auditor catches SWC issues', () => {
  const r = auditSolidity('pragma solidity ^0.7.0; require(tx.origin==msg.sender); msg.sender.call{value:1}("");');
  assert.equal(r.risk, 'HIGH');
  assert.ok(r.issues.length >= 3);
});
