/* GymOS web – hai chế độ trong một ứng dụng, điều hướng bằng hash:
     #/manage/<tab>   Quản lý: members · packages · checkin · classes   (API gymos)
     #/body #/plans #/lib #/log #/plan/<id> #/ex/<id>   Tập luyện (chuyển từ GymStart, lưu trên thiết bị) */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = n => Number(n).toLocaleString('vi-VN') + 'đ';
const fmt = d => new Date(d).toLocaleString('vi-VN');
const fmtD = d => new Date(d).toLocaleDateString('vi-VN');
const ERR = { invalid_credentials: 'Sai thông tin đăng nhập', slug_taken: 'Mã phòng gym đã tồn tại', class_full: 'Lớp đã đầy', already_booked: 'Hội viên đã đặt chỗ rồi', unknown_member: 'Mã QR không tồn tại', membership_expired: 'Gói tập đã hết hạn', not_found: 'Không tìm thấy', forbidden: 'Bạn không có quyền', retry: 'Thử lại',
  phone_taken: 'Số điện thoại này đã có hội viên', invalid_activation: 'Số điện thoại hoặc mã hội viên chưa khớp', already_activated: 'Tài khoản đã kích hoạt, hãy đăng nhập bằng mật khẩu' };

/* ---------- Biểu tượng + danh mục điều hướng ---------- */
const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  members: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.5a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5V20"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M21.5 20v-1.5a5 5 0 0 0-3.5-4.8"/>',
  packages: '<path d="M3 9a2 2 0 0 0 0 6v2.5A1.5 1.5 0 0 0 4.5 19h15a1.5 1.5 0 0 0 1.5-1.5V15a2 2 0 0 1 0-6V6.5A1.5 1.5 0 0 0 19.5 5h-15A1.5 1.5 0 0 0 3 6.5z"/><path d="M14 5v14" stroke-dasharray="2 3"/>',
  checkin: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  classes: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  body: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  plans: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  lib: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  log: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.6-1.4 1.6-2 2.5-2s1.9.6 2.5 2M14.5 10h3.5M14.5 13.5H18"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
};
const MANAGE = { members: ['Hội viên', '#/manage/members'], packages: ['Gói tập', '#/manage/packages'], checkin: ['Check-in', '#/manage/checkin'], classes: ['Lớp học', '#/manage/classes'] };
const TRAIN = { body: ['Cơ thể', '#/body'], plans: ['Giáo án', '#/plans'], lib: ['Bài tập', '#/lib'], log: ['Nhật ký', '#/log'] };
const NAVS = { manage: MANAGE, train: TRAIN };

/* ---------- Trạng thái + API ---------- */
let token = localStorage.getItem('gymos_token'), authMode = 'login', tt, seq = 0;

async function api(path, body) {
  const r = await fetch('/api/v1' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && token) logout();
  return { ok: r.ok, d };
}
const err = r => ERR[r.d.error] || (typeof r.d.error === 'string' ? r.d.error : 'Dữ liệu không hợp lệ');
function toast(m, bad) { const t = $('#toast'); t.textContent = m; t.className = 'show' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => t.className = '', 3000); }

// Chỉ để đặt tên vùng lưu trữ trên thiết bị theo tài khoản – không dùng cho phân quyền (server luôn kiểm tra lại JWT).
const claims = t => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; } };
const uidOf = t => claims(t).uid || null;
const isMember = () => !!token && claims(token).role === 'MEMBER';
// Hai cổng: "/" cho hội viên (trang thường), "/admin" cho chủ phòng và nhân viên
const entry = () => location.pathname.replace(/\/+$/, '') === '/admin' ? 'admin' : 'member';
function login(t, gym) {
  token = t; authMode = 'login'; localStorage.setItem('gymos_token', t);
  if (gym) localStorage.setItem('gymos_gym', gym); // lần sau điền sẵn mã phòng gym
  TrainStore.bind(uidOf(t));
  history.replaceState(null, '', location.pathname + (isMember() ? '#/body' : '#/manage/members'));
  render(); scrollTo(0, 0);
}
function logout() {
  const home = isMember() ? '/' : '/admin'; // về đúng cổng đã vào
  token = null; localStorage.removeItem('gymos_token');
  RestController.stop(); TrainStore.bind(null);
  history.replaceState(null, '', home); render();
}

/* ---------- Header: công tắc chế độ + điều hướng ---------- */
const MARK = `<span class="mk">${ic(ICON.lib)}</span>`;
function mountTop() {
  const t = $('#top'); t.hidden = false;
  if (t.dataset.ready) return;
  t.innerHTML = `<a href="#/manage/members" class="logo" aria-label="GymOS – trang chủ">${MARK}<span>Gym<b>OS</b></span></a>
    <div class="modes" role="group" aria-label="Chế độ"><a href="#/manage/members" data-mode="manage">Quản lý</a><a href="#/body" data-mode="train">Tập luyện</a></div>
    <nav id="nav" aria-label="Điều hướng chính"></nav>
    <a href="#/me" class="acct" aria-label="Thẻ hội viên" hidden>${ic(ICON.card)}<span>Thẻ hội viên</span></a>
    <button type="button" class="out" data-a="out" aria-label="Đăng xuất">${ic(ICON.out)}<span>Đăng xuất</span></button>`;
  t.dataset.ready = 1;
}
function paintTop(w) {
  mountTop();
  const mem = isMember(), top = $('#top');
  top.querySelector('.modes').hidden = mem; top.querySelector('.acct').hidden = !mem;
  top.querySelector('.logo').setAttribute('href', mem ? '#/body' : '#/manage/members');
  const ac = top.querySelector('.acct'); w.h === 'me' ? ac.setAttribute('aria-current', 'page') : ac.removeAttribute('aria-current');
  document.querySelectorAll('.modes a').forEach(a => a.dataset.mode === w.mode ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const nav = $('#nav');
  if (nav.dataset.mode !== w.mode) { // đổi chế độ mới dựng lại 4 mục, để giữ tiêu điểm bàn phím khi chỉ đổi tab
    nav.dataset.mode = w.mode;
    nav.innerHTML = Object.entries(NAVS[w.mode]).map(([k, [l, h]]) => `<a href="${h}" data-nav="${k}">${ic(ICON[k])}<span>${l}</span></a>`).join('');
  }
  nav.querySelectorAll('a').forEach(a => a.dataset.nav === w.key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}

/* ---------- Router ---------- */
const TRAIN_ROUTES = { body: () => HomeController.show(), lib: a => WorkoutController.library(a), plans: () => WorkoutController.plans(), log: () => LogController.show(), plan: a => WorkoutController.plan(a), ex: a => WorkoutController.exercise(a), 'plan-edit': a => PlanEditController.show(a), 'ex-new': () => ExerciseFormController.show(), 'ex-edit': a => ExerciseFormController.show(a), me: () => vMe() };
const TRAIN_NAV = { body: 'body', lib: 'lib', ex: 'lib', plans: 'plans', plan: 'plans', 'plan-edit': 'plans', 'ex-new': 'lib', 'ex-edit': 'lib', log: 'log' };
const MANAGE_VIEWS = { members: () => vMembers(), packages: () => vPackages(), checkin: () => vCheckin(), classes: () => vClasses() };

function where() {
  const [h, a] = location.hash.replace(/^#\/?/, '').split('/');
  if (h === 'me') return isMember() ? { mode: 'train', key: null, h } : { mode: 'manage', key: 'members', fix: '#/manage/members' };
  if (h === 'manage' && MANAGE_VIEWS[a]) return { mode: 'manage', key: a };
  if (TRAIN_ROUTES[h]) return { mode: 'train', key: TRAIN_NAV[h], h, a };
  return { mode: 'manage', key: 'members', fix: '#/manage/members' };
}
// render(): vẽ lại màn hiện tại (giữ vị trí cuộn). route(): đổi trang bằng hash -> vẽ rồi cuộn lên đầu.
function render() {
  const app = $('#app'); seq++;
  if (!token) { $('#top').hidden = true; app.dataset.mode = 'auth'; return vAuth(); }
  const w = where();
  if (isMember() && w.mode === 'manage') { history.replaceState(null, '', '#/body'); return render(); } // hội viên không vào màn Quản lý
  if (w.fix) history.replaceState(null, '', w.fix);
  app.dataset.mode = w.mode; paintTop(w);
  if (w.mode === 'manage') MANAGE_VIEWS[w.key](); else TRAIN_ROUTES[w.h](w.a);
}
function route() {
  render(); scrollTo({ top: 0, behavior: 'instant' });
  const on = document.querySelector('.chips .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
}

/* ---------- Đăng nhập: hai cổng ---------- */
const GATE = {
  member: ['Giáo án và nhật ký tập của bạn', 'Đăng nhập để xem giáo án, ghi từng hiệp và giữ chuỗi ngày tập.'],
  admin: ['Điều hành phòng gym', 'Hội viên, gói tập, check-in và lớp học ở một nơi.'],
};
// Thanh đòn: bánh tạ lớn vào trước, nhỏ vào sau (chỉ chạy một lần khi mở trang)
const plate = (side, i, x, y, w, h) => `<rect class="gate__pl ${side}" style="--i:${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
const BARBELL = `<svg class="gate__bar" viewBox="52 0 256 120" aria-hidden="true"><rect class="gate__rod" x="60" y="56" width="240" height="8" rx="4"/>
  ${plate('l', 0, 136, 8, 16, 104)}${plate('l', 1, 120, 18, 14, 84)}${plate('l', 2, 106, 29, 12, 62)}
  ${plate('r', 0, 208, 8, 16, 104)}${plate('r', 1, 226, 18, 14, 84)}${plate('r', 2, 242, 29, 12, 62)}</svg>`;
const fld = (name, label, attrs = '', hint = '') => `<div class="gfld"><label for="g-${name}">${label}</label><input id="g-${name}" name="${name}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</div>`;
const fldPw = (label, auto, hint = '') => `<div class="gfld"><label for="g-password">${label}</label><span class="pw"><input id="g-password" name="password" type="password" autocomplete="${auto}" minlength="8" required><button type="button" data-a="peek" aria-pressed="false" aria-label="Hiện mật khẩu">Hiện</button></span>${hint ? `<small>${hint}</small>` : ''}</div>`;

function vAuth() {
  const door = entry();
  if (!$('.gate')) { // chỉ dựng khung một lần; đổi đăng nhập/đăng ký/kích hoạt chỉ thay phần biểu mẫu
    $('#app').innerHTML = `<div class="gate gate--in" data-door="${door}">
      <section class="gate__brand">
        <a class="logo" href="${door === 'admin' ? '/admin' : '/'}" aria-label="GymOS">${MARK}<span>Gym<b>OS</b></span></a>
        <div class="gate__copy"><h1>${GATE[door][0]}</h1><p>${GATE[door][1]}</p></div>${BARBELL}
      </section>
      <section class="gate__form">
        <div class="door" role="group" aria-label="Chọn cách đăng nhập"><a href="/"${door === 'member' ? ' aria-current="page"' : ''}>Hội viên</a><a href="/admin"${door === 'admin' ? ' aria-current="page"' : ''}>Quản trị</a></div>
        <div id="gf" class="gate__body"></div>
      </section></div>`;
  }
  paintGate();
}
function paintGate() {
  const admin = entry() === 'admin', m = authMode;
  const gym = esc((new URLSearchParams(location.search).get('gym') || localStorage.getItem('gymos_gym') || '').toLowerCase());
  const slug = (hint, extra = '') => fld('slug', 'Mã phòng gym', `required pattern="[a-z0-9\\-]{3,30}" autocapitalize="none" autocomplete="organization" spellcheck="false" value="${extra ? '' : gym}"`, hint);
  const alt = (to, text) => `<a href="#" class="gate__alt" data-a="auth-mode" data-to="${to}">${text}</a>`;
  const err = '<p class="gate__err" id="gerr" role="alert"></p>';
  let title, lead = '', fields, btn, other;
  if (admin && m === 'register') {
    title = 'Tạo phòng gym'; lead = 'Bạn sẽ là chủ phòng gym và có toàn quyền quản lý.';
    fields = fld('gymName', 'Tên phòng gym', 'required minlength="2"') + fld('name', 'Tên của bạn', 'required minlength="2" autocomplete="name"')
      + slug('Chữ thường, số và dấu gạch ngang. Hội viên dùng mã này để đăng nhập.', 1)
      + fld('email', 'Email', 'type="email" required autocomplete="username"') + fldPw('Mật khẩu', 'new-password', 'Từ 8 ký tự.');
    btn = 'Tạo phòng gym'; other = alt('login', 'Đã có tài khoản? Đăng nhập');
  } else if (admin) {
    title = 'Đăng nhập quản trị';
    fields = slug('') + fld('email', 'Email', 'type="email" required autocomplete="username"') + fldPw('Mật khẩu', 'current-password');
    btn = 'Đăng nhập'; other = alt('register', 'Chưa có phòng gym? Tạo phòng gym');
  } else if (m === 'activate') {
    title = 'Kích hoạt tài khoản'; lead = 'Dùng số điện thoại và mã hội viên mà lễ tân đã đăng ký cho bạn.';
    fields = slug('') + fld('phone', 'Số điện thoại', 'type="tel" inputmode="tel" required minlength="8" autocomplete="tel"')
      + fld('qrCode', 'Mã hội viên', 'required autocomplete="off" autocapitalize="none" spellcheck="false" pattern="[0-9a-fA-F\\-]{36}"', 'Hỏi lễ tân nếu bạn chưa có mã.')
      + fldPw('Mật khẩu mới', 'new-password', 'Từ 8 ký tự.');
    btn = 'Kích hoạt và vào tập'; other = alt('login', 'Đã kích hoạt? Đăng nhập');
  } else {
    title = 'Đăng nhập';
    fields = slug('Hỏi lễ tân nếu bạn chưa biết mã.') + fld('phone', 'Số điện thoại', 'type="tel" inputmode="tel" required minlength="8" autocomplete="username"') + fldPw('Mật khẩu', 'current-password');
    btn = 'Đăng nhập'; other = alt('activate', 'Lần đầu dùng? Kích hoạt tài khoản');
  }
  $('#gf').innerHTML = `<h2>${title}</h2>${lead ? `<p class="gate__lead">${lead}</p>` : ''}<form data-f="auth">${fields}${err}<button class="gate__go">${btn}</button></form>${other}`;
}
const gateErr = m => { const e = $('#gerr'); if (e) e.textContent = m; };

/* ---------- Thẻ hội viên (trang thường) ---------- */
async function vMe() {
  const id = seq, r = await api('/me');
  if (id !== seq) return;
  if (!r.ok) return toast(err(r), 1);
  const m = r.d, ms = m.membership, left = ms && Math.max(0, Math.ceil((new Date(ms.endsAt) - Date.now()) / 864e5));
  $('#app').innerHTML = `<section class="mcard"><p class="mcard__gym">${esc(m.gym)}</p><h1>${esc(m.name)}</h1>
    <p class="mcard__plan">${ms ? `Gói ${esc(ms.plan)}: còn ${left} ngày, đến ${fmtD(ms.endsAt)}` : 'Bạn chưa có gói tập đang dùng. Hãy gặp lễ tân để đăng ký gói.'}</p>
    <div class="mcard__code"><div><span>Mã hội viên</span><code>${esc(m.qrCode)}</code></div><button type="button" data-a="copy" data-v="${esc(m.qrCode)}">Sao chép</button></div></section>`;
}

/* ---------- Quản lý ---------- */
const put = html => { $('#app').innerHTML = html; };
async function vMembers(q = '') {
  const id = seq;
  const [m, p] = await Promise.all([api('/members?limit=50&q=' + encodeURIComponent(q)), api('/plans')]);
  if (id !== seq) return; // người dùng đã sang trang khác
  if (!m.ok) return toast(err(m), 1);
  const opts = (p.d || []).map(x => `<option value="${esc(x.id)}">${esc(x.name)} – ${vnd(x.priceVnd)}</option>`).join('');
  put(`<div class="panel"><h2>Thêm hội viên</h2><form data-f="member" class="row"><input name="fullName" placeholder="Họ tên" aria-label="Họ tên" required minlength="2"><input name="phone" placeholder="Số điện thoại" aria-label="Số điện thoại" inputmode="tel" required minlength="8"><input name="password" type="password" placeholder="Mật khẩu đăng nhập (tuỳ chọn)" aria-label="Mật khẩu đăng nhập, không bắt buộc" minlength="8" autocomplete="new-password"><button>Thêm</button></form></div>
  <div class="panel"><form data-f="search" class="row"><input name="q" type="search" placeholder="Tìm theo tên hoặc SĐT" aria-label="Tìm hội viên" value="${esc(q)}"><button>Tìm</button></form>
  <table><tr><th>Họ tên</th><th>SĐT</th><th>Mã QR</th><th>Tài khoản</th><th>Bán gói</th></tr>${m.d.items.map(x => `<tr><td>${esc(x.fullName)}</td><td>${esc(x.phone)}</td><td><code>${esc(x.qrCode)}</code></td><td><small class="${x.hasLogin ? 'ok' : ''}">${x.hasLogin ? 'Đã kích hoạt' : 'Chưa kích hoạt'}</small><form data-f="pw" data-id="${esc(x.id)}" class="row"><input name="password" type="password" minlength="8" required placeholder="Mật khẩu mới" aria-label="Mật khẩu mới cho ${esc(x.fullName)}" autocomplete="new-password"><button aria-label="Đặt mật khẩu cho ${esc(x.fullName)}">Đặt</button></form></td><td>${opts ? `<form data-f="sell" data-id="${esc(x.id)}" class="row"><select name="planId" aria-label="Chọn gói cho ${esc(x.fullName)}">${opts}</select><button>Bán</button></form>` : '<i>Tạo gói tập trước</i>'}</td></tr>`).join('') || '<tr><td colspan="5">Chưa có hội viên</td></tr>'}</table></div>`);
}
async function vPackages() {
  const id = seq, p = await api('/plans');
  if (id !== seq) return;
  put(`<div class="panel"><h2>Thêm gói tập</h2><form data-f="plan" class="row"><input name="name" placeholder="Tên gói" aria-label="Tên gói" required><input name="priceVnd" type="number" min="1" placeholder="Giá (VND)" aria-label="Giá (VND)" required><input name="durationDays" type="number" min="1" placeholder="Số ngày" aria-label="Số ngày" required><button>Thêm</button></form></div>
  <div class="panel"><table><tr><th>Gói</th><th>Giá</th><th>Thời hạn</th></tr>${(p.d || []).map(x => `<tr><td>${esc(x.name)}</td><td>${vnd(x.priceVnd)}</td><td>${x.durationDays} ngày</td></tr>`).join('') || '<tr><td colspan="3">Chưa có gói nào</td></tr>'}</table></div>`);
}
async function vCheckin(res = '') {
  const id = seq, l = await api('/checkins');
  if (id !== seq) return;
  put(`<div class="panel"><h2>Check-in</h2><form data-f="checkin" class="row"><input name="qrCode" placeholder="Dán hoặc quét mã QR của hội viên" aria-label="Mã QR hội viên" required autocomplete="off" autocapitalize="none" spellcheck="false"><button>Check-in</button></form>${res}</div>
  <div class="panel"><h2>Lượt check-in hôm nay</h2><table>${(l.d.items || []).map(x => `<tr><td>${esc(x.member.fullName)}</td><td>${fmt(x.at)}</td></tr>`).join('') || '<tr><td>Chưa có lượt nào</td></tr>'}</table></div>`);
  $('input[name=qrCode]')?.focus(); // lễ tân quét liên tục: luôn sẵn sàng cho mã tiếp theo
}
async function vClasses() {
  const id = seq, [c, m] = await Promise.all([api('/classes'), api('/members?limit=100')]);
  if (id !== seq) return;
  const mo = (m.d.items || []).map(x => `<option value="${esc(x.id)}">${esc(x.fullName)}</option>`).join('');
  put(`<div class="panel"><h2>Thêm lớp học</h2><form data-f="class" class="row"><input name="title" placeholder="Tên lớp" aria-label="Tên lớp" required><input name="startsAt" type="datetime-local" aria-label="Bắt đầu" required><input name="endsAt" type="datetime-local" aria-label="Kết thúc" required><input name="capacity" type="number" min="1" placeholder="Sức chứa" aria-label="Sức chứa" required><button>Thêm</button></form></div>
  <div class="panel"><table><tr><th>Lớp</th><th>Bắt đầu</th><th>Đã đặt</th><th>Đặt chỗ</th></tr>${(c.d || []).map(x => `<tr><td>${esc(x.title)}</td><td>${fmt(x.startsAt)}</td><td>${x._count.bookings}/${x.capacity}</td><td><form data-f="book" data-id="${esc(x.id)}" class="row"><select name="memberId" aria-label="Chọn hội viên đặt chỗ">${mo}</select><button>Đặt</button></form></td></tr>`).join('') || '<tr><td colspan="4">Chưa có lớp nào</td></tr>'}</table></div>`);
}

/* ---------- Sự kiện chung ---------- */
const grp = e => e.target.closest && e.target.closest('[data-g]');
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a) {
    e.preventDefault();
    if (a.dataset.a === 'auth-mode') { authMode = a.dataset.to; paintGate(); $('#gf input')?.focus(); }
    if (a.dataset.a === 'peek') { const i = a.previousElementSibling, show = i.type === 'password'; i.type = show ? 'text' : 'password'; a.textContent = show ? 'Ẩn' : 'Hiện'; a.setAttribute('aria-pressed', show); a.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); }
    if (a.dataset.a === 'copy') (navigator.clipboard ? navigator.clipboard.writeText(a.dataset.v) : Promise.reject()).then(() => toast('Đã sao chép mã hội viên'), () => toast('Không sao chép được, hãy chọn mã và sao chép thủ công', 1));
    if (a.dataset.a === 'out') logout();
    return;
  }
  if (!token) return;
  // Tập luyện: đồng hồ nghỉ, ghi hiệp, lọc/yêu thích/bắt đầu buổi, bản đồ cơ thể
  if (RestController.click(e) || Sheet.click(e) || PlateController.click(e) || PlanEditController.click(e) || ExerciseFormController.click(e) || BackupController.click(e) || LogController.click(e) || WorkoutController.click(e)) return;
  const s = e.target.closest('[data-side]'); if (s) return BodyMapController.flip(s.dataset.side);
  if (e.target.closest('[data-back]')) return history.length > 1 ? history.back() : (location.hash = '#/lib');
  const g = grp(e); if (g) BodyMapController.pick(g.dataset.g, g);
});
document.addEventListener('input', e => { WorkoutController.input(e); PlanEditController.input(e); PlateController.input(e); });
document.addEventListener('change', e => { LogController.change(e); PlanEditController.change(e); BackupController.change(e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') Sheet.close(); if (e.key === 'Enter' || e.key === ' ') { const g = grp(e); if (g) { e.preventDefault(); BodyMapController.pick(g.dataset.g, g); } } });
// Hiện tên nhóm cơ đang rê/focus trên bản đồ
document.addEventListener('pointerover', e => { const g = grp(e); if (g || document.getElementById('cap')) BodyMapController.hint(g); });
document.addEventListener('focusin', e => { const g = grp(e); if (g) BodyMapController.hint(g); });
document.addEventListener('focusout', e => { if (grp(e)) BodyMapController.hint(null); });

document.addEventListener('submit', async e => {
  const f = e.target.dataset.f; if (!f) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target)), id = e.target.dataset.id;
  let r;
  if (f === 'auth') {
    const btn = e.submitter, label = btn && btn.textContent, slug = (d.slug || '').trim().toLowerCase();
    if (btn) { btn.disabled = true; btn.textContent = 'Đang xử lý…'; }
    r = entry() === 'admin'
      ? (authMode === 'register'
        ? await api('/auth/register', { gymName: d.gymName, slug, name: d.name, email: d.email, password: d.password })
        : await api('/auth/login', { gymSlug: slug, email: d.email, password: d.password }))
      : (authMode === 'activate'
        ? await api('/auth/member/activate', { gymSlug: slug, phone: d.phone, qrCode: d.qrCode.trim().toLowerCase(), password: d.password })
        : await api('/auth/member/login', { gymSlug: slug, phone: d.phone, password: d.password }));
    if (!r.ok) { if (btn) { btn.disabled = false; btn.textContent = label; } return gateErr(err(r)); }
    return login(r.d.token, slug);
  }
  if (f === 'search') return vMembers(d.q);
  if (f === 'checkin') {
    r = await api('/checkins', { qrCode: d.qrCode.trim() });
    const html = r.ok
      ? `<div class="res pass" role="status">✔ ${esc(r.d.member)} – hạn đến ${fmt(r.d.expiresAt)}${r.d.duplicate ? ' (đã check-in gần đây)' : ''}</div>`
      : `<div class="res fail" role="status">✖ ${esc(ERR[r.d.reason] || err(r))}${r.d.member ? ' – ' + esc(r.d.member) : ''}</div>`;
    return vCheckin(html);
  }
  const calls = {
    member: () => api('/members', { fullName: d.fullName, phone: d.phone, ...(d.password && { password: d.password }) }),
    pw: () => api(`/members/${id}/password`, { password: d.password }),
    plan: () => api('/plans', { name: d.name, priceVnd: +d.priceVnd, durationDays: +d.durationDays }),
    sell: () => api(`/members/${id}/memberships`, { planId: d.planId, method: 'CASH' }),
    class: () => api('/classes', { title: d.title, startsAt: new Date(d.startsAt).toISOString(), endsAt: new Date(d.endsAt).toISOString(), capacity: +d.capacity }),
    book: () => api(`/classes/${id}/bookings`, { memberId: d.memberId }),
  };
  r = await calls[f]();
  if (!r.ok) return toast(err(r), 1);
  toast(f === 'sell' ? 'Đã bán gói, hạn đến ' + fmt(r.d.endsAt) : f === 'pw' ? 'Đã đặt mật khẩu mới' : 'Thành công');
  render();
});

addEventListener('hashchange', route);
if (token) TrainStore.bind(uidOf(token));
render();
