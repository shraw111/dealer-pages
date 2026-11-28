/**
 * Questions and answers. Each row: question cell, answer cell.
 * The authored cells are moved (not copied) into details/summary,
 * so layout view can still edit them.
 * @param {Element} block The faq block element
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    const [question, answer] = row.children;
    if (!question) return;
    const details = document.createElement('details');
    details.className = 'faq-item';
    const summary = document.createElement('summary');
    summary.append(question);
    question.className = 'faq-question';
    details.append(summary);
    if (answer) {
      answer.className = 'faq-answer';
      details.append(answer);
    }
    row.replaceWith(details);
  });
}
