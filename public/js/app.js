(function () {
  const $ = id => document.getElementById(id);
  const G = window.ReviewGen;
  const qs = new URLSearchParams(location.search);
  const slug = (qs.get('b') || location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
  const LOCAL_KEY = 'usedReviews:' + slug;
  const LABELS = ['', 'POOR', 'FAIR', 'AVERAGE', 'GOOD', 'EXCELLENT'];
  const st = { rating: 0, service: '', aspects: [], staff: '', lang: 'en', biz: null };

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800);
  }
  const digits = s => (s || '').replace(/\D/g, '');
  const waLink = (num, text) => { const d = digits(num); return `https://wa.me/${d.length === 10 ? '91' + d : d}${text ? '?text=' + encodeURIComponent(text) : ''}`; };
  const telLink = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
  const reviewUrl = b => b.googleReviewUrl || (b.placeId ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(b.placeId)}` : '');
  const initials = n => n.split(/\s+/).filter(w => /^[a-z0-9]/i.test(w) && !/^the$/i.test(w)).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function chip(label, on, onClick, cls = '') {
    const c = el('button', 'chip ' + cls + (on ? ' on' : ''), label); c.type = 'button'; c.onclick = onClick; return c;
  }
  const BRAND_ICONS = {whatsapp:'https://cdn.simpleicons.org/whatsapp/25D366',instagram:'https://cdn.simpleicons.org/instagram/E4405F',facebook:'https://cdn.simpleicons.org/facebook/0866FF',google:'https://cdn.simpleicons.org/google/4285F4',maps:'https://cdn.simpleicons.org/googlemaps/4285F4'};
  const BRAND_FALLBACK = {whatsapp:'✆',instagram:'◎',facebook:'f',google:'G',maps:'⌖'};
  function brandMark(name){const src=BRAND_ICONS[name];if(!src)return null;const img=el('img','brand-mark-icon');img.src=src;img.alt=name;img.loading='lazy';img.onerror=()=>img.replaceWith(el('span','brand-fallback',BRAND_FALLBACK[name]||'↗'));return img;}
  function setupThemes(){const key='oneclick-theme:'+slug;const apply=theme=>{if(theme==='brand')document.documentElement.removeAttribute('data-profile-theme');else document.documentElement.dataset.profileTheme=theme;localStorage.setItem(key,theme);};apply(localStorage.getItem(key)||'brand');const trigger=$('themeToggle'),menu=$('themeMenu');if(!trigger||!menu)return;trigger.onclick=()=>{menu.hidden=!menu.hidden;};menu.querySelectorAll('[data-profile-theme]').forEach(btn=>btn.onclick=()=>{apply(btn.dataset.profileTheme);menu.hidden=true;});document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!trigger.contains(e.target))menu.hidden=true;});}
  // Business colour drives the page accent; very dark or invalid colours fall back to ONECLICK orange.
  function setAccent(c) {
    const m = /^#([0-9a-f]{6})$/i.exec((c || '').trim()); if (!m) return;
    const [r, g, bl] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    const lum = .2126 * r + .7152 * g + .0722 * bl; if (lum < .03) return;
    const root = document.documentElement.style;
    root.setProperty('--accent', c); root.setProperty('--on-accent', lum > .4 ? '#141613' : '#ffffff');
  }
  function row(icon, title, sub, href, onClick, hl) {
    const a = el(href ? 'a' : 'button', 'row' + (hl ? ' hl' : ''));
    if (href) { a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } }
    else a.type = 'button';
    if (onClick) a.onclick = onClick;
    const i=el('i'), mark=icon.startsWith('brand:')?brandMark(icon.slice(6)):null; if(mark)i.append(mark);else i.textContent=icon;
    const s=el('span'),b=el('b','',title),sm=el('small','',sub),ar=el('strong','','↗');s.append(b,sm);a.append(i,s,ar);return a;
  }

  async function load() {
    if (!slug) return notFound();
    try {
      const r = await fetch('/api/business/' + encodeURIComponent(slug));
      if (!r.ok) return notFound();
      st.biz = await r.json(); setupThemes(); render();
    } catch (e) { notFound(); }
  }
  function notFound() { $('loading').hidden = true; $('notfound').hidden = false; document.title = 'Not found – ONECLICK'; }

  function openReview() { $('reviewCard').hidden = false; $('reviewCard').scrollIntoView({ behavior: 'smooth' }); }

  function render() {
    const b = st.biz, cat = G.CATS[b.category] || G.CATS.generic, rv = reviewUrl(b);
    document.title = b.name + (b.city ? ' – ' + b.city : '');
    $('loading').hidden = true; $('app').hidden = false;
    setAccent(b.themeColor);
    $('coverChip').textContent = cat.short.toUpperCase();
    if (b.logoUrl) { const img = el('img'); img.alt = b.name + ' logo'; img.onerror = () => { img.remove(); $('logo').textContent = initials(b.name) || '1C'; }; img.src = b.logoUrl; $('logo').appendChild(img); }
    else $('logo').textContent = initials(b.name) || '1C';
    $('bizName').textContent = b.name;
    $('bizMeta').innerHTML = '';
    [b.city, cat.short].filter(Boolean).forEach((t, i) => { if (i) $('bizMeta').append(el('b', '', ' · ')); $('bizMeta').append(t); });
    $('tagline').textContent = b.tagline || '';
    $('tagline').hidden = !b.tagline;

    // primary actions
    const pa = $('primaryActions');
    if (b.whatsapp) { const a=el('a','primary'),ic=brandMark('whatsapp');if(ic)a.append(ic);a.append('WhatsApp');a.href=waLink(b.whatsapp);a.target='_blank';a.rel='noopener';pa.append(a); }
    if (b.phone) { const a = el('a', '', '☏ Call now'); a.href = telLink(b.phone); pa.append(a); }
    pa.hidden = !pa.children.length;

    // numbered sections
    let n = 1; const num = (sec, force) => { if (force || !sec.hidden) sec.querySelector('.num').textContent = String(n++).padStart(2, '0'); };

    if (b.services?.length && b.whatsapp) {
      $('apptCard').hidden = false;
      b.services.forEach(s => $('apptChips').appendChild(chip(s, false, () => {
        location.href = waLink(b.whatsapp, `Hi ${b.name}, I would like to book an appointment for ${s}.`);
      })));
    }
    num($('apptCard'));

    const L = $('links');
    // Order: Rate card, AI Google Review, Instagram, Facebook, Find us, Call, WhatsApp, Website, Google reviews
    const rate = b.rateCardUrl ? row('≡', 'Rate card', 'See services & prices', b.rateCardUrl) : null;
    const ai = rv ? row('brand:google', 'AI Google Review', 'AI draft · 5 languages · 30 sec', null, openReview, true) : null;
    if (rate && ai) { rate.classList.add('tile'); ai.classList.add('tile'); }
    [rate, ai].forEach(r => r && L.append(r));
    if (b.instagram) L.append(row('brand:instagram', 'Instagram', 'Follow along', b.instagram));
    if (b.facebook) L.append(row('brand:facebook', 'Facebook', 'Like our page', b.facebook));
    if (b.mapUrl) L.append(row('brand:maps', 'Find us', 'Get directions', b.mapUrl));
    if (b.phone) L.append(row('☏', 'Call', b.phone, telLink(b.phone)));
    if (b.whatsapp) L.append(row('brand:whatsapp', 'WhatsApp', 'Chat with us', waLink(b.whatsapp)));
    if (b.website) L.append(row('◍', 'Website', 'Visit our site', b.website));
    if (rv) L.append(row('brand:google', 'Google reviews', 'Write directly on Google', rv));
    $('linksCard').hidden = !L.children.length;
    num($('linksCard'));
    if (b.description) { $('about').textContent = b.description; $('aboutCard').hidden = false; }
    num($('aboutCard'));
    if (rv) num($('reviewCard'), true);

    // bottom bar
    const bb = $('bottombar');
    const add=(ic,t,h,fn)=>{const a=el('a');a.href=h||'#';if(/^https?:/.test(h||'')){a.target='_blank';a.rel='noopener';}if(fn)a.onclick=e=>{e.preventDefault();fn();};const span=el('span'),mark=ic.startsWith('brand:')?brandMark(ic.slice(6)):null;if(mark)span.append(mark);else span.textContent=ic;a.append(span,t);bb.append(a);};
    if (rv) add('brand:google', 'AI Review', null, openReview);
    if (b.phone) add('☏', 'Call', telLink(b.phone));
    if (b.whatsapp) add('brand:whatsapp', 'WhatsApp', waLink(b.whatsapp));
    if (b.mapUrl) add('brand:maps', 'Location', b.mapUrl);
    bb.hidden = !bb.children.length;

    if (rv) {
      buildReviewForm();
      if (location.hash === '#review') { $('reviewCard').hidden = false; setTimeout(() => $('reviewCard').scrollIntoView(), 60); }
    }
  }

  function buildReviewForm() {
    const b = st.biz;
    for (let i = 1; i <= 5; i++) {
      const s = el('button', 'star', '★'); s.type = 'button'; s.setAttribute('aria-label', i + ' star');
      s.onclick = () => { st.rating = i; drawStars(); drawAspects(); refresh(); };
      $('stars').appendChild(s);
    }
    if (b.services?.length) b.services.forEach(s => $('svcChips').appendChild(chip(s, false, e => {
      st.service = st.service === s ? '' : s; single($('svcChips'), e.target, !!st.service); refresh();
    })));
    else $('svcBlock').hidden = true;
    if (b.staff?.length) b.staff.forEach(p => $('staffChips').appendChild(chip(p, false, e => {
      st.staff = st.staff === p ? '' : p; single($('staffChips'), e.target, !!st.staff); refresh();
    }, 'sm')));
    else $('staffBlock').hidden = true;
    let k = 2;
    document.querySelectorAll('[data-step]').forEach(s => { const blk = s.closest('#svcBlock,#staffBlock'); if (!blk || !blk.hidden) s.textContent = String(k++).padStart(2, '0'); });
    G.LANGS.forEach(l => $('langChips').appendChild(chip(l.label, l.id === st.lang, e => {
      st.lang = l.id; single($('langChips'), e.target, true); refresh();
    }, 'sm')));
    drawAspects();
    $('newDraft').onclick = () => refresh(true);
    $('draft').oninput = countWords;
    $('copyBtn').onclick = copyAndOpen;
    if (b.whatsapp) { $('privateFb').href = waLink(b.whatsapp, `Hi ${b.name}, my feedback: `); $('privateFb').target = '_blank'; }
  }

  function single(box, target, on) { [...box.children].forEach(c => c.classList.remove('on')); if (on) target.classList.add('on'); }
  function drawStars() {
    [...$('stars').children].forEach((s, i) => s.classList.toggle('on', i < st.rating));
    $('ratingLabel').textContent = st.rating ? `${st.rating}/5 · ${LABELS[st.rating]}` : '';
    $('privateFb').hidden = !(st.rating && st.rating <= 3 && st.biz.whatsapp);
  }
  function drawAspects() {
    const cat = G.CATS[st.biz.category] || G.CATS.generic;
    $('aspTitle').textContent = st.rating && st.rating <= 3 ? 'What can be improved?' : 'What did you like?';
    const box = $('aspChips'); box.innerHTML = '';
    cat.aspects.forEach(k => box.appendChild(chip(G.ASPECTS[k].label, st.aspects.includes(k), e => {
      if (st.aspects.includes(k)) st.aspects = st.aspects.filter(x => x !== k);
      else { if (st.aspects.length >= 3) return toast('You can select up to 3'); st.aspects.push(k); }
      e.target.classList.toggle('on', st.aspects.includes(k)); refresh();
    })));
  }

  const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function localUsed() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; } }
  function saveLocal(t) { try { const u = localUsed(); u.push(norm(t)); localStorage.setItem(LOCAL_KEY, JSON.stringify(u.slice(-50))); } catch (e) {} }

  let seq = 0; const shown = new Set();
  async function refresh(another) {
    if (!st.rating) return;
    const my = ++seq;
    const opts = { lang: st.lang, rating: st.rating, name: st.biz.name, city: st.biz.city, service: st.service, aspects: st.aspects, staff: st.staff };
    const used = new Set(localUsed());
    let cands = G.candidates(opts, 15).filter(t => !used.has(norm(t)));
    if (another) { const fresh = cands.filter(t => !shown.has(t)); if (fresh.length) cands = fresh; }
    if (!cands.length) cands = G.candidates(opts, 5);
    let chosen = cands[0];
    try {
      const r = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'pick', biz: slug, texts: cands }) });
      const j = await r.json(); if (j.index >= 0) chosen = cands[j.index];
    } catch (e) { /* offline: local choice */ }
    if (my !== seq) return;
    shown.add(chosen);
    $('draftEmpty').hidden = true; $('draft').hidden = false; $('draft').value = chosen;
    $('copyBtn').disabled = false; $('newDraft').disabled = false;
    countWords();
  }
  function countWords() {
    const d = $('draft'); d.style.height = 'auto'; d.style.height = d.scrollHeight + 4 + 'px';
    $('words').textContent = d.value.trim().split(/\s+/).filter(Boolean).length + ' WORDS';
  }

  function fallbackCopy(t) {
    const ta = el('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
  }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(() => fallbackCopy(t));
    fallbackCopy(t);
  }
  function copyAndOpen() {
    const text = $('draft').value.trim(); if (!text) return;
    copyText(text);
    const body = JSON.stringify({ action: 'mark', biz: slug, text });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/review', new Blob([body], { type: 'application/json' }))))
      fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
    saveLocal(text);
    toast('✓ Review copied! Paste it on Google');
    const url = reviewUrl(st.biz);
    const w = window.open(url, '_blank');
    if (!w) setTimeout(() => { location.href = url; }, 600);
  }

  load();
})();
