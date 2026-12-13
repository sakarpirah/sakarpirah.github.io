(() => {
  const root = document.getElementById('hari-motion');
  const find = selector => root.querySelector(selector);
  const site = find('.portfolio');
  const viewport = find('.viewport');
  const home = find('.home');
  const projects = [...root.querySelectorAll('[data-case]')];
  // Fetch the screenshots shortly before the projects enter the scrollable page.
  function loadThumbnails() {
    for (const img of home.querySelectorAll('img[data-src]')) {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadThumbnails();
    }, {root:viewport, rootMargin:'180px 0px'});
    observer.observe(find('#projects .entries'));
  } else {
    loadThumbnails();
  }
  const contact = find('.contact-dialog');
  const viewer = find('.viewer');
  const pane = find('.viewer-pane');
  const image = pane.querySelector('img');
  const fit = find('[data-fit]');
  function fitImage(shrink) {
    viewer.classList.toggle('fit',shrink);
    fit.textContent = shrink ? 'Actual size' : 'Fit to screen';
    pane.scrollTo(0,0);
  }
  root.querySelectorAll('.zoom-open').forEach(button=>button.addEventListener('click',()=>{
    const source = button.querySelector('img');
    image.src = source.src;
    image.alt = source.alt;
    viewer.showModal();
    fitImage(false);
  }));
  fit.addEventListener('click',()=>fitImage(!viewer.classList.contains('fit')));
  find('[data-close-image]').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{
    if (event.target === viewer) viewer.close();
  });
  const status = find('.copy-status');
  let caseLink;
  const marker = find('.marker');
  const shortcuts = [...root.querySelectorAll('.sections a')];
  const sections = shortcuts.map(link => find(link.hash));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = find('.menu-toggle');
  const bar = find('.topbar');
  const navigation = find('.sections');
  const intro = find('.intro');
  let lastPosition = 0;
  let active = -1;
  let destination = -1;

  function updateSection() {
    let index = home.hidden ? sections.indexOf(caseLink.closest('section')) : 0;
    if (!home.hidden) {
      const boundary = viewport.getBoundingClientRect().top + Math.min(210, viewport.clientHeight * .28);
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= boundary) index = i;
      });
      if (viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2) {
        index = destination >= 0 ? destination : sections.length - 1;
      }
    }
    if (index === active) return;
    active = index;
    shortcuts.forEach((link,i) => {
      if (i === index) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const current = shortcuts[index];
    const shift = current.offsetTop + (current.offsetHeight - marker.offsetHeight) / 2 - marker.offsetTop;
    marker.style.transform = 'translateY(' + shift + 'px)';
    find('[data-location]').textContent = current.textContent;
  }
  function setMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    find('[data-menu-label]').textContent = open ? 'Close −' : 'Menu +';
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  site.addEventListener('click',event=>{
    if (!bar.contains(event.target)) setMenu(false);
  });
  bar.addEventListener('focusout',event=>{
    if (!bar.contains(event.relatedTarget)) setMenu(false);
  });
  function sizeProfile() {
    const anchor = bar.offsetHeight ? menu : intro;
    if (anchor.nextElementSibling !== navigation) {
      setMenu(false);
      anchor.after(navigation);
    }
    site.style.setProperty('--pane', viewport.clientHeight + 'px');
    site.classList.toggle('compact',viewport.clientHeight < 620);
    site.classList.toggle('short',viewport.clientHeight < 500);
    active = -1;
    updateSection();
  }
  new ResizeObserver(sizeProfile).observe(viewport);
  document.fonts.ready.then(sizeProfile);
  viewport.addEventListener('scroll',updateSection,{passive:true});
  for (const event of ['wheel','touchstart','keydown','pointerdown']) {
    viewport.addEventListener(event,()=>{destination=-1;},{passive:true});
  }
  function goTo(top) {
    viewport.scrollTo({top,behavior:motion.matches ? 'instant' : 'smooth'});
  }
  function showHome() {
    home.hidden = false;
    site.removeAttribute('data-detail');
    for (const article of root.querySelectorAll('.article')) {
      article.hidden = true;
      article.classList.remove('is-open');
    }
  }
  function navigate(section) {
    setMenu(false);
    if (section.id === 'projects') loadThumbnails();
    if (home.hidden) showHome();
    destination = sections.indexOf(section);
    const top = section.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    const offset = bar.offsetHeight ? bar.offsetHeight + 16 : 55;
    goTo(destination === 0 ? 0 : viewport.scrollTop + top - offset);
    updateSection();
  }
  root.querySelectorAll('.sections a, [data-jump]').forEach(link=>link.addEventListener('click',event=>{
    event.preventDefault();
    navigate(find(link.hash));
  }));
  find('[data-work]').addEventListener('click',()=>navigate(find('#projects')));
  find('[data-top]').addEventListener('click',()=>navigate(find('#overview')));
  projects.forEach(button=>button.addEventListener('click',() => {
    caseLink = button;
    lastPosition = viewport.scrollTop;
    const article = find('#' + button.dataset.case);
    home.hidden = true;
    site.setAttribute('data-detail','');
    article.hidden = false;
    article.classList.add('is-open');
    viewport.scrollTop = 0;
    article.querySelector('[data-back]').focus({preventScroll:true});
    updateSection();
  }));
  function closeProject() {
    showHome();
    viewport.scrollTop = lastPosition;
    caseLink.focus({preventScroll:true});
    const bounds = caseLink.getBoundingClientRect();
    const pane = viewport.getBoundingClientRect();
    if (bounds.bottom < pane.top || bounds.top > pane.bottom) viewport.scrollTop += bounds.top-pane.top-85;
    updateSection();
  }
  root.querySelectorAll('[data-back]').forEach(button=>button.addEventListener('click',closeProject));
  root.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || contact.open || viewer.open) return;
    if (menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    } else if (home.hidden) closeProject();
  });
  root.querySelectorAll('[data-email]').forEach(button=>button.addEventListener('click',()=>{
    status.textContent = '';
    contact.showModal();
  }));
  find('[data-dismiss]').addEventListener('click',()=>contact.close());
  contact.addEventListener('click',event=>{
    if (event.target !== contact) return;
    const bounds = contact.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) contact.close();
  });
  find('[data-copy]').addEventListener('click',async()=>{
    const address = find('.mail-address');
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = 'Email address copied.';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      status.textContent = 'Address selected. Use your device’s Copy command.';
    }
  });
  sizeProfile();
})();
