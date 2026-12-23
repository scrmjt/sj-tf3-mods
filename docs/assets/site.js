// Click a picture to see it full screen; the arrow keys go through the page. Without this file, a picture opens as its own page.
(() => {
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
