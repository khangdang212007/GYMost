// CONTROLLER: ghi hiệp, sửa hiệp đã ghi, loại hiệp / RPE, đổi bước nhảy + đơn vị, hoàn tác, trang nhật ký
const LogController={edit:null,draft:null,
 show(){this.edit=null;this.draft=null;View.render(LogView.page());},
 num(s){const v=parseFloat(String(s).replace(',','.'));return isNaN(v)?0:v;},
 refresh(sec,e,just){sec.innerHTML=LogView.inner(e,just,this.edit,this.draft);},
 // đọc biểu mẫu hiệp (ô nhập theo đơn vị đang chọn → lưu bằng kg)
 read(f){return{r:Math.min(999,Math.max(0,Math.round(this.num(f.querySelector('.r').value)))),w:Math.min(999,Math.max(0,SettingsModel.kg(this.num(f.querySelector('.w').value)))),ty:f.dataset.ty,rpe:+f.dataset.rpe||0};},
 bad(f){const s=f.querySelector('.set');s.classList.remove('bad');void s.offsetWidth;s.classList.add('bad');},
 // ghi chú theo bài: lưu khi rời ô nhập
 change(ev){const t=ev.target;if(!t.classList||!t.classList.contains('note'))return false;SettingsModel.setNote(t.closest('.log').dataset.ex,t.value);return true;},
 // trả về true nếu sự kiện thuộc về nhật ký
 click(ev){
  const t=ev.target,st=t.closest('[data-step]');
  if(st){const i=st.parentElement.querySelector('input'),v=Math.max(0,Math.round((this.num(i.value)+parseFloat(st.dataset.step))*100)/100);
   i.value=Number.isInteger(v)?v:String(v).replace('.',',');i.dispatchEvent(new Event('input',{bubbles:true}));return true;}
  const pk=t.closest('[data-pick]');
  if(pk){const[k,v]=pk.dataset.pick.split(':'),f=pk.closest('.setf'),nv=k==='rpe'&&f.dataset.rpe===v?'0':v;f.dataset[k]=nv; // bấm lại mức RPE đang chọn thì bỏ chọn
   pk.closest('details').querySelectorAll('[data-pick]').forEach(b=>{const[bk,bv]=b.dataset.pick.split(':');if(bk===k){const on=bv===nv;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}});return true;}
  const cf=t.closest('[data-cfg]');
  if(cf){const sec=cf.closest('.log'),e=ExerciseModel.byId(sec.dataset.ex),f=sec.querySelector('.setf'),S=SettingsModel,k=cf.dataset.cfg;
   if(f)this.draft={...this.read(f),o:cf.closest('details')?1:0}; // giữ giá trị đang nhập dở khi đổi đơn vị
   k==='step'?S.cycleStep():k==='unit'?S.toggleUnit():S.toggleMode();this.refresh(sec,e);return true;}
  const a=t.closest('[data-log]');if(!a)return false;
  const sec=a.closest('.log'),e=sec&&ExerciseModel.byId(sec.dataset.ex),k=a.dataset.log;
  if(k==='plates'){PlateController.open(a.closest('.setf'));return true;}
  if(k==='done'&&e){
   const row=sec.querySelector('.setf:not(.ed)'),v=this.read(row);
   if(!(v.r>0)){this.bad(row);return true;}
   const en=LogModel.add({ex:e.id,g:e.group,...v});this.draft=null;this.refresh(sec,e,en.id);
   WorkoutController.sync(e);
   const c=WorkoutPlanModel.cfg(e.id);
   // khởi động nghỉ ngắn · drop set làm liền không nghỉ · còn hiệp thì nghỉ theo bài
   en.ty==='w'?RestController.start(45):en.ty==='d'?RestController.stop():LogModel.done(e.id)<c.sets?RestController.start(c.rest):RestController.stop();
   if(en.pr)toast('Kỷ lục mới: '+LogView.PRT[en.pr]);
  }else if(k==='undo'&&e){if(this.edit===a.dataset.id)this.edit=null;LogModel.remove(a.dataset.id);this.refresh(sec,e);WorkoutController.sync(e);}
  else if(k==='edit'&&e){this.edit=a.dataset.id;this.draft=null;this.refresh(sec,e);const i=sec.querySelector('.setf.ed .w');if(i)i.focus();}
  else if(k==='cancel'&&e){this.edit=null;this.draft=null;this.refresh(sec,e);}
  else if(k==='save'&&e){const row=sec.querySelector('.setf.ed'),v=this.read(row);
   if(!(v.r>0)){this.bad(row);return true;}
   const id=this.edit;LogModel.update(id,v);this.edit=null;this.draft=null;this.refresh(sec,e,id);WorkoutController.sync(e);}
  else if(k==='clear'){if(confirm('Xóa toàn bộ nhật ký? Việc này không thể hoàn tác.')){LogModel.clear();RestController.stop();this.show();}}
  return true;}};
