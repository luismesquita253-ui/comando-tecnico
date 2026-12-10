const { chromium } = require('playwright');
const fs = require('node:fs/promises');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.locator('#app').waitFor();
    await page.getByText('Comando Técnico', { exact: false }).first().waitFor();
    if (!(await page.locator('body').innerText()).includes('Seu clube. Suas decisões. Seu legado.')) {
      throw new Error('A tela inicial não apresentou a identidade do jogo.');
    }

    await page.locator('[data-act="go:settings"]').click();
    await page.getByRole('heading', { name: 'Configurações' }).waitFor();
    await page.getByRole('heading', { name: 'Backup e segurança' }).waitFor();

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

    await page.locator('#backupFile').setInputFiles({
      name: 'backup-invalido.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"not":"a backup"}')
    });
    await page.waitForFunction(() => {
      const t = document.querySelector('#toast');
      return t && !t.hidden && t.textContent.includes('não é um backup compatível');
    });

    if (errors.length) throw new Error('Erros JavaScript no navegador: ' + errors.join(' | '));
    console.log('PASS: inicialização, configurações, exportação de backup e rejeição de arquivo incompatível.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
