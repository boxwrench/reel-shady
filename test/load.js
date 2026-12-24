// Loads the simulation (no drawing, no page) so tests can run it in Node.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = vm.createContext({ console, Math, Date });
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
vm.runInContext((src('data.js') + src('sim.js') + src('people.js')).replace(/^(const|let) /gm, 'var '), ctx);
module.exports = ctx;
