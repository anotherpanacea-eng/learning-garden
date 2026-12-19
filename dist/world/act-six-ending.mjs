// Hollis gives the player a single letter, in their own words at every reading length.
export function mountEnding(root, content, view, hear) {
  root.innerHTML = `
    <article class="a6-paper" id="a6-page6">
      <h2>Page 6 · Hollis’s letter</h2>
      <button type="button" id="a6-hear-letter">Hear Hollis’s letter</button>
    </article>
    <section id="a6-bridge">
      ${willowBridge(view.seasonCode)}
      <p>Bramble ties a ribbon on each Way. Blue for the river path, gold for the bridge road, red for the high ford.</p>
      <p>“Your grandmother’s knot,” says Hollis. Bramble goes pink and ties the next one faster.</p>
      <p id="a6-season"></p>
      <p>At Willow Bridge someone new is holding a parcel. They turn the label over and back again.</p>
      <p>“I was new once,” Dot tells them. “Come and see the flood post. The Keeper will show you.”</p>
      <p>She looks at you.</p>
      <h2 id="a6-village"></h2>
      <p>Stay and play, visit the island, or sleep and come back tomorrow.</p>
    </section>`;
  const letter = root.querySelector('#a6-page6');
  for (const line of content.letter6) {
    const p = document.createElement('p');
    p.textContent = line;
    letter.append(p);
  }
  root.querySelector('#a6-hear-letter').onclick = () => hear(content.letter6.join(' '));
  root.querySelector('#a6-season').textContent = content.seasons[view.seasonCode];
  root.querySelector('#a6-village').textContent = content.village;
}

// The bridge celebrates all three Ways. It doesn't show the route from a
// practice run, or promise that a ford is safe to cross in another season.
function willowBridge(season) {
  const winter = season === 'winter';
  const autumn = season === 'autumn';
  const green = autumn ? '#da9051' : winter ? '#82a9ae' : '#7da959';
  const bank = winter ? '#ecf5f1' : autumn ? '#e7b663' : '#c2ce78';
  const arch = 'M46 158Q244 67 434 158';
  function post(x, y, ribbon) {
    return `<g transform="translate(${x} ${y})">
      <rect x="-9" y="-24" width="18" height="83" rx="4" fill="#ad6a3e"/>
      <path d="M-4 54V-17" stroke="#f9ca7e" stroke-width="4"/>
      <path d="M-13-20L0-33L13-20L11-15H-11Z" fill="#ffda89"/>
      ${winter ? '<path fill="#fffcf2" d="M-15-19Q-9-35 0-34Q8-34 15-20Q12-17 7-19Q4-15-3-19Q-10-16-15-19Z"/>' : ''}
      <g fill="${ribbon}">
        <path d="M0 0Q-10 18-33 27L-19 30L-20 41Q0 28 3 0Z"/>
        <path d="M2 2Q27 24 57 15L51 26L59 34Q20 38 2 2Z"/>
        <path d="M0 1C-55-48-53 26 0 4C51 28 58-46 0 1Z"/>
        <path stroke-width="2" fill="none" d="M-29-3Q-24-6-9 1M27-3Q26-6 9 1"/>
        <path fill="none" stroke="#fff6c2" stroke-width="3" d="M-33-7Q-31-16-15-8M14-8Q27-16 32-10M22 20Q35 24 45 22"/>
        <rect x="-7" y="-5" width="15" height="15" rx="5"/>
      </g>
      ${season === 'spring' ? '<path d="M-9-12Q-33-18-35-28Q-20-32-9-12Z" fill="#78984c"/><path fill="#ffb8b2" d="M-18-22Q-27-32-14-32Q-8-44-3-32Q10-32 1-22Q3-13-10-18Q-20-11-18-22Z"/><circle cx="-10" cy="-26" r="4" fill="#ffd663"/>' : ''}
    </g>`;
  }
  return `<svg viewBox="0 0 480 214" role="img" aria-label="Blue, gold and red ribbons tied to three posts on Willow Bridge."
      stroke="#593526" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <linearGradient id="a6-dawn" x2="0" y2="1">
        <stop stop-color="${winter ? '#718ab0' : '#92cdd3'}"/><stop offset=".55" stop-color="#ffe3aa"/>
      </linearGradient>
      <linearGradient id="a6-brook" x2="0" y2="1">
        <stop stop-color="#23586b"/><stop offset="1" stop-color="#72bdc0"/>
      </linearGradient>
    </defs>
    <g stroke="none">
      <rect width="480" height="214" fill="url(#a6-dawn)"/>
      <circle fill="#ffedb8" cx="71" cy="47" r="29"/>
      <path fill="#fff4d9" d="M-10 42Q17 26 32 34Q60 36 87 41ZM299 24Q337 13 349 22Q380 5 409 22Q432 19 449 24Z"/>
      <path fill="#8db7ae" d="M0 61Q77 37 158 73T311 64T480 68V165H0Z"/>
      <path fill="${green}" d="M0 87Q60 63 165 93T330 90T480 78V158H0Z"/>
      <path fill="${bank}" d="M0 101Q133 139 254 118T480 104V214H0Z"/>
      <path fill="#efd396" d="M0 129L105 128V151L0 183ZM480 130L375 128V151L480 185Z"/>
      <path fill="url(#a6-brook)" d="M182 108H298L407 214H73Z"/>
    </g>
    <g fill="none" stroke-width="3">
      <path stroke="#fcf6c3" d="M166 181q16 4 36 0m58-5q21 4 33 0M198 198h26m14 0h6m55 4h42m-222-1h32"/>
      <path stroke="#a0e0d9" d="M213 160q21 6 49 0m-39 27h39m-124 3h18m163-2h15"/>
      <path d="${arch}" stroke-width="27"/>
      <path d="${arch}" stroke="#b36c40" stroke-width="21"/>
      <path d="${arch}" stroke="#e89b53" stroke-linecap="butt" stroke-width="21" stroke-dasharray="18 4"/>
      <path d="${arch}" transform="translate(0 -7)" stroke="#ffe3a0" stroke-width="7"/>
      <path d="M65 145V95Q240 30 415 95V145" stroke-width="11"/>
      <path d="M65 145V95Q240 30 415 95V145" stroke="#e69a5d" stroke-width="6"/>
    </g>
    ${post(115,73,'#498ee5')}${post(240,53,'#ffba29')}${post(365,73,'#e65142')}
    ${winter ? [36,64,93,126].map((x,i) => `<g transform="translate(${x} ${136-i*4})">
      <circle r="17" fill="#ffdb72" opacity=".27" stroke="none"/>
      <rect x="-6" y="-9" width="12" height="18" rx="3" fill="#ffe076"/>
      <path d="M-8-9H8M-6 10H6"/>
    </g>`).join('') : ''}
    ${[0,1].map(i => `<g transform="translate(${i ? 480 : 0} 0) scale(${i ? -1 : 1} 1)">
      <path fill="${green}" d="M-5 207Q12 164 40 183Q46 168 63 174Q77 178 72 196Q90 192 100 219H-5Z"/>
      <path fill="none" stroke="#456650" stroke-width="4" d="M21 208L14 152M25 209L34 165M78 211L82 188"/>
      <path fill="none" stroke="#89452b" stroke-width="8" d="M14 152L12 138M34 165L37 153M82 188L84 177"/>
    </g>`).join('')}
    ${autumn ? '<path d="M265 66Q268 45 290 47Q288 63 265 66L258 71" fill="#ffe053"/>' : ''}
  </svg>`;
}
