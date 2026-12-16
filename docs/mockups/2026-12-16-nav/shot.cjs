const { chromium } = require('playwright');
const path = require('path');
(async()=>{const b = await chromium.launch(); const p = await b.newPage({deviceScaleFactor:1, viewport:{width:1400,height:3000}});
await p.goto('file://'+path.resolve('nav.html'));
const frames = await p.$$('.frame');
const names=['1-wide-today','1b-wide-today-quiet','2-wide-inbox','3-phone'];
for (let i=0;i<frames.length;i++) await frames[i].screenshot({path:`${names[i]}.png`});
await b.close();})();
