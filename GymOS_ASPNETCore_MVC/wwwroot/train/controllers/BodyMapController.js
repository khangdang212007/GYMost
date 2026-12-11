// CONTROLLER: bản đồ cơ thể (chọn mặt, chọn nhóm cơ)
const BodyMapController={side:'front',tok:0,
 render(){return BodyMapView.show(this.side);},
 reduced(){return matchMedia('(prefers-reduced-motion:reduce)').matches;},
 // chạm: hiện phản hồi "đã chọn" một nhịp ngắn rồi mới chuyển trang cho cảm giác mượt
 pick(g,el){if(this.busy)return;this.busy=true;if(el)el.classList.add('sel');
  setTimeout(()=>{this.busy=false;WorkoutController.reset();location.hash='#/lib/'+g;},this.reduced()?0:150);},
 // tô "nhiệt" từng nhóm cơ theo số hiệp 7 ngày qua
 paint(){const c=LogModel.weekCounts();document.querySelectorAll('.map .m').forEach(g=>{const n=c[g.dataset.g]||0;g.dataset.l=g.dataset.l||g.getAttribute('aria-label');g.dataset.n=n;g.dataset.h=LogModel.level(n);g.setAttribute('aria-label',`${g.dataset.l}, ${n} hiệp trong 7 ngày qua`);});},
 hint(g){const c=document.getElementById('cap');if(!c)return;
  c.innerHTML=g?`<b>${g.dataset.l||g.getAttribute('aria-label')}</b><span>${+g.dataset.n?g.dataset.n+' hiệp tuần này':'chưa tập tuần này'}</span>`:'Chạm vào một nhóm cơ';c.classList.toggle('on',!!g);},
 // đổi mặt (chỉ cần trên điện thoại, nơi chỉ hiện một hình): thanh trượt chạy, hình mới mờ vào
 flip(s){if(s===this.side)return;this.side=s;
  const seg=document.querySelector('.seg'),f=document.querySelector('.figs');
  if(!seg||!f)return HomeController.show();
  seg.dataset.on=s;seg.querySelectorAll('button').forEach(b=>{const on=b.dataset.side===s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  f.dataset.on=s;const n=f.querySelector('.map.'+s);
  if(n.animate&&!this.reduced())n.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
  this.hint(null);}};
