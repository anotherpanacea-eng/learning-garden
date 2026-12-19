// All counts are claims about the same trip or play. An earlier event is a
// different observation, even when the number happens to match a later one.
export const trip = [
  {key:'quay', title:'Quay tally', text:'Loaded at dawn, trip 7', count:2, when:'start'},
  {key:'diary', title:'First shop diary', text:'Arrived at noon, trip 7', count:1, when:'finish'},
  {key:'book', title:'Second shop diary', text:'Arrived at noon, trip 7', count:2, when:'finish'},
];
export const play = [
  {key:'usher', title:'Usher’s note', text:'Tuesday opening, actors on stage at the first bell', count:4, when:'finish'},
  {key:'list', title:'Cast list', text:'Monday rehearsal, actors in the play', count:4, when:'start'},
  {key:'artist', title:'Artist’s note', text:'Tuesday opening, actors on stage at the first bell', count:3, when:'finish'},
];

export function compareClaims(a, b) {
  if (a.when !== b.when) return 'different';
  return a.count === b.count ? 'agree' : 'conflict';
}

export const slips = [
  {trip:8, place:'bookshop', item:'crates'},
  {trip:7, place:'bookshop', item:'crates'},
  {trip:7, place:'bakery', item:'crates'},
  {trip:7, place:'bookshop', item:'bags'},
];
export function checkSlip(slip) {
  if (slip.trip !== 7) return 'trip';
  if (slip.place !== 'bookshop') return 'place';
  return slip.item === 'crates' ? 'match' : 'item';
}
