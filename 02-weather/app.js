'use strict';
const $ = selector => document.querySelector(selector);
const sample = {
  current: {temperature_2m:24, relative_humidity_2m:62, wind_speed_10m:12, weather_code:2},
  days: [
    {date:'Day 1',code:2,min:17,max:24},{date:'Day 2',code:0,min:20,max:28},
    {date:'Day 3',code:3,min:19,max:27},{date:'Day 4',code:80,min:18,max:26},
    {date:'Day 5',code:1,min:18,max:25}
  ]
};
const presets = {
  rajahmundry: {name:'Rajahmundry', admin1:'Andhra Pradesh', country:'India', feature_code:'PPL', latitude:17.00517, longitude:81.77784},
  kakinada: {name:'Kakinada', admin1:'Andhra Pradesh', country:'India', feature_code:'PPL', latitude:16.96036, longitude:82.23809}
};
let report, unit = 'C', request;
function label(place) { return [...new Set([place.name, place.admin1, place.country].filter(Boolean))].join(', '); }
function notice(message) { $('#notice').textContent = message; }
function show(name, values, demo, placeType) {
  report = { name, values, demo, placeType };
  $('#report').hidden = false;
  render();
}
function render() {
  if (!report) return;
  const { current, days } = report.values;
  $('#city-name').textContent = report.name;
  $('#source').textContent = report.demo ? 'Offline sample' : 'Live Open-Meteo forecast';
  const area = report.placeType === 'state' || report.placeType === 'district';
  $('#area-note').hidden = !area;
  $('#area-note').textContent = area ? 'Forecast is for the selected location’s mapped point, not the entire ' + report.placeType + '.' : '';
  $('#temperature').textContent = weatherModel.temperature(current.temperature_2m, unit);
  $('#conditions').textContent = weatherModel.condition(current.weather_code);
  const metric = (value, suffix) => Number.isFinite(value) ? value + suffix : 'Unavailable';
  $('#details').textContent = 'Humidity: ' + metric(current.relative_humidity_2m,'%') + ' · Wind: ' + metric(current.wind_speed_10m,' km/h');
  $('#forecast').replaceChildren(...days.map(day => {
    const card = document.createElement('article'); card.className = 'panel';
    const heading = document.createElement('h3');
    const date = new Date(day.date + 'T12:00:00Z');
    heading.textContent = Number.isNaN(date.getTime()) ? day.date : new Intl.DateTimeFormat('en', {weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(date);
    const summary = document.createElement('p');
    summary.textContent = weatherModel.condition(day.code);
    const range = document.createElement('p'); range.className = 'muted';
    range.textContent = 'Low ' + weatherModel.temperature(day.min,unit) + ' · High ' + weatherModel.temperature(day.max,unit);
    card.append(heading, summary, range);
    return card;
  }));
}
function run(operation) {
  request?.abort();
  const controller = new AbortController(); request = controller;
  const timeout = setTimeout(() => controller.abort(),8000);
  Promise.resolve().then(() => operation(controller.signal)).catch(() => {
    if (request === controller) notice('Live data is unavailable right now. Try again or use sample data.');
  }).finally(() => {
    clearTimeout(timeout);
    if (request === controller) request = null;
  });
}
async function json(url, params, signal) {
  const response = await fetch(url + '?' + new URLSearchParams(params), {signal});
  if (!response.ok) throw new Error('Weather service unavailable');
  return response.json();
}
function loadForecast(place) {
  const name = label(place);
  notice('Loading forecast for ' + name + '…');
  run(async signal => {
    const payload = await json('https://api.open-meteo.com/v1/forecast', {
      latitude:place.latitude, longitude:place.longitude, timezone:'auto', forecast_days:'5',
      current:'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
      daily:'weather_code,temperature_2m_min,temperature_2m_max'
    }, signal);
    if (signal.aborted) return;
    show(name,weatherModel.normalize(payload),false,weatherModel.placeType(place));
    notice('Forecast updated.');
  });
}
$('#search').addEventListener('submit',event => {
  event.preventDefault();
  let name = $('#city').value.trim();
  const scope = $('#scope').value;
  let kind = $('#kind').value;
  if (/\s+district$/i.test(name)) {
    name = name.replace(/\s+district$/i, '');
    if (kind === 'all') kind = 'district';
  }
  if (name.length < 2) { notice('Enter at least two characters.'); return; }
  $('#places').replaceChildren();
  if (/^india$/i.test(name)) {
    request?.abort(); request = null;
    notice('Searching across India. Enter a state, district, or city name to see a forecast.');
    return;
  }
  const areas = weatherModel.matchingAreas(name,indiaAreas,scope,kind);
  if (kind === 'state' || kind === 'district') { request?.abort(); request = null; showMatches(areas); return; }
  notice('Searching for places in ' + (scope === 'andhra' ? 'Andhra Pradesh' : 'India') + '…');
  run(async signal => {
    const query = scope === 'andhra' ? name.split(',')[0].trim() + ', Andhra Pradesh' : name;
    try {
      const payload = await json('https://geocoding-api.open-meteo.com/v1/search', {name:query,count:'50',language:'en',format:'json',countryCode:'IN'}, signal);
      if (signal.aborted) return;
      const cities = weatherModel.indianPlaces(payload,scope,'city');
      showMatches([...areas,...cities].slice(0,20));
    } catch (error) {
      if (signal.aborted || !areas.length) throw error;
      showMatches(areas);
    }
  });
});
function showMatches(results) {
  if (!results.length) { notice('No matching place. Try All places, All India, or search a nearby town.'); return; }
  if (results.length === 1) { loadForecast(results[0]); return; }
  notice('Choose a matching location.');
  for (const place of results) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'secondary';
    const type = weatherModel.placeType(place);
    const district = type === 'city' && place.admin2 ? ' · ' + place.admin2 + ' district' : '';
    button.textContent = label(place) + district + (type === 'state' || type === 'district' ? ' · ' + type : '');
    button.addEventListener('click', () => loadForecast(place));
    $('#places').append(button);
  }
}
$('#demo').addEventListener('click', () => {
  request?.abort(); request = null;
  $('#places').replaceChildren();
  show('Sample City',sample,true);
  notice('Sample data loaded. It does not describe current conditions.');
});
for (const button of document.querySelectorAll('[data-unit]')) {
  button.addEventListener('click',() => {
    unit = button.dataset.unit;
    for (const b of document.querySelectorAll('[data-unit]')) b.setAttribute('aria-pressed',String(b === button));
    render();
  });
}

function choosePreset(key) {
  const place = presets[key];
  if (!place) return;
  $('#places').replaceChildren();
  $('#city').value = place.name;
  loadForecast(place);
}
for (const button of document.querySelectorAll('[data-preset]')) {
  button.addEventListener('click', () => choosePreset(button.dataset.preset));
}
choosePreset('rajahmundry');
