// M5 第 36 頁：不補零、步幅 1 的垂直邊緣偵測。
(()=>{
  const demo=document.querySelector('.demo'), slider=demo.querySelector('#scan')
  const input=Array.from({length:5},()=>[10,10,10,0,0])
  const kernel=Array.from({length:3},()=>[1,0,-1])
  const result=kernel.map((row,y)=>row.map((_,x)=>
    kernel.reduce((s,line,j)=>s+line.reduce((t,w,i)=>t+w*input[y+j][x+i],0),0)))
  function matrix(grid,left,top,step,type){
    return grid.map((row,j)=>row.map((value,i)=>{
      const light=type==='input'?value>0:type==='result'&&value>0
      const fill=light?(type==='input'?'#abcff8':'#81e6d6'):'#294974'
      return `<g transform="translate(${left+i*step},${top+j*step})">
        <rect width="${step-2}" height="${step-2}" rx="3" fill="${fill}"/>
        <text x="${step/2-1}" y="${step/2+3}" text-anchor="middle" class="${light?'bright':''}">${value}</text></g>`
    }).join('')).join('')
  }
  const base=matrix(input,3,11,19,'input')+matrix(kernel,120,27,21,'kernel')+matrix(result,221,21,25,'result')+
    '<path d="M102 54l9 9m-9 0l9-9M194 55h14m-14 6h14" fill="none" stroke="#d4ebff" stroke-width="2"/>'
  function draw(){
    const pos=Number(slider.value)-1, y=Math.floor(pos/3), x=pos%3
    demo.querySelector('svg').innerHTML=base+
      `<rect x="${2+x*19}" y="${10+y*19}" width="57" height="57" rx="4" fill="none" stroke="#ffb249" stroke-width="3"/>
       <rect x="${220+x*25}" y="${20+y*25}" width="25" height="25" rx="4" fill="none" stroke="#41f5c6" stroke-width="3"/>`
    const label='第 '+(y+1)+' 列・第 '+(x+1)+' 欄'
    demo.querySelector('output').textContent=label
    slider.setAttribute('aria-valuetext',label)
    demo.querySelector('small').innerHTML='三列加總　3 × ('+input[y][x]+' − '+input[y][x+2]+') ＝ <b>'+result[y][x]+'</b>'
  }
  slider.addEventListener('input',draw)
  draw()
})()
