'use strict';
const $ = selector => document.querySelector(selector);
const sample = {
  current: {temperature_2m:24, apparent_temperature:25, relative_humidity_2m:62,
    wind_speed_10m:12, wind_direction_10m:90, weather_code:2, cloud_cover:45,
    surface_pressure:1012, precipitation:0},
  timezone: '',
  hours: Array.from({length:24}, (_,i) => ({
    time:'Sample ' + String(i + 1).padStart(2,'0'), temp:Math.round(23 + 5 * Math.sin(i / 5)),
    code:i < 10 ? 2 : 1, rain:i < 10 ? 20 : 10
  })),
  days: [
    {date:'Day 1',code:2,min:17,max:24},{date:'Day 2',code:0,min:20,max:28},
    {date:'Day 3',code:3,min:19,max:27},{date:'Day 4',code:80,min:18,max:26},
    {date:'Day 5',code:1,min:18,max:25}
  ].map((day,i) => ({...day,sunrise:'06:20',sunset:'17:40',rain:i===3?60:15,rainTotal:i===3?3:0,
    wind:13+i,direction:90,uv:4,humidityLow:52,humidityHigh:72}))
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
function valueWithUnit(value,suffix) {
  return Number.isFinite(value) ? value + suffix : 'Unavailable';
}
function clock(time) {
  if (!time) return 'Unavailable';
  return time.includes('T') ? time.split('T')[1] : time;
}
function direction(degrees) {
  if (!Number.isFinite(degrees)) return 'Unavailable';
  return ['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees / 45) % 8] + ' (' + degrees + '°)';
}
function humidityRange(low,high) {
  return Number.isFinite(low) && Number.isFinite(high) ? low + '–' + high + '%' : 'Unavailable';
}
function element(tag,text,className) {
  const el=document.createElement(tag);
  if (text !== undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}
function metrics(list) {
  return list.map(([name,value]) => {
    const row=element('div'); row.append(element('dt',name),element('dd',value)); return row;
  });
}
function svgElement(tag, attributes) {
  const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,value] of Object.entries(attributes)) item.setAttribute(key,String(value));
  return item;
}
function renderTrend(hours) {
  const trend=weatherModel.temperatureTrend(hours);
  $('#temperature-trend').hidden=!trend;
  if (!trend) return;
  const {points,low,high}=trend;
  $('#trend-range').replaceChildren(...metrics([
    ['Low',weatherModel.temperature(low.temp,unit)+' · '+clock(low.time)],
    ['High',weatherModel.temperature(high.temp,unit)+' · '+clock(high.time)]
  ]));
  const grid=[18,67,116].map(y=>svgElement('line',{x1:12,y1:y,x2:588,y2:y,class:'trend-gridline'}));
  const coordinates=points.map(point=>point.x.toFixed(1)+','+point.y.toFixed(1)).join(' ');
  const fill=svgElement('polygon',{points:points[0].x+',130 '+coordinates+' '+points.at(-1).x+',130',class:'trend-fill'});
  const line=svgElement('polyline',{points:coordinates,class:'trend-line'});
  const max=points.find(point=>point.index===high.index);
  const marker=svgElement('circle',{cx:max.x,cy:max.y,r:4.5,class:'trend-marker'});
  $('#trend-chart').replaceChildren(...grid,fill,line,marker);
  const ticks=[points[0],points[Math.floor(points.length/2)],points.at(-1)];
  $('#trend-axis').replaceChildren(...ticks.map(p=>element('span',clock(p.time))));
}
function render() {
  if (!report) return;
  const { current, days, hours, timezone } = report.values;
  const opened=new Set([...document.querySelectorAll('#forecast .day-card.is-open')].map(e=>e.dataset.date));
  $('#city-name').textContent = report.name;
  $('#source').textContent = report.demo ? 'Offline sample' : 'Live Open-Meteo forecast';
  $('#updated').textContent = report.demo ? 'Illustrative values · not current weather' :
    (current.time ? 'Forecast time: ' + current.time.replace('T',' · ') + (timezone ? ' ' + timezone : '') : 'Local time');
  const area = report.placeType === 'state' || report.placeType === 'district';
  $('#area-note').hidden = !area;
  $('#area-note').textContent = area ? 'Forecast is for the selected location’s mapped point, not the entire ' + report.placeType + '.' : '';
  $('#temperature').textContent = weatherModel.temperature(current.temperature_2m, unit);
  $('#conditions').textContent = weatherModel.condition(current.weather_code);
  $('#feels-inline').textContent = 'Feels like ' + weatherModel.temperature(current.apparent_temperature,unit);
  $('#metrics').replaceChildren(...metrics([
    ['Next hour rain chance',valueWithUnit(hours[0]?.rain,'%')],
    ['Humidity',valueWithUnit(current.relative_humidity_2m,'%')],
    ['Wind speed',valueWithUnit(current.wind_speed_10m,' km/h')],
    ['Wind direction',direction(current.wind_direction_10m)],
    ['Cloud cover',valueWithUnit(current.cloud_cover,'%')],
    ['Surface pressure',valueWithUnit(current.surface_pressure,' hPa')],
    ['Current precipitation',valueWithUnit(current.precipitation,' mm')],
    ['Sunrise',clock(days[0]?.sunrise)],['Sunset',clock(days[0]?.sunset)]
  ]));
  renderTrend(hours);
  $('#hours-empty').hidden = Boolean(hours.length);
  $('#hours').replaceChildren(...hours.map(hour => {
    const card=element('li',undefined,'hour-card'), time=element('time',clock(hour.time));
    if (!report.demo) time.dateTime=hour.time;
    card.append(time,element('strong',weatherModel.temperature(hour.temp,unit)),
      element('span',weatherModel.condition(hour.code)),element('span','Rain: '+valueWithUnit(hour.rain,'%')));
    return card;
  }));
  $('#forecast').replaceChildren(...days.map((day,index) => {
    const card=element('article',undefined,'day-card'); card.dataset.date=day.date;
    const date=new Date(day.date+'T12:00:00Z');
    const dayLabel=Number.isNaN(date.getTime()) ? day.date : new Intl.DateTimeFormat('en',{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'}).format(date);
    const heading=element('button',undefined,'day-toggle'); heading.type='button'; heading.append(element('strong',dayLabel), element('span',
      weatherModel.condition(day.code)+' · Low '+weatherModel.temperature(day.min,unit)+' · High '+weatherModel.temperature(day.max,unit)));
    const dl=element('dl',undefined,'metric-grid');
    dl.append(...metrics([
      ['Peak rain chance',valueWithUnit(day.rain,'%')],['Precipitation total',valueWithUnit(day.rainTotal,' mm')],
      ['Humidity range',humidityRange(day.humidityLow,day.humidityHigh)],['Peak wind',valueWithUnit(day.wind,' km/h')],
      ['Dominant wind',direction(day.direction)],['Max UV index',valueWithUnit(day.uv,'')],
      ['Sunrise',clock(day.sunrise)],['Sunset',clock(day.sunset)]
    ]));
    dl.id='day-details-'+index;
    heading.setAttribute('aria-controls',dl.id);
    function setExpanded(open) {
      card.classList.toggle('is-open',open);
      heading.setAttribute('aria-expanded',String(open));
      dl.hidden=!open;
    }
    setExpanded(opened.has(day.date));
    heading.addEventListener('click',()=>setExpanded(dl.hidden));
    card.append(heading,dl); return card;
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
      current:'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,surface_pressure,precipitation',
      hourly:'temperature_2m,relative_humidity_2m,weather_code,precipitation_probability',
      daily:'weather_code,temperature_2m_min,temperature_2m_max,sunrise,sunset,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max'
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
