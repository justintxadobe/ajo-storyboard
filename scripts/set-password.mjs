// Sets the site password: stores only its SHA-256 hash in src/site-password.js.
// Usage: npm run set-password
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import readline from 'node:readline';

const FILE = new URL('../src/site-password.js', import.meta.url);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
rl._writeToOutput = (text) => { if (!muted) rl.output.write(text); };

function ask(prompt) {
  return new Promise((resolve) => {
    rl.output.write(prompt);
    muted = true;
    rl.question('', (answer) => {
      muted = false;
      rl.output.write('\n');
      resolve(answer);
    });
  });
}

const first = await ask('New site password: ');
const second = await ask('Type it again: ');
rl.close();

if (!first) { console.error('Password cannot be empty. Nothing changed.'); process.exit(1); }
if (first !== second) { console.error('Passwords did not match. Nothing changed.'); process.exit(1); }

const hash = createHash('sha256').update(first, 'utf8').digest('hex');
const source = readFileSync(FILE, 'utf8');
const pattern = /export const PASSWORD_HASH = '[0-9a-f]*';/;
if (!pattern.test(source)) { console.error('Could not find PASSWORD_HASH in src/site-password.js. Nothing changed.'); process.exit(1); }
writeFileSync(FILE, source.replace(pattern, `export const PASSWORD_HASH = '${hash}';`));
console.log('Password set. Commit and push to publish it.');
