/*! Dark Sky Hub - Siding Spring fire-danger watch banner (approved by Mark, 9 Dec 2026).
 * Embed (GoDaddy HTML/custom code block):
 *   <div id="sso-closure"></div>
 *   <script src="https://darkskyhub.github.io/sso-closure/sso-closure-banner.js" defer><\/script>
 * Reads status.json next to this script (or data-src="..."). Shows a yellow "watch" banner only
 * when state is "watch" and at least one listed date is today or later (Sydney time) and the
 * status has not expired. Anything else (none, errors, stale) shows nothing.
 */
(function () {
  var script = document.currentScript;
  var src = (script && script.getAttribute("data-src")) ||
            (script && script.src ? script.src.replace(/[^\/]*$/, "status.json") : "status.json");
  var TZ = "Australia/Sydney";
  var FB = "https://www.facebook.com/SidingSpringObservatory";

  function sydneyISO(d) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  }
  function nice(iso) {
    var p = iso.split("-");
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12));
    return new Intl.DateTimeFormat("en-AU", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(d);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function joinDates(list) {
    var n = list.map(nice);
    return n.length <= 1 ? n.join("") : n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
  }

  function render(dates) {
    var host = document.getElementById("sso-closure");
    if (!host) { host = document.createElement("div"); host.id = "sso-closure"; document.body.insertBefore(host, document.body.firstChild); }
    var key = "ssoWatchDismissed:" + dates.join(",");
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      '<style>' +
      ':host{display:block}' +
      '.b{box-sizing:border-box;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff6dc;' +
      'background:#2b2208;border-left:6px solid #f2b632;border-bottom:1px solid #f2b632;padding:14px 44px 14px 14px;position:relative}' +
      '.t{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#f7c948;margin:0 0 6px;font-weight:700}' +
      '.dot{width:10px;height:10px;border-radius:50%;background:#f7c948;display:inline-block}' +
      '.m{margin:0}' +
      '.m a{color:#ffd95a;text-decoration:underline;font-weight:600}' +
      '.x{position:absolute;top:6px;right:6px;width:36px;height:36px;border:0;background:none;color:#fff6dc;font-size:24px;line-height:1;cursor:pointer}' +
      '.x:focus-visible,.m a:focus-visible{outline:2px solid #ffd95a;outline-offset:2px}' +
      '</style>' +
      '<div class="b" role="status" aria-live="polite">' +
      '<p class="t"><span class="dot" aria-hidden="true"></span>Fire danger watch</p>' +
      '<p class="m">Extreme fire danger is forecast for ' + esc(joinDates(dates)) +
      '. Siding Spring Observatory may be closed to visitors. Please check the observatory\u2019s official ' +
      '<a href="' + FB + '" target="_blank" rel="noopener">Facebook page</a> before you travel.</p>' +
      '<button class="x" type="button" aria-label="Dismiss">\u00d7</button></div>';
    var btn = root.querySelector(".x");
    if (btn) btn.addEventListener("click", function () {
      try { sessionStorage.setItem(key, "1"); } catch (e) {}
      root.innerHTML = "";
    });
  }

  fetch(src, { cache: "no-store" }).then(function (r) {
    if (!r.ok) throw new Error("status " + r.status);
    return r.json();
  }).then(function (s) {
    if (!s || s.state !== "watch") return;
    var dates = Array.isArray(s.dates) ? s.dates : (s.date ? [s.date] : []);
    var today = sydneyISO(new Date());
    dates = dates.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= today; }).sort();
    if (!dates.length) return;                                           // all forecast days have passed
    if (s.expires && new Date(s.expires).getTime() < Date.now()) return;  // stale status: fail quiet
    render(dates);
  }).catch(function () { /* fail quiet: never show a broken banner */ });
})();
