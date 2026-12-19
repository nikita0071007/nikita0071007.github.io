// Lazily starts the 3D winter path (frost3d.js) when the holiday card is on screen.
// Falls back to the existing illustrated scene: Lite quality, reduced motion, no WebGL, or load error.
(()=>{'use strict';
const host=document.querySelector('.ultimate-scene'),root=document.documentElement;if(!host)return;
const motion=matchMedia('(prefers-reduced-motion: reduce)');let api=null,loading=false;
const webgl=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch{return false}};
const lite=()=>root.classList.contains('gold-lite')||motion.matches;
const quality=()=>root.classList.contains('gold-ultra')?'ultra':'standard';
const panelHidden=()=>{const p=document.getElementById('winter-panel');return !p||p.hidden};
async function boot(){if(api||loading||lite()||panelHidden()||!webgl())return;window.__frostBooting=true;loading=true;host.classList.add('frost3d-loading');
try{const m=await import('./frost3d.js');api=await m.mount(host,{quality:quality(),
onGreeting:()=>document.querySelector('.gold-frost')?.click(),onHonk:()=>document.querySelector('.gold-goose')?.click()});
if(api){host.classList.add('frost3d-on');if(!host.querySelector('.frost3d-credit')){const c=document.createElement('a');c.className='frost3d-credit';c.href='https://sketchfab.com/3d-models/low-poly-winter-village-5abe872cf7e34afb8d1c2b47cc7b4fe6';c.target='_blank';c.rel='noopener';c.textContent='Деревня: «Low Poly Winter Village», I\'m blendin\' it, CC BY 4.0';host.append(c)}}}catch(e){console.warn('3D scene unavailable, keeping illustrated scene',e);api=null}
finally{loading=false;host.classList.remove('frost3d-loading')}}
function stop(){if(api){api.dispose();api=null;host.classList.remove('frost3d-on')}}
function check(){sync();if(lite()||panelHidden())stop();else if(wanted)boot()}
let inView=true,wanted=false;
const btn=document.createElement('button');btn.type='button';btn.className='frost3d-toggle';btn.setAttribute('aria-pressed','false');
const label=()=>{btn.textContent=api?'■ Вернуть иллюстрацию':loading?'Загрузка 3D…':'▶ Оживить сцену · 3D';btn.setAttribute('aria-pressed',api?'true':'false')};
btn.addEventListener('click',async()=>{if(api){wanted=false;stop()}else{wanted=true;label();await boot()}label()});
const sync=()=>{btn.hidden=lite()||panelHidden()||!webgl();label()};host.append(btn);sync();
new MutationObserver(check).observe(root,{attributes:true,attributeFilter:['class']});
const p=document.getElementById('winter-panel');if(p)new MutationObserver(check).observe(p,{attributes:true,attributeFilter:['hidden']});
motion.addEventListener&&motion.addEventListener('change',check);
window.__frost3d=()=>api;
})();
