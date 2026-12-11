// MODEL: giáo án (dow = các thứ trong tuần, 1=T2 … 0=CN). Mỗi buổi là danh sách mục {id, sets?, reps?, rest?};
// mục thiếu thông số thì dùng mặc định của bài. Giáo án tự tạo lưu trên thiết bị (custom:true).
const WorkoutPlanModel=(()=>{
const P=[
{id:'full3',dow:[1,3,5],name:'Toàn thân – 3 buổi/tuần',note:'Thứ 2 – 4 – 6. Phù hợp tuần đầu tiên.',days:{
 'Buổi A':['goblet','bench-db','db-row','plank'],'Buổi B':['leg-press','db-shoulder','lat-pulldown','deadbug'],'Buổi C':['lunge','pushup','seated-row','crunch']}},
{id:'ul4',dow:[1,2,4,5],name:'Trên – Dưới – 4 buổi/tuần',note:'Thứ 2 – 3 – 5 – 6. Khi đã quen 3–4 tuần.',days:{
 'Thân trên 1':['chest-press','lat-pulldown','db-shoulder','db-curl'],'Thân dưới 1':['leg-press','lunge','plank','crunch'],
 'Thân trên 2':['bench-db','seated-row','lateral','pushdown'],'Thân dưới 2':['goblet','lunge','deadbug','plank']}},
{id:'home3',dow:[1,3,5],name:'Tại nhà (tạ đơn) – 3 buổi/tuần',note:'Chỉ cần một đôi tạ đơn và ghế.',days:{
 'Buổi A':['goblet','pushup','db-row','plank'],'Buổi B':['lunge','db-shoulder','db-curl','crunch'],'Buổi C':['goblet','bench-db','db-row','deadbug']}}
];
P.forEach(p=>Object.keys(p.days).forEach(d=>{p.days[d]=p.days[d].map(id=>({id}));}));
let mine=[],K='gymos.anon.myplans';
const DOW={1:[1],2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,4,5],6:[1,2,3,4,5,6],7:[1,2,3,4,5,6,0]};
const fix=p=>{p.dow=DOW[Math.min(7,Math.max(1,Object.keys(p.days).length))];return p;};
const store=()=>{try{localStorage.setItem(K,JSON.stringify(mine));}catch(e){}};
const uid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
// làm sạch giáo án đọc từ localStorage (kể cả dữ liệu nhập từ tệp)
const sane=p=>{if(!p||typeof p!=='object'||!p.days||typeof p.days!=='object'||!idc(p.id))return null;const days={};
 Object.entries(p.days).slice(0,7).forEach(([d,a])=>{const n=clean(d).slice(0,30);if(!n||days[n]||!Array.isArray(a))return;
  days[n]=a.slice(0,30).filter(i=>i&&idc(i.id)).map(i=>{const o={id:idc(i.id)};
   if(i.sets>0)o.sets=Math.min(20,Math.round(i.sets));if(i.reps)o.reps=clean(i.reps).slice(0,14);if(i.rest>0)o.rest=Math.min(600,Math.round(i.rest));return o;});});
 if(!Object.keys(days).length)days['Buổi 1']=[];
 return fix({id:idc(p.id),name:clean(p.name).slice(0,50)||'Giáo án của tôi',note:clean(p.note).slice(0,100),custom:true,days});};
const api={sets:3,
 get all(){return P.concat(mine);},
 use(k){K=k;try{const v=JSON.parse(localStorage.getItem(k));mine=(Array.isArray(v)?v:[]).map(sane).filter(Boolean);}catch(e){mine=[];}},
 byId:id=>P.concat(mine).find(p=>p.id===id),
 ids:(p,d)=>(p.days[d]||[]).map(i=>i.id).filter(id=>ExerciseModel.byId(id)),
 // mục tiêu của một bài: lấy từ buổi đang tập (nếu có), không thì mặc định 3 hiệp theo thông số của bài
 cfg(id){const a=PlanStateModel.active(),p=a&&api.byId(a.p),it=p&&(p.days[a.d]||[]).find(i=>i.id===id),e=ExerciseModel.byId(id)||{};
  return{sets:it&&it.sets||3,reps:it&&it.reps||e.reps||'10',rest:it&&it.rest||e.rest||60};},
 isDone:id=>LogModel.done(id)>=api.cfg(id).sets,
 create(){const p=fix({id:uid(),name:'Giáo án của tôi',note:'Giáo án tự tạo.',custom:true,days:{'Buổi 1':[]}});mine.push(p);store();return p;},
 copy(id){const s=api.byId(id);if(!s)return null;
  const p=fix({id:uid(),name:(s.name+' (bản sao)').slice(0,50),note:s.note||'',custom:true,days:JSON.parse(JSON.stringify(s.days))});mine.push(p);store();return p;},
 save(p){fix(p);store();},
 remove(id){mine=mine.filter(p=>p.id!==id);store();}};
return api;
})();
