import { indiaBand } from './air.js'

// The corresponding reports and assumptions are linked from Scene settings.
export const cityFacts={
  'piers-hit':{
    title:'The Sea Link’s cement',
    detail:'Making the cement alone may have released 65,000–72,000 tonnes of CO₂. That excludes steel, transport and construction on site.',
    source:'Estimate · India’s 2010 cement average'
  },
  'water-hit':{
    title:'Arabian Sea · Bandra',
    detail:'Near Bandra’s sewage outfall, biochemical oxygen demand reached 11 mg/L. The standard is below 3. More oxygen used to break down waste means less for marine life.',
    source:'BMC · Water samples, 2025–26'
  },
  cranes:{
    title:'Still under construction',
    detail:'Mumbai adopted a dust control plan in 2023. Between October 2025 and February 2026, BMC issued stop-work orders at 1,140 construction sites.',
    source:'BMC · Citywide enforcement, 2025–26'
  },
  'rsm-city':{
    title:'Who pays to cool all that glass?',
    detail:'Electricity use accounted for 64.3% of Mumbai’s emissions in 2019. Why let the sun heat a room through glass all afternoon, then pay to cool it?',
    source:'BMC · Mumbai Climate Action Plan'
  }
}

// Illustrative cars on the bridge at each hour in Mumbai, starting at midnight.
const hourlyCars=[4,3,2,2,2,4,8,14,20,24,22,17,14,14,13,14,16,20,24,24,19,14,9,6]
export function trafficCount(minutes){
  const hour=Math.floor(minutes/60)
  const start=hourlyCars[hour],end=hourlyCars[(hour+1)%24]
  return Math.round(start+(end-start)*(minutes%60)/60)
}

const trips=[
  'Mumbai averaged 28 min 51 sec for 10 km, 63% longer than in free-flow traffic.',
  'In Mumbai’s evening rush, 10 km took 35 min 30 sec on average, over twice the free-flow time.',
  'In Mumbai’s morning rush, 10 km took 32 min 26 sec on average, 83% longer than in free-flow traffic.'
]
export function carFact(){
  const efficiency=[10,12,15][Math.floor(Math.random()*3)]
  const kg=(10/efficiency*2.35).toFixed(2)
  const trip=trips[Math.floor(Math.random()*trips.length)]
  return {
    title:'One car · 10 km · ~'+kg+' kg CO₂',
    detail:'Tailpipe estimate for a petrol car at '+efficiency+' km/L. '+trip,
    source:'EPA fuel factor · TomTom Mumbai, 2025'
  }
}

export function hazeFact(reading){
  const detail='Tiny particles in the air scatter light. Humidity can amplify that effect and blur the skyline even more.'
  if(!reading)return {title:'Haze over Mumbai',detail,source:'No recent AQI reading available'}
  const {value,count,stamp,pm}=reading
  const category=indiaBand(value)
  const time=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}).format(stamp)
  return {
    title:'Mumbai AQI '+value+' · '+category,
    detail:pm?'Median PM₂.₅ across '+pm.count+' stations scores '+pm.indian+' in India and about '+pm.american+' on the US daily scale. Changing the scale doesn’t change what you breathe.':detail,
    source:'Overall · '+count+' stations · '+time+' IST'
  }
}
