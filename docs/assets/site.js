// Click a picture to see it full screen; the arrow keys go through the page. Without this file, a picture opens as its own page.
(() => {
  // A clip plays while it is on the screen; with animations off it stays a still with a play button.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) { target.dataset.held = target.paused && target.currentTime > 0 ? '1' : ''; target.pause(); }
    else if (!still.matches && !target.dataset.held) target.play().catch(() => {});
  }), { threshold: 0.4 });
  document.querySelectorAll('video.shot').forEach((clip) => seen.observe(clip));

  // A slider: drag, or use the arrow keys, to wipe between the game's window and the mod's.
  document.querySelectorAll('.compare').forEach((pair) => {
    const range = document.createElement('input');
    range.type = 'range';
    range.step = 0.1;
    range.value = 50;
    range.setAttribute('aria-label', 'Show more of the game\'s window or of the mod\'s');
    const wipe = () => pair.style.setProperty('--at', `${range.value}%`);
    range.addEventListener('input', wipe);
    range.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
      if (!step) return;
      event.preventDefault();
      range.valueAsNumber += step;
      wipe();
    });
    ['Game', 'With the Mod'].forEach((text) => pair.append(Object.assign(document.createElement('b'), { textContent: text })));
    pair.append(range);
    pair.classList.add('live');
  });

  const shots = [...document.querySelectorAll('a.shot')];
  const box = document.createElement('dialog');
  box.setAttribute('aria-label', 'Picture');
  box.innerHTML = '<img alt=""><div class="bar"><p><strong></strong><span></span></p>' +
    '<button type="button" aria-label="Previous picture">←</button>' +
    '<button type="button" aria-label="Next picture">→</button>' +
    '<button type="button">Close</button></div>';
  document.body.append(box);
  const [back, next, close] = box.querySelectorAll('button');
  let at = 0;

  const show = (index) => {
    at = (index + shots.length) % shots.length;
    const caption = shots[at].closest('figure').querySelector('figcaption');
    const title = caption.querySelector('h3');
    box.querySelector('img').src = shots[at].href;
    box.querySelector('img').alt = shots[at].querySelector('img').alt;
    box.querySelector('strong').textContent = title ? title.textContent : '';
    box.querySelector('span').textContent = (title ? caption.querySelector('p') : caption).textContent;
  };

  shots.forEach((shot, index) => shot.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    show(index);
    box.showModal();
  }));
  back.onclick = () => show(at - 1);
  next.onclick = () => show(at + 1);
  close.onclick = () => box.close();
  box.querySelector('img').onclick = () => box.close();
  box.addEventListener('close', () => shots[at].scrollIntoView({ block: 'center', behavior: 'instant' }));
  box.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(at - 1);
    if (event.key === 'ArrowRight') show(at + 1);
  });
})();
