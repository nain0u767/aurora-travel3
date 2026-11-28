// Preloader
const preloader = document.querySelector(".preloader");

function hidePreloader() {
    if (!preloader) return;

    preloader.style.opacity = "0";
    preloader.style.visibility = "hidden";
    preloader.style.pointerEvents = "none";

    setTimeout(() => {
        preloader.remove();
    }, 500);
}

if (preloader) {
    if (document.readyState === "complete") {
        hidePreloader();
    } else {
        window.addEventListener("load", hidePreloader, { once: true });
        setTimeout(hidePreloader, 2500);
    }
}
  // Header on scroll
  const header = document.querySelector(".header");
  const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // Mobile navigation
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-menu");
  menuToggle?.addEventListener("click", () => {
    const opened = navMenu?.classList.toggle("active") ?? false;
    menuToggle.setAttribute("aria-expanded", String(opened));
    menuToggle.textContent = opened ? "✕" : "☰";
  });
  navMenu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle) menuToggle.textContent = "☰";
  }));

  // Favorites (visual state for this demo)
  document.querySelectorAll(".favorite-button").forEach(button => {
    button.addEventListener("click", () => {
      const active = button.classList.toggle("active");
      button.textContent = active ? "♥" : "♡";
      button.setAttribute("aria-pressed", String(active));
    });
  });

  // Reveal-on-scroll animation
  const revealItems = document.querySelectorAll(
    ".section-heading, .tour-card, .about-content, .about-image, .feature-item, .destination-card"
  );
  revealItems.forEach(item => item.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // Home page search -> catalog query parameters
  const homeSearch = document.querySelector(".search-panel");
  homeSearch?.addEventListener("submit", event => {
    event.preventDefault();
    const destination = homeSearch.querySelector('[name="destination"]')?.value || "";
    const date = homeSearch.querySelector('[name="date"]')?.value || "";
    const travelers = homeSearch.querySelector('[name="travelers"]')?.value || "";
    if (!destination) {
      alert("Сначала выбери направление путешествия.");
      return;
    }
    const params = new URLSearchParams({ destination, date, travelers });
    window.location.href = `tours.html?${params.toString()}`;
  });

  // Prevent selecting dates in the past
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  document.querySelectorAll('input[type="date"]').forEach(input => input.min = today);

  // Current year
  document.querySelectorAll(".current-year").forEach(el => el.textContent = new Date().getFullYear());

  // Smooth in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;
      const target = document.querySelector(selector);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Contact form demo: no data is sent anywhere
  const contactForm = document.getElementById("contactForm");
  contactForm?.addEventListener("submit", event => {
    event.preventDefault();
    const message = document.getElementById("formMessage");
    if (message) message.textContent = "Спасибо! Это демонстрационная форма — сообщение пока не отправлено.";
    contactForm.reset();
  });

  // Catalog filtering and sorting
  const search = document.getElementById("tourSearch");
  const country = document.getElementById("countryFilter");
  const sort = document.getElementById("priceSort");
  const grid = document.getElementById("catalogGrid");
  const count = document.getElementById("catalogCount");
  const empty = document.getElementById("catalogEmpty");
  if (search && country && sort && grid) {
    const cards = Array.from(grid.querySelectorAll(".catalog-card"));
    const applyFilters = () => {
      const query = search.value.toLocaleLowerCase("ru").trim();
      const selectedCountry = country.value;
      let visible = 0;
      cards.forEach(card => {
        const name = (card.dataset.name || "").toLocaleLowerCase("ru");
        const matches = name.includes(query) && (selectedCountry === "all" || card.dataset.country === selectedCountry);
        card.hidden = !matches;
        if (matches) visible++;
      });
      if (count) count.textContent = `Найдено путешествий: ${visible}`;
      empty?.classList.toggle("show", visible === 0);
    };
    const sortCards = () => {
      const direction = sort.value;
      const ordered = [...cards];
      if (direction === "low") ordered.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
      if (direction === "high") ordered.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
      ordered.forEach(card => grid.insertBefore(card, empty || null));
      applyFilters();
    };
    search.addEventListener("input", applyFilters);
    country.addEventListener("change", applyFilters);
    sort.addEventListener("change", sortCards);

    const params = new URLSearchParams(window.location.search);
    const destination = params.get("destination");
    if (destination) {
      search.value = destination;
      applyFilters();
    }
  }
});
