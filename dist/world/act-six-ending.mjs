// Hollis gives the player a single letter, in their own words at every reading length.
export function mountEnding(root, content, view, hear) {
  root.innerHTML = `
    <article class="a6-paper" id="a6-page6">
      <h2>Page 6 · Hollis’s letter</h2>
      <button type="button" id="a6-hear-letter">Hear Hollis’s letter</button>
    </article>
    <section id="a6-bridge">
      <svg viewBox="0 0 400 108" role="img" aria-label="Three ribbons at Willow Bridge">
        <rect width="400" height="108" rx="12" fill="#b7e1df"/>
        <path fill="#91b357" d="M0 45Q140 20 400 73V108H0Z"/>
        <path fill="#5096ac" d="M175 50L105 108H300L200 50Z"/>
        <path fill="none" stroke="#834630" stroke-width="17" d="M79 96Q210 12 320 96"/>
        <path fill="none" stroke="#edb576" stroke-width="10" d="M79 92Q210 8 320 92"/>
        <g stroke="#583826" stroke-width="2.6">
        ${['#438dc6', '#ffcd50', '#db5647'].map((fill, i) =>
          `<g transform="translate(${118 + i * 83} ${i === 1 ? 31 : 46})">
            <rect x="-5" y="-19" width="10" height="48" rx="3" fill="#c98744"/>
            <g fill="${fill}"><path d="M0 1Q16 24 38 15L31 24L38 31Q15 31 0 1"/>
            <path d="M0 0Q-32 -24 -26 -3Q-24 11 0 0Q29 -28 24 -2Q23 10 0 0"/>
            <circle r="5"/></g>
          </g>`).join('')}
        </g>
      </svg>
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
