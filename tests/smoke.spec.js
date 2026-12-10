const { test, expect } = require('@playwright/test');

test.describe('Comando Técnico — testes de fluxo', () => {
  test('abre o menu e permite entrar no fluxo de nova carreira', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await expect(page).toHaveTitle(/Comando Técnico/i);
    await expect(page.locator('[data-act="go:career"]')).toBeVisible();
    await page.locator('[data-act="go:career"]').click();
    await expect(page.locator('body')).toContainText(/Carreiras/i);
    await expect(page.locator('body')).toContainText(/Nova Carreira/i);
    expect(pageErrors, 'erros JavaScript não tratados').toEqual([]);
  });

  test('cria uma carreira, inicia a temporada e simula a primeira rodada', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await expect(page.locator('.dp-card')).toHaveCount(3);
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await expect(page.locator('#coachName')).toBeVisible();
    const freeClub = page.locator('[data-act^="ftid:"]').first();
    await expect(freeClub).toBeVisible();
    await freeClub.click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await expect(page.locator('.game.v2')).toBeVisible();
    await expect(page.locator('[data-act="sim"]')).toBeVisible();
    await page.locator('[data-act="sim"]').click();
    await expect(page.locator('#sheet')).toBeVisible();
    await page.locator('[data-act="close"]').click();
    await expect(page.locator('.hdr-mid')).toContainText(/Rodada 2/i);
    await page.reload();
    await expect(page.locator('[data-act="continue"]')).toBeVisible();
    await page.locator('[data-act="continue"]').click();
    await expect(page.locator('.game.v2')).toBeVisible();
    await expect(page.locator('.hdr-mid')).toContainText(/Rodada 2/i);
    expect(pageErrors, 'erros JavaScript durante a carreira').toEqual([]);
  });

  test('mantém o menu utilizável em tela de celular', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('[data-act="go:career"]')).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  });

  test('encerra a temporada sem erro ao listar clubes de outras divisões', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await expect(page.locator('.game.v2')).toBeVisible();

    // Leva a carreira diretamente à última rodada para cobrir o fechamento de temporada.
    const slotKey = await page.evaluate(() => {
      const key = Object.keys(localStorage).find(k => k.startsWith('comando-tecnico-v1:'));
      if (!key) return null;
      const save = JSON.parse(localStorage.getItem(key));
      save.round = save.schedule.length - 1;
      save.results = [];
      localStorage.setItem(key, JSON.stringify(save));
      return key;
    });
    expect(slotKey).toBeTruthy();
    await page.reload();
    await page.locator('[data-act="continue"]').click();
    await page.locator('[data-act="sim"]').click();
    await expect(page.locator('#sheet')).toBeVisible();
    await page.locator('[data-act="close"]').click();
    await expect(page.locator('body')).toContainText(/temporada .* encerrada/i);
    expect(pageErrors, 'erros JavaScript no encerramento da temporada').toEqual([]);
  });

  test('mostra a previsão de bilheteria reduzida no modo difícil', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await page.locator('[data-act="sec:clube"]').click();
    await page.locator('[data-act="tab:fin"]').click();

    const revenue = async () => {
      const text = await page.locator('.card').filter({ hasText: 'Público esperado:' }).innerText();
      return text.match(/renda por jogo ≈\s*(.+)$/m)?.[1]?.trim();
    };
    const normalRevenue = await revenue();

    await page.evaluate(() => {
      const key = 'comando-tecnico-perfil';
      const profile = JSON.parse(localStorage.getItem(key));
      profile.hard = true;
      localStorage.setItem(key, JSON.stringify(profile));
    });
    await page.reload();
    await page.locator('[data-act="continue"]').click();
    await page.locator('[data-act="sec:clube"]').click();
    await page.locator('[data-act="tab:fin"]').click();
    const hardRevenue = await revenue();

    expect(normalRevenue).toBeTruthy();
    expect(hardRevenue).toBeTruthy();
    expect(hardRevenue).not.toBe(normalRevenue);
  });

  test('contrata um jogador livre pelo fluxo de negociação', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();

    const readCareer = () => page.evaluate(() => {
      const key = Object.keys(localStorage).find(k => k.startsWith('comando-tecnico-v1:'));
      const save = JSON.parse(localStorage.getItem(key));
      return {
        players: Object.values(save.players).filter(p => p.tid === save.tid).length,
        money: save.money,
      };
    });
    const before = await readCareer();

    await page.locator('[data-act="tab:market"]').click();
    await page.locator('[data-act="mfree"]').click();
    await page.locator('[data-act^="mkt:"]').first().click();
    await page.locator('[data-act^="neg:"]').click();
    await expect(page.locator('[data-act="ng-send"]')).toBeVisible();
    await page.locator('[data-act="ng-send"]').click();

    const after = await readCareer();
    expect(after.players).toBe(before.players + 1);
    expect(after.money).toBeLessThan(before.money);
  });

  test('não deixa a tela inicial vazia', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).not.toBeEmpty();
    await expect(page.locator('body')).toContainText(/Comando Técnico|Carreiras/i);
  });

  test('mostra formação horizontal com banco de nove reservas sem lista espremida', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await page.locator('[data-act="tab:squad"]').click();
    await expect(page.locator('.formation-pitch')).toBeVisible();
    await expect(page.locator('.bench-player')).toHaveCount(9);
    await expect(page.locator('.roster-tools')).toHaveCount(0);
    await page.locator('[data-act="squad-all"]').click();
    await expect(page.locator('.squad-all-list .prow').first()).toBeVisible();
    expect(pageErrors, 'erros JavaScript na tela de formação').toEqual([]);
  });

  test('permite escolher passe, chute ou cruzamento nos lances da partida', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.evaluate(() => {
      const profile = JSON.parse(localStorage.getItem('comando-tecnico-perfil') || '{}');
      profile.speed = 2;
      localStorage.setItem('comando-tecnico-perfil', JSON.stringify(profile));
    });
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await page.locator('[data-act="play"]').click();
    await expect(page.locator('.play-options')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-act="play:pass"]')).toBeVisible();
    await expect(page.locator('[data-act="play:shoot"]')).toBeVisible();
    await expect(page.locator('[data-act="play:cross"]')).toBeVisible();
    await page.locator('[data-act="play:shoot"]').click();
    await expect(page.locator('.play-options')).toHaveCount(0);
    expect(pageErrors, 'erros JavaScript durante um lance controlado').toEqual([]);
  });


  test('abre o calendário com a próxima partida em cinco dias', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador do Calendário');
    await page.locator('[data-act="fstart"]').click();
    await page.locator('[data-act="sec:calendar"]').click();
    await expect(page.locator('.calendar-screen')).toBeVisible();
    await expect(page.locator('.calendar-count').first()).toContainText(/5 DIAS/);
    await expect(page.locator('.calendar-versus')).toBeVisible();
    await expect(page.locator('.calendar-fixture')).toHaveCount(8);
    await expect(page.locator('.tbl-wrap')).toHaveCount(0);
    expect(pageErrors, 'erros JavaScript na agenda').toEqual([]);
  });

  test('exibe avatares com uniformes e permite desenhar o chute', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.evaluate(() => {
      const profile = JSON.parse(localStorage.getItem('comando-tecnico-perfil') || '{}');
      profile.speed = 2;
      localStorage.setItem('comando-tecnico-perfil', JSON.stringify(profile));
    });
    await page.locator('[data-act="go:career"]').click();
    await page.locator('[data-act="new-slot:1"]').click();
    await page.locator('[data-act="go:newleague"]').click();
    await page.locator('[data-act="fpais:Brasil"]').click();
    await page.locator('[data-act="go:newteam"]').click();
    await page.locator('[data-act^="ftid:"]').first().click();
    await page.locator('#coachName').fill('Treinador de Teste');
    await page.locator('[data-act="fstart"]').click();
    await page.evaluate(() => { Math.random = () => 0.001; });
    await page.locator('[data-act="play"]').click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('.player-avatar-svg')).toHaveCount(22);
    await expect(page.locator('.shot-pad')).toBeVisible({ timeout: 25000 });
    await page.locator('.shot-pad').scrollIntoViewIfNeeded();
    const pad = await page.locator('.shot-pad').boundingBox();
    expect(pad).toBeTruthy();
    const y = pad.y + pad.height * 0.5;
    await page.mouse.move(pad.x + pad.width * 0.12, y);
    await page.mouse.down();
    await page.mouse.move(pad.x + pad.width * 0.9, y, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator('.play-options')).toHaveCount(0);
    expect(pageErrors, 'erros JavaScript durante o chute por gesto').toEqual([]);
  });
});
