(() => {
 const sizes=[1,1.15,1.3],labels=['Normal','Larger','Largest'];
 let index=0;
 try{const saved=Number(localStorage.getItem('lqp-text-size'));if(sizes.includes(saved))index=sizes.indexOf(saved)}catch{}
 const root=document.documentElement;
 const button=document.createElement('button');
 button.type='button';button.id='text-size-toggle';button.className='text-size-toggle';
 const theme=document.querySelector('#theme,#mode-toggle');if(!theme)return;
 theme.before(button);
 function apply(){
  root.style.setProperty('--text-scale',sizes[index]);
  root.dataset.textSize=String(index);
  button.innerHTML='Aa<span>'+Math.round(sizes[index]*100)+'%</span>';
  button.title=`Text size: ${labels[index]}. Click for ${labels[(index+1)%sizes.length].toLowerCase()} text.`;
  button.setAttribute('aria-label',button.title);
 }
 button.onclick=()=>{index=(index+1)%sizes.length;apply();try{localStorage.setItem('lqp-text-size',String(sizes[index]))}catch{}};
 window.addEventListener('storage',event=>{if(event.key==='lqp-text-size'){const value=Number(event.newValue);index=sizes.includes(value)?sizes.indexOf(value):0;apply()}});
 apply();
})();
