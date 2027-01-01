/* 휴대폰 하단바. 인스타그램 하단바를 녹화해 잰 움직임이다 (TIL assets/js/tab-bar.js와 같게)
   - 아래로 내리면 작아지고, 위로 올리면 원래 크기로 돌아온다. 맨 위에서는 늘 원래 크기다
   - 메뉴를 누르면 그림이 바로 채워지고, 다음 페이지에서 알약이 미끄러지며 작아진 하단바가 빠르게 커진다 */
(function () {
  var bar = document.querySelector('.navbar-menu'), host = document.documentElement;
  if (!bar) return;
  var STEP = 10;                 // 이만큼(px) 움직여야 바뀐다. 손가락이 살짝 흔들린 것은 넘긴다
  var KEY = 'bar-move';
  var links = Array.prototype.slice.call(bar.querySelectorAll('a'));
  var turn = 0, last = 0;        // turn: 마지막으로 방향이 바뀐 자리

  function pos() { return Math.min(Math.max(scrollY, 0), Math.max(document.documentElement.scrollHeight - innerHeight, 0)); }   // 끝에서 튕기는 움직임은 뺀다
  function small(yes) { host.classList.toggle('dock-small', yes); }
  function update() {
    var y = pos();
    if ((y - last) * (last - turn) < 0) turn = last;
    last = y;
    if (y < 60 || turn - y > STEP) { bar.classList.remove('is-tapped'); small(false); }
    else if (y - turn > STEP) { bar.classList.remove('is-tapped'); small(true); }
  }
  turn = last = pos();
  addEventListener('scroll', update, { passive: true });
  bar.addEventListener('focusin', function (e) {
    if (e.target.matches(':focus-visible')) { small(false); turn = pos(); }   // 키보드로 메뉴에 들어오면 커진다
  });

  // 메뉴를 누르면: 그림을 바로 채우고, 지금 크기와 자리를 다음 페이지에 넘긴다
  bar.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || a.target === '_blank' || a.classList.contains('is-active') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    a.classList.add('is-going');
    try { sessionStorage.setItem(KEY, JSON.stringify({ small: host.classList.contains('dock-small'), from: links.indexOf(bar.querySelector('a.is-active')) })); } catch (err) {}
  });

  // 메뉴로 넘어온 페이지: 작은 채로 시작해서(_layouts/default.html의 짧은 스크립트) 커지고, 움직인 쪽으로 살짝 밀렸다 돌아온다
  var move = null;
  try { move = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (err) {}
  if (move) requestAnimationFrame(function () { requestAnimationFrame(function () {
    bar.classList.add('is-tapped');
    small(false);
    var step = links.indexOf(bar.querySelector('a.is-active')) - move.from;
    if (move.from < 0 || !step || !bar.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var push = Math.max(-5, Math.min(5, step * 1.4)) + 'px';
    bar.animate({ translate: ['0', push, '0'], offset: [0, .55, 1], easing: ['ease-in', 'ease-out', 'linear'] }, 480);
  }); });
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;    // 뒤로 가기로 돌아왔을 때
    turn = last = pos();
    small(false);
    links.forEach(function (a) { a.classList.remove('is-going'); });
  });
})();
