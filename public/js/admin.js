(function () {
  const $ = id => document.getElementById(id);
  const G = window.ReviewGen;
  let KEY = sessionStorage.getItem('adminKey') || '';
  let data = [];
  let editing = null;
  const SWATCHES = ['#20231f', '#ef6b43', '#b77c5b', '#3d5a45', '#2f4b6e', '#7a3e5c'];

  function toast(m, err) { const t = $('toast'); t.textContent = m; t.className = err ? 'err show' : 'show'; clearTimeout(t._h); t._h = setTimeout(() => t.className = '', 2800); }
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => String(n || '').split(/\s+/).filter(w => /^[a-z0-9]/i.test(w) && !/^the$/i.test(w)).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '1C';
  const cat = c => G.CATS[c] || G.CATS.generic;
  const pageUrl = slug => location.origin + '/' + slug;
  const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

  async function api(path, method = 'GET', body) {
    const r = await fetch(path, { method, headers: { 'x-admin-key': KEY, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { logout(); throw new Error('Password khotu che'); }
    if (!r.ok) throw new Error(j.error || 'Error ' + r.status);
    return j;
  }

  // ---------- auth ----------
  $('loginForm').onsubmit = async e => {
    e.preventDefault(); KEY = $('key').value.trim();
    try { await loadClients(); sessionStorage.setItem('adminKey', KEY); showApp(); }
    catch (err) { toast(err.message, true); }
  };
  function showApp() {
    $('loginView').hidden = true; $('tabs').hidden = false; $('logoutBtn').hidden = false; show('clients');
  }
  function logout() {
    KEY = ''; sessionStorage.removeItem('adminKey');
    ['clientsView', 'settingsView', 'tabs', 'logoutBtn'].forEach(id => $(id).hidden = true);
    $('loginView').hidden = false;
  }
  $('logoutBtn').onclick = logout;

  // ---------- tabs ----------
  function show(view) {
    $('clientsView').hidden = view !== 'clients'; $('settingsView').hidden = view !== 'settings';
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.view === view));
    if (view === 'settings') loadSite();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => show(t.dataset.view));

  // ---------- clients ----------
  async function loadClients() { data = (await api('/api/admin/businesses')).businesses || []; renderClients(); }
  function renderClients() {
    const q = $('search').value.trim().toLowerCase();
    $('stTotal').textContent = data.filter(b => b.active !== false).length;
    $('stReviews').textContent = data.reduce((s, b) => s + (b.reviewsThisMonth || 0), 0);
    const list = data.filter(b => [b.name, b.slug, b.city, cat(b.category).short].join(' ').toLowerCase().includes(q));
    const grid = $('grid');
    if (!data.length) {
      grid.innerHTML = `<div class="empty"><h3>No clients yet.</h3><p>Tamaro pehlo client umero — page ane QR 1 minute ma taiyar.</p><br><button class="button button-dark" onclick="document.getElementById('newBtn').click()">Add first client <span>+</span></button></div>`;
      return;
    }
    grid.innerHTML = list.map(b => `
      <article class="card ${b.featured ? 'featured' : ''}">
        <div class="card-art ${cat(b.category).style}">
          <span class="chip-tag ${b.showInPortfolio === false ? 'off' : ''}">${b.showInPortfolio === false ? 'HIDDEN ON SITE' : b.featured ? 'FEATURED' : 'LIVE'}</span>
          <span class="count">★ ${b.reviewsThisMonth || 0} THIS MONTH</span>
          <span class="emblem">${b.logoUrl ? `<img src="${esc(b.logoUrl)}" alt="">` : esc(initials(b.name))}</span>
        </div>
        <div class="card-body">
          <span class="card-cat">${esc(cat(b.category).short.toUpperCase())}${b.city ? ' · ' + esc(b.city.toUpperCase()) : ''}</span>
          <h3>${esc(b.name)}</h3>
          <a class="card-link" href="/${esc(b.slug)}" target="_blank">/${esc(b.slug)} ↗</a>
        </div>
        <div class="card-actions">
          <button data-a="edit" data-s="${esc(b.slug)}">EDIT</button>
          <button data-a="qr" data-s="${esc(b.slug)}">QR</button>
          <a href="/${esc(b.slug)}" target="_blank">OPEN</a>
          <button data-a="del" data-s="${esc(b.slug)}">DELETE</button>
        </div>
      </article>`).join('') || `<div class="empty"><h3>No matches.</h3><p>Biju search try karo.</p></div>`;
  }
  $('search').oninput = renderClients;
  $('grid').onclick = async e => {
    const btn = e.target.closest('button[data-a]'); if (!btn) return;
    const b = data.find(x => x.slug === btn.dataset.s); if (!b) return;
    if (btn.dataset.a === 'edit') openEditor(b);
    if (btn.dataset.a === 'qr') openQr(b);
    if (btn.dataset.a === 'del') {
      if (!confirm(`"${b.name}" delete karvu che? Aa page band thai jase.`)) return;
      try { await api('/api/admin/businesses?slug=' + encodeURIComponent(b.slug), 'DELETE'); toast('Deleted'); loadClients(); }
      catch (err) { toast(err.message, true); }
    }
  };

  // ---------- editor ----------
  Object.entries(G.CATS).forEach(([k, v]) => { const o = document.createElement('option'); o.value = k; o.textContent = v.label; $('cat').appendChild(o); });
  SWATCHES.forEach(c => { const s = document.createElement('span'); s.className = 'swatch'; s.style.background = c; s.onclick = () => $('themeColor').value = c; $('swatches').appendChild(s); });
  const F = $('f');
  F.elements.name.addEventListener('input', () => { if (!editing && !F.elements.slug.dataset.touched) F.elements.slug.value = slugify(F.elements.name.value); updateSlugHint(); });
  F.elements.slug.addEventListener('input', () => { F.elements.slug.dataset.touched = '1'; F.elements.slug.value = F.elements.slug.value.toLowerCase().replace(/[^a-z0-9-]/g, ''); updateSlugHint(); });
  function updateSlugHint() { $('slugHint').innerHTML = `Page: <b>${esc(location.host)}/${esc(F.elements.slug.value || 'slug')}</b>`; }

  function openEditor(b) {
    editing = b || null; F.reset(); delete F.elements.slug.dataset.touched;
    $('drawerKicker').textContent = b ? 'EDIT CLIENT' : 'NEW CLIENT';
    $('drawerTitle').textContent = b ? b.name : 'Create a page';
    if (b) Object.keys(b).forEach(k => {
      const f = F.elements[k]; if (!f || !f.name) return;
      if (f.type === 'checkbox') f.checked = k === 'showInPortfolio' ? b[k] !== false : !!b[k];
      else f.value = Array.isArray(b[k]) ? b[k].join(', ') : (b[k] ?? '');
    });
    if (!F.elements.themeColor.value || F.elements.themeColor.value === '#000000') F.elements.themeColor.value = '#20231f';
    F.elements.slug.readOnly = !!b;
    updateSlugHint();
    $('drawer').hidden = false; $('drawerShade').hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(() => (b ? F.elements.tagline : F.elements.name).focus(), 50);
  }
  function closeEditor() { $('drawer').hidden = true; $('drawerShade').hidden = true; document.body.style.overflow = ''; }
  $('newBtn').onclick = () => openEditor(null);
  [$('drawerX'), $('cancelBtn'), $('drawerShade')].forEach(x => x.onclick = closeEditor);

  F.onsubmit = async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(F).entries());
    body.showInPortfolio = F.elements.showInPortfolio.checked;
    body.featured = F.elements.featured.checked;
    if (!body.name.trim()) return toast('Business name jaruri che', true);
    if (!/^[a-z0-9][a-z0-9-]{1,48}$/.test(body.slug)) return toast('Slug ma fakt a-z, 0-9 ane - (2 akshar thi vadhu)', true);
    if (!body.googleReviewUrl.trim() && !body.placeId.trim()) return toast('Google review link athva Place ID jaruri che', true);
    if (!editing && data.some(x => x.slug === body.slug)) return toast('Aa slug pehlathi vaprayelo che', true);
    $('saveBtn').disabled = true;
    try {
      const r = await api('/api/admin/businesses', 'POST', body);
      toast('Saved ✓'); closeEditor(); await loadClients();
      openQr(data.find(x => x.slug === r.business.slug) || r.business);
    } catch (err) { toast(err.message, true); }
    finally { $('saveBtn').disabled = false; }
  };

  // ---------- QR ----------
  let qrFor = null;
  function openQr(b) {
    qrFor = b;
    const url = pageUrl(b.slug);
    $('standName').textContent = b.name.toUpperCase();
    $('qrTitle').innerHTML = `${esc(b.name)}<br><em>ready to scan.</em>`;
    $('qrLink').textContent = url; $('openPage').href = url;
    $('qrbox').innerHTML = ''; $('qrHidden').innerHTML = '';
    new QRCode($('qrbox'), { text: url, width: 300, height: 300, colorDark: '#151515', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
    new QRCode($('qrHidden'), { text: url, width: 1000, height: 1000, colorDark: '#000000', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H });
    $('qrModal').hidden = false; document.body.style.overflow = 'hidden';
  }
  function closeQr() { $('qrModal').hidden = true; document.body.style.overflow = ''; }
  document.querySelectorAll('#qrModal [data-close]').forEach(x => x.onclick = closeQr);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeQr(); closeEditor(); } });
  $('dlQr').onclick = () => {
    const c = $('qrHidden').querySelector('canvas'), m = 100;
    const out = document.createElement('canvas'); out.width = c.width + m * 2; out.height = c.height + m * 2;
    const x = out.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height); x.drawImage(c, m, m);
    const a = document.createElement('a'); a.href = out.toDataURL('image/png'); a.download = qrFor.slug + '-qr.png'; a.click();
  };
  $('copyLink').onclick = () => { navigator.clipboard?.writeText(pageUrl(qrFor.slug)).then(() => toast('Link copied ✓'), () => toast('Copy na thayu', true)); };

  // ---------- settings ----------
  async function loadSite() {
    try { const s = await (await fetch('/api/site')).json(); ['whatsappNumber', 'email', 'instagram'].forEach(k => $('siteForm').elements[k].value = s[k] || ''); } catch (e) {}
  }
  $('siteForm').onsubmit = async e => {
    e.preventDefault();
    try { await api('/api/admin/site', 'POST', Object.fromEntries(new FormData($('siteForm')).entries())); toast('Settings saved ✓'); }
    catch (err) { toast(err.message, true); }
  };
  $('backupBtn').onclick = async () => {
    try {
      await loadClients();
      const site = await (await fetch('/api/site')).json();
      const clean = data.map(({ reviewsThisMonth, ...b }) => b);
      const blob = new Blob([JSON.stringify({ app: 'oneclick', exportedAt: new Date().toISOString(), site, businesses: clean }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `oneclick-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      toast(`Backup downloaded · ${clean.length} clients`);
    } catch (err) { toast(err.message, true); }
  };
  $('restoreFile').onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    let j; try { j = JSON.parse(await file.text()); } catch (err) { return toast('File valid JSON nathi', true); }
    const list = Array.isArray(j) ? j : j.businesses;
    if (!Array.isArray(list) || !list.length) return toast('File ma koi client nathi', true);
    if (!confirm(`${list.length} clients restore karva che? Same slug vala update thase.`)) return;
    let ok = 0, fail = 0;
    for (const b of list) { try { await api('/api/admin/businesses', 'POST', b); ok++; } catch (err) { fail++; } }
    if (j.site) { try { await api('/api/admin/site', 'POST', j.site); } catch (err) {} }
    toast(`Restored ${ok}${fail ? ` · ${fail} failed` : ''}`, !!fail);
    loadClients(); loadSite();
  };

  // ---------- start ----------
  if (KEY) loadClients().then(showApp).catch(() => logout());
})();
