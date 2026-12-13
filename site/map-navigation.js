/* Shared SVG map camera: screen-space clustering, pan, wheel/pinch zoom and keys. */
window.clusterMapPoints=function(points,project,distance=20){
 const clusters=[];
 for(const point of points){
  const [x,y]=project(point.coordinates);let cluster=clusters.find(c=>Math.hypot(x-c.x,y-c.y)<distance);
  if(!cluster){cluster={x,y,members:[]};clusters.push(cluster)}
  cluster.members.push(point);const n=cluster.members.length;
  cluster.x+=(x-cluster.x)/n;cluster.y+=(y-cluster.y)/n;
 }
 // Small groups remain separate; the map layouts offset them with leader lines.
 return clusters.flatMap(c=>c.members.length<5?c.members:[{
  city:'cluster:'+c.members.map(m=>m.city).join('|'),isCluster:true,members:c.members,
  coordinates:c.members[0].coordinates,screen:[c.x,c.y],
  people:c.members.flatMap(m=>m.people||[]),workshops:c.members.flatMap(m=>m.workshops||[])
 }]);
};
window.mountMapNavigation=function(canvas,redraw){
 const state={k:1,x:0,y:0};let size=[1000,440],frame=0,moved=false,down=null,suppressUntil=0;
 const pointers=new Map();
 const controls=document.createElement('div');controls.className='map-zoom-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Map zoom controls');
 controls.innerHTML='<button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-zoom="out" aria-label="Zoom out">−</button><button type="button" data-zoom="reset" aria-label="Reset map view">↺</button>';
 canvas.before(controls);canvas.classList.add('interactive-map');canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive map. Use plus and minus to zoom, arrow keys to pan, and Home to reset.');
 const render=()=>{controls.querySelector('[data-zoom="in"]').disabled=state.k>=64;controls.querySelector('[data-zoom="out"]').disabled=state.k<=1;if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(canvas.isConnected)redraw()})};
 const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*size[0]/r.width,(e.clientY-r.top)*size[1]/r.height]};
 const clamp=()=>{state.x=Math.max(-size[0]*state.k,Math.min(size[0],state.x));state.y=Math.max(-size[1]*state.k,Math.min(size[1],state.y))};
 const zoom=(factor,at=[size[0]/2,size[1]/2])=>{const old=state.k;state.k=Math.max(1,Math.min(64,old*factor));const ratio=state.k/old;state.x=at[0]-(at[0]-state.x)*ratio;state.y=at[1]-(at[1]-state.y)*ratio;clamp();render()};
 const reset=(draw=true)=>{state.k=1;state.x=state.y=0;if(draw)render()};
 controls.onclick=e=>{const action=e.target.closest('button')?.dataset.zoom;if(action==='reset')reset();else if(action)zoom(action==='in'?1.5:1/1.5)};
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.003),point(e))},{passive:false});
 canvas.addEventListener('dblclick',e=>{if(e.target.closest('[role="button"]'))return;e.preventDefault();zoom(2,point(e))});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointers.set(e.pointerId,point(e));down=point(e);moved=false;if(pointers.size>1){moved=true;suppressUntil=Date.now()+500}});
 canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),next=point(e),other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];
  if(!moved&&Math.hypot(next[0]-down[0],next[1]-down[1])<5)return;
  moved=true;canvas.setPointerCapture(e.pointerId);e.preventDefault();
  if(other){const a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(next[0]-other[0],next[1]-other[1]);if(a>1)zoom(b/a,[(old[0]+other[0])/2,(old[1]+other[1])/2]);state.x+=(next[0]-old[0])/2;state.y+=(next[1]-old[1])/2;}
  else{state.x+=next[0]-old[0];state.y+=next[1]-old[1]}
  pointers.set(e.pointerId,next);clamp();render();
 });
 const release=e=>{pointers.delete(e.pointerId);if(moved)suppressUntil=Date.now()+400;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)};
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('pointerleave',e=>{if(!canvas.hasPointerCapture(e.pointerId))pointers.delete(e.pointerId)});
 canvas.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 canvas.addEventListener('keydown',e=>{if(e.target!==canvas)return;const shifts={ArrowLeft:[50,0],ArrowRight:[-50,0],ArrowUp:[0,50],ArrowDown:[0,-50]};if(shifts[e.key]){e.preventDefault();state.x+=shifts[e.key][0];state.y+=shifts[e.key][1];clamp();render()}else if(['+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')reset();else zoom(e.key==='-'?1/1.5:1.5)}});
 return {state,project:p=>[p[0]*state.k+state.x,p[1]*state.k+state.y],setSize:(w,h)=>{size=[w,h]},reset,zoomTo:(at,points=[])=>{
  let factor=2;
  if(points.length>1){
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
   at=[(left+right)/2,(top+bottom)/2];
   factor=Math.max(2,Math.min((size[0]-140)/Math.max(1,right-left),(size[1]-120)/Math.max(1,bottom-top)));
  }
  state.x+=size[0]/2-at[0];state.y+=size[1]/2-at[1];zoom(factor);
 },get radius(){return 20*size[0]/Math.max(1,canvas.clientWidth)}};
};
