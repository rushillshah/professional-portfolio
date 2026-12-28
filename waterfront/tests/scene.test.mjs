import test from 'node:test'
import assert from 'node:assert/strict'
import { seaBirds } from '../flight.js'
import { carFact, hazeFact, trafficCount } from '../mumbai.js'

test('Flocks travel in opposite directions, glide between strokes and leave the bay',()=>{
  const birds=[]
  const fly=seaBirds({append:el=>birds.push(el)},()=>({setAttribute(key,value){this[key]=value}}))
  const x=i=>Number(birds[i].transform.split('(')[1].split(' ')[0])
  fly(0)
  const start=x(0),wing=birds[0].d
  fly(4)
  assert.ok(x(0)<start-100)
  assert.notEqual(birds[0].d,wing)
  fly(13)
  assert.ok(birds.every(b=>b.opacity===0))
  fly(16)
  const reverse=x(3)
  fly(21)
  assert.ok(x(3)>reverse+100)
})

test('The per-car example uses the displayed fuel economy over 10 km',()=>{
  const {title,detail}=carFact()
  const kmPerLitre=Number(detail.match(/(\d+)\s*km\/L/)[1])
  assert.ok([10,12,15].includes(kmPerLitre))
  assert.ok(title.includes((2.35*10/kmPerLitre).toFixed(2)+' kg CO₂'))
})

test('Haze explains the Indian AQI bands and the time in Mumbai',()=>{
  const stamp=Date.UTC(2026,11,25,18,30)
  for(const [value,category] of [[0,'Good'],[50,'Good'],[51,'Satisfactory'],[100,'Satisfactory'],
    [101,'Moderate'],[200,'Moderate'],[201,'Poor'],[300,'Poor'],[301,'Very poor'],[400,'Very poor'],[401,'Severe'],[500,'Severe']]){
    const fact=hazeFact({value,stamp,count:17})
    assert.equal(fact.title,'Mumbai AQI '+value+' · '+category)
    assert.match(fact.source,/17 stations.*26 Dec.*12:00.*IST/)
  }
  assert.match(hazeFact(null).source,/No recent AQI/)
})

test('Mumbai traffic thins overnight and builds for both commutes',()=>{
  assert.equal(trafficCount(0),4)
  assert.equal(trafficCount(111),2)
  assert.equal(trafficCount(7*60+30),17)
  assert.equal(trafficCount(9*60),24)
  assert.equal(trafficCount(12*60),14)
  assert.equal(trafficCount(18*60),24)
  for(let minute=0;minute<1440;minute++){
    const count=trafficCount(minute)
    assert.ok(Number.isInteger(count)&&count>=2&&count<=24)
    assert.ok(Math.abs(count-trafficCount((minute+1)%1440))<=1)
  }
})
