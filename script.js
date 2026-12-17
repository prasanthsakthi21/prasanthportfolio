/**
 * PRASANTH S - PORTFOLIO INTERACTIVITY & THEME ENGINE
 * Pure Vanilla JS, High Performance, 60fps animations
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. THEME SWITCHER ENGINE
       ========================================================================== */
    const THEMES = {
        'lime-white': { name: 'Executive White & Lime', rgb: '101, 163, 13', secondaryRgb: '132, 204, 22', tertiaryRgb: '15, 23, 42' },
        'smoked-jade': { name: 'Smoked Jade & Terracotta', rgb: '46, 196, 182', secondaryRgb: '244, 162, 97', tertiaryRgb: '246, 244, 238' },
        'velvet-gold': { name: 'Velvet Gold & Aqua', rgb: '247, 201, 110', secondaryRgb: '20, 241, 217', tertiaryRgb: '167, 139, 250' },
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
    const savedTheme = themeBtns.length > 0 ? (localStorage.getItem('prasanth-theme') || 'lime-white') : 'lime-white';

    function applyTheme(themeKey) {
        if (!THEMES[themeKey]) themeKey = 'lime-white';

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
       2. CHEMISTRY BENZENE RING & MOLECULAR LATTICE BACKGROUND
       ========================================================================== */
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let mouse = { x: -9999, y: -9999, targetX: -9999, targetY: -9999 };
        let activeRGB = THEMES[savedTheme].rgb;
        let secondaryRGB = THEMES[savedTheme].secondaryRgb || activeRGB;
        let tertiaryRGB = THEMES[savedTheme].tertiaryRgb || secondaryRGB;
        let benzeneRings = [];

        function buildBenzeneField() {
            benzeneRings = [];
            const ringCount = Math.max(12, Math.min(24, Math.floor((width * height) / 75000)));
            for (let i = 0; i < ringCount; i++) {
                const isDouble = i % 4 === 0;
                benzeneRings.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.24,
                    vy: (Math.random() - 0.5) * 0.22,
                    radius: 26 + Math.random() * 26,
                    angle: Math.random() * Math.PI * 2,
                    vAngle: (Math.random() - 0.5) * 0.0022,
                    style: i % 2 === 0 ? 'kekule' : 'aromatic',
                    fused: isDouble,
                    colorIndex: i % 3,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        function resizeCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            buildBenzeneField();
        }

        function getThemeColor(index, alpha) {
            const rgb = index === 0 ? activeRGB : (index === 1 ? secondaryRGB : tertiaryRGB);
            return `rgba(${rgb}, ${alpha})`;
        }

        function drawBenzeneHexagon(cx, cy, radius, angle, style, rgbIndex, alpha, drawNodes) {
            const vertices = [];
            for (let k = 0; k < 6; k++) {
                const theta = angle + (k * Math.PI) / 3;
                vertices.push({
                    x: cx + Math.cos(theta) * radius,
                    y: cy + Math.sin(theta) * radius
                });
            }

            // Outer hexagon C-C bond framework
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
                const p = vertices[k];
                if (k === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.closePath();
            ctx.strokeStyle = getThemeColor(rgbIndex, alpha);
            ctx.lineWidth = 1.4;
            ctx.stroke();

            if (style === 'kekule') {
                // Alternating inner double bonds (classic Kekule benzene representation)
                for (let k = 0; k < 6; k += 2) {
                    const a = vertices[k];
                    const b = vertices[(k + 1) % 6];
                    const ax = cx + (a.x - cx) * 0.74;
                    const ay = cy + (a.y - cy) * 0.74;
                    const bx = cx + (b.x - cx) * 0.74;
                    const by = cy + (b.y - cy) * 0.74;
                    const sx = ax + (bx - ax) * 0.14;
                    const sy = ay + (by - ay) * 0.14;
                    const ex = ax + (bx - ax) * 0.86;
                    const ey = ay + (by - ay) * 0.86;

                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(ex, ey);
                    ctx.strokeStyle = getThemeColor(rgbIndex, alpha * 0.9);
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            } else {
                // Delocalized pi-electron ring
                ctx.beginPath();
                ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
                ctx.strokeStyle = getThemeColor(rgbIndex, alpha * 0.85);
                ctx.lineWidth = 1.25;
                ctx.stroke();
            }

            if (drawNodes) {
                for (let k = 0; k < 6; k++) {
                    const p = vertices[k];
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
                    ctx.fillStyle = getThemeColor(rgbIndex, Math.min(0.65, alpha * 1.4));
                    ctx.fill();
                }
            }
        }

        function drawHexHoneycombLattice(t) {
            const hexR = 46;
            const dx = hexR * 1.5;
            const dy = hexR * Math.sqrt(3);
            const cols = Math.ceil(width / dx) + 2;
            const rows = Math.ceil(height / dy) + 2;

            for (let c = -1; c < cols; c++) {
                for (let r = -1; r < rows; r++) {
                    // Sparse organic pattern so it feels like molecular clusters, not a wall
                    if ((c * 7 + r * 13) % 5 !== 0) continue;

                    const cx = c * dx;
                    const cy = r * dy + (c % 2 !== 0 ? dy * 0.5 : 0);
                    const distMouse = Math.hypot(cx - mouse.x, cy - mouse.y);
                    const proximity = distMouse < 220 ? (1 - distMouse / 220) : 0;
                    const pulse = 0.5 + 0.5 * Math.sin(t * 1.1 + c * 0.7 + r * 0.9);
                    const alpha = 0.045 + pulse * 0.04 + proximity * 0.22;

                    drawBenzeneHexagon(
                        cx,
                        cy,
                        hexR * 0.82,
                        Math.PI / 6,
                        (c + r) % 2 === 0 ? 'kekule' : 'aromatic',
                        proximity > 0.25 ? 1 : 0,
                        alpha,
                        proximity > 0.2
                    );
                }
            }
        }

        let animationFrameId;
        function animateBenzene() {
            ctx.clearRect(0, 0, width, height);
            const t = Date.now() * 0.001;

            if (mouse.targetX > -5000) {
                mouse.x += (mouse.targetX - mouse.x) * 0.08;
                mouse.y += (mouse.targetY - mouse.y) * 0.08;
            }

            // 1. Subtle interactive hexagonal benzene lattice clusters
            drawHexHoneycombLattice(t);

            // 2. Floating animated benzene & naphthalene molecules
            for (let i = 0; i < benzeneRings.length; i++) {
                const ring = benzeneRings[i];
                ring.x += ring.vx;
                ring.y += ring.vy;
                ring.angle += ring.vAngle;

                const pad = ring.radius * 2.5;
                if (ring.x < -pad) ring.x = width + pad;
                if (ring.x > width + pad) ring.x = -pad;
                if (ring.y < -pad) ring.y = height + pad;
                if (ring.y > height + pad) ring.y = -pad;

                const distMouse = Math.hypot(ring.x - mouse.x, ring.y - mouse.y);
                const boost = distMouse < 240 ? (1 - distMouse / 240) * 0.25 : 0;
                const breath = 0.14 + 0.06 * Math.sin(t * 1.4 + ring.phase);
                const alpha = breath + boost;

                drawBenzeneHexagon(ring.x, ring.y, ring.radius, ring.angle, ring.style, ring.colorIndex, alpha, true);

                // Fused naphthalene partner ring on select molecules
                if (ring.fused) {
                    const offsetDist = ring.radius * Math.sqrt(3);
                    const linkAngle = ring.angle + Math.PI / 6;
                    const fx = ring.x + Math.cos(linkAngle) * offsetDist;
                    const fy = ring.y + Math.sin(linkAngle) * offsetDist;
                    drawBenzeneHexagon(fx, fy, ring.radius, ring.angle, ring.style === 'kekule' ? 'aromatic' : 'kekule', ring.colorIndex, alpha * 0.9, true);
                }

                // Subtle substituent C-H / functional side-bond ticks
                for (let b = 0; b < 3; b++) {
                    const bondTheta = ring.angle + (b * 2 * Math.PI) / 3;
                    const sx = ring.x + Math.cos(bondTheta) * ring.radius;
                    const sy = ring.y + Math.sin(bondTheta) * ring.radius;
                    const ex = ring.x + Math.cos(bondTheta) * (ring.radius + 11);
                    const ey = ring.y + Math.sin(bondTheta) * (ring.radius + 11);
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(ex, ey);
                    ctx.strokeStyle = getThemeColor(ring.colorIndex, alpha * 0.7);
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
                    ctx.fillStyle = getThemeColor(ring.colorIndex, alpha);
                    ctx.fill();
                }
            }

            animationFrameId = requestAnimationFrame(animateBenzene);
        }

        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('mousemove', (e) => {
            mouse.targetX = e.clientX;
            mouse.targetY = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            mouse.targetX = -9999;
            mouse.targetY = -9999;
            mouse.x = -9999;
            mouse.y = -9999;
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
                animateBenzene();
            }
        });

        resizeCanvas();
        animateBenzene();
    }


    /* ==========================================================================
       2B. BMW 7 SERIES BACKGROUND PARALLAX
       ========================================================================== */
    const bgBmwBackdrop = document.getElementById('bg-bmw-backdrop');

    if (bgBmwBackdrop) {
        window.addEventListener('mousemove', (e) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            bgBmwBackdrop.style.setProperty('--bg-car-x', `${(-nx * 18).toFixed(2)}px`);
            bgBmwBackdrop.style.setProperty('--bg-car-y', `${(-ny * 10).toFixed(2)}px`);
        });

        window.addEventListener('mouseleave', () => {
            bgBmwBackdrop.style.setProperty('--bg-car-x', '0px');
            bgBmwBackdrop.style.setProperty('--bg-car-y', '0px');
        });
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
                    <p class="term-line"><span class="term-prompt">$</span> kinetic-cli deploy developer.ts --lattice=v6</p>
                    <p class="term-line text-green">[Mesh] Parametric 3D Core &amp; React Native engines synced</p>
                    <p class="term-line text-orange">[Pipeline] MySQL + Cloudinary assets verified (6ms latency)</p>
                    <p class="term-line text-cream">✔ Deployment Ready! Architecture running at 60fps.</p>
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
