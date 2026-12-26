// Farmhouse / Tŷ Mawr visibility for the Wales 3D tour.
// The Great House stands from the 1667 occupation stop through the 6 Dec 1988
// demolition stop, and stays hidden on every earlier and later stop.
export const FARMHOUSE_FROM = 1667;
export const DEMOLITION_EVENT_ID = 'e1988';

export function farmhouseShouldShow(event, { index = -1, demIdx = -1 } = {}) {
  if (!event) return false;
  if (event.landscapeContext) return false;
  if (!(Number(event.t) >= FARMHOUSE_FROM)) return false;
  if (event.modern) return false;
  if (demIdx >= 0 && index > demIdx) return false;
  return true;
}

export function farmhouseDemolished(event, { index = -1, demIdx = -1 } = {}) {
  if (!event) return false;
  if (event.demolish) return false; // the demolition stop still plays the collapse
  return demIdx >= 0 && index > demIdx;
}
