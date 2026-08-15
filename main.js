(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ---------- mouse-reactive gradient ---------- */
  function initMouseGradient() {
    var root = document.documentElement;
    var raf = null;
    function update(x, y) {
      root.style.setProperty("--mx", x + "%");
      root.style.setProperty("--my", y + "%");
    }
    window.addEventListener("mousemove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        update((e.clientX / window.innerWidth) * 100, (e.clientY / window.innerHeight) * 100);
        raf = null;
      });
    }, { passive: true });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = document.querySelector("[data-nav]");
    if (!nav) return;
    window.addEventListener("scroll", function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 40);
    }, { passive: true });

    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.querySelector("[data-nav-menu]");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        menu.classList.toggle("is-open");
        toggle.classList.toggle("is-active");
      });
      menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          menu.classList.remove("is-open");
          toggle.classList.remove("is-active");
        });
      });
    }
  }

  /* ---------- smooth anchor scroll ---------- */
  function setupSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 84;
      var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - navOffset,
        behavior: reduced ? "auto" : "smooth",
      });
    });
  }

  /* ---------- scroll reveals ---------- */
  function initReveals() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    targets.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ---------- count-up numbers ---------- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.countTo);
    if (isNaN(target)) return;
    var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    var dur = 1400;
    var start = null;

    function format(val) {
      return prefix + val.toLocaleString("es-ES", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) + suffix;
    }

    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = format(target);
    }
    requestAnimationFrame(tick);
  }

  function initCountUp() {
    var els = document.querySelectorAll("[data-count-to]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = "1";
          animateCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      els.forEach(function (el) {
        if (!el.dataset.counted && el.getBoundingClientRect().top < window.innerHeight) {
          el.dataset.counted = "1";
          animateCount(el);
        }
      });
    }, 6000);
  }

  /* ---------- compound interest calculator ---------- */
  function calcCompound(initial, monthly, ratePct, years) {
    var n = Math.round(years * 12);
    var r = Math.pow(1 + ratePct / 100, 1 / 12) - 1;
    var balance = initial;
    var contributed = initial;
    var yearStart = balance;
    var yearly = [];

    for (var m = 1; m <= n; m++) {
      balance = balance * (1 + r) + monthly;
      contributed += monthly;
      if (m % 12 === 0) {
        yearly.push({
          year: yearly.length + 1,
          startBalance: yearStart,
          endBalance: balance,
          monthly: monthly,
          contributedTotal: contributed,
          interestTotal: balance - contributed,
        });
        yearStart = balance;
      }
    }
    if (n % 12 !== 0 && n > 0) {
      yearly.push({
        year: yearly.length + 1,
        startBalance: yearStart,
        endBalance: balance,
        monthly: monthly,
        contributedTotal: contributed,
        interestTotal: balance - contributed,
      });
    }
    if (!yearly.length) {
      yearly.push({
        year: 1, startBalance: initial, endBalance: balance, monthly: monthly,
        contributedTotal: contributed, interestTotal: balance - contributed,
      });
    }

    var interest = balance - contributed;
    return { finalBalance: balance, contributed: contributed, interest: interest, yearly: yearly };
  }

  function formatEUR(n) {
    return n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  }

  function initCalculator() {
    var form = document.querySelector("[data-calc-form]");
    if (!form) return;

    var inputs = {
      initial: form.querySelector('[name="initial"]'),
      monthly: form.querySelector('[name="monthly"]'),
      rate: form.querySelector('[name="rate"]'),
      years: form.querySelector('[name="years"]'),
    };
    var out = {
      final: document.querySelector("[data-calc-final]"),
      finalContributed: document.querySelector("[data-calc-final-contributed]"),
      contributed: document.querySelector("[data-calc-contributed]"),
      interest: document.querySelector("[data-calc-interest]"),
      bars: document.querySelector("[data-calc-bars]"),
      tooltip: document.querySelector("[data-calc-tooltip]"),
      interestPct: document.querySelector("[data-calc-interest-pct]"),
      contributedPct: document.querySelector("[data-calc-contributed-pct]"),
    };

    function render() {
      var initial = Math.max(0, parseFloat(inputs.initial.value) || 0);
      var monthly = Math.max(0, parseFloat(inputs.monthly.value) || 0);
      var rate = Math.max(0, parseFloat(inputs.rate.value) || 0);
      var years = Math.max(1, parseFloat(inputs.years.value) || 1);

      var r = calcCompound(initial, monthly, rate, years);
      var interest = Math.max(r.interest, 0);

      if (out.final) out.final.textContent = formatEUR(r.finalBalance);
      if (out.finalContributed) out.finalContributed.textContent = formatEUR(r.contributed);
      if (out.contributed) out.contributed.textContent = formatEUR(r.contributed);
      if (out.interest) out.interest.textContent = formatEUR(interest);

      var total = r.finalBalance > 0 ? r.finalBalance : 1;
      var contributedPct = Math.max(0, Math.min(100, (r.contributed / total) * 100));
      if (out.contributedPct) out.contributedPct.style.width = contributedPct + "%";
      if (out.interestPct) out.interestPct.style.width = (100 - contributedPct) + "%";

      if (out.bars) {
        var max = Math.max.apply(null, r.yearly.map(function (y) { return Math.max(y.endBalance, 0); }));
        max = max || 1;
        out.bars.innerHTML = r.yearly.map(function (y) {
          var contribAbs = Math.max(y.contributedTotal, 0);
          var interestAbs = Math.max(y.interestTotal, 0);
          var contribPct = Math.max(0, Math.min(100, (contribAbs / max) * 100));
          var interestPct = Math.max(0, Math.min(100, (interestAbs / max) * 100));
          return '<div class="calc-bar" data-year="' + y.year +
            '" data-interest="' + interestAbs.toFixed(2) +
            '" data-contributed="' + y.contributedTotal.toFixed(2) +
            '" data-end="' + y.endBalance.toFixed(2) + '">' +
            '<div class="calc-bar-contributed" style="height:' + contribPct.toFixed(1) + '%"></div>' +
            '<div class="calc-bar-interest" style="height:' + interestPct.toFixed(1) + '%;bottom:' + contribPct.toFixed(1) + '%"></div>' +
            '</div>';
        }).join("");
      }
    }

    function initTooltip() {
      var wrap = out.bars ? out.bars.closest(".calc-bars-wrap") : null;
      if (!wrap || !out.tooltip) return;

      function showFor(bar, clientX) {
        var initialCapital = Math.max(0, parseFloat(inputs.initial.value) || 0);
        out.tooltip.innerHTML =
          '<div class="calc-tooltip-row"><span>Año</span><span>' + bar.dataset.year + "</span></div>" +
          '<div class="calc-tooltip-row"><span>Capital inicial</span><span>' + formatEUR(initialCapital) + "</span></div>" +
          '<div class="calc-tooltip-row"><span>Aportado total</span><span>' + formatEUR(parseFloat(bar.dataset.contributed)) + "</span></div>" +
          '<div class="calc-tooltip-row"><span>Interés acumulado</span><span>' + formatEUR(parseFloat(bar.dataset.interest)) + "</span></div>";
        out.tooltip.classList.add("is-visible");

        var barRect = bar.getBoundingClientRect();
        var margin = 10;
        var ttRect = out.tooltip.getBoundingClientRect();
        var anchorX = typeof clientX === "number" ? clientX : barRect.left + barRect.width / 2;

        var left = anchorX - ttRect.width / 2;
        left = Math.max(margin, Math.min(left, window.innerWidth - ttRect.width - margin));

        var top = barRect.top - ttRect.height - margin;
        if (top < margin) top = barRect.bottom + margin;

        out.tooltip.style.left = left + "px";
        out.tooltip.style.top = top + "px";
      }

      function hide() { out.tooltip.classList.remove("is-visible"); }

      wrap.addEventListener("mousemove", function (e) {
        var bar = e.target.closest(".calc-bar");
        if (!bar) { hide(); return; }
        showFor(bar, e.clientX);
      });
      wrap.addEventListener("mouseleave", hide);

      wrap.addEventListener("touchstart", function (e) {
        var touch = e.touches[0];
        var el = document.elementFromPoint(touch.clientX, touch.clientY);
        var bar = el && el.closest(".calc-bar");
        if (!bar) return;
        e.preventDefault();
        showFor(bar, touch.clientX);
      }, { passive: false });

      wrap.addEventListener("touchmove", function (e) {
        var touch = e.touches[0];
        var el = document.elementFromPoint(touch.clientX, touch.clientY);
        var bar = el && el.closest(".calc-bar");
        if (!bar) return;
        e.preventDefault();
        showFor(bar, touch.clientX);
      }, { passive: false });

      document.addEventListener("touchstart", function (e) {
        if (!wrap.contains(e.target)) hide();
      });
    }

    Object.keys(inputs).forEach(function (key) {
      var inp = inputs[key];
      if (!inp) return;
      inp.addEventListener("input", render);
    });

    initTooltip();
    render();
  }

  /* ---------- tilt on cards ---------- */
  function initTiltCards() {
    if (matchMedia("(hover: none)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(800px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 5).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseout", function (e) {
        if (!card.contains(e.relatedTarget)) card.style.transform = "";
      });
    });
  }

  /* ---------- subtle hero portrait parallax (GSAP, optional) ---------- */
  function initParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var portrait = document.querySelector(".hero-portrait");
    if (!portrait) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(portrait, {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  function boot() {
    safe(initMouseGradient, "mouseGradient");
    safe(initNav, "nav");
    safe(setupSmoothScroll, "smoothScroll");
    safe(initReveals, "reveals");
    safe(initCountUp, "countUp");
    safe(initCalculator, "calculator");
    safe(initTiltCards, "tilt");
    safe(initParallax, "parallax");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
