// A group crosses the bay, loses height on the glide and climbs on short bursts of wingbeats.
export function seaBirds(group,make){
  const birds=Array.from({length:5},()=>{
    const el=make('path',{})
    group.append(el)
    return el
  })
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const pi=Math.PI
  function pass(elapsed,start,duration,count,reverse,altitude,span){
    for(let i=0;i<count;i++){
      const el=birds[start+i]
      const lag=i*(reverse?1.5:1.15)
      const p=(elapsed-lag)/duration
      if(p<0||p>1){el.setAttribute('opacity',0);continue}
      const arc=Math.sin(pi*p)
      const beat=elapsed-.36*i
      const burst=Math.max(0,Math.cos(beat*(1.32+.09*i)+start))**2
      const stroke=burst*Math.sin(beat*(12.3+.41*i)+i)
      const x=reverse?415+650*p:1055-650*p
      const y=altitude+arc*40+Math.sin(beat*.84)*6+Math.cos(beat*.47+i*2)*9+i*14-3*burst+stroke
      const bank=12*Math.sin(beat*.85+i*.65)+(reverse?1:-1)*(p-.5)*32
      const size=span*(.36+.64*arc)*(1-i*.13)
      const tip=-3.5+stroke*10,elbow=-4+stroke*3
      el.setAttribute('opacity',smooth(p*6)*smooth((1-p)*6)*(.65+.35*arc))
      el.setAttribute('d','M0 1.7Q-6 '+elbow+' -15 '+tip+' Q-6 '+(elbow-3)+' 0 -1 Q6 '+(elbow-3)+' 15 '+tip+' Q6 '+elbow+' 0 1.7')
      el.setAttribute('transform','translate('+x+' '+y+') rotate('+bank+') scale('+size+')')
    }
  }
  return t=>{
    const clock=t+10
    const crossing=Math.floor(clock/34),returning=Math.floor((clock+17)/41)
    pass(clock%34,0,20+2*Math.sin(crossing*4),3,false,18+18*Math.sin(crossing*2),.94)
    pass((clock+17)%41,3,17+2*Math.cos(returning*3),2,true,55+17*Math.cos(returning*2),.64)
  }
}
