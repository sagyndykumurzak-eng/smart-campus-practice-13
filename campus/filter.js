function matchingRooms(catalog, attendees, equipment) {
  const size = Number(attendees);
  if (!/^\d+$/.test(attendees) || !Number.isSafeInteger(size) || size < 1) return [];
  return catalog.filter(room => room.capacity >= size && equipment.every(item => room.gear.includes(item)));
}
