(() => {
  document.documentElement.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  if (header) {
    const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  if (navToggle && nav) {
    const toggleLabel = navToggle.querySelector(".sr-only");

    const closeNav = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      if (toggleLabel) toggleLabel.textContent = "Open menu";
    };

    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      if (toggleLabel) toggleLabel.textContent = isOpen ? "Close menu" : "Open menu";
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (header && header.contains(event.target)) return;
      closeNav();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeNav();
    });
  }

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const filterRow = document.querySelector(".filter-row");
  const gamesGrid = document.querySelector("[data-games-grid]");
  const cards = Array.from(document.querySelectorAll(".game-card"));
  const filterEmpty = document.querySelector("[data-filter-empty]");

  if (filterRow && gamesGrid) {
    const filterButtons = Array.from(filterRow.querySelectorAll("[data-filter]"));

    filterRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;

      const filter = button.dataset.filter || "all";
      filterButtons.forEach((chip) => {
        const active = chip === button;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", String(active));
      });

      let visible = 0;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);
        const show = filter === "all" || tags.includes(filter);
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      if (filterEmpty) filterEmpty.hidden = visible > 0;

      gamesGrid.classList.remove("is-filtering");
      void gamesGrid.offsetWidth;
      gamesGrid.classList.add("is-filtering");
    });
  }

  if (finePointer.matches && !reduceMotion.matches) {
    cards.forEach((card) => {
      let frame = 0;

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
          card.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
        });
      });

      card.addEventListener("pointerleave", () => {
        if (frame) cancelAnimationFrame(frame);
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });

    const hero = document.querySelector(".hero");
    const stage = document.querySelector(".hero-stage");
    if (hero && stage) {
      let frame = 0;

      hero.addEventListener("pointermove", (event) => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          stage.style.setProperty("--px", x.toFixed(3));
          stage.style.setProperty("--py", y.toFixed(3));
        });
      });

      hero.addEventListener("pointerleave", () => {
        if (frame) cancelAnimationFrame(frame);
        stage.style.setProperty("--px", "0");
        stage.style.setProperty("--py", "0");
      });
    }
  }

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    initContactForm(contactForm);
  }

  function initContactForm(form) {
    const status = document.getElementById("form-status");
    const success = document.getElementById("form-success");
    const submit = form.querySelector('button[type="submit"]');
    const submitLabel = submit ? submit.querySelector(".btn-label") : null;
    const defaultLabel = submitLabel ? submitLabel.textContent : "Send message";
    const resetButton = document.querySelector("[data-reset-form]");
    const email = "munafaduniya@gmail.com";
    const endpoint = form.dataset.endpoint || form.getAttribute("action") || `https://formsubmit.co/ajax/${email}`;

    const setLoading = (loading) => {
      form.classList.toggle("is-loading", loading);
      if (submit) {
        submit.disabled = loading;
        submit.setAttribute("aria-busy", String(loading));
      }
      if (submitLabel) submitLabel.textContent = loading ? "Sending…" : defaultLabel;
    };

    const clearStatus = () => {
      if (!status) return;
      status.textContent = "";
      status.classList.remove("is-error", "is-ok");
    };

    const showSuccess = () => {
      form.hidden = true;
      if (!success) return;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
    };

    const showError = (message) => {
      if (!status) return;
      status.classList.add("is-error");
      status.textContent = `${message} You can also email `;
      const link = document.createElement("a");
      link.href = `mailto:${email}`;
      link.textContent = email;
      status.append(link, document.createTextNode(" directly."));
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value.trim() !== "") return;

      clearStatus();
      setLoading(true);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) throw new Error("Request failed");

        let result;
        const text = await response.text();
        try {
          result = JSON.parse(text);
        } catch {
          result = {};
        }
        if (result.success === "true" || result.success === true) {
          showSuccess();
          return;
        }

        throw new Error(result && result.message ? result.message : "Request failed");
      } catch (error) {
        const raw = error && error.message ? error.message : "";
        const message =
          !raw || /failed to fetch|request failed|networkerror/i.test(raw)
            ? "We could not send your message. Please try again."
            : raw;
        showError(message);
      } finally {
        setLoading(false);
      }
    });

    form.addEventListener("input", clearStatus);

    if (resetButton) {
      resetButton.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        if (success) success.hidden = true;
        clearStatus();
        const firstField = form.querySelector("#name");
        if (firstField) firstField.focus();
      });
    }
  }
})();
