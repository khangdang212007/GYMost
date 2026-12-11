// VIEW: hình minh họa tư thế (người que nhìn ngang). Mỗi bài có 2 tư thế: bắt đầu → kết thúc.
// Muốn dùng ảnh thật: điền e.img='media/<id>.jpg' trong ExerciseModel, ảnh sẽ thay bản vẽ.
const FigureView=(()=>{
const R=Math.PI/180,FL=74,r=n=>Math.round(n*10)/10,nz=(a,b)=>a==null?b:a;
const at=(p,a,l)=>[p[0]+l*Math.sin(a*R),p[1]+l*Math.cos(a*R)];
// [thân nghiêng, tay trên, tay dưới, đùi, cẳng chân, đùi2, cẳng2, tay trên2, tay dưới2, hx, hy]; góc: 0=xuống, 90=ra trước, 180=lên
const P={
pushup:[[65,0,0,-65,-65],[72,-60,20,-72,-72]],
'bench-db':[[-90,180,180,100,0],[-90,20,180,100,0],'b'],
'chest-press':[[-5,90,90,90,0],[-5,-30,90,90,0],'s'],
'lat-pulldown':[[-8,170,170,90,0],[-8,-25,150,90,0],'s'],
'db-row':[[70,0,0,20,-10],[70,-130,-10,20,-10],'b'],
'seated-row':[[0,90,90,90,90],[-8,-70,40,90,90]],
'db-shoulder':[[0,10,180,90,0],[0,180,180,90,0],'s'],
lateral:[[0,6,6,4,2],[0,85,75,4,2],'f'],
'machine-shoulder':[[0,10,180,90,0],[0,180,180,90,0],'s'],
'db-curl':[[0,0,0,0,0],[0,0,150,0,0]],
pushdown:[[4,0,120,0,0],[4,0,0,0,0]],
'cable-curl':[[0,0,0,0,0],[0,0,150,0,0]],
goblet:[[0,15,140,0,0],[25,15,120,75,-20]],
'leg-press':[[-55,30,40,130,130,null,null,null,null,30,60],[-55,30,40,150,111,null,null,null,null,30,60],'s'],
lunge:[[0,0,0,10,0,-10,0],[5,0,0,80,-10,-30,-100]],
plank:[[78,0,90,-78,-78],[80,0,90,-80,-80]],
crunch:[[-90,100,100,130,40],[-55,100,100,130,40]],
deadbug:[[-90,180,180,180,90,180,90,180,180,48,68],[-90,180,180,100,95,180,90,-110,-110,48,68]]};
const AL={'bb-squat':'goblet',deadlift:'db-row','bb-bench':'bench-db',pullup:'lat-pulldown',dip:'pushup',rdl:'db-row',ohp:'db-shoulder','bb-row':'db-row','incline-db':'bench-db','cable-fly':'chest-press','face-pull':'seated-row',hammer:'db-curl',skull:'pushdown','hip-thrust':'crunch','leg-ext':'leg-press','leg-curl':'leg-press',calf:'leg-press',bulgarian:'lunge','leg-raise':'deadbug','cable-crunch':'crunch','bb-curl':'cable-curl','rear-delt':'lateral','pec-deck':'chest-press',shrug:'lateral'};
const geo=(p,fr)=>{let[t,a1,a2,l1,l2,m1,m2,b1,b2,hx,hy]=p;
 if(fr){m1=-l1;m2=-l2;b1=-a1;b2=-a2;}else{m1=nz(m1,l1);m2=nz(m2,l2);b1=nz(b1,a1);b2=nz(b2,a2);}
 const lo=Math.max(...[[l1,l2],[m1,m2]].map(([x,y])=>15*Math.cos(x*R)+15*Math.cos(y*R)));
 hy=nz(hy,FL-lo);hx=nz(hx,-(15*Math.sin(l1*R)+15*Math.sin(l2*R)));
 const H=[hx,hy],S=at(H,180-t,22),hd=at(S,180-t,8.5),o=fr?4:0;
 const arm=(s,x,y)=>{const e=at(s,x,11);return[s,e,at(e,y,11)];},leg=(h,x,y)=>{const k=at(h,x,15);return[h,k,at(k,y,15)];};
 return{H,S,hd,fr,A:[arm([S[0]+o,S[1]],a1,a2),arm([S[0]-o,S[1]],b1,b2)],L:[leg([hx+o*.7,hy],l1,l2),leg([hx-o*.7,hy],m1,m2)]};};
const pl=(c,a,w)=>`<polyline class="${c}" points="${a.map(q=>r(q[0])+','+r(q[1])).join(' ')}" stroke-width="${w}"/>`;
const wt=a=>{const[,e,w]=a,k=5/11,px=(w[1]-e[1])*k,py=-(w[0]-e[0])*k;return`<path class="wt" d="M${r(w[0]-px)} ${r(w[1]-py)}L${r(w[0]+px)} ${r(w[1]+py)}"/>`;};
const draw=(g,dx,cls,db,pr)=>{const{H,S,hd,A:[n,f],L:[ln,lf]}=g,y=r(H[1]+3.5),x=r(H[0]);
 const bar=pr==='b'?`M${x-30} ${y}h42M${x-24} ${y}V74M${x+6} ${y}V74`:pr==='s'?`M${x-9} ${y}h22M${x+2} ${y}V74`:'';
 return`<g class="${cls}${g.fr?' fr':''}" transform="translate(${r(dx)} 0)">${bar?`<path class="pr" d="${bar}"/>`:''}<g class="far">${pl('l',lf,4.6)}${pl('a',f,4.6)}${db?wt(f):''}</g><path class="tr" d="M${x} ${r(H[1])}L${r(S[0])} ${r(S[1])}"/>${pl('l',ln,5)}${pl('a',n,4.6)}<circle class="hd" cx="${r(hd[0])}" cy="${r(hd[1])}" r="5.3"/>${db?wt(n):''}</g>`;};
return{
 // pair=true: hai tư thế cạnh nhau; mặc định: chồng nhau (tư thế bắt đầu mờ phía sau) cho ảnh thu nhỏ
 tile(e,pair){if(e.img)return`<img class="fig" src="${e.img}" alt="" loading="lazy">`;
  const d=P[e.id]||P[AL[e.id]];if(!d)return'<svg class="fig" viewBox="0 0 100 80" aria-hidden="true"><path d="M30 28v24M70 28v24M22 34v12M78 34v12M30 40h40" stroke="var(--c,var(--acc-t))" stroke-width="5" opacity=".7"/></svg>';const fr=d[2]==='f',pr=fr?'':d[2]||'',db=e.gear==='Tạ đơn',A=geo(d[0],fr),B=geo(d[1],fr);
  const xs=[A,B].flatMap(g=>[g.H,g.S,...g.A.flat(),...g.L.flat()]).map(q=>q[0]),dx=50-(Math.min(...xs)+Math.max(...xs))/2;
  const w=e.group==='chan'?'l':e.group==='bung'?'t':'a',lb=`Minh họa ${e.name}: tư thế bắt đầu và kết thúc`;
  return pair?`<svg class="fig" data-w="${w}" viewBox="0 0 200 80" role="img" aria-label="${lb}"><path class="fl" d="M6 74.5H94M106 74.5H194"/>${draw(A,dx,'gh',db,d[2]===undefined?'':pr)}${draw(B,dx+100,'on',db,pr)}</svg>`
   :`<svg class="fig" data-w="${w}" viewBox="0 0 100 80" role="img" aria-label="${lb}"><path class="fl" d="M6 74.5H94"/>${draw(A,dx,'gh',db,pr)}${draw(B,dx,'on',db,pr)}</svg>`;}};
})();
