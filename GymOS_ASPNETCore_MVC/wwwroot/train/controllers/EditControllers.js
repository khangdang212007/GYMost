// CONTROLLER (mới): trình sửa giáo án, bài tập riêng, tính bánh tạ, sao lưu / khôi phục.
const PlanEditController={p:null,day:0,
 show(id){const p=WorkoutPlanModel.byId(id);if(!p||!p.custom)return WorkoutController.plans();this.p=p;this.draw();},
 draw(){View.render(PlanEditView.page(this.p));},
 click(ev){const b=ev.target.closest('[data-pe]');if(!b)return false;const[k,v]=b.dataset.pe.split(':'),WP=WorkoutPlanModel;
  if(k==='new'){location.hash='#/plan-edit/'+WP.create().id;return true;}
  if(k==='copy'){const n=WP.copy(v);if(n){toast('Đã sao chép giáo án');location.hash='#/plan-edit/'+n.id;}return true;}
  if(k==='delplan'){if(confirm('Xóa giáo án này? Nhật ký tập luyện vẫn được giữ.')){WP.remove(v);location.hash='#/plans';}return true;}
  const p=this.p;if(!p)return true;
  const dEl=b.closest('.day'),keys=Object.keys(p.days),key=keys[dEl?+dEl.dataset.d:this.day],iEl=b.closest('.it'),i=iEl?+iEl.dataset.i:0,a=p.days[key];
  if(k==='up'||k==='down'){const j=i+(k==='up'?-1:1);
   if(a&&a[j]){[a[i],a[j]]=[a[j],a[i]];WP.save(p);this.draw();
    const q=n=>document.querySelector(`.day[data-d="${keys.indexOf(key)}"] .it[data-i="${j}"] [data-pe="${n}"]`),s=q(k),o=q(k==='up'?'down':'up');(s&&!s.disabled?s:o)?.focus();}}
  else if(k==='rm'&&a){a.splice(i,1);WP.save(p);this.draw();}
  else if(k==='add'){this.day=keys.indexOf(key);Sheet.open('Thêm bài tập',PlanEditView.pickerBody());}
  else if(k==='pick'){const t=p.days[keys[this.day]];if(t){t.push({id:v});WP.save(p);this.draw();b.classList.add('added');b.querySelector('.pl').innerHTML=PlanEditView.okIcon;}}
  else if(k==='addday'){let n=keys.length+1,nm='Buổi '+n;while(p.days[nm])nm='Buổi '+(++n);p.days[nm]=[];WP.save(p);this.draw();}
  else if(k==='rmday'&&keys.length>1&&(!a.length||confirm('Xóa buổi này và các bài trong đó?'))){delete p.days[key];WP.save(p);this.draw();}
  else if(k==='del'&&confirm('Xóa giáo án này? Nhật ký tập luyện vẫn được giữ.')){WP.remove(p.id);location.hash='#/plans';}
  return true;},
 input(ev){const t=ev.target;
  if(t.id==='pq'){document.getElementById('pl').innerHTML=PlanEditView.picker(t.value);return true;}
  const it=t.closest&&t.closest('.it');if(!it||!this.p)return false;
  const a=this.p.days[Object.keys(this.p.days)[+it.closest('.day').dataset.d]],x=a&&a[+it.dataset.i];if(!x)return false;
  const n=(c,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(LogController.num(it.querySelector(c).value))||lo));
  if(t.classList.contains('s'))x.sets=n('.s',1,20);else if(t.classList.contains('rs'))x.rest=n('.rs',10,600);else if(t.classList.contains('rg'))x.reps=clean(t.value).slice(0,14);
  WorkoutPlanModel.save(this.p);return true;},
 change(ev){const t=ev.target,p=this.p;if(!p||!t.classList)return false;
  if(t.dataset.peF==='name'){p.name=clean(t.value).slice(0,50)||'Giáo án của tôi';t.value=p.name;WorkoutPlanModel.save(p);return true;}
  if(t.classList.contains('dn')){const ks=Object.keys(p.days),old=ks[+t.closest('.day').dataset.d],nm=clean(t.value).slice(0,30);
   if(!nm||(nm!==old&&p.days[nm])){toast(nm?'Tên buổi này đã có, hãy đặt tên khác':'Tên buổi không được để trống',1);t.value=old;return true;}
   if(nm!==old){const o={};ks.forEach(k=>{o[k===old?nm:k]=p.days[k];});p.days=o;WorkoutPlanModel.save(p);}
   t.value=nm;return true;}
  return false;}};

const ExerciseFormController={id:null,
 show(id){const e=id&&ExerciseModel.byId(id);this.id=e&&e.custom?e.id:null;View.render(ExerciseFormView.form(this.id?e:null));},
 click(ev){const b=ev.target.closest('[data-xf]');if(!b)return false;const[k]=b.dataset.xf.split(':');
  if(k==='g'||k==='gear'){b.parentElement.querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});}
  else if(k==='save'){const g=i=>document.getElementById(i),nm=clean(g('xf-name').value);
   if(!nm){toast('Nhập tên bài tập',1);g('xf-name').focus();return true;}
   const sel=f=>{const o=document.querySelector(`[data-xf-f="${f}"] .on`);return o&&o.dataset.xf.split(':')[1];};
   const ex=ExerciseModel.saveCustom({id:this.id,name:nm,group:sel('g'),gear:sel('gear'),reps:clean(g('xf-reps').value)||'10-12',
    rest:Math.min(600,Math.max(10,Math.round(LogController.num(g('xf-rest').value))||90)),execution:clean(g('xf-tip').value)});
   toast('Đã lưu bài tập');location.hash='#/ex/'+ex.id;}
  else if(k==='del'&&confirm('Xóa bài tập này? Nhật ký cũ của bài vẫn được giữ.')){ExerciseModel.removeCustom(this.id);toast('Đã xóa bài tập');location.hash='#/lib';}
  return true;}};

const PlateController={bar:0,f:null,
 PL:{kg:[25,20,15,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]},BR:{kg:[20,15,10],lb:[45,35]},
 val(i){return parseFloat(String(i.value).replace(',','.'))||0;},
 calc(t,b,U){let s=(t-b)/2;if(s<-1e-9)return{pl:[],left:null};const pl=[];this.PL[U].forEach(p=>{while(s>=p-1e-9){pl.push(p);s-=p;}});return{pl,left:Math.max(0,Math.round(s*100)/100)};},
 open(f){const U=SettingsModel.unit(),t=this.val(f.querySelector('.w'));this.f=f;this.bar=this.BR[U][0];Sheet.open('Tính bánh tạ',PlateView.body(t,U,this.bar,this.calc(t,this.bar,U)));},
 draw(){const sh=document.querySelector('.sheet'),pb=sh&&sh.querySelector('.pb');if(!pb)return;const U=SettingsModel.unit(),t=this.val(sh.querySelector('.pw'));pb.innerHTML=PlateView.result(t,U,this.bar,this.calc(t,this.bar,U));},
 input(ev){if(ev.target.classList&&ev.target.classList.contains('pw'))this.draw();},
 click(ev){const b=ev.target.closest('[data-pl]');if(!b)return false;const k=b.dataset.pl;
  if(k.startsWith('bar:')){this.bar=+k.slice(4);b.parentElement.querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});this.draw();}
  else if(k==='use'){const v=fnum(+b.dataset.v),i=this.f&&this.f.isConnected&&this.f.querySelector('.w');Sheet.close();if(i)i.value=v;}
  return true;}};

const BackupController={
 save(name,type,txt){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);},
 say(t,bad){const m=document.getElementById('bk-msg');if(m){m.textContent=t;m.classList.toggle('bad',!!bad);}toast(t,bad);},
 click(ev){const b=ev.target.closest('[data-bk]');if(!b)return false;const k=b.dataset.bk,d=LogModel.key(Date.now());
  if(k==='json'){this.save(`gymos-sao-luu-${d}.json`,'application/json',JSON.stringify(BackupModel.export(),null,1));this.say('Đã tạo bản sao lưu');}
  else if(k==='csv'){this.save(`gymos-nhat-ky-${d}.csv`,'text/csv;charset=utf-8',BackupModel.csv());this.say('Đã xuất nhật ký');}
  else if(k==='pick')document.getElementById('bk-file').click();
  return true;},
 change(ev){if(ev.target.id!=='bk-file')return false;const f=ev.target.files[0];if(!f)return true;
  if(f.size>5e6){this.say('Tệp quá lớn, tối đa 5 MB',1);ev.target.value='';return true;}
  f.text().then(t=>{const s=BackupModel.import(t);ev.target.value='';
   if(!s)return this.say('Tệp không phải bản sao lưu của GymOS',1);
   TrainStore.reload();render();toast(`Đã nhập ${s.log} hiệp, ${s.plans} giáo án, ${s.ex} bài tập mới`);});
  return true;}};
