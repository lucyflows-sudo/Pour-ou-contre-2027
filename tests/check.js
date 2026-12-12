const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const scheme of ['light','dark']) {
    const ctx = await b.newContext({ viewport: { width: 400, height: 800 }, colorScheme: scheme });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type()==='error') errs.push('console:'+m.text()); });
    await p.goto('file://' + process.cwd() + '/../index.html#p');
    await p.waitForTimeout(500);
    // Premier lancement : carte « Quelle version du baromètre ? », puis choix « tous publics ».
    const pick = await p.evaluate(() => ({ pick: document.querySelectorAll('.pick .vchoice button').length, overflow: document.documentElement.scrollWidth > innerWidth }));
    console.log(scheme, 'pick', JSON.stringify(pick));
    if (pick.pick !== 2 || pick.overflow) errs.push('carte de choix de version absente ou en débordement');
    await p.click('.pick [data-jeune="0"]'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const ids = P.map(x=>x.id);
      const noEX = ids.filter(i=>!EX[i]), noEXH = ids.filter(i=>!EXH[i]);
      const badSrc = [];
      const unsourcedOnly = [];
      ids.forEach(i => { ['now','change','how'].forEach(k => (EX[i]&&EX[i][k]||[]).forEach(([t,s]) => { (s?s.split(','):[]).forEach(x=>{ if(!S[x]) badSrc.push(i+':'+x); }); })); 
        if (EXH[i] && (EXH[i].key||[]).length<2) unsourcedOnly.push(i+' keys='+EXH[i].key.length); });
      document.querySelectorAll('details.ex').forEach(d => d.open = true);
      const exs = [...document.querySelectorAll('details.ex')];
      const noEXJ = ids.filter(i=>!(EXJ[i]&&EXJ[i].length)), noQJ = ids.filter(i=>!(QJ[i]&&QJ[i][0]&&QJ[i][1]));
      Object.keys(EXJ).forEach(i => EXJ[i].forEach(([t,s]) => (s?s.split(','):[]).forEach(x=>{ if(!S[x]) badSrc.push('EXJ '+i+':'+x); })));
      Object.keys(QJ).forEach(i => (QJ[i][2]?QJ[i][2].split(','):[]).forEach(x=>{ if(!S[x]) badSrc.push('QJ '+i+':'+x); }));
      VOTE.steps.forEach(([id,t,items]) => items.forEach(([x,s]) => { (s?s.split(','):[]).forEach(y=>{ if(!S[y]) badSrc.push('VOTE '+id+':'+y); }); if(!s) badSrc.push('VOTE sans source '+id); }));
      return { n: ids.length, exCount: exs.length, noEX, noEXH, noEXJ, noQJ, badSrc, fewKeys: unsourcedOnly,
        bad: exs.filter(d => /undefined|\[object/.test(d.textContent)).length,
        overflow: document.documentElement.scrollWidth > innerWidth };
    });
    await p.goto('file://' + process.cwd() + '/../index.html#accueil');
    await p.waitForTimeout(300);
    const h = await p.evaluate(() => { document.querySelector('#h-mes').parentElement.querySelector('details').open = true; return { overflow: document.documentElement.scrollWidth > innerWidth, rows: document.querySelectorAll('#h-mes ~ details .rowb').length, hero: document.querySelector('.hero p').innerText }; });
    await p.evaluate(() => { state.jeune = true; }); await p.goto('file://' + process.cwd() + '/../index.html#p'); await p.waitForTimeout(300);
    const j = await p.evaluate(() => { state.jeune = true; render(); return { qx: document.querySelectorAll('.qx').length, overflow: document.documentElement.scrollWidth > innerWidth, bad: /undefined|\[object/.test(document.getElementById('app').textContent) }; });
    await p.goto('file://' + process.cwd() + '/../index.html#vote'); await p.waitForTimeout(300);
    const v = await p.evaluate(() => ({ steps: document.querySelectorAll('#app .inst').length, overflow: document.documentElement.scrollWidth > innerWidth, bad: /undefined|\[object/.test(document.getElementById('app').textContent) }));
    console.log(scheme, JSON.stringify(r), JSON.stringify(h), 'jeune', JSON.stringify(j), 'vote', JSON.stringify(v), errs);
    if (scheme==='light') { await p.screenshot({ path: 'home30.png', fullPage: false }); }
    await ctx.close();
  }
  await b.close();
})();
