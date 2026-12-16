const fs = require('fs');
const s = fs.readFileSync('site/index.html', 'utf8');
const i = s.indexOf('id="tokens"');
const j = s.indexOf('</style>', i);
console.log('token-block-chars:', j - i);
console.log('has-brand-tokens:', s.indexOf('--brand-0001') > -1);
console.log('cards:', s.split('class="pcard').length - 1);
console.log('bytes:', s.length);
console.log('lines:', (s.match(/\n/g) || []).length);
