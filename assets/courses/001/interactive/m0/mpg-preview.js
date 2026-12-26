(()=>{
  // Match the weight-only model in the Auto MPG comparison in part 05.
  const train=window.AUTOMPG.filter((_,i)=>i%5!==0)
  const sum=fn=>train.reduce((total,row)=>total+fn(row),0)
  const mx=sum(d=>d[4])/train.length, my=sum(d=>d[0])/train.length
  const slope=sum(d=>(d[4]-mx)*(d[0]-my))/sum(d=>(d[4]-mx)**2)
  const predict=w=>my+slope*(w-mx)
  const x=w=>26+(w-1500)*.071, y=mpg=>100-mpg*1.8
  const panel=document.querySelector('.cover .demo')
  const slider=panel.querySelector('input'), svg=panel.querySelector('svg')
  svg.innerHTML=`
    <path stroke="#b3d8ff44" fill="none" d="M26 10V100H290M26 64H290M26 28H290"/>
    <text x="0" y="32">40</text><text x="0" y="68">20</text>
    <text x="26" y="115">輕</text><text x="276" y="115">重</text>
    <text x="189" y="15">Auto MPG · ${train.length} 輛</text>
    <g fill="#80e9e1" opacity=".56">${train.map(d=>`<circle cx="${x(d[4])}" cy="${y(d[0])}" r="1.8"/>`).join('')}</g>
    <path stroke="white" stroke-width="2" d="M${x(1600)} ${y(predict(1600))} L${x(5150)} ${y(predict(5150))}"/>
    <path id="guide" stroke="#ffcc82" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
    <circle id="estimate" r="5" stroke="#172e56" stroke-width="2" fill="#ffcc82"/>`
  function draw(){
    const w=Number(slider.value), mpg=predict(w), px=x(w),py=y(mpg)
    const name=w.toLocaleString('en-US')+' 磅'
    slider.setAttribute('aria-valuetext',name)
    panel.querySelector('output').textContent=name
    svg.querySelector('#guide').setAttribute('d',`M26 ${py}H${px}V100`)
    const dot=svg.querySelector('#estimate')
    dot.setAttribute('cx',px)
    dot.setAttribute('cy',py)
    panel.querySelector('small').innerHTML=`預測每加侖可跑 <strong>${mpg.toFixed(1)}</strong> 英里`
  }
  slider.addEventListener('input',draw)
  draw()
})()
