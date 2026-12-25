// The corresponding reports and assumptions are linked from Scene settings.
export const cityFacts={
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
