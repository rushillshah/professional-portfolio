import assert from 'node:assert/strict'
import test from 'node:test'
import { conditions } from '../monsoon.js'

const now=Date.UTC(2026,5,20,9)
const sample={time:now/1000,cloud_cover:34,weather_code:1,precipitation:0}

test('Mumbai cloud cover can change the sky independently of precipitation',()=>{
  assert.equal(conditions(sample,now),'clear')
  assert.equal(conditions({...sample,cloud_cover:88},now),'cloudy')
})

test('Rain, showers and thunderstorms override cloud cover',()=>{
  for(const weather_code of [51,61,80,95]){
    assert.equal(conditions({...sample,weather_code},now),'rain')
  }
  assert.equal(conditions({...sample,precipitation:.2},now),'rain')
})

test('A stale or malformed weather reading does not trigger a weather effect',()=>{
  assert.equal(conditions(sample,now+3*3600000),null)
  assert.equal(conditions({...sample,precipitation:null},now),null)
  assert.equal(conditions({...sample,cloud_cover:-1},now),null)
  assert.equal(conditions(null,now),null)
})
