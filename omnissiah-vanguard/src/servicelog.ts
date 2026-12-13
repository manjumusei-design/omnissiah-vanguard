const FLOOR_ENTRY = /^(?:You enter|You descend to) Floor (\d+)\.$/;

function floorNumberOf(line: string): number | null {
  const match = FLOOR_ENTRY.exec(line);
  return match === null ? null : Number(match[1]);
}

export function floorEntrySlot(entries: readonly string[], line: string): number | null {
  const floor = floorNumberOf(line);
  if (floor === null) return 0;
  let slot: number | null = null;
  for (let index = 0; index < entries.length; index++) {
    const entryFloor = floorNumberOf(entries[index]!);
    if (entryFloor === null) continue;
    if (entryFloor === floor) return null;
    if (entryFloor > floor) slot = index + 1;
    else if (slot === null) return index;
  }
  return slot ?? 0;
}
