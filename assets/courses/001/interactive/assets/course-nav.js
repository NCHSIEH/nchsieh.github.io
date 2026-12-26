(()=>{
 const jump=document.querySelector('.mob-nav')
 jump.prepend(new Option('單元總覽','overview',true,true))
 new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting) jump.value='overview'
 },{rootMargin:'-100px 0px 0px'}).observe(document.querySelector('#overview'))
 for(const part of document.querySelectorAll('section[data-group]')){
   const label=document.createElement('div')
   label.className='mh'
   label.textContent=part.dataset.group
   document.querySelector('#side [data-id="'+part.id+'"]').before(label)
 }
})()
