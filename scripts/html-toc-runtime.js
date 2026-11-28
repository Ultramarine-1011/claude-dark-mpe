(function () {
  var STORAGE_KEY = 'claude-dark.sidebarTocWidth';
  var DEFAULT_W = 280;
  var MIN_W = 200;
  var MAX_RATIO = 0.5;
  var NARROW_BP = 900;

  var body = document.body;
  var btn = document.getElementById('sidebar-toc-btn');
  var sidebar = document.querySelector('.md-sidebar-toc');
  var handle = sidebar ? sidebar.querySelector('.md-sidebar-toc-resize-handle') : null;
  var tocContent = sidebar ? sidebar.querySelector('.md-sidebar-toc-content') : null;
  if (!body || !btn || !sidebar || !tocContent) return;

  function clampWidth(w) {
    var maxW = Math.max(MIN_W, Math.floor(window.innerWidth * MAX_RATIO));
    return Math.max(MIN_W, Math.min(Math.round(w), maxW));
  }

  function readSavedWidth() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        var parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return clampWidth(parsed);
      }
    } catch (_) {}
    return clampWidth(DEFAULT_W);
  }

  function applyWidth(w, persist) {
    var clamped = clampWidth(w);
    document.documentElement.style.setProperty('--sidebar-toc-width', clamped + 'px');
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, String(clamped));
      } catch (_) {}
    }
    return clamped;
  }

  var currentWidth = applyWidth(readSavedWidth(), false);
  var wasNarrow = window.innerWidth <= NARROW_BP;
  var desktopOpen = true;

  function setOpen(open, updateDesktopPref) {
    if (open) {
      body.setAttribute('html-show-sidebar-toc', '');
    } else {
      body.removeAttribute('html-show-sidebar-toc');
    }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (updateDesktopPref && window.innerWidth > NARROW_BP) {
      desktopOpen = open;
    }
  }

  setOpen(!wasNarrow, false);

  btn.addEventListener('click', function (event) {
    event.stopPropagation();
    var isOpen = body.hasAttribute('html-show-sidebar-toc');
    setOpen(!isOpen, true);
  });

  window.addEventListener('resize', function () {
    currentWidth = applyWidth(currentWidth, false);
    var isNarrow = window.innerWidth <= NARROW_BP;
    if (isNarrow && !wasNarrow) {
      setOpen(false, false);
    } else if (!isNarrow && wasNarrow) {
      setOpen(desktopOpen, false);
    }
    wasNarrow = isNarrow;
  });

  if (handle) {
    var dragging = false;
    var onMove = function (e) {
      if (!dragging) return;
      currentWidth = applyWidth(window.innerWidth - e.clientX, false);
    };
    var onUp = function () {
      if (!dragging) return;
      dragging = false;
      body.style.cursor = '';
      body.style.userSelect = '';
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      applyWidth(currentWidth, true);
    };
    handle.addEventListener('mousedown', function (e) {
      e.preventDefault();
      dragging = true;
      body.style.cursor = 'col-resize';
      body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
    handle.addEventListener('dblclick', function (e) {
      e.preventDefault();
      currentWidth = applyWidth(DEFAULT_W, true);
    });
  }

  function findHeading(rawId) {
    if (!rawId) return null;
    var decoded = rawId;
    try {
      decoded = decodeURIComponent(rawId);
    } catch (_) {}
    return document.getElementById(decoded) || document.getElementById(rawId);
  }

  var items = [];
  var links = tocContent.querySelectorAll('a.md-toc-link[href^="#"]');
  for (var i = 0; i < links.length; i++) {
    var wrapper = links[i].closest('.md-toc-link-wrapper');
    if (!wrapper) continue;
    if (window.getComputedStyle(wrapper).display === 'none') continue;
    var href = links[i].getAttribute('href') || '';
    var target = findHeading(href.slice(1));
    if (target) {
      items.push({ wrapper: wrapper, heading: target });
    }
  }

  var activeWrapper = null;
  function setActiveWrapper(next) {
    if (next === activeWrapper) return;
    if (activeWrapper) activeWrapper.classList.remove('highlighted');
    activeWrapper = next;
    if (!activeWrapper) return;
    activeWrapper.classList.add('highlighted');

    if (activeWrapper.offsetParent !== null) {
      var cRect = tocContent.getBoundingClientRect();
      var wRect = activeWrapper.getBoundingClientRect();
      if (wRect.top < cRect.top + 12) {
        tocContent.scrollTop += wRect.top - (cRect.top + 12);
      } else if (wRect.bottom > cRect.bottom - 12) {
        tocContent.scrollTop += wRect.bottom - (cRect.bottom - 12);
      }
    }
  }

  function getScrollTop() {
    return window.scrollY || document.documentElement.scrollTop || body.scrollTop || 0;
  }

  function getScrollHeight() {
    return Math.max(document.documentElement.scrollHeight, body.scrollHeight);
  }

  function updateActiveFromScroll() {
    if (!items.length) return;
    var atBottom = getScrollTop() + window.innerHeight >= getScrollHeight() - 4;
    var active = items[0];
    if (atBottom) {
      active = items[items.length - 1];
    } else {
      for (var j = 0; j < items.length; j++) {
        if (items[j].heading.getBoundingClientRect().top <= 100) {
          active = items[j];
        } else {
          break;
        }
      }
    }
    setActiveWrapper(active.wrapper);
  }

  var lockSpyUntil = 0;
  function unlockSpy() {
    lockSpyUntil = 0;
  }

  tocContent.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a.md-toc-link') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    e.preventDefault();
    var target = findHeading(href.slice(1));
    if (target) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      lockSpyUntil = reduce ? 0 : Date.now() + 700;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      try {
        history.replaceState(null, '', '#' + encodeURIComponent(target.id));
      } catch (_) {}
      setActiveWrapper(link.closest('.md-toc-link-wrapper'));
    }
    if (window.innerWidth <= NARROW_BP) {
      setOpen(false, false);
    }
  });

  var rafPending = false;
  function onScroll() {
    if (Date.now() < lockSpyUntil) return;
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () {
      rafPending = false;
      updateActiveFromScroll();
    });
  }

  window.addEventListener('wheel', unlockSpy, { passive: true });
  window.addEventListener('touchstart', unlockSpy, { passive: true });
  window.addEventListener('scrollend', unlockSpy, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  body.addEventListener('scroll', onScroll, { passive: true });
  updateActiveFromScroll();
})();
