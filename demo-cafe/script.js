// Language switching: both language versions live in the markup, the root
// data-lang attribute decides which one the visitor sees. The choice is not
// stored, so every page load starts from data-default-lang in index.html.
(function () {
  'use strict';

  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-lang]');
  var languageGroup = document.querySelector('.lang-switch');

  // A material item counts as filled when it has text or embedded media.
  function itemHasContent(item) {
    return item.textContent.trim() !== '' ||
      !!item.querySelector('img, picture, svg, video, audio, iframe, canvas');
  }

  // An address left blank in a material item must not reach the visitor: hide
  // the whole item so no label or empty row is left behind. The
  // [data-materials] cleanup below then hides a container with nothing filled.
  function hideEmptyLinks() {
    document.querySelectorAll('[data-materials] a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.trim() !== '') {
        return;
      }
      link.closest('[data-materials] > *').hidden = true;
    });
  }

  // Empty material blocks: blank or already hidden items are skipped; a
  // [data-materials] container with no filled items is hidden. If it also has
  // data-hide-section, its whole section is hidden and left out of the menu.
  // Runs before buildMenu so empty sections disappear from the anchor menu too.
  function hideEmptyMaterials() {
    document.querySelectorAll('[data-materials]').forEach(function (container) {
      var filledItems = 0;
      Array.prototype.slice.call(container.children).forEach(function (item) {
        if (item.hidden) {
          return;
        }
        if (itemHasContent(item)) {
          filledItems += 1;
        } else {
          item.hidden = true;
        }
      });
      if (filledItems > 0) {
        return;
      }
      var section = container.closest('section');
      if (container.hasAttribute('data-hide-section') && section) {
        section.hidden = true;
      } else {
        container.hidden = true;
      }
    });
  }

  // Anchor menu: one link per included section, in the order sections appear in
  // the markup. A section with the `hidden` attribute (or a removed section)
  // simply stops contributing a link, so the menu needs no manual edits.
  function buildMenu() {
    var nav = document.querySelector('.site-nav');
    if (!nav) {
      return;
    }
    document.querySelectorAll('section[id][data-nav-ru][data-nav-en]').forEach(function (section) {
      if (section.hidden || !section.dataset.navRu || !section.dataset.navEn) {
        return;
      }
      var link = document.createElement('a');
      link.href = '#' + section.id;
      [['ru', section.dataset.navRu], ['en', section.dataset.navEn]].forEach(function (label) {
        var span = document.createElement('span');
        span.className = 'i18n';
        span.lang = label[0];
        span.textContent = label[1];
        link.appendChild(span);
      });
      nav.appendChild(link);
    });
  }

  // Menu categories: the chips filter the dishes by data-category, the "all"
  // chip shows every dish. Each chip reports its state through aria-pressed.
  function setUpMenuFilters() {
    var chips = document.querySelectorAll('[data-menu-filter]');
    var dishes = document.querySelectorAll('.menu-item[data-category]');
    if (!chips.length || !dishes.length) {
      return;
    }

    function applyFilter(category) {
      chips.forEach(function (chip) {
        chip.setAttribute('aria-pressed', String(chip.dataset.menuFilter === category));
      });
      dishes.forEach(function (dish) {
        dish.hidden = category !== 'all' && dish.dataset.category !== category;
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        applyFilter(chip.dataset.menuFilter);
      });
    });

    applyFilter('all');
  }

  // Image descriptions follow the active language version.
  function updateImageDescriptions(lang) {
    document.querySelectorAll('img[data-alt-ru][data-alt-en]').forEach(function (image) {
      image.alt = lang === 'en' ? image.dataset.altEn : image.dataset.altRu;
    });
  }

  function setLanguage(lang) {
    if (lang !== 'ru' && lang !== 'en') {
      return;
    }
    root.lang = lang;
    root.dataset.lang = lang;
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
    });
    // The switch needs a group name in the same language version as its buttons.
    if (languageGroup) {
      languageGroup.setAttribute('aria-label', lang === 'en' ? 'Language' : 'Язык');
    }
    updateImageDescriptions(lang);
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      setLanguage(button.dataset.setLang);
    });
  });

  // Fixed header: transparent over the hero, solid cream once the page scrolls.
  var header = document.querySelector('.site-header');

  function updateHeader() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 30);
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Prepare materials before building the menu, then apply the language.
  hideEmptyLinks();
  hideEmptyMaterials();
  buildMenu();
  setUpMenuFilters();
  // The single copy-wide setting: anything other than "en" falls back to Russian.
  setLanguage(root.dataset.defaultLang === 'en' ? 'en' : 'ru');
})();