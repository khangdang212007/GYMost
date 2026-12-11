// CONTROLLER: đồng hồ nghỉ giữa hiệp (nổi phía trên thanh điều hướng, giữ nguyên khi đổi trang)
const RestController={el:null,end:0,total:0,iv:0,hideT:0,ctx:null,finished:false,C:119.38,title:document.title,
 muteKey:'gymos.anon.mute',muted:false,
 useMute(k){this.muteKey=k;try{this.muted=localStorage.getItem(k)==='1';}catch(e){this.muted=false;}if(this.el)this.paintMute();},
 mount(){if(this.el)return;
  document.body.insertAdjacentHTML('beforeend',`<div id="rest" class="rest" role="status"><svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" cx="22" cy="22" r="19"/><circle class="fg" cx="22" cy="22" r="19"/></svg><div class="tx"><small class="lb" aria-live="polite">Đang nghỉ</small><b class="t" aria-hidden="true">0:00</b></div><button type="button" class="snd" data-rest="mute" aria-label="Tắt tiếng"></button><button type="button" data-rest="add">+15s</button><button type="button" class="skip" data-rest="skip">Bỏ qua</button></div>`);
  this.el=document.getElementById('rest');this.t=this.el.querySelector('.t');this.lb=this.el.querySelector('.lb');this.fg=this.el.querySelector('.fg');this.paintMute();},
 paintMute(){const b=this.el.querySelector('.snd');b.setAttribute('aria-label',this.muted?'Bật tiếng':'Tắt tiếng');b.innerHTML=this.muted?'<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';},
 start(sec){this.mount();clearTimeout(this.hideT);clearInterval(this.iv);this.total=sec*1000;this.end=Date.now()+this.total;this.finished=false;
  try{this.ctx=this.ctx||new(window.AudioContext||window.webkitAudioContext)();this.ctx.resume&&this.ctx.resume();}catch(e){}
  this.el.classList.remove('done');this.lb.textContent='Đang nghỉ';this.el.classList.add('show');this.tick();this.iv=setInterval(()=>this.tick(),250);},
 tick(){const left=Math.max(0,this.end-Date.now()),s=Math.ceil(left/1000);
  this.t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');this.fg.style.strokeDashoffset=this.C*(1-left/this.total);
  if(!this.finished&&left>0)document.title='⏱ '+this.t.textContent+' · GymOS';
  if(left===0&&!this.finished)this.finish();},
 finish(){this.finished=true;clearInterval(this.iv);this.el.classList.add('done');this.lb.textContent='Hết giờ nghỉ!';document.title=this.title;
  try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}this.beep();this.hideT=setTimeout(()=>this.stop(),10000);},
 beep(){const c=this.ctx;if(this.muted||!c)return;[0,.25].forEach(d=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+d;o.frequency.value=880;o.connect(g);g.connect(c.destination);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.start(t);o.stop(t+.22);});},
 stop(){if(!this.el)return;clearInterval(this.iv);clearTimeout(this.hideT);this.el.classList.remove('show','done');document.title=this.title;},
 click(ev){const b=ev.target.closest('[data-rest]');if(!b)return false;const k=b.dataset.rest;
  if(k==='skip')this.stop();
  else if(k==='add'){if(this.finished)this.start(15);else{this.end+=15000;this.total+=15000;this.tick();}}
  else if(k==='mute'){this.muted=!this.muted;try{localStorage.setItem(this.muteKey,this.muted?'1':'0');}catch(e){}this.paintMute();}
  return true;}};
