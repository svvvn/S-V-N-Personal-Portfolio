// ===== PERFORMANCE & CLEANUP UTILITIES =====
const PERFORMANCE_CONFIG = {
  enableParallax: window.innerWidth > 768,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  enableAnimations: true
};

// Cleanup array for intervals and timeouts
const cleanupQueue = [];

// Utility function to safely add timers
function addToCleanup(timer) {
  cleanupQueue.push(timer);
  return timer;
}

// Cleanup function
function cleanup() {
  cleanupQueue.forEach(timer => clearTimeout(timer));
  cleanupQueue.length = 0;
}

// ===== MAIN INITIALIZATION =====
document.addEventListener("DOMContentLoaded", () => {
  try {
    // Initialize all features
    initBackgroundSlider();
    initTypingEffects();
    initScrollAnimations();
    initParallaxEffect();
    initActiveNavigation();
    initLoadingScreen();
    
    // Error boundary for debugging
    window.addEventListener('error', (e) => {
      console.warn('Portfolio Error:', e.message);
    });
  } catch (error) {
    console.error('Initialization Error:', error);
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', cleanup);

// ===== 1. LOADING SCREEN =====
function initLoadingScreen() {
  try {
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.body.classList.add('loaded');
      }, 300);
    });

    // Fallback if load event doesn't fire
    const fallbackTimer = setTimeout(() => {
      document.body.classList.add('loaded');
    }, 3000);
    
    addToCleanup(fallbackTimer);
  } catch (error) {
    console.error('Loading screen error:', error);
    document.body.classList.add('loaded');
  }
}

// ===== 2. BACKGROUND IMAGE SLIDER =====
function initBackgroundSlider() {
  try {
    const layers = document.querySelectorAll(".bg-layer");
    
    if (!layers || layers.length <= 1) return;

    let currentIdx = 0;

    const sliderInterval = setInterval(() => {
      try {
        layers.forEach((l) => l.classList.remove("active"));
        currentIdx = (currentIdx + 1) % layers.length;
        layers[currentIdx].classList.add("active");
      } catch (error) {
        console.error('Background slider error:', error);
        clearInterval(sliderInterval);
      }
    }, 5000);

    addToCleanup(sliderInterval);
  } catch (error) {
    console.error('Background slider initialization error:', error);
  }
}

// ===== 3. OPTIMIZED TYPING EFFECTS =====
function initTypingEffects() {
  try {
    // Main typing effect (name + role)
    const typingEl = document.getElementById("typing");
    if (typingEl && !PERFORMANCE_CONFIG.reducedMotion) {
      typingEffect(typingEl, ["S V N", "Front-End Developer"]);
    } else if (typingEl) {
      typingEl.textContent = "S V N";
    }

    // Tagline typing effect
    const typingTaglineEl = document.getElementById("typingg");
    if (typingTaglineEl && !PERFORMANCE_CONFIG.reducedMotion) {
      typingLoop(
        typingTaglineEl,
        "Turning complex ideas into elegant digital realities . . ."
      );
    } else if (typingTaglineEl) {
      typingTaglineEl.textContent = "Turning complex ideas into elegant digital realities . . .";
    }
  } catch (error) {
    console.error('Typing effects error:', error);
  }
}

// Typing effect for multiple texts (with cleanup)
function typingEffect(el, texts, speed = 100, delay = 1500) {
  if (!el || !texts || texts.length === 0) return;

  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let isRunning = true;

  function loop() {
    // Check if element still exists and is visible
    if (!document.body.contains(el) || !isRunning) {
      return;
    }

    try {
      const text = texts[textIndex];
      el.textContent = text.slice(0, charIndex);

      charIndex += isDeleting ? -1 : 1;

      if (!isDeleting && charIndex === text.length) {
        const pauseTimer = addToCleanup(
          setTimeout(() => (isDeleting = true), delay)
        );
      }

      if (isDeleting && charIndex === 0) {
        isDeleting = false;
        textIndex = (textIndex + 1) % texts.length;
      }

      const loopTimer = addToCleanup(
        setTimeout(loop, isDeleting ? speed / 2 : speed)
      );
    } catch (error) {
      console.error('Typing loop error:', error);
      isRunning = false;
    }
  }

  loop();

  // Return cleanup function
  return () => {
    isRunning = false;
  };
}

// Typing loop for single text (with cleanup)
function typingLoop(el, text, typeSpeed = 60, deleteSpeed = 40, delay = 1500) {
  if (!el || !text) return;

  let i = 0;
  let deleting = false;
  let isRunning = true;

  function loop() {
    // Check if element still exists
    if (!document.body.contains(el) || !isRunning) {
      return;
    }

    try {
      el.textContent = text.substring(0, i);

      if (!deleting) i++;
      else i--;

      if (!deleting && i === text.length) {
        const pauseTimer = addToCleanup(
          setTimeout(() => (deleting = true), delay)
        );
      }

      if (deleting && i === 0) {
        deleting = false;
      }

      const loopTimer = addToCleanup(
        setTimeout(loop, deleting ? deleteSpeed : typeSpeed)
      );
    } catch (error) {
      console.error('Typing loop error:', error);
      isRunning = false;
    }
  }

  loop();

  // Return cleanup function
  return () => {
    isRunning = false;
  };
}

// ===== 4. SCROLL ANIMATIONS WITH INTERSECTION OBSERVER =====
function initScrollAnimations() {
  try {
    if (PERFORMANCE_CONFIG.reducedMotion) {
      // Skip animations if user prefers reduced motion
      document.querySelectorAll('.reveal, .s-left, .s-right').forEach(el => {
        el.classList.add('active');
      });
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            // Optionally unobserve after activation for performance
            // revealObserver.unobserve(entry.target);
          }
        });
      },
      { 
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    document.querySelectorAll(".reveal, .s-left, .s-right").forEach((el) => {
      if (el) revealObserver.observe(el);
    });
  } catch (error) {
    console.error('Scroll animations error:', error);
  }
}

// ===== 5. OPTIMIZED PARALLAX EFFECT WITH RAF =====
function initParallaxEffect() {
  if (!PERFORMANCE_CONFIG.enableParallax || PERFORMANCE_CONFIG.reducedMotion) {
    return;
  }

  try {
    const bgContainer = document.querySelector(".bg-container");
    if (!bgContainer) return;

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    // Throttled mouse move handler
    let isThrottled = false;
    window.addEventListener("mousemove", (e) => {
      if (isThrottled) return;
      
      isThrottled = true;
      setTimeout(() => {
        isThrottled = false;
      }, 16); // ~60fps

      mouseX = (e.clientX / window.innerWidth - 0.5) * 20;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 20;
    });

    function animate() {
      if (!document.body.contains(bgContainer)) {
        if (rafId) cancelAnimationFrame(rafId);
        return;
      }

      // Smooth interpolation
      currentX += (mouseX - currentX) * 0.1;
      currentY += (mouseY - currentY) * 0.1;

      // Only update if change is significant (performance optimization)
      if (Math.abs(mouseX - currentX) > 0.01 || Math.abs(mouseY - currentY) > 0.01) {
        bgContainer.style.transform = `translate(${currentX}px, ${currentY}px)`;
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    // Cleanup on window resize (disable parallax on mobile)
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 768) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        bgContainer.style.transform = 'none';
      } else if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    });
  } catch (error) {
    console.error('Parallax effect error:', error);
  }
}

// ===== 6. ACTIVE NAVIGATION ON SCROLL =====
function initActiveNavigation() {
  try {
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll(".links a");

    if (!sections || !navLinks || sections.length === 0 || navLinks.length === 0) {
      return;
    }

    const observerNav = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.id;
            
            navLinks.forEach((link) => {
              const href = link.getAttribute("href");
              if (href && href.includes(sectionId)) {
                link.classList.add("active");
              } else {
                link.classList.remove("active");
              }
            });
          }
        });
      },
      { 
        threshold: 0.5,
        rootMargin: '-20% 0px -20% 0px'
      }
    );

    sections.forEach((section) => {
      if (section) observerNav.observe(section);
    });
  } catch (error) {
    console.error('Active navigation error:', error);
  }
}

// ===== PERFORMANCE MONITORING (Development only) =====
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (window.performance && window.performance.timing) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log('📊 Page Load Time:', pageLoadTime + 'ms');
      }
    }, 0);
  });
}

// ===== SMOOTH SCROLL POLYFILL FOR OLDER BROWSERS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    
    // Skip skip-link
    if (href === '#main-content') return;
    
    const target = document.querySelector(href);
    
    if (target) {
      e.preventDefault();
      
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      // Update URL without triggering scroll
      if (history.pushState) {
        history.pushState(null, null, href);
      }
    }
  });
});

// ===== ACCESSIBILITY: Keyboard Navigation Enhancement =====
document.addEventListener('keydown', (e) => {
  // Allow users to close modals/overlays with Escape key (if you add them later)
  if (e.key === 'Escape') {
    // Future functionality
  }
  
  // Enhanced focus visibility
  if (e.key === 'Tab') {
    document.body.classList.add('keyboard-nav');
  }
});

document.addEventListener('mousedown', () => {
  document.body.classList.remove('keyboard-nav');
});

// ===== SERVICE WORKER REGISTRATION (Optional - for PWA) =====
// Uncomment if you want to add PWA functionality
/*
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => console.log('SW registered:', registration))
      .catch(error => console.log('SW registration failed:', error));
  });
}
*/

// ===== CONSOLE SIGNATURE =====
console.log(
  '%c👋 Welcome to SVN Portfolio! ',
  'background: #00e5ff; color: #000; font-size: 16px; font-weight: bold; padding: 10px;'
);
console.log(
  '%cInterested in working together? Let\'s connect!',
  'color: #00e5ff; font-size: 12px;'
);
console.log('%cEmail: sevven777111@gmail.com', 'color: #fff; font-size: 11px;');
console.log('%cGitHub: https://github.com/svvvn', 'color: #fff; font-size: 11px;');
