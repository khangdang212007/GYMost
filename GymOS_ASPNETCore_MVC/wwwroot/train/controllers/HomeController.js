// CONTROLLER: trang chủ = bản đồ cơ thể + lối vào giáo án
const HomeController={
 stat(){const st=LogModel.streak(),n=LogModel.week().reduce((a,d)=>a+d.n,0);return LogModel.count()?View.card('#/log',st?`Chuỗi ${st} ngày liên tiếp`:'Nhật ký tập luyện',`${n} hiệp trong 7 ngày qua · xem chi tiết`,'log'):View.card('#/log','Nhật ký tập luyện','Ghi hiệp đầu tiên để bản đồ cơ thể đổi màu','log');},
 show(){View.render(`<h1>Hôm nay tập nhóm cơ nào?</h1><p class="sub">Chạm vào một nhóm cơ để xem bài tập phù hợp.</p>${BodyMapController.render()}
${HomeController.stat()}
<a class="cta" href="#/plans"><span class="tx"><small>Chưa biết bắt đầu từ đâu?</small><b>Xem giáo án tuần đầu</b></span><span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>`);BodyMapController.paint();}};
