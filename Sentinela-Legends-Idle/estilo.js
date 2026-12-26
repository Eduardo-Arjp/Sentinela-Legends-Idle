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
h2{font-size:26px}h3{font-size:21px;margin:18px 0 8px}h3:first-child{margin-top:0}
img,.ic{image-rendering:pixelated}
.bolha{position:fixed;width:46px;height:46px;border:2px solid var(--ouro);background:var(--fundo);padding:4px;touch-action:none;z-index:3;box-shadow:0 0 0 2px #0b1222}
.bolha img{width:100%;height:100%;display:block;pointer-events:none}
.bolha:hover{background:var(--fundo2)}
.bolha b{position:absolute;top:-9px;right:-9px;min-width:20px;height:20px;padding:0 5px;background:#c4392f;color:#fff;font:16px/20px var(--t);text-align:center}
.painel{position:fixed;z-index:4;width:min(660px,calc(100vw - 16px));height:min(620px,calc(100vh - 16px));display:grid;grid-template:auto 1fr/128px 1fr;background:var(--fundo);border:2px solid var(--ouro2);box-shadow:0 0 0 2px #0b1222,0 14px 40px #0009}
.topo{grid-column:1/3;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 12px;border-bottom:1px solid var(--linha);cursor:move;touch-action:none;user-select:none}
.topo h2{flex:1}.topo small{color:var(--fraco);display:flex;align-items:center;gap:7px}.topo small .ret{width:26px;height:26px}
.x{width:32px;height:32px;border:0;background:none;font:26px/1 var(--t);color:var(--ouro)}
.x:hover{color:#fff}
nav{border-right:1px solid var(--linha);padding:8px 0;overflow:auto}
nav button{display:flex;align-items:center;gap:8px;width:100%;padding:6px 10px;border:0;background:none;text-align:left;font:20px/1.1 var(--t);color:var(--fraco)}
nav button:hover{color:var(--texto);background:var(--fundo2)}
nav button[aria-current=page]{color:#14203a;background:var(--ouro)}nav{scrollbar-width:none;overflow-x:hidden}nav button.sep{border-top:1px solid var(--linha);margin-top:6px;padding-top:9px}@media (max-height:560px){nav button{padding:3px 10px}nav button.sep{margin-top:3px;padding-top:5px}}.fig{width:24px;height:24px;flex:none;object-fit:contain;opacity:.75}nav button:hover .fig,nav button[aria-current=page] .fig{opacity:1}nav button[aria-current=page] .fig{filter:brightness(0) opacity(.8)}
main:focus{outline:0}
.toasts.lado{left:8px;top:auto;bottom:8px;transform:none;width:min(336px,calc(100vw - 16px))}
main{overflow:auto;padding:14px 16px 24px;scrollbar-width:thin;scrollbar-color:var(--ouro2) transparent}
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
input[type=text],input[type=number],select,textarea{background:#0e1730;border:1px solid var(--linha);padding:7px 9px;border-radius:0;min-width:0}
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
.faixa{position:fixed;z-index:2;pointer-events:none;background:var(--fundo);border:1px solid var(--verde);padding:3px 10px;font:19px/1.2 var(--t);color:var(--verde);white-space:nowrap}
.tira{position:fixed;z-index:3;display:flex;gap:6px;align-items:center}
.tira.baixo{left:50%;bottom:6px;transform:translateX(-50%);background:var(--fundo);border:1px solid var(--ouro2);padding:5px;max-width:calc(100vw - 12px);overflow-x:auto}
.quem{display:flex;align-items:center;gap:4px;height:42px;padding:3px;border:1px solid var(--linha);background:var(--fundo2);flex:none}
.quem:hover,.quem:focus-visible{border-color:var(--ouro)}
.quem .ret{width:34px;height:34px}.conta{min-width:26px;text-align:center;font:24px/1 var(--t);color:var(--ouro)}.conta.ok{color:var(--verde);font-family:inherit;font-size:18px}.conta.fraco{color:var(--fraco)}
.tira .bt{height:42px;flex:none}.modo{min-width:74px}.seg{display:flex;flex:none}.seg .bt+.bt{margin-left:-1px}.seg .bt[aria-pressed=true]{background:var(--verde);border-color:var(--verde);color:#0d2a22}.cartao select{max-width:200px}
.xph{position:fixed;z-index:1;display:flex;align-items:center;gap:7px;height:28px;padding:2px 9px 2px 3px;background:#0b1222d9;border:1px solid var(--ouro2);color:var(--fraco);font:18px/1 var(--t);white-space:nowrap;cursor:pointer;touch-action:none}.xph[hidden]{display:none}.xph:hover,.xph:focus-visible{border-color:var(--ouro)}.xph .ret{width:22px;height:22px;border:0;pointer-events:none}.xph b{font-weight:400;font-size:20px;color:var(--verde)}
:host([solta]) *{pointer-events:none!important}:host([solta]) :is(.toasts,.festa,.bolha,.xph){opacity:.25;transition:opacity .15s .15s}.dica:not(.presa){pointer-events:none}.pino{pointer-events:none;box-sizing:border-box;position:fixed;z-index:2;width:22px;height:22px;padding:0;border:2px solid var(--ouro2);background:#0b1222;line-height:0}
.pino .ret{width:18px;height:18px;border:0}.pino.eu{border-color:var(--verde);z-index:3}.pino i{position:absolute;right:-3px;top:-10px;padding:0 3px;background:#0b1222;color:var(--ouro);font:15px/14px var(--t)}
.pino b,.tirar b{position:absolute;top:-9px;left:-9px;min-width:17px;height:17px;background:var(--verde);color:#0d2a22;font:16px/17px var(--t);text-align:center}
.tirar{position:fixed;z-index:2;pointer-events:none;border:2px solid var(--ruim)}.tirar b{top:-2px;left:-2px;background:var(--ruim);color:#3a0f08}
.dica{position:fixed;z-index:4;width:min(360px,calc(100vw - 16px));max-height:calc(100vh - 8px);overflow:auto;background:var(--fundo);border:2px solid var(--ouro);padding:10px 12px;box-shadow:0 10px 30px #000a}
.dica .ret{width:30px;height:30px}.dica>p{margin-top:8px}
.mi{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.mi+.mi{border-top:1px solid var(--linha)}
div.cfg{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 0;border-top:1px solid var(--linha)}div.cfg small,.campo small{display:block;color:var(--fraco)}div.cfg .num{min-width:46px;text-align:right}div.cfg .largo{min-width:92px}.fimDir{justify-content:flex-end}
.campo{display:grid;gap:6px;padding:9px 0;border-top:1px solid var(--linha)}
.cam.dois{grid-template-columns:1fr 1fr}
details summary{cursor:pointer;padding:9px 0;color:var(--fraco)}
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
.loja{position:fixed;z-index:2;pointer-events:none;border:2px solid #ffd76b}.loja.ver{border-color:#8fd0ff;border-style:dashed}.loja b,.ch{position:absolute;right:-3px;bottom:-3px;min-width:17px;height:17px;background:#ffd76b;color:#33240a;font:17px/17px var(--t);text-align:center}.loja.ver b,.ch.ver{background:#8fd0ff;color:#0b2338}
.legenda{display:flex;align-items:center;gap:6px;font:19px/1 var(--t);white-space:nowrap}.legenda .ch{position:static}.tira.loj{gap:14px}
.festa{--r:var(--l);position:fixed;z-index:7;left:50%;top:max(12px,min(92px,calc(50vh - 200px)));width:min(516px,calc(100vw - 20px));margin-left:calc(min(516px,100vw - 20px)/-2);display:grid;grid-template-columns:148px 1fr;gap:16px;align-items:center;padding:18px 18px 18px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--r) 22%,var(--fundo)),var(--fundo) 62%);border:2px solid var(--r);box-shadow:0 0 0 2px #0b1222,inset 0 0 0 2px #0b122288,0 18px 50px #000b;animation:festa .42s cubic-bezier(.2,1.5,.4,1)}
.festa.r-e{--r:var(--e)}.festa.r-s{--r:#ff6d5e}.festa>.x{position:absolute;right:4px;top:4px;z-index:1}
.premio{position:relative;width:148px;height:148px;display:grid;place-items:center}.premio>img{position:relative;width:96px;height:96px;padding:8px;background:#0e1730;border:3px solid var(--r);box-shadow:0 0 0 2px #0b1222,0 0 26px color-mix(in srgb,var(--r) 60%,#0000);animation:cairam .5s .08s cubic-bezier(.3,1.6,.5,1) backwards}
.raios{position:absolute;inset:-14px;background:repeating-conic-gradient(color-mix(in srgb,var(--r) 70%,#0000) 0 10deg,#0000 10deg 30deg);-webkit-mask:radial-gradient(#000 40%,#0000 71%);mask:radial-gradient(#000 40%,#0000 71%);animation:gira 22s linear infinite}
.letra{position:absolute;right:16px;bottom:14px;min-width:34px;height:34px;padding:0 6px;background:var(--r);color:#1d1204;font:34px/34px var(--t);text-align:center;box-shadow:0 0 0 2px #0b1222;animation:letra .3s .5s backwards}
.faisca{position:absolute;left:50%;top:50%;width:0;height:0}.faisca:after{content:"";position:absolute;width:7px;height:7px;margin:-3px;background:var(--r);opacity:0;animation:voa .75s .18s steps(9);animation-delay:inherit}
.dados{min-width:0;display:grid;gap:9px}.quemFoi{display:flex;align-items:center;gap:7px;color:var(--fraco);padding-right:26px}.quemFoi .ret{width:24px;height:24px}
.nome{font:36px/.95 var(--t);color:var(--r);overflow-wrap:anywhere}.conselho{display:flex;gap:9px;align-items:center;padding:8px 10px;background:#0b122299;border:1px solid var(--linha)}.conselho .ret{width:36px;height:36px}.v-ponha{border-color:var(--verde)}.v-ponha b{color:var(--verde)}
.festa.mini{left:8px;top:auto;bottom:8px;margin:0;width:min(372px,calc(100vw - 16px));grid-template-columns:76px 1fr;gap:12px;padding:10px 12px}.mini .premio{width:76px;height:76px}.mini .premio>img{width:60px;height:60px;padding:5px}.mini .letra{right:0;bottom:0;min-width:24px;height:24px;font-size:24px;line-height:24px}.mini .nome{font-size:26px}.mini .raios{inset:-6px}.mini .conselho{padding:6px 8px}
.festa.varios{grid-template-columns:1fr;padding-left:18px}.grade{display:flex;flex-wrap:wrap;gap:6px}.vaga{position:relative;line-height:0}.vaga b{position:absolute;right:0;bottom:0;padding:0 4px;background:#0b1222;color:var(--l);font:17px/16px var(--t)}
@keyframes festa{from{transform:translateY(-26px) scale(.9);opacity:0}}@keyframes cairam{from{transform:translateY(-60px) scale(1.5);opacity:0}}@keyframes gira{to{transform:rotate(1turn)}}@keyframes letra{from{transform:scale(2.4);opacity:0}}@keyframes voa{0%{transform:translateX(44px);opacity:1}100%{transform:translateX(112px);opacity:0}}
[hidden]{display:none!important}
@media (max-width:560px){.painel{grid-template:auto auto 1fr/1fr}.topo{grid-column:1}nav{display:flex;border-right:0;border-bottom:1px solid var(--linha);padding:0;overflow:auto}nav button{width:auto;white-space:nowrap}nav button.sep{border-top:0;margin-top:0;padding-top:6px}.time{grid-template-columns:1fr}.cam,.set{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.toast,.festa,.premio>img,.raios,.faisca:after,.letra{animation:none!important}.faisca{display:none}}
`;
var SENT_ICONE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABBUlEQVR4nO3ZMQrCQBQE0NkhB7AIgo2HsBALDyGWFnZewsIihZews7AUC49gIRaeQSzFwgMI2khIkaAhP4Zh91WfsPsT2GGzIUAQVOJgJG51X2XG3x9Xk3sT4ghxzio20XJSau5zvknrKnGSXwFCnKsjNoPRMPf6cXcwjxMhjhAXWTXKxmbVyY/QbPQ9Tt6tACGOEEeII8RFVo2yu0p2tykaY4UQR4hzVSaH47QBvyNUFKfzuo88vekprcNH/YffEYp/iE0RqzgR4ghxzqpR2IV8jVBUR9P97oJ/IcQR4ghxhDhCnLN6eSXjdqm5i+0trcNZyNsfHEnJ2NQRJ0Icm36AIECz3l2LS2gsw/9lAAAAAElFTkSuQmCC';
