/* REVAÍ pop-up bar (11 Dec 2026): a black bar above the header saying where the pop-up is,
   and a small window with the times when it is pressed. Removes itself after the last day.
   To switch it off before then: on: false, and bump ?v= on the script tag. */
(function () {
  'use strict';
  var CONFIG = {
    on: true,
    end: '2026-12-17T11:00:00+03:00',      // last pop-up session ends; the bar goes away after this
    wide: 'Our first pop-up is at VMX Fitness, Village Market',
    dates: '12, 14, 15 & 17 Dec',
    narrow: 'Pop-up at VMX Fitness',
    title: 'Our pop-up is at VMX Fitness, Village Market, 3rd floor',
    times: [['Sat 12 Dec', '8am – 1pm'], ['Mon 14 Dec', '3 – 8pm'], ['Tue 15 Dec', '3 – 8pm'], ['Thu 17 Dec', '7 – 11am']]
  };
  var qs = new URLSearchParams(location.search);
  if (qs.has('rv-popbar')) CONFIG.on = qs.get('rv-popbar') !== '0';
  if (!CONFIG.on || Date.now() > Date.parse(CONFIG.end)) return;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var css =
  '.rvpb{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:14px;width:100%;min-height:56px;margin:0;padding:10px 16px;box-sizing:border-box;border:0;border-radius:0;background:#0a0a0a;color:#fff;font:400 14px/1.35 Inter,system-ui,sans-serif;letter-spacing:.02em;text-align:center;cursor:pointer;-webkit-font-smoothing:antialiased;-webkit-appearance:none;appearance:none}' +
  '.rvpb .dot{color:#b9b9c2}.rvpb .see{margin-left:8px;font-weight:600;text-decoration:underline;text-underline-offset:3px}' +
  '.rvpb .nw,.rvpb .chev{display:none}' +
  '.rvpb:focus-visible{outline:2px solid #fff;outline-offset:-4px}' +
  '@media(max-width:767px){.rvpb{gap:8px;font-size:13px;letter-spacing:.01em}.rvpb .wd,.rvpb .see{display:none}.rvpb .nw{display:inline}.rvpb .chev{display:block;flex:none}}' +
  '.rvpt-bg{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.55);opacity:0;transition:opacity .3s ease}' +
  '.rvpt-bg.on{opacity:1}' +
  '.rvpt{position:fixed;z-index:201;left:50%;top:50%;width:min(430px,calc(100vw - 48px));box-sizing:border-box;padding:40px 36px 36px;background:#0a0a0a;color:#fff;font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;transform:translate(-50%,-46%);opacity:0;transition:opacity .3s ease,transform .4s cubic-bezier(.16,1,.3,1)}' +
  '.rvpt.on{opacity:1;transform:translate(-50%,-50%)}' +
  '.rvpt h2{margin:0;padding-right:24px;font-size:22px;font-weight:500;line-height:1.3;letter-spacing:0;color:#fff}' +
  '.rvpt ul{list-style:none;margin:24px 0 0;padding:0;border-bottom:1px solid #33333a}' +
  '.rvpt li{display:flex;justify-content:space-between;gap:16px;padding:13px 0;border-top:1px solid #33333a;font-size:15px;line-height:1.4}' +
  '.rvpt li span:last-child{color:#d4d4da}' +
  '.rvpt-x{position:absolute;top:6px;right:6px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;background:transparent;color:#fff;cursor:pointer}' +
  '@media(max-width:767px){.rvpt{left:0;right:0;top:auto;bottom:0;width:100%;padding:40px 24px calc(36px + env(safe-area-inset-bottom));transform:translateY(100%)}.rvpt.on{transform:none}.rvpt h2{font-size:21px;padding-right:28px}.rvpt li{padding:14px 0}}' +
  '@media(prefers-reduced-motion:reduce){.rvpt,.rvpt-bg{transition:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var bar, bg, pop, lastFocus;

  function close() {
    if (!pop) return;
    var p = pop, b = bg;
    pop = bg = null;
    p.classList.remove('on'); b.classList.remove('on');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { p.remove(); b.remove(); }, 420);
    bar.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  function open() {
    if (pop) return;
    lastFocus = document.activeElement;
    bg = document.createElement('div');
    bg.className = 'rvpt-bg';
    bg.addEventListener('click', close);
    pop = document.createElement('div');
    pop.className = 'rvpt';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', 'rvpt-t');
    var rows = CONFIG.times.map(function (t) { return '<li><span>' + esc(t[0]) + '</span><span>' + esc(t[1]) + '</span></li>'; }).join('');
    pop.innerHTML =
      '<button type="button" class="rvpt-x" aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>' +
      '<h2 id="rvpt-t">' + esc(CONFIG.title) + '</h2><ul>' + rows + '</ul>';
    document.body.appendChild(bg);
    document.body.appendChild(pop);
    var x = pop.querySelector('.rvpt-x');
    x.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    bar.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (pop) { bg.classList.add('on'); pop.classList.add('on'); x.focus(); } }); });
  }

  function build() {
    if (document.querySelector('.rvpb')) return;
    bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'rvpb';
    bar.setAttribute('aria-haspopup', 'dialog');
    bar.setAttribute('aria-expanded', 'false');
    bar.innerHTML =
      '<span class="wd">' + esc(CONFIG.wide) + '</span><span class="nw">' + esc(CONFIG.narrow) + '</span>' +
      '<span class="dot" aria-hidden="true">·</span><span>' + esc(CONFIG.dates) + '</span>' +
      '<span class="see">See times</span>' +
      '<svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    bar.addEventListener('click', open);
    document.body.insertBefore(bar, document.body.firstChild);

    /* the site header is fixed at the top; push it below the bar and let it rise as the bar scrolls away */
    var nav = document.getElementById('nav');
    if (nav) {
      var ticking = false;
      var place = function () {
        nav.style.top = Math.max(0, bar.offsetHeight - window.pageYOffset) + 'px';
        ticking = false;
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(place); } }, { passive: true });
      window.addEventListener('resize', place);
      place();
    }
    if (qs.get('rv-popbar') === 'open') open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
