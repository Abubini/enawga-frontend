// Builds the standalone HTML for the "Open test page" button: a believable shop website with the visitor's
// real embed snippet installed, plus a copyable install section and a pointer to where the chat icon sits.

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PRODUCTS = [
  { name: 'Yirgacheffe Natural', note: 'Floral · Blueberry · Honey', price: '$18', from: '#7a3e2b', to: '#c98a5b' },
  { name: 'Sidamo Washed', note: 'Citrus · Jasmine · Cane sugar', price: '$17', from: '#3d5a40', to: '#9bb88a' },
  { name: 'Guji Reserve', note: 'Peach · Bergamot · Silky body', price: '$22', from: '#8b1e3f', to: '#d9798f' },
  { name: 'Harrar Longberry', note: 'Wine · Spice · Dark chocolate', price: '$19', from: '#4a3426', to: '#a47a56' },
];

export function buildWidgetTestPage(embedScript) {
  const snippet = String(embedScript || '').trim();
  const position = /data-position\s*=\s*["']bottom-left["']/i.test(snippet) ? 'left' : 'right';
  const side = position; // 'left' | 'right'

  const productCards = PRODUCTS.map(
    (p) =>
      '<article class="product">' +
      `<div class="product-img" style="background:linear-gradient(135deg,${p.from},${p.to})"><span>☕</span></div>` +
      `<h3>${esc(p.name)}</h3><p class="muted">${esc(p.note)}</p>` +
      `<div class="product-foot"><strong>${esc(p.price)}</strong><button class="btn btn-small" type="button">Add to cart</button></div>` +
      '</article>'
  ).join('');

  const css = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:Inter,'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;color:#2a211d;background:#fffaf6;line-height:1.55}
a{color:inherit;text-decoration:none}
.muted{color:#7b6a62;font-size:14px}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.test-banner{background:#1f1714;color:#f6e9e2;font-size:13px;text-align:center;padding:9px 16px}
.test-banner b{color:#ffb3c6}
header.site{position:sticky;top:0;z-index:50;background:rgba(255,250,246,.92);backdrop-filter:blur(8px);border-bottom:1px solid #eadfd8}
.nav{display:flex;align-items:center;justify-content:space-between;height:68px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:19px;letter-spacing:-.02em}
.brand i{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#8b1e3f,#d9798f);display:inline-block}
.nav ul{display:flex;gap:28px;list-style:none;font-size:14.5px;font-weight:500}
.nav ul a:hover{color:#8b1e3f}
.cart{font-size:14px;font-weight:600;border:1px solid #e3d3ca;border-radius:999px;padding:8px 16px;background:#fff}
.hero{padding-top:72px;padding-bottom:56px}
.hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
.eyebrow{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8b1e3f;background:#f8e8ed;border-radius:999px;padding:6px 12px}
.hero h1{font-size:52px;line-height:1.08;letter-spacing:-.03em;margin:18px 0 16px}
.hero p.lead{font-size:18px;color:#5d4d45;max-width:520px}
.cta{display:flex;gap:12px;margin-top:28px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:600;font-size:15px;border-radius:12px;padding:13px 22px;border:1px solid transparent;cursor:pointer}
.btn-primary{background:#8b1e3f;color:#fff}
.btn-primary:hover{background:#74193a}
.btn-ghost{background:#fff;border-color:#e3d3ca}
.btn-small{font-size:13px;padding:8px 14px;border-radius:9px;background:#2a211d;color:#fff}
.hero-art{aspect-ratio:1/1;border-radius:28px;background:radial-gradient(circle at 30% 25%,#f3c9a5 0,transparent 45%),radial-gradient(circle at 75% 70%,#d9798f 0,transparent 50%),linear-gradient(135deg,#6b2d2d,#2a1a17);position:relative;overflow:hidden;box-shadow:0 30px 60px rgba(60,25,20,.25)}
.hero-art::after{content:'☕';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:120px;opacity:.9}
.stats{display:flex;gap:36px;margin-top:36px}
.stats strong{display:block;font-size:24px}
section{padding:56px 0}
.section-head{display:flex;align-items:end;justify-content:space-between;margin-bottom:28px;gap:16px}
.section-head h2{font-size:32px;letter-spacing:-.02em}
.grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.product{background:#fff;border:1px solid #eadfd8;border-radius:18px;padding:14px;transition:transform .15s,box-shadow .15s}
.product:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(60,25,20,.12)}
.product-img{height:170px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:48px;margin-bottom:14px}
.product h3{font-size:16px;margin-bottom:2px}
.product-foot{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
.features{background:#fff;border-top:1px solid #eadfd8;border-bottom:1px solid #eadfd8}
.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.feature{padding:8px 4px}
.feature .ico{width:44px;height:44px;border-radius:12px;background:#f8e8ed;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:14px}
.feature h3{font-size:17px;margin-bottom:6px}
.quote{background:#fff;border:1px solid #eadfd8;border-radius:18px;padding:22px}
.quote p{font-size:15.5px;margin-bottom:14px}
.who{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600}
.who span{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#8b1e3f,#d9798f);display:inline-block}
.newsletter{background:#2a1a17;color:#fbeee7;border-radius:28px;padding:44px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
.newsletter h2{font-size:28px;margin-bottom:6px}
.newsletter form{display:flex;gap:10px;flex-wrap:wrap}
.newsletter input{font:inherit;padding:13px 16px;border-radius:12px;border:0;min-width:240px}
footer.site{border-top:1px solid #eadfd8;margin-top:24px;padding:36px 0;font-size:14px;color:#7b6a62}
footer.site .cols{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}

/* ---- Install section (the part that is NOT part of the pretend shop) ---- */
.install{background:#fff;border:2px dashed #c9a9b5;border-radius:24px;padding:32px;margin:8px 0 32px}
.install .tag{display:inline-block;background:#8b1e3f;color:#fff;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:5px 12px;margin-bottom:12px}
.install h2{font-size:26px;letter-spacing:-.02em;margin-bottom:8px}
.steps{margin:16px 0 20px 20px;color:#4a3d37;font-size:15px}
.steps li{margin-bottom:6px}
.codebox{position:relative;background:#1f1714;border-radius:14px;overflow:hidden}
.codebar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.08);color:#cdb9b0;font-size:12.5px}
.copy{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:12.5px;font-weight:600;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:9px;padding:6px 11px;cursor:pointer}
.copy:hover{background:rgba(255,255,255,.2)}
.copy.done{background:#1f7a4d;border-color:#1f7a4d}
.copy svg{width:15px;height:15px}
.codebox pre{margin:0;padding:16px;overflow:auto;color:#f6e9e2;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}
.hint{margin-top:14px;font-size:13.5px;color:#5d4d45}
.hint code{background:#f3e9e3;border-radius:6px;padding:1px 6px;font-size:12.5px}

/* ---- Pointer to the chat icon ---- */
.pulse{position:fixed;bottom:20px;${side}:20px;width:56px;height:56px;border-radius:50%;z-index:2000000;pointer-events:none;animation:ring 2s ease-out infinite}
@keyframes ring{0%{box-shadow:0 0 0 0 rgba(139,30,63,.55)}80%,100%{box-shadow:0 0 0 22px rgba(139,30,63,0)}}
.callout{position:fixed;bottom:92px;${side}:16px;max-width:260px;background:#fff;color:#2a211d;border:2px solid #8b1e3f;border-radius:14px;padding:13px 34px 13px 14px;font-size:13.5px;line-height:1.45;box-shadow:0 14px 34px rgba(0,0,0,.2);z-index:2000001}
.callout b{color:#8b1e3f}
.callout::after{content:'';position:absolute;bottom:-9px;${side}:34px;width:14px;height:14px;background:#fff;border-right:2px solid #8b1e3f;border-bottom:2px solid #8b1e3f;transform:rotate(45deg)}
.callout button{position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;line-height:1;color:#9a8880;cursor:pointer}

@media(max-width:900px){
  .hero-grid{grid-template-columns:1fr}
  .hero h1{font-size:38px}
  .grid-4{grid-template-columns:repeat(2,1fr)}
  .grid-3{grid-template-columns:1fr}
  .nav ul{display:none}
  .hero-art{max-width:360px}
}
@media(max-width:480px){.grid-4{grid-template-columns:1fr}.install{padding:20px}.newsletter{padding:26px}}
`;

  const copyIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const checkIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  const body = `
<div class="test-banner">🧪 <b>Enawga widget preview</b> — this is a sample shop with your chat widget installed. Nothing here is a real store.</div>

<header class="site"><div class="wrap nav">
  <a class="brand" href="#top"><i></i>Aurora Coffee</a>
  <ul><li><a href="#shop">Shop</a></li><li><a href="#why">Why Aurora</a></li><li><a href="#reviews">Reviews</a></li><li><a href="#install">Install widget</a></li></ul>
  <span class="cart">🛒 Cart (0)</span>
</div></header>

<main id="top">
  <div class="wrap hero"><div class="hero-grid">
    <div>
      <span class="eyebrow">Single-origin · Roasted this week</span>
      <h1>Ethiopian coffee, roasted fresh and delivered to your door.</h1>
      <p class="lead">Small-batch beans from the birthplace of coffee. Taste the difference of beans roasted within days — not months — of reaching your cup.</p>
      <div class="cta"><a class="btn btn-primary" href="#shop">Shop beans</a><a class="btn btn-ghost" href="#why">How we roast</a></div>
      <div class="stats"><div><strong>4.9★</strong><span class="muted">12,000+ reviews</span></div><div><strong>48h</strong><span class="muted">Roast to ship</span></div><div><strong>Free</strong><span class="muted">Shipping over $35</span></div></div>
    </div>
    <div class="hero-art" aria-hidden="true"></div>
  </div></div>

  <section id="shop"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Best sellers</span><h2 style="margin-top:10px">Our most-loved roasts</h2></div><a class="muted" href="#shop">View all →</a></div>
    <div class="grid-4">${productCards}</div>
  </div></section>

  <section class="features" id="why"><div class="wrap grid-3">
    <div class="feature"><div class="ico">🌱</div><h3>Ethically sourced</h3><p class="muted">We buy directly from cooperatives and pay well above fair-trade prices.</p></div>
    <div class="feature"><div class="ico">🔥</div><h3>Roasted to order</h3><p class="muted">Every bag is roasted after you order, then shipped within 48 hours.</p></div>
    <div class="feature"><div class="ico">💬</div><h3>Help when you need it</h3><p class="muted">Questions about brewing, shipping or orders? Ask our assistant any time, day or night.</p></div>
  </div></section>

  <section id="reviews"><div class="wrap">
    <div class="section-head"><h2>Loved by coffee people</h2></div>
    <div class="grid-3">
      <div class="quote"><p>“The Guji Reserve is unreal. Tastes like peaches and tea — I can't go back to supermarket beans.”</p><div class="who"><span></span>Selam T.</div></div>
      <div class="quote"><p>“Arrived two days after roasting and still smelled amazing. The support chat answered my grind question in seconds.”</p><div class="who"><span></span>Daniel M.</div></div>
      <div class="quote"><p>“Subscribed for my office. Everyone noticed the difference by the second week.”</p><div class="who"><span></span>Hanna K.</div></div>
    </div>
  </div></section>

  <section><div class="wrap">
    <div class="newsletter">
      <div><h2>Get 10% off your first bag</h2><p>Join the list for new roasts and brewing tips. No spam.</p></div>
      <form onsubmit="return false"><input type="email" placeholder="you@example.com" aria-label="Email"><button class="btn btn-primary" type="button">Subscribe</button></form>
    </div>
  </div></section>

  <section id="install"><div class="wrap">
    <div class="install">
      <span class="tag">Your widget</span>
      <h2>Add this chat widget to your own website</h2>
      <p class="muted" style="font-size:15px">The chat bubble in the corner of this page is loaded by the snippet below. Copy it to your site to get the same result.</p>
      <ol class="steps">
        <li>Copy the snippet below.</li>
        <li>Paste it just before the closing <code>&lt;/body&gt;</code> tag of your page (or into your site's “custom code” / footer area).</li>
        <li>Publish, then look for the round chat icon in the <b>bottom-${position}</b> corner.</li>
      </ol>
      <div class="codebox">
        <div class="codebar"><span>HTML snippet</span>
          <button class="copy" id="copy-btn" type="button" data-copy-icon='${esc(copyIcon)}' data-check-icon='${esc(checkIcon)}'>${copyIcon}<span>Copy</span></button>
        </div>
        <pre id="snippet">${esc(snippet)}</pre>
      </div>
      <p class="hint">Want a different look? Edit <code>data-title</code>, <code>data-welcome</code>, <code>data-color</code> and <code>data-position</code> (<code>bottom-right</code> or <code>bottom-left</code>) in the snippet.</p>
    </div>
  </div></section>
</main>

<footer class="site"><div class="wrap cols">
  <div><strong style="color:#2a211d">Aurora Coffee Roasters</strong><br>Addis Ababa · Sample content for preview only</div>
  <div>Shop · Wholesale · Gift cards · Shipping &amp; returns · Contact</div>
</div></footer>

<div class="pulse" aria-hidden="true"></div>
<div class="callout" id="callout"><button type="button" id="callout-close" aria-label="Dismiss">×</button><b>Your chat icon is here.</b> Visitors click it to open the assistant. Try asking it a question!</div>

${snippet}

<script>
(function () {
  var btn = document.getElementById('copy-btn');
  var label = btn.querySelector('span');
  var copyIcon = btn.getAttribute('data-copy-icon');
  var checkIcon = btn.getAttribute('data-check-icon');
  function fallback(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  btn.addEventListener('click', function () {
    var text = document.getElementById('snippet').textContent;
    var done = (navigator.clipboard && window.isSecureContext) ? navigator.clipboard.writeText(text) : fallback(text);
    done.catch(function () { return fallback(text); }).then(function () {
      btn.classList.add('done'); btn.innerHTML = checkIcon + '<span>Copied!</span>';
      setTimeout(function () { btn.classList.remove('done'); btn.innerHTML = copyIcon + '<span>Copy</span>'; }, 1800);
    }, function () { label.textContent = 'Press Ctrl+C'; });
  });
  document.getElementById('callout-close').addEventListener('click', function () {
    document.getElementById('callout').style.display = 'none';
  });
})();
</script>`;

  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Aurora Coffee — Enawga widget preview</title>' +
    `<style>${css}</style></head><body>${body}</body></html>`
  );
}