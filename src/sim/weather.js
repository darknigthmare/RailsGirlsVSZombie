// Météo : tirage de la veille et effets de règles. s.rules.weather active les effets (coupés dans le Classic Siege de référence).
export const WEATHER_EFFECTS = {};
export function rollWeather(s, day) {
  if (day === 10) return 'MET05';
  if (day >= 5) { const r = s.weatherRandom(); if (r < 0.3) return 'MET04'; if (r < 0.52) return 'MET06'; }
  return ['MET03', 'MET02', 'MET01'][Math.floor(s.weatherRandom() * 3)];
}
