const controls=$('#zoom'), points=new Map(), detail={z:1,x:0,y:0};
let cam=camera,target={...camera},frame=0,moved=false,blocked=false;
const clamp=(n,m)=>Math.min(m,Math.max(-m,n));
function paint(){
 controls.querySelector('#home').textContent=fmt(Math.round(cam.z*10)/10)+'×';
 $('#far').disabled=cam.z<=1;$('#near').disabled=cam.z>= (cam===camera?8:4);
 if(cam===camera){
  document.body.classList.toggle('zoomed',cam.z>1);
  canvas.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
  draw();
 }else if(selected!==null){buttons[selected].firstChild.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.z})`}
}
function animateZoom(){
 let done=true;
 for(const k of ['z','x','y']){const d=target[k]-cam[k];if(!reduced&&Math.abs(d)>.0005){cam[k]+=d*.28;done=false}else cam[k]=target[k]}
 paint();frame=done?0:requestAnimationFrame(animateZoom);
}
function change(factor,x,y,dx=0,dy=0,direct=false){
 if(blocked||closing)return;
 const map=cam===camera,w=map?box.width:phone?innerWidth:innerWidth-panel.offsetWidth,h=map?box.height:phone?innerHeight*.23:innerHeight;
 const cx=map?box.left+w/2:w/2,cy=map?box.top+h/2:h/2;
 const z=Math.max(1,Math.min(map?8:4,target.z*factor)),ratio=z/target.z;
 target={z,x:clamp((target.x+dx)*ratio+((x??cx)-cx)*(1-ratio),w*(z-1)/2),y:clamp((target.y+dy)*ratio+((y??cy)-cy)*(1-ratio),h*(z-1)/2)};
 cancelAnimationFrame(frame);if(direct)Object.assign(cam,target);animateZoom();
}
window.cameraMode=id=>{
 cancelAnimationFrame(frame);points.clear();blocked=typeof id==='string';controls.hidden=blocked;
 const old=$('.chosen .orb');if(old)old.style.transform='';
 Object.assign(detail,{z:1,x:0,y:0});cam=typeof id==='number'?detail:camera;target={...cam};
 if(!blocked){$('#home').textContent=fmt(Math.round(cam.z*10)/10)+'×';$('#far').disabled=cam.z<=1;$('#near').disabled=cam.z>=(cam===camera?8:4)}
};
$('#near').onclick=()=>change(1.5);$('#far').onclick=()=>change(1/1.5);$('#home').onclick=()=>change(0);
addEventListener('wheel',e=>{if(e.target.closest('aside')||blocked||closing)return;e.preventDefault();change(Math.exp(clamp(-e.deltaY*(e.deltaMode?.05:.002),1)),e.clientX,e.clientY)},{passive:false});
addEventListener('touchmove',e=>{if(cam===detail&&!e.target.closest('aside')&&e.cancelable)e.preventDefault()},{passive:false});
function gesture(){const [a,b]=points.values();return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]:[a.x,a.y,1]}
addEventListener('pointerdown',e=>{moved=false;if(blocked||closing||e.button!==0||e.target.closest('aside,nav,footer,header'))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size>1)moved=true});
addEventListener('pointermove',e=>{
 const p=points.get(e.pointerId);if(!p)return;
 if(!moved&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<5)return;
 if(points.size===1&&target.z===1)return;
 moved=true;document.body.classList.add('dragging');const [x,y,d]=gesture();p.x=e.clientX;p.y=e.clientY;const [u,v,r]=gesture();change(r/d,u,v,u-x,v-y,true);
});
for(const event of ['pointerup','pointercancel'])addEventListener(event,e=>{points.delete(e.pointerId);if(!points.size)document.body.classList.remove('dragging')});
addEventListener('click',e=>{if(moved&&e.detail&& !e.target.closest('aside,nav,footer,header')){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('resize',()=>change(1));paint();