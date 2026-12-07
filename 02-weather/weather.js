'use strict';
const weatherModel = {
  placeType(place) {
    if (place.feature_code === 'ADM1') return 'state';
    if (place.feature_code === 'ADM2') return 'district';
    if (/^PPL/.test(place.feature_code || '')) return 'city';
    return 'other';
  },
  indianPlaces(payload, scope = 'india', kind = 'all') {
    return weatherModel.locations(payload).filter(place => {
      if (place.country_code !== 'IN') return false;
      if (scope === 'andhra' && place.admin1 !== 'Andhra Pradesh' &&
        !(place.name === 'Andhra Pradesh' && weatherModel.placeType(place) === 'state')) return false;
      return kind === 'all' || weatherModel.placeType(place) === kind;
    });
  },
  matchingAreas(query, data, scope = 'india', kind = 'all') {
    const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().trim().replace(/\s+/g, ' ');
    const [rawName,rawState] = query.split(',');
    const name = normalize(rawName).replace(/^state of /, '');
    const region = rawState ? normalize(rawState) : '';
    if (kind === 'city' || !name) return [];
    return data.locations
      .filter(([label,code,,,level]) => {
        const state = data.states[code] || '';
        return (scope !== 'andhra' || code === '02') &&
          (kind === 'all' || (kind === 'state' ? level === 1 : level === 2)) &&
          (!region || normalize(state) === region || region === 'india' || region === 'in') &&
          normalize(label).startsWith(name);
      })
      .sort(([left], [right]) => Number(normalize(right) === name) - Number(normalize(left) === name))
      .slice(0,20)
      .map(([label,code,latitude,longitude,level]) => ({
        name:label, admin1:data.states[code] || '', country:'India', country_code:'IN', latitude, longitude,
        feature_code:level === 1 ? 'ADM1' : 'ADM2'
      }));
  },
  temperatureTrend(hours) {
    const points = hours.map((hour,index) => ({...hour,index})).filter(hour => Number.isFinite(hour.temp));
    if (points.length < 2) return null;
    const low = points.reduce((best,point) => point.temp < best.temp ? point : best);
    const high = points.reduce((best,point) => point.temp > best.temp ? point : best);
    const spread = high.temp - low.temp;
    const span = Math.max(1,hours.length-1);
    return {
      low, high, points:points.map(point => ({
        ...point, x:12 + 576 * point.index / span,
        y:67 - (spread ? (point.temp - (high.temp + low.temp)/2) / spread * 98 : 0)
      }))
    };
  },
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
    const { current, daily, hourly, timezone_abbreviation } = payload || {};
    if (!current || !Array.isArray(daily?.time) || !daily.time.length) throw new Error('Incomplete forecast');
    const hours = (Array.isArray(hourly?.time) ? hourly.time : [])
      .map((time, i) => ({time, temp:hourly.temperature_2m?.[i], rain:hourly.precipitation_probability?.[i],
        code:hourly.weather_code?.[i], humidity:hourly.relative_humidity_2m?.[i]}))
      .filter(hour => typeof hour.time === 'string');
    const nextHours = hours.filter(hour => !current.time || hour.time > current.time).slice(0,24);
    const humidityByDate = new Map();
    for (const hour of hours) {
      if (!Number.isFinite(hour.humidity)) continue;
      const date = hour.time.slice(0,10);
      const humidity = humidityByDate.get(date) || [];
      humidity.push(hour.humidity);
      humidityByDate.set(date,humidity);
    }
    return {
      current, timezone:timezone_abbreviation || '', hours:nextHours,
      days: daily.time.slice(0,5).map((date, i) => {
        const humidity = humidityByDate.get(date) || [];
        return {
          date, code:daily.weather_code?.[i], min:daily.temperature_2m_min?.[i], max:daily.temperature_2m_max?.[i],
          sunrise:daily.sunrise?.[i], sunset:daily.sunset?.[i], rain:daily.precipitation_probability_max?.[i],
          rainTotal:daily.precipitation_sum?.[i], wind:daily.wind_speed_10m_max?.[i],
          direction:daily.wind_direction_10m_dominant?.[i], uv:daily.uv_index_max?.[i],
          humidityLow:humidity.length ? Math.min(...humidity) : undefined,
          humidityHigh:humidity.length ? Math.max(...humidity) : undefined
        };
      })
    };
  }
};
if (typeof module !== 'undefined') module.exports = weatherModel;
