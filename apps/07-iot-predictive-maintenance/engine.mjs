export function analyzeSensorTelemetry({ tempC = 78, vibrationMmS = 4.2, currentAmp = 14.5, pressureBar = 6.8 } = {}) {
  const checks = [
    { sensor: 'Temperature', value: tempC + ' °C', ratio: Math.min(1.5, tempC / 85), warn: tempC > 75, crit: tempC > 90 },
    { sensor: 'Vibration', value: vibrationMmS + ' mm/s', ratio: Math.min(1.5, vibrationMmS / 4.5), warn: vibrationMmS > 3.5, crit: vibrationMmS > 6 },
    { sensor: 'Motor Current', value: currentAmp + ' A', ratio: Math.min(1.5, currentAmp / 16), warn: currentAmp > 14, crit: currentAmp > 18 },
    { sensor: 'Hydraulic Pressure', value: pressureBar + ' bar', ratio: Math.min(1.5, pressureBar / 8), warn: pressureBar > 7.5 || pressureBar < 4, crit: pressureBar > 9 || pressureBar < 3 },
  ];
  const penalty = checks.reduce((s, c) => s + (c.crit ? 26 : c.warn ? 12 : 0), 0);
  const healthScore = Math.max(5, 100 - penalty);
  const rulHours = Math.round(healthScore * 14.5);
  const status = healthScore < 45 ? 'IMMINENT_FAILURE' : healthScore < 75 ? 'MAINTENANCE_SOON' : 'HEALTHY';
  return { healthScore, rulHours, status, checks };
}
