// MODEL: nhật ký tập luyện. Lưu trên thiết bị (localStorage), mỗi dòng = 1 hiệp đã xong.
// Hiệp: {id,t,ex,g,w(kg),r, ty?('w' khởi động|'d' drop set|'f' tới ngưỡng; không có = hiệp chính), rpe?(1-10), pr?('w'|'rm'|'r')}
// Hiệp khởi động (w) KHÔNG tính vào số hiệp / bản đồ nhiệt / chuỗi ngày; drop set (d) tính volume nhưng không tính vào số hiệp mục tiêu.
const LogModel=(()=>{
let K='gymos.anon.log',mem=null;
const load=()=>{if(mem)return mem;try{const v=JSON.parse(localStorage.getItem(K));mem=Array.isArray(v)?v:[];}catch(e){mem=[];}return mem;};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(mem));}catch(e){}};
const pad=n=>String(n).padStart(2,'0');
const key=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());};
const dayAgo=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-n);return d;};
// Mức "nhiệt" của một nhóm cơ theo số hiệp trong 7 ngày qua: 0 / 1–3 / 4–8 / 9+
const level=n=>n>=9?3:n>=4?2:n>=1?1:0;
const main=()=>load().filter(x=>x.ty!=='w');
const TY=['w','d','f'];
// 1RM ước tính theo công thức Epley
const e1=(w,r)=>w>0?w*(1+r/30):0;
// Kỷ lục so với các hiệp TRƯỚC thời điểm `before`: 'w' tạ cao nhất · 'rm' 1RM ước tính · 'r' số lần (bodyweight). Bài chưa có lịch sử thì không tính.
const prs=(ex,w,r,before,self)=>{const p=load().filter(x=>x.ex===ex&&x.ty!=='w'&&x.id!==self&&x.t<before);if(!p.length)return'';
 if(w>0)return w>Math.max(...p.map(x=>x.w))?'w':e1(w,r)>Math.max(...p.map(x=>e1(x.w,x.r)))+.01?'rm':'';
 const z=p.filter(x=>!x.w);return z.length&&r>Math.max(...z.map(x=>x.r))?'r':'';};
return{key,level,
 use(k){K=k;mem=null;}, // đổi sang dữ liệu của tài khoản khác
 count:()=>load().length,
 add({ex,g,w,r,ty,rpe}){const t=Date.now(),e={id:t.toString(36)+Math.random().toString(36).slice(2,6),t,ex,g,w,r},pr=ty==='w'?'':prs(ex,w,r,t);
  if(TY.includes(ty))e.ty=ty;if(rpe>=1&&rpe<=10)e.rpe=rpe;if(pr)e.pr=pr;load().push(e);save();return e;},
 update(id,p){const x=load().find(y=>y.id===id);if(!x)return null;x.w=p.w;x.r=p.r;
  TY.includes(p.ty)?x.ty=p.ty:delete x.ty;p.rpe>=1&&p.rpe<=10?x.rpe=p.rpe:delete x.rpe;
  const pr=x.ty==='w'?'':prs(x.ex,x.w,x.r,x.t,x.id);pr?x.pr=pr:delete x.pr;save();return x;},
 remove(id){mem=load().filter(x=>x.id!==id);save();},
 clear(){mem=[];save();},
 today(ex){const k=key(Date.now());return load().filter(x=>x.ex===ex&&key(x.t)===k);},
 // số hiệp tính vào mục tiêu hôm nay (bỏ khởi động và drop set)
 done(ex){return LogModel.today(ex).filter(x=>x.ty!=='w'&&x.ty!=='d').length;},
 last(ex){const a=load().filter(x=>x.ex===ex);return a[a.length-1]||null;},
 lastBefore(ex){const k=key(Date.now());const a=load().filter(x=>x.ex===ex&&key(x.t)!==k);return a[a.length-1]||null;},
 weekCounts(){const from=dayAgo(6).getTime(),c={};main().forEach(x=>{if(x.t>=from)c[x.g]=(c[x.g]||0)+1;});return c;},
 week(){const m={};main().forEach(x=>{const k=key(x.t);m[k]=(m[k]||0)+1;});
  return Array.from({length:7},(_,i)=>{const d=dayAgo(6-i);return{key:key(d),dow:d.getDay(),n:m[key(d)]||0,today:i===6};});},
 // chuỗi ngày liên tiếp; chưa tập hôm nay thì vẫn tính tới hôm qua
 streak(){const s=new Set(main().map(x=>key(x.t)));let i=s.has(key(Date.now()))?0:1,n=0;while(s.has(key(dayAgo(i)))){n++;i++;}return n;},
 history(limit=10){const by={};load().forEach(x=>{(by[key(x.t)]=by[key(x.t)]||[]).push(x);});
  return Object.keys(by).sort().reverse().slice(0,limit).map(k=>{const es=by[k].sort((a,b)=>a.t-b.t),ex=[];
   es.forEach(x=>{let g=ex.find(y=>y.ex===x.ex);if(!g)ex.push(g={ex:x.ex,sets:[]});g.sets.push(x);});return{key:k,t:es[0].t,n:es.filter(x=>x.ty!=='w').length,ex};});}};
})();
