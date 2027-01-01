/* 휴대폰 하단바: 아래로 내리면 작아지고, 위로 올리면 원래 크기로 돌아온다.
   맨 위 · 맨 끝에서는 늘 원래 크기고, 키보드로 메뉴에 들어와도 커진다 (움직임은 _layouts/default.html의 .dock-small) */
(function () {
  var root = document.documentElement, menu = document.querySelector('.navbar-menu');
  if (!menu) return;
  var DOWN = 10, UP = 10;            // 이만큼 이어서 움직여야 바뀐다 (손가락이 살짝 흔들릴 때 깜빡이지 않게). TIL과 같은 값
  var turn = 0, last = 0;            // turn: 방향이 마지막으로 바뀐 위치

  function room() { return Math.max(0, root.scrollHeight - innerHeight); }
  function pos() { return Math.min(room(), Math.max(0, scrollY)); }   // iPhone에서 끝을 넘겨 튕기는 값은 버린다
  function shrink(on) { root.classList.toggle('dock-small', on); }

  function update() {
    var y = pos(), small = root.classList.contains('dock-small');
    if (small ? y <= last : y >= last) { /* 바뀔 수 있는 방향으로 움직이는 중: turn을 그대로 둔다 */ }
    else turn = y;
    if (y < 60 || y > room() - 40) { shrink(false); turn = y; }
    else if (!small && y - turn > DOWN) { shrink(true); turn = y; }
    else if (small && turn - y > UP) { shrink(false); turn = y; }
    last = y;
  }

  turn = last = pos();
  addEventListener('scroll', update, { passive: true });   // scroll은 화면이 한 번 그려질 때 한 번만 온다
  addEventListener('pageshow', function () { turn = last = pos(); shrink(false); });   // 뒤로 가기로 돌아왔을 때 작은 채로 남지 않게
  menu.addEventListener('focusin', function (e) {
    if (e.target.matches(':focus-visible')) { shrink(false); turn = pos(); }   // 마우스로 누르는 중에는 크기를 바꾸지 않는다
  });
})();
