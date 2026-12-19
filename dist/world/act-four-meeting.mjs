// The same bend in Willow Brook in all three sketches. The water never
// rises or falls here. This is a proposal, not a prediction of the flood.
export function sketch(plan, signed = false) {
  const mixed = plan === 'some-of-each', wet = plan === 'sponge' || mixed;
  const wall = mixed ? 'M137 171 Q202 162 231 141 Q270 121 304 214'
    : 'M-8 166 Q130 211 231 141 Q270 121 304 214 T421 286';
  const bank = mixed ? 'M177 197 Q263 147 302 223 T410 291 Q362 326 177 290Z'
    : 'M64 194 Q199 185 230 150 Q265 140 301 230 T410 291 Q362 326 77 293Z';
  const trees = [[37,225],[95,228],[148,221],[211,209],[268,217],
    [58,281],[122,280],[185,276],[246,279],[303,279]];
  const plants = [[94,225],[133,270],[176,235],[222,286],[256,211],[304,281],[350,288]];
  const use = (id, x, y, size = 1) =>
    `<use href="#a4-${id}" transform="translate(${x} ${y}) scale(${size})"/>`;
  const stones = height => `<path d="${wall}" stroke="#624833" stroke-width="${height + 6}"/>
    <path d="${wall}" stroke="#b89370" stroke-linecap="butt" stroke-width="${height}" stroke-dasharray="20 3"/>
    <path d="${wall}" transform="translate(0 -4)" stroke="#fbe2b2" stroke-linecap="butt" stroke-width="5" stroke-dasharray="20 3"/>`;
  return `<svg viewBox="0 0 600 350" aria-hidden="true" stroke="#563e2d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <g id="a4-tree">
        <ellipse cy="0" rx="21" ry="5" fill="#6a7841" stroke="none" opacity=".36"/>
        <path d="M-3 0V-27H3V0Z" fill="#b37a41"/>
        <path d="M-4-15Q-31-11-25-33Q-31-50-12-51Q1-68 15-49Q34-45 24-30Q27-10 5-14Z" fill="#77a453"/>
        <path d="M-22-37Q-18-49 0-50" stroke="#d4dc75" stroke-width="6"/>
        <g fill="#d65033" stroke="#914427" stroke-width="1.5">
          <circle cx="9" cy="-38" r="5"/><circle cx="-11" cy="-30" r="5"/><circle cx="15" cy="-25" r="4"/>
        </g>
      </g>
      <g id="a4-reeds">
        <path d="M-23 0Q-8 5 22 0" stroke="#e8ffdf" fill="none"/>
        <path d="M-19-14Q-7-14 1 0Q6-18 21-21L9-1H-7Z" fill="#87ac46" stroke="#47734a"/>
        <path d="M-6-1L-9-26M4-2L6-32" stroke="#355d42"/>
        <path d="M-9-23L-10-30M6-27L7-37" stroke-width="7" stroke="#944f2e"/>
      </g>
      <g id="a4-house">
        <path d="M-34 0V-39L0-68L34-39V0Z" fill="#fff0bd"/>
        <path d="M-43-34L-7-73H7L43-34L35-27L0-57L-35-27Z" fill="#bf5835"/>
        <path d="M-8 0V-18A8 8 0 0 1 8-18V0Z" fill="#26736c"/>
        <path d="M-26-24H-16V-12H-26ZM16-24H26V-12H16Z" fill="#f3ae3c"/>
      </g>
      <g id="a4-dragon">
        <path d="M-6-14Q-36-15-38-37Q-51-9-17-3Q18 7 22-16L17-35L1-36Z" fill="#e78a3e"/>
        <path d="M-1-12L-19-14L-30-45L-20-40L-14-47Q-2-43-1-12Z" fill="#ffca56"/>
        <path d="M4-25Q-5-33 0-48L-6-61L10-55L22-64L23-49Q28-46 26-39Q44-43 37-27Q28-20 4-25Z" fill="#ffb149"/>
        <circle cx="17" cy="-42" r="3"/><path d="M33-33L34-33M23-28L30-29"/>
        <path d="M-22-1Q-31 3-37-4M-17 1Q-33 9-41 2" fill="none" stroke="#856338" stroke-width="4"/>
      </g>
    </defs>
    <rect width="600" height="350" fill="#e4e3a6" stroke="none"/>
    <path d="M0 42Q130-7 224 54T462 21T600 23V0H0Z" fill="#bccb83" stroke="none"/>
    <path d="M0 104Q178 17 283 71T600 77" fill="none" stroke="#fff0c1" stroke-width="18"/>
    <path d="M-12 143Q117 189 218 119C335 40 272 238 442 236Q529 239 610 301" fill="none" stroke="#476d62" stroke-width="47"/>
    <path d="M-12 143Q117 189 218 119C335 40 272 238 442 236Q529 239 610 301" fill="none" stroke="#68b8bb" stroke-width="40"/>
    <ellipse cx="487" cy="229" rx="103" ry="64" fill="#68b8bb" stroke="none"/>
    <g fill="none" stroke="#dcffff" stroke-width="4">
      <path d="M10 148L53 158M38 145L53 158L34 164M168 142L188 135M271 102Q294 106 303 134M424 262Q454 279 477 267M547 269L586 288L571 269M586 288L565 289"/>
    </g>
    <path d="M447 232Q470 202 512 222Q541 239 487 243T447 232" fill="#c7ac73"/>
    ${use('house',47,85,.8)}${use('house',145,81,.78)}${use('house',94,91,1.06)}
    ${use('house',408,111,1.15)}
    ${signed ? `<g transform="translate(409 51) rotate(-9)" fill="none" stroke="#ffdc9a" stroke-width="3">
      <path fill="#a53f28" stroke="#6e3c2c" d="M-46 14C-48-10-21-37 6-33Q41-31 45 7Q42 27 16 19Q-3 7-25 21Q-43 30-46 14Z"/>
      <path d="M-39 14C-41-6-19-27 3-27Q33-27 39 6M-32 17Q-42 3-14-17Q19-33 32 6Q36 17 23 14"/>
      <path d="M-26 13C-34 5-15-14 0-14Q18-14 25 8M18 11Q7-18-12-2Q-22 5-19 12M-13 7Q-3-6 9 6"/>
    </g>` : ''}
    <g transform="translate(450 116)" fill="none" stroke="#76452c">
      <circle r="31" fill="#f1ce8b" stroke-width="7"/>
      <path d="M0-30V30M-30 0H30M-21-21L21 21M-21 21L21-21" stroke-width="5"/>
      <circle r="7" fill="#b36532"/>
    </g>
    ${wet ? `<path d="${bank}" fill="#92c8ae" stroke="#58865a" stroke-dasharray="7 6"/>
      ${plants.filter(([x]) => !mixed || x > 180).map(([x,y]) => use('reeds',x,y)).join('')}` : ''}
    ${trees.filter(([x]) => !wet || x < (mixed ? 177 : 63)).map(([x,y]) => use('tree',x,y)).join('')}
    ${plan === 'wall' || mixed ? `<g fill="none">${stones(mixed ? 9 : 20)}</g>` : ''}
    ${use('dragon', wet ? (mixed ? 256 : 193) : 485, wet ? 268 : 230)}
    <g fill="#493526" stroke="#fff3c7" stroke-width="7" paint-order="stroke" font-family="Georgia,serif" font-size="33" font-weight="bold">
      <text x="48" y="123">Town</text><text x="488" y="106">Mill</text>
      <text x="24" y="329">${mixed ? 'Trees + reeds' : wet ? 'Marsh' : 'Orchard'}</text>
      <text x="400" y="329">Les Saules</text>
    </g>
  </svg>`;
}

export function mountMeeting({root, content, view, session = {}, keep, end}) {
  const {plans, worries} = content;
  const saved = view.planKind === 'known' ? plans.find(p => p.id === view.plan) : null;
  const protectedPlan = view.planKind === 'later' || view.planKind === 'malformed';
  let preview = saved || null;
  const board = document.createElement('section');
  board.id = 'a4-meeting';
  board.innerHTML = `
    <p data-a4-read><strong>Try a plan.</strong> Watch the trees, the river and the dragon.</p>
    <div class="a4-plans" role="group" aria-label="Preview a plan"></div>
    <div class="a4-plan-spread">
      <div id="a4-meeting-map" role="img" aria-describedby="a4-plan-details"></div>
      <div id="a4-plan-details" aria-live="polite" aria-atomic="true"></div>
    </div>
    <p data-a4-read>Bramble stands up. “What about the orchard keepers? Those trees are their whole year. If you want them to give up their fields, you’d better help them with what comes after.”</p>
    <details id="a4-meeting-example" class="a4-box" data-a4-read>
      <summary>Show me</summary>
      <p>The footpath to the picnic is short, but it has steps. The long road is flat.</p>
      <p>“I’d take the steps,” says Pip. Dot points to the cart of pies. “Who’s carrying that?”</p>
      <p>Pip wheels the pies down the long road. He gives up a shortcut so he can take the cart.</p>
    </details>
    <fieldset class="a4-box a4-worries">
      <legend>One worry for this visit</legend>
      <div class="a4-actions" role="group" aria-label="Optional worry"></div>
    </fieldset>
    <p class="a4-note" role="status" id="a4-plan-status" tabindex="-1" data-a4-read></p>
    <div class="a4-actions">
      <button type="button" id="a4-keep-plan">Keep this plan</button>
      <button type="button" id="a4-end">Hear what the meeting decided</button>
    </div>`;
  root.replaceChildren(board);
  const find = selector => board.querySelector(selector);
  const map = find('#a4-meeting-map'), details = find('#a4-plan-details');
  const commit = find('#a4-keep-plan'), ending = find('#a4-end');
  const planButtons = find('.a4-plans'), worriesRow = find('.a4-worries .a4-actions');
  function choice(row, id, label, choose) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.textContent = label;
    b.onclick = choose;
    row.append(b);
    return b;
  }
  function showWorry() {
    for (const [i, b] of [...worriesRow.children].entries()) {
      b.setAttribute('aria-pressed', String((session.meetingWorry ?? worries.length) === i));
    }
  }
  [...worries, 'No worry for now'].forEach((label, i) => {
    const none = i === worries.length;
    choice(worriesRow, 'a4-worry-' + (none ? 'none' : i), label, () => {
      if (none) delete session.meetingWorry;
      else session.meetingWorry = i;
      showWorry();
    }).setAttribute('data-a4-read', '');
  });
  showWorry();

  function status() {
    if (protectedPlan) return (view.planKind === 'later' ?
      'A newer version kept a plan.' : 'This version can’t read the kept plan.') +
      ' You can still try all three. The saved plan stays untouched.';
    if (!view.started) return 'Try any plan here. To keep one, continue the story to Page 4.';
    if (view.meetingFrozen) return (saved ? 'The town kept ' + saved.label + '.' : 'The meeting has ended.') +
      ' You can compare the plans or read the ending again.';
    if (!saved) return 'No plan kept yet. Which would you keep for Willowbank?';
    const kept = 'In the book · ' + saved.label + '. ';
    if (preview !== saved) return kept + 'Keep this plan to change the one in the book.';
    if (!view.canEnd) return kept + 'Offer work from two places before the meeting ends.';
    return kept + 'You can change your mind until the meeting ends.';
  }

  function draw() {
    for (const b of planButtons.children) b.setAttribute('aria-pressed', String(b.id === 'a4-plan-' + preview?.id));
    map.innerHTML = sketch(preview?.id);
    map.setAttribute('aria-label', preview ? 'Sketch of ' + preview.label :
      'Willowbank above an orchard. The brook passes the mill and the dragons’ island on its way to Les Saules.');
    details.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = preview ? 'On the board · ' + preview.label : 'The low fields today';
    details.append(title);
    if (preview) {
      for (const line of [preview.orchard, preview.river, preview.roost]) {
        const p = document.createElement('p');
        p.textContent = line;
        details.append(p);
      }
    } else {
      details.append(document.createTextNode('The apple trees grow where the marsh used to be. The dragons’ island flooded in the storm.'));
    }
    find('#a4-plan-status').textContent = status();
    commit.disabled = !preview || preview === saved || !view.started || !view.canKeepPlan || protectedPlan || view.meetingFrozen;
    ending.textContent = view.meetingFrozen ? 'Read the ending again' : 'Hear what the meeting decided';
    ending.disabled = !view.meetingFrozen && (!view.canEnd || !saved || preview !== saved || protectedPlan);
  }
  for (const plan of plans) {
    choice(planButtons, 'a4-plan-' + plan.id, plan.label, () => {
      preview = plan;
      draw();
    });
  }
  commit.onclick = () => {
    if (root.contains(board) && !commit.disabled) keep(preview.id);
  };
  ending.onclick = () => {
    if (root.contains(board) && !ending.disabled) end();
  };
  draw();
}
