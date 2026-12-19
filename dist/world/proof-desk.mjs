// All artwork and dialogue come from the play. The editor never reads the
// writer’s words. Rereading and comparison use the same two native controls.
const apple = `<path fill="#dc5342" d="M0-9C18-18 15 15 0 10C-16 16-17-17 0-9Z"/>
  <path fill="#89ae48" d="M0-9Q4-19 13-15Q11-8 0-9Z"/><path d="M0-9L-2-15"/>
  <ellipse cx="-6" cy="-4" rx="2" ry="3" stroke="none" fill="#ffecc8"/>`;
const stool = `<path fill="#ba7550" d="M-21 0L-30 46H-20L-12 0M21 0L30 46H20L12 0"/>
  <rect x="-31" y="-16" width="62" height="23" rx="6" fill="#efb752"/>`;

function market(second) {
  return `<rect width="360" height="164" fill="#c8e7da"/>
    <circle cx="304" cy="35" r="19" fill="#ffdc75" stroke="none"/>
    <path fill="#92b368" stroke="none" d="M0 104Q84 54 179 92Q282 50 360 82V164H0Z"/>
    <path fill="#ffdea5" stroke="none" d="M0 140Q187 119 360 139V164H0Z"/>
    <path stroke="#87452d" stroke-width="7" d="M24 90V24M148 90V24"/>
    <path fill="#fff5cd" d="M6 37L20 8H151L166 37Q146 55 126 37Q106 55 86 37Q66 55 46 37Q26 55 6 37Z"/>
    <path fill="#d36141" d="M6 37L20 8H53L46 37Q26 55 6 37M86 37V8H119L126 37Q106 55 86 37"/>
    <rect x="14" y="88" width="144" height="56" rx="4" fill="#cc8851"/>
    <path d="M18 109H154M18 127H154"/><rect x="7" y="82" width="158" height="14" rx="4" fill="#f3c57a"/>
    <g transform="translate(63 70)">${apple}</g><g transform="translate(101 70)">${apple}</g>
    <g transform="translate(213 99)">${stool}<path fill="#fff4cc" d="M0-14L3-8L10-8L5-3L7 4L0 0L-7 4L-5-3L-10-8L-3-8Z"/></g>
    <g transform="translate(213 136)">${apple}</g>
    ${second ? `<g transform="translate(304 99)">${stool}<circle cy="-5" r="8" fill="#fff4cc"/></g>` : ''}`;
}

function stage(beat) {
  return `<rect width="360" height="164" fill="#394769"/>
    <path fill="#de9954" d="M0 126H360V164H0Z"/><path d="M0 148H360M99 148V164M238 126V148"/>
    <path fill="#ad4952" d="M0 0H96Q80 62 26 76L61 133L0 137ZM360 0H264Q280 62 334 76L299 133L360 137Z"/>
    <path fill="#ffd364" d="M0 0H360V13Q303 45 241 13Q180 45 119 13Q57 45 0 13Z"/>
    <path fill="#f2af4d" d="M80 99H150V128Q115 142 80 128Z"/>
    <path fill="#fff2cf" d="M80 101L94 129L108 101L122 129L136 101L150 101"/>
    <ellipse cx="115" cy="99" rx="35" ry="8" fill="#ffe9c7"/>
    <path stroke="#ffe6b1" stroke-width="5" d="M78 59L109 91M155 57L126 84"/>
    <g transform="translate(${beat === 2 ? 214 : 262} 0)">
      <path fill="#fae6a0" d="M-14 93Q-30 52-3 61Q12 63 9 91L34 84Q34 129 0 127Q-39 126-29 101Z"/>
      <path fill="#f59339" d="M-19 77L-34 82L-19 87Z"/><circle cx="-9" cy="74" r="2.5"/>
      <path fill="#ffc461" d="M-10 103Q2 109 16 98Q9 124-10 103Z"/>
    </g>
    <g transform="translate(${beat ? 211 : 78} ${beat === 1 ? 119 : beat === 2 ? 62 : 58})">
      <path fill="#91c78a" d="M-20-4L-13-28H13L20-4Z"/>
      <path fill="#d6675f" d="M-19-8H19V-2H-19Z"/><ellipse rx="30" ry="5" fill="#98d299"/>
    </g>`;
}

function openDesk(opener, prefs, cue) {
  if (document.getElementById('proof-desk')) return;
  const host = opener.closest('dialog');
  const desk = document.createElement('dialog');
  desk.id = 'proof-desk';
  desk.setAttribute('aria-labelledby', 'proof-title');
  desk.innerHTML = `<div class="wb-study">
    <div class="wb-row"><h1 id="proof-title" tabindex="-1">${cue ? 'A cue for the Loft' : 'The missing apple'}</h1>
      <button type="button" data-close>Close and erase</button></div>
    <p>${cue ? 'Mira gives two drum taps. Tell Pip when to toss the hat so Duckling can wear it.' :
      'Two apples for sale. Where’s the third? Write a line for a Gazette reader who can’t see the picture.'}</p>
    <label><input type="checkbox" data-long> More words</label>
    <p class="proof-more">${cue ? 'A cue tells someone when to act. Pip says, “You wrote ‘on the tap’. Which tap?”' :
      'Dot is at the stall with the paper in her paw. Your caption is the only clue she has.'}</p>
    <svg viewBox="0 0 360 164" role="img" stroke="#523631" stroke-width="2.5" stroke-linejoin="round"></svg>
    <div class="wb-row"><button type="button" data-cover>Cover picture</button>
      ${cue ? '<button type="button" data-try="1">Try first tap</button><button type="button" data-try="2">Try second tap</button><button type="button" data-try="0">Before the taps</button>'
            : '<button type="button" data-try="1">Add a stool</button>'}</div>
    <p role="status" data-reading></p>
    ${cue ? '' : `<details><summary>Harder · What did she hear?</summary>
      <p>“I saw the apple fall,” says the paper. The stallholder says, “I was counting change. I heard a bump.”</p>
      <p>What could she sign? Write what she knows. Leave room for what she can’t be sure of.</p></details>`}
    <p>Say it aloud or use paper. You can also type here. Write only about this story. Leave out real names.</p>
    <p id="proof-warning"><strong>Closing or leaving erases both lines.</strong> Your keyboard might remember words you type.</p>
    <button type="button" data-type aria-describedby="proof-warning">Type here</button>
    <div data-lines hidden></div>
    <details><summary>Hint · Try it with a reader</summary>
      <p>Cover the picture. Read your draft back. Which word might a stranger have to guess?</p>
      <p>${cue ? 'Try each drum tap. Which one gives the hat a head to land on?' :
        'If you like, ask someone beside you to point. Or add another stool. Would the same clue still work?'}</p>
    </details>
    <details><summary>Show me another example</summary>
      <p>“Put it there,” says Mira. Pip picks up a lamp. “Which lamp? Where?”</p>
      <p>Mira tries again. “Put the blue lamp by the stage door.” Pip carries it over.</p></details>
    <p>${cue ? 'Pip asks for a number.' : 'Dot asks for a detail she can point to.'} Would that help? Compare both lines.</p>
    <div class="wb-row"><button type="button" data-pick="draft">Keep draft</button>
      <button type="button" data-pick="revision">Use revision</button>
      <button type="button" data-pick="neither">Skip print</button></div>
    <p role="status" data-result></p>
    <button type="button" data-clear>Erase both lines</button>
  </div>`;
  const find = selector => desk.querySelector(selector);
  find('[data-long]').checked = ['longer', 'original'].includes(prefs.reading);
  const art = find('svg');
  const cover = find('[data-cover]');
  function show(hidden) {
    art.toggleAttribute('hidden', hidden);
    find('[data-reading]').hidden = hidden;
    cover.textContent = hidden ? 'Show picture' : 'Cover picture';
  }
  function illustrate(attempt) {
    art.innerHTML = cue ? stage(attempt) : market(attempt);
    const account = cue ? [
      'Pip’s hat is beside the drum. Duckling is walking onto the stage.',
      'First tap. The hat lands on the boards. Duckling is still on the way.',
      'Second tap. Duckling steps under the hat just as it lands.'
    ][attempt] : 'Two apples on the stall. A third is under the stool with a star.' +
      (attempt ? ' A stool with a circle stands beside it.' : '');
    art.setAttribute('aria-label', account);
    show(false);
    find('[data-reading]').textContent = cue ? account : attempt ? '“Which stool?” Dot asks. Would your words tell her?' : '';
  }
  illustrate(0);
  cover.onclick = () => show(!art.hasAttribute('hidden'));
  for (const button of desk.querySelectorAll('[data-try]')) {
    button.onclick = () => {
      const n = +button.dataset.try;
      illustrate(n);
      if (!cue) {
        button.dataset.try = String(1 - n);
        button.textContent = n ? 'Remove extra stool' : 'Add a stool';
      }
    };
  }
  const lines = find('[data-lines]');
  const type = find('[data-type]');
  const result = find('[data-result]');
  function erase() {
    for (const field of lines.querySelectorAll('textarea')) field.value = '';
    lines.replaceChildren();
    lines.hidden = true;
    type.hidden = false;
    result.textContent = '';
  }
  type.onclick = () => {
    lines.innerHTML = `<label>Draft<textarea rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="proof-warning"></textarea></label>
      <button type="button" data-read>Cover and reread</button>
      <label>Revision<textarea rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="proof-warning"></textarea></label>`;
    type.hidden = true;
    lines.hidden = false;
    const draft = find('textarea');
    find('[data-read]').onclick = e => {
      draft.readOnly = !draft.readOnly;
      if (draft.readOnly) show(true);
      e.currentTarget.textContent = draft.readOnly ? 'Edit draft' : 'Cover and reread';
      draft.focus();
    };
    draft.focus();
  };
  find('[data-clear]').onclick = () => { erase(); type.focus(); };
  const mark = cue ? '★ Loft show bill' : '★ Gazette';
  for (const choice of desk.querySelectorAll('[data-pick]')) {
    choice.onclick = () => {
      result.textContent = choice.dataset.pick === 'neither' ? 'The press stays quiet. You can leave both lines out.' :
        `${mark} · ${choice.dataset.pick} chosen. Pretend printing only. Nothing leaves this desk.`;
      result.scrollIntoView({block:'nearest'});
    };
  }
  // The modal lives outside the project’s read-aloud subtree.
  for (const event of ['keydown', 'keyup', 'keypress', 'input', 'beforeinput', 'change', 'compositionstart', 'compositionupdate', 'compositionend']) {
    desk.addEventListener(event, e => e.stopPropagation());
  }
  function close() {
    observer.disconnect();
    window.removeEventListener('pagehide', close);
    erase();
    if (desk.open) desk.close();
    desk.remove();
    if (opener.isConnected && host?.open) opener.focus({preventScroll:true});
  }
  // A project redraw removes the opener. Changing farms also closes Act V.
  const observer = new MutationObserver(() => {
    if (!opener.isConnected || (host && !host.open) || !desk.open || !desk.isConnected) close();
  });
  find('[data-close]').onclick = close;
  desk.oncancel = event => { event.preventDefault(); close(); };
  window.addEventListener('pagehide', close);
  document.body.append(desk);
  desk.showModal();
  find('#proof-title').focus();
  observer.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['open']});
}

export function addProof(parent, prefs, transfer = false, stopHearing) {
  const opener = document.createElement('button');
  opener.type = 'button';
  opener.id = transfer ? 'cue-open' : 'proof-open';
  opener.textContent = transfer ? 'Write a cue for Pip' : 'Write a Gazette caption';
  opener.onclick = () => {
    stopHearing();
    openDesk(opener, prefs, transfer);
  };
  parent.append(opener);
}
