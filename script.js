document.addEventListener('DOMContentLoaded', () => {
    
    // --- VARIÁVEL GLOBAL PARA CONTROLE ---
    let videoControlSetup = false; 

    // --- FUNÇÃO DE CONTROLE DE ÁUDIO ---
    const setupAudioControl = () => {
        const music = document.getElementById('background-music');
        const playButton = document.getElementById('play-button');

        if (playButton && music) {
            playButton.addEventListener('click', () => {
                music.play().then(() => {
                    playButton.textContent = '🎶 Música Ligada';
                    playButton.disabled = true;
                    playButton.classList.add('playing');
                    
                    const nextSlide = document.querySelector('.slide[data-slide="2"]');
                    if (nextSlide) {
                        window.scrollTo({ top: nextSlide.offsetTop, behavior: 'smooth' });
                    }
                }).catch(error => {
                    console.warn('Reprodução de áudio falhou. Role a página.', error);
                    playButton.textContent = 'Música bloqueada. Role a página.';
                    playButton.disabled = true;
                });
            }, { once: true });
        }
    };

    // --- FUNÇÃO DE CONTROLE DO VÍDEO FINAL (AGORA PARA EMBED) ---
    const setupVideoControl = () => {
        const giftButton = document.getElementById('special-gift-button');
        const finalVideoEmbed = document.getElementById('final-video'); // O ID é final-video
        const videoOverlay = document.querySelector('.video-overlay');

        if (giftButton && finalVideoEmbed && videoOverlay) {
            if (videoControlSetup) return;
            videoControlSetup = true; 

            giftButton.addEventListener('click', () => {
                // 1. Esconde o botão
                giftButton.classList.add('clicked');
                
                // 2. Revela o iframe (opacidade de 0 para 1)
                finalVideoEmbed.classList.remove('hidden-video');
                finalVideoEmbed.classList.add('show-video');
                
                // 3. COMANDO PARA INICIAR O VÍDEO DO VIMEO
                // Pegamos a URL base
                let vimeoURL = finalVideoEmbed.src;
                
                // Garantimos que o autoplay seja ativado na URL
                if (vimeoURL.includes('autoplay=0')) {
                    // Substitui autoplay=0 por autoplay=1 para iniciar o vídeo
                    vimeoURL = vimeoURL.replace('autoplay=0', 'autoplay=1');
                    finalVideoEmbed.src = vimeoURL; 
                } else if (!vimeoURL.includes('autoplay')) {
                     // Caso a tag autoplay=X não exista, adiciona autoplay=1
                     finalVideoEmbed.src = vimeoURL + '&autoplay=1';
                }

                // 4. Revela a CTA final
                setTimeout(() => {
                    videoOverlay.classList.add('revealed');
                }, 1000); 

            }, { once: true }); 
        }
    };

    // --- FUNÇÃO DE CONTADOR DE NÚMEROS (Count-Up) ---
    const countUp = (el) => {
        const target = parseInt(el.getAttribute('data-target'));
        const duration = 2000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            
            const easedProgress = progress * (2 - progress); 
            
            const current = Math.floor(easedProgress * target);
            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                el.textContent = target; 
            }
        };
        requestAnimationFrame(animate);
    };


    // --- LÓGICA DE VISIBILIDADE E CONTADOR (Intersection Observer) ---
    const slides = document.querySelectorAll('.slide');
    const countedSlides = new Set(); 

    const observerOptions = {
        root: null, 
        rootMargin: '0px',
        threshold: 0.5 
    };

    const observerCallback = (entries, observer) => {
        entries.forEach(entry => {
            const slide = entry.target;
            
            if (entry.isIntersecting) {
                // 1. Faz o slide aparecer
                slide.classList.add('visible');

                // 2. Aciona o contador
                if (!countedSlides.has(slide)) {
                    const slideCounters = slide.querySelectorAll('.count-up');
                    slideCounters.forEach(countUp);
                    countedSlides.add(slide);
                }
                
                // 3. Se for o slide final, configura o controle de vídeo
                if (slide.classList.contains('conclusion-video') && !videoControlSetup) {
                    setupVideoControl();
                }
            }
        });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Inicialização
    setupAudioControl(); 

    slides.forEach(slide => {
        if (slide.classList.contains('active')) {
             slide.classList.add('visible');
             slide.querySelectorAll('.count-up').forEach(countUp); 
             countedSlides.add(slide);
        }
        observer.observe(slide);
    });
});