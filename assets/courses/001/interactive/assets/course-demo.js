(()=>{
 const panel=document.querySelector('.demo'), range=panel.querySelector('input')
 const aqua='#79e7d8', pale='#b4cfff'
 const label=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`
 function draw(){
   const v=Number(range.value)
   let svg='',value,caption
   switch(panel.dataset.demo){
     case 'm1':{
       const steps=['原始紀錄','刪除重複','按病人彙總']
       value=steps[v]
       caption=['原始門診表含 14 列完全重複的紀錄','刪除 14 列後，每列代表一次就診','彙總 751 次就診，每列代表一位病人'][v]
       ;[765,751,300].forEach((n,i)=>{
         const y=12+i*39,w=n/765*154
         svg+=label(0,y+10,steps[i])+`<rect x="82" y="${y-3}" width="154" height="16" fill="#ffffff14" rx="4"/><rect x="82" y="${y-3}" width="${w}" height="16" fill="${i===v?aqua:pale}" opacity="${i===v?1:.37}" rx="4"/>`+label(246,y+10,n+[' 列',' 次',' 人'][i])
       })
       break
     }
     case 'm2-1':{
       const slope=v*.02,points=[[45,3],[52,4],[61,6],[68,7],[73,9]]
       const pred=x=>5.8+slope*(x-59.8),X=x=>32+(x-45)*8.7,Y=y=>99-y*8
       let loss=0
       value=slope.toFixed(2)+' 天／歲'
       svg='<path fill="none" stroke="#91bfef55" d="M23 15V99H286M23 59H286M23 19H286"/>'+label(1,15,'天')+label(27,114,'45 歲')+label(252,114,'73 歲')
       svg+=`<path stroke="${aqua}" stroke-width="2.5" d="M32 ${Y(pred(45))} L${X(73)} ${Y(pred(73))}"/>`
       for(const [x,y] of points){
         loss+=(pred(x)-y)**2
         svg+=`<path stroke="#ffbd73" stroke-width="3" d="M${X(x)} ${Y(y)} V${Y(pred(x))}"/><circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="white"/>`
       }
       caption='通過平均點的直線　殘差平方和 '+loss.toFixed(2)
       break
     }
     case 'm2-2':{
       value=v+'%'
       caption='12,000 人次中可追蹤 '+(120*v).toLocaleString('en-US')+' 人次'
       for(let i=0;i<100;i++)svg+=`<rect x="${3+i%20*15}" y="${5+Math.floor(i/20)*18}" rx="3" width="10" height="12" fill="${i<v?aqua:'#54759c'}"/>`
       svg+=label(3,111,'高風險優先')+label(192,111,'每格代表 120 人次')
     }
   }
   panel.querySelector('output').textContent=value
   range.setAttribute('aria-valuetext',value)
   panel.querySelector('svg').innerHTML=svg
   panel.querySelector('small').textContent=caption
 }
 range.addEventListener('input',draw)
 draw()
})()

