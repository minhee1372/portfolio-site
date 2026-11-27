// 콘텐츠는 HTML, 디자인은 CSS에서 수정합니다.
// 이 파일은 연도와 현재 보고 있는 섹션의 메뉴 표시를 담당합니다.
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const header = document.querySelector('.site-header');
const sections = [...document.querySelectorAll('main > section[id]')];
const navigationLinks = [...document.querySelectorAll('nav a[href^="#"]')];
let scheduled = false;

function updateNavigation() {
  const headerHeight = header.getBoundingClientRect().height;
  document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);
  let activeSection = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= headerHeight + 80) {
      activeSection = section;
    }
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = sections[sections.length - 1];
  }

  for (const link of navigationLinks) {
    if (link.hash === `#${activeSection.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  scheduled = false;
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  window.requestAnimationFrame(updateNavigation);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('load', scheduleUpdate);
updateNavigation();

// Align the desktop project's GNB immediately below the portfolio header.
header.querySelector('a[href="#projects"]')?.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!window.matchMedia('(min-width: 761px)').matches) return;

  const project = document.querySelector('#projects .mongle-project');
  if (!project) return;

  event.preventDefault();
  const headerHeight = header.getBoundingClientRect().height;
  const top = window.scrollY + project.getBoundingClientRect().top - headerHeight;
  if (window.location.hash !== '#projects') {
    window.history.pushState(null, '', '#projects');
  }
  window.scrollTo({
    top: Math.max(0, top),
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
});

// Desktop dessert dropdown: immediate state changes, with a CSS fade.
(() => {
  const dessertHeader = document.querySelector('#projects .mongle-header');
  const menu = dessertHeader?.querySelector('.mongle-nav');
  const panel = dessertHeader?.querySelector('.mongle-dropdown');
  if (!menu || !panel) return;

  const desktop = window.matchMedia('(min-width: 761px)');
  const triggers = [...menu.querySelectorAll('.mongle-nav-trigger')];
  const labels = [...panel.querySelectorAll('.mongle-submenu-label')];
  const alignSubmenus = () => {
    if (!desktop.matches) return;
    const panelLeft = panel.getBoundingClientRect().left + panel.clientLeft;
    const centers = triggers.map((trigger) => {
      const rect = trigger.getBoundingClientRect();
      return rect.left + rect.width / 2 - panelLeft;
    });
    labels.forEach((label, index) => {
      label.style.setProperty('--submenu-center', `${centers[index]}px`);
    });
    panel.classList.add('is-aligned');
  };
  window.addEventListener('resize', alignSubmenus);
  document.fonts.ready.then(alignSubmenus);
  const menuResizeObserver = new ResizeObserver(alignSubmenus);
  menuResizeObserver.observe(menu);
  triggers.forEach((trigger) => menuResizeObserver.observe(trigger));
  alignSubmenus();
  const isInside = (target) => target && (menu.contains(target) || panel.contains(target));
  const open = () => {
    if (desktop.matches) {
      alignSubmenus();
      dessertHeader.classList.add('is-dropdown-open');
    }
  };
  const close = () => dessertHeader.classList.remove('is-dropdown-open');
  const leave = (event) => {
    if (!isInside(event.relatedTarget)) close();
  };
  for (const region of [menu, panel]) {
    region.addEventListener('mouseenter', open);
    region.addEventListener('mouseleave', leave);
  }
  menu.addEventListener('focusin', open);
  menu.addEventListener('focusout', (event) => {
    if (!isInside(event.relatedTarget) && !menu.matches(':hover') && !panel.matches(':hover')) close();
  });
  desktop.addEventListener('change', close);
  panel.addEventListener('focusin', open);
  panel.addEventListener('focusout', leave);
  dessertHeader.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      triggers[1].focus();
      close();
    }
  });
  const project = dessertHeader.closest('.mongle-project');
  const pages = [...project.querySelectorAll('.mongle-page')];
  const menuPage = project.querySelector('#mongle-menu');
  const eventPage = project.querySelector('#mongle-event');
  const homePage = project.querySelector('#mongle-home');
  const brandPage = project.querySelector('#mongle-brand');
  const showScreen = (hash, navigate = false) => {
    const activePage = hash === '#mongle-menu' ? menuPage : hash === '#mongle-event' ? eventPage : null;
    pages.forEach((page) => {
      page.hidden = activePage ? page !== activePage : page === menuPage || page === eventPage;
    });
    close();
    if (!navigate) return;
    const target = hash === '#mongle-brand' ? brandPage : activePage || homePage;
    target.focus({ preventScroll: true });
    window.scrollTo({
      top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - header.getBoundingClientRect().height - dessertHeader.getBoundingClientRect().height),
      behavior: 'instant',
    });
    scheduleUpdate();
  };
  const navigateScreen = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = event.currentTarget.hash || event.currentTarget.dataset.screen;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    showScreen(hash, true);
  };
  panel.querySelector('a[href="#mongle-menu"]')?.addEventListener('click', navigateScreen);
  panel.querySelector('a[href="#mongle-brand"]')?.addEventListener('click', navigateScreen);
  panel.querySelector('a[href="#mongle-event"]')?.addEventListener('click', navigateScreen);
  dessertHeader.querySelectorAll('[data-screen]').forEach((trigger) => trigger.addEventListener('click', navigateScreen));
  dessertHeader.querySelector('.mongle-logo')?.addEventListener('click', navigateScreen);
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    showScreen(hash, ['#mongle-menu', '#mongle-event', '#mongle-home', '#mongle-brand'].includes(hash));
  });
  showScreen(window.location.hash);
})();

// Only the visible desktop dessert project handles section-sized wheel steps.
(() => {
  const project = document.querySelector('#projects .mongle-project');
  const dessertHeader = project?.querySelector('.mongle-header');
  const pages = [...(project?.querySelectorAll('.mongle-page') || [])];
  if (!dessertHeader || !pages.length) return;
  const desktop = window.matchMedia('(min-width: 761px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let moving = false;
  let locked = false;
  let lastWheel = -Infinity;

  const measure = () => {
    if (!desktop.matches) return;
    const portfolioHeight = header.getBoundingClientRect().height;
    const menuHeight = dessertHeader.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--header-height', `${portfolioHeight}px`);
    project.style.setProperty('--mongle-header-height', `${menuHeight}px`);
    project.style.setProperty('--mongle-page-height', `${Math.max(1, window.innerHeight - portfolioHeight - menuHeight)}px`);
  };
  const cancel = () => {
    cancelAnimationFrame(frame);
    moving = false;
    locked = false;
  };
  const moveTo = (top) => {
    const start = window.scrollY;
    const distance = top - start;
    const started = performance.now();
    locked = true;
    moving = true;
    const tick = (now) => {
      const progress = reducedMotion.matches ? 1 : Math.min(1, (now - started) / 600);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        moving = false;
        lastWheel = performance.now();
      }
    };
    frame = requestAnimationFrame(tick);
  };

  window.addEventListener('wheel', (event) => {
    if (!desktop.matches || event.ctrlKey || event.defaultPrevented || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const portfolioHeight = header.getBoundingClientRect().height;
    const projectRect = project.getBoundingClientRect();
    // Leave Cover, About, and the footer to the browser's normal scrolling.
    if (projectRect.top > portfolioHeight + 2 || projectRect.bottom <= portfolioHeight) return;
    const now = performance.now();
    const freshGesture = now - lastWheel > 220;
    lastWheel = now;
    if (moving || (locked && !freshGesture)) {
      event.preventDefault();
      return;
    }
    locked = false;
    const offset = portfolioHeight + dessertHeader.getBoundingClientRect().height;
    const visiblePages = pages.filter((page) => !page.hidden);
    const tops = visiblePages.map((page) => window.scrollY + page.getBoundingClientRect().top - offset);
    let index = 0;
    tops.forEach((top, i) => { if (top <= window.scrollY + 2) index = i; });
    const direction = Math.sign(event.deltaY);
    const top = tops[index];
    const bottom = top + Math.max(0, visiblePages[index].getBoundingClientRect().height - (window.innerHeight - offset));
    // Oversized sections scroll normally, but stop exactly at their content edge.
    if ((direction > 0 && window.scrollY < bottom - 2) || (direction < 0 && window.scrollY > top + 2)) {
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight - offset : 1);
      const next = Math.max(top, Math.min(bottom, window.scrollY + delta));
      window.scrollTo({ top: next, behavior: 'instant' });
      if (next === top || next === bottom) locked = true;
      return;
    }
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= visiblePages.length) return;
    event.preventDefault();
    // Returning upward lands at the bottom of a tall section, preserving reading order.
    const destination = tops[nextIndex] + (direction < 0 ? Math.max(0, visiblePages[nextIndex].getBoundingClientRect().height - (window.innerHeight - offset)) : 0);
    moveTo(destination);
  }, { passive: false });

  // Explicit navigation and keyboard/resize actions take precedence over a wheel transition.
  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"], [data-screen]')) cancel();
  }, true);
  window.addEventListener('keydown', (event) => {
    if (['Tab', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancel();
  });
  window.addEventListener('resize', () => { cancel(); measure(); });
  desktop.addEventListener('change', cancel);
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  observer.observe(dessertHeader);
  document.fonts.ready.then(measure);
  measure();
})();
