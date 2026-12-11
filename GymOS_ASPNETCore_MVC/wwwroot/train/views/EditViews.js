// VIEW (mới): ngăn kéo (sheet), trình sửa giáo án, biểu mẫu bài tập riêng, tính bánh tạ, bảng sao lưu.
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const fnum=n=>Number.isInteger(n)?String(n):String(Math.round(n*100)/100).replace('.',',');
const numStep=(c,v,s,l)=>`<div class="stp"><button type="button" data-step="-${s}" aria-label="Giảm ${l}">−</button><input class="${c}" id="${c}" type="text" inputmode="decimal" value="${v}" aria-label="${l}" autocomplete="off"><button type="button" data-step="${s}" aria-label="Tăng ${l}">+</button></div>`;
const PLUS='<path d="M12 5v14M5 12h14"/>',OKI='<path d="M5 12.5l4.5 4.5L19 7.5"/>';

// Ngăn kéo từ đáy màn hình. Khi mở, phần còn lại của trang bị khóa (inert) để bàn phím không lạc ra ngoài.
const Sheet={prev:null,
 open(title,body){this.close();this.prev=document.activeElement;
  document.body.insertAdjacentHTML('beforeend',`<div class="sheet-bg" data-sheet></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="sh-h"><h2>${title}</h2><button type="button" class="x" data-sheet aria-label="Đóng">${ico('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><div class="sh-b">${body}</div></div>`);
  ['app','top'].forEach(i=>{const n=document.getElementById(i);if(n)n.inert=true;});
  const f=document.querySelector('.sheet input')||document.querySelector('.sheet .x');if(f)f.focus({preventScroll:true});},
 close(){const had=document.querySelector('.sheet');document.querySelectorAll('.sheet,.sheet-bg').forEach(n=>n.remove());
  ['app','top'].forEach(i=>{const n=document.getElementById(i);if(n)n.inert=false;});
  if(had&&this.prev&&this.prev.isConnected)this.prev.focus({preventScroll:true});this.prev=null;},
 click(ev){if(!ev.target.closest('[data-sheet]'))return false;this.close();return true;}};

const PlanEditView=(()=>{
const E=ExerciseModel;
const item=(it,i,n)=>{const e=E.byId(it.id);if(!e)return'';
 return`<div class="it" data-i="${i}"><div class="it-h"><span class="th" data-k="${e.group}">${FigureView.tile(e)}</span><b>${e.name}<small>${E.GROUPS[e.group]} · ${e.gear}</small></b><span class="mv"><button type="button" data-pe="up" aria-label="Chuyển ${e.name} lên"${i?'':' disabled'}>${ico('<path d="M6 15l6-6 6 6"/>')}</button><button type="button" data-pe="down" aria-label="Chuyển ${e.name} xuống"${i<n-1?'':' disabled'}>${ico('<path d="M6 9l6 6 6-6"/>')}</button><button type="button" data-pe="rm" aria-label="Xóa ${e.name} khỏi buổi">${ico('<path d="M6 6l12 12M18 6L6 18"/>')}</button></span></div>
 <div class="it-f"><div class="fld"><small>Số hiệp</small><div class="stp"><button type="button" data-step="-1" aria-label="Giảm số hiệp">−</button><input class="s" type="text" inputmode="numeric" value="${it.sets||3}" aria-label="Số hiệp ${e.name}" autocomplete="off"><button type="button" data-step="1" aria-label="Tăng số hiệp">+</button></div></div>
 <div class="fld"><small>Khoảng rep</small><input class="tf rg" type="text" value="${it.reps||e.reps}" maxlength="14" aria-label="Khoảng rep ${e.name}" autocomplete="off"></div>
 <div class="fld"><small>Nghỉ (giây)</small><div class="stp"><button type="button" data-step="-15" aria-label="Giảm thời gian nghỉ">−</button><input class="rs" type="text" inputmode="numeric" value="${it.rest||e.rest}" aria-label="Nghỉ giữa hiệp ${e.name}" autocomplete="off"><button type="button" data-step="15" aria-label="Tăng thời gian nghỉ">+</button></div></div></div></div>`;};
return{okIcon:ico(OKI),
 page(p){const days=Object.entries(p.days);
  return`${View.back()}<h1>Sửa giáo án</h1><p class="sub">Mọi thay đổi được lưu ngay trên thiết bị.</p>
  <label class="fl"><small>Tên giáo án</small><input class="tf" data-pe-f="name" value="${p.name}" maxlength="50" autocomplete="off"></label>
  ${days.map(([d,its],di)=>`<section class="day" data-d="${di}"><div class="dh2"><input class="tf dn" value="${d}" maxlength="30" aria-label="Tên buổi ${di+1}" autocomplete="off">${days.length>1?'<button type="button" class="lnk" data-pe="rmday">Xóa buổi</button>':''}</div>
   ${its.length?its.map((it,i)=>item(it,i,its.length)).join(''):'<p class="tip">Buổi này chưa có bài nào.</p>'}<button type="button" class="add" data-pe="add">${ico(PLUS)}Thêm bài tập</button></section>`).join('')}
  ${days.length<7?`<button type="button" class="add alt" data-pe="addday">${ico(PLUS)}Thêm buổi tập</button>`:''}
  <a class="btn" href="#/plan/${p.id}">Xong</a><button type="button" class="ghost" data-pe="del">Xóa giáo án này</button>`;},
 picker(q){const n=norm(q||''),G=E.GROUPS;
  return E.all.filter(e=>!n||norm(`${e.name} ${G[e.group]} ${e.gear}`).includes(n)).map(e=>`<button type="button" class="pk" data-pe="pick:${e.id}"><span class="th" data-k="${e.group}">${FigureView.tile(e)}</span><b>${e.name}<small>${G[e.group]} · ${e.gear}</small></b><span class="pl">${ico(PLUS)}</span></button>`).join('')||'<p class="tip">Không có bài phù hợp.</p>';},
 pickerBody(){return`<label class="srch">${ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')}<input id="pq" type="search" placeholder="Tìm theo tên, nhóm cơ, dụng cụ" autocomplete="off" aria-label="Tìm bài tập"></label><div id="pl" class="pls">${this.picker('')}</div>`;}};
})();

const ExerciseFormView={
 form(e){const x=e||{name:'',group:'nguc',gear:'Tạ đơn',reps:'10-12',rest:90,execution:''},G=ExerciseModel.GROUPS;
  const ch=(f,list,cur,l)=>`<div class="chips wrap" data-xf-f="${f}" role="group" aria-label="${l}">${list.map(([k,t])=>`<button type="button" class="${k===cur?'on':''}" data-xf="${f}:${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
  return`${View.back()}<h1>${e?'Sửa bài tập':'Thêm bài tập'}</h1><p class="sub">Bài của bạn nằm trong thư viện và thêm được vào giáo án.</p>
  <label class="fl"><small>Tên bài tập</small><input class="tf" id="xf-name" value="${x.name}" maxlength="50" placeholder="Ví dụ: Kéo cáp một tay" autocomplete="off"></label>
  <div class="fl"><small>Nhóm cơ</small>${ch('g',Object.entries(G),x.group,'Nhóm cơ')}</div>
  <div class="fl"><small>Dụng cụ</small>${ch('gear',ExerciseModel.GEARS.map(g=>[g,g==='Không'?'Không dụng cụ':g]),x.gear,'Dụng cụ')}</div>
  <div class="two"><label class="fl"><small>Khoảng rep</small><input class="tf" id="xf-reps" value="${x.reps}" maxlength="14" autocomplete="off"></label><div class="fl"><small>Nghỉ (giây)</small>${numStep('xf-rest',x.rest,15,'thời gian nghỉ')}</div></div>
  <label class="fl"><small>Mẹo thực hiện (không bắt buộc)</small><input class="tf" id="xf-tip" value="${x.execution}" maxlength="140" autocomplete="off"></label>
  <button type="button" class="btn" data-xf="save">Lưu bài tập</button>${e?'<button type="button" class="ghost" data-xf="del">Xóa bài tập này</button>':''}`;}};

// Tính bánh tạ: hình thanh đòn nhìn ngang, bánh to/nhỏ theo mức tạ. Màu bánh theo chuẩn phổ biến, luôn kèm chữ liệt kê.
const PlateView=(()=>{
const COL={kg:{25:'#D12F2F',20:'#2563EB',15:'#F2C230',10:'#058A5E',5:'#E8EDF2',2.5:'#7C3AED',1.25:'#8B95A5'},lb:{45:'#2563EB',35:'#F2C230',25:'#058A5E',10:'#E8EDF2',5:'#D12F2F',2.5:'#8B95A5'}};
return{
 svg(pl,U){const mx=U==='kg'?25:45;let x=64;
  const rs=pl.map(p=>{const h=Math.round(34+p/mx*64),w=p>=10?12:8,r=`<rect x="${x}" y="${55-h/2}" width="${w}" height="${h}" rx="2" fill="${COL[U][p]||'#8B95A5'}" stroke="currentColor" stroke-opacity=".4" stroke-width="1"/>`;x+=w+2;return r;}).join('');
  return`<svg class="plates" viewBox="0 0 300 110" role="img" aria-label="${pl.length?'Mỗi bên lắp '+pl.map(fnum).join(', ')+' '+U:'Chỉ thanh đòn, không lắp bánh'}"><path class="bar" d="M10 55H290"/><rect class="clr" x="52" y="45" width="6" height="20" rx="2"/>${rs}</svg>`;},
 body(t,U,bar,c){return`<div class="fl"><small>Tổng mức tạ (${U})</small>${numStep('pw',fnum(t),SettingsModel.step(),'tổng mức tạ')}</div>
  <div class="fl"><small>Thanh đòn (${U})</small><div class="chips wrap" role="group" aria-label="Thanh đòn">${PlateController.BR[U].map(b=>`<button type="button" class="${b===bar?'on':''}" data-pl="bar:${b}" aria-pressed="${b===bar}">${b}</button>`).join('')}</div></div><div class="pb" aria-live="polite">${this.result(t,U,bar,c)}</div>`;},
 result(t,U,bar,c){if(c.left===null)return`<p class="plm">Mức tạ nhỏ hơn thanh đòn (${bar} ${U}).</p>`;
  const got=Math.round((bar+2*c.pl.reduce((a,b)=>a+b,0))*100)/100;
  return`${this.svg(c.pl,U)}<p class="pls2"><b>Mỗi bên:</b> ${c.pl.length?c.pl.map(fnum).join(' + ')+' '+U:'không cần bánh nào'}</p>${c.left>0?`<p class="plm">Còn dư ${fnum(c.left)} ${U} mỗi bên, chưa lắp được bằng các bánh tiêu chuẩn. Mức gần nhất là ${fnum(got)} ${U}.</p>`:''}<button type="button" class="btn" data-pl="use" data-v="${got}">Dùng ${fnum(got)} ${U}</button>`;}};
})();

const BackupView={panel(){return`<h2>Sao lưu và khôi phục</h2><div class="bk"><p>Xuất nhật ký, giáo án và bài tập riêng ra tệp để chuyển sang máy khác, hoặc phòng khi xóa dữ liệu trình duyệt. Nhập lại sẽ gộp thêm, không ghi đè dữ liệu đang có.</p>
 <div class="bk-a"><button type="button" class="btn alt" data-bk="json">Tải bản sao lưu (JSON)</button><button type="button" class="btn alt" data-bk="csv"${LogModel.count()?'':' disabled'}>Xuất nhật ký (CSV)</button><button type="button" class="btn alt" data-bk="pick">Nhập từ tệp sao lưu</button><input id="bk-file" type="file" accept="application/json,.json" hidden></div><p class="bk-m" id="bk-msg" role="status"></p></div>`;}};
