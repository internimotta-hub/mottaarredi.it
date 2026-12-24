// Menu mobile
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.main-nav');

if (toggle && nav) {
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    toggle.textContent = open ? '✕' : '☰';
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  // Si chiude toccando fuori o premendo Esc
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
}

// Modulo contatti — nessun servizio esterno.
// Il modulo compone il messaggio e lo apre in WhatsApp o nel programma di posta del
// visitatore: l'invio parte dal suo dispositivo, il sito non spedisce e non conserva nulla.
// ATTENZIONE: numero WhatsApp ed email sono anche nelle pagine: vanno tenuti allineati.
const form = document.getElementById('contact-form');

if (form) {
  const note = document.getElementById('form-note');
  const viaWhatsApp = document.getElementById('send-whatsapp');
  const viaEmail = document.getElementById('send-email');
  const WHATSAPP = 'https://wa.me/393494525548';
  const EMAIL = 'mailto:internimotta@gmail.com';

  const compose = () => {
    const data = new FormData(form);
    const value = (k) => String(data.get(k) || '').trim();
    const lines = ['Buongiorno, scrivo dal sito mottaarredi.it.', '', 'Nome: ' + value('nome')];
    if (value('telefono')) lines.push('Telefono: ' + value('telefono'));
    if (value('email')) lines.push('Email: ' + value('email'));
    lines.push('', value('messaggio'));
    return lines.join('\n');
  };

  const refresh = () => {
    const text = encodeURIComponent(compose());
    if (viaWhatsApp) viaWhatsApp.href = WHATSAPP + '?text=' + text;
    if (viaEmail) {
      viaEmail.href = EMAIL + '?subject=' + encodeURIComponent('Richiesta dal sito mottaarredi.it') +
        '&body=' + text.replace(/%0A/g, '%0D%0A');
    }
  };

  // Il clic resta un normale clic su un link: prima si controllano i campi, poi si aggiorna il testo.
  const send = (message) => (e) => {
    if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); return; }
    refresh();
    if (note) note.textContent = message;
  };

  form.addEventListener('input', refresh);
  if (viaWhatsApp) viaWhatsApp.addEventListener('click', send('Si è aperto WhatsApp con il messaggio già scritto: per spedirlo premi invio.'));
  if (viaEmail) viaEmail.addEventListener('click', send('Si è aperto il tuo programma di posta con il messaggio già scritto: per spedirlo premi invio.'));
  if (note) note.textContent = 'Il messaggio si apre già scritto in WhatsApp o nel tuo programma di posta: lo invii tu, con un tocco.';
}


// Marca la presenza di JS (il reveal parte solo così: senza JS tutto resta visibile)
document.documentElement.classList.add('js');

// Ombra dell'header allo scroll
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Reveal delicato allo scroll
const revealables = document.querySelectorAll('.step, .card, .gallery figure, .sede, .materials img, .ig-strip a, .svc-list li, .percorso li, .duo figure, .ambiente-text');
revealables.forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 6) * 60 + 'ms';
});
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add('in-view'));
}

// Galleria: le foto si ingrandiscono in una finestra (<dialog> nativo).
// Senza JS o senza <dialog> il link apre semplicemente la foto.
const zoomLinks = Array.from(document.querySelectorAll('a.zoom'));
if (zoomLinks.length && typeof HTMLDialogElement === 'function') {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Fotografia ingrandita');
  box.innerHTML =
    '<button type="button" class="lb-close" aria-label="Chiudi">×</button>' +
    '<button type="button" class="lb-prev" aria-label="Foto precedente">‹</button>' +
    '<figure><img alt=""><figcaption><span class="lb-text"></span><span class="lb-count"></span></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="Foto successiva">›</button>';
  document.body.appendChild(box);

  const big = box.querySelector('img');
  const text = box.querySelector('.lb-text');
  const count = box.querySelector('.lb-count');
  let current = 0;

  const show = (i) => {
    current = (i + zoomLinks.length) % zoomLinks.length;
    const link = zoomLinks[current];
    const caption = link.closest('figure').querySelector('figcaption');
    const photo = link.querySelector('img');
    const label = caption ? caption.textContent : (photo ? photo.alt : '');
    big.src = link.href;
    big.alt = label;
    text.textContent = label;
    count.textContent = (current + 1) + ' / ' + zoomLinks.length;
  };

  zoomLinks.forEach((link, i) => {
    link.addEventListener('click', (e) => { e.preventDefault(); show(i); box.showModal(); });
  });
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  // Clic sullo sfondo (non sulla foto né sui comandi) = chiudi
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.tagName === 'FIGURE') box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  // Scorrimento col dito
  let startX = null;
  box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  box.addEventListener('close', () => zoomLinks[current].focus());
}

// Mappe: Google viene caricato solo quando il visitatore lo chiede.
// Senza JS il pulsante apre Google Maps in una nuova scheda.
document.querySelectorAll('.map-wrap[data-map]').forEach((wrap) => {
  const open = wrap.querySelector('.map-open');
  if (!open) return;
  open.addEventListener('click', (e) => {
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = wrap.dataset.map;
    frame.title = wrap.dataset.title || 'Mappa';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.allowFullscreen = true;
    wrap.replaceChildren(frame);
  });
});

// Contatto a un tocco su telefono: barra in basso con «Chiama» e «WhatsApp».
// «Chiama» apre l'elenco degli show-room; senza <dialog> porta alla pagina contatti.
// ATTENZIONE: se cambiano i numeri, aggiornarli anche qui (oltre che nelle pagine).
const WHATSAPP_URL = 'https://wa.me/393494525548?text=' + encodeURIComponent('Buongiorno, vorrei prenotare una visita in show-room.');
const SHOWROOMS = [
  ['Milano', 'Via Federico Faruffini, 13', '+390245942158', '02 459 421 58'],
  ['Milano', 'Via Correggio, 69', '+393494525548', '349 452 5548'],
  ['Pavia', 'Via Damiano Chiesa, 32', '+39038234313', '0382 343 13'],
];

const contactBar = document.createElement('div');
contactBar.className = 'contact-bar';
contactBar.innerHTML =
  '<a class="cb-call" href="contatti.html">Chiama</a>' +
  '<a class="cb-wa" href="' + WHATSAPP_URL + '" target="_blank" rel="noopener">WhatsApp</a>';
document.body.appendChild(contactBar);
document.body.classList.add('has-contact-bar');

const toggleBar = () => contactBar.classList.toggle('visible', window.scrollY > 320);
window.addEventListener('scroll', toggleBar, { passive: true });
toggleBar();

if (typeof HTMLDialogElement === 'function') {
  const sheet = document.createElement('dialog');
  sheet.className = 'call-sheet';
  sheet.setAttribute('aria-label', 'Chiama lo show-room');
  sheet.innerHTML =
    '<p class="cs-title">Chiama lo show-room</p><ul>' +
    SHOWROOMS.map((s) =>
      '<li><a href="tel:' + s[2] + '"><span class="cs-city">' + s[0] + '</span>' +
      '<span class="cs-addr">' + s[1] + '</span><span class="cs-num">' + s[3] + '</span></a></li>').join('') +
    '</ul><button type="button" class="cs-close">Chiudi</button>';
  document.body.appendChild(sheet);
  contactBar.querySelector('.cb-call').addEventListener('click', (e) => { e.preventDefault(); sheet.showModal(); });
  sheet.querySelector('.cs-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
}
