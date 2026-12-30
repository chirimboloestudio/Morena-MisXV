document.addEventListener('DOMContentLoaded', () => {
  // 1. INGRESO + MÚSICA CON ECUALIZADOR
  const welcomeScreen = document.getElementById('welcome-screen');
  const enterBtn = document.getElementById('enter-btn');
  const music = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const eqBars = document.getElementById('eq-bars');
  const musicLabel = document.getElementById('music-label');

  document.body.classList.add('locked');
  let isPlaying = false;

  const syncAudioUI = () => {
    eqBars.classList.toggle('playing', isPlaying);
    musicLabel.textContent = isPlaying ? 'ON' : 'OFF';
  };

  enterBtn.addEventListener('click', async () => {
    welcomeScreen.classList.add('is-hidden');
    document.body.classList.remove('locked');
    musicToggle.classList.remove('hidden');

    try {
      await music.play();
      isPlaying = true;
    } catch {
      isPlaying = false;
    }
    syncAudioUI();
  });

  musicToggle.addEventListener('click', async () => {
    if (isPlaying) {
      music.pause();
      isPlaying = false;
    } else {
      try {
        await music.play();
        isPlaying = true;
      } catch {
        isPlaying = false;
      }
    }
    syncAudioUI();
  });

  // 2. BARRA DE PROGRESO AL SCROLLEAR
  const progressBar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${pct}%`;
  }, { passive: true });

  // 3. CUENTA REGRESIVA (23 de enero de 2027 - 21:30 hs Argentina)
  const targetDate = new Date('2027-01-23T21:30:00-03:00').getTime();
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  const tickCountdown = () => {
    const diff = targetDate - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = '00';
      return;
    }

    daysEl.textContent = pad(Math.floor(diff / 86400000));
    hoursEl.textContent = pad(Math.floor((diff / 3600000) % 24));
    minutesEl.textContent = pad(Math.floor((diff / 60000) % 60));
    secondsEl.textContent = pad(Math.floor((diff / 1000) % 60));
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);

  // 4. LOOKBOOK + VISOR PANTALLA COMPLETA (LIGHTBOX)
  const cards = Array.from(document.querySelectorAll('.lookbook-card'));
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCounter = document.getElementById('lb-counter');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  const photos = cards.map((card) => card.querySelector('img').getAttribute('src'));
  let currentIdx = 0;

  const renderLightbox = () => {
    lbImg.src = photos[currentIdx];
    lbCounter.textContent = `${currentIdx + 1} / ${photos.length}`;
  };

  const openLightbox = (index) => {
    currentIdx = index;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  };

  const stepLightbox = (dir) => {
    currentIdx = (currentIdx + dir + photos.length) % photos.length;
    renderLightbox();
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => stepLightbox(-1));
  lbNext.addEventListener('click', () => stepLightbox(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  // 5. COPIAR ALIAS (Moree.xvv) CON RESPALDO PARA CELULARES
  const copyBtn = document.getElementById('copy-alias-btn');
  const aliasVal = document.getElementById('alias-value');
  const toast = document.getElementById('toast');

  const showToast = (text) => {
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  };

  copyBtn.addEventListener('click', async () => {
    const alias = aliasVal.textContent.trim();
    let ok = false;

    try {
      await navigator.clipboard.writeText(alias);
      ok = true;
    } catch {
      const temp = document.createElement('textarea');
      temp.value = alias;
      document.body.appendChild(temp);
      temp.select();
      ok = document.execCommand('copy');
      document.body.removeChild(temp);
    }

    if (ok) {
      copyBtn.textContent = '¡Copiado!';
      copyBtn.classList.add('copied');
      showToast(`Alias copiado: ${alias}`);
      setTimeout(() => {
        copyBtn.textContent = 'Copiar';
        copyBtn.classList.remove('copied');
      }, 2000);
    }
  });

  // 6. REVEAL SUAVE AL SCROLLEAR
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  reveals.forEach((el) => io.observe(el));
});