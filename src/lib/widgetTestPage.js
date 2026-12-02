
// Builds the standalone HTML for the "Open test page" button: a neutral portfolio-style
// profile for organizations, businesses, technology teams, and startups, with the visitor's
// real Enawga embed snippet installed.
import { getFrameworkSnippets } from './embedFrameworks';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildWidgetTestPage(embedScript) {
  const snippet = String(embedScript || '').trim();
  const position = /data-position\s*=\s*["']bottom-left["']/i.test(snippet) ? 'left' : 'right';
  const side = position;
  const frameworks = getFrameworkSnippets(snippet);
  const frameworksJson = JSON.stringify(frameworks).replace(/</g, '\\u003c'); // safe to place inside a <script>

  const css = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:Inter,'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;color:#28251f;background:#faf9f6;line-height:1.6}
a{color:inherit;text-decoration:none}
.muted{color:#77766f;font-size:14px}
.wrap{max-width:1160px;margin:0 auto;padding:0 26px}
.test-banner{background:#211f1b;color:#eee9df;font-size:13px;text-align:center;padding:9px 16px}
.test-banner b{color:#e6bd78}
header.site{position:sticky;top:0;z-index:50;background:rgba(250,249,246,.94);backdrop-filter:blur(10px);border-bottom:1px solid #e9e6de}
.nav{display:flex;align-items:center;justify-content:space-between;height:72px}
.brand{display:flex;align-items:center;gap:11px;font-weight:800;font-size:19px;letter-spacing:-.03em}
.brand-mark{width:34px;height:34px;border-radius:11px;background:linear-gradient(145deg,#393a32,#a18b62);display:grid;place-items:center;color:#fff;font-size:15px}
.nav ul{display:flex;gap:28px;list-style:none;font-size:14px;font-weight:550;color:#55534c}
.nav ul a:hover{color:#987b4e}
.nav-note{font-size:12px;color:#77766f;border:1px solid #e3dfd5;border-radius:999px;padding:7px 12px;background:#fff}
.hero{padding-top:76px;padding-bottom:66px}
.hero-grid{display:grid;grid-template-columns:1.04fr .96fr;gap:64px;align-items:center}
.eyebrow{display:inline-block;font-size:12px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:#8b7045;background:#f0eadf;border-radius:999px;padding:7px 12px}
.hero h1{font-size:clamp(38px,5vw,58px);line-height:1.08;letter-spacing:-.045em;margin:20px 0 18px;max-width:650px}
.hero p.lead{font-size:18px;color:#66635b;max-width:570px}
.hero-meta{display:flex;gap:22px;flex-wrap:wrap;margin-top:27px;color:#68665e;font-size:13px}
.hero-meta span{display:flex;align-items:center;gap:7px}
.hero-meta i{width:7px;height:7px;border-radius:50%;background:#a48b5e;display:inline-block}
.hero-art{min-height:390px;border-radius:28px;background:linear-gradient(145deg,#ded8c9,#b9b09c 48%,#777969);position:relative;overflow:hidden;box-shadow:0 26px 60px rgba(44,39,29,.13);padding:28px;display:flex;align-items:end}
.hero-art:before,.hero-art:after{content:'';position:absolute;border:1px solid rgba(255,255,255,.42);border-radius:50%;width:340px;height:340px;top:-105px;right:-55px}
.hero-art:after{width:230px;height:230px;top:-48px;right:0}
.art-panel{position:relative;z-index:1;background:rgba(250,249,246,.88);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.65);border-radius:18px;padding:22px;width:min(100%,330px)}
.art-panel small{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#81765f;font-weight:700}
.art-panel strong{display:block;font-size:23px;line-height:1.2;margin:9px 0}
.art-panel p{font-size:13px;color:#6d6a61}
.art-symbol{position:absolute;right:34px;top:38px;font-size:108px;color:rgba(255,255,255,.72);font-weight:200;line-height:1}
section{padding:62px 0}
.section-head{display:flex;align-items:end;justify-content:space-between;margin-bottom:30px;gap:16px}
.section-head h2{font-size:32px;letter-spacing:-.035em;line-height:1.15}
.section-head p{max-width:480px}
.profile-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.profile-card{background:#fff;border:1px solid #e9e6de;border-radius:18px;padding:23px;min-height:210px}
.profile-card .card-icon{width:43px;height:43px;border-radius:13px;background:#f0ede5;display:grid;place-items:center;font-size:20px;margin-bottom:19px}
.profile-card h3{font-size:17px;margin-bottom:7px}
.profile-card p{font-size:14px;color:#77746b}
.profile-card .type{display:inline-block;margin-top:16px;color:#8b7045;font-size:11px;font-weight:750;letter-spacing:.08em;text-transform:uppercase}
.about{background:#f0eee8;border-top:1px solid #e7e3d9;border-bottom:1px solid #e7e3d9}
.about-grid{display:grid;grid-template-columns:.8fr 1.2fr;gap:70px;align-items:start}
.about h2{font-size:34px;line-height:1.15;letter-spacing:-.035em}
.about-copy p{color:#66635b;margin-bottom:15px}
.values{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:34px}
.value{border-top:1px solid #d7d1c4;padding-top:15px}
.value strong{display:block;font-size:14px;margin-bottom:5px}
.value span{font-size:13px;color:#77746b}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.stat{background:#fff;border:1px solid #e9e6de;border-radius:16px;padding:22px}
.stat strong{display:block;font-size:28px;letter-spacing:-.04em}
.stat span{font-size:13px;color:#77746b}
.capabilities{background:#fff}
.capability-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.capability{display:flex;gap:15px;padding:19px;border:1px solid #e9e6de;border-radius:16px}
.capability .ico{flex:0 0 40px;height:40px;border-radius:12px;background:#f0ede5;display:grid;place-items:center;font-size:18px}
.capability h3{font-size:15px;margin-bottom:4px}
.capability p{font-size:13px;color:#77746b}
.quote-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.quote{background:#fff;border:1px solid #e9e6de;border-radius:18px;padding:23px}
.quote p{font-size:15px;color:#56534c;margin-bottom:16px}
.quote .source{font-size:12px;color:#8b7045;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.contact-band{background:#292820;color:#f5f1e8;border-radius:26px;padding:42px;display:flex;align-items:center;justify-content:space-between;gap:28px;flex-wrap:wrap}
.contact-band h2{font-size:29px;letter-spacing:-.03em;margin-bottom:7px}
.contact-band p{color:#c8c3b7;font-size:14px;max-width:580px}
.contact-label{border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:10px 15px;font-size:12px;color:#e8d8b8;white-space:nowrap}
footer.site{border-top:1px solid #e9e6de;margin-top:28px;padding:34px 0;font-size:13px;color:#77746b}
footer.site .cols{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}
footer .foot-brand{color:#292820;font-weight:750;font-size:14px}

/* ---- Install section: kept separate from the sample portfolio profile ---- */
.install{background:#fff;border:2px dashed #c9bea8;border-radius:24px;padding:32px;margin:8px 0 32px}
.install .tag{display:inline-block;background:#806a45;color:#fff;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:5px 12px;margin-bottom:12px}
.install h2{font-size:26px;letter-spacing:-.02em;margin-bottom:8px}
.steps{margin:16px 0 20px 20px;color:#4a4841;font-size:15px}
.steps li{margin-bottom:6px}
.codebox{position:relative;background:#211f1b;border-radius:14px;overflow:hidden}
.codebar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.08);color:#d0c9bb;font-size:12.5px}
.copy{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:12.5px;font-weight:600;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:9px;padding:6px 11px;cursor:pointer}
.copy:hover{background:rgba(255,255,255,.2)}
.copy.done{background:#1f7a4d;border-color:#1f7a4d}
.copy svg{width:15px;height:15px}
.codebox pre{margin:0;padding:16px;overflow:auto;color:#f2eee5;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}
.hint{margin-top:14px;font-size:13.5px;color:#66635b}
.hint code{background:#f0ede5;border-radius:6px;padding:1px 6px;font-size:12.5px}

.fw-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;margin-bottom:2px}
.fw-tab{flex:none;font:inherit;font-size:13px;font-weight:600;color:#6b5a52;background:#fff;border:1px solid #e3d3ca;border-radius:999px;padding:7px 13px;cursor:pointer;white-space:nowrap}
.fw-tab:hover{color:#8b1e3f;border-color:#c9a9b5}
.fw-tab.active{background:#f8e8ed;color:#8b1e3f;border-color:#c9a9b5}
.fw-note{font-size:14px;color:#4a3d37;margin:4px 0 14px}

/* ---- Pointer to the installed chat icon ---- */
.pulse{position:fixed;bottom:20px;${side}:20px;width:56px;height:56px;border-radius:50%;z-index:2000000;pointer-events:none;animation:ring 2s ease-out infinite}
@keyframes ring{0%{box-shadow:0 0 0 0 rgba(139,112,69,.55)}80%,100%{box-shadow:0 0 0 22px rgba(139,112,69,0)}}
.callout{position:fixed;bottom:92px;${side}:16px;max-width:260px;background:#fff;color:#28251f;border:2px solid #8b7045;border-radius:14px;padding:13px 34px 13px 14px;font-size:13.5px;line-height:1.45;box-shadow:0 14px 34px rgba(0,0,0,.2);z-index:2000001}
.callout b{color:#806a45}
.callout:after{content:'';position:absolute;bottom:-9px;${side}:34px;width:14px;height:14px;background:#fff;border-right:2px solid #8b7045;border-bottom:2px solid #8b7045;transform:rotate(45deg)}
.callout button{position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;line-height:1;color:#9a978e;cursor:pointer}
@media(max-width:900px){
  .hero-grid{grid-template-columns:1fr;gap:34px}
  .hero-art{min-height:330px;max-width:650px}
  .profile-grid{grid-template-columns:repeat(2,1fr)}
  .about-grid{grid-template-columns:1fr;gap:25px}
  .stats{grid-template-columns:repeat(2,1fr)}
  .nav ul{display:none}
}
@media(max-width:600px){
  .wrap{padding:0 18px}
  .hero{padding-top:48px}
  .hero h1{font-size:38px}
  .profile-grid,.capability-grid,.quote-grid{grid-template-columns:1fr}
  .values{grid-template-columns:1fr}
  .contact-band{padding:27px}
  .install{padding:20px}
  .section-head{align-items:start;flex-direction:column}
}`;

  const copyIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const checkIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  const body = `
<div class="test-banner">🧪 <b>Enawga widget preview</b> — sample portfolio content representing a range of organizations and businesses.</div>

<header class="site"><div class="wrap nav">
  <a class="brand" href="#top"><span class="brand-mark">◎</span> Organization Profile</a>
  <ul><li><a href="#overview">Overview</a></li><li><a href="#sectors">Sectors</a></li><li><a href="#capabilities">Capabilities</a></li><li><a href="#install">Widget setup</a></li></ul>
  <span class="nav-note">Sample profile · Preview</span>
</div></header>

<main id="top">
  <div class="wrap hero" id="overview"><div class="hero-grid">
    <div>
      <span class="eyebrow">Organizations · Businesses · Innovation</span>
      <h1>A shared space for the people and ideas shaping what comes next.</h1>
      <p class="lead">Explore a broad profile of organizations, growing businesses, technology startups, institutions, and professional teams. This sample brings together the kinds of information a modern organization may share about its work, expertise, and impact.</p>
      <div class="hero-meta"><span><i></i> Multi-sector perspective</span><span><i></i> People and ideas</span><span><i></i> Built for discovery</span></div>
    </div>
    <div class="hero-art" aria-label="Abstract illustration representing connected organizations">
      <div class="art-symbol" aria-hidden="true">✳</div>
      <div class="art-panel"><small>Collective profile</small><strong>Different missions.<br>Shared momentum.</strong><p>A snapshot of the teams, institutions, and ventures contributing to a connected ecosystem.</p></div>
    </div>
  </div></div>

  <section id="sectors"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">A broad ecosystem</span><h2 style="margin-top:10px">Many kinds of organizations</h2></div><p class="muted">Illustrative categories rather than a profile for one specific company or shop.</p></div>
    <div class="profile-grid">
      <article class="profile-card"><div class="card-icon">🏢</div><h3>Established businesses</h3><p>Companies across professional services, trade, finance, logistics, manufacturing, and other industries.</p><span class="type">Business</span></article>
      <article class="profile-card"><div class="card-icon">🚀</div><h3>Technology startups</h3><p>Emerging ventures building digital products, software platforms, new tools, and technology-enabled services.</p><span class="type">Innovation</span></article>
      <article class="profile-card"><div class="card-icon">🏛️</div><h3>Institutions</h3><p>Universities, research groups, public institutions, and knowledge-focused organizations.</p><span class="type">Institution</span></article>
      <article class="profile-card"><div class="card-icon">🤝</div><h3>Nonprofits and NGOs</h3><p>Mission-driven teams working across community development, education, health, and social impact.</p><span class="type">Social impact</span></article>
      <article class="profile-card"><div class="card-icon">🧩</div><h3>Professional organizations</h3><p>Associations, networks, consulting groups, and specialist teams sharing expertise and resources.</p><span class="type">Professional</span></article>
      <article class="profile-card"><div class="card-icon">🌱</div><h3>Growing enterprises</h3><p>Small and medium-sized organizations developing their operations, teams, services, and reach.</p><span class="type">Enterprise</span></article>
    </div>
  </div></section>

  <section class="about"><div class="wrap about-grid">
    <div><span class="eyebrow">Profile overview</span><h2 style="margin-top:14px">A profile, not a storefront.</h2></div>
    <div class="about-copy"><p>This page is designed as a general organizational profile. It presents an overview of purpose, sectors, capabilities, and working principles instead of product listings, shopping actions, bookings, or customer transactions.</p><p>Real organizations can adapt this structure to introduce their mission, explain what they do, highlight areas of expertise, and make useful information easier for visitors and stakeholders to find.</p>
      <div class="values">
        <div class="value"><strong>Purpose</strong><span>Make the mission and direction clear.</span></div>
        <div class="value"><strong>Expertise</strong><span>Show capabilities and areas of work.</span></div>
        <div class="value"><strong>Transparency</strong><span>Share useful, accessible information.</span></div>
      </div>
    </div>
  </div></section>

  <section><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">At a glance</span><h2 style="margin-top:10px">An organizational snapshot</h2></div><p class="muted">Example profile indicators. Figures are intentionally descriptive placeholders, not claims about a real organization.</p></div>
    <div class="stats">
      <div class="stat"><strong>Multi</strong><span>Industries and sectors</span></div>
      <div class="stat"><strong>Local</strong><span>Communities and markets</span></div>
      <div class="stat"><strong>Digital</strong><span>Tools and capabilities</span></div>
      <div class="stat"><strong>People</strong><span>Teams and partnerships</span></div>
    </div>
  </div></section>

  <section class="capabilities" id="capabilities"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Areas of work</span><h2 style="margin-top:10px">Capabilities across sectors</h2></div><p class="muted">A flexible set of examples that can apply to companies, institutions, startups, and other organizations.</p></div>
    <div class="capability-grid">
      <div class="capability"><div class="ico">💻</div><div><h3>Digital transformation</h3><p>Technology adoption, software development, automation, and digital operations.</p></div></div>
      <div class="capability"><div class="ico">📊</div><div><h3>Research and insights</h3><p>Analysis, planning, evaluation, and evidence-informed decision-making.</p></div></div>
      <div class="capability"><div class="ico">🌍</div><div><h3>Community and partnerships</h3><p>Collaboration with customers, partners, communities, and stakeholders.</p></div></div>
      <div class="capability"><div class="ico">⚙️</div><div><h3>Operations and services</h3><p>Organizational processes, service delivery, project coordination, and support.</p></div></div>
      <div class="capability"><div class="ico">🎓</div><div><h3>Learning and development</h3><p>Training, knowledge sharing, capacity building, and professional development.</p></div></div>
      <div class="capability"><div class="ico">🔬</div><div><h3>Product and innovation</h3><p>Experimentation, product design, emerging ideas, and continuous improvement.</p></div></div>
    </div>
  </div></section>

  <section><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Guiding principles</span><h2 style="margin-top:10px">How organizations create value</h2></div></div>
    <div class="quote-grid">
      <div class="quote"><p>“Strong organizations make their work understandable. Clear information helps people discover what a team does, how it works, and where its expertise lies.”</p><span class="source">Clarity and communication</span></div>
      <div class="quote"><p>“Progress is rarely built alone. Partnerships, shared knowledge, and thoughtful collaboration help ideas grow into meaningful outcomes.”</p><span class="source">Collaboration and impact</span></div>
    </div>
  </div></section>

  <section><div class="wrap"><div class="contact-band">
    <div><h2>Information that brings people closer.</h2><p>A well-organized profile helps visitors understand an organization, explore its work, and find answers to common questions.</p></div>
    <span class="contact-label">Organization profile preview</span>
  </div></div></section>

  <section id="install"><div class="wrap">
    <div class="install">
      <span class="tag">Your Enawga widget</span>
      <h2>See how the assistant fits into an organization profile</h2>
      <p class="muted" style="font-size:15px">The chat bubble in the corner of this page is loaded by the snippet below. Visitors can use it to ask about the organization, its work, capabilities, and other information made available to the assistant.</p>
      <ol class="steps">
        <li>Choose the framework your site is built with, then copy the snippet.</li>
        <li>Add it to your app as described under the tabs.</li>
        <li>Run or publish your site, then look for the round chat icon in the <b>bottom-${position}</b> corner.</li>
      </ol>
      <div class="fw-tabs" id="fw-tabs" role="tablist" aria-label="Framework"></div>
      <p class="fw-note" id="fw-note">${esc(frameworks[0].note)}</p>
      <div class="codebox">
        <div class="codebar"><span id="fw-file">${esc(frameworks[0].file)}</span>
          <button class="copy" id="copy-btn" type="button" data-copy-icon='${esc(copyIcon)}' data-check-icon='${esc(checkIcon)}'>${copyIcon}<span>Copy</span></button>
        </div>
        <pre id="snippet">${esc(frameworks[0].code)}</pre>
      </div>
  </div></section>
</main>

<footer class="site"><div class="wrap cols">
  <div><span class="foot-brand">Organization Profile</span><br>Multi-sector sample · Preview content only</div>
  <div>Overview · Sectors · Capabilities · Principles · Widget setup</div>
</div></footer>

<div class="pulse" aria-hidden="true"></div>
<div class="callout" id="callout"><button type="button" id="callout-close" aria-label="Dismiss">×</button><b>Your chat icon is here.</b> Visitors can open the assistant to ask questions about the information on this profile.</div>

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
  var FRAMEWORKS = ${frameworksJson};
  var tabs = document.getElementById('fw-tabs');
  var pre = document.getElementById('snippet');
  function select(id) {
    FRAMEWORKS.forEach(function (f) {
      if (f.id !== id) return;
      pre.textContent = f.code;
      document.getElementById('fw-file').textContent = f.file;
      document.getElementById('fw-note').textContent = f.note;
    });
    Array.prototype.forEach.call(tabs.children, function (b) {
      var on = b.getAttribute('data-id') === id;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    btn.classList.remove('done'); btn.innerHTML = copyIcon + '<span>Copy</span>';
  }
  if (FRAMEWORKS.length > 1) {
    FRAMEWORKS.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'fw-tab'; b.setAttribute('role', 'tab');
      b.setAttribute('data-id', f.id); b.textContent = f.label;
      b.addEventListener('click', function () { select(f.id); });
      tabs.appendChild(b);
    });
    select(FRAMEWORKS[0].id);
  } else { tabs.style.display = 'none'; }
  document.getElementById('callout-close').addEventListener('click', function () {
    document.getElementById('callout').style.display = 'none';
  });
})();
</script>`;

  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Organization Profile — Enawga widget preview</title>' +
    `<style>${css}</style></head><body>${body}</body></html>`
  );
}