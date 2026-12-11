/* ============================================================
   INTEGRARY — Script Principal
   Autor: DeepSeek (Programador Sênior)
   Funcionalidades:
   1. Header com efeito scroll
   2. Menu hambúrguer mobile
   3. Scroll spy (link ativo conforme seção)
   4. Contadores animados das estatísticas
   5. Animações on-scroll (Intersection Observer)
   6. Validação + feedback do formulário
   7. Botão voltar ao topo
   8. Ano dinâmico no footer
   9. Fechar menu ao clicar em link (mobile)
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     HELPERS
     ============================================================ */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     1. HEADER — EFEITO SCROLL
     ============================================================ */
  const header = $('#header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  /* ============================================================
     2. MENU HAMBÚRGUER (MOBILE)
     ============================================================ */
  const hamburger = $('#hamburger');
  const nav = $('#nav');

  function toggleMenu() {
    const isOpen = nav.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    nav.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger && nav) {
    hamburger.addEventListener('click', toggleMenu);

    // Fecha menu ao clicar em qualquer link interno
    $$('.nav-link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Fecha ao clicar fora (mobile)
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });

    // Fecha com tecla ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /* ============================================================
     3. SCROLL SPY — LINK ATIVO CONFORME SEÇÃO VISÍVEL
     ============================================================ */
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  function updateActiveLink() {
    const scrollY = window.scrollY + 120; // compensa header fixo
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        currentId = section.id;
      }
    });

    // Se estiver no topo absoluto, força "home"
    if (window.scrollY < 100) currentId = 'home';

    navLinks.forEach((link) => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === `#${currentId}`
      );
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ============================================================
     4. CONTADORES ANIMADOS (HERO)
     ============================================================ */
  const counters = $$('.stat-number');
  let countersStarted = false;

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1800; // ms
    const start = performance.now();
    const suffix = el.dataset.suffix || '';

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Easing ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('pt-BR') + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('pt-BR') + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  function startCounters() {
    if (countersStarted) return;
    countersStarted = true;
    counters.forEach(animateCounter);
  }

  /* ============================================================
     5. INTERSECTION OBSERVER — ANIMAÇÕES ON-SCROLL
     ============================================================ */
  const revealTargets = $$(
    '.section-header, .about-text, .about-cards, .service-card, ' +
    '.diff-card, .company-info, .location-card, .contact-item, ' +
    '.contact-form, .privacy-block'
  );

  // Prepara estado inicial
  revealTargets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.25,0.8,0.25,1)';
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Delay escalonado para cards da mesma fileira
          const delay = (i % 6) * 90;
          setTimeout(() => {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // Observer específico para iniciar os contadores quando o hero aparecer
  const heroStats = $('.hero-stats');
  if (heroStats && counters.length) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startCounters();
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    statsObserver.observe(heroStats);
  }

  /* ============================================================
     6. FORMULÁRIO DE CONTATO — VALIDAÇÃO E FEEDBACK
     ============================================================ */
  const form = $('#contactForm');
  const feedback = $('#formFeedback');

  const validators = {
    name: (v) => v.trim().length >= 3 || 'Informe seu nome completo (mín. 3 letras).',
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ||
      'Informe um e-mail válido.',
    subject: (v) => v !== '' || 'Selecione um assunto.',
    message: (v) =>
      v.trim().length >= 10 || 'Descreva sua mensagem (mín. 10 caracteres).',
  };

  function validateField(field) {
    const name = field.name;
    const validator = validators[name];
    if (!validator) return true; // phone é opcional

    const result = validator(field.value);
    const isValid = result === true;

    field.classList.toggle('error', !isValid);
    return isValid;
  }

  function showFeedback(message, type) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
  }

  if (form) {
    // Validação em tempo real (on blur)
    $$('input, select, textarea', form).forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let allValid = true;
      $$('input, select, textarea', form).forEach((field) => {
        if (!validateField(field)) allValid = false;
      });

      if (!allValid) {
        showFeedback('⚠️ Por favor, corrija os campos destacados.', 'error');
        return;
      }

      // Simulação de envio (troque por fetch real quando tiver backend)
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

      setTimeout(() => {
        showFeedback(
          '✅ Mensagem enviada com sucesso! Entraremos em contato em breve.',
          'success'
        );
        form.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;

        // Limpa classes de erro residuais
        $$('input, select, textarea', form).forEach((f) =>
          f.classList.remove('error')
        );

        // Remove feedback depois de 8s
        setTimeout(() => showFeedback('', ''), 8000);
      }, 1400);
    });
  }

  /* ============================================================
     7. BOTÃO VOLTAR AO TOPO
     ============================================================ */
  const backToTop = $('#backToTop');

  function handleBackToTopVisibility() {
    if (!backToTop) return;
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }

  if (backToTop) {
    window.addEventListener('scroll', handleBackToTopVisibility, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    handleBackToTopVisibility();
  }

  /* ============================================================
     8. ANO DINÂMICO NO FOOTER
     ============================================================ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     9. SCROLL SUAVE PARA LINKS INTERNOS
     (fallback caso o navegador não suporte scroll-behavior)
     ============================================================ */
  const supportsSmoothScroll =
    'scrollBehavior' in document.documentElement.style;

  if (!supportsSmoothScroll) {
    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#' || targetId.length < 2) return;
        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ============================================================
     10. PARALLAX SUAVE NOS SHAPES DO HERO (desktop only)
     ============================================================ */
  const shapes = $$('.shape');
  if (shapes.length && window.matchMedia('(min-width: 861px)').matches) {
    let rafId = null;
    window.addEventListener(
      'scroll',
      () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          const y = window.scrollY;
          shapes.forEach((shape, i) => {
            const speed = (i + 1) * 0.12;
            shape.style.transform = `translateY(${y * speed}px)`;
          });
          rafId = null;
        });
      },
      { passive: true }
    );
  }

  /* ============================================================
     11. LOG DE BOAS-VINDAS (remova em produção se preferir)
     ============================================================ */
  console.log(
    '%c💧 Integrary | Soluções em Saneamento',
    'background: linear-gradient(90deg,#1976d2,#00bcd4); color:#fff; padding:8px 16px; border-radius:6px; font-weight:700; font-size:14px;'
  );
  console.log(
    '%cSite desenvolvido com foco em performance, acessibilidade e SEO.',
    'color:#00897b; font-weight:500;'
  );
})();
