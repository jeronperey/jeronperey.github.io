(function () {
  var root = document.documentElement;

  // halo drifts a little with the cursor
  if (matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("pointermove", function (e) {
      root.style.setProperty("--mx", (e.clientX / innerWidth - .5).toFixed(3));
      root.style.setProperty("--my", (e.clientY / innerHeight - .5).toFixed(3));
    });
  }

  // glowy mouse: soft light that trails the cursor and swells over links
  var glow = document.querySelector(".glow");
  if (glow && matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; glow.classList.add("on");
      glow.classList.toggle("big", !!e.target.closest("a, summary"));
    });
    document.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
    (function f() { x += (tx - x) * .1; y += (ty - y) * .1; glow.style.transform = "translate3d(" + x + "px," + y + "px,0)"; requestAnimationFrame(f); })();
  }

  // open the track a link points to
  function openHash() {
    var t = location.hash && document.querySelector("details" + location.hash);
    if (t) { t.open = true; t.scrollIntoView({ block: "center" }); }
  }
  openHash();
  addEventListener("hashchange", openHash);

  // gentle fade between pages
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.pathname === location.pathname) return;
    e.preventDefault();
    document.body.classList.add("is-leaving");
    setTimeout(function () { location.href = a.href; }, 220);
  });
  addEventListener("pageshow", function () { document.body.classList.remove("is-leaving"); });
})();
