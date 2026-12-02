// Classic Google Search
// Hides the AI Mode / Gemini sidebar (projects, history, notebooks) and puts
// the Google logo back in the header, next to the search box.
//
// Google uses obfuscated class names that change often, so the script
// combines known selectors with detection by position and by accessible
// labels (aria-label), in both Spanish and English.

(() => {
  "use strict";

  const HIDDEN_ATTR = "data-gsb-hidden";
  const LOGO_ID = "gsb-logo";

  // Selectors seen on the sidebar (December 2026).
  const KNOWN_SELECTORS = [
    '[jsname="NlVIob"]',
    ".qEn1od",
    ".UIizDd",
  ];

  // Accessible labels that identify the sidebar or its buttons.
  const LABEL_RE =
    /(barra lateral|sidebar|historial del modo ia|ai mode history|nuevo hilo|new thread|buscar hilos|search threads|cuaderno|notebook|proyectos|projects)/i;

  const isSearchUi = () =>
    location.pathname === "/" ||
    location.pathname.startsWith("/search") ||
    location.pathname.startsWith("/webhp");

  // Walks up from an element to the outermost container that still
  // looks like a rail stuck to the left edge.
  function railContainer(el) {
    let best = null;
    let node = el;
    const vh = window.innerHeight || 800;
    while (node && node !== document.body && node !== document.documentElement) {
      const r = node.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        node = node.parentElement;
        continue;
      }
      const looksLikeRail = r.left <= 4 && r.width <= 440 && r.height >= vh * 0.5;
      if (looksLikeRail) best = node;
      else if (best) break; // we have left the rail
      node = node.parentElement;
    }
    return best;
  }

  function hide(el) {
    if (!el || el.hasAttribute(HIDDEN_ATTR)) return;
    // Never hide the main results containers.
    if (el.matches("#main, #rcnt, #center_col, #search, #tsf, form, header")) return;
    if (el.querySelector("#center_col, #search, #rso, textarea[name='q'], input[name='q']")) return;
    el.setAttribute(HIDDEN_ATTR, "");
    hiddenWidth = Math.max(hiddenWidth, Math.round(el.getBoundingClientRect().width));
  }

  let hiddenWidth = 0;

  function hideSidebar() {
    // 1) Known selectors
    for (const sel of KNOWN_SELECTORS) {
      document.querySelectorAll(sel).forEach((el) => {
        const c = railContainer(el) || el;
        hide(c);
      });
    }

    // 2) Elements with the sidebar's typical aria-labels
    document
      .querySelectorAll("[aria-label], [role='navigation']")
      .forEach((el) => {
        const label = el.getAttribute("aria-label") || "";
        if (!LABEL_RE.test(label)) return;
        const c = railContainer(el);
        if (c) hide(c);
      });

    // 3) Any fixed panel on the left edge that links to AI Mode
    document.querySelectorAll("body *").forEach((el) => {
      if (el.hasAttribute(HIDDEN_ATTR)) return;
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") return;
      const r = el.getBoundingClientRect();
      if (r.left > 4 || r.width < 30 || r.width > 440) return;
      if (r.height < (window.innerHeight || 800) * 0.5) return;
      const aiLink = el.querySelector(
        'a[href*="udm=50"], [aria-label*="Modo IA"], [aria-label*="AI Mode"], [aria-label*="barra lateral"], [aria-label*="sidebar"]'
      );
      if (aiLink) hide(railContainer(el) || el);
    });
  }

  // Removes the logo Google leaves in the top-left corner (the small "G"
  // or the "Google" wordmark). The header logo is left untouched.
  function hideCornerLogo() {
    const isHomeLink = (a) => {
      try {
        const u = new URL(a.href, location.href);
        return /(^|\.)google\./.test(u.hostname) && (u.pathname === "/" || u.pathname.startsWith("/webhp"));
      } catch (e) {
        return false;
      }
    };
    document.querySelectorAll("a[href]").forEach((a) => {
      if (a.hasAttribute(HIDDEN_ATTR) || a.closest("form, .logo, #" + LOGO_ID)) return;
      if (!isHomeLink(a)) return;
      const r = a.getBoundingClientRect();
      // Left-column logo: the collapsed "G" or the "Google" wordmark.
      if (r.width === 0 || r.left > 120 || r.top > 160 || r.width > 200 || r.height > 80) return;
      // Hide the outermost small container that wraps it.
      let target = a;
      let p = a.parentElement;
      while (p && p !== document.body) {
        if (p.querySelector("form, textarea, input")) break;
        const pr = p.getBoundingClientRect();
        if (pr.width > 220 || pr.height > 100) break;
        target = p;
        p = p.parentElement;
      }
      target.setAttribute(HIDDEN_ATTR, "");
    });
  }

  // The grey line under the tabs (All, Images...) starts where the left
  // column used to end. Draw an identical edge-to-edge line on top of it.
  function fixHeaderLine() {
    let line = document.getElementById("gsb-line");
    let found = null;
    for (const el of document.querySelectorAll("body *")) {
      if (el.id === "gsb-line" || el.closest("form")) continue;
      const r = el.getBoundingClientRect();
      if (r.top > 260 || r.bottom < 40) continue;
      if (r.width < window.innerWidth * 0.4 || r.left < 40 || r.left > 500) continue;
      const cs = getComputedStyle(el);
      const bw = parseFloat(cs.borderBottomWidth) || 0;
      const onlyBottom =
        bw > 0 &&
        bw <= 2 &&
        cs.borderBottomStyle !== "none" &&
        !parseFloat(cs.borderTopWidth) &&
        !parseFloat(cs.borderLeftWidth) &&
        !parseFloat(cs.borderRightWidth);
      if (onlyBottom) {
        found = { top: r.bottom - bw, h: bw, color: cs.borderBottomColor };
        break;
      }
      const bg = cs.backgroundColor;
      if (r.height > 0 && r.height <= 2 && bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
        found = { top: r.top, h: r.height, color: bg };
        break;
      }
    }
    if (!found) {
      if (line) line.remove();
      return;
    }
    if (!line) {
      line = document.createElement("div");
      line.id = "gsb-line";
      document.body.appendChild(line);
    }
    Object.assign(line.style, {
      position: "absolute",
      left: "0",
      right: "0",
      top: found.top + window.scrollY + "px",
      height: found.h + "px",
      background: found.color,
      pointerEvents: "none",
      zIndex: "1",
    });
  }

  // If content was shifted to make room for the sidebar, move it back.
  function fixOffsets() {
    if (!hiddenWidth) return;
    const candidates = document.querySelectorAll(
      "body > div, body > header, body > main, #main, #searchform, .sfbg, #appbar, #hdtb, #rcnt, header"
    );
    candidates.forEach((el) => {
      if (el.hasAttribute(HIDDEN_ATTR)) return;
      const cs = getComputedStyle(el);
      for (const prop of ["marginLeft", "paddingLeft", "left"]) {
        const v = parseFloat(cs[prop]) || 0;
        if (v > 0 && Math.abs(v - hiddenWidth) <= 6) {
          el.style.setProperty(
            prop.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()),
            "0px",
            "important"
          );
        }
      }
    });
  }

  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 10 && r.height > 10 && cs.visibility !== "hidden" && cs.display !== "none";
  };

  const isHomeHref = (a) => {
    try {
      const u = new URL(a.href, location.href);
      return /(^|\.)google\./.test(u.hostname) && (u.pathname === "/" || u.pathname.startsWith("/webhp"));
    } catch (e) {
      return false;
    }
  };

  // The rounded search box: the outermost ancestor of the text field with
  // rounded corners that is still inside the form.
  function findSearchBox(form, input) {
    let box = null;
    let node = input.parentElement;
    while (node && node !== form) {
      const radius = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
      if (radius >= 12) box = node;
      node = node.parentElement;
    }
    return box || input.parentElement;
  }

  // Keeps a single Google logo, to the left of the search box and outside it.
  function restoreLogo() {
    const form = document.querySelector("form#tsf, form[role='search'], form[action='/search']");
    if (!form) return;
    const input = form.querySelector("textarea[name='q'], input[name='q']");
    if (!input) return;
    const box = findSearchBox(form, input);

    // 1) Google sometimes puts the logo INSIDE the search box: remove it.
    box.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest(".logo, #" + LOGO_ID)) return;
      if (isHomeHref(a) && a.querySelector("img, svg")) a.setAttribute(HIDDEN_ATTR, "");
    });

    // 2) Use Google's regular logo (.logo), forcing it visible if hidden.
    const ours = document.getElementById(LOGO_ID);
    const logoBox = form.querySelector(".logo");
    if (logoBox && logoBox.querySelector("a")) {
      logoBox.style.setProperty("display", "block", "important");
      logoBox.style.setProperty("visibility", "visible", "important");
      logoBox.querySelectorAll("a, img, svg").forEach((n) => {
        if (getComputedStyle(n).display === "none") {
          n.style.setProperty("display", "inline-block", "important");
        }
      });
      // If Google has its own logo (regular or doodle), always use it,
      // even while its image is still loading, so ours never shows first.
      if (ours) ours.remove();
      return;
    }

    // 3) If Google has no logo, add our own to the left of the box,
    //    but only once the page is fully parsed (to be sure it is missing).
    if (document.readyState === "loading") return;
    let a = ours;
    if (!a) {
      const hl = new URLSearchParams(location.search).get("hl");
      a = document.createElement("a");
      a.id = LOGO_ID;
      a.href = "/webhp" + (hl ? "?hl=" + encodeURIComponent(hl) : "");
      a.title = "Google";
      const img = document.createElement("img");
      img.src = "https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png";
      img.alt = "Google";
      img.width = 92;
      img.height = 30;
      a.appendChild(img);
      document.body.appendChild(a);
    }
    const r = box.getBoundingClientRect();
    Object.assign(a.style, {
      position: "absolute",
      left: Math.max(8, r.left + window.scrollX - 92 - 32) + "px",
      top: r.top + window.scrollY + (r.height - 30) / 2 + "px",
      zIndex: "2",
    });
  }

  // Until the header is ready, the page stays invisible
  // (styles.css) so Google's layout never flashes on screen.
  const root = document.documentElement;
  const reveal = () => root && root.classList.remove("gsb-pending");
  if (root && location.pathname.startsWith("/search")) {
    root.classList.add("gsb-pending");
    setTimeout(reveal, 1500); // safety limit
  }
  window.addEventListener("load", reveal, { once: true });

  // If we added our logo and Google shows its own next to the search box, remove ours.
  function removeDuplicateLogo() {
    const ours = document.getElementById(LOGO_ID);
    if (!ours) return;
    const real = [...document.querySelectorAll("form .logo a, form .logo img")].some((el) => {
      if (ours.contains(el)) return false;
      const r = el.getBoundingClientRect();
      return r.width > 10 && r.height > 10;
    });
    if (real) ours.remove();
  }

  let scheduled = false;
  function run() {
    scheduled = false;
    if (!isSearchUi() || !document.body) return;
    hideSidebar();
    fixOffsets();
    // The header is complete once the results block has started
    // (it comes right after it in the HTML). Before that we leave the logo alone,
    // because Google has not placed it yet and we would think it is missing.
    const headerParsed =
      document.readyState !== "loading" ||
      document.querySelector("#main, #rcnt, #center_col, #search");
    if (!headerParsed) return;
    removeDuplicateLogo();
    restoreLogo();
    hideCornerLogo();
    fixHeaderLine();
    // Show the page once Google has placed its logo next to the search box
    // (it adds it a bit later than the rest), or once the page has fully loaded.
    if (document.querySelector("form .logo img, form .logo svg, #" + LOGO_ID) || document.readyState === "complete") {
      reveal();
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(run);
  }

  // Start watching from the very first moment (document_start), not when
  // loading finishes: each chunk of the page is fixed in the same frame
  // it appears in, before the browser paints it.
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement || document, { childList: true, subtree: true });
  schedule();
  document.addEventListener("DOMContentLoaded", run, { once: true });
  window.addEventListener("load", schedule, { once: true });
  window.addEventListener("resize", schedule);
})();
