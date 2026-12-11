// MODEL: cài đặt tập luyện (đơn vị kg/lb, bước nhảy tạ, RPE/RIR) + ghi chú theo từng bài. Lưu trên thiết bị.
// Mức tạ luôn được LƯU bằng kg; chỉ khi hiển thị/nhập mới đổi sang lb.
const SettingsModel=(()=>{
let K='gymos.anon.cfg',m=null;
const load=()=>{if(m)return m;try{m=JSON.parse(localStorage.getItem(K));}catch(e){}m=m&&typeof m==='object'?m:{};
 m.unit=m.unit==='lb'?'lb':'kg';m.mode=m.mode==='rir'?'rir':'rpe';m.notes=m.notes&&typeof m.notes==='object'?m.notes:{};
 m.step=+m.step>0?+m.step:2.5;return m;};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(m));}catch(e){}};
const LB=2.20462,STEPS={kg:[1,2,2.5,5],lb:[1,2.5,5,10]};
const api={use(k){K=k;m=null;},unit:()=>load().unit,step:()=>load().step,mode:()=>load().mode,steps:()=>STEPS[load().unit],
 disp:kg=>Math.round((load().unit==='lb'?kg*LB:kg)*10)/10,
 kg:v=>Math.round((load().unit==='lb'?v/LB:v)*100)/100,
 cycleStep(){const s=load(),a=api.steps();s.step=a[(a.indexOf(s.step)+1)%a.length];save();},
 toggleUnit(){const s=load();s.unit=s.unit==='kg'?'lb':'kg';if(!api.steps().includes(s.step))s.step=2.5;save();},
 toggleMode(){const s=load();s.mode=s.mode==='rpe'?'rir':'rpe';save();},
 note:id=>clean(load().notes[id]||'').slice(0,120),
 setNote(id,t){const n=load().notes;t=clean(t).slice(0,120);t?n[id]=t:delete n[id];save();}};
return api;})();
