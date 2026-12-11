// VIEW: thẻ ghi hiệp trong trang bài tập + trang Nhật ký
const LogView=(()=>{
const E=ExerciseModel,L=LogModel;
const pad=n=>String(n).padStart(2,'0');
const S=SettingsModel,W=WorkoutPlanModel;
const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(1).replace('.',',');
const wv=kg=>fmt(S.disp(kg)); // mức tạ lưu bằng kg, hiển thị theo đơn vị đang chọn
const unit=e=>/giây/.test(e.reps)?'giây':'lần';
const bw=e=>e.gear==='Không';
const stp=(c,v,s,l)=>`<div class="stp"><button type="button" data-step="-${s}" aria-label="Giảm ${l}">−</button><input class="${c}" type="text" inputmode="decimal" value="${v}" aria-label="${l}" autocomplete="off"><button type="button" data-step="${s}" aria-label="Tăng ${l}">+</button></div>`;
const TL={w:'W',d:'D',f:'F'},TY={n:'Hiệp chính',w:'Khởi động',d:'Drop set',f:'Tới ngưỡng'},PRT={w:'mức tạ cao nhất',rm:'1RM ước tính cao nhất',r:'số lần nhiều nhất'};
const setTxt=(x,e)=>(TL[x.ty]?TL[x.ty]+' · ':'')+(bw(e)?(x.w>0?`+${wv(x.w)} ${S.unit()} × `:'')+`${x.r} ${unit(e)}`:`${wv(x.w)} ${S.unit()} × ${x.r}`);
// Biểu mẫu một hiệp (dùng cho hiệp mới và khi sửa hiệp đã ghi). x.w tính bằng kg.
const form=(e,x,no,ed)=>{const B=bw(e),u=unit(e),U=S.unit(),ty=x.ty||'n',rp=x.rpe||0,m=S.mode();
 const tys=Object.entries(TY).map(([k,l])=>`<button type="button" class="${k===ty?'on':''}" data-pick="ty:${k}" aria-pressed="${k===ty}">${TL[k]?TL[k]+' · ':''}${l}</button>`).join('');
 const rps=[6,7,8,9,10].map(v=>`<button type="button" class="${v===rp?'on':''}" data-pick="rpe:${v}" aria-pressed="${v===rp}">${m==='rpe'?'RPE '+v:'RIR '+(10-v)}</button>`).join('');
 return`<div class="setf${ed?' ed':''}" data-ty="${ty}" data-rpe="${rp}"><div class="set act"><span class="no" data-t="${ty}">${no}</span>
 <div class="fld"><div class="fh"><small>${B?'Tạ phụ':'Mức tạ'} (${U})</small>${e.gear==='Tạ đòn'?'<button type="button" class="lnk" data-log="plates">Tính bánh tạ</button>':''}</div>${stp('w',wv(x.w),S.step(),B?'tạ phụ':'mức tạ')}</div>
 <div class="fld"><div class="fh"><small>${u==='giây'?'Thời gian (giây)':'Số lần'}</small></div>${stp('r',x.r,u==='giây'?5:1,u==='giây'?'số giây':'số lần')}</div></div>
 <details class="more"${ty!=='n'||rp||x.o?' open':''}><summary>Loại hiệp và mức gắng sức</summary><div class="chips" role="group" aria-label="Loại hiệp">${tys}</div><div class="chips" role="group" aria-label="Mức gắng sức">${rps}<button type="button" class="lnk" data-cfg="mode">Đổi sang ${m==='rpe'?'RIR':'RPE'}</button></div></details>
 ${ed?'<div class="acts"><button type="button" class="btn sm" data-log="save">Lưu thay đổi</button><button type="button" class="ghost2" data-log="cancel">Hủy</button></div>':''}</div>`;};
const DOW=['CN','T2','T3','T4','T5','T6','T7'],DOWF=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
const dayLabel=t=>{const k=L.key(t);if(k===L.key(Date.now()))return'Hôm nay';if(k===L.key(Date.now()-864e5))return'Hôm qua';const d=new Date(t);return`${DOWF[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth()+1)}`;};
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>';
return{
 PRT,
 // Nội dung thẻ ghi hiệp của một bài. just = id hiệp vừa ghi/sửa (chạy hiệu ứng) · edit = id hiệp đang sửa · draft = giá trị đang nhập dở
 inner(e,just,edit,draft){const all=L.today(e.id),c=W.cfg(e.id),P=c.sets,B=bw(e),u=unit(e),U=S.unit(),d=L.done(e.id),fin=d>=P,
  prev=[...all].reverse().find(x=>x.ty!=='w'&&x.ty!=='d')||L.last(e.id),
  base={w:prev?prev.w:0,r:prev?prev.r:(parseInt(c.reps)||10),ty:'n',rpe:0},
  lb=!all.length&&L.lastBefore(e.id),jp=just&&all.find(x=>x.id===just&&x.pr),step=S.step();
  const dots=Array.from({length:Math.max(P,d)},(_,i)=>`<i class="${i<d?'on':''}"></i>`).join('');
  let n=0;
  const rows=all.map(x=>{const no=(x.ty==='w'||x.ty==='d')?TL[x.ty]:(++n,x.ty==='f'?'F':n);
   if(x.id===edit)return form(e,{...x,...draft},no,true);
   const rp=x.rpe?`<span class="rp">${S.mode()==='rpe'?'RPE '+x.rpe:'RIR '+(10-x.rpe)}</span>`:'';
   return`<div class="set done${x.id===just?' just':''}"><button type="button" class="hit" data-log="edit" data-id="${x.id}" aria-label="Sửa hiệp ${no}: ${setTxt(x,e)}"><span class="no" data-t="${x.ty||'n'}">${no}</span>${B&&!(x.w>0)?'':`<span class="val"><b>${B?'+':''}${wv(x.w)}</b> ${U}</span>`}<span class="val"><b>${x.r}</b> ${u}</span>${rp}${x.pr?'<span class="prb">PR</span>':''}</button><button type="button" class="undo" data-log="undo" data-id="${x.id}" aria-label="Xóa hiệp ${no}">${X}</button></div>`;}).join('');
  return `<div class="log-h"><h2>Ghi lại hôm nay</h2><span class="dots" role="img" aria-label="Đã xong ${d} trên ${P} hiệp">${dots}</span></div>
  <div class="opts"><button type="button" data-cfg="step" aria-label="Bước nhảy tạ ${fmt(step)} ${U}, bấm để đổi">Bước ${fmt(step)} ${U}</button><button type="button" data-cfg="unit" aria-label="Đơn vị ${U}, bấm để đổi">Đơn vị: ${U}</button></div>
  ${lb?`<p class="prev">Lần trước: ${setTxt(lb,e)}</p>`:''}${jp?`<p class="fin">Kỷ lục mới: ${PRT[jp.pr]}.</p>`:fin&&!edit?`<p class="fin">Xong bài này – làm tốt lắm! Bạn đã ghi ${d} hiệp.</p>`:''}${rows}
  ${edit?'':`${form(e,{...base,...draft},d+1)}<button type="button" class="btn go-set" data-log="done">${fin?'Ghi thêm một hiệp':`Hoàn thành hiệp ${d+1}`}<small>${fin?'':`rồi nghỉ ${c.rest} giây`}</small></button>`}
  <label class="nt"><small>Ghi chú cho bài này (nấc ghế, độ rộng tay cầm…)</small><input class="tf note" type="text" maxlength="120" value="${S.note(e.id)}" autocomplete="off"></label>`;},
 card(e){return `<section class="log" data-ex="${e.id}" aria-label="Ghi lại buổi tập">${this.inner(e)}</section>`;},
 page(){
  if(!L.count())return `<h1>Nhật ký tập luyện</h1><p class="sub">Dữ liệu được lưu ngay trên thiết bị này.</p><div class="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V10M12 20V4M19 20v-7"/></svg><b>Chưa có buổi tập nào</b><p>Mở một bài tập và bấm “Hoàn thành hiệp”. Đồng hồ nghỉ sẽ tự chạy, nhật ký và bản đồ cơ thể sẽ tự cập nhật.</p><a class="btn" href="#/plans">Chọn giáo án</a></div>${BackupView.panel()}`;
  const wk=L.week(),c=L.weekCounts(),days=wk.filter(d=>d.n).length,sets=wk.reduce((a,d)=>a+d.n,0),st=L.streak();
  const max=Math.max(10,...Object.values(c)),miss=Object.keys(E.GROUPS).filter(k=>!c[k]);
  const tile=(n,l)=>`<div class="tile"><b>${n}</b><small>${l}</small></div>`;
  return `<h1>Nhật ký tập luyện</h1><p class="sub">7 ngày gần nhất. Dữ liệu lưu trên thiết bị này.</p>
  <div class="tiles">${tile(st,'ngày liên tiếp')}${tile(days,'ngày tập / 7 ngày')}${tile(sets,'hiệp / 7 ngày')}</div>
  <div class="wk" role="img" aria-label="${days} ngày có tập trong 7 ngày qua">${wk.map(d=>`<div class="d${d.n?' on':''}${d.today?' today':''}"><span>${d.today?'Nay':DOW[d.dow]}</span><i>${d.n?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</i></div>`).join('')}</div>
  <h2>Nhóm cơ tuần này</h2><div class="bars">${Object.entries(E.GROUPS).map(([k,v])=>`<div class="bar" data-k="${k}"><span>${v}</span><div class="tr"><i style="--w:${c[k]?Math.max(.06,c[k]/max).toFixed(2):0}"></i></div><b>${c[k]||0}</b></div>`).join('')}</div>
  <p class="tip">${miss.length?`Chưa tập tuần này: ${miss.map(k=>`<a href="#/lib/${k}">${E.GROUPS[k]}</a>`).join(', ')}.`:'Tuần này bạn đã tập đủ cả 6 nhóm cơ. Rất cân đối!'}</p>
  <h2>Lịch sử</h2>${L.history(10).map(h=>`<h3 class="dh">${dayLabel(h.t)} <span class="n">${h.n} hiệp</span></h3>${h.ex.map(g=>{const e=E.byId(g.ex);return e?View.card('#/ex/'+g.ex,e.name,g.sets.map(x=>setTxt(x,e)).join(' · '),e.group):'';}).join('')}`).join('')}
  ${BackupView.panel()}<button type="button" class="ghost" data-log="clear">Xóa toàn bộ nhật ký</button>`;}
};})();
