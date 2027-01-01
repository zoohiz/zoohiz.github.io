/* 휴대폰 하단바. 인스타그램 하단바를 녹화해 잰 움직임이다 (TIL assets/js/tab-bar.js와 같게. 한쪽을 고치면 함께 고친다)
   - 아래로 내리면 작아지고, 위로 올리면 원래 크기로 돌아온다. 맨 위에서는 늘 원래 크기다
   - 메뉴를 누르면 그림이 바로 채워지고, 알약이 미끄러지며 작아진 하단바가 빠르게 커진다
   - 메뉴끼리는 새 페이지를 열지 않고 내용만 바꾼다. 그래서 바로 바뀌고, 고른 필터처럼 보던 상태가 남는다
   - Projects, Tech Blog, About은 보던 위치를 기억한다. Home은 늘 맨 위에서 시작한다
   - 맨 위에서 아래로 당기면 새로고침한다 */
(function () {
  var bar = document.querySelector('.navbar-menu'), host = document.documentElement;
  if (!bar) return;
  var phone = matchMedia('(max-width: 860px)');   // 하단바로 보이는 폭. 더 넓으면 위쪽 메뉴다
  var STEP = 10;                 // 이만큼(px) 움직여야 바뀐다. 손가락이 살짝 흔들린 것은 넘긴다
  var KEY = 'bar-move';
  var links = Array.prototype.slice.call(bar.querySelectorAll('a'));
  var turn = 0, last = 0;        // turn: 마지막으로 방향이 바뀐 자리

  function pos() { return Math.min(Math.max(scrollY, 0), Math.max(document.documentElement.scrollHeight - innerHeight, 0)); }   // 끝에서 튕기는 움직임은 뺀다
  function small(yes) { host.classList.toggle('dock-small', yes); }
  function update() {
    var y = pos();
    if (y === last) return;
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

  /* 메뉴 옮기기: 다른 메뉴의 내용을 읽어 와 이 페이지 안에서 바꾼다.
     한 번 연 메뉴는 지우지 않고 숨겨 둔다 (스크립트는 한 번만 실행된다).
     읽어 오지 못하면 예전처럼 새 페이지로 연다 */
  var header = document.querySelector('.nav-wrap'), pageEnd = document.getElementById('pageEnd');   // 이 둘 사이가 그 메뉴의 내용이다 (_layouts/default.html)
  var menus = links.filter(function (a) { return a.target !== '_blank'; }).map(function (a) { return a.pathname; });
  var views = {}, texts = {}, now = location.pathname, order = 0;
  var canSwap = !!(header && pageEnd && window.fetch && window.DOMParser && history.pushState);

  // 메뉴마다 보던 위치. 글을 읽거나 새로고침하고 와도 남게 이 탭(sessionStorage)에 적어 둔다
  var PLACE = 'tab-place', places = {}, stopReturn = null;
  try { places = JSON.parse(sessionStorage.getItem(PLACE)) || {}; } catch (e) {}
  function keepPlace() {
    if (menus.indexOf(now) < 1) return;               // 0번은 Home
    places[now] = { y: Math.round(scrollY), url: location.pathname + location.search + location.hash };
    try { sessionStorage.setItem(PLACE, JSON.stringify(places)); } catch (e) {}
  }
  addEventListener('pagehide', keepPlace);
  function goTo(y) {             // 사진 때문에 늦게 길어지는 화면은 길어질 때까지 기다렸다가 간다. 그 사이 화면을 만지면 그만둔다
    if (stopReturn) stopReturn();
    function go() { scrollTo({ top: y, behavior: 'instant' }); turn = last = pos(); return Math.abs(scrollY - y) < 2; }
    if (go() || !window.ResizeObserver) return;
    function end() { return document.documentElement.scrollHeight - innerHeight; }
    var seen = end(), ro = new ResizeObserver(function () { seen = end(); if (go()) stopReturn(); }), timer = setTimeout(stop, 10000);
    var acts = ['touchstart', 'wheel', 'keydown', 'pointerdown'];
    function stop() {
      ro.disconnect();
      removeEventListener('scroll', away);
      clearTimeout(timer);
      acts.forEach(function (n) { removeEventListener(n, stop); });
      stopReturn = null;
    }
    // 안쪽 화면(방명록)을 만지면 여기서는 알 수 없다. 화면 길이는 그대로인데 위로 올라갔으면 사람이 올린 것이니 그만둔다
    function away() { if (end() === seen && scrollY < Math.min(y, seen) - 8) stop(); seen = end(); }
    addEventListener('scroll', away, { passive: true });
    stopReturn = stop;
    acts.forEach(function (n) { addEventListener(n, stop, { passive: true }); });
    ro.observe(document.body);
  }

  function read(path) {          // 내용만 미리 읽어 둔다
    if (!texts[path]) {
      var stop = window.AbortController ? new AbortController() : null;
      if (stop) setTimeout(function () { stop.abort(); }, 8000);
      texts[path] = fetch(path, stop ? { signal: stop.signal } : {}).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      });
      texts[path].catch(function () { delete texts[path]; });
    }
    return texts[path];
  }
  function between(top, end) {
    var list = [];
    for (var n = top.nextElementSibling; n && n !== end; n = n.nextElementSibling) list.push(n);
    return list;
  }
  function styles(view) {
    return view.nodes.reduce(function (all, n) {
      return all.concat(n.matches('style, link[rel="stylesheet"]') ? n : Array.prototype.slice.call(n.querySelectorAll('style, link[rel="stylesheet"]')));
    }, []);
  }
  function show(view, yes) {     // 숨긴 메뉴는 스타일도 꺼서 서로 섞이지 않게 한다
    view.nodes.forEach(function (n) { if (yes) n.style.removeProperty('display'); else n.style.setProperty('display', 'none', 'important'); });
    styles(view).forEach(function (s) {
      if (s.softMedia === undefined) s.softMedia = s.getAttribute('media') || 'all';
      s.media = yes ? s.softMedia : 'not all';
    });
  }
  function load(path) {          // 처음 여는 메뉴: 숨긴 채로 붙이고 스타일을 다 읽을 때까지 기다린다
    if (views[path]) return Promise.resolve(views[path]);
    return read(path).then(function (html) {
      if (views[path]) return views[path];
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var top = doc.querySelector('.nav-wrap'), end = doc.getElementById('pageEnd');
      if (!top || !end) throw new Error('layout');
      var view = { nodes: between(top, end).map(function (n) { return document.importNode(n, true); }), title: doc.title, url: places[path] ? places[path].url : path, fresh: true };
      show(view, false);
      var waits = styles(view).filter(function (s) { return s.tagName === 'LINK'; }).map(function (s) {
        return new Promise(function (ok) { s.onload = s.onerror = ok; setTimeout(ok, 4000); });
      });
      views[path] = view;
      view.nodes.forEach(function (n) { pageEnd.parentNode.insertBefore(n, pageEnd); });
      view.ready = Promise.all(waits);
      return view;
    }).then(function (view) { return view.ready ? view.ready.then(function () { return view; }) : view; });
  }
  function run(view) {           // 읽어 온 <script>는 저절로 실행되지 않아서 새로 만들어 넣는다
    view.fresh = false;
    view.nodes.slice().forEach(function (n) {
      (n.tagName === 'SCRIPT' ? [n] : Array.prototype.slice.call(n.querySelectorAll('script'))).forEach(function (old) {
        var s = document.createElement('script');
        for (var i = 0; i < old.attributes.length; i++) s.setAttribute(old.attributes[i].name, old.attributes[i].value);
        s.textContent = old.textContent;
        if (old === n) view.nodes[view.nodes.indexOf(n)] = s;
        old.parentNode.replaceChild(s, old);
      });
    });
  }
  function light(path) {         // 지금 메뉴를 켠다
    links.forEach(function (a) {
      var on = a.target !== '_blank' && a.pathname === path;
      a.classList.remove('is-going');
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function unfill() { links.forEach(function (a) { a.classList.remove('is-going'); }); }
  /* 회색 알약이 옛 메뉴에서 새 메뉴로 미끄러진다. startViewTransition은 사파리 엔진에서 페이지가 죽을 때가 있어 쓰지 않는다 */
  function slide(old) {
    var a = bar.querySelector('a.is-active');
    if (!old || !a || a === old || !a.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var size = bar.getBoundingClientRect().width / bar.offsetWidth || 1;      // 작아진 하단바에서도 거리가 맞게
    var far = (old.getBoundingClientRect().left - a.getBoundingClientRect().left) / size;
    function go(easing) { a.animate({ translate: [far + 'px 0', '0 0'] }, { duration: 390, easing: easing, pseudoElement: '::before' }); }
    try { go('linear(0, 0.043, 0.145, 0.274, 0.41, 0.539, 0.653, 0.75, 0.828, 0.889, 0.934, 0.967, 0.989, 1.004, 1.012, 1.016, 1.017, 1.017, 1.015, 1.013, 1.01, 1.008, 1)'); } catch (e) { try { go('cubic-bezier(.3, 1.2, .4, 1)'); } catch (err) {} }   // linear()을 모르는 브라우저
  }
  function grow(from) {          // 작아진 하단바가 커지고, 움직인 쪽으로 살짝 밀렸다 돌아온다
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      bar.classList.add('is-tapped');
      small(false);
      var step = links.indexOf(bar.querySelector('a.is-active')) - from;
      if (from < 0 || !step || !bar.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var push = Math.max(-5, Math.min(5, step * 1.4)) + 'px';
      bar.animate({ translate: ['0', push, '0'], offset: [0, .55, 1], easing: ['ease-in', 'ease-out', 'linear'] }, 480);
    }); });
  }

  // back: 뒤로 · 앞으로 가기로 온 것 (주소는 이미 바뀌었고, 보던 높이로 돌아간다)
  function swap(path, back) {
    var mine = ++order, from = links.indexOf(bar.querySelector('a.is-active'));
    load(path).then(function (view) {
      if (mine !== order) return;                     // 그 사이 다른 메뉴를 눌렀다
      function change() {
        var old = views[now];
        if (!back) {
          old.y = scrollY;
          keepPlace();
          old.url = location.pathname + location.search + location.hash;
          history.pushState(null, '', view.url);
        }
        if (old !== view) { show(old, false); show(view, true); }
        now = path;
        document.title = view.title;
        var pill = bar.querySelector('a.is-active');
        light(view.tab || path);
        if (!back) slide(pill);
        if (view.fresh) run(view);
        goTo(back ? view.y || 0 : menus.indexOf(path) > 0 && places[path] ? places[path].y : 0);
        var main = view.nodes.filter(function (n) { return n.offsetHeight; })[0];
        if (main) { main.tabIndex = -1; main.style.outline = 'none'; main.focus({ preventScroll: true }); }   // 화면 읽기 프로그램이 새 내용부터 읽는다
        grow(from);
      }
      change();
    }).catch(function () { if (mine === order) { if (back) location.reload(); else location.href = path; } });
  }

  if (canSwap) {
    var first = bar.querySelector('a.is-active');            // 글처럼 메뉴가 아닌 페이지도 켜 둔 메뉴가 있다. 뒤로 오면 다시 켠다
    views[now] = { nodes: between(header, pageEnd), title: document.title, url: now, tab: first && first.pathname };
    addEventListener('popstate', function () {
      var path = location.pathname;
      if (path === now) { order++; unfill(); return; }
      if (views[path] || menus.indexOf(path) >= 0) swap(path, true);
      else location.reload();
    });
    // 누르기 전에 나머지 메뉴를 읽어 두면 바로 바뀐다 (데이터 절약 모드에서는 누를 때 읽는다)
    addEventListener('load', function () {
      if (!phone.matches || (navigator.connection && navigator.connection.saveData)) return;
      setTimeout(function () { menus.forEach(function (p) { if (!views[p]) read(p).catch(function () {}); }); }, 1200);
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target === '_blank' || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!phone.matches) return;                    // PC는 그대로 새 페이지로 연다
    var inBar = bar.contains(a);
    if (canSwap && a.origin === location.origin && !a.search && !a.hash && menus.indexOf(a.pathname) >= 0) {
      e.preventDefault();
      if (a.pathname === now) {                                              // 지금 보고 있는 메뉴를 누르면 맨 위로
        order++; unfill();
        scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        return;
      }
      unfill();
      links[menus.indexOf(a.pathname)].classList.add('is-going');
      swap(a.pathname);
    } else if (inBar && !a.classList.contains('is-active')) {                       // 새 페이지로 열 때: 지금 크기와 자리를 넘긴다
      a.classList.add('is-going');
      try { sessionStorage.setItem(KEY, JSON.stringify({ small: host.classList.contains('dock-small'), from: links.indexOf(bar.querySelector('a.is-active')) })); } catch (err) {}
    }
  });

  /* 당겨서 새로고침: 맨 위에서 아래로 당기면 내용이 따라 내려오고, 충분히 당겼다 놓으면 새로 읽는다.
     Home과 About은 배경 그림(.hm-bg, .ab-bg)을 그대로 두고 내용만 내려서 빈자리의 색이 끊기지 않는다 */
  (function () {
    if (!header || !pageEnd || !('ontouchstart' in window)) return;
    var NEED = 64, start = null, pulled = 0, pulling = false, busy = false, moved = [];
    var spin = document.createElement('span');
    spin.className = 'pull-spin';
    spin.setAttribute('role', 'status');
    for (var i = 0; i < 8; i++) spin.appendChild(document.createElement('i')).style.setProperty('--i', i);
    document.body.appendChild(spin);

    function draw(y, smooth) {
      pulled = y;
      moved.forEach(function (n) { n.style.transition = smooth ? 'transform .28s cubic-bezier(.2, .8, .2, 1)' : 'none'; n.style.transform = y ? 'translateY(' + y + 'px)' : ''; });
      spin.style.transition = smooth ? 'opacity .28s' : 'none';
      spin.style.opacity = Math.min(1, y / NEED);
      spin.style.setProperty('--on', Math.min(8, Math.floor(y / NEED * 8)));
    }
    function clear() {
      pulling = busy = false;
      spin.classList.remove('is-busy');
      moved.forEach(function (n) { n.style.transition = n.style.transform = ''; });
      moved = [];
      draw(0);
    }
    function inner(el) {         // 안에서 따로 스크롤되는 곳을 올리는 중이면 건드리지 않는다
      for (; el && el !== document.body; el = el.parentElement) if (el.scrollTop > 0) return true;
      return false;
    }
    addEventListener('touchstart', function (e) {
      if (busy) return;
      if (pulling) clear();
      start = e.touches.length === 1 && scrollY <= 0 && !e.target.closest('.navbar-menu, .tp-sheet') && phone.matches
        && !(window.visualViewport && visualViewport.scale > 1.01) && !inner(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (!start) return;
      var dx = e.touches[0].clientX - start.x, dy = e.touches[0].clientY - start.y;
      if (!pulling) {
        if (!dx && !dy) return;
        if (dy <= 0 || Math.abs(dx) > dy || e.touches.length > 1 || !e.cancelable) { start = null; return; }
        pulling = true;
        spin.style.top = header.getBoundingClientRect().bottom + 20 + 'px';
        moved = between(header, pageEnd).filter(function (n) { return n.offsetHeight; }).reduce(function (all, n) {
          var kids = Array.prototype.slice.call(n.children), back = kids.filter(function (k) { return k.matches('.hm-bg, .ab-bg'); });
          return all.concat(back.length ? kids.filter(function (k) { return back.indexOf(k) < 0; }) : n);
        }, []);
      }
      if (e.cancelable) e.preventDefault();           // 브라우저가 가진 당겨서 새로고침과 겹치지 않게 한다
      draw(130 * (1 - Math.exp(-Math.max(0, dy) / 170)));   // 당길수록 뻑뻑해진다
    }, { passive: false });
    function end(e) {
      start = null;
      if (!pulling || busy) return;
      if (e.type === 'touchend' && pulled >= NEED) {
        busy = true;
        spin.classList.add('is-busy');
        draw(NEED, true);
        setTimeout(function () { location.reload(); }, 450);
      } else {
        draw(0, true);
        setTimeout(function () { if (!start && !busy) clear(); }, 300);
      }
    }
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
    addEventListener('pageshow', function (e) { if (e.persisted) clear(); });
  })();

  // 메뉴로 넘어온 페이지: 작은 채로 시작해서(_includes/tab-bar.html의 짧은 스크립트) 커지고, 움직인 쪽으로 살짝 밀렸다 돌아온다
  var move = null;
  try { move = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (err) {}
  if (move) grow(move.from);
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;    // 뒤로 가기로 돌아왔을 때
    turn = last = pos();
    small(false);
    unfill();
  });
})();
