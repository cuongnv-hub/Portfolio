

(function () {
  'use strict';


  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null };
  let animationId;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }

  function initParticles() {
    const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 80);
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        z: Math.random() * 1000,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        vz: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.5 + 0.5,
      });
    }
  }

  function project3D(p) {
    const fov = 800;
    const scale = fov / (fov + p.z);
    return {
      x: p.x * scale + (canvas.width * (1 - scale)) / 2,
      y: p.y * scale + (canvas.height * (1 - scale)) / 2,
      scale,
      opacity: Math.max(0.1, scale),
    };
  }

  function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      if (p.z < 0 || p.z > 1000) p.vz *= -1;

      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          p.vx -= dx * 0.00005;
          p.vy -= dy * 0.00005;
        }
      }
    });

    const projected = particles.map((p) => ({ p, proj: project3D(p) }));
    projected.sort((a, b) => a.p.z - b.p.z);

    projected.forEach(({ p, proj }) => {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, p.radius * proj.scale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59, 130, 246, ${proj.opacity * 0.6})`;
      ctx.fill();
    });

    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i].proj;
        const b = projected[j].proj;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const opacity = (1 - dist / 120) * 0.15 * Math.min(a.opacity, b.opacity);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animationId = requestAnimationFrame(drawBackground);
  }

  function startBackground() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    resizeCanvas();
    drawBackground();
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animationId);
    resizeCanvas();
    drawBackground();
  });

  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  /* ─── 3D Tilt Effect for Cards ─── */
  function initTilt() {
    const tiltElements = document.querySelectorAll('[data-tilt]');

    tiltElements.forEach((el) => {

        const max = parseFloat(el.dataset.tiltMax) || 8;

        const inner =
            el.querySelector('.card-inner') ||
            el.querySelector('.reflection-inner') ||
            el;

        const isHero = el.classList.contains('hero-scene');

        let currentX = 0;
        let currentY = 0;

        let targetX = 0;
        let targetY = 0;
        let isHovering = false;
        let raf = null;

        function updateTilt() {

            const ease = isHovering ? 0.18 : 0.08;
            currentX += (targetX - currentX) * ease;
            currentY += (targetY - currentY) * ease; 

            if (isHero) {

                el.style.transform =
                    `perspective(1200px)
                     rotateX(${currentX * 0.3}deg)
                     rotateY(${currentY * 0.3}deg)`;

            } else {

                inner.style.transform =
                    `perspective(800px)
                     rotateX(${currentX}deg)
                     rotateY(${currentY}deg)
                     translateZ(10px)`;
            }

            raf = requestAnimationFrame(updateTilt);
        }

        raf = requestAnimationFrame(updateTilt);

        el.addEventListener('pointerenter', () => {
            isHovering = true;
        });

        el.addEventListener('pointermove', (e) => {

            if (
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ) return;

            const rect = el.getBoundingClientRect();

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            targetX =
                ((y - centerY) / centerY) * -max;

            targetY =
                ((x - centerX) / centerX) * max;
        });

el.addEventListener('pointerleave', () => {

    isHovering = false;

    targetX = 0;
    targetY = 0;
});
    });
}

  /* ─── Navigation Scroll Effect ─── */
  function initNav() {
    const nav = document.getElementById('nav');
    const toggle = document.getElementById('nav-toggle');
    const links = document.querySelector('.nav-links');

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    });

    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });

    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  /* ─── Scroll Reveal Animation ─── */
  function initReveal() {
    const cards = document.querySelectorAll('.project-card');
    const reflection = document.querySelector('.reflection-wrapper');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0) translateZ(0)';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    cards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(40px) translateZ(-20px)';
      card.style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`;
      observer.observe(card);
    });

    if (reflection) {
      reflection.style.opacity = '0';
      reflection.style.transform = 'translateY(30px)';
      reflection.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      observer.observe(reflection);
    }
  }

  /* ─── Smooth Active Section Highlight ─── */
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id], header[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.style.color =
                link.getAttribute('href') === `#${id}` ? '#f1f5f9' : '';
            });
          }
        });
      },
      { threshold: 0.3 }
    );

    sections.forEach((s) => observer.observe(s));
  }

  /* ─── Debug: card-link click diagnostics ─── */
  function initLinkDebug() {
    const DEBUG_ENDPOINT = 'http://127.0.0.1:7840/ingest/5cde2702-6eb8-4d0c-95c7-d257026ecc65';
    const SESSION_ID = 'a9686a';

    function debugLog(hypothesisId, location, message, data) {
      // #region agent log
      fetch(DEBUG_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': SESSION_ID },
        body: JSON.stringify({
          sessionId: SESSION_ID,
          runId: 'pre-fix',
          hypothesisId,
          location,
          message,
          data,
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion
    }

    const cardLinks = document.querySelectorAll('.card-link');
    debugLog('H-C', 'script.js:initLinkDebug', 'card-link href audit', {
      count: cardLinks.length,
      links: Array.from(cardLinks).map((a, i) => ({
        index: i + 1,
        href: a.getAttribute('href'),
        isPlaceholder: !a.href || a.getAttribute('href') === '#',
        target: a.target,
      })),
    });

    document.querySelector('.projects-grid')?.addEventListener(
      'click',
      (e) => {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const link = e.target.closest('.card-link');
        const cardInner = hit?.closest('.card-inner');
        debugLog('H-A', 'script.js:grid-click-capture', 'grid click captured', {
          clientX: e.clientX,
          clientY: e.clientY,
          targetTag: e.target.tagName,
          targetClass: e.target.className || null,
          hitTag: hit?.tagName || null,
          hitClass: hit?.className || null,
          hitIsCardLink: hit?.classList?.contains('card-link') || false,
          closestLinkHref: link?.href || null,
          cardInnerTransform: cardInner ? cardInner.style.transform || 'none' : null,
        });
      },
      true
    );

    cardLinks.forEach((link, i) => {
      link.addEventListener('click', (e) => {
        debugLog('H-B', 'script.js:card-link-click', 'card-link click received', {
          index: i + 1,
          href: link.href,
          defaultPrevented: e.defaultPrevented,
          pointerEvents: getComputedStyle(link).pointerEvents,
        });
      });

      link.addEventListener('click', (e) => {
        debugLog('H-E', 'script.js:card-link-navigate', 'navigation attempt', {
          index: i + 1,
          href: link.href,
          target: link.target,
          willOpenNewTab: link.target === '_blank',
        });
      });
    });
  }

  /* ─── Init ─── */
  document.addEventListener('DOMContentLoaded', () => {
    startBackground();
    initTilt();
    initNav();
    initReveal();
    initActiveNav();
    initLinkDebug();
  });
})();
