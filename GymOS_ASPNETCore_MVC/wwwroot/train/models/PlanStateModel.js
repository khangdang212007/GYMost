// MODEL: trạng thái giáo án – yêu thích, buổi đang tập, buổi đã xong trong tuần. Lưu trên thiết bị.
const PlanStateModel=(()=>{
let K='gymos.anon.plans';const WEEK=7*864e5;let m=null;
const load=()=>{if(m)return m;try{m=JSON.parse(localStorage.getItem(K));}catch(e){}m=m&&typeof m==='object'?m:{};m.fav=m.fav||[];m.s=m.s||{};return m;};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(m));}catch(e){}};
const key=(p,d)=>p+'|'+d;
const api={
 use(k){K=k;m=null;},
 fav:id=>load().fav.includes(id),
 toggleFav(id){const f=load().fav,i=f.indexOf(id);i<0?f.push(id):f.splice(i,1);save();return i<0;},
 active:()=>load().active||null,
 last:()=>load().last||null,
 start(p,d){const s=load();s.active={p,d,t:Date.now()};delete s.s[key(p,d)];save();},
 finish(p,d){const s=load();s.s[key(p,d)]={done:Date.now()};s.last={p,d,t:Date.now()};s.active=null;save();},
 // 'todo' | 'doing' | 'done' (xong trong 7 ngày gần nhất)
 status(p,d){const s=load(),r=s.s[key(p,d)];if(r&&r.done>Date.now()-WEEK)return'done';const a=s.active;return a&&a.p===p&&a.d===d?'doing':'todo';},
 progress(plan){const ds=Object.keys(plan.days);return{done:ds.filter(d=>api.status(plan.id,d)==='done').length,total:ds.length};}};
return api;
})();
