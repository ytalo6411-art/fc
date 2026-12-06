/* Smoke test BAIRRO FC — renderiza rotas em jsdom e exercita cadastro/onboarding/login em modo local. */
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const PHASE = process.argv[2] ?? 'routes'; // 'routes' | 'flows'
const BASE = 'http://localhost:5174';

// Fase de fluxos roda em modo local (sem Supabase) para exercitar a persistência real do app.
if (PHASE === 'flows') {
  process.env.VITE_SUPABASE_URL = '';
  process.env.VITE_SUPABASE_ANON_KEY = '';
}

function setupDom(url = BASE + '/') {
  const dom = new JSDOM('<!doctype html><html lang="pt-BR" data-theme="dark"><body><div id="root"></div></body></html>', {
    url,
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const g = globalThis;
  g.window = window;
  g.document = window.document;
  try { Object.defineProperty(g, 'navigator', { value: window.navigator, configurable: true }); } catch { /* node navigator é readonly */ }
  g.localStorage = window.localStorage;
  g.sessionStorage = window.sessionStorage;
  g.HTMLElement = window.HTMLElement;
  g.HTMLInputElement = window.HTMLInputElement;
  g.HTMLTextAreaElement = window.HTMLTextAreaElement;
  g.HTMLSelectElement = window.HTMLSelectElement;
  g.Element = window.Element;
  g.Node = window.Node;
  g.Event = window.Event;
  g.CustomEvent = window.CustomEvent;
  g.PopStateEvent = window.PopStateEvent;
  g.KeyboardEvent = window.KeyboardEvent;
  g.MouseEvent = window.MouseEvent;
  g.getComputedStyle = window.getComputedStyle.bind(window);
  g.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
  g.cancelAnimationFrame = (id) => clearTimeout(id);
  g.IS_REACT_ACT_ENVIRONMENT = false;
  return dom;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, label, timeout = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if (fn()) return; } catch { /* tenta de novo */ }
    await sleep(40);
  }
  throw new Error(`timeout aguardando: ${label}`);
}

function text() { return document.body.textContent ?? ''; }
async function waitForEl(sel, label, timeout = 4000) {
  let el = null;
  await waitFor(() => { el = document.querySelector(sel); return !!el; }, label, timeout);
  return el;
}

async function goto(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new window.PopStateEvent('popstate'));
  await sleep(80);
}

function setValue(el, value) {
  const proto = el instanceof window.HTMLTextAreaElement ? window.HTMLTextAreaElement.prototype
    : el instanceof window.HTMLSelectElement ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  desc.set.call(el, value);
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
  el.dispatchEvent(new window.Event('change', { bubbles: true }));
}

async function clickSubmit(form) {
  const ev = new window.Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(ev);
  await sleep(150);
}

const results = [];
function ok(name) { results.push(`✅ ${name}`); console.log(`✅ ${name}`); }
function fail(name, err) { results.push(`❌ ${name}: ${err}`); console.error(`❌ ${name}:`, err?.message ?? err); }

console.log(`[smoke] fase=${PHASE} — montando jsdom...`);
const dom = setupDom(PHASE === 'flows' ? BASE + '/' : BASE + '/');
console.log('[smoke] jsdom ok');
const errors = [];
window.addEventListener('error', (e) => errors.push(e.error ?? e.message));

const server = await createServer({
  root: process.cwd(),
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  // react-router v7: no SSR o condition "node" cai no build CJS (index.js) e os
  // named exports falham — aponta para o build ESM (.mjs) explicitamente.
  resolve: {
    alias: [
      { find: /^react-router-dom$/, replacement: fileURLToPath(new URL('../node_modules/react-router-dom/dist/index.mjs', import.meta.url)) },
      { find: /^react-router$/, replacement: fileURLToPath(new URL('../node_modules/react-router/dist/development/index.mjs', import.meta.url)) },
    ],
  },
});

try {
  console.log('[smoke] carregando main.tsx via vite...');
  const mod = await server.ssrLoadModule('/src/main.tsx');
  if (!mod) throw new Error('main.tsx não carregou');
  console.log('[smoke] app montado');
  await sleep(150);

  if (PHASE === 'routes') {
    const routes = [
      ['/', 'Do campo de bairro às grandes oportunidades'],
      ['/sobre', 'Sobre o BAIRRO FC'],
      ['/login', 'Acesse sua conta BAIRRO FC'],
      ['/cadastro', 'Escolha seu tipo de perfil'],
      ['/recuperar', 'Recuperar senha'],
      ['/redefinir', 'Nova senha'],
      ['/confirmar-email', 'E-mail confirmado'],
      ['/app', 'Acesse sua conta BAIRRO FC'], // sem sessão → redireciona para /login
      ['/app/admin', 'Acesse sua conta BAIRRO FC'],
    ];
    for (const [path, marker] of routes) {
      try {
        await goto(path);
        const expectLogin = path.startsWith('/app');
        await waitFor(() => {
          const t = text();
          const atLogin = window.location.pathname === '/login';
          return t.includes(marker) && (!expectLogin || atLogin);
        }, `rota ${path} → "${marker}"`);
        ok(`rota ${path}`);
      } catch (e) { fail(`rota ${path} (esperado marker "${marker}")`, e); }
    }
  } else {
    // ===== fluxos em modo local (sem Supabase) =====
    const email = `smoke-${Date.now()}@teste.dev`;
    const pw = 'senha123';

    // 1) cadastro
    await goto('/cadastro');
    await waitFor(() => window.location.pathname === '/cadastro' && text().includes('Escolha seu tipo de perfil'), 'tela de cadastro');
    const form = await waitForEl('form', 'form de cadastro');
    const inputs = form.querySelectorAll('input');
    setValue(inputs[0], 'Atleta Smoke');
    setValue(inputs[1], email);
    setValue(inputs[2], pw);
    await clickSubmit(form);
    await waitFor(() => window.location.pathname === '/app/onboarding', 'redirect pós-cadastro → /app/onboarding');
    ok('cadastro cria conta e leva ao onboarding');
    if (localStorage.getItem('bfc_local_session') == null) throw new Error('sessão local ausente');
    const profiles = JSON.parse(localStorage.getItem('bfc_local_profiles') ?? '[]');
    if (!profiles.some((p) => p.email === email)) throw new Error('perfil não persistido');
    ok('perfil persistido no armazenamento local');

    // 2) onboarding (jogador)
    const obForm = await waitForEl('form', 'form de onboarding');
    const obInputs = obForm.querySelectorAll('input, select');
    // preenche o que for texto/data; selects pegam a primeira opção não vazia
    for (const el of obInputs) {
      if (el.tagName === 'SELECT') {
        const opt = [...el.options].find((o) => o.value && o.value !== '');
        if (opt) setValue(el, opt.value);
      } else if (el.type === 'date') {
        setValue(el, '2008-05-10');
      } else if (el.required || el.type === 'text') {
        setValue(el, el.type === 'number' ? '175' : 'Smoke');
      }
    }
    await clickSubmit(obForm);
    await waitFor(() => window.location.pathname === '/app', 'onboarding → /app');
    ok('onboarding conclui e leva ao dashboard');
    const after = JSON.parse(localStorage.getItem('bfc_local_profiles') ?? '[]').find((p) => p.email === email);
    if (!after?.onboarding_done) throw new Error('onboarding_done não salvo');
    ok('onboarding_done persistido');

    // 3) dashboard renderiza com dados
    await waitFor(() => text().includes('Olá,'), 'dashboard do jogador');
    ok('dashboard renderiza após onboarding');

    // 4) persistência entre navegações (sessão mantida)
    await goto('/app/perfil');
    await waitFor(() => text().includes('Meu perfil'), 'página de perfil');
    await goto('/app');
    await waitFor(() => text().includes('Olá,'), 'volta ao dashboard com sessão');
    ok('sessão persiste entre navegações');

    // 4b) tour das páginas acessíveis ao jogador
    const tour = [
      ['/app/perfil', 'Suas informações esportivas e de privacidade.'],
      ['/app/academias', 'Instituições cadastradas na plataforma.'],
      ['/app/profissionais', 'Treinadores, preparadores, analistas e olheiros.'],
      ['/app/treinamentos', 'Planejamento de sessões e controle de presença.'],
      ['/app/partidas', 'Registre jogos, escalações, resultados e estatísticas.'],
      ['/app/agenda', 'Treinos, partidas, avaliações, reuniões e eventos.'],
      ['/app/avaliacoes', 'Suas avaliações, testes e evolução de overall.'],
      ['/app/cartas', 'Gere sua carta esportiva'],
      ['/app/emblemas', 'Conquistas com critério'],
      ['/app/uniformes', 'Configurador com modelo'],
      ['/app/relatorios', 'Indicadores calculados a partir dos registros do banco'],
      ['/app/notificacoes', 'Avisos internos da plataforma'],
      ['/app/configuracoes', 'Aparência, segurança da conta e privacidade'],
      ['/app/atletas', 'Você não tem permissão'],
    ];
    for (const [path, marker] of tour) {
      try {
        await goto(path);
        await waitFor(() => text().includes(marker), `tour ${path}`);
        ok(`tour ${path}`);
      } catch (e) { fail(`tour ${path}`, e); }
    }

    // 4c) agenda: criação de compromisso pela interface
    try {
      await goto('/app/agenda');
      await waitFor(() => text().includes('Treinos, partidas, avaliações'), 'agenda');
      const newBtn = await waitForEl('button', 'botão novo compromisso');
      const btnAll = [...document.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('Novo compromisso'));
      if (!btnAll) throw new Error('botão Novo compromisso ausente');
      btnAll.click();
      const form = await waitForEl('form', 'modal de compromisso');
      const ctrls = form.querySelectorAll('input, select, textarea');
      setValue(ctrls[0], 'Compromisso Smoke');
      setValue(ctrls[3], '2026-12-24');
      setValue(ctrls[4], '18:00');
      await clickSubmit(form);
      await waitFor(() => text().includes('Compromisso Smoke'), 'compromisso na lista');
      const appts = JSON.parse(localStorage.getItem('bfc_local_appointments') ?? '[]');
      if (!appts.some((a) => a.title === 'Compromisso Smoke' && a.status === 'confirmado')) throw new Error('registro ausente no armazenamento');
      ok('agenda: compromisso criado pela UI é persistido');
    } catch (e) { fail('agenda: criação via UI', e); }

    // 4d) autoavaliação: registra avaliação e recalcula overall
    try {
      await goto('/app/avaliacoes');
      await waitFor(() => text().includes('Suas avaliações'), 'avaliações');
      const autoBtn = [...document.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('Autoavaliação'));
      if (!autoBtn) throw new Error('botão Autoavaliação ausente');
      autoBtn.click();
      const form = await waitForEl('form', 'modal de autoavaliação');
      const attrInputs = [...form.querySelectorAll('input[placeholder="—"]')];
      if (attrInputs.length < 6) throw new Error(`campos de atributo: ${attrInputs.length}`);
      const vals = ['62', '64', '66', '68', '70', '72'];
      attrInputs.slice(-6).forEach((el, i) => setValue(el, vals[i]));
      await clickSubmit(form);
      await waitFor(() => {
        const evs = JSON.parse(localStorage.getItem('bfc_local_evaluations') ?? '[]');
        const hist = JSON.parse(localStorage.getItem('bfc_local_overall_history') ?? '[]');
        return evs.length >= 1 && hist.some((h) => typeof h.overall === 'number');
      }, 'avaliação + overall persistidos');
      ok('autoavaliação: avaliação registrada e overall recalculado');
    } catch (e) { fail('autoavaliação via UI', e); }

    // 5) logout + login
    localStorage.removeItem('bfc_local_session');
    await goto('/login');
    const loginForm = await waitForEl('form', 'form de login');
    setValue(loginForm.querySelectorAll('input')[0], email);
    setValue(loginForm.querySelectorAll('input')[1], pw);
    await clickSubmit(loginForm);
    await waitFor(() => window.location.pathname === '/app', 'login → /app');
    ok('login com credenciais locais restaura sessão');

    // 6) camada de dados local: insert/list/update/delete
    const db = await server.ssrLoadModule('/src/lib/db.ts');
    const row = await db.dbInsert('appointments', {
      owner_user_id: after.id, title: 'Smoke Appointment', type: 'evento',
      event_date: '2026-12-31', start_time: '10:00', participants: [], status: 'confirmado',
    });
    const list = await db.dbList('appointments', { eq: { title: 'Smoke Appointment' } });
    if (!list.length) throw new Error('dbList não retornou o registro');
    await db.dbUpdate('appointments', row.id, { status: 'concluido' });
    const list2 = await db.dbList('appointments', { eq: { id: row.id } });
    if (list2[0]?.status !== 'concluido') throw new Error('dbUpdate não persistiu');
    await db.dbRemove('appointments', row.id);
    const list3 = await db.dbList('appointments', { eq: { id: row.id } });
    if (list3.length) throw new Error('dbRemove não removeu');
    ok('camada de dados local: insert → list → update → remove');

    // 7) segundo usuário (treinador): cadastro + onboarding + prancheta + biblioteca
    localStorage.removeItem('bfc_local_session');
    const email2 = `smoke-coach-${Date.now()}@teste.dev`;
    await goto('/cadastro');
    await waitFor(() => window.location.pathname === '/cadastro' && text().includes('Escolha seu tipo de perfil'), 'tela de cadastro treinador');
    {
      const form = await waitForEl('form', 'form cadastro treinador');
      const ctrls = form.querySelectorAll('input, select');
      setValue(ctrls[0], 'Treinador Smoke');
      setValue(ctrls[1], email2);
      setValue(ctrls[2], 'senha123');
      setValue(ctrls[3], 'treinador');
      await clickSubmit(form);
      await waitFor(() => window.location.pathname === '/app/onboarding', 'cadastro treinador → onboarding');
      ok('cadastro de treinador (papel distinto) funciona');
    }
    {
      const form = await waitForEl('form', 'onboarding treinador');
      for (const el of form.querySelectorAll('input, select, textarea')) {
        if (el.tagName === 'SELECT') {
          const opt = [...el.options].find((o) => o.value);
          if (opt) setValue(el, opt.value);
        } else if (el.type === 'text') setValue(el, 'Base Smoke');
      }
      await clickSubmit(form);
      await waitFor(() => window.location.pathname === '/app', 'onboarding treinador → /app');
      ok('onboarding do treinador conclui');
    }
    // prancheta: salvar prancheta pela interface
    try {
      await goto('/app/prancheta');
      await waitFor(() => text().includes('Prancheta tática'), 'prancheta');
      const nameInput = await waitForEl('input', 'campo nome da prancheta');
      setValue(nameInput, 'Prancheta Smoke');
      const saveBtn = [...document.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('Salvar'));
      if (!saveBtn) throw new Error('botão salvar ausente');
      saveBtn.click();
      await waitFor(() => {
        const rows = JSON.parse(localStorage.getItem('bfc_local_tactical_boards') ?? '[]');
        return rows.some((r) => r.name === 'Prancheta Smoke');
      }, 'prancheta persistida');
      ok('prancheta: salvamento pela UI persiste');
    } catch (e) { fail('prancheta via UI', e); }
    // biblioteca: criar exercício pela interface
    try {
      await goto('/app/biblioteca');
      await waitFor(() => text().includes('Biblioteca de exercícios'), 'biblioteca');
      const btn = [...document.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes('Novo exercício'));
      if (!btn) throw new Error('botão Novo exercício ausente');
      btn.click();
      const form = await waitForEl('form', 'modal de exercício');
      const ctrls = form.querySelectorAll('input, select, textarea');
      setValue(ctrls[0], 'Exercício Smoke');
      await clickSubmit(form);
      await waitFor(() => {
        const rows = JSON.parse(localStorage.getItem('bfc_local_exercises') ?? '[]');
        return rows.some((r) => r.name === 'Exercício Smoke');
      }, 'exercício persistido');
      ok('biblioteca: exercício criado pela UI persiste');
    } catch (e) { fail('biblioteca via UI', e); }
  }

  if (errors.length) {
    console.error('Erros de janela:', errors.map((e) => e?.message ?? String(e)));
    process.exitCode = 1;
  }
} catch (e) {
  fail('execução geral', e);
  process.exitCode = 1;
} finally {
  await server.close();
  try { dom.window.close(); } catch { /* jsdom */ }
  console.log('\n--- resumo ---');
  for (const r of results) console.log(r);
  const failed = results.filter((r) => r.startsWith('❌'));
  process.exit(failed.length || errors.length ? 1 : 0);
}
