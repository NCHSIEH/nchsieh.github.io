(()=>{
  const panel=document.querySelector('.demo'), slider=panel.querySelector('input')
  function draw(){
    const n=Number(slider.value)
    // Each classifier misses three questions. Outside the shared set, errors are disjoint.
    const rows=[0,1,2].map(i=>Array.from({length:10},(_,j)=>j<n || (j>=n+i*(3-n) && j<n+(i+1)*(3-n))))
    const vote=rows[0].map((_,j)=>rows.filter(r=>r[j]).length>=2)
    rows.push(vote)
    panel.querySelector('svg').innerHTML=rows.map((row,i)=>{
      const y=14+26*i+(i===3?8:0)
      return '<text x="1" y="'+(y+5)+'">'+['模型 A','模型 B','模型 C','多數決'][i]+'</text>'+row.map((miss,j)=>{
        const x=58+j*25
        return `<g transform="translate(${x},${y})"><rect x="-10" y="-10" width="20" height="20" rx="5" fill="${miss?'#ffb580':i===3?'#86e8da':'#98c8f7'}"/><path d="${miss?'M-4 -4L4 4M4 -4L-4 4':'M-5 0L-1 4L5 -4'}" fill="none" stroke="#102345" stroke-width="2" stroke-linecap="round"/></g>`
      }).join('')
    }).join('')+'<path d="M0 83H294" stroke="#b5d7ff66"/>'
    panel.querySelector('output').textContent=n+' 題'
    slider.setAttribute('aria-valuetext','共同答錯 '+n+' 題')
    panel.querySelector('small').innerHTML='單一模型 70%　→　多數決 <b>'+vote.filter(v=>!v).length*10+'%</b>'
  }
  slider.addEventListener('input',draw)
  draw()
})()
