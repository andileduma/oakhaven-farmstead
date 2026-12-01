/* Oakhaven Farmstead & Agrihood | GSAP, Lenis & Interactive Modules */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenisInstance = null;

  /* 1. Lenis Smooth Scroll & GSAP ScrollTrigger Sync */
  function initMotionEngine() {
    if (typeof window.gsap === 'undefined') {
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (!prefersReducedMotion && typeof window.Lenis !== 'undefined') {
      lenisInstance = new window.Lenis({
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true,
        easing: function (t) {
          return Math.min(1, 1.001 - Math.pow(2, -10 * t));
        }
      });

      if (ScrollTrigger) {
        lenisInstance.on('scroll', ScrollTrigger.update);
      }

      gsap.ticker.add(function (time) {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    if (prefersReducedMotion) {
      const framedHero = document.querySelector('[data-hero-frame]');
      if (framedHero) {
        framedHero.style.transform = 'scale(1)';
      }
      return;
    }

    /* Section 01: Framed 32px Limestone Border Expanding Hero */
    const heroStage = document.querySelector('[data-hero-stage]');
    const heroFrame = document.querySelector('[data-hero-frame]');
    if (heroStage && heroFrame && ScrollTrigger) {
      gsap.to(heroFrame, {
        scale: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: heroStage,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });

      gsap.to(heroStage, {
        padding: 0,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: heroStage,
          start: 'top top',
          end: '+=320',
          scrub: 0.8
        }
      });
    }

    /* Section 04: Overlapping Dual Photo Parallax Field Notebook */
    if (ScrollTrigger) {
      document.querySelectorAll('[data-speed]').forEach(function (el) {
        const speed = parseFloat(el.getAttribute('data-speed') || '1');
        const shift = (1 - speed) * 260;
        gsap.to(el, {
          y: shift,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el.closest('[data-parallax-group]') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9
          }
        });
      });
    }

    /* Reveal Text Hooks (gsap.from + clearProps, zero static opacity 0 traps) */
    const textNodes = gsap.utils.toArray('[data-gsap="reveal-text"]');
    textNodes.forEach(function (elem) {
      const inHero = Boolean(elem.closest('.hero-limestone-stage, .subpage-hero'));
      if (inHero) {
        gsap.from(elem, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      } else if (ScrollTrigger) {
        gsap.from(elem, {
          y: 40,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: elem,
            start: 'top 85%',
            once: true
          }
        });
      }
    });

    /* Reveal Image Hooks (gsap.from + clearProps, zero static opacity 0 traps) */
    const imageNodes = gsap.utils.toArray('[data-gsap="reveal-image"]');
    imageNodes.forEach(function (elem) {
      if (ScrollTrigger) {
        gsap.from(elem, {
          scale: 1.05,
          opacity: 0,
          duration: 1.2,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: elem,
            start: 'top 85%',
            once: true
          }
        });
      }
    });
  }

  /* 2. Floating Hide On Scroll Header & Mobile Drawer */
  function initHeaderAndDrawer() {
    const header = document.querySelector('[data-site-header]');
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    const drawerClose = document.querySelector('[data-drawer-close]');

    if (header) {
      const hasFramedHero = Boolean(document.querySelector('[data-hero-stage]'));
      let lastY = window.scrollY || 0;

      function syncHeaderState() {
        const currentY = window.scrollY || 0;

        if (currentY > 40) {
          header.classList.add('is-scrolled');
          header.classList.remove('is-framed-top');
        } else {
          header.classList.remove('is-scrolled');
          if (hasFramedHero) {
            header.classList.add('is-framed-top');
          }
        }

        if (currentY > 180 && currentY > lastY + 8) {
          header.classList.add('is-hidden');
        } else if (currentY < lastY - 4 || currentY <= 120) {
          header.classList.remove('is-hidden');
        }

        lastY = currentY;
      }

      syncHeaderState();
      window.addEventListener('scroll', syncHeaderState, { passive: true });
    }

    if (menuToggle && drawer) {
      function setDrawerOpen(open) {
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
      }

      menuToggle.addEventListener('click', function () {
        setDrawerOpen(true);
      });

      if (drawerClose) {
        drawerClose.addEventListener('click', function () {
          setDrawerOpen(false);
        });
      }

      drawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setDrawerOpen(false);
        });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
          setDrawerOpen(false);
        }
      });
    }
  }

  /* 3. Smooth Same Page Anchor Navigation */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href*="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        const href = anchor.getAttribute('href') || '';
        const hashIndex = href.indexOf('#');
        if (hashIndex === -1) {
          return;
        }
        const pathPart = href.slice(0, hashIndex);
        const targetId = href.slice(hashIndex + 1).split('?')[0];
        const currentFile = window.location.pathname.split('/').pop() || 'index.html';
        const isSamePage =
          pathPart === '' ||
          pathPart === './' ||
          pathPart === './' + currentFile ||
          (currentFile === '' && pathPart === './index.html');

        if (!isSamePage || !targetId) {
          return;
        }

        const targetEl = document.getElementById(targetId);
        if (!targetEl) {
          return;
        }

        event.preventDefault();
        if (lenisInstance) {
          lenisInstance.scrollTo(targetEl, { duration: 1.15 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /* 4. Section 02: Dawn to Dusk Horizontal Drag Filmstrip */
  function initFilmstrip() {
    const viewport = document.querySelector('[data-filmstrip-viewport]');
    const prevBtn = document.querySelector('[data-filmstrip-prev]');
    const nextBtn = document.querySelector('[data-filmstrip-next]');
    const progressFill = document.querySelector('[data-filmstrip-progress]');

    if (!viewport) {
      return;
    }

    function updateProgress() {
      if (!progressFill) {
        return;
      }
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = viewport.scrollLeft / maxScroll;
      const clamped = Math.min(1, Math.max(0, ratio));
      progressFill.style.width = (24 + clamped * 76) + '%';
    }

    function nudgeRail(direction) {
      const slide = viewport.querySelector('.filmstrip-slide');
      const stepDistance = slide ? slide.offsetWidth + 64 : 420;
      const targetLeft = Math.max(
        0,
        Math.min(viewport.scrollWidth - viewport.clientWidth, viewport.scrollLeft + direction * stepDistance)
      );

      if (typeof window.gsap !== 'undefined' && !prefersReducedMotion) {
        window.gsap.to(viewport, {
          scrollLeft: targetLeft,
          duration: 0.7,
          ease: 'power3.out',
          onUpdate: updateProgress
        });
      } else {
        viewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        nudgeRail(-1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        nudgeRail(1);
      });
    }

    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let movedDistance = 0;

    viewport.addEventListener('pointerdown', function (event) {
      if (event.target.closest('a, button')) {
        return;
      }
      isPointerDown = true;
      movedDistance = 0;
      startX = event.clientX;
      startScrollLeft = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener('pointermove', function (event) {
      if (!isPointerDown) {
        return;
      }
      const delta = event.clientX - startX;
      movedDistance = Math.abs(delta);
      viewport.scrollLeft = startScrollLeft - delta * 1.15;
      updateProgress();
    });

    function stopDrag(event) {
      if (!isPointerDown) {
        return;
      }
      isPointerDown = false;
      viewport.classList.remove('is-dragging');
      if (event && viewport.hasPointerCapture && viewport.hasPointerCapture(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
    }

    viewport.addEventListener('pointerup', stopDrag);
    viewport.addEventListener('pointercancel', stopDrag);

    viewport.addEventListener('click', function (event) {
      if (movedDistance > 10) {
        event.preventDefault();
        movedDistance = 0;
      }
    }, true);

    viewport.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* 5. Section 07: Borderless Hairline Accordion */
  function initAccordion() {
    const accordions = document.querySelectorAll('[data-accordion]');
    accordions.forEach(function (group) {
      const items = Array.prototype.slice.call(group.querySelectorAll('[data-accordion-item]'));
      items.forEach(function (item) {
        const trigger = item.querySelector('[data-accordion-trigger]');
        if (!trigger) {
          return;
        }
        trigger.addEventListener('click', function () {
          const willOpen = !item.classList.contains('is-open');
          items.forEach(function (other) {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('[data-accordion-trigger]');
            if (otherBtn) {
              otherBtn.setAttribute('aria-expanded', 'false');
            }
          });
          if (willOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    });
  }

  /* 6. Section 09: 4 Question Private Land Tour Flow + Dual Query/Hash Prefill */
  function initTourFlow() {
    const root = document.querySelector('[data-tour-flow]');
    if (!root) {
      return;
    }

    const stage = root.querySelector('[data-flow-stage]');
    const panels = Array.prototype.slice.call(root.querySelectorAll('[data-flow-panel]'));
    const counterEl = root.querySelector('[data-flow-counter]');
    const prefillNoteEl = root.querySelector('[data-flow-prefill-note]');
    const progressEl = root.querySelector('[data-flow-progress]');
    const backBtn = root.querySelector('[data-flow-back]');
    const nextBtn = root.querySelector('[data-flow-next]');
    const submitBtn = root.querySelector('[data-flow-submit]');
    const errorEl = root.querySelector('[data-flow-error]');
    const confirmationEl = root.querySelector('[data-flow-confirmation]');
    const restartBtn = root.querySelector('[data-flow-restart]');
    const progressMeta = root.querySelector('[data-flow-progress-wrap]');
    const navBar = root.querySelector('[data-flow-actions]');

    const confirmations = {
      growers: {
        specialistName: 'Oakhaven In House Land Specialist & Growers Collective Manager',
        headline: 'Your private land tour is confirmed',
        message: 'Thank you for your enquiry, and our Oakhaven In House Land Specialist will confirm your preferred arrival time within minutes. We have also arranged a relaxed ten minute introduction with our Growers Collective Manager to show you how the orchards and pastures are cared for year round.',
        summaryTitle: 'Pre Viewing Land Summary',
        summaryPoints: [
          'Levies & Growers Care: Estate levies include shared pasture mowing, orchard upkeep, firebreaks, and Heritage Barn Deli access with zero farm administration.',
          'Water & Solar Certainty: Every stand carries a licensed borehole allocation, rainwater storage guidance, and three phase solar readiness.',
          'Gatehouse Arrival: Visitors enter through the Main Valley Gatehouse where our specialist meets you with cold spring water and a printed hamlet map.'
        ]
      },
      equestrian: {
        specialistName: 'Oakhaven In House Land Specialist & Equestrian Manager',
        headline: 'Your private land tour is confirmed',
        message: 'Thank you for your enquiry, and our Oakhaven In House Land Specialist will confirm your preferred arrival time within minutes. We have also scheduled a ten minute walk through the timber stables and turnout paddocks with our Equestrian Manager.',
        summaryTitle: 'Pre Viewing Land Summary',
        summaryPoints: [
          'Stabling & Trails: Direct paddock turnout, full livery support, lunging arenas, and thirty two kilometres of maintained bridle paths are part of valley care.',
          'Water & Paddock Health: Licensed borehole allocations and managed grazing rotation keep private paddocks lush through every season.',
          'Gatehouse Arrival: Arrive at the Main Valley Gatehouse ten minutes early for a scenic 4x4 drive across The Homestead Paddocks and riding trails.'
        ]
      },
      architectural: {
        specialistName: 'Oakhaven In House Land Specialist & Estate Architectural Advisor',
        headline: 'Your private land tour is confirmed',
        message: 'Thank you for your enquiry, and our Oakhaven In House Land Specialist will confirm your preferred arrival time within minutes. We have also arranged a ten minute overview with our Estate Architectural Advisor covering two homestead plus barn zoning on your preferred farmettes.',
        summaryTitle: 'Pre Viewing Land Summary',
        summaryPoints: [
          'Two Homes Plus Barn Rights: Qualifying Meadow Dam and Homestead Paddock farmettes allow two independent dwellings plus a barn with no rushed build deadline.',
          'Utilities & Shared Care: Licensed borehole allocations, three phase solar readiness, and full Growers Collective land maintenance keep shared family living effortless.',
          'Gatehouse Arrival: Meet our specialist at the Main Valley Gatehouse for a private 4x4 boundary tour and sunlit stand orientation review.'
        ]
      }
    };

    const state = {
      currentIndex: 0,
      journey: '',
      specialistKey: 'growers',
      priority: '',
      format: '',
      fullName: '',
      contactDetail: ''
    };

    function parseJourneyParam() {
      const searchParams = new URLSearchParams(window.location.search || '');
      let journeyValue = searchParams.get('journey');

      if (!journeyValue && window.location.hash && window.location.hash.indexOf('?') !== -1) {
        const hashQuery = window.location.hash.slice(window.location.hash.indexOf('?') + 1);
        const hashParams = new URLSearchParams(hashQuery);
        journeyValue = hashParams.get('journey');
      }

      return journeyValue ? journeyValue.trim().toLowerCase() : '';
    }

    function setError(message) {
      if (errorEl) {
        errorEl.textContent = message || '';
      }
    }

    function updateControls() {
      const total = panels.length;
      if (counterEl) {
        counterEl.textContent = 'Question ' + (state.currentIndex + 1) + ' of ' + total;
      }
      if (progressEl) {
        progressEl.style.width = (((state.currentIndex + 1) / total) * 100) + '%';
      }
      if (backBtn) {
        backBtn.hidden = state.currentIndex === 0;
      }
      if (nextBtn) {
        nextBtn.hidden = state.currentIndex === total - 1;
      }
      if (submitBtn) {
        submitBtn.hidden = state.currentIndex !== total - 1;
      }
    }

    function showPanel(nextIndex, animate) {
      setError('');
      const targetIndex = Math.max(0, Math.min(panels.length - 1, nextIndex));

      function applyPanel() {
        state.currentIndex = targetIndex;
        panels.forEach(function (panel, idx) {
          panel.classList.toggle('is-active', idx === targetIndex);
        });
        updateControls();
      }

      if (!animate || prefersReducedMotion || !stage) {
        applyPanel();
        return;
      }

      stage.classList.add('is-transitioning');
      window.setTimeout(function () {
        applyPanel();
        window.requestAnimationFrame(function () {
          stage.classList.remove('is-transitioning');
        });
      }, 220);
    }

    function renderConfirmation() {
      const matched = confirmations[state.specialistKey] || confirmations.growers;
      const specEl = confirmationEl.querySelector('[data-confirm-specialist]');
      const headEl = confirmationEl.querySelector('[data-confirm-headline]');
      const msgEl = confirmationEl.querySelector('[data-confirm-message]');
      const titleEl = confirmationEl.querySelector('[data-confirm-summary-title]');
      const listEl = confirmationEl.querySelector('[data-confirm-summary-list]');

      if (specEl) {
        specEl.textContent = matched.specialistName;
      }
      if (headEl) {
        headEl.textContent = matched.headline;
      }
      if (msgEl) {
        msgEl.textContent = matched.message;
      }
      if (titleEl) {
        titleEl.textContent = matched.summaryTitle;
      }
      if (listEl) {
        listEl.innerHTML = '';
        matched.summaryPoints.forEach(function (point) {
          const li = document.createElement('li');
          li.textContent = point;
          listEl.appendChild(li);
        });
      }

      function revealConfirmation() {
        panels.forEach(function (panel) {
          panel.classList.remove('is-active');
        });
        if (progressMeta) {
          progressMeta.hidden = true;
        }
        if (navBar) {
          navBar.hidden = true;
        }
        confirmationEl.classList.add('is-active');
      }

      if (prefersReducedMotion || !stage) {
        revealConfirmation();
        return;
      }

      stage.classList.add('is-transitioning');
      window.setTimeout(function () {
        revealConfirmation();
        window.requestAnimationFrame(function () {
          stage.classList.remove('is-transitioning');
        });
      }, 220);
    }

    /* Bind option buttons across questions 1 to 3 */
    root.querySelectorAll('[data-flow-option]').forEach(function (button) {
      button.addEventListener('click', function () {
        const field = button.getAttribute('data-field');
        const value = button.getAttribute('data-value') || '';
        const specialist = button.getAttribute('data-specialist');
        const panel = button.closest('[data-flow-panel]');

        if (panel) {
          panel.querySelectorAll('[data-flow-option]').forEach(function (btn) {
            btn.classList.remove('is-selected');
            btn.setAttribute('aria-pressed', 'false');
          });
        }

        button.classList.add('is-selected');
        button.setAttribute('aria-pressed', 'true');

        if (field) {
          state[field] = value;
        }
        if (specialist) {
          state.specialistKey = specialist;
        }

        setError('');
        if (state.currentIndex < panels.length - 1) {
          window.setTimeout(function () {
            showPanel(state.currentIndex + 1, true);
          }, 180);
        }
      });
    });

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (state.currentIndex > 0) {
          showPanel(state.currentIndex - 1, true);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.currentIndex === 0 && !state.journey) {
          setError('Please choose how you picture your days on the land.');
          return;
        }
        if (state.currentIndex === 1 && !state.priority) {
          setError('Please choose what matters most for your household.');
          return;
        }
        if (state.currentIndex === 2 && !state.format) {
          setError('Please choose how you would prefer to explore Oakhaven.');
          return;
        }
        showPanel(state.currentIndex + 1, true);
      });
    }

    root.addEventListener('submit', function (event) {
      event.preventDefault();
      const nameInput = root.querySelector('input[name="fullName"]');
      const contactInput = root.querySelector('input[name="contactDetail"]');
      const fullName = nameInput ? nameInput.value.trim() : '';
      const contactDetail = contactInput ? contactInput.value.trim() : '';

      if (!fullName || !contactDetail) {
        setError('Please add your full name and preferred contact detail to confirm your tour.');
        return;
      }

      state.fullName = fullName;
      state.contactDetail = contactDetail;
      setError('');
      renderConfirmation();
    });

    if (restartBtn) {
      restartBtn.addEventListener('click', function () {
        confirmationEl.classList.remove('is-active');
        if (progressMeta) {
          progressMeta.hidden = false;
        }
        if (navBar) {
          navBar.hidden = false;
        }
        showPanel(0, true);
      });
    }

    /* Apply journey prefill from search or hash */
    const prefillJourney = parseJourneyParam();
    if (prefillJourney) {
      const matchedBtn = root.querySelector('[data-journey-key="' + prefillJourney + '"]');
      if (matchedBtn) {
        matchedBtn.classList.add('is-selected');
        matchedBtn.setAttribute('aria-pressed', 'true');
        state.journey = matchedBtn.getAttribute('data-value') || prefillJourney;
        state.specialistKey = matchedBtn.getAttribute('data-specialist') || 'growers';
        if (prefillNoteEl) {
          prefillNoteEl.textContent = 'Selected from your valley walk';
        }
      }
    }

    showPanel(0, false);

    if (window.location.hash && window.location.hash.indexOf('#enquire') === 0) {
      const enquireTarget = document.getElementById('enquire');
      if (enquireTarget) {
        window.setTimeout(function () {
          if (lenisInstance) {
            lenisInstance.scrollTo(enquireTarget, { duration: 1.0 });
          } else {
            enquireTarget.scrollIntoView({ behavior: 'smooth' });
          }
        }, 120);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeaderAndDrawer();
    initMotionEngine();
    initSmoothAnchors();
    initFilmstrip();
    initAccordion();
    initTourFlow();
  });
})();
