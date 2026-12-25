// Works out the code that takes a solo game back to an earlier morning after a glitch.
// The phone shows the request number: Party app, "Something broke". Run: node dev/rescue.mjs ABCD-12-0
import { rescueCode } from '../lib/game.mjs';

const [code, day, round] = String(process.argv[2] || '').toUpperCase().split('-');
if (!/^[A-Z]{4}$/.test(code) || !(+day > 0) || !/^\d+$/.test(round || '')) { console.error('Give the request number, like ABCD-12-0'); process.exit(1); }
console.log(rescueCode(code, +day, +round));
