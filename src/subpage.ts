import { isSoundMuted, playClick, playPop, playSuccess, toggleSoundMute } from './sound';

// ===== SOUND TOGGLE (CRISP SVG) =====
const soundBtn = document.getElementById('sound-toggle-btn');
const soundIcon = document.getElementById('sound-toggle-icon');
const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;

function syncSoundUi(): void {
  if (!soundIcon || !soundBtn) return;
  const m = isSoundMuted();
  soundIcon.innerHTML = m ? ICON_SOUND_OFF : ICON_SOUND_ON;
  soundBtn.style.backgroundColor = m ? '#f2f2f0' : '#ffe900';
  soundBtn.title = m ? 'Unmute sound effects' : 'Mute sound effects';
}
syncSoundUi();
soundBtn?.addEventListener('click', () => {
  toggleSoundMute();
  syncSoundUi();
});

// ===== COPY EMAIL PILL =====
const copyBtn = document.getElementById('copy-email-btn');
const copyDesk = document.getElementById('copy-label-desk');
const copyMob = document.getElementById('copy-label-mob');
copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('hello@shivrajsinh.in');
  } catch {
    // ignore
  }
  copyBtn.classList.add('is-ok');
  playSuccess();
  if (copyDesk) copyDesk.textContent = 'Copied ✓';
  if (copyMob) copyMob.textContent = 'Copied ✓';
  setTimeout(() => {
    copyBtn.classList.remove('is-ok');
    if (copyDesk) copyDesk.textContent = 'Copy';
    if (copyMob) copyMob.textContent = 'Copy email';
  }, 2000);
});

// Click sound on nav links & buttons
document.querySelectorAll<HTMLElement>('.nav-link, .btn-3d').forEach((el) => {
  el.addEventListener('click', () => playClick());
});

// ===== MOBILE MENU DRAWER (< 860px) =====
const mobMenuBtn = document.getElementById('mobile-menu-btn');
const mobMenuDrawer = document.getElementById('mobile-menu-drawer');
if (mobMenuBtn && mobMenuDrawer) {
  const setMobOpen = (open: boolean) => {
    mobMenuDrawer.classList.toggle('is-open', open);
    mobMenuBtn.setAttribute('aria-expanded', String(open));
    const icon = document.getElementById('mobile-menu-icon');
    if (icon) {
      icon.innerHTML = open
        ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
        : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
    }
  };
  mobMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playClick();
    setMobOpen(!mobMenuDrawer.classList.contains('is-open'));
  });
  mobMenuDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      playClick();
      setMobOpen(false);
    });
  });
  document.addEventListener('click', (e) => {
    if (mobMenuDrawer.classList.contains('is-open') && !mobMenuDrawer.contains(e.target as Node) && !mobMenuBtn.contains(e.target as Node)) {
      setMobOpen(false);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMobOpen(false);
  });
}

// ===== CUSTOM TACTILE 3D DESKTOP CURSOR =====
const szCursor = document.getElementById('sz-cursor');
const szCursorPill = document.getElementById('sz-cursor-pill');
if (szCursor && szCursorPill && window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
  let ready = false;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!ready) {
        ready = true;
        document.body.classList.add('has-custom-cursor');
        szCursor.classList.add('is-visible');
      }
      szCursor.style.transform = `translate3d(${e.clientX - 4}px, ${e.clientY - 3}px, 0)`;

      const target = e.target as HTMLElement | null;
      let label = '';
      if (target?.closest('#copy-email-btn')) label = 'Copy ✉';
      else if (target?.closest('.gallery-shot')) label = 'Zoom ✦';
      else if (target?.closest('a[href]')) label = 'Open ↗';
      else if (target?.closest('button')) label = 'Click ✦';

      if (label) {
        szCursorPill.textContent = label;
        szCursorPill.classList.add('is-shown');
      } else {
        szCursorPill.classList.remove('is-shown');
      }
    },
    { passive: true }
  );
  window.addEventListener('pointerdown', () => szCursor.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => szCursor.classList.remove('is-down'), { passive: true });
  document.addEventListener('mouseleave', () => szCursor.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => {
    if (ready) szCursor.classList.add('is-visible');
  });
}

// ===== BULLETPROOF DUAL-DELIVERY CONTACT FORM (/contact) =====
const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
if (contactForm) {
  const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement | null;
  const submitLabel = document.getElementById('submit-label');
  const statusBanner = document.getElementById('form-status-banner');
  const successModal = document.getElementById('contact-success-modal');
  const errorModal = document.getElementById('contact-error-modal');
  const fallbackMailto = document.getElementById('fallback-mailto') as HTMLAnchorElement | null;

  let isSubmitting = false;

  const setBanner = (msg: string, isError = false) => {
    if (!statusBanner) return;
    if (!msg) {
      statusBanner.classList.add('hidden');
      return;
    }
    statusBanner.textContent = msg;
    statusBanner.classList.remove('hidden');
    statusBanner.style.backgroundColor = isError ? '#ffe4ec' : '#eef2ff';
    statusBanner.style.color = isError ? '#9f1239' : '#1e3a8a';
  };

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const fd = new FormData(contactForm);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const service = String(fd.get('service') || 'Website Inquiry').trim();
    const budget = String(fd.get('budget') || 'Not specified').trim();
    const message = String(fd.get('message') || '').trim();

    if (!name || !email || !message) {
      setBanner('Please fill in your name, email, and project details.', true);
      playPop();
      return;
    }

    isSubmitting = true;
    setBanner('Sending your inquiry safely…');
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';

    // Prepare pre-filled mailto backup in case both endpoints are offline
    if (fallbackMailto) {
      const mailSubject = encodeURIComponent(`Portfolio Inquiry (${service}) from ${name}`);
      const mailBody = encodeURIComponent(
        `Hi Shivrajsinh,\n\nName: ${name}\nEmail: ${email}\nProject Type: ${service}\nBudget: ${budget}\n\n${message}`
      );
      fallbackMailto.href = `mailto:hello@shivrajsinh.in?subject=${mailSubject}&body=${mailBody}`;
    }

    let delivered = false;

    // 1. Primary delivery: Web3Forms (single clean FormData POST, verified JSON response)
    try {
      const w3Data = new FormData();
      w3Data.append('access_key', 'af2876db-b6f6-4b09-a0e8-88cb7a2058ed');
      w3Data.append('subject', `New Inquiry (${service}) — ${name}`);
      w3Data.append('from_name', 'Shivrajsinh.in Portfolio');
      w3Data.append('name', name);
      w3Data.append('email', email);
      w3Data.append('service', service);
      w3Data.append('budget', budget);
      w3Data.append('message', message);

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: w3Data,
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json && json.success === true) {
        delivered = true;
      }
    } catch {
      delivered = false;
    }

    // 2. Automatic Fallback: FormSubmit AJAX endpoint if Web3Forms was blocked or errored
    if (!delivered) {
      try {
        const res2 = await fetch('https://formsubmit.co/ajax/hello@shivrajsinh.in', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            service,
            budget,
            message,
            _subject: `New Inquiry (${service}) — ${name}`,
            _template: 'table',
          }),
        });
        const json2 = await res2.json().catch(() => null);
        if (res2.ok && json2 && (json2.success === 'true' || json2.success === true)) {
          delivered = true;
        }
      } catch {
        delivered = false;
      }
    }

    isSubmitting = false;
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = 'Send Inquiry →';
    setBanner('');

    if (delivered) {
      playSuccess();
      contactForm.reset();
      successModal?.classList.remove('hidden');
      successModal?.classList.add('flex');
    } else {
      playPop();
      errorModal?.classList.remove('hidden');
      errorModal?.classList.add('flex');
    }
  });

  document.getElementById('close-success-modal')?.addEventListener('click', () => {
    playClick();
    successModal?.classList.add('hidden');
    successModal?.classList.remove('flex');
  });
  document.getElementById('close-error-modal')?.addEventListener('click', () => {
    playClick();
    errorModal?.classList.add('hidden');
    errorModal?.classList.remove('flex');
  });
}

// ===== GALLERY LIGHTBOX (/gallery) =====
const lightbox = document.getElementById('gallery-lightbox');
const lightboxImg = document.getElementById('gallery-lightbox-img') as HTMLImageElement | null;
const lightboxCaption = document.getElementById('gallery-lightbox-caption');
if (lightbox && lightboxImg) {
  document.querySelectorAll<HTMLElement>('.gallery-shot').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (!img) return;
      playPop();
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) lightboxCaption.textContent = img.alt;
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
    });
  });

  const closeLb = () => {
    playClick();
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  };
  document.getElementById('close-lightbox')?.addEventListener('click', closeLb);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLb();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) closeLb();
  });
}
