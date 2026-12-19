import {showPicture} from './paint.mjs';
import {paintMarket} from './orchard-scene.mjs';
import {drawDish, coinArt, coinAt} from './orchard-coins.mjs';
import {offer} from './orchard-core.mjs';
import {hasPageOneRead} from './first-page-core.mjs';
import {attachTray} from './tray.mjs';

const el = name => document.getElementById('market-' + name);
const denominations = [1, 5, 10];

function drawCoin(value, canvas = document.createElement('canvas')) {
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  coinArt(c, value);
  return canvas;
}

function reply(stall, coins, {total, difference, result}) {
  const {price, paid} = stall;
  if (result === 'empty') return paid ? 'Put some change in the dish for Pip.' : 'Choose coins for Pip to pay with.';
  const line = paid ? price + '¢ + ' + total + '¢ = ' + (price + total) + '¢.' : 'Pip offers ' + total + '¢ for a ' + price + '¢ spoon.';
  if (difference < 0) return line + ' Still ' + (-difference) + '¢ short. Add a coin.';
  if (difference > 0) return line + ' That’s ' + difference + '¢ too much. Take a coin back.';
  const end = coins.length > 1 && stall.many ? stall.many : stall.trade;
  return line + (paid ? ' ' + total + '¢ back to Pip. ' : ' Paid exactly. ') + end;
}

export function attachMarket(scene, round, farms, refresh, audio) {
  const dialog = document.getElementById('market');
  const canvas = el('scene'), dish = el('dish'), feedback = el('feedback');
  const example = el('example'), tale = el('tale');
  let stalls, stall, coins = [], step = 0, visit = 0, stopScene, stopDish;
  el('sound').append(document.querySelector('#mute-world svg').cloneNode(true));
  // Spec 676: Bramble's curiosity tray, only at her ribbon stall.
  const tray = attachTray(el('tray'), round, refresh, audio);

  function picture(event, duration = 0) {
    stopScene?.();
    const hasPage = hasPageOneRead(round.story);
    const shared = Boolean(round.story?.market);
    const fits = event === 'trade' && feedback.dataset.result === 'exact';
    let description = stall.alt;
    if (event === 'story' && hasPage) description = 'Pip and the keeper look at a folded map with a damp lower corner.';
    if (fits) {
      if (stall.id === 'apples') description = 'Three pennies roll to Pip. An apple core lies at his feet.';
      if (stall.id === 'spoon') description = 'Pip’s four pennies roll towards the spoon seller.';
      if (stall.id === 'ribbon') description = coins.length === 1 ?
        'One nickel and a small green butterfly bow.' : 'Five pennies and a pink five-loop bow.';
    }
    canvas.setAttribute('aria-label', description + (shared ? ' An apple is pinned to the post.' : ''));
    stopScene = showPicture(scene, canvas, paintMarket, {id: stall.id, event, shared, coins, hasPage, fits}, duration);
  }

  function change(values, dropping = false) {
    coins = values;
    stopDish?.();
    stopDish = showPicture(scene, dish, (c, v, t) => drawDish(c, coins, t), {}, dropping ? 280 : 0);
    const list = coins.map(v => v + '¢').join(', ');
    dish.setAttribute('aria-label', list ? 'In the dish, ' + list : 'Empty coin dish');
    el('total').textContent = coins.length + (coins.length === 1 ? ' coin' : ' coins') + ' · ' + offer(stall, coins).total + '¢';
    el('clear').disabled = el('undo').disabled = coins.length === 0;
    for (const value of denominations) el(value).disabled = coins.length === 8;
    picture(!tale.hidden && stall.map && hasPageOneRead(round.story) ? 'story' : 'arrive');
    delete feedback.dataset.result;
    feedback.textContent = coins.length === 8 ? 'The dish is full. Try your coins or take one back.' : '';
  }

  function remove(index) {
    if (index < 0) return;
    change(coins.filter((_, i) => i !== index));
    audio.playSound(480, 290, .11, 'pluck');
  }
  for (const value of denominations) {
    drawCoin(value, el(value).querySelector('canvas'));
    el(value).onclick = () => {
      if (coins.length >= 8) return;
      change([...coins, value], true);
      const note = {1: 660, 5: 880, 10: 990}[value];
      audio.playSound(note, note, .18, 'pluck');
    };
  }
  dish.onclick = e => {
    const rect = dish.getBoundingClientRect();
    remove(coinAt(coins, (e.clientX - rect.left) * 480 / rect.width, (e.clientY - rect.top) * 146 / rect.height));
  };
  el('jump').onclick = () => {
    (el(1).disabled ? el('undo') : el(1)).focus({preventScroll: true});
    el('tag').scrollIntoView({block: 'start'});
    el('coins').scrollIntoView({block: 'nearest'});
  };
  el('undo').onclick = () => remove(coins.length - 1);
  el('clear').onclick = () => change([]);
  el('offer').onclick = () => {
    panels();
    const hand = offer(stall, coins);
    feedback.dataset.result = hand.result;
    feedback.textContent = reply(stall, coins, hand);
    picture(hand.result === 'exact' ? 'trade' : 'arrive', 1550);
    feedback.scrollIntoView({block: 'nearest'});
    if (hand.result === 'exact') audio.playSound(523, 784, .32, 'pluck');
  };

  function panels(active) {
    tale.hidden = active !== tale;
    example.hidden = active !== example;
    el('story').setAttribute('aria-expanded', String(!tale.hidden));
    el('help').setAttribute('aria-expanded', String(!example.hidden));
  }

  // The example has its own coins. It never rearranges a child's proposal.
  function count() {
    const from = stall.paid ? stall.price : 0;
    const to = stall.paid || stall.price;
    const last = step === to - from;
    let line = from ? 'Start at the price, ' + from + '¢. Count up to ' + to + '¢.' : 'Start at zero. Count up to 4¢.';
    if (step) line = from + '¢ + ' + step + '¢ = ' + (from + step) + '¢.';
    if (last) line += ' ' + {
      apples: 'Three pennies go back to Pip.',
      spoon: 'Four pennies pay for the spoon. A nickel would be 5¢, one cent too much.',
      ribbon: 'Five pennies or one nickel. One jump from 5¢ to 10¢.',
    }[stall.id];
    el('count').textContent = line;
    const path = el('steps');
    path.replaceChildren();
    for (let i = 1; i <= step; i++) {
      const tile = document.createElement('span');
      tile.append(drawCoin(1), (from + i) + '¢');
      path.append(tile);
    }
    if (last && stall.id !== 'apples') path.append(stall.paid ? '=' : '<', drawCoin(5));
    el('next').textContent = last ? 'Count again' : 'One more penny';
    if (!example.hidden) example.scrollIntoView({block: 'nearest'});
  }
  el('next').onclick = () => {
    step = (step + 1) % (Math.abs(stall.paid - stall.price) + 1);
    count();
    const note = [392, 440, 494, 523, 587, 659][step];
    audio.playSound(note, note, .18, 'pluck');
  };
  el('help').onclick = () => {
    if (!tale.hidden) picture('arrive');
    panels(example.hidden ? example : null);
    step = 0;
    count();
  };
  el('story').onclick = () => {
    panels(tale.hidden ? tale : null);
    picture(!tale.hidden && stall.map && hasPageOneRead(round.story) ? 'story' : 'arrive', 900);
    if (!tale.hidden) tale.scrollIntoView({block: 'nearest'});
  };

  function town() {
    el('share').hidden = !hasPageOneRead(round.story) || Boolean(round.story?.market);
    el('pin').hidden = !round.story?.market;
    el('town').hidden = el('share').hidden && el('pin').hidden;
  }
  el('share').onclick = () => {
    if (!dialog.open || !hasPageOneRead(round.story) || round.story.market) return;
    round.story = {...round.story, market: true};
    farms.changed();
    refresh();
    town();
    picture(!tale.hidden && stall.map ? 'story' : feedback.dataset.result === 'exact' ? 'trade' : 'arrive');
    audio.playSound(659, 988, .22, 'pluck');
  };

  function choose(item) {
    stall = item;
    panels();
    for (const other of stalls) el(other.id).setAttribute('aria-pressed', String(other === item));
    el('title').textContent = stall.title;
    el('ask').textContent = stall.ask;
    el('price').textContent = 'Price ' + stall.price + '¢';
    el('paid').textContent = stall.paid ? 'Pip paid ' + stall.paid + '¢' : 'Pip has yet to pay';
    el('offer').textContent = stall.paid ? 'Give Pip his change' : 'Pay for the spoon';
    const map = hasPageOneRead(round.story) && stall.map;
    el('story').textContent = map ? 'Show the map' : 'Stay for a story';
    tale.textContent = map ? stall.map + '\n\n' + stall.tale : stall.tale;
    town();
    tray.stall(stall.id);
    change([]);
    picture('arrive', 1700);
  }

  el('take').onclick = () => {
    if (!dialog.open || round.spareVisit !== 'orchard') return;
    round.spareVisit = undefined;
    el('return').hidden = true;
    el('title').focus();
  };

  async function open(e) {
    if (dialog.open) return;
    const turn = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    e.currentTarget.focus({preventScroll: true});
    el('return').hidden = round.spareVisit !== 'orchard';
    el('green').hidden = true;
    el('title').textContent = 'Three red apples';
    el('wait').hidden = false;
    el('wait').textContent = 'Unfolding the awning…';
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!stalls) {
      try {
        const response = await fetch(new URL('./content/orchard.json', import.meta.url));
        if (!response.ok) throw new Error('Missing stalls');
        const data = await response.json();
        if (visit !== turn) return;
        stalls = data;
        for (const item of stalls) el(item.id).onclick = () => { if (item !== stall) choose(item); };
      } catch {
        if (visit === turn) el('wait').textContent = 'The stalls haven’t arrived yet. Try again soon.';
        return;
      }
    }
    choose(stalls[0]);
    el('wait').hidden = true;
    el('green').hidden = false;
    el('title').focus({preventScroll: true});
  }
  function close() {
    if (!dialog.open) return;
    ++visit;
    stopScene?.();
    stopDish?.();
    tray.close();
    coins = [];
    dialog.close();
  }
  el('open').onclick = open;
  el('close').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  return {open, close};
}
