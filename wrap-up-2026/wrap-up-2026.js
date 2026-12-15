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
  let current = 0;
  const counted = new WeakSet();

  const animateCount = (element) => {
    const target = Number(element.dataset.target);
    const duration = 1050;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString('pt-BR');
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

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
        animateCount(el);
        counted.add(el);
      }
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        updateNav(panels.indexOf(entry.target));
      }
    });
  }, { threshold: 0.58 });
  panels.forEach((panel) => observer.observe(panel));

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

  surpriseVideo.addEventListener('play', () => { soundToggle.disabled = true; });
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
