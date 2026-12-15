document.addEventListener('DOMContentLoaded', () => {
  const panels = [...document.querySelectorAll('.panel')];
  const counter = document.getElementById('panel-counter');
  const progress = document.getElementById('progress-bar');
  const previous = document.getElementById('prev-panel');
  const next = document.getElementById('next-panel');
  const music = document.getElementById('background-music');
  const soundToggle = document.getElementById('sound-toggle');
  const surpriseVideo = document.getElementById('surprise-video');
  const surprisePlaceholder = document.getElementById('video-placeholder');
  const surpriseLaunch = document.getElementById('video-launch');
  const videoNote = document.getElementById('video-note');
  const playTrackerEndpoint = 'https://script.google.com/macros/s/AKfycbyWgGRNYP7hcvm0RB5-De-rJxi1KHM9FOP1gQa360Q7IN_d8tXqMW2CMy_MtlVwuUrS/exec';
  let current = 0;
  const counted = new WeakSet();
  let introRevealScheduled = false;

  const revealIntro = () => {
    if (introRevealScheduled || !panels[0]) return;
    introRevealScheduled = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      panels[0].classList.add('is-visible');
    }));
  };

  const recordVideoPlay = () => {
    if (!playTrackerEndpoint) return;

    const target = `play-tracker-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const frame = document.createElement('iframe');
    frame.name = target;
    frame.hidden = true;
    frame.setAttribute('aria-hidden', 'true');

    const form = document.createElement('form');
    form.action = playTrackerEndpoint;
    form.method = 'POST';
    form.target = target;
    form.hidden = true;
    [['event', 'play'], ['video', 'surprise-2026']].forEach(([name, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.append(frame, form);
    form.submit();
    window.setTimeout(() => { frame.remove(); form.remove(); }, 10000);
  };

  const animateCount = (element, duration = 2300) => new Promise((resolve) => {
    const target = Number(element.dataset.target);
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString('pt-BR');
      if (progress < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });

  const staggerSelector = [
    '.section-meta span', '.eyebrow', 'h1', 'h2', 'p', '.primary-link',
    '.hero-index', '.hero-sticker', '.count-up', '.music-count small',
    '.orbit-core span', '.orbit-tag', '.expression-side span', '.ticket-label',
    '.ticket-bottom', '.ticket-stamp', '.perfect-stamp', '.perfect-footer',
    '.bubble', '.badge-row span', '.trip-count > *', '.travel-footnote',
    '.pin', '.map-plane', '.doodle', '.signoff', '.final-year', '.video-placeholder-label',
    '.video-launch', '.video-note', '.replay-button'
  ].join(', ');
  panels.forEach((panel) => {
    const items = panel.querySelectorAll(staggerSelector);
    items.forEach((item, order) => {
      item.classList.add('text-stagger');
      item.style.setProperty('--stagger-delay', `${Math.min(order * 200, 2400)}ms`);
    });
  });

  const showPanel = (index) => {
    current = Math.max(0, Math.min(index, panels.length - 1));
    panels[current].scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateNav = (index) => {
    current = index;
    counter.innerHTML = `${String(index + 1).padStart(2, '0')} <i>/</i> ${String(panels.length).padStart(2, '0')}`;
    progress.style.transform = `scaleX(${(index + 1) / panels.length})`;
    previous.disabled = index === 0;
    next.disabled = index === panels.length - 1;
    panels[index].classList.add('is-current');
    panels[index].querySelectorAll('.count-up').forEach((el) => {
      if (!counted.has(el)) {
        counted.add(el);
        const expressionTotal = panels[index].id === 'expressoes' && el.classList.contains('giant-number');
        const startCount = async () => {
          if (expressionTotal) panels[index].classList.add('is-counting');
          await animateCount(el, expressionTotal ? 3200 : 2300);
          if (expressionTotal) {
            panels[index].classList.remove('is-counting');
            window.setTimeout(() => panels[index].classList.add('count-complete'), 250);
          }
        };
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const delay = reducedMotion ? 0 : Number.parseInt(getComputedStyle(el).getPropertyValue('--stagger-delay'), 10) || 0;
        window.setTimeout(startCount, delay);
      }
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = panels.indexOf(entry.target);
        if (index === 0) revealIntro();
        else entry.target.classList.add('is-visible');
        updateNav(index);
      }
    });
  }, { threshold: 0.58 });
  panels.forEach((panel) => observer.observe(panel));
  revealIntro();
  updateNav(0);

  previous.addEventListener('click', () => showPanel(current - 1));
  next.addEventListener('click', () => showPanel(current + 1));
  document.getElementById('replay-button').addEventListener('click', () => showPanel(0));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      showPanel(current + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      showPanel(current - 1);
    }
  });

  soundToggle.addEventListener('click', async () => {
    if (music.paused) {
      try {
        await music.play();
        soundToggle.setAttribute('aria-pressed', 'true');
        soundToggle.setAttribute('aria-label', 'Desligar música');
        soundToggle.querySelector('.sound-label').textContent = 'Som ligado';
      } catch {
        soundToggle.querySelector('.sound-label').textContent = 'Tente novamente';
      }
    } else {
      music.pause();
      soundToggle.setAttribute('aria-pressed', 'false');
      soundToggle.setAttribute('aria-label', 'Ligar música');
      soundToggle.querySelector('.sound-label').textContent = 'Ativar música';
    }
  });

  surpriseLaunch.addEventListener('click', async () => {
    music.pause();
    soundToggle.setAttribute('aria-pressed', 'false');
    soundToggle.setAttribute('aria-label', 'A trilha está no vídeo');
    soundToggle.querySelector('.sound-label').textContent = 'Som no vídeo';
    surprisePlaceholder.hidden = true;
    videoNote.hidden = true;
    surpriseVideo.hidden = false;
    try {
      await surpriseVideo.play();
    } catch {
      surpriseVideo.focus();
    }
  });

  surpriseVideo.addEventListener('play', () => {
    soundToggle.disabled = true;
    recordVideoPlay();
  });
  const restoreMusicToggle = () => {
    soundToggle.disabled = false;
    soundToggle.setAttribute('aria-pressed', 'false');
    soundToggle.setAttribute('aria-label', 'Ligar música');
    soundToggle.querySelector('.sound-label').textContent = 'Ativar música';
  };
  surpriseVideo.addEventListener('pause', restoreMusicToggle);
  surpriseVideo.addEventListener('ended', restoreMusicToggle);

  music.play().then(() => {
    soundToggle.setAttribute('aria-pressed', 'true');
    soundToggle.setAttribute('aria-label', 'Desligar música');
    soundToggle.querySelector('.sound-label').textContent = 'Som ligado';
  }).catch(() => {
    soundToggle.setAttribute('aria-pressed', 'false');
    soundToggle.setAttribute('aria-label', 'Ligar música');
    soundToggle.querySelector('.sound-label').textContent = 'Ative para ouvir';
  });
});
