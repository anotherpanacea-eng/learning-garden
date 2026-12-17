import {liftPlate, tray, total, shift, bake, fillFromTray} from './regroup-core.mjs';

// Keep the oven and the practice example local to this table. The counter
// itself still owns the stage, the tools and the shared pointer handlers.
export function attachRegroup({puff, bell, onePuff, play, leave, replace, ring, text}) {
  const byId = id => document.getElementById(id);
  const offer = document.createElement('button');
  offer.type = 'button';
  offer.id = 'ember-offer';
  offer.textContent = 'Ember needs a plate';
  offer.hidden = true;
  byId('counter-next').after(offer);
  offer.onclick = play;

  const bar = document.createElement('div');
  bar.id = 'ember-bar';
  bar.hidden = true;
  bar.innerHTML = `
    <button id="ember-tray" type="button"></button>
    <span id="ember-total"></span>
    <button id="ember-fill" type="button">Fill plates</button>`;
  byId('counter-tools').after(bar);
  const dish = byId('ember-tray');
  const question = document.createElement('div');
  question.id = 'ember-oven';
  question.hidden = true;
  question.innerHTML = `<strong>Does the oven need lighting?</strong>
    <button type="button" id="ember-enough">We have enough</button>
    <button type="button" id="ember-bake">Light the oven</button>`;
  byId('counter-reply').before(question);
  const enough = byId('ember-enough'), light = byId('ember-bake');
  const back = document.createElement('button'), check = document.createElement('button');
  back.type = check.type = 'button';
  back.id = 'ember-leave';
  back.textContent = 'Leave it';
  back.onclick = leave;
  check.id = 'ember-ring';
  check.innerHTML = bell + 'Ring';
  check.onclick = ring;
  back.hidden = check.hidden = true;
  byId('counter-go').after(back, check);

  // A second dialog leaves the live tools, selection and last bell intact.
  const lesson = document.createElement('dialog');
  lesson.id = 'ember-practice';
  lesson.setAttribute('aria-labelledby', 'ember-lesson');
  const pair = liftPlate([1, 1]);
  const together = shift(pair, 1, 0);
  lesson.innerHTML = `
    <h2 id="ember-lesson">Practice</h2>
    <p>Two plates with one puff each.</p>
    <div><span>${puff}</span><span>${puff}</span></div>
    <p>Ember lifts a plate. Its puff goes on her tray.</p>
    <div><span>${puff}</span><span class="little-tray">Tray ${puff.repeat(tray(pair))}</span></div>
    <p>Move the puff across. Still two in all!</p>
    <div><span>${puff.repeat(together.dishes[0])}</span><span class="little-tray">Tray · 0</span></div>
    <button type="button">Back</button>`;
  document.body.append(lesson);
  lesson.querySelector('button').onclick = () => lesson.close();
  lesson.onclose = () => {
    if (state && byId('counter').open) byId('counter-help').focus();
  };

  let state, bites;
  function update(batch) {
    state = batch;
    const n = tray(state);
    dish.dataset.index = state.guests;
    dish.setAttribute('aria-label', 'Ember’s tray, ' + onePuff(n));
    dish.innerHTML = 'Tray · ' + n + '<span>' + puff.repeat(n) + '</span>';
    byId('ember-total').textContent = total(state) + ' in all';
  }
  function decide(e) {
    if (!state || question.hidden) return;
    question.hidden = true;
    if (e.currentTarget === light) {
      const after = bake(state);
      const message = after === state ? 'My tray is full already.' : 'One more, just in case.';
      replace(after, message);
    } else text('Let’s see!');
    dish.focus();
  }
  light.onclick = enough.onclick = decide;
  byId('ember-fill').onclick = () => {
    if (!state) return;
    question.hidden = true;
    const after = fillFromTray(state, bites);
    const short = after.dishes.slice(0, after.guests).some(n => n < bites);
    replace(after, short ? 'The tray is empty. Can one guest share?' : 'Ready to ring?');
  };

  return {
    offer, dish, update,
    get state() { return state; },
    start(plates, goal) {
      bites = goal;
      update(liftPlate(plates));
      question.append(...(state.guests === 2 ? [enough, light] : [light, enough]));
      question.hidden = bar.hidden = back.hidden = check.hidden = false;
      question.querySelector('button').focus();
    },
    dismiss() { question.hidden = true; },
    hear() {
      return [dish.getAttribute('aria-label'), byId('ember-total').textContent,
        question.hidden ? '' : 'Does the oven need lighting?'].join('. ');
    },
    practice() { lesson.showModal(); },
    stop() {
      state = null;
      if (lesson.open) lesson.close();
      offer.hidden = question.hidden = bar.hidden = back.hidden = check.hidden = true;
    }
  };
}
