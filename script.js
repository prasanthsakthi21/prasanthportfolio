/**
 * PRASANTH S - PORTFOLIO INTERACTIVITY & THEME ENGINE
 * Pure Vanilla JS, High Performance, 60fps animations
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. THEME SWITCHER ENGINE
       ========================================================================== */
    const THEMES = {
        'navy-cream': { name: 'Navy & Cream Neural', rgb: '250, 243, 224', secondaryRgb: '96, 165, 250', tertiaryRgb: '230, 198, 138' },
        'ai-neural': { name: 'Quantum AI Core', rgb: '56, 242, 255', secondaryRgb: '168, 85, 247', tertiaryRgb: '251, 191, 36' },
        'aurora-coral': { name: 'Abyssal Coral & Mint', rgb: '255, 100, 84', secondaryRgb: '46, 230, 197', tertiaryRgb: '250, 243, 227' },
        'coral-navy': { name: 'Navy Coral Cream', rgb: '255, 107, 91', secondaryRgb: '245, 235, 214', tertiaryRgb: '255, 158, 128' },
        venom: { name: 'Venom Matrix', rgb: '0, 255, 102', secondaryRgb: '255, 30, 66', tertiaryRgb: '16, 185, 129' },
        aurora: { name: 'Midnight Aurora', rgb: '0, 245, 212', secondaryRgb: '123, 44, 191', tertiaryRgb: '67, 97, 238' },
        cyber: { name: 'Cyber Neon', rgb: '0, 255, 255', secondaryRgb: '255, 0, 127', tertiaryRgb: '255, 230, 0' },
        emerald: { name: 'Obsidian Emerald', rgb: '16, 185, 129', secondaryRgb: '6, 182, 212', tertiaryRgb: '163, 230, 53' },
        crimson: { name: 'Tokyo Crimson', rgb: '255, 51, 102', secondaryRgb: '251, 146, 60', tertiaryRgb: '192, 132, 252' }
    };

    const themeBtns = document.querySelectorAll('.theme-btn');
    const footerThemeLabel = document.getElementById('footer-active-theme-label');
    const savedTheme = themeBtns.length > 0 ? (localStorage.getItem('prasanth-theme') || 'navy-cream') : 'navy-cream';

    function applyTheme(themeKey) {
        if (!THEMES[themeKey]) themeKey = 'navy-cream';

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

        // Notify canvas to update particle colors
        if (window.updateCanvasTheme) {
            window.updateCanvasTheme(THEMES[themeKey].rgb, THEMES[themeKey].secondaryRgb, THEMES[themeKey].tertiaryRgb);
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
        let secondaryRGB = THEMES[savedTheme].secondaryRgb || activeRGB;
        let tertiaryRGB = THEMES[savedTheme].tertiaryRgb || secondaryRGB;

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initParticles();
        }

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.78;
                this.vy = (Math.random() - 0.5) * 0.78;
                this.baseRadius = Math.random() * 2.1 + 1.2;
                this.radius = this.baseRadius;
                this.pulseOffset = Math.random() * Math.PI * 2;
                this.baseAlpha = Math.random() * 0.5 + 0.3;
                this.isHub = Math.random() > 0.78;
                const role = Math.random();
                this.colorIndex = role < 0.48 ? 0 : (role < 0.84 ? 1 : 2);
            }

            draw() {
                const rgb = this.colorIndex === 0 ? activeRGB : (this.colorIndex === 1 ? secondaryRGB : tertiaryRGB);
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, ${this.baseAlpha})`;
                ctx.fill();

                // Robotics / AI neural hub halo ring
                if (this.isHub) {
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.radius + 3.5, 0, Math.PI * 2);
                    ctx.strokeStyle = `rgba(${rgb}, ${this.baseAlpha * 0.45})`;
                    ctx.lineWidth = 0.9;
                    ctx.stroke();
                }
            }

            update() {
                // Bounce off edges
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;

                // Subtle energetic size pulse
                this.radius = this.baseRadius + Math.sin(Date.now() * 0.003 + this.pulseOffset) * 0.5;

                // Gentle mouse attraction/repulsion
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < mouse.radius && dist > 0) {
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
            const maxDistance = 132;
            const now = Date.now() * 0.0011;
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[b].x - particles[a].x;
                    const dy = particles[b].y - particles[a].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDistance) {
                        const alpha = (1 - dist / maxDistance) * 0.25;
                        const lineRgb = particles[a].colorIndex === 1 && particles[b].colorIndex === 1 ? secondaryRGB : activeRGB;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();

                        // AI synaptic signal packet traveling along select active links
                        if ((a + b) % 5 === 0) {
                            const t = (now * 0.9 + (a * 0.37 + b * 0.19)) % 1;
                            const px = particles[a].x + dx * t;
                            const py = particles[a].y + dy * t;
                            ctx.beginPath();
                            ctx.arc(px, py, 1.8, 0, Math.PI * 2);
                            ctx.fillStyle = `rgba(${tertiaryRGB}, ${Math.min(1, alpha * 3.5)})`;
                            ctx.fill();
                        }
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
        window.updateCanvasTheme = (rgb, secRgb, tertRgb) => {
            activeRGB = rgb;
            secondaryRGB = secRgb || rgb;
            tertiaryRGB = tertRgb || secondaryRGB;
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
       3. MOUSE SPOTLIGHT ON CARDS (ZERO CURSOR SHIFT / NO TILT)
       ========================================================================== */
    const interactiveCards = document.querySelectorAll('.interactive-card');

    interactiveCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Set spotlight coordinates for CSS radial-gradient without tilting/moving the card
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });

        card.addEventListener('mouseleave', () => {
            card.style.removeProperty('--mouse-x');
            card.style.removeProperty('--mouse-y');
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
                    <p class="term-line"><span class="term-prompt">$</span> neural-cli execute developer.ts --core=v4.2</p>
                    <p class="term-line text-cream">[AI-Core] Synaptic REST &amp; React Native engines calibrated (99.8%)</p>
                    <p class="term-line text-yellow">[Telemetry] MySQL + Cloudinary pipelines active (8ms latency)</p>
                    <p class="term-line text-cyan">✔ Autonomous Build Verified! Ready for Production Deployment.</p>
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
    const CONTACT_EMAIL = 'prasanth21sakthi@gmail.com';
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
            safeCopyToClipboard(CONTACT_EMAIL).then(() => {
                showToast(`Referred to Contact & copied ${CONTACT_EMAIL}!`);
            }).catch(() => {
                showToast('Referred to Contact section!');
            });
        });
    }

    // Direct Email Card in Contact Section -> copy email + attempt mailto
    if (contactEmailCard) {
        contactEmailCard.addEventListener('click', () => {
            safeCopyToClipboard(CONTACT_EMAIL).then(() => {
                showToast(`Copied ${CONTACT_EMAIL} to clipboard!`);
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
            safeCopyToClipboard(CONTACT_EMAIL).then(() => {
                showToast(`Copied ${CONTACT_EMAIL} to clipboard!`);
            });
        });
    }

    // Fallback feedback on any other mailto links
    const mailLinks = document.querySelectorAll('a[href^="mailto:"]');
    mailLinks.forEach(link => {
        if (link !== contactEmailCard && link !== heroEmailLink && link !== contactSocialEmail) {
            link.addEventListener('click', () => {
                safeCopyToClipboard(CONTACT_EMAIL);
                showToast(`Copied ${CONTACT_EMAIL} & opening mail client...`);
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
            const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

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
