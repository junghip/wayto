/* WayTo:car — glasses HUD prototype engine.
   Screens mirror the Figma section "최종1차" (frames 01–15), preceded by the parking moment P1–P4, authored in 1920×1080.
   Elements that share a `key` between consecutive screens morph (like Smart animate);
   new ones quietly rise / settle in; removed ones fade away. */

const A = 'assets/';

/* ---------- element builders ---------- */
const sbar = (o) => ({
  key: 'sbar', kind: 'h', x: o.x, y: o.y, w: 420, h: 56,
  html: `<div class="sbar"><span class="clk">${o.clock}</span>
    <span class="cx"><i class="ms r">${o.cIcon}</i>${o.cText}</span>
    <span class="bat"><i class="ms o"${o.batColor ? ` style="color:${o.batColor}"` : ''}>${o.batIcon}</i><b>${o.bat}</b></span>
    <span class="lk"><i class="ms o">lock</i></span></div>`
});

const hun = (o) => ({
  key: 'hun', kind: 'h', blend: true, x: o.x ?? 775, y: o.y ?? 866, w: o.w ?? 370, h: o.h ?? 80,
  html: `<div class="hun hl ${o.shape || ''} ${o.pulse ? 'pulse' : ''} ${o.icon ? '' : 'noicon'}">
    ${o.photo ? `<img class="photo" src="${A + o.photo}" alt="주차할 때 찍은 사진: C11 기둥 옆 남색 차">` : ''}
    <div class="row">${o.icon ? `<div class="ent ${o.soft ? 'soft' : ''}"><i class="ms r">${o.icon}</i></div>` : ''}
      <div class="txt">${o.l1 ? `<span>${o.l1}</span>` : ''}<b>${o.l2}</b></div></div>
    ${o.button ? `<button class="gbtn" data-go="${o.button.go}"><span>${o.button.label}</span></button>` : ''}
    ${o.buttons ? `<div class="btns">${o.buttons.map((b) => `<button class="gbtn" data-go="${b.go}"><span>${b.label}</span></button>`).join('')}</div>` : ''}
  </div>`
});

const card = (o) => ({
  key: 'card', kind: 'h', blend: true, x: o.x, y: o.y, w: o.w, h: o.h,
  html: `<div class="card"><div class="tchip">WayTo:car</div>
    <div class="box hl"><div><h3>${o.title}</h3><p>명동 신세계 백화점&nbsp;&nbsp;14:57 주차</p></div>
    ${o.button ? `<button class="gbtn" style="width:320px" data-go="${o.button.go}"><span>${o.button.label}</span></button>` : ''}
    </div></div>`
});

const chip = (key, x, y, w, h, icon, label, sm) => ({
  key, kind: 'w', blend: true, x, y, w, h,
  html: `<div class="chip hl ${sm ? 'sm' : ''}"><i class="ms r">${icon}</i><span>${label}</span></div>`
});
const marker = (key, x, y) => ({ key, kind: 'w', blend: true, x, y, w: 36, h: 36, html: `<div class="marker hl"></div>` });
const img = (key, src, x, y, w, h, blend) => ({ key, kind: 'w', blend, x, y, w, h, html: `<img class="img" src="${A + src}" alt="">` });
const arrows = (x, y, offs) => ({
  key: 'arrows9', kind: 'w', x, y, w: 546, h: 268,
  html: `<div class="arrows">${offs.map((o, i) => `<i class="ms r" style="left:${o}px;animation-delay:${i * 0.18}s">chevron_right</i>`).join('')}</div>`
});
/* confidence silhouette: blur + ring spread show how sure the glasses are about the car's position.
   far/unsure → blurry, wide ring · near/sure → sharp, tight ring · location doubtful → dashed outline */
const sil = (o) => ({
  key: o.key || 'sil', kind: 'w', blend: true, exit: 'dissolve', cls: o.cls, x: o.x, y: o.y, w: o.w, h: o.h,
  style: { '--blur': o.blur + 'px', '--rw': o.rw + 'px', '--op': o.op, '--dy': (o.dy ?? 3) + 'px' },
  html: `<div class="sil ${o.dashed ? 'dashed' : ''}"><img class="ring" src="${A + (o.ring || 'rings.svg')}" alt="">` +
        `<img class="car" src="${A + (o.car || (o.dashed ? 'union_dashed.svg' : 'union.svg'))}" alt=""></div>`
});
const later = (s, delay, cls) => ({ ...s, delay, cls });   // start this element late / add a class
/* glasses frame seen from behind the lenses; everything behind it is out of focus until they're on */
const glasses = () => ({
  key: 'glasses', kind: 'w', x: 0, y: 0, w: 1920, h: 1080,
  // assets/glasses.png (transparent); the status-bar glyphs baked into the left lens are masked out
  html: `<div class="glasses"><svg viewBox="0 0 1920 1080" aria-hidden="true">
    <defs><mask id="gnobatt" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
      <rect width="1920" height="1080" fill="#fff"/><rect x="270" y="738" width="290" height="44" rx="10" fill="#000"/></mask></defs>
    <image href="${A}glasses.png" width="1920" height="1080" mask="url(#gnobatt)"/>
  </svg></div>`
});
const track = (s) => ({ ...s, track: true });   // stays pinned to the car while the background clip pans
const text = (key, cls, x, y, w, h, str, style = {}) => ({ key, kind: 'h', x, y, w, h, style, html: `<div class="${cls}">${str}</div>` });

/* ---------- screens (01–15) ---------- */
const SCREENS = [
  { name: '01 · 안경을 쓴다', bg: 'bg_s14.jpg', t: 2.0, soft: true, els: [                    // putting the glasses on, in the car park
    glasses(),
    sbar({ x: 211, y: 732, clock: '14:56', cIcon: 'steps', cText: '5.3k', batIcon: 'battery_full', bat: '98%' }) ] },
  /* ---- parking moment (P1–P4): car signals "parked", glasses save the spot without asking ---- */
  { name: 'P1 · 주차 완료', bg: 'head_turn_right.mp4', t: 2.4, els: [                     // gear P + engine off → signal from the car
    sbar({ x: 750, y: 955, clock: '14:57', cIcon: 'local_parking', cText: 'P · 시동 꺼짐', batIcon: 'battery_full', bat: '98%' }),
    track(chip('carP', 1110, 418, 150, 44, 'power_settings_new', '시동 꺼짐')),
    track(marker('mkP', 1074, 466)) ] },
  { name: 'P2 · 저장 알림', bg: 'head_turn_right.mp4', t: 3.0, els: [                     // hands full: notify, don't ask
    hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'bookmark_added', l1: '주차 위치', l2: 'C11 기둥 옆에 저장했어요',
          button: { label: '취소', go: 'unsave' } }),
    track(chip('carP', 1110, 418, 150, 44, 'local_parking', 'C11 · B3')),
    track(marker('mkP', 1074, 466)) ] },
  { id: 'p3', name: 'P3 · 사진 한 장', bg: 'head_turn_right.mp4', t: 3.4, sound: 'shutter.wav', els: [           // same photo comes back in scene 12
    { key: 'flash', kind: 'w', x: 0, y: 0, w: 1920, h: 1080, html: `<div class="flash"></div>` },
    hun({ y: 705, h: 284, shape: 'r40', photo: 'memo_photo.png', icon: 'photo_camera', l1: '주변 사진을 저장했어요', l2: 'C11 기둥 · 남색 차' }) ] },
  { name: 'P4 · 나중에 말씀해주세요', bg: 'head_turn_right.mp4', t: 2.8, els: [
    hun({ l1: '나중에 주차 위치를 찾으실 때', l2: '말씀해주세요' }) ] },
  { name: '02 · 대기', bg: 'walk_mall.mp4', t: 2.2, els: [
    sbar({ x: 750, y: 955, clock: '16:32', cIcon: 'steps', cText: '5.3k', batIcon: 'battery_full', bat: '96%' }) ] },
  { name: '03 · 음성 질문', bg: 'walk_mall.mp4', t: 2.6, els: [
    { key: 'mic', kind: 'h', x: 900, y: 665, w: 120, h: 120, html: `<div class="mic" aria-label="듣는 중"><i></i><i></i><i></i></div>` },
    text('utter', 'utter', 732, 837, 457, 47, '내가 주차를 어디에 했더라?', { fontSize: '40px', color: '#ffffff' }) ] },
  { name: '04 · 위치 답변', bg: 'walk_mall.mp4', t: 3.2, els: [
    text('utter', 'utter', 800, 638, 320, 33, '내가 주차를 어디에 했더라?', { fontSize: '28px', color: '#e2e2e2' }),
    card({ x: 722, y: 717, w: 476, h: 159, title: '오민님 차는 지하 3층 C11에 주차되어 있어요' }) ] },
  { name: '05 · 길 안내 확인', bg: 'walk_mall.mp4', t: 2.6, press: true, els: [
    card({ x: 780, y: 654, w: 360, h: 227, title: '차까지 길을 안내할까요?', button: { label: '차까지 안내', go: 'next' } }),
    text('hint', 'hint', 845, 896, 233, 21, '버튼을 잡거나 고개를 흔들어주세요') ] },
  { name: '06 · 안내 시작', bg: 'walk_mall.mp4', t: 2.6, els: [
    hun({ x: 776, icon: 'elevator', soft: true, l1: '주차장으로 이동을 시작합니다', l2: '엘리베이터 → B3' }) ] },
  { name: '07 · 엘리베이터', bg: 'walk_mall.mp4', t: 2.8, els: [
    sbar({ x: 750, y: 955, clock: '16:32', cIcon: 'directions_car', cText: 'B3 C구역', batIcon: 'battery_full', bat: '96%' }),
    chip('chip7', 931, 517, 218, 48, 'elevator', 'B3층으로 이동하세요'),      // clip ends at the elevators: pin to the call button
    marker('mk7', 895, 565) ] },
  { name: '08 · B3 도착', bg: 'walk_exit.mp4', t: 2.8, els: [
    hun({ icon: 'layers', soft: true, l1: 'B3에 도착했어요', l2: '다음 통로에서 직진' }) ] },
  { name: '08b · 뒤돌아보세요', bg: 'turn_around.mp4', t: 4.6, els: [               // standing still: car is behind the user (no car graphic)
    hun({ w: 400, icon: 'u_turn_left', l1: '차는 엘리베이터 뒤편이에요', l2: '뒤돌아보세요' }) ] },
  { name: '09 · 통로 진입', bg: 'walk_aisle.mp4', t: 2.4, els: [              // walk_aisle.mp4 plays once, slowed, from 09 to the D05 fix
    hun({ icon: 'directions_walk', l1: '1분정도 걸으면 돼요', l2: '쭉 직진' }),
    img('fwd9', 'car11.svg', 902, 690, 116, 141, true),                          // straight-ahead chevrons
    sil({ x: 1460, y: 548, w: 63.6, h: 54, rw: 300, blur: 5, op: .6, dashed: true }),  // far · hidden among parked cars
    chip('chip9', 1422, 480, 140, 44, 'directions_car', '내 차 방향') ] },
  { name: '10 · 회전 지점', bg: 'walk_aisle.mp4', t: 2.4, els: [
    hun({ icon: 'directions_walk', l1: '1분정도 걸으면 돼요', l2: '쭉 직진' }),
    img('fwd9', 'car11.svg', 902, 690, 116, 141, true),
    sil({ x: 1460, y: 548, w: 63.6, h: 54, rw: 262, blur: 3.5, op: .72 }),
    chip('chip9', 1422, 480, 140, 44, 'directions_car', '내 차 방향') ] },
  { name: '10+ · 위치 확인 중', bg: 'walk_aisle.mp4', t: 3.0, els: [                 // exception: position may be wrong
    hun({ icon: 'location_searching', soft: true, l1: '위치가 확실하지 않아요', l2: '가까운 기둥 번호를 봐주세요' }),
    sil({ x: 1460, y: 548, w: 63.6, h: 54, rw: 330, blur: 0, op: .95, dashed: true }),
    chip('chip9', 1394, 480, 196, 44, 'help', '이 근처일 수 있어요') ] },
  { name: '10+ · 위치 보정', bg: 'walk_aisle.mp4', t: 3.0, els: [                   // user reads the nearest D pillar → position fixed
    text('utter', 'utter', 760, 790, 400, 40, '“D05야.”', { fontSize: '32px', color: '#ffffff' }),
    hun({ icon: 'my_location', l1: 'D05 확인했어요', l2: '경로를 다시 계산했어요' }),
    sil({ x: 1460, y: 548, w: 63.6, h: 54, rw: 240, blur: 0, op: 1 }),
    chip('chip9', 1422, 480, 140, 44, 'directions_car', '내 차 방향') ] },
  { name: '11 · C구역', bg: 'walk_c.mp4', t: 2.8, els: [
    hun({ icon: 'directions_walk', l2: '이번 통로에서 앞으로' }),
    img('car11', 'car11.svg', 816, 656, 116, 141, true),
    sil({ x: 1155.7, y: 509, w: 78.6, h: 66.7, rw: 215, blur: 0, op: 1 }),         // position confirmed → sharp
    chip('chip11', 1125, 433, 140, 44, 'directions_car', '내 차 방향') ] },
  { name: '12 · 주차할 때 찍은 사진', bg: 'walk_c.mp4', t: 3.4, els: [
    hun({ y: 705, h: 284, shape: 'r40', photo: 'memo_photo.png', icon: 'center_focus_strong', l1: '주차할 때 찍은 사진이에요', l2: '주황색 C11 기둥을 찾아보세요' }),
    chip('zone12', 380, 377, 198, 40, 'grid_view', 'C구역에 진입했어요', true),
    marker('mk12', 344, 425) ] },
  { name: '13 · 거의 다 왔어요', bg: 'walk_c11.mp4', t: 2.8, els: [
    hun({ icon: 'directions_walk', l2: '쭉 앞으로' }),
    sil({ key: 'sil13', car: 'v13.svg', ring: 'ring13.svg', x: 409.1, y: 542, w: 280, h: 93.4, rw: 360, dy: -12, blur: 0, op: 1 }),
    img('car13', 'car13.svg', 667.8, 682, 138.8, 149.3, true) ] },
  { name: '13+ · 차가 보여요', bg: 'walk_c11.mp4', t: 3.0, press: true, els: [                     // real car in view → silhouette dissolves
    sil({ key: 'sil13', car: 'v13.svg', ring: 'ring13.svg', x: 409.1, y: 542, w: 280, h: 93.4, rw: 360, dy: -12, blur: 0, op: 1, cls: 'sil-out' }),
    later(hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'visibility', l1: '차가 보이나요?', l2: 'C11 기둥 옆 남색 차예요', button: { label: '보여요', go: 'next' } }), 0.9),
    later(chip('chip13', 640, 500, 120, 44, 'directions_car', '내 차예요'), 0.9),
    later(marker('mk13', 604, 548), 0.9) ] },
  { id: 'ask', name: '14 · 도착 · 문을 열까요?', bg: 'head_turn_right.mp4', t: 3.0, press: true, els: [   // head_turn_right.mp4 again, once & slowed across 14–15; chips ride the car
    hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'directions_car', l1: '차에 도착했어요', l2: '문을 열까요?',
          buttons: [{ label: '열기', go: 'next' }, { label: '아니요', go: 'keep' }] }),
    track(chip('chip14', 1110, 418, 193, 44, 'directions_car', '내 차에 도착했어요')),
    track(marker('mk14', 1074, 466)) ] },
  { name: '14 · 도착 · 문 여는 중', bg: 'head_turn_right.mp4', t: 2.4, els: [
    hun({ icon: 'directions_car', l1: '차에 도착했어요', l2: '문을 여는 중이에요', pulse: true }),
    track(chip('chip14', 1110, 418, 193, 44, 'directions_car', '내 차에 도착했어요')),
    track(marker('mk14', 1074, 466)) ] },
  { name: '15 · 문 열림', bg: 'head_turn_right.mp4', t: null, els: [
    hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'directions_car', l1: '문이 열렸어요', l2: '30초 안에 타지 않으면 다시 잠겨요', button: { label: '다시 잠그기', go: 'restart' } }),
    track(chip('chip14', 1110, 418, 106, 44, 'directions_car', '문 열림')),
    track(marker('mk14', 1074, 466)) ] },
  // branch: user said "아니요" — car stays locked, can still open later
  { id: 'keep', name: '14b · 잠긴 채로 두기', bg: 'bg_s14.jpg', t: null, els: [
    hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'lock', soft: true, l1: '알겠어요', l2: '차는 잠긴 상태로 둘게요',
          button: { label: '문 열기', go: 'ask' } }),
    chip('chip14', 1400, 383, 106, 44, 'lock', '잠김'),
    marker('mk14', 1364, 431) ] },
  // branch: user tapped "취소" on the save notice
  { id: 'unsave', name: 'P2b · 저장 취소', bg: 'bg_s14.jpg', t: null, els: [
    hun({ x: 772, w: 376, h: 152, shape: 'r20', icon: 'bookmark_remove', soft: true, l1: '저장을 취소했어요', l2: '이 위치는 기억하지 않아요',
          button: { label: '다시 저장', go: 'p3' } }) ] },
];

/* ---------- engine ---------- */
const stage = document.getElementById('stage');
const bgEl = document.getElementById('bg');
const ui = document.getElementById('ui');
const live = new Map();          // key -> element
let cur = -1, timer = null, autoplay = true, raf = null, tStart = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function fit() {
  const s = Math.min((innerWidth - 24) / 1920, (innerHeight - 86) / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit); fit();

function box(el, s) {
  el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
  el.style.width = s.w + 'px'; el.style.height = s.h + 'px';
  for (const [k, v] of Object.entries(s.style || {})) k.startsWith('--') ? el.style.setProperty(k, v) : (el.style[k] = v);
}
function make(s) {
  const el = document.createElement('div');
  el.className = 'el' + (s.blend ? ' screen' : '') + (s.cls ? ' ' + s.cls : '') + (s.track ? ' trk' : '');
  el.innerHTML = s.html; el._s = s; el.dataset.key = s.key;
  return el;
}
const sig = (s) => s.html;

// background: a photo (.jpg/.png) or a looping clip (.mp4/.webm) — clips play muted, in place of the photo
const isVid = (src) => /\.(mp4|webm|mov)$/i.test(src);
/* A clip in assets/ plays exactly once across the consecutive scenes that use it, slowed so it never loops or cuts.
   e.g. head_turn_right.mp4 (6s) under P1–P4 (≈14s) → ~0.43× speed. */
function clipRun(i) {   // { start, offset (s into the run when scene i begins), span (total s) }
  const bg = SCREENS[i].bg, dur = (k) => (SCREENS[k].t ?? 3) + 0.6;
  let a = i; while (a > 0 && SCREENS[a - 1].bg === bg) a--;
  let span = 0, offset = 0;
  for (let k = a; k < SCREENS.length && SCREENS[k].bg === bg; k++) { if (k < i) offset += dur(k); span += dur(k); }
  return { offset, span };
}
function syncClip(m) {
  if (!m || !m.duration || !isVid(m.dataset.src.replace(A, ''))) return;
  const { offset, span } = clipRun(cur);
  m.playbackRate = Math.min(1, m.duration / span);
  const want = offset * m.playbackRate;
  if (Math.abs(m.currentTime - want) > 1.2) m.currentTime = Math.min(want, m.duration - 0.05);
  if (document.documentElement.classList.contains('still')) m.pause(); else m.play().catch(() => {});   // clips run even when scene autoplay is paused
}
// car position in head_turn_right.mp4 (clip seconds → px shift), measured from the footage
const PANS = { 'head_turn_right.mp4': [[0, 0], [1, 0], [1.5, -25], [2, -90], [2.5, -185], [3, -293], [3.5, -366], [4, -432], [4.5, -446], [6, -446]] };
const panAt = (PAN, t) => { if (!PAN) return 0; for (let i = 1; i < PAN.length; i++) if (t <= PAN[i][0]) { const [t0, a] = PAN[i - 1], [t1, b] = PAN[i]; return a + (b - a) * (t - t0) / (t1 - t0); } return PAN.at(-1)[1]; };
(function follow() {
  const m = bgEl.querySelector('video.on, video:last-child');
  const dx = m && !m.loop ? panAt(PANS[m.dataset.src.replace(A, '')], m.currentTime) : 0;
  ui.querySelectorAll('.el.trk').forEach((el) => (el.style.translate = dx.toFixed(1) + 'px 0'));
  requestAnimationFrame(follow);
})();

const dropped = {};   // bg file name → { url, vid }: clips/photos dragged onto the stage replace that background
function setBg(src) {
  const o = dropped[src], url = o ? o.url : A + src, vid = o ? o.vid : isVid(src);
  const old = bgEl.querySelector('.on');
  if (old && old.dataset.src === url) return;
  let m;
  if (vid) {
    m = document.createElement('video');
    Object.assign(m, { src: url, muted: true, loop: !!o, autoplay: true, playsInline: true });   // asset clips play once, slowed to span their scenes
    m.setAttribute('muted', ''); m.setAttribute('playsinline', '');
  } else { m = new Image(); m.src = url; m.alt = ''; }
  m.dataset.src = url;
  bgEl.appendChild(m);
  let done = false;
  const show = () => { if (done) return; done = true; void m.offsetWidth; m.classList.add('on'); if (old) setTimeout(() => old.remove(), 950); };
  if (vid) { if (!o) m.addEventListener('loadedmetadata', () => syncClip(m), { once: true }); m.addEventListener('loadeddata', show, { once: true }); m.play?.().catch(() => {}); setTimeout(show, 1500); }
  else m.decode ? m.decode().then(show, show) : (m.onload = show);
}

function go(i) {
  i = Math.max(0, Math.min(SCREENS.length - 1, i));
  const scr = SCREENS[i];
  cur = i;
  setBg(scr.bg);
  bgEl.classList.toggle('soft', !!scr.soft);
  if (scr.sound) playSfx(scr.sound);   // world out of focus until the glasses are on
  syncClip(bgEl.querySelector('video:last-child'));

  const stale = new Map(live); live.clear();
  let stagger = 0;
  scr.els.forEach((s) => {
    const old = stale.get(s.key); stale.delete(s.key);
    if (old && sig(old._s) === sig(s)) {
      // same content → move/resize in place
      old.className = 'el morph' + (s.blend ? ' screen' : '') + (s.cls ? ' ' + s.cls : '') + (s.track ? ' trk' : '');
      old._s = s; box(old, s); live.set(s.key, old); return;
    }
    const el = make(s);
    if (old) {
      // shared element with new content → morph box from old geometry + crossfade
      box(el, old._s); el.style.opacity = 0; ui.appendChild(el);
      if (s.delay && !reduced) el.style.transitionDelay = old.style.transitionDelay = s.delay + 's';
      old.className = 'el fadeout' + (old._s.blend ? ' screen' : '');
      void el.offsetWidth;   // commit start geometry (works even when rAF is throttled)
      el.classList.add('morph'); box(el, s); el.style.opacity = 1;
      box(old, s); old.style.opacity = 0;
      setTimeout(() => old.remove(), 750 + (s.delay || 0) * 1000);
    } else {
      box(el, s);
      el.classList.add(s.kind === 'w' ? 'enter-w' : 'enter-h');
      el.style.animationDelay = reduced ? '0s' : ((s.delay || 0) + 0.32 + stagger * 0.12) + 's';
      stagger++;
      ui.appendChild(el);
    }
    live.set(s.key, el);
  });
  // leaving elements fade away
  for (const el of stale.values()) {
    el.className = 'el ' + (el._s.exit ? 'exit-' + el._s.exit : el._s.kind === 'w' ? 'exit-w' : 'exit-h') + (el._s.blend ? ' screen' : '');
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 1000);
  }

  stage.classList.toggle('gated', scr.t == null);
  schedule();
  updateControls();
}

function schedule() {
  clearTimeout(timer); cancelAnimationFrame(raf);
  const t = SCREENS[cur].t;
  if (autoplay && t != null && cur < SCREENS.length - 1) {
    tStart = performance.now();
    timer = setTimeout(advance, t * 1000 + 600);   // +600ms: let the entrance settle
    const tick = () => {
      const p = Math.min(1, (performance.now() - tStart) / (t * 1000 + 600));
      document.querySelector('#progress .cur')?.style.setProperty('--p', p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
}

// button sound (assets/tap.wav). Browsers only allow sound after the viewer has clicked/pressed a key once.
const tapSnd = new Audio(A + 'tap.wav'); tapSnd.preload = 'auto';
const sfx = {};   // per-scene one-shot sounds (e.g. P3 shutter), timed with the flash
function playSfx(name, delay = .3) {
  if (document.documentElement.classList.contains('still')) return;
  const a = (sfx[name] ||= Object.assign(new Audio(A + name), { preload: 'auto' })).cloneNode();
  setTimeout(() => a.play().catch(() => {}), delay * 1000);
}
function tap() { const a = tapSnd.cloneNode(); a.volume = .7; a.play().catch(() => {}); }

// autoplay: on button screens, show the first button being pressed, then follow it
function advance() {
  const b = SCREENS[cur].press && ui.querySelector('.el:not(.fadeout) .gbtn');
  if (!b) return go(cur + 1);
  b.classList.add('pressed'); tap();
  setTimeout(() => { b.classList.remove('pressed'); go(targetOf(b.dataset.go)); }, 380);
}
const targetOf = (g) => g === 'restart' ? 0 : g === 'next' ? cur + 1 : SCREENS.findIndex((x) => x.id === g);

// if a browser held back autoplay (low-power mode etc.), the first touch/key starts any waiting clip
const kick = () => { if (!document.documentElement.classList.contains('still')) bgEl.querySelectorAll('video').forEach((v) => v.paused && !v.ended && v.play().catch(() => {})); };
addEventListener('pointerdown', kick, true); addEventListener('keydown', kick, true);
document.addEventListener('visibilitychange', () => document.hidden || kick());

/* ---------- input ---------- */
stage.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.gbtn');
  if (b) { b.classList.add('pressed'); tap(); }
});
addEventListener('pointerup', () => document.querySelectorAll('.gbtn.pressed').forEach((b) => b.classList.remove('pressed')));
stage.addEventListener('click', (e) => {
  const b = e.target.closest('.gbtn');
  if (b) {
    e.stopPropagation();
    const to = targetOf(b.dataset.go);
    setTimeout(() => go(to), 160);   // let the press read
    return;
  }
  if (SCREENS[cur].t != null) go(cur + 1);
});
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(cur + 1); }
  else if (e.key === 'ArrowLeft') go(cur - 1);
  else if (e.key.toLowerCase() === 'r') go(0);
  else if (e.key.toLowerCase() === 'p') togglePlay();
});

/* ---------- drag & drop: drop a video (or photo) to play it behind the current scene ----------
   It replaces that background everywhere it is used, so scenes sharing a photo keep one continuous clip.
   Only lives in this browser tab (nothing is uploaded); reload to go back to the photos. */
let dragDepth = 0;
addEventListener('dragenter', (e) => { if ([...e.dataTransfer.types].includes('Files')) { dragDepth++; document.body.classList.add('dropping'); } });
addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; document.body.classList.remove('dropping'); } });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault(); dragDepth = 0; document.body.classList.remove('dropping');
  const f = [...e.dataTransfer.files].find((x) => /^(video|image)\//.test(x.type));
  if (!f) return;
  const bg = SCREENS[cur].bg;
  if (dropped[bg]) URL.revokeObjectURL(dropped[bg].url);
  dropped[bg] = { url: URL.createObjectURL(f), vid: f.type.startsWith('video/') };
  setBg(bg);
  const n = SCREENS.filter((s) => s.bg === bg).length;
  toast(`${f.name} → ${SCREENS[cur].name}${n > 1 ? ` 외 ${n - 1}장면` : ''} 배경`);
});
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------- controls ---------- */
const prog = document.getElementById('progress');
SCREENS.forEach((s, i) => {
  const d = document.createElement('span'); d.title = s.name;
  d.addEventListener('click', () => go(i)); prog.appendChild(d);
});
function updateControls() {
  [...prog.children].forEach((d, i) => {
    d.className = i < cur ? 'done' : i === cur ? 'cur' : '';
    d.style.removeProperty('--p');
  });
  document.getElementById('label').textContent = SCREENS[cur].name;
}
function togglePlay() {
  autoplay = !autoplay;
  const b = document.getElementById('play');
  b.querySelector('.ms').textContent = autoplay ? 'pause' : 'play_arrow';
  b.setAttribute('aria-label', autoplay ? '자동 재생 멈춤' : '자동 재생');
  syncClip(bgEl.querySelector('video:last-child'));
  schedule();
}
document.getElementById('prev').onclick = () => go(cur - 1);
document.getElementById('next').onclick = () => go(cur + 1);
document.getElementById('restart').onclick = () => go(0);
document.getElementById('play').onclick = togglePlay;

// preload backgrounds, then start
Promise.all([...new Set(SCREENS.map((s) => s.bg))].filter((b) => !isVid(b)).map((b) => { const i = new Image(); i.src = A + b; return i.decode().catch(() => {}); }))
  .finally(() => (document.fonts?.ready ?? Promise.resolve()).then(() => {
    // deep link: ?s=11 opens the 11th screen in the list; &still freezes motion (for screenshots)
    const q = new URLSearchParams(location.search);
    if (q.has('still')) { document.documentElement.classList.add('still'); autoplay = false; }
    go(q.has('s') ? +q.get('s') - 1 : 0);
  }));
