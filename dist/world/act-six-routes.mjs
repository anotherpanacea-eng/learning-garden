import {WAYS, checkCourierRoundTrip, recommendDryWay} from './act-six-core.mjs';

const routes = {
  'river-path': {
    name: 'River path', note: 'Fastest, but it floods.', ink: '#1b5f84',
    line: 'M43 163Q89 198 142 161T240 139Q284 150 326 52', pin: [238, 139],
  },
  'bridge-road': {
    name: 'Bridge road', note: 'Slow, always dry.', ink: '#9e5418',
    line: 'M43 163C-15 49 84 12 132 36S253 95 326 52', pin: [82, 30],
  },
  'high-ford': {
    name: 'High ford', note: 'Short. Summer only.', ink: '#923d48',
    line: 'M43 163L326 52', pin: [161, 117],
  },
};

// Number the paths as well as colouring them. The parcel follows the
// player's rehearsal, never a saved route.
function map(offered) {
  return `<svg viewBox="0 0 370 210" width="100%" role="img"
    aria-label="Three Ways from Willowbank to Vadoalto. The first follows the brook, the second loops over a bridge, the third cuts straight across a ford."
    stroke="#654026" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <rect width="370" height="210" rx="16" fill="#f9e4af" stroke="none"/>
    <path fill="#bdca83" stroke="none" d="M0 19Q73 72 121 10L234 0Q187 50 272 68T370 33V171Q291 135 252 194Q196 208 157 199Q101 159 0 200Z"/>
    <path d="M-8 98Q62 153 126 104Q163 66 199 112T300 89Q331 41 380 59" fill="none" stroke="#5a9ba2" stroke-width="23"/>
    <path d="M-8 98Q62 153 126 104Q163 66 199 112T300 89Q331 41 380 59" fill="none" stroke="#95d9da" stroke-width="17"/>
    <path d="M81 122l9 -2m33 -12l7 -6m95 19l11 3m38 -7l9 -6" stroke="#fffbed" stroke-width="3"/>
    <g transform="translate(23 117) rotate(-10)">
      <rect x="-11" y="-19" width="22" height="38" fill="#b76a34"/>
      <path d="M-11 -12h22m-22 8h22m-22 8h22m-22 8h22" stroke="#f5c879" stroke-width="4"/>
    </g>
    <g fill="#fae6bf"><ellipse cx="181" cy="108" rx="8" ry="6"/><ellipse cx="198" cy="101" rx="8" ry="5"/><ellipse cx="215" cy="95" rx="7" ry="5"/></g>
    ${[[62,81], [87,88], [307,167], [333,151]].map(([x,y]) => `<g transform="translate(${x} ${y})">
      <path d="M0 -19L-12 4Q0 8 12 4Z" fill="#478065"/>
      <path d="M0 0V11" stroke-width="4"/>
    </g>`).join('')}
    ${WAYS.map(({id}) => `<path d="${routes[id].line}" fill="none" stroke="${routes[id].ink}" stroke-dasharray="6 6" stroke-width="4"/>`).join('')}
    ${[[43,163], [326,52]].map(([x,y]) => `<g transform="translate(${x} ${y})">
      <rect x="-17" y="-13" width="34" height="26" rx="3" fill="#fff5d6"/>
      <path d="M-22 -10L0 -30L22 -10Z" fill="#c6683b"/>
      <path d="M-6 13V3A6 6 0 0 1 6 3V13Z" fill="#397969"/>
    </g>`).join('')}
    ${WAYS.map(({id}, i) => {
      const [x,y] = routes[id].pin;
      return `<g transform="translate(${x} ${y})">
        <circle r="16" fill="${routes[id].ink}" stroke="#fff8df" stroke-width="3"/>
        <text y="8" text-anchor="middle" font-size="24" font-weight="bold" fill="#fff" stroke="none">${i+1}</text>
      </g>`;
    }).join('')}
    ${offered ? `<g transform="translate(263 78)">
      <path d="M0 6V-32" stroke-width="5"/>
      <path d="M0 -29Q18 -36 32 -29L21 -23L29 -16Q15 -21 0 -14Z" fill="#cd5243"/>
    </g>` : ''}
    <g data-parcel transform="translate(72 171)">
      <rect x="-13" y="-10" width="26" height="20" rx="3" fill="#f4b661"/>
      <path d="M0 -10V10M-13 -3H13" stroke="#88362f" stroke-width="4"/>
    </g>
  </svg>`;
}

export function mountRoutes({root, view}) {
  root.innerHTML = `
    <article class="a6-paper">
      <h2>Three Ways to Vadoalto</h2>
      ${map(view.routeOffered)}
      ${view.routeOffered ? '<p id="a6-route-ribbon">Bramble finds the fork you marked on the way to the high ford. She ties a fresh ribbon there.</p>' : ''}
      <p>“It’s raining,” says Dot. “Pip packed a parcel of drawings. Which Way will keep them dry?”</p>
      <div class="a6-actions">${WAYS.map(({id}, i) =>
        `<button type="button" id="a6-way-${id}" data-way="${id}" aria-pressed="false">${i+1} · ${routes[id].name}<br>${routes[id].note}</button>`
      ).join('')}</div>
      <p id="a6-way-note" class="a6-note" role="status">Try a Way, or go straight to the plan.</p>
    </article>
    <article class="a6-paper">
      <h2>Try a round trip</h2>
      <p>On a dry day Dot leaves at 9 in the morning. It takes 3 hours each way. She turns right back. When will she get home?</p>
      <div class="a6-actions">${[[12,'Noon'], [15,'3 pm'], [18,'6 pm']].map(([hour, label]) =>
        `<button type="button" id="a6-hour-${hour}" data-hour="${hour}" aria-pressed="false">${label}</button>`
      ).join('')}</div>
      <p id="a6-time-note" class="a6-note" role="status"></p>
    </article>`;

  const ways = root.querySelectorAll('button[data-way]');
  for (const button of ways) {
    button.onclick = () => {
      for (const other of ways) other.setAttribute('aria-pressed', String(other === button));
      const id = button.dataset.way;
      const [x,y] = routes[id].pin;
      root.querySelector('[data-parcel]').setAttribute('transform', `translate(${x+32} ${y})`);
      const result = recommendDryWay(id);
      root.querySelector('#a6-way-note').textContent = result.ok
        ? 'Pip takes the long road over the bridge. Each drawing arrives dry, even the one of the rain.'
        : result.reason;
    };
  }
  const hours = root.querySelectorAll('button[data-hour]');
  for (const button of hours) {
    button.onclick = () => {
      for (const other of hours) other.setAttribute('aria-pressed', String(other === button));
      const guess = Number(button.dataset.hour);
      const {ok, returnHour} = checkCourierRoundTrip(9, 3, guess);
      root.querySelector('#a6-time-note').textContent = ok
        ? 'Three hours out takes Dot to noon. Three hours back brings her home at 3 pm.'
        : guess < returnHour ? 'At noon Dot reaches Vadoalto. How long to get back?'
          : 'Six in the evening is nine hours after she left. Count two trips of three hours.';
    };
  }
}
