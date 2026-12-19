// Sorting is a rehearsal. Nothing on this table changes the farm or the
// exchange agreement, even if a player leaves the last parcel unsorted.
export function mountExchange({root, content}) {
  root.innerHTML = `
    <article class="a6-paper" id="a6-nuria">
      <h2>A letter from Nuria</h2>
    </article>
    <p>Letters travel both ways. The baker needs apples up in Vadoalto. Down here in Willowbank, we need reed for baskets.</p>
    <details id="a6-sort" class="a6-paper">
      <summary>Help Dot sort the parcels</summary>
      <p>Up to Vadoalto or down to Willowbank? You can move a parcel if you change your mind.</p>
      <div id="a6-parcels"></div>
      <p id="a6-goods-note" class="a6-note" role="status"></p>
    </details>`;
  const letter = root.querySelector('#a6-nuria');
  for (const line of content.letter) {
    const p = document.createElement('p');
    p.textContent = line;
    letter.append(p);
  }

  const placed = new Map();
  const note = root.querySelector('#a6-goods-note');
  const parcels = root.querySelector('#a6-parcels');
  for (const item of content.goods) {
    const row = document.createElement('div');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', item.label);
    row.innerHTML = `
      <b></b>
      <div class="a6-actions">
        <button type="button" data-way="up" aria-pressed="false">Up to Vadoalto</button>
        <button type="button" data-way="down" aria-pressed="false">Down to Willowbank</button>
      </div>
      <p class="a6-note" role="status"></p>`;
    row.querySelector('b').textContent = item.label;
    const choices = row.querySelectorAll('button');
    for (const choice of choices) {
      const way = choice.dataset.way;
      choice.id = 'a6-good-' + item.id + '-' + way;
      choice.onclick = () => {
        placed.set(item.id, way);
        for (const other of choices) other.setAttribute('aria-pressed', String(choice === other));
        row.querySelector('p').textContent = (way === item.way ? 'Packed. ' : 'Try the other boat. ') + item.hint;
        note.textContent = content.goods.every(good => placed.get(good.id) === good.way)
          ? 'Pip climbs into the pile for Vadoalto. Dot sticks a label on his nose.' : '';
      };
    }
    parcels.append(row);
  }
}
