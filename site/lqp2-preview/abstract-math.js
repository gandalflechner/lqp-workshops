// Load the renderer only when an abstract contains TeX.
let abstractMathReady;
window.renderAbstractMath=async function(){
 const abstract=document.querySelector('.paper-abstract');
 if(!abstract||!/[\$\\]/.test(abstract.textContent))return;
 if(!abstractMathReady){
  window.MathJax={loader:{load:['ui/safe']},tex:{inlineMath:[['$','$'],['\\(','\\)']],displayMath:[['$$','$$'],['\\[','\\]']],processEscapes:true},svg:{fontCache:'local',linebreaks:{inline:false}},startup:{typeset:false}};
  abstractMathReady=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/mathjax@4.1.0/tex-svg.js';script.async=true;
   script.onload=()=>window.MathJax.startup.promise.then(resolve,reject);script.onerror=reject;document.head.append(script);
  });
 }
 try{await abstractMathReady;if(abstract.isConnected)await window.MathJax.typesetPromise([abstract])}
 catch(error){console.warn('Abstract math could not be rendered; keeping the TeX text.',error)}
};
