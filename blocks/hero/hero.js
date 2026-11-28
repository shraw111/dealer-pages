/**
 * Hero. If the cell has a photo, the text and the photo are wrapped (not copied)
 * so they can sit side by side on wide screens.
 * @param {Element} block The hero block element
 */
export default function decorate(block) {
  const cell = block.querySelector(':scope > div > div');
  const picture = cell?.querySelector('picture') || cell?.querySelector('img');
  if (!cell || !picture || cell.querySelector('.hero-media')) return;
  const holder = picture.closest('p');
  const mediaEl = holder && holder.textContent.trim() === '' ? holder : picture;
  const media = document.createElement('div');
  media.className = 'hero-media';
  const text = document.createElement('div');
  text.className = 'hero-text';
  media.append(mediaEl);
  text.append(...cell.childNodes);
  cell.classList.add('hero-cell');
  cell.append(text, media);
  block.classList.add('hero-with-media');
}
