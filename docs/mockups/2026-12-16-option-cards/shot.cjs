const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 980, height: 1200 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve(__dirname, 'option-cards.html'));
  const blocks = await p.$$('body > div');
  const names = ['0-note', '1-poach', '2-poach-picked', '3-hall', '4-fight', '5-phone', 'b1-hall', 'b2-poach', 'b3-fight', 'b4-phone'];
  for (let i = 1; i < blocks.length; i++) await blocks[i].screenshot({ path: path.resolve(__dirname, `${names[i]}.png`) });
  await b.close();
})();
