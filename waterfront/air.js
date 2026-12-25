// 24-hour PM2.5 bands, in µg/m³. The feed publishes Indian sub-indices, not raw mass.
// Each row is [first index, last index, first concentration, last concentration].
const india=[
  [0,50,0,30],[51,100,31,60],[101,200,61,90],[201,300,91,120],[301,400,121,250]
]
const us=[
  [0,50,0,9],[51,100,9.1,35.4],[101,150,35.5,55.4],
  [151,200,55.5,125.4],[201,300,125.5,225.4],[301,500,225.5,325.4]
]
const usBands=['Good','Moderate','Unhealthy for sensitive groups','Unhealthy','Very unhealthy','Hazardous']

export function indiaBand(value){
  const bands=['Good','Satisfactory','Moderate','Poor','Very poor','Severe']
  return bands[[50,100,200,300,400,500].findIndex(limit=>value<=limit)]
}

export function usFineParticles(index){
  // CPCB's Severe concentration band is open-ended. Never infer an exact value from it.
  const band=india.find(([lo,hi])=>index>=lo&&index<=hi)
  if(!band||!Number.isInteger(index))return null
  const [lo,hi,min,max]=band
  // Truncate to one decimal before applying the EPA's daily breakpoints.
  const mass=(min*10+Math.floor((index-lo)*(max-min)*10/(hi-lo)))/10
  const [first,last,low,high]=us.find(([,,a,b])=>mass>=a&&mass<=b)
  return Math.round(first+(mass-low)*(last-first)/(high-low))
}

function middle(values){
  values.sort((a,b)=>a-b)
  return [values[Math.floor((values.length-1)/2)],values[Math.floor(values.length/2)]]
}

function comparePM(stations){
  const values=stations.map(row=>row.pollutants?.['PM2.5']?.avg)
    .filter(value=>Number.isInteger(value)&&value>=0&&value<=500)
  if(values.length<3)return null
  // Both scales are monotone. Keep severe readings in the sample when finding its centre.
  const [a,b]=middle(values)
  const left=usFineParticles(a),right=usFineParticles(b)
  if(left===null||right===null)return null
  const indian=Math.round((a+b)/2),american=Math.round((left+right)/2)
  return {count:values.length,indian,american,indiaLabel:indiaBand(indian),
    usLabel:usBands[us.findIndex(([,hi])=>american<=hi)]}
}

export function mumbaiMedian(rows,at){
  const valid=rows.filter(row=>row?.station&&typeof row.updated==='string'&&row.city==='Mumbai'&&row.state==='Maharashtra'&&Number.isFinite(row.aqi)&&row.aqi>=0&&row.aqi<=500)
    .map(row=>({...row,time:Date.parse(row.updated.replace(' ','T')+'+05:30')}))
    .filter(row=>row.time<=at+300000&&at-row.time<=4*3600000)
  const stamp=Math.max(...valid.map(row=>row.time))
  const stations=[...new Map(valid.filter(row=>row.time===stamp).map(row=>[row.station,row])).values()]
  if(stations.length<3)throw Error('Insufficient Mumbai stations')
  const [a,b]=middle(stations.map(row=>row.aqi))
  return {value:Math.round((a+b)/2),stamp,count:stations.length,pm:comparePM(stations)}
}
