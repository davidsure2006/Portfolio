document.addEventListener('DOMContentLoaded', () => {

    // --- Animated Dot Grid Canvas ---
    const dotCanvas = document.getElementById('dotCanvas');
    if (dotCanvas) {
        const ctx = dotCanvas.getContext('2d');

        // Set canvas size
        function resizeCanvas() {
            const rect = dotCanvas.getBoundingClientRect();
            dotCanvas.width = rect.width;
            dotCanvas.height = rect.height;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Dot grid configuration
        const dotSpacing = 40; // Increased from 30 for larger spacing
        const dotRadius = 3.5;   // Base radius
        const padding = 20; // Padding from edges to prevent overlap
        const dots = [];

        // Create dot grid with padding
        for (let x = padding; x < dotCanvas.width - padding; x += dotSpacing) {
            for (let y = padding; y < dotCanvas.height - padding; y += dotSpacing) {
                dots.push({
                    x: x,
                    y: y,
                    baseX: x,
                    baseY: y,
                    vx: 0,
                    vy: 0,
                    hue: Math.random() * 40 + 160, // Emerald green to cyan range (160-200)
                    radius: dotRadius + Math.random() * 4 // Random size between 3.5 and 7.5
                });
            }
        }

        // Mouse interaction
        let mouseX = -1000;
        let mouseY = -1000;

        dotCanvas.addEventListener('mousemove', (e) => {
            const rect = dotCanvas.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
            mouseY = e.clientY - rect.top;
        });

        dotCanvas.addEventListener('mouseleave', () => {
            mouseX = -1000;
            mouseY = -1000;
        });

        // Animation loop
        function animateDots() {
            ctx.clearRect(0, 0, dotCanvas.width, dotCanvas.height);

            const time = Date.now() * 0.001;

            dots.forEach((dot, index) => {
                // Mouse repulsion - only animate when cursor is near
                const dx = mouseX - dot.x;
                const dy = mouseY - dot.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = 100;

                if (dist < maxDist) {
                    const force = (maxDist - dist) / maxDist;
                    dot.vx -= (dx / dist) * force * 2;
                    dot.vy -= (dy / dist) * force * 2;
                }

                // Apply velocity and damping
                dot.vx *= 0.95;
                dot.vy *= 0.95;
                dot.x += dot.vx;
                dot.y += dot.vy;

                // Return to base position (no wave animation)
                dot.x += (dot.baseX - dot.x) * 0.05;
                dot.y += (dot.baseY - dot.y) * 0.05;

                // Draw dot with static opacity (only animate opacity when cursor is near)
                let opacity = 0.6;
                if (dist < maxDist) {
                    opacity = 0.6 + Math.sin(time * 3 + index * 0.1) * 0.3;
                }
                ctx.fillStyle = `hsla(${dot.hue}, 70%, 60%, ${opacity})`;
                ctx.beginPath();
                ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
                ctx.fill();

                // Draw connections to nearby dots
                dots.forEach((otherDot, otherIndex) => {
                    if (otherIndex <= index) return;

                    const dx = dot.x - otherDot.x;
                    const dy = dot.y - otherDot.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < dotSpacing * 1.5) {
                        const lineOpacity = (1 - distance / (dotSpacing * 1.5)) * 0.15;
                        ctx.strokeStyle = `rgba(16, 185, 129, ${lineOpacity})`; // Emerald green
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(dot.x, dot.y);
                        ctx.lineTo(otherDot.x, otherDot.y);
                        ctx.stroke();
                    }
                });
            });

            requestAnimationFrame(animateDots);
        }

        animateDots();
    }


    // --- Mouse Follower ---
    const cursor = document.querySelector('.mouse-follower');

    if (cursor) {
        let mouseX = 0;
        let mouseY = 0;
        let cursorX = 0;
        let cursorY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function animateCursor() {
            // Smooth interpolation for lag effect
            const dx = mouseX - cursorX;
            const dy = mouseY - cursorY;

            cursorX += dx * 0.15;
            cursorY += dy * 0.15;

            cursor.style.left = cursorX + 'px';
            cursor.style.top = cursorY + 'px';

            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Hover effect for interactive elements
        const interactiveElements = document.querySelectorAll('a, button, .project-card, .skill-item, .glass-card');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
        });
    }


    // --- Scroll Progress Bar ---
    const scrollProgress = document.querySelector('.scroll-progress');
    if (scrollProgress) {
        window.addEventListener('scroll', () => {
            const scrollTop = document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (scrollTop / height) * 100;
            scrollProgress.style.width = scrolled + '%';
        });
    }


    // --- Active Nav Link on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.floating-nav a');

    function updateActiveNav() {
        let current = '';
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;

            // Check if we're in this section (with some offset for better UX)
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && href.includes(current) && current !== '') {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav(); // Call on load


    // --- Smooth Scroll for Nav Links ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });


    // --- Counter Animation for CP Stats ---
    const cpSection = document.querySelector('#cp-dashboard');
    const statNumber = document.querySelector('.stat-number');
    let counterStarted = false;

    if (cpSection && statNumber) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !counterStarted) {
                counterStarted = true;

                const target = parseInt(statNumber.getAttribute('data-target'));
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        statNumber.textContent = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        statNumber.textContent = target + '+';
                    }
                };

                updateCounter();
            }
        }, { threshold: 0.3 });

        observer.observe(cpSection);
    }


    // --- Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.glass-card, .skill-item, .project-card');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100); // Stagger effect
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        revealObserver.observe(el);
    });


    // --- Parallax Effect for Blobs ---
    const blobs = document.querySelectorAll('.blob');

    if (blobs.length > 0) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;

            blobs.forEach((blob, index) => {
                const speed = 0.3 + (index * 0.1);
                const yPos = -(scrolled * speed);
                blob.style.transform = `translateY(${yPos}px)`;
            });
        });
    }


    // --- Navigation stays visible (removed hide-on-scroll) ---
    // Navigation now remains visible at all times like the reference design


    // --- Add Loading Animation ---
    window.addEventListener('load', () => {
        document.body.style.opacity = '0';
        setTimeout(() => {
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '1';
        }, 100);
    });


    // --- Easter Egg: Konami Code ---
    let konamiCode = [];
    const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

    document.addEventListener('keydown', (e) => {
        konamiCode.push(e.key);
        konamiCode = konamiCode.slice(-10);

        if (konamiCode.join(',') === konamiPattern.join(',')) {
            // Activate rainbow mode!
            document.body.style.animation = 'rainbow 3s linear infinite';

            const style = document.createElement('style');
            style.textContent = `
                @keyframes rainbow {
                    0% { filter: hue-rotate(0deg); }
                    100% { filter: hue-rotate(360deg); }
                }
            `;
            document.head.appendChild(style);

            setTimeout(() => {
                document.body.style.animation = '';
            }, 10000);
        }
    });


    console.log('%c👋 Hey there!', 'font-size: 20px; color: #10b981; font-weight: bold;');
    console.log('%cLooking at the code? I like your style! 🚀', 'font-size: 14px; color: #06b6d4;');
    console.log('%cFeel free to reach out: davidsure2006@gmail.com', 'font-size: 12px; color: #a1a1aa;');

});
