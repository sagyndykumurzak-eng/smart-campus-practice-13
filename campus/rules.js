const feedback = {
 FREE:'Available', OVERLAP:'Unavailable · booking overlap', BLOCKED:'Unavailable · room blocked',
 DURATION:'Enter 1–120 whole minutes', TIME:'Enter a time in HH:MM format',
 PAST:'Start after 09:00', END:'Finish by midnight'
};
function decide(room, start, duration) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)) return 'TIME';
  const [hour, minute] = start.split(':').map(Number);
  const begin = hour * 60 + minute;
  if (!/^\d{1,3}$/.test(duration) || Number(duration) < 1 || Number(duration) > 120) return 'DURATION';
  if (begin <= 540) return 'PAST';
  const end = begin + Number(duration);
  if (end > 1440) return 'END';
  if (room.blocked) return 'BLOCKED';
  if (room.bookings.some(([first,last]) => begin < last && first < end)) return 'OVERLAP';
  return 'FREE';
}

function feedbackFor(code, duration) {
  if (code === 'DURATION' && /^\d{1,3}$/.test(duration) && Number(duration) > 120) {
    return 'Bookings can last up to 120 minutes. Enter 120 minutes or less.';
  }
  return feedback[code];
}
