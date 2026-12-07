/* ==========================================================================
   Фонд підтримки постраждалих від війни - інтерактив
   1. Мобільне меню
   2. Анімований лічильник донатів
   3. Плавна поява секцій
   4. Валідація форми підписки
   ========================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     1. Мобільне меню
     --------------------------------------------------------------------- */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-active");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Відкрити меню");
    document.body.classList.remove("is-locked");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      burger.classList.toggle("is-active", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Закрити меню" : "Відкрити меню");
      document.body.classList.toggle("is-locked", isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 766) closeMenu();
    });
  }

  /* ---------------------------------------------------------------------
     2. Лічильник донатів: 0 -> 230 025, групи 00 | 230 | 025
     --------------------------------------------------------------------- */
  var counter = document.querySelector("[data-counter]");

  if (counter) {
    var groups = counter.querySelectorAll("[data-group]");
    var target = parseInt(counter.getAttribute("data-target"), 10) || 0;

    var format = function (value) {
      var digits = String(Math.floor(value)).padStart(8, "0");
      return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 8)];
    };

    var render = function (value) {
      var parts = format(value);
      groups.forEach(function (group, index) {
        if (parts[index] !== undefined) group.textContent = parts[index];
      });
    };

    render(prefersReducedMotion ? target : 0);

    if (!prefersReducedMotion) {
      var started = false;

      var animate = function () {
        var duration = 2000;
        var start = null;

        var step = function (timestamp) {
          if (start === null) start = timestamp;
          var progress = Math.min((timestamp - start) / duration, 1);
          // easeOutCubic
          var eased = 1 - Math.pow(1 - progress, 3);
          render(target * eased);
          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            render(target);
          }
        };

        window.requestAnimationFrame(step);
      };

      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !started) {
            started = true;
            animate();
            counterObserver.disconnect();
          }
        });
      }, { threshold: 0.4 });

      counterObserver.observe(counter);
    }
  }

  /* ---------------------------------------------------------------------
     3. Плавна поява секцій
     --------------------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    ".about, .card, .mission__panel, .donate, .contacts__info, .subscribe"
  );

  if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    revealTargets.forEach(function (element) {
      element.classList.add("reveal");
    });

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });

    revealTargets.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  /* ---------------------------------------------------------------------
     4. Форма підписки
     --------------------------------------------------------------------- */
  var form = document.querySelector(".subscribe__form");

  if (form) {
    var status = form.querySelector(".subscribe__status");
    var nameField = form.elements.name;
    var emailField = form.elements.email;

    var setStatus = function (message, state) {
      if (!status) return;
      status.textContent = message;
      status.dataset.state = state || "success";
    };

    var validateEmail = function (value) {
      return /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-ЯіІїЇєЄ]{2,}$/.test(value.trim());
    };

    var clearFieldState = function (field) {
      field.removeAttribute("aria-invalid");
    };

    [nameField, emailField].forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () {
        clearFieldState(field);
        setStatus("");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var isValid = true;

      if (!nameField.value.trim()) {
        nameField.setAttribute("aria-invalid", "true");
        isValid = false;
      }

      if (!validateEmail(emailField.value)) {
        emailField.setAttribute("aria-invalid", "true");
        isValid = false;
      }

      if (!isValid) {
        setStatus("Перевірте, будь ласка, ім'я та емейл.", "error");
        return;
      }

      setStatus("Дякуємо! Ви підписалися на нашу розсилку.");
      form.reset();
    });
  }
})();
