import {links} from './lantern-plan-core.mjs';

const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff9e9"/>`;
const cell = '<path d="M-18 -7H18"/><path stroke-width="6" d="M-9 7H9"/>';
function lamp(lit) {
  const rays = lit ? '<circle r="29" fill="#ffe591" stroke="none"/><path d="M0 -29V-18M0 18V29"/><path stroke="#a54c13" d="M-23 0h-5M23 0h5M17 17l6 6M17 -17l6 -6M-17 17l-6 6M-17 -17l-6 -6"/>' : '';
  return `${rays}<circle r="18" fill="${lit ? '#ffca39' : '#fff9e9'}"/><path d="M-13 -13L13 13M-13 13L13 -13"/>`;
}
const lever = closed => `<path d="M0 0L${closed ? '36 0' : '29 -19'}"/>${dot(0, 0)}${dot(36, 0)}`;
function paper(view, description, drawing) {
  return `<svg viewBox="${view}" role="img" aria-label="${description}" fill="none" stroke="#332a35" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
}

export const symbols = [
  ['Lamp', 'A circle with a cross inside', lamp(false)],
  ['Wire', 'A single straight line', '<path d="M-25 0H25"/>'],
  ['Cell', 'Two parallel strokes, one longer', cell],
  ['Switch', 'Two dots with a bar lifted from one', `<g transform="translate(-18 9)">${lever(false)}</g>`],
].map(([name, shape, drawing]) => ({name, picture: paper('-33 -24 66 48', shape, drawing)}));

function labels(top, bottom) {
  return `<g fill="#332a35" stroke="none" font-family="system-ui" font-weight="700" font-size="19" text-anchor="middle">
    <text x="30" y="22">${top[0]}</text><text x="250" y="22">${top[1]}</text>
    <text x="30" y="161">${bottom[0]}</text><text x="250" y="161">${bottom[1]}</text></g>`;
}

export function drawing(mask, closed, lit) {
  const crossing = (mask & 6) === 6;
  const wires = links.filter((_, i) => mask & (1 << i)).join(', ') || 'none';
  const name = `Cell at left, P above N. Switch ${closed ? 'closed' : 'open'} after P. Lamp at right, S above T. Wires: ${wires}.` +
    (crossing ? ' P to T bridges over N to S without joining it.' : '') + (lit ? ' Lamp glowing.' : '');
  // P branches at (90,35), downstream of the switch. The two diagonals
  // intersect at (157.37,75.42). A paper halo separates the bridge from N–S.
  const bridge = '147 69.2Q157 47 168 81.8';
  const pt = crossing ? `M90 35L${bridge}L250 131` : 'M90 35L250 131';
  return paper('0 0 280 168', name, `
    <path d="M30 76V35H54 M30 90V131 M250 35V65 M250 101V131"/>
    <g transform="translate(30 83)">${cell}</g>
    <g transform="translate(250 83)">${lamp(lit)}</g>
    <g stroke="#146860" stroke-width="4">
      ${mask & 1 ? '<path d="M90 35H250"/>' : ''}
      ${mask & 8 ? '<path d="M30 131H250"/>' : ''}
      ${mask & 4 ? '<path d="M30 131L250 35"/>' : ''}
      ${crossing ? `<path d="M${bridge}" stroke="#fff9e9" stroke-width="12"/>` : ''}
      ${mask & 2 ? `<path d="${pt}" stroke="#964127"/>` : ''}
    </g>
    <g transform="translate(54 35)">${lever(closed)}</g>
    ${dot(30, 35)}${dot(30, 131)}${dot(250, 35)}${dot(250, 131)}
    ${labels(['P+', 'S'], ['N−', 'T'])}`);
}

// Reading cards keep the cell at the top. Turning the lamp around swaps
// the left and right contacts on the stranger's card.
export function card(kind, lit = false, mark = '') {
  const stranger = kind === 'stranger', bent = kind === 'bent';
  const [left, right] = stranger ? ['T', 'S'] : ['S', 'T'];
  const end = stranger ? 'at N' : bent ? 'at N after bending around the post' : 'at a dot one mark below N';
  const name = `Cell at top, P on the left and N on the right. The line from P crosses a closed switch and reaches ${left}. Lamp below. The line from ${right} ends ${end}.`;
  const rings = {switch: [30, 83], lamp: [96, 131], return: [250, 52]};
  const ring = mark ? `<ellipse cx="${rings[mark][0]}" cy="${rings[mark][1]}" rx="24" ry="28" stroke="#a22850" stroke-dasharray="6 5"/>` : '';
  return paper('0 0 280 168', name, `
    <path d="M133 35H30V65M30 101V131H122M147 35H250"/>
    <g transform="translate(140 35) rotate(-90)">${cell}</g>
    <g transform="translate(30 65) rotate(90)">${lever(true)}</g>
    <g transform="translate(140 131) rotate(90)">${lamp(lit)}</g>
    ${bent ? '<circle cx="244" cy="82" r="10" fill="#cea574" stroke="#835929"/><path d="M241 83q4 -8 6 0" stroke="#835929" stroke-width="2"/>' : ''}
    <path stroke="#146860" d="M158 131H250${bent ? 'V98H204V66H250V35' : stranger ? 'V35' : 'V69'}"/>
    ${!stranger && !bent ? dot(250, 69) : ''}
    ${dot(30, 35)}${dot(250, 35)}${dot(30, 131)}${dot(250, 131)}
    ${labels(['P+', 'N−'], [left, right])}${ring}`);
}
