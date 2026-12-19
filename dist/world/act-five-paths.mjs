import {mountProp} from './act-five-props.mjs';

export function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  parent.append(el);
  return el;
}

export function button(parent, id, label, click, primary = false) {
  const b = add(parent, 'button', label, primary ? 'a5-primary' : '');
  b.type = 'button';
  b.id = 'a5-' + id;
  b.onclick = click;
  return b;
}

function focus(node) {
  node.tabIndex = -1;
  node.focus();
}

// This page owns the draft. Changing paths or closing the journal discards
// the prop, the question and the small version without making a save.
export function mountPath({root, path, readonly, progress, record, binding, practice}) {
  const ask = add(root, 'section', '', 'a5-paper');
  add(ask, 'h2', path.ask);
  const size = add(ask, 'p', path.make);
  const actions = add(ask, 'div', '', 'a5-actions');
  const small = button(actions, 'small', 'Small version', () => {
    const on = small.getAttribute('aria-pressed') !== 'true';
    small.setAttribute('aria-pressed', String(on));
    size.textContent = on ? path.small : path.make;
  });
  small.setAttribute('aria-pressed', 'false');
  if (!readonly) {
    add(ask, 'p', 'Mira asks, “What’s the first thing we need to find out?” Think of a question or use the one above.');
  }
  const work = add(root, 'section');
  const title = add(work, 'h2', 'Try it here or make it on paper');
  add(work, 'p', 'This is a practice table. Going back or closing the book clears the table.');
  practice?.(work);
  mountProp(add(work, 'div'), path.id);
  if (readonly) return;
  if (!progress().made) {
    work.hidden = true;
    const ready = button(ask, 'ask', 'I have a question', () => {
      work.hidden = false;
      ready.hidden = true;
      focus(title);
    }, true);
  }
  const steps = add(work, 'section', '', 'a5-paper');
  function present(nextFocus) {
    const current = progress();
    steps.replaceChildren();
    if (!current.made) {
      add(steps, 'p', 'A small project counts too. When you have a first version, show it to someone in town.');
      button(steps, 'made', 'First version made · Show it', () => {
        if (record('made', true)) present('show');
      }, true);
      return;
    }
    const show = add(steps, 'h2', 'Show the town');
    add(steps, 'p', path.show);
    add(steps, 'p', 'Try a change or keep your first idea. Both can go in the book.');
    const revisions = add(steps, 'div', '', 'a5-actions');
    for (const [code, name] of [['changed', 'Changed one thing'], ['kept', 'Kept it as it was']]) {
      const choice = button(revisions, 'change-' + code, name, () => {
        if (record('change', code)) present('change-' + code);
      });
      choice.setAttribute('aria-pressed', String(current.change === code));
    }
    if (current.change) {
      add(steps, 'h3', 'What can’t your project tell us yet?');
      add(steps, 'p', 'Hollis left room for that line. Pick one to keep.');
      const limits = add(steps, 'div', '', 'a5-limits');
      for (const option of path.limits) {
        const choice = button(limits, 'limit-' + option.id, option.text, () => {
          if (record('limit', option.id)) present('limit-' + option.id);
        });
        choice.dataset.a5Limit = option.id;
        choice.setAttribute('aria-pressed', String(current.limit === option.id));
      }
    }
    if (current.historical) add(steps, 'p', 'Your earlier notes stay in the book. Some choices here are different now.');
    if (current.complete) binding(steps, path);
    if (nextFocus === 'show') focus(show);
    else if (nextFocus) steps.querySelector('#a5-' + nextFocus)?.focus();
  }
  present();
}
