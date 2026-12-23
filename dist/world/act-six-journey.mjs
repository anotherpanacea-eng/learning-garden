export function mountJourney(root, plan) {
  root.innerHTML = `
    <h2>The first parcel</h2><p id="a6-agreement"></p>
    <details class="a6-paper" id="a6-pack">
      <summary>Try packing Dot’s box</summary>
      <p>Put the apples on the bottom and the drawings on top. Where does the recipe go?</p>
      <div class="a6-actions">
        <button data-pack="drawings">Pip’s drawings</button>
        <button data-pack="apples">Apples</button>
        <button data-pack="recipe">Honey cake recipe</button>
        <button id="a6-unpack">Unpack</button>
      </div>
      <p id="a6-box" role="status">The box is empty.</p>
    </details>
    <details class="a6-paper" id="a6-trace">
      <summary>Trace a Way on the map</summary>
      <p>Imagine the river path is still wet and the ford is shut. Which Way could Dot take?</p>
      <div class="a6-actions">
        <button data-trace="river">River path</button>
        <button data-trace="ford">High ford</button>
        <button data-trace="bridge">Bridge road</button>
      </div>
      <p id="a6-trace-note" role="status"></p>
    </details>
    <p>Dot has a parcel ready. Send it whenever you like.</p>`;
  root.querySelector('#a6-agreement').textContent = plan === 'small'
    ? 'One Way each week. Apples go up to Vadoalto today, reeds come back down.'
    : 'The weekly exchange begins. Up go the apples and drawings. Down come the reeds and honey.';
  const box = [];
  const note = root.querySelector('#a6-box');
  const goods = root.querySelectorAll('[data-pack]');
  for (const item of goods) item.onclick = () => {
    if (box.includes(item)) return;
    box.push(item);
    note.textContent = 'Bottom first · ' + box.map(b => b.textContent).join(' → ');
    if (box.length === goods.length) {
      note.textContent += box[0].dataset.pack === 'apples' && box[2].dataset.pack === 'drawings' ?
        '. Everything fits. The paper lies flat on top.' : '. Can the paper lie flat? Unpack and try again.';
    }
  };
  root.querySelector('#a6-unpack').onclick = () => {
    box.length = 0;
    note.textContent = 'The box is empty.';
  };
  for (const b of root.querySelectorAll('[data-trace]')) b.onclick = () => {
    root.querySelector('#a6-trace-note').textContent = {
      river: 'There’s mud up to Dot’s knees on the river path. Try the higher road.',
      ford: 'The ford is shut in this puzzle. Which crossing goes over the water?',
      bridge: 'Willowbank → bridge road → Vadoalto. The long way gets the letters there dry.',
    }[b.dataset.trace];
  };
}

export function mountHomecoming(root) {
  root.innerHTML = `
    <h2>A letter from Léon</h2>
    <blockquote>A tall gray heron came off the coast boat today. They asked about the brook, then walked up the river path. I think they’re coming to you!<br>Léon</blockquote>
    <p>On the way back from the landing you see the heron. Every few steps they stop to look at the brook.</p>
    <p>“Hollis!” calls Nuria.</p>
    <p>Hollis reads the old marks on the post, the storm mark and the newest one. <em>Warned in time.</em></p>
    <p>“I hear my parcel got a bit wet,” they say.</p>
    <p>After supper Hollis takes a folded letter from their coat. “The last page,” they say. “I kept it back so I could bring it myself.” They hand it to you.</p>`;
}
