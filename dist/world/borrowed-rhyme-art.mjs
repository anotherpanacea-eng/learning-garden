// Paper cut-outs. Words and beat positions are printed separately.
function cutout(body) {
  return `<svg viewBox="0 0 80 76" aria-hidden="true" fill="none" stroke="#39253a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}

export const foot = cutout(`
  <path d="M41 62Q28 49 16 24L31 30 37 10 47 29 63 18Q59 39 41 62Z" fill="#efbc77" stroke="#88523e" stroke-dasharray="4 5"/>
  <path d="M32 34L39 51 47 34" stroke="#bb7543"/>`);

export const pot = cutout(`
  <path d="M21 41C-3 27 4 60 24 58M51 50Q62 49 64 29H77Q66 35 65 47Q63 57 53 60" fill="#81cac6" stroke-width="4"/>
  <path d="M26 31C12 39 13 60 28 65H50C67 56 60 37 50 31Z" fill="#fff6da"/>
  <path d="M18 47Q39 55 59 47L59 55Q38 62 19 54Z" fill="#308087"/>
  <path d="M22 32Q34 19 54 28L55 31Z" fill="#74cac6"/>
  <circle cx="37" cy="23" r="4" fill="#ffc943"/>
  <path d="M67 21C80 13 58 13 68 4M57 19Q50 16 56 10" stroke="#fff2cf" stroke-width="3"/>`);

export function duck(silent, quiet) {
  return cutout(`
    <path d="${silent ? 'M31 54V69H39M44 54V69H51' : 'M32 54L22 66 28 70M43 54L50 67 60 65'}" stroke="#763928" stroke-width="4"/>
    <path d="M6 32Q18 40 33 36C29 23 41 12 55 17Q67 20 62 36Q64 56 45 59Q16 65 6 32Z" fill="#ffd160"/>
    <path d="M14 41Q23 65 45 49Q34 35 14 41" fill="#f39a40"/>
    <path d="M60 30L77 34Q68 42 60 37Z" fill="#f26a37"/>
    ${silent ? '<path d="M46 28q4 6 8 0"/><path d="M5 25V10M13 25V10" stroke-width="5"/>' : '<circle cx="51" cy="28" r="2.3" fill="#39253a"/>'}
    <path d="M34 21L63 15M40 19L36 6 54 2 56 16Z" fill="${quiet ? '#315977' : '#912b43'}"/>
    <path d="M40 15L54 12" stroke="#fff0bb"/>
    <path d="M37 38L27 33V45L37 41 45 46V35Z" fill="${quiet ? '#477673' : '#bd3347'}"/>`);
}
