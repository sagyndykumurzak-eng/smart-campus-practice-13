const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.resolve(process.argv[2] || 'campus');
const context = vm.createContext({});
for(const name of ['data','rules','filter']) vm.runInContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),context);
const api=vm.runInContext('({rooms,decide,matchingRooms,feedbackFor})',context);
const before=JSON.stringify(api.rooms); let failures=0, count=0;
function check(name,observed,expected) {
  count++; const ok=observed===expected; if(!ok) failures++;
  console.log([name,expected,observed,ok?'PASS':'FAIL'].join(' | '));
}
for(const [name,start,duration,blocked,expected] of require('./cases.json')) {
  check(name,api.decide({...api.rooms[0],blocked},start,duration),expected);
}
const atlas = api.rooms[0];
const message = duration => api.feedbackFor(api.decide(atlas, '11:00', duration), duration);
check('121 minutes explains the limit', message('121'),
  'Bookings can last up to 120 minutes. Enter 120 minutes or less.');
check('1000 minutes explains the limit', message('1000'),
  'Bookings can last up to 120 minutes. Enter 120 minutes or less.');
check('120 minutes still available', message('120'), 'Available');
check('zero retains generic feedback', message('0'), 'Enter 1–120 whole minutes');
check('fraction retains generic feedback', message('1.5'), 'Enter 1–120 whole minutes');
check('booking data unchanged',JSON.stringify(api.rooms),before);
for(const [n,items,expected] of [['24',['Display'],'AC'],['25',['Display'],'C'],['12',['Audio','Display'],'C'],['41',[],''],['',[],''],['0',[],'']]) {
  check('filter '+JSON.stringify([n,items]),api.matchingRooms(api.rooms,n,items).map(r=>r.id).join(''),expected);
}
check('Birch independent calendar',api.decide(api.rooms[1],'10:15','30'),'FREE');
console.log((count-failures)+'/'+count+' passed'); process.exitCode=Number(failures>0);
