(function () {
  const $ = id => document.getElementById(id);
  const G = window.ReviewGen;
  const qs = new URLSearchParams(location.search);
  const slug = (qs.get('b') || location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
  const LOCAL_KEY = 'usedReviews:' + slug;
  const LABELS = ['', 'Poor', 'Fair', 'Average', 'Good', 'Excellent'];

  const st = { rating: 0, service: '', aspects: [], staff: '', lang: 'en', biz: null };

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  }
  const digits = s => (s || '').replace(/\D/g, '');
  const waLink = (num, text) => `https://wa.me/${digits(num).length === 10 ? '91' + digits(num) : digits(num)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  const reviewUrl = b => b.googleReviewUrl || (b.placeId ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(b.placeId)}` : '');

  function chip(label, on, onClick, cls = '') {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'chip ' + cls + (on ? ' on' : ''); c.textContent = label;
    c.onclick = onClick; return c;
  }

  function linkBtn(icon, label, href, onClick) {
    const a = document.createElement(href ? 'a' : 'button');
    a.className = 'link';
    if (href) { a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } }
    if (onClick) a.onclick = onClick;
    a.innerHTML = `<span class="ic">${icon}</span><span></span><span class="ar">›</span>`;
    a.children[1].textContent = label;
    return a;
  }

  async function load() {
    if (!slug) return notFound();
    try {
      const r = await fetch('/api/business/' + encodeURIComponent(slug));
      if (!r.ok) return notFound();
      st.biz = await r.json();
      render();
    } catch (e) { notFound(); }
  }
  function notFound() { $('loading').hidden = true; $('notfound').hidden = false; }

  function render() {
    const b = st.biz;
    document.title = b.name + (b.city ? ' – ' + b.city : '');
    if (b.themeColor) document.documentElement.style.setProperty('--brand', b.themeColor);
    $('loading').hidden = true; $('app').hidden = false;
    $('logo').innerHTML = b.logoUrl ? `<img alt="">` : '';
    if (b.logoUrl) $('logo').firstChild.src = b.logoUrl; else $('logo').textContent = b.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    $('bizName').textContent = b.name;
    $('bizCity').textContent = b.city || '';
    $('tagline').textContent = b.tagline || '';

    // Quick appointment -> WhatsApp
    if (b.services?.length && b.whatsapp) {
      $('apptCard').hidden = false;
      b.services.forEach(s => $('apptChips').appendChild(chip(s, false, () => {
        location.href = waLink(b.whatsapp, `Hi ${b.name}, I would like to book an appointment for ${s}.`);
      })));
    }

    // Links
    const L = $('links'), rv = reviewUrl(b);
    if (rv) L.appendChild(linkBtn('⭐', 'Create Your Review', null, () => { $('reviewCard').hidden = false; $('reviewCard').scrollIntoView({ behavior: 'smooth' }); }));
    if (b.instagram) L.appendChild(linkBtn('📸', 'Instagram', b.instagram));
    if (b.phone) L.appendChild(linkBtn('📞', 'Call', 'tel:' + b.phone.replace(/\s/g, '')));
    if (b.whatsapp) L.appendChild(linkBtn('💬', 'WhatsApp', waLink(b.whatsapp)));
    if (b.facebook) L.appendChild(linkBtn('👍', 'Facebook', b.facebook));
    if (b.mapUrl) L.appendChild(linkBtn('📍', 'Location / Map', b.mapUrl));
    if (b.rateCardUrl) L.appendChild(linkBtn('📋', 'View Rate Card', b.rateCardUrl));
    if (b.website) L.appendChild(linkBtn('🌐', 'Website', b.website));
    if (rv) L.appendChild(linkBtn('G', 'Write a Google Review', rv));

    // Bottom bar
    const bb = $('bottombar'); let any = false;
    const add = (ic, t, h) => { const a = document.createElement('a'); a.href = h; if (/^https?:/.test(h)) a.target = '_blank'; a.innerHTML = `<span>${ic}</span>${t}`; bb.appendChild(a); any = true; };
    if (b.phone) add('📞', 'Call', 'tel:' + b.phone.replace(/\s/g, ''));
    if (b.whatsapp) add('💬', 'WhatsApp', waLink(b.whatsapp));
    if (b.mapUrl) add('📍', 'Location', b.mapUrl);
    bb.hidden = !any;

    if (location.hash === '#review' && rv) { $('reviewCard').hidden = false; setTimeout(() => $('reviewCard').scrollIntoView(), 50); }
    buildReviewForm();
  }

  function buildReviewForm() {
    const b = st.biz;
    // stars
    const S = $('stars');
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement('button'); s.type = 'button'; s.className = 'star'; s.textContent = '★';
      s.onclick = () => { st.rating = i; drawStars(); drawAspects(); refresh(); };
      S.appendChild(s);
    }
    // services
    if (b.services?.length) {
      b.services.forEach(s => $('svcChips').appendChild(chip(s, false, e => {
        st.service = st.service === s ? '' : s; toggleSingle($('svcChips'), e.target, !!st.service); refresh();
      })));
    } else $('svcBlock').hidden = true;
    // staff
    if (b.staff?.length) {
      b.staff.forEach(p => $('staffChips').appendChild(chip(p, false, e => {
        st.staff = st.staff === p ? '' : p; toggleSingle($('staffChips'), e.target, !!st.staff); refresh();
      }, 'sm')));
    } else $('staffBlock').hidden = true;
    // numbering
    let k = 2;
    if (!$('svcBlock').hidden) $('svcBlock').querySelector('.n').textContent = k++;
    $('aspN').textContent = k++;
    if (!$('staffBlock').hidden) $('staffN').textContent = k++;
    $('langN').textContent = k++;
    // languages
    G.LANGS.forEach(l => $('langChips').appendChild(chip(l.label, l.id === st.lang, e => {
      st.lang = l.id; toggleSingle($('langChips'), e.target, true); refresh();
    }, 'sm')));
    drawAspects();

    $('newDraft').onclick = () => refresh(true);
    $('draft').oninput = countWords;
    $('copyBtn').onclick = copyAndOpen;
    if (b.whatsapp) $('privateFb').href = waLink(b.whatsapp, `Hi ${b.name}, my feedback: `);
  }

  function toggleSingle(box, el, on) { [...box.children].forEach(c => c.classList.remove('on')); if (on) el.classList.add('on'); }
  function drawStars() {
    [...$('stars').children].forEach((s, i) => s.classList.toggle('on', i < st.rating));
    $('ratingLabel').textContent = st.rating ? `${st.rating}/5 · ${LABELS[st.rating]}` : '';
    $('privateFb').hidden = !(st.rating && st.rating <= 3 && st.biz.whatsapp);
  }
  function drawAspects() {
    const cat = G.CATS[st.biz.category] || G.CATS.generic;
    const low = st.rating && st.rating <= 3;
    $('aspTitle').textContent = low ? 'What can be improved?' : 'What did you like?';
    const box = $('aspChips'); box.innerHTML = '';
    cat.aspects.forEach(k => box.appendChild(chip(G.ASPECTS[k].label, st.aspects.includes(k), e => {
      if (st.aspects.includes(k)) st.aspects = st.aspects.filter(x => x !== k);
      else { if (st.aspects.length >= 3) return toast('Maximum 3 select kari shako'); st.aspects.push(k); }
      e.target.classList.toggle('on', st.aspects.includes(k)); refresh();
    })));
  }

  function localUsed() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch (e) { return []; } }
  function saveLocal(t) { try { const u = localUsed(); u.push(norm(t)); localStorage.setItem(LOCAL_KEY, JSON.stringify(u.slice(-50))); } catch (e) {} }
  const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  let seq = 0, shown = new Set();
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
      const j = await r.json();
      if (j.index >= 0) chosen = cands[j.index];
    } catch (e) { /* offline: use local choice */ }
    if (my !== seq) return;
    shown.add(chosen);
    $('draftEmpty').hidden = true; $('draft').hidden = false; $('draft').value = chosen;
    $('copyBtn').disabled = false; $('newDraft').disabled = false;
    countWords();
  }
  function countWords() { const d = $('draft'); d.style.height = 'auto'; d.style.height = d.scrollHeight + 4 + 'px'; const w = $('draft').value.trim().split(/\s+/).filter(Boolean).length; $('words').textContent = w + ' words'; }

  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(() => fallbackCopy(t));
    fallbackCopy(t); return Promise.resolve();
  }
  function fallbackCopy(t) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove();
  }

  function copyAndOpen() {
    const text = $('draft').value.trim();
    if (!text) return;
    copyText(text);
    const body = JSON.stringify({ action: 'mark', biz: slug, text });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/review', new Blob([body], { type: 'application/json' }))))
      fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
    saveLocal(text);
    toast('✅ Review copy thai gayo! Google ma paste karo');
    const url = reviewUrl(st.biz);
    // open in the same tap (popup blockers allow it only inside the click)
    const w = window.open(url, '_blank');
    if (!w) setTimeout(() => { location.href = url; }, 600);
  }

  load();
})();
