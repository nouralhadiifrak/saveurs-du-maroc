/*
 * Saveurs du Maroc — text animations (same style as the Torrais site)
 *  - Titles: the words rise one by one when they come into view
 *  - Top of each page: the title, then the text and buttons, appear in sequence on load
 *  - Smooth scrolling on computers (Lenis)
 * Nothing moves if the visitor asked to reduce motion, or if the libraries are missing.
 */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- smooth scrolling (computers only) ---------- */
  var lenis = null;
  var desktop = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches;
  if (desktop && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    // links to a section of the same page: smooth scroll below the fixed menu bar
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented) return;
      var url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash || url.hash === '#') return;
      var target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      var nav = document.getElementById('nav');
      lenis.scrollTo(target, { offset: -((nav && nav.offsetHeight) || 0) });
      history.pushState(null, '', url.hash);
    });
  }

  /* ---------- titles: each word rises in its own mask ---------- */
  function splitWords(el) {
    if (el.getAttribute('data-split')) return [];
    var words = [];
    var frag = document.createDocumentFragment();
    function wrap(content) {
      var w = document.createElement('span'); w.className = 'tw';
      var i = document.createElement('span'); i.className = 'tw__i';
      if (typeof content === 'string') i.textContent = content; else i.appendChild(content);
      w.appendChild(i); frag.appendChild(w); words.push(i);
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
          if (!part) return;
          if (/^[ \t\n\r]+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else wrap(part);
        });
      } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n); // a translated span stays whole, so FR / EN keeps working
      else frag.appendChild(n);
    });
    el.textContent = '';
    el.appendChild(frag);
    el.setAttribute('data-split', '1');
    return words;
  }
  var hidden = { yPercent: 115, rotate: 3, opacity: 0 };
  var wordIn = { yPercent: 0, rotate: 0, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.07 };

  /* top of the page (home hero, or the title band of the other pages): played on load */
  var heroTitle = document.querySelector('.hero h1, .page-hero h1');
  if (heroTitle) {
    var hw = splitWords(heroTitle);
    var after = $$('.hero-copy > :not(h1), .hero-media, .page-hero .lead');
    // these are animated here, not by the CSS scroll reveal
    [heroTitle].concat(after).forEach(function (el) { el.classList.remove('reveal'); });
    gsap.set(hw, hidden);
    gsap.set(after, { opacity: 0, y: 24 });
    gsap.timeline({ delay: 0.15 })
      .to(hw, Object.assign({}, wordIn, { duration: 1.05, stagger: 0.1 }))
      .to(after, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08, clearProps: 'transform' }, '-=0.55');
  }

  /* section titles: played when they come into view */
  $$('.section-head h2, .reserve-side h2, .story-copy h2, .order-card h2, .go-card strong, .value strong').forEach(function (el) {
    if (!el.textContent.trim()) return;
    var words = splitWords(el);
    if (!words.length) return;
    gsap.set(words, hidden);
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: function () { gsap.to(words, Object.assign({}, wordIn, { delay: 0.1 })); }
    });
  });

  // a title on screen after a jump (End key, back button…) is shown at once
  function revealVisible() {
    var vh = window.innerHeight;
    $$('.tw__i').forEach(function (w) {
      if (+getComputedStyle(w).opacity > 0.5 || gsap.isTweening(w)) return;
      var r = w.parentNode.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) gsap.to(w, { yPercent: 0, rotate: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
    });
  }
  ScrollTrigger.addEventListener('scrollEnd', revealVisible);
  window.addEventListener('load', function () { ScrollTrigger.refresh(); setTimeout(revealVisible, 1800); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* phones: the signature dishes slide to the left as you scroll down.
     The row is held by CSS position: sticky (smooth on phones, no jump when the address bar hides);
     the scroll only drives the sideways move. */
  var dishes = document.getElementById('dishes');
  if (dishes && gsap.matchMedia) {
    gsap.matchMedia().add('(max-width: 520px)', function () {
      var outer = document.createElement('div'), sticky = document.createElement('div');
      outer.className = 'dishes-scroll'; sticky.className = 'dishes-sticky';
      dishes.parentNode.insertBefore(outer, dishes);
      outer.appendChild(sticky); sticky.appendChild(dishes);
      dishes.classList.add('is-pinned');
      var dist = 0, rowH = 0;
      function measure() {
        dist = Math.max(0, dishes.scrollWidth - dishes.clientWidth);
        rowH = dishes.offsetHeight;
        outer.style.setProperty('--rowh', rowH + 'px');
        outer.style.height = (rowH + dist) + 'px';
      }
      measure();
      function topPx() { return parseFloat(getComputedStyle(sticky).top) || 0; }
      var tw = gsap.fromTo(dishes, { x: 0 }, {
        x: function () { return -dist; }, ease: 'none',
        scrollTrigger: {
          trigger: outer, scrub: true, invalidateOnRefresh: true,
          start: function () { return 'top ' + topPx(); },
          end: function () { return 'bottom ' + (topPx() + rowH); },
          onRefreshInit: measure
        }
      });
      return function () {
        tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill();
        outer.parentNode.insertBefore(dishes, outer); outer.remove();
        dishes.classList.remove('is-pinned'); gsap.set(dishes, { clearProps: 'transform' });
      };
    });
    // the phone address bar showing/hiding must not re-layout everything mid-scroll
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  window.SdmMotion = { lenis: lenis };
})();
