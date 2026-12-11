// CONTROLLER: thư viện (tìm + lọc), giáo án (yêu thích, bắt đầu buổi), chi tiết bài
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
const WorkoutController={g:null,f:{q:'',gear:null,lv:null},
 reset(){this.f={q:'',gear:null,lv:null};},
 list(){const{q,gear,lv}=this.f,n=norm(q.trim()),G=ExerciseModel.GROUPS;
  return ExerciseModel.all.filter(e=>(!this.g||e.group===this.g)&&(!gear||e.gear===gear)&&(lv==null||e.level===lv)&&(!n||norm(`${e.name} ${G[e.group]} ${e.gear}`).includes(n)));},
 library(g){this.g=ExerciseModel.GROUPS[g]?g:null;View.render(WorkoutView.library(this.g,this.f,this.list()));},
 // cập nhật tại chỗ (không dựng lại trang, không hiệu ứng, giữ tiêu điểm bàn phím)
 paint(){document.querySelectorAll('#flt [data-flt]').forEach(b=>{const[k,v]=b.dataset.flt.split(':');
   const on=k==='g'?(this.g||'')===v:k==='lv'?this.f.lv===+v:this.f.gear===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  const r=document.getElementById('res');if(r)r.innerHTML=WorkoutView.results(this.list(),this.f,this.g);},
 input(ev){if(ev.target.id!=='q')return;this.f.q=ev.target.value;this.paint();},
 click(ev){const b=ev.target.closest('[data-flt],[data-fav],[data-start]');if(!b)return false;
  if(b.dataset.flt!==undefined){const[k,v]=b.dataset.flt.split(':');
   if(k==='reset'){this.reset();this.g=null;const i=document.getElementById('q');if(i)i.value='';}
   else if(k==='g')this.g=v||null;
   else if(k==='lv')this.f.lv=this.f.lv===+v?null:+v;
   else this.f.gear=this.f.gear===v?null:v;
   history.replaceState(null,'','#/lib'+(this.g?'/'+this.g:''));this.paint();}
  else if(b.dataset.fav){const on=PlanStateModel.toggleFav(b.dataset.fav);b.classList.remove('pop');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(on){void b.offsetWidth;b.classList.add('pop');}}
  else{const[p,d]=b.dataset.start.split('|'),ids=WorkoutPlanModel.ids(WorkoutPlanModel.byId(p),d);PlanStateModel.start(p,d);
   location.hash='#/ex/'+(ids.find(i=>!WorkoutPlanModel.isDone(i))||ids[0]);}
  return true;},
 // sau mỗi hiệp: nếu cả buổi đã đủ hiệp thì đánh dấu hoàn thành, rồi cập nhật thanh trạng thái
 sync(e){const a=PlanStateModel.active();
  if(a){const p=WorkoutPlanModel.byId(a.p),ids=p?WorkoutPlanModel.ids(p,a.d):[];if(ids.length&&ids.every(WorkoutPlanModel.isDone))PlanStateModel.finish(a.p,a.d);}
  const s=document.querySelector('.sess');if(s)s.innerHTML=WorkoutView.sess(e);},
 plans(){View.render(WorkoutView.plans());},
 plan(id){const p=WorkoutPlanModel.byId(id);p?View.render(WorkoutView.plan(p)):this.plans();},
 exercise(id){LogController.edit=null;LogController.draft=null;const e=ExerciseModel.byId(id);e?View.render(WorkoutView.exercise(e)):this.library();}};
