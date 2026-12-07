(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  /* rolling scroll-progress ball */
  var ball = document.querySelector(".roll__ball");
  var fill = document.querySelector(".roll__fill");
  function roll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    var travel = window.innerWidth - 24;
    var x = p * travel;
    ball.style.transform = "translateX(" + x + "px) rotate(" + (x * 360 / 75) + "deg)";
    fill.style.width = x + 12 + "px";
  }
  if (ball && fill) {
    window.addEventListener("scroll", roll, { passive: true });
    window.addEventListener("resize", roll);
    roll();
  }

  /* scroll reveal */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* count-up numbers */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target + suffix; return; }
    var started = false;
    new IntersectionObserver(function (es, obs) {
      if (!es[0].isIntersecting || started) return;
      started = true; obs.disconnect();
      var t0 = performance.now();
      (function tick(t) {
        var k = Math.min((t - t0) / 1400, 1), eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.6 }).observe(el);
  });

  /* fade between pages */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    document.body.classList.add("is-leaving");
    setTimeout(function () { location.href = a.href; }, 230);
  });
  window.addEventListener("pageshow", function () { document.body.classList.remove("is-leaving"); });

  /* hero ball bounce */
  var hb = document.querySelector(".hero__ball");
  if (hb) {
    var hits = 0, counter = document.getElementById("rally");
    hb.addEventListener("click", function () {
      hb.classList.remove("bounce"); void hb.offsetWidth; hb.classList.add("bounce");
      hits++; if (counter) counter.textContent = hits === 1 ? "Nice hit. Rally: 1" : "Rally: " + hits;
    });
  }

  /* project filter */
  var chips = document.querySelectorAll(".chip[data-filter]");
  var cards = document.querySelectorAll("[data-kind]");
  var count = document.getElementById("count");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip); });
      var f = chip.dataset.filter, shown = 0;
      cards.forEach(function (card) {
        var match = f === "all" || card.dataset.kind.split(" ").indexOf(f) > -1;
        if (match) {
          shown++;
          card.hidden = false;
          requestAnimationFrame(function () { card.classList.remove("is-out"); });
        } else {
          card.classList.add("is-out");
          setTimeout(function () { if (card.classList.contains("is-out")) card.hidden = true; }, 260);
        }
      });
      if (count) count.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
    });
  });

  /* fault / fix switches */
  document.querySelectorAll(".switch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var demo = document.getElementById(sw.dataset.target);
      var on = demo.classList.toggle("fault");
      sw.setAttribute("aria-pressed", on);
      sw.querySelector(".switch__label").textContent = on ? "Fault shown. Tap to fix it" : "Show the fault";
      var v = document.getElementById(sw.dataset.target + "-verdict");
      if (v) { v.textContent = on ? v.dataset.bad : v.dataset.good; v.classList.toggle("bad", on); }
    });
  });

  /* double diamond */
  var phases = document.querySelectorAll(".phase");
  var panel = document.getElementById("dd-panel");
  var data = {
    discover: ["Discover", "Go wide on the problem. Talk to people and watch them work before assuming what is wrong.", "In my work: semi-structured interviews and contextual observation with three participants for CSC 4184 needfinding."],
    define: ["Define", "Narrow down. Find themes and root causes, then write one clear problem statement.", "In my work: turning interview and observation notes into themes and needs, and turning faculty feedback into requirements for the AIEIC instructor interface."],
    develop: ["Develop", "Go wide on solutions. Sketch and prototype several ideas before committing to one.", "In my work: the Slocial paper prototype in Figma, then a second version, before any code."],
    deliver: ["Deliver", "Narrow again. Test with real people, watch where they struggle, and revise.", "In my work: the high-fidelity Slocial prototype with a shared UI kit, and the instructor UI, iterated three to four times from faculty feedback."]
  };
  function pick(p) {
    phases.forEach(function (x) { x.setAttribute("aria-selected", x === p); });
    var d = data[p.dataset.phase];
    panel.innerHTML = "<h3></h3><p></p><p class=\"where\"></p>";
    panel.children[0].textContent = d[0]; panel.children[1].textContent = d[1]; panel.children[2].textContent = d[2];
  }
  phases.forEach(function (p) {
    p.addEventListener("click", function () { pick(p); });
    p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p); } });
  });
})();
