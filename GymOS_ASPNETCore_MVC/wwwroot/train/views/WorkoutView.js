// VIEW: thư viện (tìm kiếm + lọc + thẻ có hình), giáo án (tiến độ, lịch tuần, trạng thái), chi tiết bài
const WorkoutView=(()=>{
const E=ExerciseModel,PS=PlanStateModel,sets=()=>WorkoutPlanModel.sets;
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={srch:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',rep:'<path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',play:'<path d="M8 5.5v13l11-6.5z"/>',plan:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',chev:'<path d="M9 6l6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const LV=['Dễ','Vừa'],GEAR=[['Không','Không dụng cụ'],['Tạ đơn','Tạ đơn'],['Tạ đòn','Tạ đòn'],['Máy','Máy'],['Cáp','Cáp']];
const ST={todo:'Chưa tập',doing:'Đang tập',done:'Hoàn thành'},DOW=['CN','T2','T3','T4','T5','T6','T7'];
const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const fav=(id,on)=>`<button type="button" class="fav${on?' on':''}" data-fav="${id}" aria-pressed="${on}" aria-label="Giáo án yêu thích">${ic(I.heart)}</button>`;
const chip=(k,v,l,on)=>`<button type="button" class="${on?'on':''}" data-flt="${k}:${v}" aria-pressed="${!!on}">${l}</button>`;
const row=(e,it)=>`<a class="card" href="#/ex/${e.id}"><span class="ic th" data-k="${e.group}">${FigureView.tile(e)}</span><span class="tx"><b>${e.name}</b><small>${E.GROUPS[e.group]} · ${e.gear} · ${it?`${it.sets||3}×${it.reps||e.reps} · nghỉ ${it.rest||e.rest}s`:e.reps}</small></span>${ic(I.chev).replace('<svg','<svg class="chev"')}</a>`;
const tile=e=>{const d=WorkoutPlanModel.isDone(e.id);
 return`<a class="ex" data-k="${e.group}" href="#/ex/${e.id}"><span class="th">${FigureView.tile(e)}<span class="lv${e.level?' m':''}">${LV[e.level]}</span>${d?`<span class="ok" title="Đã tập hôm nay">${ic(I.ok)}</span>`:''}</span><b>${e.name}</b><small>${E.GROUPS[e.group]} · ${e.gear}</small><span class="mt"><i>${ic(I.rep)}${e.reps}</i><i>${ic(I.clock)}${e.rest}s</i></span></a>`;};
const pc=p=>{const g=PS.progress(p);return`<div class="pc"><a class="card" href="#/plan/${p.id}"><span class="ic" data-k="plan">${ic(I.plan)}</span><span class="tx"><b>${p.name}</b><small>${p.note}</small><span class="pg" role="img" aria-label="${g.done}/${g.total} buổi tuần này"><i style="--w:${g.done/g.total}"></i></span><small>${g.done}/${g.total} buổi trong 7 ngày qua</small></span></a>${fav(p.id,PS.fav(p.id))}</div>`;};
return{
 filters(g,f){return`<div class="chips" role="group" aria-label="Nhóm cơ">${chip('g','','Tất cả',!g)}${Object.entries(E.GROUPS).map(([k,v])=>chip('g',k,v,g===k)).join('')}</div><div class="chips" role="group" aria-label="Dụng cụ và độ khó">${GEAR.map(([k,l])=>chip('gear',k,l,f.gear===k)).join('')}<i class="sep"></i>${LV.map((l,i)=>chip('lv',i,'Mức '+l.toLowerCase(),f.lv===i)).join('')}</div>`;},
 results(list,f,g){const act=g||f.q||f.gear||f.lv!=null;
  return`<div class="rh"><h2>${list.length} bài tập</h2>${act?'<button type="button" class="lnk" data-flt="reset:">Xóa bộ lọc</button>':''}</div>`+(list.length?`<div class="grid">${list.map(tile).join('')}</div>`:`<div class="empty">${ic(I.srch)}<b>Không có bài phù hợp</b><p>Thử bỏ bớt bộ lọc hoặc tìm bằng từ khóa ngắn hơn.</p><button type="button" class="btn" data-flt="reset:">Xóa bộ lọc</button></div>`);},
 library(g,f,list){return`<div class="lib"><div class="hrow"><h1>Thư viện bài tập</h1><a class="chip2" href="#/ex-new">Thêm bài</a></div><label class="srch">${ic(I.srch)}<input id="q" type="search" enterkeyhint="search" placeholder="Tìm theo tên, nhóm cơ, dụng cụ" value="${esc(f.q)}" autocomplete="off" aria-label="Tìm bài tập"></label><div id="flt">${this.filters(g,f)}</div><div id="res" aria-live="polite">${this.results(list,f,g)}</div></div>`;},
 plans(){const ps=[...WorkoutPlanModel.all].sort((a,b)=>PS.fav(b.id)-PS.fav(a.id)||!!b.custom-!!a.custom);
  return`<h1>Giáo án</h1><p class="sub">Chọn số buổi bạn thực sự duy trì được, không phải số buổi nghe hay nhất. Bấm tim để ghim giáo án yêu thích lên đầu.</p><button type="button" class="btn add2" data-pe="new">${ic(I.plus)}Tạo giáo án mới</button>${ps.map(pc).join('')}`;},
 plan(p){const days=Object.entries(p.days),g=PS.progress(p),today=new Date().getDay();
  const wk=[1,2,3,4,5,6,0].map(d=>{const i=p.dow.indexOf(d),s=i<0?'':PS.status(p.id,days[i][0]);return`<div class="d${i<0?'':' sch'}${s==='done'?' on':''}${s==='doing'?' doing':''}${d===today?' today':''}"><span>${DOW[d]}</span><i>${s==='done'?ic(I.ok):i<0?'':'ABCDEFG'[i]}</i></div>`;}).join('');
  return`${View.back()}<div class="hrow"><h1>${p.name}</h1>${fav(p.id,PS.fav(p.id))}</div><p class="sub">${p.note||''}</p>
  <div class="pa"><button type="button" class="chip2" data-pe="copy:${p.id}">Sao chép giáo án</button>${p.custom?`<a class="chip2" href="#/plan-edit/${p.id}">Chỉnh sửa</a><button type="button" class="chip2 dng" data-pe="delplan:${p.id}">Xóa</button>`:''}</div>
  <div class="prog"><b>Tiến độ giáo án</b><span>${g.done}/${g.total} buổi</span><span class="pg"><i style="--w:${g.done/g.total}"></i></span></div>
  <div class="wk" role="group" aria-label="Lịch tập trong tuần">${wk}</div>
  ${days.map(([d,its],i)=>{const s=PS.status(p.id,d),ok=its.filter(it=>E.byId(it.id));return`<h2>${d} <span class="n">${ok.length} bài · ${DOW[p.dow[i]]}</span><span class="st st-${s}">${ST[s]}</span></h2>${ok.length?`<button type="button" class="btn start${s==='done'?' alt':''}" data-start="${p.id}|${d}">${ic(I.play)}${s==='doing'?'Tiếp tục buổi tập':s==='done'?'Tập lại buổi này':'Bắt đầu buổi tập'}</button>`:`<a class="btn start alt" href="#/plan-edit/${p.id}">Thêm bài tập vào buổi này</a>`}${ok.map(it=>row(E.byId(it.id),it)).join('')}`;}).join('')}`;},
 // thanh trạng thái buổi tập đang chạy / vừa xong, hiện trên trang bài tập
 sess(e){const A=PS.active(),L=PS.last(),ids=r=>{const p=r&&WorkoutPlanModel.byId(r.p);return p?WorkoutPlanModel.ids(p,r.d):[];},done=i=>WorkoutPlanModel.isDone(i);
  if(A&&ids(A).includes(e.id)){const a=ids(A),nx=a.find(i=>i!==e.id&&!done(i));return`<b>${A.d}</b><span>${a.filter(done).length}/${a.length} bài xong hôm nay</span>${nx?`<a href="#/ex/${nx}">Bài tiếp theo</a>`:''}`;}
  if(L&&Date.now()-L.t<216e5&&ids(L).includes(e.id))return`<b>Hoàn thành ${L.d}</b><span>Làm tốt lắm! Nghỉ ngơi và ăn đủ chất nhé.</span><a href="#/plan/${L.p}">Xem giáo án</a>`;
  return'';},
 exercise(e){const v=e.video,vid=s=>`<video src="${s}" muted loop autoplay playsinline></video>`;
  return`${View.back()}<div class="sess" role="status">${this.sess(e)}</div><span class="tag">${E.GROUPS[e.group]} · ${LV[e.level]} · ${e.gear}</span><h1>${e.name}</h1>${e.custom?`<div class="pa"><a class="chip2" href="#/ex-edit/${e.id}">Sửa bài tập này</a></div>`:''}
  ${(c=>`<div class="meta"><span>${c.sets} hiệp × ${c.reps}</span><span>Nghỉ ${c.rest} giây</span></div>`)(WorkoutPlanModel.cfg(e.id))}
  <figure class="hero" data-k="${e.group}">${FigureView.tile(e,1)}<figcaption><span>Bắt đầu</span><span>Kết thúc</span></figcaption></figure>
  ${LogView.card(e)}${v.side||v.front?`<div class="vids">${v.side?vid(v.side):''}${v.front?vid(v.front):''}</div>`:''}
  <ul class="steps">${e.preparation?`<li><b>Chuẩn bị</b>${e.preparation}</li>`:''}${e.execution?`<li><b>${e.custom?'Mẹo của bạn':'Thực hiện'}</b>${e.execution}</li>`:''}${e.commonMistakes?`<li class="err"><b>Lỗi sai thường gặp</b>${e.commonMistakes}</li>`:''}</ul>
  <h2>Máy đang đông? Đổi bài tương đương</h2>${e.alternatives.map(i=>row(E.byId(i))).join('')}`;}
};})();
