// Original SVG illustrations for the fictional bookstall, separate from its sources.
const NS = 'http://www.w3.org/2000/svg';
const ink = '#283f3a';
function drawing(viewBox, body) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.cssText = 'display:block;width:100%;height:auto;overflow:visible';
  svg.innerHTML = body;
  return svg;
}
const envelope = `<path d="M-24-14h48v31h-48z" fill="#fff5d9" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="m-24-14 24 18 24-18M-24 17l17-15m31 15L7 2" fill="none" stroke="#b6ac8c" stroke-width="1.5"/><circle cy="4" r="7" fill="#38836d" stroke="${ink}" stroke-width="1.5"/><path d="m-3 4 2 2 4-5" fill="none" stroke="#fff5d9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

// A small portrait for the desk. The sealed letter slides under the paw.
export function catArt() {
  return drawing('0 0 56 48', `
  <g stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <path fill="#e99843" d="M7 22 6 4q1-3 4-1l12 8q6-2 12 0l12-8q3-2 4 1l-1 18c10 23-50 23-42 0Z"/>
    <path fill="#ffb3a1" stroke="none" d="m10 8 8 6-7 5Zm36 0-8 6 7 5Z"/>
    <path d="m22 12 2 5m4-6v6m6-5-2 5M8 24l5 1m35-1-5 1" stroke="#a75024" fill="none"/>
    <path fill="#fff0cb" stroke="none" d="M15 29q3-8 13-3 10-5 13 3-1 9-13 9t-13-9"/>
    <ellipse cx="19" cy="23" rx="2" ry="3"/><ellipse cx="37" cy="23" rx="2" ry="3"/>
    <path d="M25 26h6l-3 3Z" fill="#9f4d3a" stroke-width="1"/>
    <path d="M28 29q-2 4-5 2m5-2q2 4 5 2M3 29l11 1M6 35l8-2m39-4-11 1m8 5-8-2" fill="none" stroke-width="1.6"/>
    <g data-letter transform="translate(28 37) scale(.56)">${envelope}</g>
    <path fill="#ffebc6" d="M5 39c0-9 13-10 13 0q-7 6-13 0Zm33 0c0-9 13-10 13 0q-7 6-13 0Z"/>
  </g>`);
}

export function mountStall(element, portrait = false) {
  const svg = drawing(portrait ? '242 62 164 122' : '0 0 420 190', `
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 163c78-9 244-10 384 2" fill="none" stroke="#dad6bf" stroke-width="9"/>
    <g fill="#e9e5d3" stroke="#c3c5b2" stroke-width="1.5">
      <path d="M258 57V35h15V23h7v12h17v22m5 0V28h19V17h4v11h19v29m4 0V38h18V27h9v11h18v19"/>
      <path d="M249 58h153M276 42v5m9-5v5m26-9v7m15-7v7m31 0v6m13-6v6" fill="none"/>
    </g>
    <path d="M287 66c18 7 39-7 57 0s37-6 56 0m-80 7c18 6 43-6 61 0" fill="none" stroke="#98bfb5" stroke-width="2"/>
    <path d="M30 72 43 27l277 5 27 43" fill="#356f5b" stroke="${ink}" stroke-width="3"/>
    <path d="m44 32 269 5 20 30-299-1Z" fill="#e8d6a7" stroke="#52725b" stroke-width="2"/>
    <path d="m54 40 8 22m34-21 4 21m37-20 1 20m35-19-2 20m38-19-3 19m40-19-6 19m38-18-6 19" stroke="#c2ac7c" stroke-width="1.2"/>
    <path d="M32 67 345 69l20 22-319-1Z" fill="#4d8c70" stroke="${ink}" stroke-width="3"/>
    <g stroke="${ink}" stroke-width="1.5">
      <path d="m56 82-3-30 15-1 4 31Z" fill="#e8ac68"/><path d="m74 82-1-35h14l2 35Z" fill="#bb685b"/><path d="m91 82 2-31 16 1-2 30Z" fill="#eee6bd"/><path d="m111 82 4-37 13 2-3 35Z" fill="#648f91"/><path d="m130 82 3-31 15 2-3 29Z" fill="#c5b574"/>
      <path d="m153 83-2-27 19-1 2 28Z" fill="#db926b"/><path d="m174 83 3-36 15 1-3 35Z" fill="#668474"/><path d="m194 84 6-29 15 3-5 27Z" fill="#e6c887"/><path d="m214 84 8-33 17 4-8 30Z" fill="#8b7892"/>
      <path d="m239 85 10-28 13 5-9 24Z" fill="#e7bda0"/>
      <path d="m58 58 9-1m10-3h7m12 4h10m12-5 7 1m11 6 9 1m11 4 11-1m13-8 9 1m14 8 8 2m17-7 9 2" fill="none" stroke="#fff4d6"/>
    </g>
    <path d="M38 85h315v69c-80 13-225 12-306-1Z" fill="#38735b" stroke="${ink}" stroke-width="3"/>
    <path d="M48 96h294v45c-75 12-219 12-288 1Z" fill="#2b5c49" stroke="#619178" stroke-width="1.8"/>
    <path d="m47 153 1 13 13-2 2-9m268-1 3 12h12l-1-14" fill="#283f3a"/>
    <path d="M35 84c104 7 221 8 320 0l8 13c-103 10-232 11-326-1Z" fill="#69a082" stroke="${ink}" stroke-width="2.5"/>
    <path d="M57 109h44v21H57z" fill="#eeddb2" stroke="#bba573" stroke-width="1.5" transform="rotate(-4 79 119)"/>
    <path d="M66 117h26m-24 6h19" stroke="#907e55" stroke-width="2"/>
    <path d="M285 113h19v8h-19z" fill="#c59b48" stroke="${ink}" stroke-width="2"/>
    <path d="m286 113 3-5h11l3 5" fill="none" stroke="#c59b48" stroke-width="3"/>
    <g transform="${portrait ? 'translate(314 164) scale(1.28)' : 'translate(137 153)'}">
      <g data-part="closed" transform="rotate(-6)">
        <path d="m-45-14 94-4 4 22-94 4Z" fill="#306b87" stroke="${ink}" stroke-width="2.5"/>
        <path d="m-38-9 79-3 2 11-79 4Z" fill="#f8e9c6" stroke="#b5ab8c" stroke-width="1.2"/>
        <path d="m-38-3 77-3m-75 7 76-3" fill="none" stroke="#ccbea1"/>
        <path d="m-45-14 5 22" fill="none" stroke="#80a9b5" stroke-width="2"/>
      </g>
      <g data-part="book" opacity="0">
        <path d="M0-21c-21-14-44-17-66-11l5 39C-36 0-17 6 0 14 18 5 40 1 67 6l6-39C45-40 22-33 0-21Z" fill="#38768e" stroke="${ink}" stroke-width="2.5"/>
        <path d="M0-24c-23-12-43-13-62-9l5 34C-34-3-16 2 0 10 18 1 39-3 63 1l6-34C43-37 22-34 0-24Z" fill="#fff1cf" stroke="#c9bc99" stroke-width="1.5"/>
        <path d="M0-24v34m-52-32c14-1 28 2 41 7m-39 1c14-1 26 2 39 7m25-8c12-5 26-7 41-6m-41 13c12-5 25-7 40-6" fill="none" stroke="#cfbd93" stroke-width="1.5"/>
        <path d="M6-24 9 9l7-6 7 4-6-34" fill="#b75e53" stroke="#914e45" stroke-width="1"/>
      </g>
    </g>
    <g transform="translate(245 141) rotate(24)" opacity="${portrait ? 0 : 1}">
      <path d="M0 7v29" stroke="${ink}" stroke-width="11"/>
      <path d="M0 7v27" stroke="#b68a39" stroke-width="7"/>
      <circle cy="-9" r="20" fill="#c8e6dc" fill-opacity=".72" stroke="${ink}" stroke-width="3"/>
      <circle cy="-9" r="16.5" fill="none" stroke="#c79b49" stroke-width="4"/>
      <path d="M-11-14q2-7 8-7" fill="none" stroke="#fff9df" stroke-width="3"/>
    </g>
    <g transform="translate(328 134) scale(1.24)">
      <g data-part="tail"><path d="M10 12c45 14 43-28 25-26-12 1-5 15 1 9" fill="none" stroke="${ink}" stroke-width="15"/><path d="M10 12c45 14 43-28 25-26-12 1-5 15 1 9" fill="none" stroke="#d98545" stroke-width="10"/></g>
      <path d="M-39 6c-3-27 11-41 33-38 20 2 37 20 31 39-7 19-51 21-64-1Z" fill="#e7a252" stroke="${ink}" stroke-width="2.5"/>
      <path d="M-26 2c8-12 23-16 36-9 11 5 8 15-3 19" fill="none" stroke="#c47538" stroke-width="5"/>
      <path d="m-12-29 2 9m10-8 1 8m10-2-3 7" stroke="#ad612f" stroke-width="3.5"/>
      <g data-part="head">
        <path d="M-38-14-42-39l17 10c8-3 16-2 22 2l17-8-5 25C6 5-32 8-38-14Z" fill="#eaa759" stroke="${ink}" stroke-width="2.5"/>
        <path d="m-37-32 2 10 7-4m32-2 6 8 2-10" fill="#d27755" stroke="none"/>
        <path d="M-29-4c4-9 12-10 15-4 5-6 13-3 13 4-6 10-24 10-28 0Z" fill="#fff0cc" stroke="none"/>
        <path d="m-17-11 5 1-3 4Z" fill="#945446" stroke="${ink}" stroke-width="1"/>
        <path d="m-15-6-1 4m0 0-4 1m4-1 4 2" fill="none" stroke="${ink}" stroke-width="1.3"/>
        <g data-part="sleep"><path d="m-31-14 4 3 5-3m18 1 4 3 5-3" fill="none" stroke="${ink}" stroke-width="2"/></g>
        <g data-part="eyes" opacity="0"><ellipse cx="-26" cy="-14" rx="3" ry="4" fill="${ink}"/><ellipse cx="1" cy="-13" rx="3" ry="4" fill="${ink}"/><circle cx="-25" cy="-15" r=".9" fill="#fff"/><circle cx="2" cy="-14" r=".9" fill="#fff"/></g>
        <path d="m-36-7-13-3m14 8-12 2m42-5 14-3M6-1l13 3m-35-24 1 5m7-5-2 5" stroke="${ink}" stroke-width="1.3" fill="none"/>
      </g>
      <g data-part="paw"><path d="M-24 11c-4-9 1-16 8-14 6 1 7 9 4 14Z" fill="#f1bc78" stroke="${ink}" stroke-width="2"/><path d="M-21 7v4m5-4v4" stroke="#ad612f" stroke-width="1.2"/></g>
    </g>
    <g transform="translate(211 119)"><g data-part="mail" opacity="0">${envelope}</g></g>
    <g transform="translate(180 102)"><g data-part="bookmark" opacity="0"><path d="M-7-23H7v34l-7-5-7 5Z" fill="#b75e53" stroke="${ink}" stroke-width="2"/><path d="m-3-12 3 3 4-6" fill="none" stroke="#fff1cf" stroke-width="2"/></g></g>
    <g transform="translate(217 148)"><g data-part="stamp" opacity="0"><circle r="14" fill="#fff1cf" stroke="#467763" stroke-width="2"/><path data-part="stampMark" d="m-7 0 5 5 10-11" fill="none" stroke="#467763" stroke-width="3"/></g></g>
    <path d="M28 173c6 2 16 2 22 0m303 2c10 2 24 2 31-1" stroke="#98b3a0" stroke-width="2" fill="none"/>
  </g>`);
  element.replaceChildren(svg);
  const part = name => svg.querySelector(`[data-part="${name}"]`);
  const animations = new Set();
  function play(name, frames, duration, options = {}) {
    const target = part(name);
    if (typeof target.animate !== 'function') return;
    target.style.transformBox = 'fill-box';
    target.style.transformOrigin = 'center';
    const animation = target.animate(frames, { duration, easing: 'cubic-bezier(.22,.7,.3,1)', ...options });
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
  }
  function react(kind) {
    for (const animation of animations) animation.cancel();
    animations.clear();
    const awake = kind !== 'rest';
    for (const [name, visible] of [['closed', !awake], ['book', awake], ['sleep', !awake], ['eyes', awake], ['mail', false], ['bookmark', false], ['stamp', false]]) {
      part(name).setAttribute('opacity', visible ? '1' : '0');
    }
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (kind === 'keep') part('bookmark').setAttribute('opacity', '1');
    if (kind === 'fit' || kind === 'try') {
      part('stamp').setAttribute('opacity', '1');
      part('stampMark').setAttribute('d', kind === 'fit' ? 'm-7 0 5 5 10-11' : 'M-6 3a7 7 0 1 1 12-5M6-8v6H0');
      part('mail').setAttribute('opacity', reduced ? '1' : '0');
    }
    if (reduced || kind === 'rest') return;
    if (kind === 'wake') {
      play('book', [{ transform: 'scaleX(.06)' }, { transform: 'scaleX(1.04)', offset: .75 }, { transform: 'scaleX(1)' }], 650);
      play('head', [{ transform: 'translateY(0)' }, { transform: 'translateY(-7px) rotate(-5deg)' }, { transform: 'translateY(0)' }], 750);
      play('tail', [{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(0)' }], 800);
    } else if (kind === 'fit' || kind === 'try') {
      play('mail', [{ opacity: 0, transform: 'translate(-80px,-30px) rotate(-20deg)' }, { opacity: 1, transform: 'translate(0,-45px) rotate(10deg)', offset: .4 }, { opacity: 1, transform: 'translate(68px,10px) rotate(-8deg)', offset: .8 }, { opacity: 0, transform: 'translate(75px,15px) rotate(-8deg)' }], 1100);
      play('paw', [{ transform: 'translate(0,0)' }, { transform: 'translate(-17px,-21px) rotate(-20deg)', offset: .5 }, { transform: 'translate(0,0)' }], 900);
      play('stamp', [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'scale(.9)', offset: .3 }, { opacity: 1, transform: 'scale(1)' }], 500);
    } else if (kind === 'keep') {
      play('bookmark', [{ opacity: 0, transform: 'translateY(24px) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(-4px) rotate(4deg)', offset: .7 }, { opacity: 1, transform: 'translateY(0) rotate(0)' }], 650);
      play('head', [{ transform: 'rotate(0)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(0)' }], 650);
    }
  }
  react('rest');
  return react;
}

export function envelopeArt() {
  return drawing('0 0 180 120', `<g stroke-linejoin="round" stroke-linecap="round"><path d="M22 103c35 5 94 5 131-1" stroke="#e0d9bd" stroke-width="7" fill="none"/><g transform="translate(87 57) rotate(-6) scale(2.5)">${envelope}</g><path d="m151 22 5-7m-1 18 10-2M24 28l-7-4" stroke="#b99b57" stroke-width="2.5"/></g>`);
}

const marks = {
  boat: `<path d="M10 34h44L44 45H22Z" fill="#5b8c86"/><path d="M30 13v21m0-19 16 15H30" fill="#f5d68e"/><path d="M7 49q7-5 14 0t14 0 14 0 12 0" fill="none"/>`,
  peak: `<path d="M15 47V16h8v31m-8-24h8m-8 8h8m-8 8h8" fill="#e7bc70"/><path d="m32 40 10-20 13 20Z" fill="#739d95"/><path d="m38 27 4-7 5 8" fill="#fff4d3"/><path d="M8 49h49"/>`,
  feelings: `<path d="M12 18h40v25H35l-8 8v-8H12Z" fill="#f5dfb7"/><path d="M28 26a5 5 0 1 1 7 5l-3 3m0 4v1" fill="none"/>`,
  return: `<path d="M10 33q11-9 22 0t22 0m-44 10q11-9 22 0t22 0" fill="none" stroke="#528e91"/><path d="M49 20H21m6-8-8 8 8 8" fill="none"/>`,
  windows: `<path d="M14 11h36v43H14Z" fill="#edce94"/><path d="M22 19h20v23H22Z" fill="#7fa8ac"/><path d="M32 19v23m-10-12h20M10 54h44" fill="none"/>`,
  depth: `<path d="M10 27q11-8 22 0t22 0m-44 9q11-8 22 0t22 0" fill="none" stroke="#528e91"/><path d="M43 15v38m-5-34 5-5 5 5m-10 30 5 5 5-5" fill="none"/><path d="M16 13a6 6 0 1 1 8 6l-3 4m0 20v1" fill="none"/>`,
  photo: `<path d="M9 15h46v35H9Z" fill="#f8e7be"/><path d="M14 21h36v23H14Z" fill="#a9c2b0"/><circle cx="41" cy="27" r="4" fill="#f9dea1" stroke="none"/><path d="m15 44 12-15 9 11 6-6 8 10" fill="#628678"/>`,
  dates: `<path d="M13 15h38v37H13Z" fill="#f8e7be"/><path d="M13 15h38v11H13Z" fill="#b96c5c"/><path d="M23 10v10m18-10v10m-19 14h4m10 0h4m-18 9h4m10 0h4" fill="none"/>`,
  neither: `<path d="M11 18h18v29H11Zm24 0h18v29H35Z" fill="#e6d7b5"/><path d="m20 25 24 20m0-20L20 45" fill="none" stroke="#79677f" stroke-width="4"/>`,
};
export function markArt(id) {
  return drawing('0 0 64 64', `<g stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${marks[id] || marks.neither}</g>`);
}
