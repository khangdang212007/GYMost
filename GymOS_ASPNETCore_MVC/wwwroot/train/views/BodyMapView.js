// VIEW: bản đồ cơ thể giải phẫu SVG (xám nhạt + nét đen, rê chuột thì cơ sáng hồng). Có cả mặt trước và mặt sau.
const BodyMapView=(()=>{
// Mỗi hình vẽ NỬA TRÁI (x<100), hàm mir() tự lật đối xứng sang nửa phải.
const mir=p=>`<path d="${p}"/><path d="${p}" transform="translate(200 0) scale(-1 1)"/>`;
const ln=p=>`<path class="d" d="${p}"/><path class="d" d="${p}" transform="translate(200 0) scale(-1 1)"/>`;
const S=(g,l,s)=>`<g class="m" data-g="${g}" role="link" tabindex="0" aria-label="${l}"><title>${l}</title>${s}</g>`;

const BODY='M100,44 L93,44 C93,52 92,56 89,60 C80,62 66,64 57,70 C54,73 54,78 55,84 C57,96 60,106 62,114 C65,126 73,136 76,150 C76,162 70,172 69,186 C68,205 68,230 70,250 C71,262 72,272 72,282 C71,295 68,305 69,318 C70,332 75,345 77,358 C77,366 74,372 70,376 C67,380 74,382 84,382 L92,382 C93,374 92,366 91,358 C90,345 91,330 92,318 C93,300 92,290 94,278 C96,262 97,240 97,215 C97,205 98,198 100,194 Z';
const ARM='M56,68 C48,68 42,74 41,84 C40,100 38,112 37,124 C35,138 32,152 31,166 C30,174 28,182 28,191 C28,201 32,206 37,206 C42,206 45,199 45,191 C45,182 47,170 49,160 C51,148 54,136 55,124 C56,112 58,100 60,90 C61,80 61,72 56,68 Z';
const DELT='M58,66 C47,65 39,72 39,86 C39,95 41,101 44,106 C51,104 58,99 60,92 C62,82 62,72 58,66 Z';
const LEG='M100,196 C98,200 97,205 97,215 C97,240 96,262 94,278 C92,290 93,300 92,318 C91,330 90,345 91,358 C92,366 93,374 92,382 L84,382 C74,382 67,380 70,376 C74,372 77,366 77,358 C75,345 70,332 69,318 C68,305 71,295 72,282 C72,272 71,262 70,250 C68,230 68,205 69,186 C70,180 75,175 82,174 C90,174 96,178 100,184 Z';

const head=back=>`<ellipse class="h" cx="85" cy="31" rx="2.6" ry="5.5"/><ellipse class="h" cx="115" cy="31" rx="2.6" ry="5.5"/><ellipse class="h" cx="100" cy="28" rx="14.5" ry="18"/>`+(back?'<path class="hair" d="M85.6,27 C84,12 94,9 100,9 C106,9 116,12 114.4,27 C110,21 104,19 100,19 C96,19 90,21 85.6,27 Z"/>':'<path class="face" d="M93,28 h4 M103,28 h4 M96,40 C99,42 101,42 104,40"/>');

const front=[
 S('nguc','Ngực',mir('M100,73 C90,72 76,70 66,74 C61,80 61,90 66,98 C72,108 86,112 100,108 Z')+ln('M64,98 C72,104 84,106 98,104 M96,80 C86,79 76,80 67,83 M96,91 C88,91 78,92 68,93')),
 S('bung','Bụng',mir('M100,112 L100,172 C91,172 85,172 83,164 C81,148 81,130 85,118 C89,114 94,113 100,112 Z')+mir('M76,120 C79,116 82,118 82,124 C81,140 81,154 83,164 C78,162 74,158 73,150 C72,140 73,128 76,120 Z')+ln('M86,128 L100,128 M85,141 L100,141 M85,154 L100,154')),
 S('tay','Tay',mir(ARM)+ln('M37,124 C42,126 50,126 55,124 M48,92 C47,104 48,116 50,124 M40,140 C39,155 36,170 34,184 M48,140 C47,156 44,172 42,186 M31,198 L32,191 M35,203 L35,193 M39,204 L39,193')),
 S('vai','Vai',mir(DELT)+mir('M92,50 C91,56 90,59 89,61 C80,63 66,65 58,67 C64,69 76,70 88,68 C90,62 92,56 92,50 Z')+ln('M50,70 C48,80 48,92 50,102')),
 S('chan','Chân',mir(LEG)+ln('M82,200 C80,225 80,245 82,262 M71,282 C78,286 88,286 94,282 M85,196 C84,225 85,255 86,280 M75,214 C75,240 76,262 77,278 M82,300 C80,330 80,350 82,370')+mir('M93,282 C89,274 87,262 90,248 C94,258 95,272 93,282 Z'))
];
const back=[
 S('lung','Lưng',mir('M100,50 C96,56 92,59 89,61 C79,63 66,66 61,72 C62,80 68,90 80,98 C88,104 94,112 100,126 Z')+mir('M62,86 C68,92 74,95 80,98 C88,104 94,112 100,126 L100,179 C96,179 92,179 86,176 C80,170 76,160 77,148 C70,126 64,104 62,86 Z')+ln('M100,52 L100,178 M64,100 C72,112 86,120 99,128 M66,76 C74,80 82,84 92,86 M90,150 C92,160 92,170 90,176')),
 S('tay','Tay',mir(ARM)+ln('M40,112 C44,120 50,122 54,118 M50,86 C47,98 47,110 50,120 M40,140 C39,155 36,170 34,184 M48,140 C47,156 44,172 42,186')),
 S('vai','Vai',mir(DELT)+ln('M52,70 C50,82 50,94 52,102')),
 S('chan','Mông và chân',mir(LEG)+mir('M100,178 C88,176 76,178 70,186 C68,196 72,208 84,212 C92,214 98,210 100,206 Z')+ln('M100,180 L100,206 M72,226 C80,232 90,232 96,226 M71,300 C78,296 88,296 93,300 M84,214 C83,240 84,262 85,282 M76,226 C76,248 77,264 78,280')+mir('M90,302 C85,312 85,328 88,344 C92,334 93,316 91,302 Z')+mir('M78,304 C73,316 73,330 77,344 C82,334 83,318 82,304 Z'))
];
const svg=side=>`<svg class="map ${side}" viewBox="0 0 200 392" role="group" aria-label="Bản đồ cơ thể, mặt ${side==='front'?'trước':'sau'}"><path class="b" d="${BODY}"/><path class="b" transform="translate(200 0) scale(-1 1)" d="${BODY}"/>${head(side==='back')}${(side==='front'?front:back).join('')}</svg>`;
return{svg,show(side){const on=s=>s===side;return `<div class="seg" data-on="${side}" role="group" aria-label="Chọn mặt cơ thể"><span class="thumb"></span><button type="button" data-side="front" aria-pressed="${on('front')}" class="${on('front')?'on':''}">Mặt trước</button><button type="button" data-side="back" aria-pressed="${on('back')}" class="${on('back')?'on':''}">Mặt sau</button></div>
<div class="stage"><div class="figs" data-on="${side}">${svg('front')}${svg('back')}</div><div class="legend" aria-hidden="true"><span>Ít</span><i data-h="0"></i><i data-h="1"></i><i data-h="2"></i><i data-h="3"></i><span>Nhiều (số hiệp 7 ngày qua)</span></div><p class="cap" id="cap" aria-live="polite">Chạm vào một nhóm cơ</p></div>`;}};
})();
