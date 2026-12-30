// Mostra as notificações do sistema e abre o painel quando se clica no ícone.
if (typeof importScripts === 'function') importScripts('dados.js', 'itens.js', 'motor.js', 'decifra.js', 'oficina.js'); // no Firefox vêm pelo manifest
const JOGO = 'https://legendsidle.lol/jogar';
const FIREFOX = chrome.runtime.getURL('').startsWith('moz-extension'); // recusa opções que só existem no Chromium

async function abaDoJogo(criar) {
  const [aba] = await chrome.tabs.query({ url: JOGO + '*' });
  if (aba) { await chrome.tabs.update(aba.id, { active: true }); await chrome.windows.update(aba.windowId, { focused: true }).catch(() => {}); return aba; }
  if (criar) await chrome.tabs.create({ url: JOGO });
  return null;
}

// Aba do jogo que está na tela agora: ativa e na janela em uso. Sem ela, o aviso vai para o Windows.
async function abaNaTela() {
  for (const aba of await chrome.tabs.query({ url: JOGO + '*', active: true })) {
    const j = await chrome.windows.get(aba.windowId).catch(() => null);
    if (j && j.focused && j.state !== 'minimized') return aba;
  }
  return null;
}

// Soma das Sentinelas abertas. Vai só "oi" ou "tchau" e um número sorteado.
const CONTA = 'https://sentinela-agora.legends-sentinela-idle.workers.dev/';
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || !m || m.t !== 'contar' || !/^[0-9a-f]{32}$/.test(m.id)) return;
  // No Firefox só lê o total: lá a extensão declara que não coleta nada.
  fetch(CONTA, { ...(FIREFOX ? {} : { method: 'POST', body: (m.sair ? 'tchau ' : 'oi ') + m.id }), credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) })
    .then(r => r.ok ? r.json() : null).then(j => responder({ agora: j && Number.isInteger(j.agora) && j.agora >= 0 ? j.agora : null })).catch(() => responder({ agora: null }));
  return true;
});

// Planos de itens do time. Um pedido novo do mesmo assunto torna o anterior inútil, mas cada um é curto.
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || !m || m.t !== 'plano') return;
  try { responder({ ok: true, r: SENT_ITENS.arrumarPedido(SENT_DADOS.itens, SENT_DADOS.champs, m.q) }); } catch (e) { responder({ ok: false, erro: String(e && e.message || e) }); }
});

// Motor de simulação: fica aqui, longe da página, para o jogo não engasgar.
chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || !m || m.t !== 'motor') return;
  (async () => {
    try { await SENT_MOTOR.liga(async () => (await fetch(chrome.runtime.getURL('motor.wasm'))).arrayBuffer()); responder({ ok: true, r: SENT_OFICINA.faz(m.op, m.q || {}) }); }
    catch (e) { responder({ ok: false, erro: String(e && e.message || e) }); }
  })();
  return true;
});

chrome.runtime.onMessage.addListener((m, quem, responder) => {
  if (quem.id !== chrome.runtime.id || !m || m.t !== 'notificar') return;
  (async () => {
    try {
      const naTela = m.sistema ? null : await abaNaTela().catch(() => null);
      if (naTela) {
        // Quem pediu mostra o próprio aviso; se a aba na tela for outra, ela recebe.
        const outra = !quem.tab || quem.tab.id !== naTela.id;
        const entregue = !outra || await chrome.tabs.sendMessage(naTela.id, { t: 'toast', titulo: m.titulo, texto: m.texto, item: m.item, ir: m.ir }).then(() => true, () => false);
        if (entregue) { responder({ ok: true, noJogo: true, mostrar: !outra }); return; }
      }
      if (m.windows === false && !m.sistema) { responder({ ok: true, noJogo: true, mostrar: true }); return; } // desligado nos Ajustes
      await chrome.notifications.create(String(m.id || Date.now()), {
        type: 'basic', iconUrl: /^data:image\/png;base64,/.test(m.foto || '') ? m.foto : chrome.runtime.getURL('icones/128.png'), title: String(m.titulo).slice(0, 120), message: String(m.texto).slice(0, 300),
        ...(FIREFOX ? {} : { contextMessage: 'Sentinela · Legends Idle', priority: 1, silent: !m.som })
      });
      responder({ ok: true });
    } catch (e) { responder({ ok: false, erro: String(e && e.message || e) }); }
  })();
  return true;
});
chrome.notifications.onClicked.addListener(async id => {
  chrome.notifications.clear(id);
  const aba = await abaDoJogo(true);
  if (aba) chrome.tabs.sendMessage(aba.id, { t: 'abrir', aba: id.startsWith('d:') ? 'drops' : id.startsWith('c:') ? 'chat' : 'agora' }).catch(() => {});
});
chrome.action.onClicked.addListener(async () => {
  const aba = await abaDoJogo(true);
  if (aba) chrome.tabs.sendMessage(aba.id, { t: 'alternar' }).catch(() => {});
});
