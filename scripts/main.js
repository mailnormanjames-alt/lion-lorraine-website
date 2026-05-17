// Lenis Smooth Scroll
const lenis = new Lenis({
    duration: 1.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Reveal Animations
gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el,
        { opacity: 0, y: 40 },
        {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        }
    );
});

// Opening Hero Animation Sequence
window.addEventListener('load', () => {
    const tl = gsap.timeline();
    tl.from('.hero-badge', { opacity: 0, y: 30, duration: 1, ease: 'power3.out' })
      .from('.hero-title', { opacity: 0, y: 50, duration: 1.2, ease: 'power3.out' }, '-=0.6')
      .from('.hero-subtitle', { opacity: 0, y: 30, duration: 1, ease: 'power3.out' }, '-=0.8')
      .to('.hero-cta', { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.4')
      .to('.scroll-indicator', { opacity: 1, duration: 1, ease: 'power2.out' }, '-=0.2');
});

// Bottom Nav Indicator
const navItems = document.querySelectorAll('.nav-item');
const indicator = document.querySelector('.nav-indicator');
const nav = document.getElementById('nav');

function updateIndicator(item) {
    const navRect = nav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    gsap.to(indicator, {
        x: itemRect.left - navRect.left,
        width: itemRect.width,
        duration: 0.4,
        ease: 'power3.inOut'
    });
}

window.addEventListener('load', () => {
    updateIndicator(document.querySelector('.nav-item.active'));
});

window.addEventListener('scroll', () => {
    let current = '';
    document.querySelectorAll('section[id]').forEach(section => {
        if (pageYOffset >= section.offsetTop - 300) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${current}`) {
            item.classList.add('active');
            updateIndicator(item);
        }
    });
}, { passive: true });

// Video Card Hover — play preview clip on hover
document.querySelectorAll('.video-card').forEach(card => {
    const previewVideo = card.querySelector('.video-overlay video');

    card.addEventListener('mouseenter', () => {
        gsap.to(card, { scale: 1.03, duration: 0.4, ease: 'power3.out' });
        if (previewVideo) {
            previewVideo.currentTime = 0;
            previewVideo.play().catch(() => {});
        }
    });

    card.addEventListener('mouseleave', () => {
        gsap.to(card, { scale: 1, duration: 0.4, ease: 'power3.out' });
        if (previewVideo) {
            previewVideo.pause();
            previewVideo.currentTime = 0;
        }
    });
});

// Video Modal close button
const modal = document.getElementById('videoModal');
const modalClose = document.getElementById('modalClose');

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

function closeModal() {
    // Stop the playing video inside the modal before closing
    const playingVideo = document.querySelector('#modalContent video');
    if (playingVideo) { playingVideo.pause(); }
    document.getElementById('modalContent').innerHTML = '';
    modal.classList.remove('active');
    lenis.start();
}

// Smooth Scroll for Nav Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            lenis.scrollTo(target);
        }
    });
});

// Image Lightbox
const lightboxModal = document.getElementById('lightboxModal');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');

function openLightbox(imageSrc) {
    lightboxImage.src = imageSrc;
    lightboxModal.classList.add('active');
    lenis.stop();
}

lightboxClose.addEventListener('click', () => {
    lightboxModal.classList.remove('active');
    lenis.start();
});

lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
        lenis.start();
    }
});

// Video Modal with Actual Video
function openVideoModal(videoSrc, title) {
    const modalContent = document.getElementById('modalContent');
    modalContent.innerHTML = `<video controls autoplay style="width:100%;height:100%;border-radius:24px;object-fit:cover;"><source src="${videoSrc}" type="video/mp4">Your browser does not support the video tag.</video><div style="position:absolute;bottom:1rem;left:1rem;font-family:var(--font-display);font-style:italic;color:white;text-shadow:0 2px 4px rgba(0,0,0,0.5);">${title}</div>`;
    document.getElementById('videoModal').classList.add('active');
    lenis.stop();
    // Pause background music while a video plays
    bgMusic.pause();
    musicToggle.classList.remove('playing');
    musicToggle.classList.add('muted');
    musicIcon.textContent = '♪';
    musicLabel.textContent = 'Muted';
}

// ─── Background Music ───────────────────────────────────────────
const bgMusic     = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const musicIcon   = document.getElementById('musicIcon');
const musicLabel  = document.getElementById('musicLabel');

let musicStarted = false;
let musicPlaying = false;

function startMusic() {
    bgMusic.volume = 0.35;
    bgMusic.play().then(() => {
        musicPlaying = true;
        musicToggle.classList.add('playing');
        musicToggle.classList.remove('muted');
        musicIcon.textContent = '♪';
        musicLabel.textContent = 'Playing';
    }).catch(() => {});
}

// Auto-start on first user interaction (browsers require this)
function onFirstInteraction() {
    if (musicStarted) return;
    musicStarted = true;
    startMusic();
    ['click','scroll','keydown','touchstart'].forEach(evt =>
        document.removeEventListener(evt, onFirstInteraction)
    );
}
['click','scroll','keydown','touchstart'].forEach(evt =>
    document.addEventListener(evt, onFirstInteraction, { once: false, passive: true })
);

// Toggle button click
musicToggle.addEventListener('click', (e) => {
    e.stopPropagation(); // don't trigger the "first interaction" restart
    if (!musicStarted) {
        musicStarted = true;
        startMusic();
        return;
    }
    if (musicPlaying) {
        bgMusic.pause();
        musicPlaying = false;
        musicToggle.classList.remove('playing');
        musicToggle.classList.add('muted');
        musicIcon.textContent = '♪';
        musicLabel.textContent = 'Muted';
    } else {
        bgMusic.play().catch(() => {});
        musicPlaying = true;
        musicToggle.classList.add('playing');
        musicToggle.classList.remove('muted');
        musicIcon.textContent = '♪';
        musicLabel.textContent = 'Playing';
    }
});