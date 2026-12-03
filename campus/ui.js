const el = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
for (const item of ['Board','Audio','Display']) {
  const label = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox'; box.value = item;
  label.append(box, item); el('gear').append(label);
}
function refreshRooms() {
  const selected = el('room').value;
  const gear = Array.from(el('gear').querySelectorAll(':checked'), box => box.value);
  const matches = matchingRooms(rooms,el('size').value,gear);
  el('room').replaceChildren(...matches.map(room => new Option(room.name,room.id)));
  if (matches.some(room => room.id === selected)) el('room').value = selected;
  refreshDecision();
}
function currentRoom() {return rooms.find(room => room.id === el('room').value);}
function currentCode() {
  const room = currentRoom();
  return room && decide({...room,blocked:room.blocked || el('block').checked},el('start').value,el('duration').value);
}
function refreshDecision() {
  const room = currentRoom();
  el('details').textContent = room ? room.capacity+' seats · '+room.gear.join(' / ') : '';
  el('status').textContent = room ? feedbackFor(currentCode(), el('duration').value) : 'No matching rooms. Check attendees and equipment.';
  el('explanation').hidden = true;
}
el('filters').addEventListener('input',refreshRooms);
for (const id of ['start','duration','room','block']) el(id).addEventListener('input',refreshDecision);
refreshRooms();
