import assert from 'node:assert/strict'
import test from 'node:test'
import { conditions } from '../monsoon.js'

const now=Date.UTC(2026,5,20,9)
const sample={time:now/1000,cloud_cover:12,weather_code:1,precipitation:0}

test('Mumbai cloud cover can change the sky independently of precipitation',()=>{
  assert.equal(conditions(sample,now).mode,'clear')
  assert.equal(conditions({...sample,cloud_cover:88},now).mode,'cloudy')
})

test('Rain, showers and thunderstorms override cloud cover',()=>{
  for(const weather_code of [51,61,80,95]){
    assert.equal(conditions({...sample,weather_code},now).mode,'rain')
  }
  assert.equal(conditions({...sample,precipitation:.2},now).mode,'rain')
})

test('A stale or malformed weather reading does not trigger a weather effect',()=>{
  assert.equal(conditions(sample,now+3*3600000),null)
  assert.equal(conditions({...sample,precipitation:null},now),null)
  assert.equal(conditions({...sample,cloud_cover:-1},now),null)
  assert.equal(conditions(null,now),null)
})

test('High clouds look thinner than low clouds with identical total cover',()=>{
  const report={...sample,cloud_cover:100,cloud_cover_low:0,cloud_cover_mid:0,
    cloud_cover_high:100,temperature_2m:23.8,weather_code:3,is_day:0}
  const high=conditions(report,now)
  assert.equal(high.label,'High clouds')
  assert.equal(high.temperature,24)
  assert.equal(high.icon,'CloudMoon')
  assert.ok(high.density>0&&high.density<.25)
  const low=conditions({...report,cloud_cover_low:100,cloud_cover_high:0},now)
  assert.equal(low.label,'Overcast')
  assert.equal(low.density,1)
  assert.equal(conditions({...report,cloud_cover_mid:100},now).label,'Overcast')
})

test('A partial forecast preserves real degrees and does not invent missing data',()=>{
  const partly={...sample,cloud_cover:50,is_day:1,weather_code:2}
  assert.equal(conditions(partly,now).label,'Partly cloudy')
  assert.equal(conditions(partly,now).temperature,null)
  assert.equal(conditions({...partly,temperature_2m:0},now).temperature,0)
  assert.equal(conditions({...partly,weather_code:95},now).icon,'CloudLightning')
  assert.equal(conditions({...partly,weather_code:null},now),null)
  assert.equal(conditions(partly,now+45*60000),null)
})

test('Forecast icons reflect daylight, cloud cover and precipitation',()=>{
  for(const [weather_code,cloud_cover,is_day,icon] of [
    [0,0,1,'Sun'],[0,0,0,'Moon'],[2,50,1,'CloudSun'],[2,50,0,'CloudMoon'],
    [3,90,1,'Cloud'],[45,90,1,'CloudFog'],[61,90,0,'CloudRain'],[95,90,1,'CloudLightning']
  ]){
    assert.equal(conditions({...sample,weather_code,cloud_cover,is_day},now).icon,icon)
  }
})
