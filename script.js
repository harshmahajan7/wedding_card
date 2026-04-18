/* =========================================
   WEDDING INVITATION — script.js
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* ─────────── 1. GATE OPENING ─────────── */
    const gateOverlay = document.getElementById('gate-overlay');
    const openBtn     = document.getElementById('open-gate-btn');
    const mainContent = document.getElementById('main-content');

    openBtn.addEventListener('click', () => {
        // Play opening animation
        gateOverlay.classList.add('opened');

        // After doors finish sliding, hide gate & show main
        setTimeout(() => {
            gateOverlay.classList.add('hidden');
            mainContent.classList.remove('hidden');
            // Smooth scroll to top
            window.scrollTo({ top: 0, behavior: 'auto' });
            // Init scratch card now that canvas is visible
            initScratchCard();
            // Start scroll-reveal observer
            initScrollReveal();
        }, 1700);
    });


    /* ─────────── 2. COUNTDOWN TIMER ─────────── */
    const weddingDate = new Date('2026-07-15T17:00:00+05:30').getTime();

    function updateCountdown() {
        const now  = Date.now();
        const diff = weddingDate - now;

        if (diff <= 0) {
            document.getElementById('countdown').innerHTML =
                '<p style="font-family:var(--font-script);font-size:2rem;color:#fff;letter-spacing:2px">The Celebration Has Begun! 🎉</p>';
            return;
        }

        const d  = Math.floor(diff / 86_400_000);
        const h  = Math.floor((diff % 86_400_000) / 3_600_000);
        const m  = Math.floor((diff % 3_600_000)  / 60_000);
        const s  = Math.floor((diff % 60_000)      / 1_000);

        document.getElementById('days').textContent    = String(d).padStart(2, '0');
        document.getElementById('hours').textContent   = String(h).padStart(2, '0');
        document.getElementById('minutes').textContent = String(m).padStart(2, '0');
        document.getElementById('seconds').textContent = String(s).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);


    /* ─────────── 3. SCRATCH CARD ─────────── */
    function initScratchCard() {
        const canvas  = document.getElementById('scratch-canvas');
        if (!canvas) return;

        const ctx     = canvas.getContext('2d');
        const W       = canvas.width;
        const H       = canvas.height;
        let   isPainting = false;
        let   scratched  = false;

        // Draw gold-foil overlay
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0,   '#B8860B');
        grad.addColorStop(0.3, '#DAA520');
        grad.addColorStop(0.6, '#C9952A');
        grad.addColorStop(1,   '#8B6914');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Add sparkle dots
        for (let i = 0; i < 300; i++) {
            ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3 + 0.05})`;
            ctx.beginPath();
            ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Text hint
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = 'bold 15px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦ Scratch to Reveal ✦', W / 2, H / 2);

        function getPos(e) {
            const r = canvas.getBoundingClientRect();
            const scaleX = W / r.width;
            const scaleY = H / r.height;
            const src = e.touches ? e.touches[0] : e;
            return {
                x: (src.clientX - r.left) * scaleX,
                y: (src.clientY - r.top)  * scaleY,
            };
        }

        function scratchAt(x, y) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 28, 0, Math.PI * 2);
            ctx.fill();

            if (!scratched) checkReveal();
        }

        canvas.addEventListener('mousedown', e => { isPainting = true; scratchAt(...Object.values(getPos(e))); });
        canvas.addEventListener('touchstart', e => { isPainting = true; e.preventDefault(); scratchAt(...Object.values(getPos(e))); }, { passive: false });
        window.addEventListener('mousemove',  e => { if (isPainting) scratchAt(...Object.values(getPos(e))); });
        window.addEventListener('touchmove',  e => { if (isPainting) { e.preventDefault(); scratchAt(...Object.values(getPos(e))); } }, { passive: false });
        window.addEventListener('mouseup',  () => { isPainting = false; });
        window.addEventListener('touchend', () => { isPainting = false; });

        function checkReveal() {
            const data = ctx.getImageData(0, 0, W, H).data;
            let transparent = 0;
            for (let i = 3; i < data.length; i += 4) {
                if (data[i] < 128) transparent++;
            }
            if (transparent / (W * H) > 0.55) {
                scratched = true;
                canvas.style.transition = 'opacity 0.8s ease';
                canvas.style.opacity = '0';
                setTimeout(() => canvas.remove(), 900);
            }
        }
    }


    /* ─────────── 4. SCROLL-REVEAL (IntersectionObserver) ─────────── */
    function initScrollReveal() {
        const targets = document.querySelectorAll('.reveal-on-scroll');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        targets.forEach(el => observer.observe(el));
    }


    /* ─────────── 5. RSVP FORM ─────────── */
    const rsvpForm    = document.getElementById('rsvp-form');
    const formSuccess = document.getElementById('form-success');
    const submitBtn   = document.getElementById('submit-btn');

    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Basic validation
        const name    = document.getElementById('rsvp-name').value.trim();
        const email   = document.getElementById('rsvp-email').value.trim();
        const members = document.getElementById('rsvp-members').value;

        if (!name || !email || !members) {
            shakeForm(rsvpForm);
            return;
        }

        // Collect data
        const selectedEvents = Array.from(
            document.querySelectorAll('input[name="events"]:checked')
        ).map(cb => cb.value);

        const rsvpData = {
            name,
            email,
            members,
            events:  selectedEvents,
            message: document.getElementById('rsvp-message').value.trim(),
        };

        console.log('RSVP Data:', rsvpData);

        // Animate submit button
        submitBtn.textContent = '✓ Confirmed!';
        submitBtn.style.background = 'linear-gradient(135deg, #27AE60, #1E8449)';
        
        setTimeout(() => {
            rsvpForm.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            rsvpForm.style.opacity = '0';
            rsvpForm.style.transform = 'scale(0.95)';
            setTimeout(() => {
                rsvpForm.classList.add('hidden');
                formSuccess.classList.remove('hidden');
            }, 400);
        }, 500);
    });

    function shakeForm(el) {
        el.style.animation = 'none';
        el.offsetHeight; // reflow
        el.style.animation = 'shake 0.5s ease';
    }

    // Inject shake keyframe
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%,100% { transform:translateX(0); }
            20%      { transform:translateX(-8px); }
            40%      { transform:translateX(8px); }
            60%      { transform:translateX(-6px); }
            80%      { transform:translateX(6px); }
        }
    `;
    document.head.appendChild(style);

});
