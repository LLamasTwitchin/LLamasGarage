/* Keep links shareable across vehicle profiles, including file:// and offline use. */
(() => {
  const profile = window.activeVehicleProfile;
  const picker = document.getElementById('vehicle-switch');
  const header = document.querySelector('.garage-nav');
  const toggle = document.getElementById('garage-toggle');
  const menu = document.getElementById('garage-sections');
  const quick = document.getElementById('quick-links');
  const caravan = profile.id === 'dodge-grand-caravan-2012';
  const feature = profile.caseLog?.featuredGuide;
  const hasFuses = profile.data.fuses.length > 0;
  const hasRecalls = !!document.querySelector('#recalls.profile-recalls:not([hidden])');
  const byId = id => document.getElementById(id);
  picker.value = profile.id;
  if (!hasFuses) byId('fuses').hidden = true;
  if (!hasRecalls) byId('recalls').hidden = true;
  menu.append(document.querySelector('.a11y-bar'));
  const sections = new Map();
  const href = id => '#vehicle=' + profile.id + (id === 'overview' ? '' : '&section=' + id);
  function add(group, id, label) {
    if (!label || !byId(id)) return;
    const a = document.createElement('a');
    a.className = 'tab';
    a.dataset.scroll = id;
    a.href = href(id);
    a.textContent = label;
    byId('index-' + group).append(a);
    sections.set(id, a);
  }
  add('overview', 'overview', 'Overview');
  add('overview', 'case-log', caravan ? 'Profile notes' : 'Case log');
  add('overview', 'simulator', '3D model');
  add('overview', 'components', 'Components');
  if (hasRecalls) add('overview', 'recalls', 'Recalls');
  add('service', 'guide-content', feature);
  add('service', 'troubleshooting', 'Troubleshooting');
  add('service', 'scan-codes', 'Scan codes');
  if (hasFuses) add('service', 'fuses', 'Fuse lookup');
  if (caravan) {
    add('service', 'map', 'Circuit overview');
    add('service', 'system-diagrams', 'System diagrams');
    add('service', 'walkthroughs', 'Walkthroughs');
    add('library', 'references', 'Owner’s manual & specs');
    add('library', 'mfr-comms', 'Service bulletins');
    add('library', 'quiz', 'Practice quiz');
  }
  add('library', 'learning-hub', 'Learning hub');
  add('library', 'safety', 'Safety');
  add('library', 'sources', 'Sources');
  add('library', 'version-log', 'Version notes');
  const pdf = caravan ? document.querySelector('.reference-card-action') :
    profile.caseLog?.links?.find(link => link.featured || /\.pdf$/i.test(link.href) && link.href.startsWith('./'));
  if (pdf) {
    const a = document.createElement('a');
    a.href = pdf.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'garage-pdf';
    const pdfNames = {
      'dodge-grand-caravan-2012':'TIPM PDF',
      'kia-sorento-2011':'Shift-lock PDF',
      'jeep-grand-cherokee-2004':'Windows PDF'
    };
    a.textContent = (pdfNames[profile.id] || pdf.label) + ' ↗';
    a.title = pdf.label || 'Printable TIPM fuse reference';
    byId('index-library').querySelector('h2').after(a);
  }
  // Keep the essential links visible on phones, with the full index one tap away.
  const primary = caravan ? ['troubleshooting','fuses','simulator','system-diagrams','recalls','walkthroughs'] :
    ['guide-content','case-log','troubleshooting','simulator','fuses','recalls','components'];
  const short = {troubleshooting:'Troubleshoot',fuses:'Fuses','system-diagrams':'Diagrams'};
  primary.filter(id => sections.has(id)).slice(0,6).forEach(id => {
    const link = sections.get(id);
    const copy = link.cloneNode(true);
    copy.removeAttribute('data-scroll');
    copy.className = 'section-copy';
    copy.dataset.jump = id;
    link.replaceWith(copy);
    link.textContent = short[id] || link.textContent;
    quick.append(link);
  });
  for (const a of document.querySelectorAll('a[href^="#"]:not(.tab):not(.section-copy)')) {
    const id = a.hash.slice(1);
    if (sections.has(id)) a.href = href(id);
  }
  function showMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) menu.scrollTop = 0;
  }
  toggle.addEventListener('click', () => showMenu(menu.hidden));
  document.addEventListener('keydown', e => {
    if (!menu.hidden && e.key === 'Escape') {showMenu(false); toggle.focus();}
  });
  for (const event of ['click','focusin']) document.addEventListener(event, e => {
    if (!menu.hidden && !header.contains(e.target)) showMenu(false);
  });
  picker.addEventListener('change', () => {
    if (picker.value !== profile.id) location.hash = 'vehicle=' + picker.value;
  });
  window.addEventListener('pageshow', () => {picker.value = profile.id;});
  function updateHeight() {
    document.documentElement.style.setProperty('--nav-h', header.offsetHeight+'px');
    const zoom = header.getBoundingClientRect().height / header.offsetHeight || 1;
    menu.style.setProperty('--menu-height', Math.floor(innerHeight / zoom)+'px');
  }
  updateHeight();
  new ResizeObserver(updateHeight).observe(header);

  let current;
  function mark(id) {
    if (current === id) return;
    current = id;
    header.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current'));
    sections.get(id)?.setAttribute('aria-current','location');
    menu.querySelector('[data-jump="'+id+'"]')?.setAttribute('aria-current','location');
    const link = sections.get(id);
    toggle.classList.toggle('in-section', id !== 'overview' && !!link && (!quick.contains(link) || !link.offsetWidth));
    toggle.title = 'All sections · ' + (link?.textContent || 'Overview');
  }
  function visit(id, initial = false, title = null) {
    if (!sections.has(id)) id = 'overview';
    showMenu(false);
    const requestedGuide = title || (id === 'guide-content' ? feature : null);
    if (requestedGuide) {
      byId('symptom-search').value = '';
      window.vehicleFuseApi.openGuide(requestedGuide);
      byId('symptoms').scrollLeft = 0;
    }
    mark(id);
    const node = byId(id);
    node.setAttribute('tabindex','-1');
    if (!initial) node.focus({preventScroll:true});
    node.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#vehicle="]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const params = new URLSearchParams(a.hash.slice(1));
    if (params.get('vehicle') !== profile.id) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    visit(params.get('section'));
  });
  function restore(initial) {
    const raw = location.hash.slice(1);
    const params = new URLSearchParams(raw);
    const requested = params.get('vehicle');
    if (requested && requested !== profile.id && [...picker.options].some(o => o.value === requested)) {
      window.scrollTo({top:0,behavior:'instant'});
      location.reload();
      return;
    }
    if (!raw && !caravan) {location.reload();return;}
    // Preserve previously shared Grand Caravan URLs.
    if (raw && !requested && !sections.has(raw)) {
      if (raw.startsWith('walk-')) params.set('section','walkthroughs');
      else if (raw.startsWith('fuse-')) {
        params.set('section','fuses');
        params.set('fuse',raw.slice(5));
      } else if (raw.startsWith('guide-')) {
        params.set('section','troubleshooting');
        try { params.set('guide',decodeURIComponent(raw.slice(6))); }
        catch { return; }
      } else return;
    }
    const id = params.get('section') || (requested ? 'overview' : raw);
    if (params.has('fuse')) {
      const key = params.get('fuse');
      const match = profile.data.fuses.find(f => String(f.manualOnly ? f.cavity : f.n) === key);
      if (match) window.vehicleFuseApi.selectFuse(match.manualOnly ? match.cavity : match.n);
    }
    if (id === 'overview' && initial) mark(id);
    else visit(id, initial, params.get('guide'));
  }
  window.addEventListener('hashchange', () => restore(false));
  restore(true);
  // The fuse list and troubleshooting panel share a row at desktop widths.
  // Preserve the user's explicit choice when both start at the same height.
  let frame;
  function updateCurrent() {
    frame = null;
    const cutoff = header.getBoundingClientRect().bottom + 32;
    let best = 'overview', top = -Infinity;
    for (const id of sections.keys()) {
      if (id === 'guide-content' && (current !== id || byId(id).querySelector('h3')?.textContent !== feature)) continue;
      const node = byId(id);
      if (!node.offsetHeight) continue;
      const y = node.getBoundingClientRect().top;
      if (y <= cutoff && (y > top+1 || Math.abs(top-y)<=1 && id === current)) {
        top = y;
        best = id;
      }
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      best = ['sources','safety','version-log'].includes(current) ? current : 'sources';
    }
    mark(best);
  }
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateCurrent);
  }, {passive:true});
  window.addEventListener('resize', () => {updateHeight();current=null;updateCurrent();});
  byId('symptoms').addEventListener('click', () => mark('troubleshooting'));
})();
