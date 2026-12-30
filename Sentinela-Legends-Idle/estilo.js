var SENT_CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0}
.raiz{--fundo:#14203a;--fundo2:#1b2a49;--linha:#33466e;--ouro:#e2b254;--ouro2:#8a6a34;--texto:#e8ecf5;--fraco:#a3b0cb;--verde:#4be0ae;--ruim:#ff8b7b;--l:#ffa63d;--e:#c58bff;--b:#86d98a;--t:"Jersey 10","Fusion Pixel 10",system-ui,sans-serif;
 font:14px/1.45 system-ui,"Segoe UI",sans-serif;color:var(--texto);color-scheme:dark}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
button:disabled{cursor:default;opacity:.5}
:focus-visible{outline:2px solid var(--verde);outline-offset:2px}
h2,h3,.tit{font-family:var(--t);font-weight:400;color:var(--ouro);line-height:1.1}
h2{font-size:26px}h3{font-size:22px;margin:26px 0 8px}h3:first-child{margin-top:0}
img,.ic{image-rendering:pixelated}
.bolha{position:fixed;width:46px;height:46px;border:2px solid var(--ouro);background:var(--fundo);padding:4px;touch-action:none;z-index:3;box-shadow:0 0 0 2px #0b1222}
.bolha img{width:100%;height:100%;display:block;pointer-events:none}
.bolha:hover{background:var(--fundo2)}
.bolha b{position:absolute;top:-9px;right:-9px;min-width:20px;height:20px;padding:0 5px;background:#c4392f;color:#fff;font:16px/20px var(--t);text-align:center}
.painel{position:fixed;z-index:4;width:min(780px,calc(100vw - 16px));height:min(660px,calc(100vh - 16px));display:grid;grid-template:auto minmax(0,1fr)/auto minmax(0,1fr);container:painel/inline-size;background:var(--fundo);border:2px solid var(--ouro2);box-shadow:0 0 0 2px #0b1222,0 14px 40px #0009}
.topo{grid-column:1/3;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 12px;border-bottom:1px solid var(--linha);cursor:move;touch-action:none;user-select:none}
.topo h2{flex:1;display:flex;align-items:center;flex-wrap:wrap;gap:0 14px;min-width:0}.agora{display:flex;align-items:center;gap:6px;font:19px/1 var(--t);color:var(--verde);white-space:nowrap;cursor:help}.agora::before{content:'';width:8px;height:8px;background:var(--verde);animation:pulsa 2.4s ease-in-out infinite}@keyframes pulsa{50%{opacity:.35}}@media(prefers-reduced-motion:reduce){.agora::before{animation:none}}.agora[hidden]{display:none}.topo small{color:var(--fraco);display:flex;align-items:center;gap:7px}.topo small .ret{width:26px;height:26px}
.x{width:32px;height:32px;border:0;background:none;font:26px/1 var(--t);color:var(--ouro)}
.x:hover{color:#fff}
nav{width:156px;border-right:1px solid var(--linha);background:#101a30;padding:4px 0 10px;overflow:hidden auto;scrollbar-width:none}
.gt{display:block;padding:9px 12px 3px;font-size:11.5px;line-height:1.2;color:#8794b3}
nav button{display:flex;align-items:center;gap:9px;width:100%;padding:4px 12px;border:0;background:none;text-align:left;white-space:nowrap;font:20px/1.1 var(--t);color:var(--fraco);transition:color .12s,background-color .12s}
nav button:hover{color:var(--texto);background:var(--fundo2)}nav button:focus-visible{outline-offset:-2px}
nav button[aria-current=page]{color:#14203a;background:var(--ouro)}.fig{width:22px;height:22px;flex:none;object-fit:contain;opacity:.75}nav button:hover .fig,nav button[aria-current=page] .fig,.achado .fig{opacity:1}nav button[aria-current=page] .fig{filter:brightness(0) opacity(.8)}
@media (max-height:680px){nav button{padding:2px 12px}.gt{padding-top:6px;padding-bottom:1px}}
.busca{width:min(210px,30cqw);height:32px;font-size:14px}.busca::-webkit-search-cancel-button{filter:invert(1) opacity(.6)}
.achado{display:flex;align-items:center;gap:11px;width:100%;padding:7px 8px;border:1px solid #0000;border-top-color:var(--linha);background:none;text-align:left}.achado:hover,.achado:focus-visible{background:var(--fundo2);border-color:var(--ouro2)}.achado .fig{width:28px;height:28px;margin:0 7px}.achado b{font-weight:600}.achado span span{display:block}h3+.achado{border-top-color:#0000}
.checa .sinal{width:14px;height:14px;flex:none;border:2px solid var(--fraco)}.checa .sim .sinal{background:var(--verde);border-color:var(--verde)}.checa .nao .sinal{background:var(--ruim);border-color:var(--ruim)}.checa .nao b{color:var(--ruim)}
.subiram{display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0}.subiram .ret{width:34px;height:34px}.subiram .num{font:22px/1 var(--t)}.subiram b{font-weight:400}.volta{margin-top:0}
::selection{background:var(--ouro);color:#14203a}input,textarea{caret-color:var(--ouro)}
.bt,.cam button,.time button,.achado,.tlc button,.campeoes button,.x{transition:border-color .12s,background-color .12s,color .12s}.bt:active:not(:disabled){transform:translateY(1px)}
main:focus{outline:0}
.toasts.lado{left:8px;top:auto;bottom:8px;transform:none;width:min(336px,calc(100vw - 16px))}
main{overflow:auto;container:tela/inline-size;overscroll-behavior:contain;padding:16px 20px 28px;scrollbar-width:thin;scrollbar-color:var(--ouro2) transparent}
.lin{display:flex;align-items:center;gap:10px}.entre{justify-content:space-between}.quebra{flex-wrap:wrap}
.cresce{flex:1;min-width:0}
.fraco{color:var(--fraco)}.verde{color:var(--verde)}.ruim{color:var(--ruim)}.ouro{color:var(--ouro)}.peq{font-size:12.5px}
.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.q-l{color:var(--l)}.q-e{color:var(--e)}.q-b{color:var(--b)}
.passo{background:var(--fundo2);border:1px solid var(--ouro2);padding:12px;margin:12px 0}
.passo .tit{font-size:26px;color:var(--texto)}
.ic{width:32px;height:32px;flex:none;background-repeat:no-repeat;display:inline-block;outline:1px solid var(--linha)}
.ret{width:42px;height:42px;flex:none;border:1px solid var(--linha);background:#0e1730}
.it{width:40px;height:40px;flex:none;background:#0e1730;border:1px solid var(--linha);padding:3px}
.it.q-l{border-color:var(--l)}.it.q-e{border-color:var(--e)}.it.q-b{border-color:var(--b)}
.lista{list-style:none;padding:0}
.lista>li{padding:9px 0;border-top:1px solid var(--linha)}
.lista>li:first-child{border-top:0}
.aviso{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--linha)}
.aviso:first-of-type{border-top:0}
.aviso b{font-weight:600}
.bt{border:1px solid var(--ouro2);background:var(--fundo2);padding:6px 12px;font:19px/1.1 var(--t);color:var(--ouro);white-space:nowrap}
.bt:hover:not(:disabled){border-color:var(--ouro);color:#fff}
.bt.cheio{background:var(--ouro);color:#14203a}
.bt.cheio:hover{background:#f3cb78;color:#14203a}
.bt[aria-pressed=true]{background:var(--verde);border-color:var(--verde);color:#0d2a22}
.estrela{border:0;background:none;font-size:20px;line-height:1;padding:6px;color:var(--fraco)}
.estrela[aria-pressed=true]{color:var(--ouro)}
input[type=text],input[type=search],input[type=number],select,textarea{background:#0e1730;border:1px solid var(--linha);padding:7px 9px;border-radius:0;min-width:0}
textarea{width:100%;min-height:62px;resize:vertical}
input::placeholder,textarea::placeholder{color:#8794b3}
label.cfg{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid var(--linha)}
label.cfg small{display:block;color:var(--fraco)}
input[type=range]{width:min(200px,34vw);accent-color:var(--ouro)}label.cfg .num{min-width:52px;text-align:right}
input[type=checkbox]{width:20px;height:20px;accent-color:var(--verde);flex:none}
.cam{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
.cam button{border:1px solid var(--linha);background:var(--fundo2);padding:9px;text-align:left}
.cam button:hover{border-color:var(--ouro)}
.cam button[aria-pressed=true]{border-color:var(--verde);box-shadow:inset 0 0 0 1px var(--verde)}
.cam .tit{font-size:20px;display:block;color:var(--texto)}
.campeoes{display:flex;flex-wrap:wrap;gap:4px}
.campeoes button{padding:0;border:2px solid transparent;background:none;line-height:0}
.campeoes button[aria-pressed=true]{border-color:var(--verde)}
.campeoes button:hover{border-color:var(--ouro)}
.faixas{display:flex;flex-wrap:wrap;gap:4px}.faixas .bt[aria-pressed=true]{background:var(--verde);border-color:var(--verde);color:#0d2a22}.faixas small{font-size:inherit;opacity:.8}.selo{display:inline-block;font-size:14px;margin-top:2px}.seven{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.peca{position:relative;line-height:0}.peca b,.peca i{position:absolute;line-height:1;font-style:normal;font-size:14px;text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000,0 -1px 0 #000}.peca b{left:2px;top:2px;color:var(--ouro)}.peca i{right:2px;bottom:2px;color:#fff}
.set{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 14px}
.feito{opacity:.55}
.pt{font:20px/1 var(--t);color:var(--ouro);min-width:44px;text-align:right}
table{border-collapse:collapse;width:100%}
th{font-weight:600;color:var(--fraco);text-align:left;font-size:12.5px}
td,th{padding:6px 8px 6px 0;border-bottom:1px solid var(--linha);vertical-align:top}
tr.aqui td{background:#4be0ae1f}
kbd{font:18px/1 var(--t);border:1px solid var(--linha);padding:2px 7px;color:var(--ouro);background:#0e1730}
ul.pontos{padding-left:18px}ul.pontos li{margin:5px 0}
.barra{height:8px;background:#0e1730;border:1px solid var(--linha);margin-top:6px}.barra i{display:block;height:100%;background:var(--verde)}
.toasts{position:fixed;top:70px;left:50%;transform:translateX(-50%);display:grid;gap:8px;z-index:5;width:min(360px,calc(100vw - 24px))}
.toast{display:flex;gap:10px;align-items:center;background:var(--fundo);border:2px solid var(--ouro);padding:8px;animation:cai .22s ease-out}
.toast .it{width:48px;height:48px}
.toast .tit{font-size:21px}
@keyframes cai{from{transform:translateY(-12px);opacity:0}}
.marca{position:fixed;z-index:2;pointer-events:none;border:3px solid var(--verde)}
.marca b{position:absolute;top:-3px;left:-3px;min-width:16px;height:16px;padding:0 3px;background:var(--verde);color:#0d2a22;font:16px/16px var(--t);text-align:center;box-shadow:1px 1px 0 1px #0b1222}
.marca.dep{border-color:var(--ouro)}.marca.dep b{background:var(--ouro)}
.faixa{max-width:calc(100vw - 20px);overflow:hidden;text-overflow:ellipsis;position:fixed;z-index:2;pointer-events:none;background:var(--fundo);border:1px solid var(--verde);padding:3px 10px;font:19px/1.2 var(--t);color:var(--verde);white-space:nowrap}
.tira{position:fixed;z-index:3;display:flex;gap:6px;align-items:center}
.tira.baixo{left:50%;bottom:6px;transform:translateX(-50%);background:var(--fundo);border:1px solid var(--ouro2);padding:5px;max-width:calc(100vw - 12px);overflow-x:auto}
.quem{display:flex;align-items:center;gap:4px;height:42px;padding:3px;border:1px solid var(--linha);background:var(--fundo2);flex:none}
.quem:hover,.quem:focus-visible{border-color:var(--ouro)}
.quem .ret{width:34px;height:34px}.quem{position:relative}.so-dele{position:absolute;left:0;right:0;bottom:0;padding:1px 0;background:var(--ouro);color:var(--fundo);font-size:12px;line-height:13px;text-align:center}.so-dele~.conta{align-self:flex-start;height:21px;line-height:21px;font-size:20px}.so-dele~.conta.ok{font-size:16px}.conta{min-width:26px;text-align:center;font:24px/1 var(--t);color:var(--ouro)}.conta.ok{color:var(--verde);font-family:inherit;font-size:18px}.conta.fraco{color:var(--fraco)}
.tira .bt{height:42px;flex:none}.modo{min-width:74px}.seg{display:flex;flex:none}.seg .bt+.bt{margin-left:-1px}.seg .bt[aria-pressed=true]{background:var(--verde);border-color:var(--verde);color:#0d2a22}.cartao select{max-width:200px}
.sts{--st:clamp(15px,.7vw + 7px,20px);position:fixed;z-index:1;display:grid;grid-template-columns:repeat(2,minmax(max-content,1fr));gap:2px;padding:3px;background:#0b1222e6;border:2px solid var(--ouro2);box-shadow:0 0 0 2px #0b1222;color:#fff;font:var(--st)/1 var(--t);white-space:nowrap;cursor:pointer;touch-action:none}.sts.larga{grid-template-columns:repeat(4,minmax(max-content,1fr))}.sts[hidden]{display:none}.sts:hover,.sts:focus-visible{border-color:var(--ouro)}.sts span{display:flex;align-items:center;gap:4px;padding:3px 6px 3px 4px;background:#1b2a49b3}.sts img{width:calc(var(--st) - 2px);height:calc(var(--st) - 2px);image-rendering:pixelated;pointer-events:none}.sts b{font-weight:400}.sts b.verde{color:var(--verde)}.sts b.ruim{color:var(--ruim)}
.apoie{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}.apoie .cresce{flex:1 1 240px;display:grid;gap:12px}.apoie .qr{flex:none;width:min(230px,100%);background:#fff;border:2px solid var(--ouro2);line-height:0}.apoie svg{width:100%;height:auto}.apoie a.bt{text-decoration:none}
.xph{position:fixed;z-index:1;display:flex;align-items:center;gap:7px;height:28px;padding:2px 9px 2px 3px;background:#0b1222d9;border:1px solid var(--ouro2);color:var(--fraco);font:18px/1 var(--t);white-space:nowrap;cursor:pointer;touch-action:none}.xph[hidden]{display:none}@media(max-width:560px){.xph{max-width:calc(100vw - 76px);height:auto;min-height:28px;flex-wrap:wrap;white-space:normal;row-gap:2px}}.xph:hover,.xph:focus-visible{border-color:var(--ouro)}.xph .ret{width:22px;height:22px;border:0;pointer-events:none}.xph b{font-weight:400;font-size:20px;color:var(--verde)}.ouh{padding-left:8px}.ouh b{color:var(--ouro)}.moeda{flex:none;width:12px;height:12px;background:#f0b93a;border:2px solid #8a5a12;box-shadow:inset 2px 2px 0 #ffe08a;pointer-events:none}
:host([solta]) *{pointer-events:none!important}:host([solta]) :is(.toasts,.festa,.bolha,.xph,.sts){opacity:.25;transition:opacity .15s .15s}.dica:not(.presa){pointer-events:none}.pino{pointer-events:none;box-sizing:border-box;position:fixed;z-index:2;width:22px;height:22px;padding:0;border:2px solid var(--ouro2);background:#0b1222;line-height:0}
.pino .ret{width:18px;height:18px;border:0}.pino.eu{border-color:var(--verde);z-index:3}.pino i{position:absolute;right:-3px;top:-10px;padding:0 3px;background:#0b1222;color:var(--ouro);font:15px/14px var(--t)}
.pino b,.tirar b{position:absolute;top:-9px;left:-9px;min-width:17px;height:17px;background:var(--verde);color:#0d2a22;font:16px/17px var(--t);text-align:center}
.tirar{position:fixed;z-index:2;pointer-events:none;border:2px solid var(--ruim)}.tirar b{top:-2px;left:-2px;background:var(--ruim);color:#3a0f08}
.dica .num{white-space:normal}.dica{position:fixed;z-index:4;width:min(400px,calc(100vw - 16px));max-height:calc(100vh - 8px);overflow:hidden auto;background:var(--fundo);border:2px solid var(--ouro);padding:10px 12px;box-shadow:0 10px 30px #000a}
.dica .ret{width:30px;height:30px}.dica>p{margin-top:8px}
.mi{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.mi+.mi{border-top:1px solid var(--linha)}
div.cfg{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid var(--linha)}div.cfg small,.campo small{display:block;color:var(--fraco)}div.cfg .num{min-width:46px;text-align:right}div.cfg .largo{min-width:92px}.fimDir{justify-content:flex-end}
.campo{display:grid;gap:6px;padding:9px 0;border-top:1px solid var(--linha)}
.cam.dois{grid-template-columns:1fr 1fr}
details summary{cursor:pointer;padding:9px 0;color:var(--fraco)}
.dica.curta{width:min(300px,calc(100vw - 16px))}.dica.curta .porque{display:none}
.dica.larga{width:min(520px,calc(100vw - 16px))}.dica.larga .x{margin:-6px -6px -6px 0}
.bloco{padding:8px 0;border-top:1px solid var(--linha);margin-top:8px}
.troca{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.troca+.troca{border-top:1px solid var(--linha)}
.numero{font:20px/40px var(--t);color:var(--verde);min-width:12px;text-align:center}
.par{display:flex;align-items:center;gap:5px;flex:none}.par .it{display:block}.sai{position:relative;opacity:.8}.sai:after{content:"";position:absolute;inset:0;background:linear-gradient(to top right,#0000 46%,var(--ruim) 46% 54%,#0000 54%)}.seta{color:var(--verde);font-size:18px}
.vago{width:40px;height:40px;display:grid;place-items:center;border:1px dashed var(--fraco);color:var(--fraco);font-size:11px}
.edicao{position:fixed;inset:0;z-index:6;background:#0b122266}
.caixa{position:fixed;border:2px dashed var(--ouro);background:#e2b2541f;cursor:move;touch-action:none;user-select:none}.caixa:hover,.caixa:focus{border-color:var(--verde);border-style:solid;outline:0;z-index:1}
.ed{position:absolute;left:-2px;top:-2px;display:flex;align-items:center;gap:6px;padding:3px 6px;background:var(--fundo);border:1px solid var(--ouro2);white-space:nowrap}.ed .bt{padding:2px 9px}.ed .tit{font-size:19px}
.dir .ed{left:auto;right:-2px}.curta .ed{top:auto;bottom:100%}.curta.alta .ed{bottom:auto;top:100%}
.barraEd{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:2;display:grid;gap:10px;max-width:min(560px,calc(100vw - 24px));padding:12px 16px;background:var(--fundo);border:2px solid var(--ouro)}.barraEd .tit{font-size:24px}
.cartao{padding:12px 0;border-top:1px solid var(--linha)}
.raiz[data-cor=azul]{--ouro:#7fc8ff;--ouro2:#3d6d9c}.raiz[data-cor=lilas]{--ouro:#cbabff;--ouro2:#6a5499}.raiz[data-cor=coral]{--ouro:#ff9f86;--ouro2:#96543f}
.time{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}.time button{display:flex;align-items:center;gap:9px;padding:7px;border:1px solid var(--linha);background:var(--fundo2);text-align:left;min-width:0}.time button:hover{border-color:var(--ouro)}.time .parado{border-color:var(--ruim)}.time .cresce>span{display:block}.time .cresce>.lin{display:flex}.corta{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.passo.novo{margin-top:0;border-color:var(--verde)}
.placar{display:flex;gap:30px;margin-bottom:8px}.placar b{display:block;font:52px/.9 var(--t);color:var(--l)}
.atr{position:fixed;z-index:1;pointer-events:none;font:17px/19px var(--t);color:var(--texto)}.atrc,.atrn{display:flex;justify-content:space-between;gap:8px;white-space:nowrap;overflow:hidden}.atrc{height:24px;align-items:center;color:var(--ouro);font-size:19px;border-bottom:1px solid var(--linha)}.atrc b{font-weight:400;overflow:hidden;text-overflow:ellipsis}.atrc button{pointer-events:auto;flex:none;height:22px;padding:0 8px;border:1px solid var(--ouro2);background:var(--fundo2);color:var(--ouro);font:17px/1 var(--t)}.atrs{flex:none;font-size:17px;color:var(--fraco)}.atrg{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}.atrg>div{display:flex;gap:5px;height:19px;white-space:nowrap;min-width:0}.atrg span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:var(--fraco)}.atrg b,.atrg i,.atrn b{font-weight:400;font-style:normal}.atrg.velho b{color:var(--fraco)}.atrn{height:22px;align-items:center;color:var(--fraco)}.atr .verde{color:var(--verde)}.atr .ruim{color:var(--ruim)}
.toasts.lado,.festa.mini{pointer-events:none}.toasts.lado button,.festa.mini button{pointer-events:auto}.festa.mini.naMoch .conselho,.festa.mini.naMoch .acoes{display:none}.dica .pe{position:sticky;bottom:-10px;margin:8px -12px -10px;padding:9px 12px 10px;background:var(--fundo);border-top:1px solid var(--linha)}.loja{position:fixed;z-index:2;pointer-events:none;border:2px solid #ffd76b}.loja.ver{border-color:#8fd0ff;border-style:dashed}.loja b,.ch{position:absolute;right:-3px;bottom:-3px;min-width:17px;height:17px;background:#ffd76b;color:#33240a;font:17px/17px var(--t);text-align:center}.loja.ver b,.ch.ver{background:#8fd0ff;color:#0b2338}
.legenda{display:flex;align-items:center;gap:6px;font:19px/1 var(--t);white-space:nowrap}.legenda .ch{position:static}.tira.loj{gap:14px}
.festa{--sobe:46px;position:fixed;z-index:7;isolation:isolate;left:50%;top:max(12px,min(80px,calc(50vh - 210px)));width:min(440px,calc(100vw - 20px));margin-left:calc(min(440px,100vw - 20px)/-2);padding:0 28px 24px;color:#efe6d4;text-align:center}
.festa::before{content:"";position:absolute;inset:var(--sobe) 0 0;z-index:-1;border:1px solid #0000;border-image:url(/ui/kit/frame.png) 26 fill/26px round;filter:drop-shadow(0 12px 16px #0009);animation:abre .42s .1s cubic-bezier(.16,1,.3,1) backwards}
.raios{position:absolute;z-index:-2;left:50%;top:48px;width:448px;height:448px;margin:-224px 0 0 -224px;image-rendering:pixelated;pointer-events:none}.palco{display:flex;justify-content:center;margin-bottom:12px;animation:cai .38s cubic-bezier(.16,1,.3,1)}
.cam button{align-self:stretch;display:flex;flex-direction:column;justify-content:flex-start}.festa ::selection{background:#f0d68c;color:#14203a}.festa>.x{position:absolute;right:14px;top:calc(var(--sobe) + 12px);z-index:1;color:#efe6d4}
.vaga{--k:2;position:relative;width:calc(48px*var(--k));height:calc(48px*var(--k));background:#141c2a;line-height:0;flex:none}.vaga:after{content:"";position:absolute;inset:0;border:calc(8px*var(--k)) solid #0000;border-image:url(/ui/items/legendary.png) 8 stretch;image-rendering:pixelated}.vaga.m-e:after{border-image-source:url(/ui/items/epic.png)}
.vaga img{position:absolute;left:calc(8px*var(--k));top:calc(8px*var(--k));width:calc(32px*var(--k));height:calc(32px*var(--k))}.palco .vaga img{animation:revela .5s .16s steps(5) backwards}
.lt{position:absolute;z-index:1;left:calc(5px*var(--k));top:calc(3px*var(--k));font:calc(20px*var(--k))/1 var(--t);color:#d4cfc4;text-shadow:0 1px 2px #000,0 0 3px #000}.lt-D{color:#9a8f80}.lt-B{color:#7fd0ff}.lt-A{color:#c79bff}.lt-S{color:#ff8a5c}
.dados{min-width:0;animation:chega .3s .22s cubic-bezier(.16,1,.3,1) backwards}.nome{font:36px/1 var(--t);color:#f0a84a;overflow-wrap:anywhere;text-wrap:balance}.r-e .nome{color:#c79bff}.r-s .nome{color:#ff8a5c}.origem{font:19px/1.15 var(--t);color:#b9b3a6;margin-top:5px;text-wrap:balance}
.conselho{display:flex;gap:12px;align-items:center;margin:14px 0 16px;padding:10px 12px;background:#0d1628;border:2px solid #2c3d63;text-align:left}.conselho .ret{width:42px;height:42px;border:0;flex:none}.conselho .cresce{min-width:0}.conselho b{font:400 22px/1.1 var(--t)}.conselho .peq{font-size:14px;color:#d8d2c5}.v-ponha b{color:#5fe3b8}.ganhou{flex:none;text-align:right;font:17px/1 var(--t);color:#b9b3a6}.ganhou b,.conselho .ganhou b{display:block;font:34px/1 var(--t)}.acoes{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.festa .bt{height:36px;padding:0 16px 2px;border:1px solid #0000;border-image:url(/ui/kit/btn.png) 10 fill/10px round;background:none;font:20px/1 var(--t);color:#efe6d4}.festa .bt:hover{filter:brightness(1.2)}.festa .bt:active{transform:translateY(1px)}.festa .bt.cheio{border-image-source:url(/ui/kit/btn-primary.png);color:#081410}
.festa.mini{--sobe:0px;left:8px;top:auto;bottom:8px;margin:0;width:min(380px,calc(100vw - 16px));display:grid;grid-template-columns:48px 1fr;gap:14px;padding:18px 20px 16px 18px;text-align:left}.mini .palco{margin:0;display:block}.mini .vaga{--k:1}.mini .nome{font-size:26px;padding-right:22px}.mini .conselho{margin:8px 0 10px;padding:7px 9px;gap:9px}.mini .ganhou b{font-size:26px!important}.mini .acoes{justify-content:flex-start}
.grade{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:12px 0 16px}.mini .grade{justify-content:flex-start}.grade .vaga{--k:1}
@media (max-height:480px){.festa:not(.mini){top:4px}.festa .conselho{margin:8px 0 10px}}
@keyframes abre{from{clip-path:inset(0 40% 60%)}to{clip-path:inset(0 0 0)}}@keyframes cai{from{transform:translateY(-34px) scale(1.25)}60%{transform:translateY(4px)}}@keyframes chega{from{opacity:0;transform:translateY(6px)}}@keyframes revela{from{filter:brightness(0) invert(1)}to{filter:brightness(1) invert(0)}}
.guia{padding:9px 11px;background:#0e1730;border:1px solid var(--linha)}.tl{display:grid;gap:4px}.tlr{display:grid;grid-template-columns:46px 1fr;background:#0e1730}.tlk{display:grid;place-items:center;font:400 32px/1 var(--t);color:#14203a}.kS{background:#ff9d6b}.kA{background:#f2c960}.kB{background:#a9d46b}.kC{background:#76c3e0}.kD{background:#98a5c4}.tlc{display:flex;flex-wrap:wrap;gap:4px;padding:6px}.tlc button{width:68px;padding:3px 0;border:1px solid #0000;background:none;font-size:12px;line-height:1.15;color:var(--fraco)}.tlc .ret{display:block;margin:0 auto 3px}.tlc button:hover{background:var(--fundo2);color:var(--texto)}.tlc .meu .ret{border-color:var(--verde);box-shadow:0 0 0 1px var(--verde)}.tlc button[aria-pressed=true]{border-color:var(--ouro);color:var(--texto)}.tld{margin-bottom:12px}.tld p{margin-top:6px}
.puxa{position:absolute;z-index:2;touch-action:none}.puxa-d{right:-6px;top:40px;bottom:18px;width:9px;cursor:ew-resize}.puxa-b{bottom:-6px;left:0;right:18px;height:9px;cursor:ns-resize}.puxa-c{right:-2px;bottom:-2px;width:18px;height:18px;cursor:nwse-resize;background:linear-gradient(135deg,#0000 50%,var(--ouro2) 0)}.puxa-c:hover,.puxa-c:focus-visible{background:linear-gradient(135deg,#0000 50%,var(--ouro) 0)}
.melhor{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-top:10px}.nomeZ{font:400 27px/1.1 var(--t);color:var(--ouro)}.melhor .num{font:22px/1.1 var(--t);color:var(--texto);white-space:nowrap}
.gm{width:16px;flex:none;text-align:center;color:var(--ouro)}details .gm{color:var(--verde)}.gl li:first-child{background:var(--fundo2);border:1px solid var(--ouro2);padding:10px}.guia .barra{margin:8px 0}.sess{margin:8px 0}.sess .num,.sess .num *{white-space:normal}.sess .bt{margin:5px 0 9px}.fixa{border-left:2px solid var(--ouro2);padding:3px 0 3px 9px;margin:6px 0}.zonas{display:grid;gap:5px;margin:10px 0}.zl{display:grid;grid-template-columns:minmax(96px,150px) 1fr minmax(96px,auto);gap:10px;align-items:center;color:var(--fraco)}.zl small{color:var(--texto);font-size:12px}.zl small.ruim{color:var(--ruim)}.zl .num{text-align:right;white-space:nowrap}.zl.top{color:var(--texto)}.trilho{display:block;height:8px;background:#0e1730}.trilho i{display:block;height:100%;background:#4d638f}.top .trilho i{background:var(--verde)}.morre .trilho i{background:#7a4a4a}
@container tela (min-width:680px){.time{grid-template-columns:repeat(4,1fr)}.set{grid-template-columns:repeat(3,1fr)}}@container tela (max-width:430px){div.cfg,label.cfg,.passo>.lin{flex-wrap:wrap}.cam,.cam.dois,.set{grid-template-columns:1fr}.zl{grid-template-columns:1fr auto}.zl .trilho{grid-row:2;grid-column:1/3}}@container tela (max-width:340px){.time{grid-template-columns:1fr}}
@container painel (max-width:620px){nav{width:46px}nav button{justify-content:center;padding:5px 0;gap:0}nav button span{font-size:0}.gt{height:1px;padding:0;margin:5px 9px;background:var(--linha);font-size:0}.grupo:first-child .gt{display:none}main{padding:14px 14px 24px}}@container painel (max-width:470px){.topo small span{display:none}}
.faltam{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px 14px;margin:10px 0}.fi{display:flex;gap:9px;align-items:center;min-width:0}.fi>div{min-width:0}.outras{margin-top:6px}.outras b{font-weight:600;color:var(--texto)}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*{transition:none!important}.toast,.festa::before,.palco,.dados,.palco .vaga img{animation:none!important}}
`;
var SENT_ICONE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABBUlEQVR4nO3ZMQrCQBQE0NkhB7AIgo2HsBALDyGWFnZewsIihZews7AUC49gIRaeQSzFwgMI2khIkaAhP4Zh91WfsPsT2GGzIUAQVOJgJG51X2XG3x9Xk3sT4ghxzio20XJSau5zvknrKnGSXwFCnKsjNoPRMPf6cXcwjxMhjhAXWTXKxmbVyY/QbPQ9Tt6tACGOEEeII8RFVo2yu0p2tykaY4UQR4hzVSaH47QBvyNUFKfzuo88vekprcNH/YffEYp/iE0RqzgR4ghxzqpR2IV8jVBUR9P97oJ/IcQR4ghxhDhCnLN6eSXjdqm5i+0trcNZyNsfHEnJ2NQRJ0Icm36AIECz3l2LS2gsw/9lAAAAAElFTkSuQmCC';
