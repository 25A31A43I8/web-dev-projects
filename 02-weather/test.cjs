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
  assert.deepEqual(data.days,[{date:'2026-01-02',code:1,min:19,max:25}]);
  assert.throws(()=>weather.normalize({daily:{}}),/Incomplete/);
});
