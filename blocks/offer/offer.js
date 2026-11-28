/**
 * Offer banner. Rows: the offer headline, then terms, then an optional link.
 * Authored elements are kept and only grouped, so the block stays editable in layout view.
 * @param {Element} block The offer block element
 */
export default function decorate(block) {
  if (!document.getElementById('offer')) block.id = 'offer';
  const rows = [...block.children];
  rows.forEach((row, i) => {
    row.classList.add(i === 0 ? 'offer-headline' : 'offer-detail');
  });
}
