const test = require('node:test');
const assert = require('node:assert/strict');
const weather = require('./weather.js');
test('converts Celsius; missing values are not shown as zero',()=>{
  assert.equal(weather.temperature(0,'F'),'32°F');
  assert.equal(weather.temperature(24,'F'),'75°F');
  assert.equal(weather.temperature(null,'C'),'Unavailable');
});
test('labels WMO weather codes',()=>{
  assert.equal(weather.condition(0),'Clear');
  assert.equal(weather.condition(95),'Thunderstorms');
  assert.equal(weather.condition(99),'Thunderstorms');
  assert.equal(weather.condition(100),'Unavailable');
});
test('validates locations and normalizes parallel forecast arrays',()=>{
  const valid={name:'City',latitude:0,longitude:0};
  assert.deepEqual(weather.locations({results:[valid,{name:'No coordinates'}]}),[valid]);
  assert.deepEqual(weather.locations({}),[]);
  const data=weather.normalize({current:{temperature_2m:25},daily:{time:['2026-01-02'],weather_code:[1],temperature_2m_min:[19],temperature_2m_max:[25]}});
  assert.deepEqual(data.days.map(({date,code,min,max})=>({date,code,min,max})),[{date:'2026-01-02',code:1,min:19,max:25}]);
  assert.throws(()=>weather.normalize({daily:{}}),/Incomplete/);
});

test('restricts results to India and filters Andhra Pradesh, states and districts', () => {
  const place=(name,admin1,feature_code,country_code='IN')=>({name,admin1,feature_code,country_code,latitude:17,longitude:81});
  const apr=place('Rajahmundry','Andhra Pradesh','PPL');
  const district=place('East Godavari','Andhra Pradesh','ADM2');
  const state=place('Kerala','Kerala','ADM1');
  const overseas=place('Hyderabad','Sindh','PPL','PK');
  const payload={results:[apr,district,state,overseas]};
  assert.deepEqual(weather.indianPlaces(payload),[apr,district,state]);
  assert.deepEqual(weather.indianPlaces(payload,'andhra'),[apr,district]);
  assert.deepEqual(weather.indianPlaces(payload,'india','state'),[state]);
  assert.deepEqual(weather.indianPlaces(payload,'andhra','district'),[district]);
});

test('finds Kerala and East Godavari in the bundled administrative data', () => {
  const areas = require('./india-areas.js');
  assert.equal(Object.keys(areas.states).length,36);
  assert.equal(weather.matchingAreas('Kerala',areas,'india','state')[0].name,'Kerala');
  assert.equal(weather.matchingAreas('East Godavari',areas,'andhra','district')[0].admin1,'Andhra Pradesh');
  assert.equal(weather.matchingAreas('Kerala',areas,'andhra','all').length,0);
  assert.equal(weather.matchingAreas('Kakinada',areas,'andhra','district')[0].feature_code,'ADM2');
});

test('aligns hourly details after local current time and derives daily humidity range', () => {
  const time = Array.from({length:30},(_,i)=>'2026-01-'+(i<24?'02':'03')+'T'+String(i%24).padStart(2,'0')+':00');
  const humidity=time.map((_,i)=>40+i);
  const report=weather.normalize({timezone_abbreviation:'IST',current:{time:'2026-01-02T05:15'},
    hourly:{time,relative_humidity_2m:humidity,precipitation_probability:time.map((_,i)=>i)},
    daily:{time:['2026-01-02'],sunrise:['2026-01-02T06:20'],precipitation_probability_max:[70]}});
  assert.equal(report.hours.length,24);
  assert.equal(report.hours[0].time,'2026-01-02T06:00');
  assert.equal(report.hours[0].rain,6);
  assert.equal(report.days[0].humidityLow,40);
  assert.equal(report.days[0].humidityHigh,63);
  assert.equal(report.days[0].sunrise,'2026-01-02T06:20');
  assert.equal(report.days[0].rain,70);
  assert.equal(report.timezone,'IST');
});

test('temperature trend retains high/low times and handles flat or missing data', () => {
  const report=weather.temperatureTrend([{time:'08:00',temp:20},{time:'09:00',temp:null},{time:'10:00',temp:27}]);
  assert.equal(report.low.time,'08:00');
  assert.equal(report.high.time,'10:00');
  assert.equal(report.points.length,2);
  assert.ok(report.points[0].y>report.points[1].y);
  const flat=weather.temperatureTrend([{temp:26},{temp:26}]);
  assert.ok(flat.points.every(point=>point.y===67));
  assert.equal(weather.temperatureTrend([{temp:null}]),null);
});
