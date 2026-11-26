const pages = [...document.querySelectorAll('[data-page]')];
const pageByAnchor = Object.fromEntries(
  pages.filter(page => page.dataset.page !== 'accueil')
       .map(page => ['galerie-' + page.dataset.page, page.dataset.page])
);
const dialog = document.querySelector('dialog');
const dialogImage = dialog.querySelector('img');
const dialogCaption = dialog.querySelector('figcaption');
const galleryControls = dialog.querySelector('.gallery-controls');
let activePhotos = [];
let activeIndex = 0;

function route(focus = false) {
  const anchor = location.hash.slice(1) || 'accueil';
  const page = pages.find(item => item.dataset.page === (pageByAnchor[anchor] || anchor));
  if (dialog.open) dialog.close();
  if (page) {
    const current = page.dataset.page;
    pages.forEach(item => { item.hidden = item !== page; });
    document.querySelectorAll('nav a').forEach(link => {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = (current === 'accueil' ? '' : page.querySelector('h1').textContent + ' — ') + 'Shoot Your Moment';
    requestAnimationFrame(() => {
      const target = document.getElementById(anchor);
      if (target) target.scrollIntoView();
      else {
        window.scrollTo(0, 0);
        if (focus) page.querySelector('h1').focus({ preventScroll: true });
      }
    });
  } else {
    requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  }
}

window.addEventListener('hashchange', () => route(true));
function showPhoto(index) {
  activeIndex = (index + activePhotos.length) % activePhotos.length;
  const button = activePhotos[activeIndex];
  const original = button.querySelector('img');
  dialogImage.src = original.src;
  dialogImage.alt = original.alt;
  dialogCaption.textContent = button.closest('figure')?.querySelector('strong')?.textContent || '';
}

document.querySelectorAll('.zoom').forEach(button => {
  button.addEventListener('click', () => {
    activePhotos = [...button.closest('[data-page]').querySelectorAll('.zoom')];
    galleryControls.hidden = activePhotos.length === 1;
    showPhoto(activePhotos.indexOf(button));
    dialog.showModal();
  });
});
galleryControls.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => showPhoto(activeIndex + Number(button.dataset.step)));
});
dialog.addEventListener('keydown', event => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (step && activePhotos.length > 1) {
    event.preventDefault();
    showPhoto(activeIndex + step);
  }
});
route();

/* ---- Formulaire de devis ----
   Remplacer VOTRE_ID dans l'attribut action du formulaire (index.html)
   par l'identifiant Formspree (https://formspree.io) pour activer l'envoi. */
const form = document.querySelector('.quote-form');
if (form) {
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (form.website.value) return; // piège à robots
    if (form.action.includes('VOTRE_ID')) {
      status.className = 'form-status err';
      status.textContent = "Formulaire de démonstration : l'envoi n'est pas encore branché.";
      return;
    }
    const button = form.querySelector('button[type=submit]');
    button.disabled = true; status.className = 'form-status'; status.textContent = 'Envoi en cours…';
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.className = 'form-status ok';
      status.textContent = 'Merci, votre demande est bien partie. Réponse sous 48 h.';
    } catch {
      status.className = 'form-status err';
      status.textContent = "L'envoi a échoué. Vous pouvez écrire directement à " + form.dataset.email + '.';
    } finally { button.disabled = false; }
  });
}
