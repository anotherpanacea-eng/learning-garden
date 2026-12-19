import {details, dispatchDraft, photoDraft} from './headline-core.mjs';

const photo = {
  title: 'Edit Pip’s photo caption',
  short: 'Pick a detail you can see. Change Pip’s words to fit the photo, or ask a question it can’t answer.',
  full: 'Pip thinks the Paris photo proves a whole week of rain. Pick a detail you can point to. Then change the first words and the rest of his caption. Tell readers what you can see, or ask a question the picture leaves open.',
  leads: {show: 'This photo shows…', guess: 'It might…', ask: 'Ask a question'},
  claims: {detail: 'My detail', rain: 'A week of rain'},
  example: 'In another sketch, a hat floats on the brook. “The wind blew it off” tells us more than he drew. Try “A hat floats on the brook” or “How did the hat get there?”',
};

const dispatch = {
  title: 'Check the noon edition',
  short: 'The headline and the note disagree. Say who saw what, or ask another witness before printing.',
  full: 'One witness sent a note to the Gazette. The headline tells a different story. Edit it to name the person and report what they saw. Or hold the story and send a question to someone else who was there.',
  leads: {keeper: 'The keeper says…', plain: 'No name', hold: 'Ask a second witness'},
  claims: {none: 'No reeds past the post', past: 'Reeds past the post'},
  example: 'Dot writes, “I saw a boot in the ferry.” Pip prints “A pair of boots!” Cross out “a pair” and name Dot. Now it reads “Dot saw one boot in the ferry.”',
};

export function mountCaption(root, reading) {
  mount(root, reading, photo);
}

export function mountDispatch(root, reading) {
  mount(root, reading, dispatch);
}

function mount(root, reading, copy) {
  const archive = copy === photo;
  const fold = document.createElement('details');
  fold.className = 'headline';
  root.append(fold);
  function add(parent, tag, text = '') {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  add(fold, 'summary', copy.title);
  const editor = add(fold, 'div');
  const picks = archive ? {lead: 'show', claim: 'rain'} : {lead: 'plain', claim: 'none'};
  picks.reading = reading === 'longer' || reading === 'original' ? 'full' : 'short';

  function strips(key, title, choices) {
    const group = add(editor, 'div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    for (const [code, text] of Object.entries(choices)) {
      const b = add(group, 'button', text);
      b.type = 'button';
      b.dataset[key] = code;
      b.setAttribute('aria-pressed', String(picks[key] === code));
      b.onclick = () => {
        if (picks[key] === code) return;
        picks[key] = code;
        for (const option of group.children) option.setAttribute('aria-pressed', String(option === b));
        if (key === 'reading') prompt.textContent = copy[code];
        else draw();
      };
    }
    return group;
  }

  strips('reading', 'Reading for this draft', {short: 'Short', full: 'Full story'});
  const prompt = add(editor, 'p', copy[picks.reading]);
  if (archive) strips('detail', 'What can you see?', details);
  else {
    add(editor, 'blockquote', '“I saw reeds past the post at noon.” — The orchard keeper');
    add(editor, 'p', 'Pip’s headline · No reeds reached past the post at noon.');
  }
  const start = add(editor, 'strong', 'First words');
  const leads = strips('lead', 'First words', copy.leads);
  const end = add(editor, 'strong', 'Rest of the line');
  const claims = strips('claim', 'What happened?', copy.claims);
  const proof = add(editor, 'p');
  proof.className = 'headline-proof';
  proof.setAttribute('aria-live', 'polite');
  const check = add(editor, 'button', 'Check my draft');
  check.type = 'button';
  const reply = add(editor, 'p');
  reply.setAttribute('role', 'status');
  const help = add(editor, 'details');
  add(help, 'summary', 'Show me another draft');
  add(help, 'p', copy.example);

  function draw() {
    const {lead, claim, detail} = picks;
    const ready = !archive || Boolean(detail);
    // A request for evidence must not smuggle either answer into the question.
    start.hidden = leads.hidden = check.hidden = !ready;
    end.hidden = claims.hidden = !ready || lead === 'hold';
    if (archive && detail) {
      claims.querySelector('[data-claim=detail]').textContent = detail === 'boats' ? 'The boats' : 'The railing';
      leads.querySelector('[data-lead=guess]').textContent = claim === 'rain' ? 'It might…' : 'There might…';
      leads.querySelector('[data-lead=show]').textContent = claim === 'rain' ? 'This photo proves…' : 'This photo shows…';
    }
    const draft = archive ? photoDraft(lead, claim, detail) : dispatchDraft(lead, claim);
    proof.textContent = (lead === 'hold' ? 'Question · ' : 'Draft · ') + draft.line;
    reply.textContent = '';
    check.onclick = () => {
      reply.textContent = draft.reply;
      reply.scrollIntoView({block: 'nearest'});
    };
  }
  draw();
}
