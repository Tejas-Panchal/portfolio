(function () {
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var filterButtons = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.project-card');
  var copyEmailBtn = document.getElementById('copy-email');
  var toast = document.getElementById('toast');
  var navLinks = document.querySelectorAll('.nav a');
  var yearEl = document.getElementById('year');
  var progressBar = document.getElementById('scroll-progress');
  var spotlights = document.querySelectorAll('.spotlight');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cmdkTrigger = document.getElementById('cmdk-trigger');
  var cmdkBackdrop = document.getElementById('cmdk-backdrop');
  var cmdkInput = document.getElementById('cmdk-input');
  var cmdkList = document.getElementById('cmdk-list');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  }

  // Copy email helper
  function copyEmail(email) {
    var addr = email || 'tejaspanchal040@gmail.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(addr)
        .then(function () {
          showToast('EMAIL_COPIED // ' + addr);
        })
        .catch(function () {
          showToast(addr);
        });
    } else {
      showToast(addr);
    }
  }

  // Scroll progress bar
  if (progressBar) {
    var updateProgress = function () {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // Cursor-tracking spotlight on cards (desktop pointers only)
  if (spotlights.length && !reducedMotion && window.matchMedia('(hover: hover)').matches) {
    spotlights.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - rect.left + 'px');
        card.style.setProperty('--my', e.clientY - rect.top + 'px');
      });
    });
  }

  // Mobile menu
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Project filtering
  function applyFilter(filter) {
    filterButtons.forEach(function (b) {
      var active = b.getAttribute('data-filter') === filter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    projectCards.forEach(function (card) {
      var cat = card.getAttribute('data-category');
      var show = filter === 'all' || cat === filter;
      card.classList.toggle('is-hidden', !show);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  // Copy email button
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      copyEmail(copyEmailBtn.getAttribute('data-email'));
    });
  }

  // Hydrate live stats from data/stats.json (graceful fallback to static HTML)
  function setStat(key, value) {
    if (value === null || value === undefined || value === '') return;
    document.querySelectorAll('[data-stat="' + key + '"]').forEach(function (el) {
      el.textContent = String(value);
    });
  }

  function setBar(key, pct) {
    if (typeof pct !== 'number' || !isFinite(pct)) return;
    document.querySelectorAll('[data-stat-bar="' + key + '"]').forEach(function (el) {
      el.style.setProperty('--w', pct.toFixed(1) + '%');
    });
  }

  if (window.fetch) {
    fetch('./data/stats.json', { cache: 'no-cache' })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data) return;
        if (data.leetcode) {
          var lc = data.leetcode;
          var total = Number(lc.total_solved) || 0;
          if (total > 0) {
            setStat('lc-total', total);
            setStat('lc-easy', lc.easy);
            setStat('lc-med', lc.medium);
            setStat('lc-hard', lc.hard);
            setStat('lc-ach-sub', 'LeetCode Solved (' + lc.hard + ' Hard)');
            setBar('lc-easy-pct', (lc.easy / total) * 100);
            setBar('lc-med-pct', (lc.medium / total) * 100);
            setBar('lc-hard-pct', (lc.hard / total) * 100);
            setStat(
              'lc-note',
              (lc.contests_attended || 0) +
                ' contests attended · Breakdown out of ' +
                total +
                ' accepted problems'
            );
          }
          if (lc.rating) setStat('lc-rating', Math.round(lc.rating));
          if (lc.top_percentage) setStat('lc-top', lc.top_percentage + '%');
          if (lc.ranking) setStat('lc-rank', '#' + Number(lc.ranking).toLocaleString('en-US'));
        }
        if (data.github) {
          var gh = data.github;
          if (typeof gh.public_repos === 'number') setStat('gh-repos', gh.public_repos);
          if (typeof gh.total_stars === 'number') setStat('gh-stars', gh.total_stars);
          if (typeof gh.followers === 'number') setStat('gh-followers', gh.followers);
        }
        if (data.updated_at) {
          setStat('stats-updated', String(data.updated_at).slice(0, 10));
        }
      })
      .catch(function () {});
  }

  // Command Palette (Ctrl+K / Cmd+K)
  if (cmdkBackdrop && cmdkInput && cmdkList) {
    function jumpTo(id) {
      var target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
      if (location.hash !== '#' + id && history.replaceState) {
        history.replaceState(null, '', '#' + id);
      }
    }

    var commands = [
      { label: 'Jump to Featured Projects', group: 'Navigate', action: function () { jumpTo('projects'); } },
      { label: 'Jump to GitHub Stats', group: 'Navigate', action: function () { jumpTo('github'); } },
      { label: 'Jump to LeetCode Stats', group: 'Navigate', action: function () { jumpTo('leetcode'); } },
      { label: 'Jump to Experience & Education', group: 'Navigate', action: function () { jumpTo('experience'); } },
      { label: 'Jump to Technical Skills', group: 'Navigate', action: function () { jumpTo('skills'); } },
      { label: 'Jump to About', group: 'Navigate', action: function () { jumpTo('about'); } },
      { label: 'Jump to Contact', group: 'Navigate', action: function () { jumpTo('contact'); } },
      { label: 'Filter: All Projects', group: 'Filter', action: function () { applyFilter('all'); jumpTo('projects'); } },
      { label: 'Filter: Backend Projects', group: 'Filter', action: function () { applyFilter('backend'); jumpTo('projects'); } },
      { label: 'Filter: Full-Stack Projects', group: 'Filter', action: function () { applyFilter('fullstack'); jumpTo('projects'); } },
      { label: 'Filter: Mobile Projects', group: 'Filter', action: function () { applyFilter('mobile'); jumpTo('projects'); } },
      { label: 'View QuickDesk Screenshots', group: 'Action', action: function () { if (typeof openLightbox === 'function') openLightbox('quickdesk', 0); } },
      { label: 'Copy Email (tejaspanchal040@gmail.com)', group: 'Action', action: function () { copyEmail('tejaspanchal040@gmail.com'); } },
      { label: 'Open GitHub Profile', group: 'External', action: function () { window.open('https://github.com/Tejas-Panchal', '_blank', 'noopener,noreferrer'); } },
      { label: 'Open LeetCode Profile', group: 'External', action: function () { window.open('https://leetcode.com/u/Tejas-Panchal', '_blank', 'noopener,noreferrer'); } },
      { label: 'Open LinkedIn Profile', group: 'External', action: function () { window.open('https://www.linkedin.com/in/tejas-panchal-027153296', '_blank', 'noopener,noreferrer'); } }
    ];

    var filtered = commands.slice();
    var selectedIdx = 0;

    function renderCommands() {
      cmdkList.innerHTML = '';
      if (!filtered.length) {
        var empty = document.createElement('li');
        empty.className = 'cmdk-empty';
        empty.textContent = 'No matching commands';
        cmdkList.appendChild(empty);
        return;
      }
      filtered.forEach(function (cmd, idx) {
        var li = document.createElement('li');
        li.className = 'cmdk-item' + (idx === selectedIdx ? ' is-selected' : '');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(idx === selectedIdx));

        var labelSpan = document.createElement('span');
        labelSpan.textContent = cmd.label;

        var groupSpan = document.createElement('span');
        groupSpan.className = 'cmdk-item-group';
        groupSpan.textContent = cmd.group;

        li.appendChild(labelSpan);
        li.appendChild(groupSpan);
        li.addEventListener('click', function () {
          closePalette();
          cmd.action();
        });
        cmdkList.appendChild(li);
      });

      var activeItem = cmdkList.querySelector('.is-selected');
      if (activeItem && typeof activeItem.scrollIntoView === 'function') {
        activeItem.scrollIntoView({ block: 'nearest' });
      }
    }

    function openPalette() {
      cmdkBackdrop.hidden = false;
      cmdkInput.value = '';
      filtered = commands.slice();
      selectedIdx = 0;
      renderCommands();
      cmdkInput.focus();
    }

    function closePalette() {
      cmdkBackdrop.hidden = true;
    }

    if (cmdkTrigger) {
      cmdkTrigger.addEventListener('click', openPalette);
    }

    cmdkBackdrop.addEventListener('click', function (e) {
      if (e.target === cmdkBackdrop) closePalette();
    });

    cmdkInput.addEventListener('input', function () {
      var q = cmdkInput.value.trim().toLowerCase();
      filtered = commands.filter(function (c) {
        return c.label.toLowerCase().indexOf(q) !== -1 || c.group.toLowerCase().indexOf(q) !== -1;
      });
      selectedIdx = 0;
      renderCommands();
    });

    cmdkInput.addEventListener('keydown', function (e) {
      if (!filtered.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % filtered.length;
        renderCommands();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        renderCommands();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var chosen = filtered[selectedIdx];
        if (chosen) {
          closePalette();
          chosen.action();
        }
      }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdkBackdrop.hidden) {
          openPalette();
        } else {
          closePalette();
        }
      } else if (e.key === 'Escape' && !cmdkBackdrop.hidden) {
        closePalette();
      }
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // Screenshot Lightbox Gallery
  var galleries = {
    quickdesk: {
      title: 'QuickDesk — Screenshots',
      items: [
        {
          src: 'assets/quickdesk/dashboard-admin.png',
          caption: 'Admin Dashboard — Live ticket metrics, status & priority breakdown, and recent activity.'
        },
        {
          src: 'assets/quickdesk/ticket-queues.png',
          caption: 'Support Ticket Queues — Scoped queues (All, My, Unassigned, Created by Me) with search, filters, and sorting.'
        },
        {
          src: 'assets/quickdesk/ticket-detail.png',
          caption: 'Ticket Detail — 4-step lifecycle stepper, agent assignment controls, threaded replies, and community voting.'
        },
        {
          src: 'assets/quickdesk/user-management.png',
          caption: 'User Management — Role-based access control (End User, Support Agent, Admin) with instant role updates.'
        },
        {
          src: 'assets/quickdesk/categories.png',
          caption: 'Manage Categories — Create, rename, and delete ticket categories.'
        },
        {
          src: 'assets/quickdesk/signin.png',
          caption: 'Sign In — Clean authentication screen with demo quick-fill buttons for Admin, Agent, and User.'
        }
      ]
    }
  };

  var lightboxBackdrop = document.getElementById('lightbox-backdrop');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxThumbs = document.getElementById('lightbox-thumbs');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');
  var activeGallery = null;
  var activeSlide = 0;

  function renderLightbox() {
    if (!activeGallery || !lightboxImg) return;
    var items = activeGallery.items;
    var item = items[activeSlide];
    lightboxTitle.textContent = activeGallery.title;
    lightboxCounter.textContent = activeSlide + 1 + ' / ' + items.length;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent = item.caption;

    lightboxThumbs.querySelectorAll('.lightbox-thumb').forEach(function (thumb, idx) {
      var active = idx === activeSlide;
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-selected', String(active));
      if (active && typeof thumb.scrollIntoView === 'function') {
        thumb.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    });
  }

  function openLightbox(name, startIndex) {
    var gallery = galleries[name];
    if (!gallery || !lightboxBackdrop) return;
    activeGallery = gallery;
    activeSlide = Number(startIndex) || 0;

    lightboxThumbs.innerHTML = '';
    gallery.items.forEach(function (item, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lightbox-thumb';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', 'View screenshot ' + (idx + 1));
      var img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption;
      btn.appendChild(img);
      btn.addEventListener('click', function () {
        activeSlide = idx;
        renderLightbox();
      });
      lightboxThumbs.appendChild(btn);
    });

    lightboxBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightbox();
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxBackdrop || lightboxBackdrop.hidden) return;
    lightboxBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (!activeGallery) return;
    var len = activeGallery.items.length;
    activeSlide = (activeSlide + delta + len) % len;
    renderLightbox();
  }

  document.querySelectorAll('[data-gallery]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openLightbox(trigger.getAttribute('data-gallery'), trigger.getAttribute('data-slide') || 0);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener('click', function () { stepLightbox(1); });
  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener('click', function (e) {
      if (e.target === lightboxBackdrop) closeLightbox();
    });
  }

  // Touch swipe navigation on lightbox image stage (mobile)
  var lightboxStage = lightboxBackdrop ? lightboxBackdrop.querySelector('.lightbox-stage') : null;
  if (lightboxStage && lightboxImg) {
    var swipeStartX = 0;
    var swipeStartY = 0;
    var swipeDeltaX = 0;
    var swipeLocked = null; // 'x' | 'y' | null

    lightboxStage.addEventListener('touchstart', function (e) {
      if (!activeGallery || e.touches.length !== 1) return;
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
      swipeDeltaX = 0;
      swipeLocked = null;
    }, { passive: true });

    lightboxStage.addEventListener('touchmove', function (e) {
      if (!activeGallery || e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - swipeStartX;
      var dy = e.touches[0].clientY - swipeStartY;

      if (swipeLocked === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        swipeLocked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }

      if (swipeLocked === 'x') {
        swipeDeltaX = dx;
        lightboxImg.classList.add('is-dragging');
        lightboxImg.style.transform = 'translateX(' + dx + 'px)';
      }
    }, { passive: true });

    var finishSwipe = function () {
      if (swipeLocked === 'x') {
        lightboxImg.classList.remove('is-dragging');
        lightboxImg.style.transform = '';
        if (Math.abs(swipeDeltaX) >= 45) {
          stepLightbox(swipeDeltaX < 0 ? 1 : -1);
        }
      }
      swipeDeltaX = 0;
      swipeLocked = null;
    };

    lightboxStage.addEventListener('touchend', finishSwipe, { passive: true });
    lightboxStage.addEventListener('touchcancel', finishSwipe, { passive: true });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightboxBackdrop || lightboxBackdrop.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
    }
  });

  // Back to top / brand logo scroll (header is sticky, so #top alone won't scroll up)
  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      if (location.hash && history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });
  });

  // Active nav link on scroll
  var sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }
})();
