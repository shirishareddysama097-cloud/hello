/* =====================================================
   STUDIOFLOW AI | INTERACTIVE SCRIPTS
   ===================================================== */

(function () {
  'use strict';

  /* ===================================================
     STICKY GLASS NAVBAR EFFECT
     =================================================== */
  const navbar = document.getElementById('navbar');

  function handleNavbarScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  // Call once on load in case page was refreshed scrolled down
  handleNavbarScroll();

  /* ===================================================
     MOBILE NAVIGATION MENU
     =================================================== */
  const menuBtn = document.getElementById('menu-btn');
  const navLinks = document.getElementById('nav-links');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuBtn.classList.toggle('active');
      menuBtn.setAttribute('aria-expanded', isOpen);
      
      // Prevent body scrolling when mobile nav is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile nav when clicking on a link
    navLinks.querySelectorAll('.navbar__link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.classList.remove('active');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ===================================================
     SCROLL REVEAL ANIMATIONS (Intersection Observer)
     =================================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Once animated, no need to keep observing
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('visible'));
  }

  /* ===================================================
     INTERACTIVE AI QUOTATION CALCULATOR
     =================================================== */
  const areaSlider = document.getElementById('area-slider');
  const sliderVal = document.getElementById('slider-val');
  const quoteResultPrice = document.getElementById('quote-result-price');
  const quoteRoomBtns = document.querySelectorAll('.interactive-quote__btn');
  
  // Dashboard mockup targets to sync live state
  const dashboardAiDesc = document.querySelector('.dashboard__ai-desc');
  const dashboardAiTitle = document.querySelector('.dashboard__ai-title');

  let activeFactor = 15; // default living room factor
  let activeRoomName = "Living Room";

  function calculateQuote() {
    if (!areaSlider || !quoteResultPrice) return;
    
    const area = parseInt(areaSlider.value, 10);
    const estPrice = area * activeFactor;

    // Format price to local USD format (e.g. $18,000)
    const formattedPrice = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(estPrice);

    // Update quote calculator result
    quoteResultPrice.textContent = formattedPrice;
    sliderVal.textContent = area;

    // Sync values with the Dashboard AI Widget (highly responsive UX!)
    if (dashboardAiDesc) {
      dashboardAiDesc.textContent = `Estimate for ${area} sq.ft ${activeRoomName.toLowerCase()}: ${formattedPrice}!`;
    }
  }

  if (areaSlider) {
    areaSlider.addEventListener('input', calculateQuote);

    // Setup room selection button click events
    quoteRoomBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Clear active classes from other buttons
        quoteRoomBtns.forEach(b => b.classList.remove('interactive-quote__btn--active'));
        
        // Mark clicked button as active
        btn.classList.add('interactive-quote__btn--active');

        // Extract pricing factors and text
        activeFactor = parseFloat(btn.getAttribute('data-factor'));
        activeRoomName = btn.textContent.trim();

        // Calculate quotation with new factor
        calculateQuote();
      });
    });

    // Run initial calculation to sync default states
    calculateQuote();
  }

  /* ===================================================
     INTERACTIVE WORKFLOW STEP TIMELINE (AUTO-PLAYING)
     =================================================== */
  const steps = document.querySelectorAll('.workflow__step');
  const progressBar = document.getElementById('workflow-progress');
  let currentStepIndex = 0;
  let autoplayInterval;
  const autoplayDuration = 4500; // 4.5 seconds per step

  function setWorkflowStep(index) {
    if (steps.length === 0) return;

    steps.forEach((step, idx) => {
      if (idx === index) {
        step.classList.add('active');
        step.setAttribute('aria-expanded', 'true');
      } else {
        step.classList.remove('active');
        step.setAttribute('aria-expanded', 'false');
      }
    });

    // Update timeline progress bar width
    if (progressBar) {
      const percentage = (index / (steps.length - 1)) * 100;
      progressBar.style.width = `${percentage}%`;
    }

    currentStepIndex = index;
  }

  function startAutoplay() {
    autoplayInterval = setInterval(() => {
      const nextIndex = (currentStepIndex + 1) % steps.length;
      setWorkflowStep(nextIndex);
    }, autoplayDuration);
  }

  function stopAutoplay() {
    if (autoplayInterval) {
      clearInterval(autoplayInterval);
    }
  }

  // Bind clicks to each timeline node
  steps.forEach((step, idx) => {
    step.addEventListener('click', () => {
      // User manual click stops autoplay
      stopAutoplay();
      setWorkflowStep(idx);
    });
  });

  // Initialize progress bar and start auto rotation
  if (steps.length > 0) {
    setWorkflowStep(0);
    // Observe the section so autoplay only runs when it is visible
    if ('IntersectionObserver' in window) {
      const workflowSection = document.getElementById('workflow');
      const workflowObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            startAutoplay();
          } else {
            stopAutoplay();
          }
        });
      }, { threshold: 0.15 });

      if (workflowSection) workflowObserver.observe(workflowSection);
    } else {
      startAutoplay();
    }
  }

  /* ===================================================
     SMOOTH LINK TARGET SCROLLING (ACCESSIBLE OFFSETS)
     =================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        
        // Account for fixed height of navbar
        const navHeight = navbar ? navbar.offsetHeight : 70;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 15;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Retain focus control for screen readers
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ===================================================
     CONSOLE BRANDING & CREDITS
     =================================================== */
  console.log(
    '%c🏡 StudioFlow AI %c Operating System for Interior Design Studios.',
    'color: #0052FF; font-family: "Inter", sans-serif; font-size: 14px; font-weight: bold;',
    'color: #64748B; font-size: 12px;'
  );

})();
