// Bobbin's pretend seed packets. A destination is printed on the garden plan,
// independently of the feature the player chooses to feed to the machine.
export const packets = [
  {name: 'apple', colour: 'red', water: 'dry', shape: 'round', bed: 'orchard'},
  {name: 'reeds', colour: 'gold', water: 'wet', shape: 'long', bed: 'marsh'},
  {name: 'rushes', colour: 'blue', water: 'wet', shape: 'long', bed: 'marsh'},
  {name: 'red beans', colour: 'red', water: 'wet', shape: 'long', bed: 'marsh'},
];
export const striped = {name: 'striped hull', colour: 'striped', water: 'dry', shape: 'long', bed: 'orchard'};
export const spare = {name: 'marsh bells', colour: 'blue', water: 'wet', shape: 'round', bed: 'marsh'};

export const rules = {
  colour: {label: 'Colour', match: 'red', yes: 'orchard', no: 'marsh'},
  shape: {label: 'Pod', match: 'round', yes: 'orchard', no: 'marsh'},
  water: {label: 'Water', match: 'wet', yes: 'marsh', no: 'orchard'},
};

export function sortPacket(packet, feature) {
  if (!Object.hasOwn(rules, feature)) return null;
  const rule = rules[feature];
  return packet[feature] === rule.match ? rule.yes : rule.no;
}
