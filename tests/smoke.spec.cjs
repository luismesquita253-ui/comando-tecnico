const { chromium } = require('playwright');
const fs = require('node:fs/promises');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ acceptDownloads: true });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    console.log('CHECK 5: start career flow');
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.locator('#app').waitFor();
    console.log('CHECK 1: menu');
    await page.locator('.mm-logo').waitFor();
    if (!(await page.locator('body').innerText()).includes('Seu clube. Suas decisões. Seu legado.')) {
      throw new Error('A tela inicial não apresentou a identidade do jogo.');
    }
    const manifest = await page.locator('link[rel="manifest"]').getAttribute('href');
    if (!manifest || !manifest.includes('manifest.webmanifest')) throw new Error('Manifesto PWA ausente.');
    const swUrl = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return reg.active ? reg.active.scriptURL : '';
    });
    if (!swUrl.endsWith('/sw.js')) throw new Error('Service worker não ficou ativo.');

    console.log('CHECK 2: settings');
    await page.locator('[data-act="go:settings"]').click();
    await page.getByRole('heading', { name: 'Configurações' }).waitFor();
    await page.getByRole('heading', { name: 'Backup e segurança' }).waitFor();

    console.log('CHECK 3: export backup');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-act="backup-export"]').click();
    const download = await downloadPromise;
    if (!download.suggestedFilename().startsWith('comando-tecnico-backup-') ||
        !download.suggestedFilename().endsWith('.json')) {
      throw new Error('O arquivo de backup não recebeu o nome esperado.');
    }
    const path = await download.path();
    const backup = JSON.parse(await fs.readFile(path, 'utf8'));
    if (backup.app !== 'comando-tecnico' || backup.format !== 1 || !backup.profile || !backup.careers) {
      throw new Error('A estrutura exportada do backup está incompleta.');
    }

    console.log('CHECK 4: reject invalid backup');
    await page.locator('#backupFile').setInputFiles({
      name: 'backup-invalido.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"not":"a backup"}')
    });
    await page.waitForFunction(() => {
      const t = document.querySelector('#toast');
      return t && !t.hidden && t.textContent.includes('não é um backup compatível');
    });

    // Fluxo real: criar uma carreira, simular uma rodada e conferir a continuidade do calendário.
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act^="go:newleague"]').waitFor();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    // Selecionar um dos clubes iniciais gratuitos, sem abrir a lista de clubes bloqueados.
    await page.locator('[data-act^="ftid:"]').first().click();
    console.log('CHECK 6: create career');
    await page.locator('[data-act="fstart"]').click();
    await page.locator('.hub.jogos').waitFor();
    console.log('CHECK 7: simulate first match');
    await page.locator('[data-act="sim"]').click();
    await page.getByRole('heading', { name: /Rodada 1/ }).waitFor();
    await page.locator('#panel [data-act="close"]').click();
    await page.getByText('Rodada 2', { exact: false }).first().waitFor();

    // Regressão: reduzir apenas lesões que já existiam antes da rodada.
    await page.evaluate(() => {
      const oldInjury = { id: '__qa_old_injury', name: 'QA antigo', tid: -1, inj: 2 };
      const newInjury = { id: '__qa_new_injury', name: 'QA novo', tid: -1, inj: 3 };
      S.players[oldInjury.id] = oldInjury;
      S.players[newInjury.id] = newInjury;
      healInjuries([oldInjury.id]);
      const ok = oldInjury.inj === 1 && newInjury.inj === 3;
      delete S.players[oldInjury.id];
      delete S.players[newInjury.id];
      if (!ok) throw new Error('A duração das lesões novas foi reduzida incorretamente.');
    });
    if (errors.length) throw new Error('Erros JavaScript no navegador: ' + errors.join(' | '));
    console.log('PASS: inicialização, backup, rejeição de arquivo inválido, criação de carreira, simulação de partida e avanço de rodada.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
