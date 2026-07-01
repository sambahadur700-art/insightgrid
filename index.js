// Toggle menu functionality
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const navbar = document.querySelector(".navbar");

let lastScrollY = window.scrollY;
let ticking = false;

// Scroll handler for navbar hide/show
function updateNavbar() {
  const currentScrollY = window.scrollY;
  if (currentScrollY > 100) {
    navbar.classList.add("scrolled");

    // Only toggle if scroll difference is significant
    if (Math.abs(currentScrollY - lastScrollY) > 10) {
      if (currentScrollY > lastScrollY) {
        navbar.classList.add("hidden");
        navbar.classList.remove("visible");
      } else {
        navbar.classList.remove("hidden");
        navbar.classList.add("visible");
      }
      lastScrollY = currentScrollY;
    }
  } else {
    navbar.classList.remove("scrolled", "hidden", "visible");
  }

  lastScrollY = currentScrollY;
  ticking = false;
}

// Optimized scroll event listener
window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(updateNavbar);
    ticking = true;
  }
});

// Function to close the menu
function closeMenu() {
  hamburger.classList.remove("open");
  navMenu.classList.remove("active");
}

// Toggle menu when hamburger is clicked
hamburger.addEventListener("click", (e) => {
  e.stopPropagation();
  hamburger.classList.toggle("open");
  navMenu.classList.toggle("active");
});

// Close menu when a nav link is clicked (for mobile)
document.querySelectorAll(".nav-link").forEach((n) =>
  n.addEventListener("click", () => {
    closeMenu();

    // Update active state
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.remove("active");
    });
    n.classList.add("active");
  }),
);

// Close menu when Get Started button is clicked
document
  .querySelector(".btn-get-started")
  .addEventListener("click", function (e) {
    e.stopPropagation();
    alert(
      "Get Started button clicked! This would typically redirect to a signup page or open a modal.",
    );
    closeMenu();
  });

// Close menu when clicking outside of it
document.addEventListener("click", (e) => {
  if (!navbar.contains(e.target) && navMenu.classList.contains("active")) {
    closeMenu();
  }
});

// Optional: Close menu when pressing Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navMenu.classList.contains("active")) {
    closeMenu();
  }
});

// Initialize navbar state
window.addEventListener("load", () => {
  if (window.scrollY > 100) {
    navbar.classList.add("scrolled");
  }
});

//crypto section
function initCryptoCard() {
  const card = document.getElementById("cryptoCard");
  const inner = document.getElementById("cryptoInner");

  const rotateAmplitude = 15;
  const scaleOnHover = 1.05;

  function isTouchDevice() {
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }

  if (!isTouchDevice()) {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const offsetX = e.clientX - rect.left - rect.width / 2;
      const offsetY = e.clientY - rect.top - rect.height / 2;

      const rotationX = (-offsetY / (rect.height / 2)) * rotateAmplitude;
      const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;

      inner.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg) scale(${scaleOnHover})`;
      inner.style.boxShadow = `0 25px 50px rgba(0, 0, 0, 0.5), 
                                 0 0 0 1px rgba(255, 255, 255, 0.1)`;
    });

    card.addEventListener("mouseenter", () => {
      inner.classList.add("crypto-hovered");
    });

    card.addEventListener("mouseleave", () => {
      inner.classList.remove("crypto-hovered");
      inner.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
      inner.style.boxShadow =
        "0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)";
    });
  } else {
    inner.classList.add("crypto-mobile-animate");
  }
}

document.addEventListener("DOMContentLoaded", initCryptoCard);

// card swap animation

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("cardSwapContainer");
  const cards = Array.from(container.querySelectorAll(".swap-card"));
  let order = cards.map((_, i) => i);
  let intervalId;

  const getOffsets = () => {
    const w = window.innerWidth;
    if (w <= 480) return { dx: 35, dy: 40 };
    if (w <= 992) return { dx: 45, dy: 50 };
    return { dx: 60, dy: 65 };
  };

  const makeSlot = (i, dx, dy, total) => {
    const scale = 1 - i * 0.05;
    return {
      x: i * dx * 0.8,
      y: -i * dy * 0.6,
      z: -i * dx,
      scale,
      zIndex: total - i,
    };
  };

  const placeNow = (el, slot, opacity = 1) => {
    gsap.set(el, {
      x: slot.x,
      y: slot.y,
      z: slot.z,
      scale: slot.scale,
      xPercent: -50,
      yPercent: -50,
      skewY: 5,
      zIndex: slot.zIndex,
      opacity: opacity,
      force3D: true,
    });
  };

  function init() {
    const total = cards.length;
    const { dx, dy } = getOffsets();
    cards.forEach((card, i) =>
      placeNow(card, makeSlot(i, dx, dy, total), i === 0 ? 1 : 0.85),
    );
  }

  function swap() {
    const total = cards.length;
    const [front, ...rest] = order;
    const frontEl = cards[front];
    const { dx, dy } = getOffsets();
    const tl = gsap.timeline();

    // move front card up & fade out smoothly
    tl.to(frontEl, {
      y: "-=130",
      opacity: 0,
      duration: 0.7,
      ease: "power3.inOut",
    });

    // move rest forward smoothly with slight stagger
    rest.forEach((idx, i) => {
      const el = cards[idx];
      const slot = makeSlot(i, dx, dy, total);
      tl.to(
        el,
        {
          x: slot.x,
          y: slot.y,
          z: slot.z,
          scale: slot.scale,
          opacity: i === 0 ? 1 : 0.6,
          duration: 0.7,
          ease: "power3.inOut",
        },
        "-=0.65",
      ); // overlapping start
      tl.set(el, { zIndex: slot.zIndex });
    });

    // reinsert front card at back (hidden) smoothly
    const backSlot = makeSlot(total - 1, dx, dy, total);
    tl.set(frontEl, {
      x: backSlot.x,
      y: backSlot.y,
      z: backSlot.z,
      scale: backSlot.scale,
      zIndex: backSlot.zIndex,
      opacity: 0,
    });

    // fade front card back in after small delay
    tl.to(frontEl, {
      opacity: 0.85,
      duration: 0.5,
      ease: "power3.inOut",
      delay: 0.3,
    });

    tl.call(() => {
      order = [...rest, front];
    });
  }

  function startCycle() {
    init();
    intervalId = setInterval(swap, 3000);
  }

  startCycle();

  container.addEventListener("mouseenter", () => clearInterval(intervalId));
  container.addEventListener("mouseleave", () => {
    intervalId = setInterval(swap, 3000);
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    clearInterval(intervalId);
    resizeTimer = setTimeout(() => startCycle(), 250);
  });
});

// hero section scripting
document.addEventListener("DOMContentLoaded", () => {
  const heroChangingWord = document.getElementById("hero-changing-word");
  const heroChangingImage = document.getElementById("hero-changing-image");

  const heroCycles = [
    {
      word: "AI Data Analytics",
      imagePath: "assets/images/hero.webp",
    },
    {
      word: "Business Intelligence",
      imagePath: "assets/images/hero2.webp",
    },
    {
      word: "Predictive Insights",
      imagePath: "assets/images/hero3.webp",
    },
    {
      word: "Real-Time Dashboards",
      imagePath: "assets/images/hero4.webp",
    },
  ];

  // ==========================
  // PRELOAD ALL IMAGES
  // ==========================
  heroCycles.forEach((item) => {
    const img = new Image();
    img.src = item.imagePath;
  });

  let heroCurrentIndex = 0;
  const heroIntervalTime = 3000;
  let isAnimating = false;

  function heroAnimateChange() {
    if (isAnimating) return;

    isAnimating = true;

    // Fade Out
    heroChangingWord.style.opacity = "0";
    heroChangingWord.style.transform = "translateY(15px)";

    heroChangingImage.style.opacity = "0";
    heroChangingImage.style.transform = "scale(0.95)";

    setTimeout(() => {
      heroCurrentIndex = (heroCurrentIndex + 1) % heroCycles.length;

      const heroNextCycle = heroCycles[heroCurrentIndex];

      heroChangingWord.textContent = heroNextCycle.word;

      const nextImage = new Image();

      // Success
      nextImage.onload = () => {
        heroChangingImage.src = nextImage.src;

        heroChangingWord.style.opacity = "1";
        heroChangingWord.style.transform = "translateY(0)";

        heroChangingImage.style.opacity = "1";
        heroChangingImage.style.transform = "scale(1)";

        isAnimating = false;
      };

      // Fallback if image fails
      nextImage.onerror = () => {
        heroChangingImage.src = heroNextCycle.imagePath;

        heroChangingWord.style.opacity = "1";
        heroChangingWord.style.transform = "translateY(0)";

        heroChangingImage.style.opacity = "1";
        heroChangingImage.style.transform = "scale(1)";

        isAnimating = false;
      };

      nextImage.src = heroNextCycle.imagePath;

      // Emergency fallback
      setTimeout(() => {
        if (isAnimating) {
          heroChangingImage.src = heroNextCycle.imagePath;

          heroChangingWord.style.opacity = "1";
          heroChangingWord.style.transform = "translateY(0)";

          heroChangingImage.style.opacity = "1";
          heroChangingImage.style.transform = "scale(1)";

          isAnimating = false;
        }
      }, 1000);
    }, 500);

    setTimeout(heroAnimateChange, heroIntervalTime);
  }

  // Initial content
  heroChangingWord.textContent = heroCycles[0].word;
  heroChangingImage.src = heroCycles[0].imagePath;

  heroChangingWord.style.opacity = "1";
  heroChangingImage.style.opacity = "1";

  // Start animation
  setTimeout(heroAnimateChange, heroIntervalTime);

  // Counter Animation
  function heroAnimateCounters() {
    const heroCounters = document.querySelectorAll(".hero-count-number");

    heroCounters.forEach((heroCounter) => {
      const heroTarget = parseFloat(heroCounter.getAttribute("data-target"));

      const heroDuration = 3000;
      const heroSteps = 60;
      const heroIncrement = heroTarget / heroSteps;
      const heroStepTime = heroDuration / heroSteps;

      let heroCurrent = 0;

      const heroTimer = setInterval(() => {
        heroCurrent += heroIncrement;

        if (heroCurrent >= heroTarget) {
          heroCounter.textContent = heroTarget.toFixed();
          clearInterval(heroTimer);
        } else {
          heroCounter.textContent = heroCurrent.toFixed(1);
        }
      }, heroStepTime);
    });
  }

  setTimeout(heroAnimateCounters, 1000);
});

// faq section

document.addEventListener("DOMContentLoaded", function () {
  // FAQ toggle functionality
  const faqItems = document.querySelectorAll(".faq-item");
  const showMoreBtn = document.querySelector(".show-more-btn");
  const hiddenFaqs = document.querySelector(".hidden-faqs");
  let showMore = false;

  // Set first FAQ as active by default
  faqItems[0].classList.add("active");

  // Add click event to each FAQ question
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question.addEventListener("click", () => {
      // Close all other FAQs
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.classList.remove("active");
        }
      });

      // Toggle current FAQ
      item.classList.toggle("active");
    });
  });

  // Show more/less functionality
  showMoreBtn.addEventListener("click", () => {
    showMore = !showMore;

    if (showMore) {
      hiddenFaqs.classList.add("show");
      showMoreBtn.textContent = "Show Less Questions";
    } else {
      hiddenFaqs.classList.remove("show");
      showMoreBtn.textContent = "Show More Questions";
    }
  });
});

// Spotlight mouse tracking effect
const spotlightCards = document.querySelectorAll(".spotlight-card");

spotlightCards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  });

  card.addEventListener("mouseleave", () => {
    card.style.setProperty("--mouse-x", "50%");
    card.style.setProperty("--mouse-y", "50%");
  });
});

// CTA button interaction
const ctaButton = document.querySelector(".cta-button");
ctaButton.addEventListener("click", () => {
  alert(
    "Welcome to Smooth Wealth! Our advanced trading platform will open shortly.",
  );
});

function formatNumber(num, isCurrency = false) {
  if (num >= 1_000_000) {
    return isCurrency
      ? "$" + (num / 1_000_000).toFixed(1) + "M+"
      : (num / 1_000).toFixed(0) + "K+";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(0) + "K+";
  }
  return num;
}

// Intersection Observer for viewport detection
function initViewportAnimation() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Element viewport mein aaya hai
          entry.target.classList.add("animate-visible");

          // Counter animation start karo
          if (entry.target.classList.contains("stats-section-container")) {
            animateCounters();
          }
        }
      });
    },
    {
      threshold: 0.3, // 30% element visible hone par trigger hoga
    },
  );

  // Observe stat section
  const statSection = document.querySelector(".stats-section-container");
  if (statSection) {
    observer.observe(statSection);
  }
}

document.addEventListener("DOMContentLoaded", initViewportAnimation);

// animation js
AOS.init({
  duration: 1000,
  once: true,
  offset: 0,
  delay: 0,
  mirror: false,
  anchorPlacement: "top-bottom",
  startEvent: "DOMContentLoaded", // Ensure it starts after DOM is ready
  initClassName: "aos-init",
  animatedClassName: "aos-animate",
  useClassNames: false,
});

// === SHOWCASE ANIMATION & CHART HANDLING ===

// Intersection Observer for fade-in animations
const showobserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");

        // Initialize charts only once when they come into view
        if (
          entry.target.classList.contains("chart-container-showcase") &&
          !entry.target.hasAttribute("data-chart-initialized")
        ) {
          initializeChart(entry.target);
          entry.target.setAttribute("data-chart-initialized", "true");
        }
      }
    });
  },
  { threshold: 0.3 },
);

// Observe all animated elements
document
  .querySelectorAll(
    ".stat-showcase, .chart-container-showcase, .disclaimer-showcase",
  )
  .forEach((el) => showobserver.observe(el));

let leftChart, rightChart;

function initializeChart(chartContainer) {
  const chartId = chartContainer.querySelector("canvas").id;
  const isSmallScreen = window.innerWidth <= 768;

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 600,
      easing: "easeOutCubic",
    },
    plugins: {
      legend: { display: false },
      datalabels: { display: true },
    },
  };

  if (chartId === "leftChart" && !leftChart) {
    const ctx = document.getElementById("leftChart").getContext("2d");
    leftChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["2020", "2021", "2022", "2023", "2024"],
        datasets: [
          {
            label: "Realised Return (P&L) %",
            data: [128, 104, 127, 96, 149],
            backgroundColor: "#75f8bc",
            datalabels: {
              anchor: "end",
              align: "top",
              formatter: (value) => value + "%",
              color: "black",
              font: { size: isSmallScreen ? 10 : 12, weight: "bold" },
            },
          },
          {
            label: "Drawdown %",
            data: [-14, -22, -33, -29, -23],
            backgroundColor: "#ff4444",
            datalabels: {
              anchor: "start",
              align: "bottom",
              formatter: (value) => value + "%",
              color: "black",
              font: { size: isSmallScreen ? 10 : 12, weight: "bold" },
            },
          },
        ],
      },
      options: {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: false,
            min: -50,
            max: 200,
            grid: { color: "rgba(0,0,0,0.1)" },
            ticks: {
              color: "black",
              font: { size: isSmallScreen ? 10 : 12 },
              maxTicksLimit: isSmallScreen ? 6 : 10,
            },
          },
          x: {
            grid: { display: false },
            ticks: { color: "black", font: { size: isSmallScreen ? 10 : 12 } },
          },
        },
      },
      plugins: [ChartDataLabels],
    });
  }

  if (chartId === "rightChart" && !rightChart) {
    const ctx = document.getElementById("rightChart").getContext("2d");
    rightChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["2020", "2021", "2022", "2023", "2024"],
        datasets: [
          {
            label: "Positive Trades %",
            data: [95, 96, 93, 92, 97],
            backgroundColor: "#75f8bc",
            datalabels: {
              anchor: "end",
              align: "top",
              formatter: (value) => value + "%",
              color: "black",
              font: { size: isSmallScreen ? 10 : 12, weight: "bold" },
            },
          },
          {
            label: "Negative Trades %",
            data: [-5, -4, -7, -8, -3],
            backgroundColor: "#ff4444",
            datalabels: {
              anchor: "start",
              align: "bottom",
              formatter: (value) => value + "%",
              color: "black",
              font: { size: isSmallScreen ? 10 : 12, weight: "bold" },
            },
          },
        ],
      },
      options: {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: false,
            min: -30,
            max: 110,
            grid: { color: "rgba(0,0,0,0.1)" },
            ticks: {
              color: "black",
              font: { size: isSmallScreen ? 10 : 12 },
              maxTicksLimit: isSmallScreen ? 6 : 10,
            },
          },
          x: {
            grid: { display: false },
            ticks: { color: "black", font: { size: isSmallScreen ? 10 : 12 } },
          },
        },
      },
      plugins: [ChartDataLabels],
    });
  }
}

// === Throttled window resize ===
let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    if (leftChart) leftChart.resize();
    if (rightChart) rightChart.resize();
  }, 300);
});

// Duplicate logos for infinite scroll effect
document.querySelectorAll(".scroller-track").forEach((track) => {
  track.innerHTML += track.innerHTML;
});

/**
 * Function to insert the flag image into a specific container element.
 * @param {HTMLElement} container - The div element where the flag will be placed.
 * @param {string} countryCode - The 2-letter country code (e.g., 'in').
 */
function insertFlag(container, countryCode) {
  if (!container || !countryCode) return;

  // API URL for a small flag image (32x24 pixels)
  const apiUrl = `https://flagcdn.com/32x24/${countryCode.toLowerCase()}.png`;

  const flagImg = document.createElement("img");
  flagImg.src = apiUrl;
  flagImg.alt = `${countryCode.toUpperCase()} Flag`;

  // Clear the container and append the new image
  container.innerHTML = "";
  container.appendChild(flagImg);
}

// Main function to run on page load
document.addEventListener("DOMContentLoaded", () => {
  // Find ALL elements with the class 'flag-placeholder'
  const flagPlaceholders = document.querySelectorAll(".flag-placeholder");

  flagPlaceholders.forEach((placeholder) => {
    // Get the country code from the data-country-code attribute ('in')
    const countryCode = placeholder.getAttribute("data-country-code");

    if (countryCode) {
      // Insert the flag into this specific placeholder div
      insertFlag(placeholder, countryCode);
    }
  });
});

// animation ovserver scripting
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.3,
  },
);

document.querySelectorAll(".animate").forEach((el) => observer.observe(el));

// Split text into spans (chars)
function splitText(element) {
  const text = element.textContent;
  element.innerHTML = "";

  [...text].forEach((char, index) => {
    const span = document.createElement("span");
    span.textContent = char === " " ? "\u00A0" : char; // preserve space
    span.className = `split-char delay-${index % 16}`;
    element.appendChild(span);
  });
}

// Observe and trigger animation
const splitobserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  {
    threshold: 0.3,
  },
);

// Apply to all [data-split]
document.querySelectorAll("[data-split]").forEach((el) => {
  splitText(el);
  splitobserver.observe(el);
});

// Quantum Scroll Button Functionality
const cyberTopNav = document.getElementById("cyberTopNav");

// Smooth scroll to top functionality
cyberTopNav.addEventListener("click", function (e) {
  e.preventDefault();
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

// Show/hide button based on scroll position with animation
window.addEventListener("scroll", function () {
  const scrollY = window.pageYOffset;

  if (scrollY > 400) {
    cyberTopNav.classList.add("active");
    cyberTopNav.classList.add("pulse");
  } else {
    cyberTopNav.classList.remove("active");
    cyberTopNav.classList.remove("pulse");
  }
});

// Initialize button state
cyberTopNav.classList.remove("active");
