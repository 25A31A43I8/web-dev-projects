'use strict';
const weatherModel = {
  condition(code) {
    if (!Number.isFinite(code)) return 'Unavailable';
    if (code === 0) return 'Clear';
    if (code === 1 || code === 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Fog';
    if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Rain showers';
    if (code === 85 || code === 86) return 'Snow showers';
    if (code >= 95 && code <= 99) return 'Thunderstorms';
    return 'Unavailable';
  },
  temperature(c, unit) {
    return Number.isFinite(c) ? Math.round(unit === 'F' ? c * 9 / 5 + 32 : c) + '°' + unit : 'Unavailable';
  },
  locations(payload) {
    const results = payload?.results;
    return Array.isArray(results) ? results.filter(p => typeof p?.name === 'string' && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)) : [];
  },
  normalize(payload) {
    const { current, daily } = payload || {};
    if (!current || !Array.isArray(daily?.time) || !daily.time.length) throw new Error('Incomplete forecast');
    return {
      current,
      days: daily.time.slice(0,5).map((date, i) => ({
        date, code:daily.weather_code?.[i], min:daily.temperature_2m_min?.[i], max:daily.temperature_2m_max?.[i]
      }))
    };
  }
};
if (typeof module !== 'undefined') module.exports = weatherModel;
