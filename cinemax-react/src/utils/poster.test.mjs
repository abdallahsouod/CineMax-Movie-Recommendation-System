import { buildPosterUrl } from './poster.js';
const cases = [
  ['/wvpOVl37PR21mENpmZKVwrLUsRD.jpg', 'https://image.tmdb.org/t/p/w500/wvpOVl37PR21mENpmZKVwrLUsRD.jpg'],
  ['wvpOVl37PR21mENpmZKVwrLUsRD.jpg', 'https://image.tmdb.org/t/p/w500/wvpOVl37PR21mENpmZKVwrLUsRD.jpg'],
  ['https://image.tmdb.org/t/p/w500/wvpOVl37PR21mENpmZKVwrLUsRD.jpg', 'https://image.tmdb.org/t/p/w500/wvpOVl37PR21mENpmZKVwrLUsRD.jpg'],
  [null, null], [undefined, null], ['', null], ['   ', null], ['null', null],
];
let fail = 0;
for (const [input, want] of cases) {
  const got = buildPosterUrl(input);
  const ok = got === want; if (!ok) fail++;
  console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(input), '->', got);
}
process.exit(fail ? 1 : 0);
