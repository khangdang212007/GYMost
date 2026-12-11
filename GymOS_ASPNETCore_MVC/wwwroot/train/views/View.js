// VIEW: khung hiển thị chung
const View=(()=>{
const IC={plan:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
 log:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 gym:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'};
return{render(html){document.getElementById('app').innerHTML=html;},
 // k = mã nhóm cơ (vai, nguc...) hoặc 'plan' → quyết định màu/biểu tượng bên trái thẻ
 card(href,title,sub,k){return `<a class="card" href="${href}"><span class="ic" data-k="${k||''}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]||IC.gym}</svg></span><span class="tx"><b>${title}</b><small>${sub}</small></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>`;},
 back(){return `<button type="button" class="back" data-back><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Quay lại</button>`;}};
})();
