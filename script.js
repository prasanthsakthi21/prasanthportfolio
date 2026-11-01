/**
 * PRASANTH S - PORTFOLIO INTERACTIVITY & THEME ENGINE
 * Pure Vanilla JS, High Performance, 60fps animations
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. THEME SWITCHER ENGINE
       ========================================================================== */
    const THEMES = {
        aurora: { name: 'Midnight Aurora', rgb: '0, 245, 212' },
        cyber: { name: 'Cyber Neon', rgb: '0, 255, 255' },
        emerald: { name: 'Obsidian Emerald', rgb: '16, 185, 129' },
        crimson: { name: 'Tokyo Crimson', rgb: '255, 51, 102' }
    };

    const themeBtns = document.querySelectorAll('.theme-btn');
    const footerThemeLabel = document.getElementById('footer-active-theme-label');
    const savedTheme = localStorage.getItem('prasanth-theme') || 'crimson';

    function applyTheme(themeKey) {
        if (!THEMES[themeKey]) themeKey = 'crimson';

        document.documentElement.setAttribute('data-theme', themeKey);
        localStorage.setItem('prasanth-theme', themeKey);

        themeBtns.forEach(btn => {
            if (btn.getAttribute('data-set-theme') === themeKey) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        if (footerThemeLabel) {
            footerThemeLabel.textContent = THEMES[themeKey].name;
        }

        // Notify canvas to update particle color
        if (window.updateCanvasTheme) {
            window.updateCanvasTheme(THEMES[themeKey].rgb);
        }
    }

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-set-theme');
            applyTheme(theme);
            showToast(`Theme changed to ${THEMES[theme].name}`);
        });
    });

    // Initialize saved theme
    applyTheme(savedTheme);


    /* ==========================================================================
       2. INTERACTIVE CANVAS CONSTELLATION BACKGROUND
       ========================================================================== */
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        let mouse = { x: null, y: null, radius: 150 };
        let activeRGB = THEMES[savedTheme].rgb;

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initParticles();
        }

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.7;
                this.vy = (Math.random() - 0.5) * 0.7;
                this.radius = Math.random() * 2 + 1;
                this.baseAlpha = Math.random() * 0.4 + 0.2;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${activeRGB}, ${this.baseAlpha})`;
                ctx.fill();
            }

            update() {
                // Bounce off edges
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;

                // Mouse attraction/repulsion
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < mouse.radius) {
                        const force = (mouse.radius - dist) / mouse.radius;
                        this.x -= (dx / dist) * force * 1.5;
                        this.y -= (dy / dist) * force * 1.5;
                    }
                }

                this.x += this.vx;
                this.y += this.vy;
                this.draw();
            }
        }

        function initParticles() {
            particles = [];
            // Scale number of particles with screen size
            const count = Math.min(Math.floor((width * height) / 14000), 75);
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }

        function connectParticles() {
            const maxDistance = 120;
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDistance) {
                        const alpha = (1 - dist / maxDistance) * 0.22;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${activeRGB}, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        let animationFrameId;
        function animateCanvas() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
            }
            connectParticles();
            animationFrameId = requestAnimationFrame(animateCanvas);
        }

        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Theme update bridge
        window.updateCanvasTheme = (rgb) => {
            activeRGB = rgb;
        };

        // Pause canvas when tab is hidden to conserve battery
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(animationFrameId);
            } else {
                animateCanvas();
            }
        });

        resizeCanvas();
        animateCanvas();
    }


    /* ==========================================================================
       3. 3D TILT EFFECT & MOUSE SPOTLIGHT ON CARDS
       ========================================================================== */
    const interactiveCards = document.querySelectorAll('.interactive-card');

    interactiveCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Set spotlight coordinates for CSS radial-gradient
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // Don't tilt if user prefers reduced motion or on small screens
            if (window.innerWidth < 768) return;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
    });


    /* ==========================================================================
       4. TYPEWRITER EFFECT
       ========================================================================== */
    const typingTexts = [
        "Full Stack Web Apps",
        "Scalable Cloud APIs",
        "High-Performance Mobile Apps",
        "Data-Driven Architectures",
        "Clean, Maintainable Code"
    ];
    let textIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typewriterElement = document.getElementById('typewriter');

    function typeEffect() {
        if (!typewriterElement) return;

        const currentText = typingTexts[textIndex % typingTexts.length];

        if (isDeleting) {
            charIndex--;
        } else {
            charIndex++;
        }

        typewriterElement.textContent = currentText.substring(0, charIndex);

        let typeSpeed = isDeleting ? 40 : 85 - Math.random() * 30;

        if (!isDeleting && charIndex === currentText.length) {
            typeSpeed = 2200; // Pause at end of text
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            textIndex++;
            typeSpeed = 400; // Pause before typing new text
        }

        setTimeout(typeEffect, typeSpeed);
    }
    setTimeout(typeEffect, 800);


    /* ==========================================================================
       5. INTERACTIVE CODE SANDBOX (TABS, COPY, RUN TERMINAL)
       ========================================================================== */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const copyCodeBtn = document.getElementById('copy-code-btn');
    const runCodeBtn = document.getElementById('run-code-btn');
    const terminalDrawer = document.getElementById('terminal-drawer');
    const closeTermBtn = document.getElementById('close-term-btn');
    const terminalOutput = document.getElementById('terminal-output');

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            const targetEl = document.getElementById(`tab-${targetTab}`);
            if (targetEl) targetEl.classList.add('active');
        });
    });

    // Copy active tab code
    if (copyCodeBtn) {
        copyCodeBtn.addEventListener('click', () => {
            const activeTab = document.querySelector('.tab-content.active pre code');
            if (activeTab) {
                safeCopyToClipboard(activeTab.innerText).then(() => {
                    copyCodeBtn.innerHTML = '<i class="fa-solid fa-check text-success"></i>';
                    showToast('Code snippet copied to clipboard!');
                    setTimeout(() => {
                        copyCodeBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';
                    }, 2000);
                }).catch(() => {
                    showToast('Code snippet copied!');
                });
            }
        });
    }

    // Run Code simulation
    if (runCodeBtn && terminalDrawer) {
        runCodeBtn.addEventListener('click', () => {
            terminalDrawer.classList.add('active');
            if (terminalOutput) {
                terminalOutput.innerHTML = `
                    <p class="term-line"><span class="term-prompt">$</span> ts-node developer.ts --production</p>
                    <p class="term-line text-cyan">[System] Connecting to MySQL &amp; microservices...</p>
                    <p class="term-line text-yellow">[Log] Optimizing React Native assets with Cloudinary CDN...</p>
                    <p class="term-line text-green">✔ Status: 100% Operational! Ready for interview &amp; hire.</p>
                `;
            }
        });
    }

    if (closeTermBtn && terminalDrawer) {
        closeTermBtn.addEventListener('click', () => {
            terminalDrawer.classList.remove('active');
        });
    }


    /* ==========================================================================
       6. HERO STATS COUNTER ANIMATION
       ========================================================================== */
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasCounted = false;

    function countUpStats() {
        if (hasCounted) return;
        hasCounted = true;

        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10) || 0;
            const duration = 1600;
            const start = performance.now();

            function updateCounter(currentTime) {
                const elapsed = currentTime - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out expo
                const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                const currentVal = Math.floor(easeOut * target);

                stat.textContent = currentVal;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    stat.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }


    /* ==========================================================================
       7. MOBILE NAVIGATION DRAWER
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-toggle-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (mobileToggle && mobileDrawer) {
        function toggleDrawer(open) {
            const isOpen = open !== undefined ? open : !mobileDrawer.classList.contains('active');
            mobileDrawer.classList.toggle('active', isOpen);
            mobileToggle.classList.toggle('active', isOpen);
            mobileToggle.setAttribute('aria-expanded', isOpen);
            mobileDrawer.setAttribute('aria-hidden', !isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        }

        mobileToggle.addEventListener('click', () => toggleDrawer());

        drawerLinks.forEach(link => {
            link.addEventListener('click', () => toggleDrawer(false));
        });

        // Close when clicking outside drawer
        document.addEventListener('click', (e) => {
            if (mobileDrawer.classList.contains('active') &&
                !mobileDrawer.contains(e.target) &&
                !mobileToggle.contains(e.target)) {
                toggleDrawer(false);
            }
        });
    }


    /* ==========================================================================
       8. SCROLL PROGRESS & BACK TO TOP
       ========================================================================== */
    const scrollProgressBar = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');
    const progressCircle = document.getElementById('progress-circle');
    const navbarWrapper = document.querySelector('.navbar-wrapper');
    const circumference = 2 * Math.PI * 20; // ~125.66

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) : 0;

        // Top progress bar
        if (scrollProgressBar) {
            scrollProgressBar.style.width = `${scrollPercent * 100}%`;
        }

        // Navbar blur on scroll
        if (navbarWrapper) {
            if (scrollTop > 50) {
                navbarWrapper.classList.add('scrolled');
            } else {
                navbarWrapper.classList.remove('scrolled');
            }
        }

        // Back to top circular progress
        if (backToTopBtn && progressCircle) {
            if (scrollTop > 300) {
                backToTopBtn.classList.add('visible');
                const offset = circumference - (scrollPercent * circumference);
                progressCircle.style.strokeDashoffset = offset;
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }


    /* ==========================================================================
       9. SAFE CLIPBOARD COPY & TOAST FEEDBACK
       ========================================================================== */
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    let toastTimeout;

    function showToast(message) {
        if (!toast) return;
        if (toastMsg) toastMsg.textContent = message;

        toast.classList.add('active');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('active');
        }, 3200);
    }

    function safeCopyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        } else {
            return new Promise((resolve, reject) => {
                const textArea = document.createElement("textarea");
                textArea.value = text;
                textArea.style.position = "fixed";
                textArea.style.left = "-999999px";
                textArea.style.top = "-999999px";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    const successful = document.execCommand('copy');
                    document.body.removeChild(textArea);
                    if (successful) resolve();
                    else reject();
                } catch (err) {
                    document.body.removeChild(textArea);
                    reject(err);
                }
            });
        }
    }

    const copyTriggers = document.querySelectorAll('.copy-trigger');
    copyTriggers.forEach(el => {
        el.addEventListener('click', () => {
            const textToCopy = el.getAttribute('data-copy');
            if (textToCopy) {
                safeCopyToClipboard(textToCopy).then(() => {
                    showToast(`Copied "${textToCopy}" to clipboard!`);
                }).catch(() => {
                    showToast(`Copied!`);
                });
            }
        });
    });


    /* ==========================================================================
       10. EMAIL LINKS & QUICK CONTACT FORM DISPATCH
       ========================================================================== */
    const heroEmailLink = document.querySelector('.hero .social-icon.email-icon');
    const contactEmailCard = document.getElementById('contact-email-card');
    const contactSection = document.getElementById('contact');

    // Hero Email Click -> Smooth scroll to Contact section below, pulse highlight the email card, and copy email
    if (heroEmailLink) {
        heroEmailLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            if (contactEmailCard) {
                contactEmailCard.classList.remove('pulse-highlight');
                void contactEmailCard.offsetWidth; // Force DOM reflow to retrigger animation
                contactEmailCard.classList.add('pulse-highlight');
                setTimeout(() => {
                    contactEmailCard.classList.remove('pulse-highlight');
                }, 2200);
            }
            safeCopyToClipboard('prasanth82104@gmail.com').then(() => {
                showToast('Referred to Contact & copied prasanth82104@gmail.com!');
            }).catch(() => {
                showToast('Referred to Contact section!');
            });
        });
    }

    // Direct Email Card in Contact Section -> copy email + attempt mailto
    if (contactEmailCard) {
        contactEmailCard.addEventListener('click', () => {
            safeCopyToClipboard('prasanth82104@gmail.com').then(() => {
                showToast('Copied prasanth82104@gmail.com to clipboard!');
            });
        });
    }

    // Contact row social email link -> scroll to email card and copy
    const contactSocialEmail = document.querySelector('.contact-social-row .email-icon');
    if (contactSocialEmail) {
        contactSocialEmail.addEventListener('click', (e) => {
            e.preventDefault();
            if (contactEmailCard) {
                contactEmailCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                contactEmailCard.classList.remove('pulse-highlight');
                void contactEmailCard.offsetWidth;
                contactEmailCard.classList.add('pulse-highlight');
                setTimeout(() => {
                    contactEmailCard.classList.remove('pulse-highlight');
                }, 2200);
            }
            safeCopyToClipboard('prasanth82104@gmail.com').then(() => {
                showToast('Copied prasanth82104@gmail.com to clipboard!');
            });
        });
    }

    // Fallback feedback on any other mailto links
    const mailLinks = document.querySelectorAll('a[href^="mailto:"]');
    mailLinks.forEach(link => {
        if (link !== contactEmailCard && link !== heroEmailLink && link !== contactSocialEmail) {
            link.addEventListener('click', () => {
                safeCopyToClipboard('prasanth82104@gmail.com');
                showToast("Copied prasanth82104@gmail.com & opening mail client...");
            });
        }
    });

    const contactForm = document.getElementById('portfolio-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name')?.value || '';
            const email = document.getElementById('contact-email')?.value || '';
            const subject = document.getElementById('contact-subject')?.value || 'Portfolio Collaboration';
            const body = document.getElementById('contact-message')?.value || '';

            const fullBody = `Hi Prasanth,\n\n${body}\n\nFrom: ${name}\nEmail: ${email}`;
            const mailtoUrl = `mailto:prasanth82104@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

            // Create temporary anchor to bypass window.location navigation blockers
            const tempLink = document.createElement('a');
            tempLink.href = mailtoUrl;
            document.body.appendChild(tempLink);
            tempLink.click();
            document.body.removeChild(tempLink);

            showToast("Opening your email client with your message...");
        });
    }


    /* ==========================================================================
       11. INTERSECTION OBSERVER FOR FADE-UP REVEAL & STATS
       ========================================================================== */
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.12
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // If hero stats section enters view, start counting
                if (entry.target.classList.contains('hero-stats') || entry.target.id === 'hero') {
                    countUpStats();
                }

                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-up');
    fadeElements.forEach(el => scrollObserver.observe(el));
});
