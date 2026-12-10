(function () {
  'use strict';
  var ID = 'G-2BDHS5G45L', KEY = 'kensho_analytics_consent', loaded = false, added = false, banner = null;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // 同意があるまでは、保存も送信も許可しない（既定は全て拒否）。
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function clip(v) { return String(v == null ? '' : v).slice(0, 100); }
  function referrerOrigin() { try { return document.referrer ? new URL(document.referrer).origin : ''; } catch (e) { return ''; } }
  function status() {
    var el = document.getElementById('consent-status'), v = read();
    if (el) el.textContent = v === 'granted' ? '同意しています' : v === 'denied' ? '同意していません' : '未選択（計測していません）';
  }
  function enable() {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + ID] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    // 広告・Google シグナルは無効。URL は検索文字列やハッシュを除いた形だけを送る。
    // page_view は config が1回だけ送る。送る URL は検索文字列・ハッシュを除き、参照元はドメインだけにする。
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: 15552000, cookie_flags: 'SameSite=Lax;Secure',
      page_location: location.origin + location.pathname, page_title: clip(document.title), page_referrer: referrerOrigin() });
    if (!added) {
      added = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
      document.head.appendChild(s);
    }
  }
  function disable() {
    window['ga-disable-' + ID] = true;
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    loaded = false;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax; Secure';
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + location.hostname + '; SameSite=Lax; Secure';
      }
    });
  }
  function choose(value) {
    write(value);
    if (value === 'granted') enable(); else disable();
    if (banner) banner.hidden = true;
    status();
  }
  function button(label, cls, value) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label; if (cls) b.className = cls;
    b.addEventListener('click', function () { choose(value); });
    return b;
  }
  function show() {
    if (banner) { banner.hidden = false; return; }
    banner = document.createElement('div');
    banner.id = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'アクセス解析について');
    var p = document.createElement('p');
    p.textContent = '利用状況の把握のため、Google アナリティクス（Cookie を使用）でアクセス解析を行います。氏名・住所などの個人情報は送信しません。同意しない場合は計測しません。 ';
    var a = document.createElement('a');
    a.href = 'privacy.html'; a.textContent = '詳しく見る';
    p.appendChild(a);
    var row = document.createElement('div');
    row.className = 'btns';
    row.appendChild(button('同意しない', '', 'denied'));
    row.appendChild(button('同意する', 'ok', 'granted'));
    banner.appendChild(p); banner.appendChild(row);
    document.body.appendChild(banner);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!loaded || !t || !t.closest) return;
    var link = t.closest('a.go');
    if (link) {
      // 送るのは、一覧に公開している懸賞の情報（賞品名・条件・締切の日付・リンク先のドメイン）だけ。URL 全体は送らない。
      gtag('event', 'apply_click', {
        campaign_title: clip(link.dataset.t), prize_name: clip(link.dataset.p), condition_main: clip(link.dataset.c),
        conditions_all: clip(link.dataset.a), purchase_type: clip(link.dataset.b), link_kind: clip(link.dataset.k),
        source_site: clip(link.dataset.s), link_domain: clip(link.hostname), closes_date: clip(link.dataset.d)
      });
      return;
    }
    var btn = t.closest('button[data-act]');
    if (btn) gtag('event', 'filter_use', { filter_name: clip(btn.dataset.act) });
  }, true);
  var open = document.getElementById('consent-open');
  if (open) open.addEventListener('click', function () { show(); });
  var saved = read();
  if (saved === 'granted') enable(); else if (saved === null) show();
  status();
})();