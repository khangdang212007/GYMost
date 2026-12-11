// MODEL: sao lưu / khôi phục. Đọc-ghi thẳng các khóa gymos.<uid>.* trong localStorage.
// Nhập là GỘP: không ghi đè hiệp, giáo án, bài tập đang có; dữ liệu nhập vào được làm sạch trước khi lưu.
const BackupModel=(()=>{
const KEYS=['log','plans','mute','cfg','myplans','myex'],TY=['w','d','f'],PR=['w','rm','r'];
let ns='anon';
const k=n=>`gymos.${ns}.${n}`,rd=n=>{try{return JSON.parse(localStorage.getItem(k(n)));}catch(e){return null;}};
const wr=(n,v)=>{try{localStorage.setItem(k(n),typeof v==='string'?v:JSON.stringify(v));}catch(e){}};
const arr=n=>{const v=rd(n);return Array.isArray(v)?v:[];};
const union=(n,a,fix)=>{const cur=arr(n),ids=new Set(cur.map(x=>x&&x.id));let c=0;
 a.forEach(x=>{x=fix(x);if(x&&!ids.has(x.id)){cur.push(x);ids.add(x.id);c++;}});wr(n,cur);return c;};
const ok=v=>Number.isFinite(v);
const logFix=x=>{if(!x||!ok(x.t)||!ok(x.r)||!ok(x.w)||!idc(x.id)||!idc(x.ex))return null;
 const o={id:idc(x.id),t:x.t,ex:idc(x.ex),g:idc(x.g),w:Math.min(999,Math.max(0,x.w)),r:Math.min(999,Math.max(0,Math.round(x.r)))};
 if(TY.includes(x.ty))o.ty=x.ty;if(x.rpe>=1&&x.rpe<=10)o.rpe=Math.round(x.rpe);if(PR.includes(x.pr))o.pr=x.pr;return o;};
const objFix=x=>x&&typeof x==='object'&&idc(x.id)?x:null;
const q=c=>{const s=String(c);return`"${(/^[=+\-@]/.test(s)?"'"+s:s).replace(/"/g,'""')}"`;};
return{set ns(v){ns=v;},get ns(){return ns;},
 export(){const data={};KEYS.forEach(n=>{const v=rd(n);if(v!=null)data[n]=v;});return{app:'gymos-train',v:1,at:new Date().toISOString(),data};},
 csv(){const R=[['Ngày','Giờ','Bài tập','Nhóm cơ','Loại hiệp','Mức tạ (kg)','Số lần','RPE','Kỷ lục']];
  arr('log').sort((a,b)=>a.t-b.t).forEach(x=>{const e=ExerciseModel.byId(x.ex);
   R.push([LogModel.key(x.t),new Date(x.t).toTimeString().slice(0,5),e?e.name:x.ex,e?ExerciseModel.GROUPS[e.group]:x.g,{w:'Khởi động',d:'Drop set',f:'Tới ngưỡng'}[x.ty]||'Hiệp chính',x.w,x.r,x.rpe||'',x.pr||'']);});
  return'\ufeff'+R.map(r=>r.map(q).join(',')).join('\r\n');},
 // trả về {log,plans,ex} = số mục MỚI được thêm, hoặc null nếu tệp không hợp lệ
 import(txt){let j;try{j=JSON.parse(txt);}catch(e){return null;}
  if(!j||j.app!=='gymos-train'||!j.data||typeof j.data!=='object')return null;
  const d=j.data,s={log:0,plans:0,ex:0},A=v=>Array.isArray(v)?v:[];
  s.log=union('log',A(d.log),logFix);s.plans=union('myplans',A(d.myplans),objFix);s.ex=union('myex',A(d.myex),objFix);
  if(d.plans&&typeof d.plans==='object'&&rd('plans')==null)wr('plans',{fav:A(d.plans.fav).map(idc).filter(Boolean)});
  if(d.cfg&&typeof d.cfg==='object'&&!Array.isArray(d.cfg)&&rd('cfg')==null)wr('cfg',d.cfg);
  if(d.mute!=null&&localStorage.getItem(k('mute'))==null)wr('mute',String(d.mute));
  return s;}};
})();
