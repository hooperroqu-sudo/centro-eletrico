/* =========================================================
   CASA ELETRICISTA — script.js
   Autor: Dev Sênior (30+ anos)
   Recursos: menu mobile, scroll suave, validação, reveal,
             máscara de telefone, back-to-top, link ativo
   ========================================================= */

(function () {
  'use strict';

  /* ===== ATALHOS ===== */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ===== UTILITÁRIOS ===== */
  const debounce = (fn, delay = 150) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  /* =====================================================
     1. MENU MOBILE (HAMBÚRGUER)
     ===================================================== */
  function initMobileMenu() {
    const hamburger = $('#hamburger');
    const nav       = $('#nav');
    if (!hamburger || !nav) return;

    const toggleMenu = (force) => {
      const isOpen = typeof force === 'boolean'
        ? force
        : !nav.classList.contains('open');

      nav.classList.toggle('open', isOpen);
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    hamburger.addEventListener('click', () => toggleMenu());

    // Fecha ao clicar em um link do menu
    $$('.nav__link', nav).forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    // Fecha ao clicar fora (overlay)
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('open')) return;
      const insideNav = nav.contains(e.target);
      const insideBtn = hamburger.contains(e.target);
      if (!insideNav && !insideBtn) toggleMenu(false);
    });

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        toggleMenu(false);
        hamburger.focus();
      }
    });

    // Fecha ao redimensionar para desktop
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 768 && nav.classList.contains('open')) {
        toggleMenu(false);
      }
    }, 200));
  }

  /* =====================================================
     2. HEADER STICKY (sombra ao rolar)
     ===================================================== */
  function initHeaderScroll() {
    const header = $('#header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* =====================================================
     3. LINK ATIVO NO MENU (scroll spy)
     ===================================================== */
  function initScrollSpy() {
    const sections = $$('main section[id]');
    const links    = $$('.nav__link');
    if (!sections.length || !links.length) return;

    const map = new Map();
    links.forEach(link => {
      const id = link.getAttribute('href')?.replace('#', '');
      if (id) map.set(id, link);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const link = map.get(entry.target.id);
        if (!link) return;

        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      });
    }, {
      rootMargin: '-40% 0px -55% 0px',
      threshold: 0
    });

    sections.forEach(section => observer.observe(section));
  }

  /* =====================================================
     4. SCROLL SUAVE (fallback + compensação do header)
     ===================================================== */
  function initSmoothScroll() {
    const header = $('#header');
    const offset = () => (header ? header.offsetHeight : 0) + 10;

    $$('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;

        const target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();

        const top = target.getBoundingClientRect().top
                  + window.scrollY
                  - offset();

        window.scrollTo({ top, behavior: 'smooth' });

        // Atualiza URL sem "pular"
        history.replaceState(null, '', id);
      });
    });
  }

  /* =====================================================
     5. BOTÃO VOLTAR AO TOPO
     ===================================================== */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;

    const toggle = () => {
      btn.classList.toggle('show', window.scrollY > 400);
    };

    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =====================================================
     6. ANO AUTOMÁTICO NO FOOTER
     ===================================================== */
  function initYear() {
    const el = $('#ano');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* =====================================================
     7. MÁSCARA DE TELEFONE (BR)
     ===================================================== */
  function initPhoneMask() {
    const input = $('#telefone');
    if (!input) return;

    const format = (value) => {
      const digits = value.replace(/\D/g, '').slice(0, 11);

      if (digits.length === 0) return '';
      if (digits.length <= 2)  return `(${digits}`;
      if (digits.length <= 6)  return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    };

    input.addEventListener('input', (e) => {
      e.target.value = format(e.target.value);
    });
  }

  /* =====================================================
     8. VALIDAÇÃO + ENVIO DO FORMULÁRIO
     ===================================================== */
  function initContactForm() {
    const form   = $('#contactForm');
    const status = $('#formStatus');
    if (!form) return;

    const fields = {
      nome:     { el: $('#nome'),     required: true, min: 3 },
      email:    { el: $('#email'),    required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
      telefone: { el: $('#telefone'), required: false },
      mensagem: { el: $('#mensagem'), required: true, min: 10 }
    };

    const setError = (el, message) => {
      el.classList.add('error');
      el.setAttribute('aria-invalid', 'true');
      return message;
    };

    const clearError = (el) => {
      el.classList.remove('error');
      el.removeAttribute('aria-invalid');
    };

    const validate = () => {
      const errors = [];

      Object.entries(fields).forEach(([name, cfg]) => {
        const { el, required, min, pattern } = cfg;
        if (!el) return;

        clearError(el);
        const value = el.value.trim();

        if (required && !value) {
          errors.push(setError(el, `O campo "${name}" é obrigatório.`));
          return;
        }

        if (min && value.length < min) {
          errors.push(setError(el, `O campo "${name}" deve ter ao menos ${min} caracteres.`));
          return;
        }

        if (pattern && value && !pattern.test(value)) {
          errors.push(setError(el, `Informe um e-mail válido.`));
        }
      });

      return errors;
    };

    // Limpa erro ao digitar
    Object.values(fields).forEach(({ el }) => {
      if (!el) return;
      el.addEventListener('input', () => clearError(el));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const errors = validate();

      if (errors.length) {
        status.textContent = errors[0];
        status.className = 'form__status error';
        status.setAttribute('role', 'alert');
        const firstError = $('.error', form);
        if (firstError) firstError.focus();
        return;
      }

      // Simula envio (aqui você integraria com backend / Formspree / EmailJS)
      status.textContent = 'Enviando...';
      status.className = 'form__status';
      status.removeAttribute('role');

      const submitBtn = $('.form__submit', form);
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      setTimeout(() => {
        status.textContent = '✅ Mensagem enviada! Entraremos em contato em breve.';
        status.className = 'form__status success';
        form.reset();

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar Mensagem';
        }

        setTimeout(() => {
          status.textContent = '';
          status.className = 'form__status';
        }, 6000);
      }, 1200);
    });
  }

  /* =====================================================
     9. REVEAL ON SCROLL (animações de entrada)
     ===================================================== */
  function initReveal() {
    const targets = [
      '.section__head',
      '.cat-card',
      '.service-card',
      '.diff',
      '.testimonial',
      '.sobre__text',
      '.sobre__card',
      '.contact-list li',
      '.form',
      '.policy__content h3',
      '.policy__content p'
    ];

    const elements = targets.flatMap(sel => $$(sel));
    if (!elements.length) return;

    elements.forEach((el, i) => {
      el.classList.add('reveal');
      // pequeno atraso escalonado (até 6 itens)
      const delay = Math.min(i % 6, 5) * 60;
      el.style.transitionDelay = `${delay}ms`;
    });

    if (!('IntersectionObserver' in window)) {
      elements.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    });

    elements.forEach(el => observer.observe(el));
  }

  /* =====================================================
     10. EFEITO PARALLAX SUAVE NO HERO (leve)
     ===================================================== */
  function initHeroParallax() {
    const visual = $('.hero__visual');
    if (!visual) return;

    // desativa em mobile e para quem prefere movimento reduzido
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    let rafId = null;

    const onScroll = () => {
      if (window.innerWidth < 768) return;
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 800) {
          visual.style.transform = `translateY(${y * 0.08}px)`;
        }
        rafId = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* =====================================================
     11. CONTADOR ANIMADO (diferenciais / sobre)
     ===================================================== */
  function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length) return;

    const animate = (el) => {
      const target = Number(el.dataset.counter) || 0;
      const duration = 1500;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  /* =====================================================
     12. LOG DE INICIALIZAÇÃO (debug amigável)
     ===================================================== */
  function boot() {
    initMobileMenu();
    initHeaderScroll();
    initScrollSpy();
    initSmoothScroll();
    initBackToTop();
    initYear();
    initPhoneMask();
    initContactForm();
    initReveal();
    initHeroParallax();
    initCounters();

    console.log(
      '%c⚡ Casa Eletricista — Site carregado com sucesso',
      'background:#FFC107;color:#002171;font-weight:bold;padding:4px 10px;border-radius:4px;'
    );
  }

  /* ===== START ===== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
