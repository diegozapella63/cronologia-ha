/* CronologIA · Lit (BSD-3), Lucide icons (ISC), Barlow & Barlow Condensed (OFL) */
window.litDisableBundleWarning=true;
(()=>{(()=>{if(typeof window>"u"||window.__selectSheet)return;let s=window.__selectSheet={theme:null,icon:null,isOpen:()=>!!e},e=null,t=8,a=0,o=null,i=`
select:not([multiple]){pointer-events:none}
.ss-wrap{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;font-family:var(--ss-font);-webkit-tap-highlight-color:transparent}
dialog.ss-wrap{width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:visible}
dialog.ss-wrap:modal{overscroll-behavior:contain}
dialog.ss-wrap::backdrop{background:transparent;overflow:hidden;overscroll-behavior:contain}
.ss-back{position:absolute;inset:0;background:var(--ss-scrim);opacity:0;transition:opacity .18s}
.ss-sheet{position:relative;box-sizing:border-box;width:100%;max-width:560px;max-height:min(72vh,640px);max-height:min(72dvh,640px);display:flex;flex-direction:column;background:var(--ss-bg);color:var(--ss-fg);border-radius:28px 28px 0 0;box-shadow:0 -8px 32px rgba(0,0,0,.25);transform:translateY(100%);transition:transform .2s cubic-bezier(.2,.8,.2,1);padding-bottom:env(safe-area-inset-bottom)}
.ss-wrap.out{pointer-events:none}
.ss-wrap.in .ss-back{opacity:1}
.ss-wrap.in .ss-sheet{transform:none}
.ss-grab{width:40px;height:4px;border-radius:2px;background:var(--ss-line2);margin:10px auto 2px;flex:none}
.ss-head{display:flex;align-items:center;gap:10px;padding:6px 10px 8px 16px;flex:none}
.ss-ic{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:9px;background:var(--ss-soft);color:var(--ss-a)}
.ss-ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ss-head b{flex:1;font-size:17px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ss-x{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:var(--ss-mut);display:grid;place-items:center;cursor:pointer;flex:none}
.ss-x:focus-visible{outline:2px solid var(--ss-a);outline-offset:2px}
.ss-x svg,.ss-opt svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ss-list{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 10px 12px}
.ss-busca{position:relative;flex:none;margin:0 10px 8px}
.ss-busca .ss-lupa{position:absolute;left:15px;top:50%;width:20px;height:20px;margin-top:-10px;color:var(--ss-mut);pointer-events:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ss-wrap .ss-busca input[type="search"]{box-sizing:border-box;display:block;width:100%;min-width:0;height:50px;min-height:50px;margin:0;padding:0 46px;border:1px solid color-mix(in srgb,var(--ss-fg) 22%,var(--ss-bg));border-radius:12px;background:color-mix(in srgb,var(--ss-fg) 6%,var(--ss-bg));box-shadow:none;color:var(--ss-fg);font:inherit;font-size:16px;line-height:normal;outline:none;-webkit-appearance:none;appearance:none}
.ss-wrap .ss-busca input[type="search"]::placeholder{color:var(--ss-mut);opacity:1}
.ss-wrap .ss-busca input[type="search"]:focus,.ss-wrap .ss-busca input[type="search"]:focus-visible{border-color:var(--ss-a);outline:none}
.ss-wrap .ss-busca input[type="search"]::-webkit-search-cancel-button,.ss-wrap .ss-busca input[type="search"]::-webkit-search-decoration{-webkit-appearance:none;appearance:none;display:none}
.ss-wrap .ss-limpa{position:absolute;right:7px;top:50%;width:36px;height:36px;min-height:0;margin-top:-18px;padding:0;border:0;border-radius:50%;background:transparent;box-shadow:none;color:var(--ss-mut);display:grid;place-items:center;cursor:pointer}
.ss-wrap .ss-limpa svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ss-wrap .ss-limpa[hidden],.ss-opt[hidden],.ss-group[hidden],.ss-nada[hidden]{display:none}
.ss-nada{margin:0;padding:6px 22px 16px;color:var(--ss-mut);font-size:15px}
.ss-group{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ss-mut);padding:12px 12px 4px}
.ss-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:10px 12px;border:0;border-radius:14px;background:transparent;color:inherit;font:inherit;font-size:16px;line-height:1.3;text-align:left;cursor:pointer}
.ss-opt span{flex:1;min-width:0;overflow-wrap:anywhere}
.ss-opt:focus-visible{outline:none}
html[data-foco="teclado"] .ss-opt:focus-visible{background:var(--ss-soft2)}
html:not([data-foco="teclado"]) .ss-wrap :focus-visible{outline:none}
.ss-opt.on{background:var(--ss-soft);font-weight:600}
.ss-opt.on svg{color:var(--ss-a)}
.ss-opt:not(.on) svg{visibility:hidden}
.ss-opt:disabled{opacity:.45;cursor:default}
@media (min-width:700px){.ss-wrap{align-items:center}.ss-sheet{max-width:440px;border-radius:28px;transform:translateY(16px) scale(.98);opacity:0;transition:transform .16s,opacity .16s}.ss-wrap.in .ss-sheet{opacity:1}.ss-grab{display:none}.ss-head{padding-top:14px}}
@media (prefers-reduced-motion:reduce){.ss-back,.ss-sheet{transition:none}}
@media (forced-colors:active){.ss-sheet{border:1px solid CanvasText}.ss-opt.on,.ss-opt:focus-visible{outline:2px solid Highlight}}
`,r='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',l='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',c='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',d='<svg class="ss-lupa" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',h=y=>String(y||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(),p=()=>{if(document.getElementById("ss-css"))return;let y=document.createElement("style");y.id="ss-css",y.textContent=i,(document.head||document.documentElement).appendChild(y)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",p):p();let m=y=>y.parentNode&&y.parentNode.host&&y.parentNode.nodeType===11?y.parentNode.host:y.parentNode||(y.host?y.host:null),f=y=>{let x=/rgba?\(([^)]+)\)/.exec(y||"");if(!x)return null;let A=x[1].split(/[ ,/]+/).filter(Boolean).map(Number);return{r:A[0],g:A[1],b:A[2],a:A.length>3?A[3]:1}},g=({r:y,g:x,b:A})=>(.2126*y+.7152*x+.0722*A)/255,v=(y,x)=>{let A=f(y)||(/^#([0-9a-f]{6})$/i.test(y)?{r:parseInt(y.slice(1,3),16),g:parseInt(y.slice(3,5),16),b:parseInt(y.slice(5,7),16)}:{r:100,g:160,b:240});return`rgba(${A.r},${A.g},${A.b},${x})`};function $(y){let x=getComputedStyle(y),A=he=>{for(let le of he){let j=x.getPropertyValue(le).trim();if(j)return j}return""},C=null;for(let he=y;he&&he.nodeType===1;he=m(he)){let le=f(getComputedStyle(he).backgroundColor);if(le&&le.a>.5){C=g(le)<.45;break}}C===null&&(C=!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches));let I=s.theme&&s.theme()||{};C=I.dark??C;let R=I.accent||A(["--rv-accent","--a","--accent","--cor"])||"#64b5f6",ee=I.bg||A(["--rv-surface","--surface","--card"]),me=I.fg||A(["--rv-text","--text","--fg","--ink"]),ge=I.muted||A(["--rv-muted","--muted","--mut"]);return{"--ss-bg":ee||(C?"#1b2229":"#ffffff"),"--ss-fg":me||(C?"#e8edf3":"#141a22"),"--ss-mut":ge||(C?"#9aa6b4":"#5b6573"),"--ss-line2":C?"rgba(255,255,255,.18)":"rgba(0,0,0,.14)","--ss-a":R,"--ss-soft":v(R,C?.22:.16),"--ss-soft2":C?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)","--ss-scrim":A(["--rv-scrim","--scrim"])||"rgba(0,0,0,.45)","--ss-font":x.fontFamily||"system-ui, sans-serif"}}function _(y){let x=y.getAttribute("aria-label");if(x)return x;let A=y.getRootNode(),C=y.getAttribute("aria-labelledby");if(C&&A.getElementById){let R=C.split(/\s+/).map(ee=>(A.getElementById(ee)||{}).textContent||"").join(" ").trim();if(R)return R}if(y.id&&A.querySelector){let R=A.querySelector(`label[for="${CSS.escape(y.id)}"]`);if(R)return R.textContent.trim()}let I=y.closest("label, .field");if(I){let R=I.querySelector(".flabel, .label, legend, b, span");if(R&&!R.contains(y))return R.textContent.trim()}return""}function b(y){try{let R=s.icon&&s.icon(y);if(R)return R}catch{}let x=y.getRootNode(),A=[],C=y.getAttribute("aria-labelledby");C&&x.getElementById&&C.split(/\s+/).forEach(R=>A.push(x.getElementById(R))),y.id&&x.querySelector&&A.push(x.querySelector(`label[for="${CSS.escape(y.id)}"]`));let I=y.closest("label, .field, .campo");I&&A.push(I.querySelector("label, .lbl, .flabel, .label, legend, b, span"));for(let R of A){let ee=R&&!R.contains(y)&&R.querySelector("svg");if(ee)return ee.outerHTML}return c}function S(y){let x=y.closest?y.closest("dialog"):null;if(!x||!x.open)return!1;try{return x.matches(":modal")}catch{return!0}}function M(y){if(e||!y||y.disabled||y.multiple)return;let x=S(y),A=document.createElement(x?"dialog":"div");A.className="ss-wrap";for(let[B,J]of Object.entries($(y)))A.style.setProperty(B,J);let C=_(y),I=document.createElement("div");I.className="ss-sheet",I.setAttribute("role","dialog"),I.setAttribute("aria-modal","true"),C&&I.setAttribute("aria-label",C),I.innerHTML=`<div class="ss-grab"></div><div class="ss-head"><span class="ss-ic" aria-hidden="true">${b(y)}</span><b></b><button type="button" class="ss-x" tabindex="-1" aria-label="Fechar">${r}</button></div><div class="ss-list" role="listbox"></div>`,I.querySelector(".ss-head b").textContent=C;let R=I.querySelector(".ss-list"),ee=null,me="",ge=B=>{let J=document.createElement("button");J.type="button",J.className=`ss-opt${B.selected?" on":""}`,J.setAttribute("role","option"),J.setAttribute("aria-selected",B.selected?"true":"false"),J.disabled=B.disabled,J.innerHTML=`<span></span>${l}`,J.firstChild.textContent=B.label||B.textContent,J.dataset.ssTexto=h(`${J.firstChild.textContent} ${me}`),J.addEventListener("click",()=>w(B.value)),B.selected&&(ee=J),R.appendChild(J)};for(let B of y.children)if(B.tagName==="OPTGROUP"){let J=document.createElement("div");J.className="ss-group",J.textContent=B.label,R.appendChild(J),me=B.label||"";for(let fe of B.children)fe.tagName==="OPTION"&&!fe.hidden&&ge(fe);me=""}else B.tagName==="OPTION"&&!B.hidden&&ge(B);let he=[...R.querySelectorAll(".ss-opt")],le=null;if(he.length>=t){let B=document.createElement("div");B.className="ss-busca";let J=(C?`Procurar em ${C}`:"Procurar").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");B.innerHTML=`${d}<input type="search" placeholder="Procurar" aria-label="${J}" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" class="ss-limpa" tabindex="-1" aria-label="Limpar a busca" hidden>${r}</button>`,le=B.querySelector("input");let fe=B.querySelector(".ss-limpa"),q=document.createElement("p");q.className="ss-nada",q.setAttribute("role","status"),q.textContent="Nada encontrado.",q.hidden=!0;let te=()=>{let D=h(le.value),U=D?D.split(" "):[],G=!1;for(let ce of he){let se=U.every(be=>ce.dataset.ssTexto.includes(be));ce.hidden=!se,se&&(G=!0)}for(let ce of R.querySelectorAll(".ss-group")){let se=ce.nextElementSibling,be=!1;for(;se&&!se.classList.contains("ss-group");se=se.nextElementSibling)se.hidden||(be=!0);ce.hidden=!be}q.hidden=G,fe.hidden=!le.value,R.scrollTop=0};le.addEventListener("input",te),le.addEventListener("keydown",D=>{if(D.key==="Enter"&&!D.isComposing&&D.keyCode!==229){D.preventDefault();let U=he.find(G=>!G.hidden&&!G.disabled);U&&le.value.trim()&&U.click()}}),fe.addEventListener("mousedown",D=>D.preventDefault()),fe.addEventListener("click",()=>{le.value="",te(),matchMedia("(hover: hover) and (pointer: fine)").matches&&le.focus({preventScroll:!0})}),I.insertBefore(B,R),B.after(q),R.setAttribute("aria-label",C||"Op\xE7\xF5es")}let j=document.createElement("div");if(j.className="ss-back",A.append(j,I),document.body.appendChild(A),e={sel:y,wrap:A,pending:null,closing:!1},x){A.setAttribute("closedby","any");try{A.showModal()}catch{}A.addEventListener("cancel",B=>{B.preventDefault(),k()})}j.addEventListener("click",()=>k()),I.querySelector(".ss-x").addEventListener("click",()=>k()),A.addEventListener("keydown",B=>{if(B.key==="Escape")B.preventDefault(),B.stopPropagation(),k();else if(B.key==="ArrowDown"||B.key==="ArrowUp"){let J=[...R.querySelectorAll(".ss-opt:not(:disabled):not([hidden])")],fe=J.indexOf(document.activeElement);if(le&&B.key==="ArrowUp"&&fe<=0&&document.activeElement!==le){B.preventDefault(),le.focus();return}let q=document.activeElement===le?B.key==="ArrowDown"?J[0]:null:J[Math.max(0,Math.min(J.length-1,fe+(B.key==="ArrowDown"?1:-1)))];q&&(B.preventDefault(),q.focus())}else le&&document.activeElement!==le&&B.key.length===1&&B.key!==" "&&!B.ctrlKey&&!B.metaKey&&!B.altKey&&le.focus({preventScroll:!0})});try{history.pushState(history.state,"")}catch{}requestAnimationFrame(()=>{le&&(I.style.height=`${I.offsetHeight}px`),A.classList.add("in"),ee?(ee.scrollIntoView({block:"center"}),ee.focus({preventScroll:!0})):I.querySelector(".ss-x").focus({preventScroll:!0})})}function k(y=null){if(!e||e.closing)return;e.closing=!0,e.pending=y;let x=e,A=()=>{if(e!==x)return;e=null,x.wrap.open&&x.wrap.close(),x.wrap.classList.remove("in"),x.wrap.classList.add("out"),setTimeout(()=>x.wrap.remove(),220);let C=x.sel;x.pending!==null&&C.value!==x.pending&&(C.value=x.pending,C.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),C.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})));try{C.focus({preventScroll:!0})}catch{}};if(x.finish=A,x.byBack)return A();history.back(),setTimeout(A,400)}let w=y=>k(y);window.addEventListener("popstate",y=>{if(e){if(y.stopImmediatePropagation(),e.closing)return e.finish&&e.finish();e.byBack=!0,k()}});function z(y){let x=y.composedPath?y.composedPath():[y.target],A=x[0];if(A&&A.tagName==="SELECT")return A;if(typeof y.clientX!="number")return null;for(let C of x.slice(0,6)){if(!C||C.nodeType!==1||C===document.body||C===document.documentElement)break;for(let I of C.querySelectorAll("select")){if(I.disabled||I.multiple)continue;let R=I.getBoundingClientRect();if(R.width&&y.clientX>=R.left&&y.clientX<=R.right&&y.clientY>=R.top&&y.clientY<=R.bottom&&O(I,y.clientX,y.clientY))return I}}return null}function O(y,x,A){let C=y.style.getPropertyValue("pointer-events");y.style.setProperty("pointer-events","auto","important");let I=null;try{let R=y.getRootNode();I=(R.elementFromPoint?R:document).elementFromPoint(x,A)}catch{}return C?y.style.setProperty("pointer-events",C):y.style.removeProperty("pointer-events"),I===y}let P=y=>{let x=y.composedPath?y.composedPath()[0]:y.target;return x&&x.tagName==="SELECT"&&!x.disabled&&!x.multiple?x:null};window.addEventListener("touchstart",y=>{let x=y.touches[0];o=x?{x:x.clientX,y:x.clientY}:null},{capture:!0,passive:!0}),window.addEventListener("touchend",y=>{let x=P(y);if(!x||e)return;let A=y.changedTouches[0];o&&A&&Math.hypot(A.clientX-o.x,A.clientY-o.y)>10||(y.preventDefault(),a=Date.now(),M(x))},{capture:!0,passive:!1}),window.addEventListener("mousedown",y=>{P(y)&&y.preventDefault()},!0),window.addEventListener("click",y=>{if(e)return;let x=z(y);x&&(y.preventDefault(),y.stopPropagation(),Date.now()-a>600&&M(x))},!0),window.addEventListener("keydown",y=>{let x=P(y);!x||e||(y.key==="Enter"||y.key===" "||y.key==="F4"||y.altKey&&(y.key==="ArrowDown"||y.key==="ArrowUp"))&&(y.preventDefault(),M(x))},!0),s.open=M,s.close=()=>k()})();(function(){if(window.__haTema)return;var s={light:{bg:"#fafafa",card:"#ffffff"},dark:{bg:"#111111",card:"#1c1c1c"}},e={cores:{light:s.light,dark:s.dark},doHA:null,aplicar:r};window.__haTema=e;function t(){var m=[];try{window.parent&&window.parent!==window&&m.push(window.parent)}catch{}try{window.top&&window.top!==window&&m.indexOf(window.top)<0&&m.push(window.top)}catch{}for(var f=0;f<m.length;f++)try{var g=m[f].document,v=g&&g.querySelector("home-assistant");if(v)return{win:m[f],doc:g,el:v}}catch{}return null}function a(m){var f=document.createElement("canvas").getContext("2d");if(!f)return!1;f.fillStyle="#000",f.fillStyle=m;var g=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(f.fillStyle),v=g?[parseInt(g[1],16),parseInt(g[2],16),parseInt(g[3],16)]:(f.fillStyle.match(/\d+(\.\d+)?/g)||[0,0,0]).map(Number);return(.2126*v[0]+.7152*v[1]+.0722*v[2])/255<.5}function o(m,f){try{var g=document.createElement("canvas");g.width=g.height=1;var v=g.getContext("2d");if(!v)return m;v.fillStyle="#010203",v.fillStyle=m;var $=String(v.fillStyle);if($.charAt(0)==="#"||$==="#010203"||!/^rgba?\(/.test($))return m;v.fillStyle=f,v.fillRect(0,0,1,1),v.fillStyle=m,v.fillRect(0,0,1,1);var _=v.getImageData(0,0,1,1).data;return"#"+[_[0],_[1],_[2]].map(function(b){return(b<16?"0":"")+b.toString(16)}).join("")}catch{return m}}function i(){var m=t();if(!m)return null;try{var f=m.win.getComputedStyle(m.doc.documentElement),g=f.getPropertyValue("--primary-background-color").trim(),v=f.getPropertyValue("--ha-card-background").trim()||f.getPropertyValue("--card-background-color").trim();if(!g)return null;var $=m.el.hass&&m.el.hass.themes,_=$&&typeof $.darkMode=="boolean"?$.darkMode:a(g),b=s[_?"dark":"light"];return g=o(g,b.bg),{modo:_?"dark":"light",bg:g,card:v?o(v,g):b.card}}catch{return null}}function r(){var m=i(),f=document.documentElement.style;e.doHA=m?m.modo:null,["light","dark"].forEach(function(g){var v=m&&m.modo===g?{bg:m.bg,card:m.card}:s[g];e.cores[g]=v,f.getPropertyValue("--ha-bg-"+g)!==v.bg&&f.setProperty("--ha-bg-"+g,v.bg),f.getPropertyValue("--ha-card-"+g)!==v.card&&f.setProperty("--ha-card-"+g,v.card)}),h()}var l=null,c=0;function d(){c||(c=setTimeout(function(){c=0,r()},60))}function h(){var m=t();if(!(!m||l===m.doc.documentElement||typeof MutationObserver!="function"))try{new MutationObserver(d).observe(m.doc.documentElement,{attributes:!0,attributeFilter:["style","class"]}),l=m.doc.documentElement}catch{}}r();try{var p=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)");p&&p.addEventListener&&p.addEventListener("change",d)}catch{}document.addEventListener("visibilitychange",function(){document.hidden||d()}),setTimeout(r,400),setTimeout(r,2e3)})();function Us(s=window){if(!s||s.__tecladoCalmo)return;s.__tecladoCalmo=!0;let e=s.matchMedia&&s.matchMedia("(hover: none) and (pointer: coarse)"),t=s.HTMLElement&&s.HTMLElement.prototype;if(e&&e.matches&&t&&t.focus){let r=null,l=0,c=null,d=0,h=v=>!v||!v.tagName||v.disabled||v.readOnly?!1:v.isContentEditable||v.tagName==="TEXTAREA"?!0:v.tagName==="INPUT"&&/^(text|search|email|number|tel|url|password|)$/.test((v.getAttribute("type")||"").toLowerCase()),p=v=>v.composedPath&&v.composedPath()[0]||v.target,m=()=>!!r||Date.now()-l<1e3,f=v=>{if(!c||Date.now()-d>1500)return!1;if(c===v||v.contains&&v.contains(c))return!0;let $=c.closest&&c.closest("label");return!!($&&($.contains(v)||$.htmlFor&&$.htmlFor===v.id))||!!(c.closest&&c.closest("[data-escrever]"))};s.addEventListener("pointerdown",v=>{c=p(v),d=Date.now()},!0),s.addEventListener("focusin",v=>{let $=p(v);if(!h($)){r=null;return}if(!m()&&!f($)){$.blur();return}r=$},!0),s.addEventListener("focusout",v=>{let $=p(v);h($)&&($===r&&(l=Date.now()),r=null)},!0);let g=t.focus;t.focus=function(){if(!(h(this)&&!m()&&!f(this)))return g.apply(this,arguments)}}let a=()=>{for(let r of[s.parent,s.top])try{if(!r||r===s)continue;let l=r.document&&r.document.scrollingElement;(r.scrollY||l&&l.scrollTop)&&r.scrollTo(0,0)}catch{}},o=0,i=()=>{a(),Date.now()<o&&s.setTimeout(i,60)};s.addEventListener("focusin",r=>{let l=r.composedPath&&r.composedPath()[0]||r.target;if(!l||!/^(INPUT|TEXTAREA)$/.test(l.tagName||""))return;let c=Date.now()>=o;o=Date.now()+900,c&&i()},!0),s.visualViewport&&s.visualViewport.addEventListener("resize",a)}function Ys(s,e=window){if(!s)return"";if(e.matchMedia&&e.matchMedia("(hover: hover) and (pointer: fine)").matches)return s.focus({preventScroll:!0}),s.scrollIntoView({block:"center"}),"foco";let t=s.getBoundingClientRect();return t.top<0||t.bottom>(e.innerHeight||0)?(s.scrollIntoView({block:"center"}),"rolou"):""}(()=>{if(window.__textareas)return;let s=()=>`textareas:${(document.title||"app").split(/[·|-]/)[0].trim()}:`,e=p=>p.dataset.size||p.id||p.name||p.getAttribute("aria-label")||p.placeholder||"",t=p=>{try{return Number(localStorage.getItem(s()+p))||0}catch{return 0}},a=(p,m)=>{try{localStorage.setItem(s()+p,String(Math.round(m)))}catch{}},o=new WeakMap,i=typeof ResizeObserver=="function"?new ResizeObserver(p=>p.forEach(({target:m})=>{let f=parseFloat(m.style.height);!f||f===m.__tsSet||(clearTimeout(o.get(m)),o.set(m,setTimeout(()=>{let g=e(m),v=parseFloat(m.style.height);g&&v&&a(g,v),m.__tsSet=v},400)))})):null,r=p=>{if(!(p instanceof HTMLTextAreaElement)||p.dataset.size==="off"||p.__tsDone)return;p.__tsDone=!0,p.style.resize="vertical";let m=e(p),f=m&&t(m);f?(p.style.height=`${f}px`,p.__tsSet=f):typeof CSS<"u"&&typeof CSS.supports=="function"&&CSS.supports("field-sizing","content")&&(p.style.fieldSizing="content",p.style.maxBlockSize||(p.style.maxBlockSize="40vh")),i&&i.observe(p)},l=new WeakSet,c=p=>{!p||p.nodeType!==1||(p.tagName==="TEXTAREA"&&r(p),p.shadowRoot&&d(p.shadowRoot),p.querySelectorAll&&(p.querySelectorAll("textarea").forEach(r),p.querySelectorAll("*").forEach(m=>m.shadowRoot&&d(m.shadowRoot))))};function d(p){l.has(p)||(l.add(p),new MutationObserver(m=>m.forEach(f=>f.addedNodes.forEach(c))).observe(p,{childList:!0,subtree:!0}),p.querySelectorAll("textarea").forEach(r),p.querySelectorAll("*").forEach(m=>m.shadowRoot&&d(m.shadowRoot)))}window.__textareas={fit:r,keyOf:e};let h=()=>d(document.body||document.documentElement);document.body?h():document.addEventListener("DOMContentLoaded",h)})();var Na=globalThis,Go=Na.ShadowRoot&&(Na.ShadyCSS===void 0||Na.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Jo=Symbol(),Ws=new WeakMap,ja=class{constructor(e,t,a){if(this._$cssResult$=!0,a!==Jo)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.i,t=this.t;if(Go&&e===void 0){let a=t!==void 0&&t.length===1;a&&(e=Ws.get(t)),e===void 0&&((this.i=e=new CSSStyleSheet).replaceSync(this.cssText),a&&Ws.set(t,e))}return e}toString(){return this.cssText}},Fe=s=>new ja(typeof s=="string"?s:s+"",void 0,Jo),We=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((a,o,i)=>a+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+s[i+1],s[0]);return new ja(t,s,Jo)},Il=(s,e)=>{if(Go)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let a=document.createElement("style"),o=Na.litNonce;o!==void 0&&a.setAttribute("nonce",o),a.textContent=t.cssText,s.appendChild(a)}},Qs=Go?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let a of e.cssRules)t+=a.cssText;return Fe(t)})(s):s,{is:Nl,defineProperty:jl,getOwnPropertyDescriptor:Ll,getOwnPropertyNames:Hl,getOwnPropertySymbols:Bl,getPrototypeOf:Vl}=Object,Ja=globalThis,Ks=Ja.trustedTypes,Ul=Ks?Ks.emptyScript:"",Yl=Ja.reactiveElementPolyfillSupport,pa=(s,e)=>s,Wo={toAttribute(s,e){switch(e){case Boolean:s=s?Ul:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},hi=(s,e)=>!Nl(s,e),Gs={attribute:!0,type:String,converter:Wo,reflect:!1,useDefault:!1,hasChanged:hi};Symbol.metadata??=Symbol("metadata"),Ja.litPropertyMetadata??=new WeakMap;var $t=class extends HTMLElement{static addInitializer(e){this.o(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this.u&&[...this.u.keys()]}static createProperty(e,t=Gs){if(t.state&&(t.attribute=!1),this.o(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let a=Symbol(),o=this.getPropertyDescriptor(e,a,t);o!==void 0&&jl(this.prototype,e,o)}}static getPropertyDescriptor(e,t,a){let{get:o,set:i}=Ll(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:o,set(r){let l=o?.call(this);i?.call(this,r),this.requestUpdate(e,l,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Gs}static o(){if(this.hasOwnProperty(pa("elementProperties")))return;let e=Vl(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(pa("finalized")))return;if(this.finalized=!0,this.o(),this.hasOwnProperty(pa("properties"))){let t=this.properties,a=[...Hl(t),...Bl(t)];for(let o of a)this.createProperty(o,t[o])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[a,o]of t)this.elementProperties.set(a,o)}this.u=new Map;for(let[t,a]of this.elementProperties){let o=this.p(t,a);o!==void 0&&this.u.set(o,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let a=new Set(e.flat(1/0).reverse());for(let o of a)t.unshift(Qs(o))}else e!==void 0&&t.push(Qs(e));return t}static p(e,t){let a=t.attribute;return a===!1?void 0:typeof a=="string"?a:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this.v=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this.m=null,this._()}_(){this.S=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this.$(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this.P??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this.P?.delete(e)}$(){let e=new Map,t=this.constructor.elementProperties;for(let a of t.keys())this.hasOwnProperty(a)&&(e.set(a,this[a]),delete this[a]);e.size>0&&(this.v=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Il(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this.P?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this.P?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,a){this._$AK(e,a)}C(e,t){let a=this.constructor.elementProperties.get(e),o=this.constructor.p(e,a);if(o!==void 0&&a.reflect===!0){let i=(a.converter?.toAttribute!==void 0?a.converter:Wo).toAttribute(t,a.type);this.m=e,i==null?this.removeAttribute(o):this.setAttribute(o,i),this.m=null}}_$AK(e,t){let a=this.constructor,o=a.u.get(e);if(o!==void 0&&this.m!==o){let i=a.getPropertyOptions(o),r=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Wo;this.m=o;let l=r.fromAttribute(t,i.type);this[o]=l??this.T?.get(o)??l,this.m=null}}requestUpdate(e,t,a,o=!1,i){if(e!==void 0){let r=this.constructor;if(o===!1&&(i=this[e]),a??=r.getPropertyOptions(e),!((a.hasChanged??hi)(i,t)||a.useDefault&&a.reflect&&i===this.T?.get(e)&&!this.hasAttribute(r.p(e,a))))return;this.M(e,t,a)}this.isUpdatePending===!1&&(this.S=this.k())}M(e,t,{useDefault:a,reflect:o,wrapped:i},r){a&&!(this.T??=new Map).has(e)&&(this.T.set(e,r??t??this[e]),i!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||a||(t=void 0),this._$AL.set(e,t)),o===!0&&this.m!==e&&(this.A??=new Set).add(e))}async k(){this.isUpdatePending=!0;try{await this.S}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this.v){for(let[o,i]of this.v)this[o]=i;this.v=void 0}let a=this.constructor.elementProperties;if(a.size>0)for(let[o,i]of a){let{wrapped:r}=i,l=this[o];r!==!0||this._$AL.has(o)||l===void 0||this.M(o,void 0,i,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this.P?.forEach(a=>a.hostUpdate?.()),this.update(t)):this.U()}catch(a){throw e=!1,this.U(),a}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this.P?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}U(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this.S}shouldUpdate(e){return!0}update(e){this.A&&=this.A.forEach(t=>this.C(t,this[t])),this.U()}updated(e){}firstUpdated(e){}};$t.elementStyles=[],$t.shadowRootOptions={mode:"open"},$t[pa("elementProperties")]=new Map,$t[pa("finalized")]=new Map,Yl?.({ReactiveElement:$t}),(Ja.reactiveElementVersions??=[]).push("2.1.2");var Xo=globalThis,Js=s=>s,La=Xo.trustedTypes,Xs=La?La.createPolicy("lit-html",{createHTML:s=>s}):void 0,Zo="$lit$",ft=`lit$${Math.random().toFixed(9).slice(2)}$`,es="?"+ft,Wl=`<${es}>`,Rt=document,ua=()=>Rt.createComment(""),ma=s=>s===null||typeof s!="object"&&typeof s!="function",ts=Array.isArray,ui=s=>ts(s)||typeof s?.[Symbol.iterator]=="function",Vo=`[ 	
\f\r]`,da=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Zs=/-->/g,ei=/>/g,Ot=RegExp(`>|${Vo}(?:([^\\s"'>=/]+)(${Vo}*=${Vo}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ti=/'/g,ai=/"/g,mi=/^(?:script|style|textarea|title)$/i,as=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),n=as(1),Gt=as(2),Sp=as(3),Me=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),oi=new WeakMap,Ft=Rt.createTreeWalker(Rt,129);function fi(s,e){if(!ts(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Xs!==void 0?Xs.createHTML(e):e}var gi=(s,e)=>{let t=s.length-1,a=[],o,i=e===2?"<svg>":e===3?"<math>":"",r=da;for(let l=0;l<t;l++){let c=s[l],d,h,p=-1,m=0;for(;m<c.length&&(r.lastIndex=m,h=r.exec(c),h!==null);)m=r.lastIndex,r===da?h[1]==="!--"?r=Zs:h[1]!==void 0?r=ei:h[2]!==void 0?(mi.test(h[2])&&(o=RegExp("</"+h[2],"g")),r=Ot):h[3]!==void 0&&(r=Ot):r===Ot?h[0]===">"?(r=o??da,p=-1):h[1]===void 0?p=-2:(p=r.lastIndex-h[2].length,d=h[1],r=h[3]===void 0?Ot:h[3]==='"'?ai:ti):r===ai||r===ti?r=Ot:r===Zs||r===ei?r=da:(r=Ot,o=void 0);let f=r===Ot&&s[l+1].startsWith("/>")?" ":"";i+=r===da?c+Wl:p>=0?(a.push(d),c.slice(0,p)+Zo+c.slice(p)+ft+f):c+ft+(p===-2?l:f)}return[fi(s,i+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),a]},fa=class s{constructor({strings:e,_$litType$:t},a){let o;this.parts=[];let i=0,r=0,l=e.length-1,c=this.parts,[d,h]=gi(e,t);if(this.el=s.createElement(d,a),Ft.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(o=Ft.nextNode())!==null&&c.length<l;){if(o.nodeType===1){if(o.hasAttributes())for(let p of o.getAttributeNames())if(p.endsWith(Zo)){let m=h[r++],f=o.getAttribute(p).split(ft),g=/([.?@])?(.*)/.exec(m);c.push({type:1,index:i,name:g[2],strings:f,ctor:g[1]==="."?Ba:g[1]==="?"?Va:g[1]==="@"?Ua:Nt}),o.removeAttribute(p)}else p.startsWith(ft)&&(c.push({type:6,index:i}),o.removeAttribute(p));if(mi.test(o.tagName)){let p=o.textContent.split(ft),m=p.length-1;if(m>0){o.textContent=La?La.emptyScript:"";for(let f=0;f<m;f++)o.append(p[f],ua()),Ft.nextNode(),c.push({type:2,index:++i});o.append(p[m],ua())}}}else if(o.nodeType===8)if(o.data===es)c.push({type:2,index:i});else{let p=-1;for(;(p=o.data.indexOf(ft,p+1))!==-1;)c.push({type:7,index:i}),p+=ft.length-1}i++}}static createElement(e,t){let a=Rt.createElement("template");return a.innerHTML=e,a}};function It(s,e,t=s,a){if(e===Me)return e;let o=a!==void 0?t.N?.[a]:t.O,i=ma(e)?void 0:e._$litDirective$;return o?.constructor!==i&&(o?._$AO?.(!1),i===void 0?o=void 0:(o=new i(s),o._$AT(s,t,a)),a!==void 0?(t.N??=[])[a]=o:t.O=o),o!==void 0&&(e=It(s,o._$AS(s,e.values),o,a)),e}var Ha=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}R(e){let{el:{content:t},parts:a}=this._$AD,o=(e?.creationScope??Rt).importNode(t,!0);Ft.currentNode=o;let i=Ft.nextNode(),r=0,l=0,c=a[0];for(;c!==void 0;){if(r===c.index){let d;c.type===2?d=new Xa(i,i.nextSibling,this,e):c.type===1?d=new c.ctor(i,c.name,c.strings,this,e):c.type===6&&(d=new Ya(i,this,e)),this._$AV.push(d),c=a[++l]}r!==c?.index&&(i=Ft.nextNode(),r++)}return Ft.currentNode=Rt,o}V(e){let t=0;for(let a of this._$AV)a!==void 0&&(a.strings!==void 0?(a._$AI(e,a,t),t+=a.strings.length-2):a._$AI(e[t])),t++}},Xa=class vi{get _$AU(){return this._$AM?._$AU??this.D}constructor(e,t,a,o){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=a,this.options=o,this.D=o?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=It(this,e,t),ma(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==Me&&this.L(e):e._$litType$!==void 0?this.j(e):e.nodeType!==void 0?this.I(e):ui(e)?this.H(e):this.L(e)}B(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}I(e){this._$AH!==e&&(this._$AR(),this._$AH=this.B(e))}L(e){this._$AH!==u&&ma(this._$AH)?this._$AA.nextSibling.data=e:this.I(Rt.createTextNode(e)),this._$AH=e}j(e){let{values:t,_$litType$:a}=e,o=typeof a=="number"?this._$AC(e):(a.el===void 0&&(a.el=fa.createElement(fi(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===o)this._$AH.V(t);else{let i=new Ha(o,this),r=i.R(this.options);i.V(t),this.I(r),this._$AH=i}}_$AC(e){let t=oi.get(e.strings);return t===void 0&&oi.set(e.strings,t=new fa(e)),t}H(e){ts(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,a,o=0;for(let i of e)o===t.length?t.push(a=new vi(this.B(ua()),this.B(ua()),this,this.options)):a=t[o],a._$AI(i),o++;o<t.length&&(this._$AR(a&&a._$AB.nextSibling,o),t.length=o)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let a=Js(e).nextSibling;Js(e).remove(),e=a}}setConnected(e){this._$AM===void 0&&(this.D=e,this._$AP?.(e))}},Nt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,a,o,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=t,this._$AM=o,this.options=i,a.length>2||a[0]!==""||a[1]!==""?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=u}_$AI(e,t=this,a,o){let i=this.strings,r=!1;if(i===void 0)e=It(this,e,t,0),r=!ma(e)||e!==this._$AH&&e!==Me,r&&(this._$AH=e);else{let l=e,c,d;for(e=i[0],c=0;c<i.length-1;c++)d=It(this,l[a+c],t,c),d===Me&&(d=this._$AH[c]),r||=!ma(d)||d!==this._$AH[c],d===u?e=u:e!==u&&(e+=(d??"")+i[c+1]),this._$AH[c]=d}r&&!o&&this.W(e)}W(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Ba=class extends Nt{constructor(){super(...arguments),this.type=3}W(e){this.element[this.name]=e===u?void 0:e}},Va=class extends Nt{constructor(){super(...arguments),this.type=4}W(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},Ua=class extends Nt{constructor(e,t,a,o,i){super(e,t,a,o,i),this.type=5}_$AI(e,t=this){if((e=It(this,e,t,0)??u)===Me)return;let a=this._$AH,o=e===u&&a!==u||e.capture!==a.capture||e.once!==a.once||e.passive!==a.passive,i=e!==u&&(a===u||o);o&&this.element.removeEventListener(this.name,this,a),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ya=class{constructor(e,t,a){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(e){It(this,e)}},Ql={q:Zo,J:ft,Z:es,F:1,G:gi,K:Ha,X:ui,Y:It,tt:Xa,st:Nt,it:Va,et:Ua,ht:Ba,ot:Ya},Kl=Xo.litHtmlPolyfillSupport;Kl?.(fa,Xa),(Xo.litHtmlVersions??=[]).push("3.3.3");var Za=(s,e,t)=>{let a=t?.renderBefore??e,o=a._$litPart$;if(o===void 0){let i=t?.renderBefore??null;a._$litPart$=o=new Xa(e.insertBefore(ua(),i),i,void 0,t??{})}return o._$AI(s),o},os=globalThis;var pt=class extends $t{constructor(){super(...arguments),this.renderOptions={host:this},this.rt=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this.rt=Za(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this.rt?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this.rt?.setConnected(!1)}render(){return Me}};pt._$litElement$=!0,pt.finalized=!0,os.litElementHydrateSupport?.({LitElement:pt});var Gl=os.litElementPolyfillSupport;Gl?.({LitElement:pt});(os.litElementVersions??=[]).push("4.2.2");var{tt:Jl}=Ql,si=s=>s,Xl=s=>s===null||typeof s!="object"&&typeof s!="function";var ii=(s,e)=>e===void 0?s?._$litType$!==void 0:s?._$litType$===e,Zl=s=>s?._$litType$?.h!=null;var bi=s=>s.strings===void 0,ri=()=>document.createComment(""),_t=(s,e,t)=>{let a=s._$AA.parentNode,o=e===void 0?s._$AB:e._$AA;if(t===void 0){let i=a.insertBefore(ri(),o),r=a.insertBefore(ri(),o);t=new Jl(i,r,s,s.options)}else{let i=t._$AB.nextSibling,r=t._$AM,l=r!==s;if(l){let c;t._$AQ?.(s),t._$AM=s,t._$AP!==void 0&&(c=s._$AU)!==r._$AU&&t._$AP(c)}if(i!==o||l){let c=t._$AA;for(;c!==i;){let d=si(c).nextSibling;si(a).insertBefore(c,o),c=d}}}return t},wt=(s,e,t=s)=>(s._$AI(e,t),s),ec={},ga=(s,e=ec)=>s._$AH=e,Qo=s=>s._$AH,Uo=s=>{s._$AR(),s._$AA.remove()},xi=s=>{s._$AR()};var Ve=s=>(...e)=>({_$litDirective$:s,values:e}),Je=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,a){this.nt=e,this._$AM=t,this.ct=a}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var ha=(s,e)=>{let t=s._$AN;if(t===void 0)return!1;for(let a of t)a._$AO?.(e,!1),ha(a,e);return!0},Wa=s=>{let e,t;do{if((e=s._$AM)===void 0)break;t=e._$AN,t.delete(s),s=e}while(t?.size===0)},wi=s=>{for(let e;e=s._$AM;s=e){let t=e._$AN;if(t===void 0)e._$AN=t=new Set;else if(t.has(s))break;t.add(s),oc(e)}};function tc(s){this._$AN!==void 0?(Wa(this),this._$AM=s,wi(this)):this._$AM=s}function ac(s,e=!1,t=0){let a=this._$AH,o=this._$AN;if(o!==void 0&&o.size!==0)if(e)if(Array.isArray(a))for(let i=t;i<a.length;i++)ha(a[i],!1),Wa(a[i]);else a!=null&&(ha(a,!1),Wa(a));else ha(this,s)}var oc=s=>{s.type==2&&(s._$AP??=ac,s._$AQ??=tc)},va=class extends Je{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,a){super._$AT(e,t,a),wi(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(ha(this,e),Wa(this))}setValue(e){if(bi(this.nt))this.nt._$AI(e,this);else{let t=[...this.nt._$AH];t[this.ct]=e,this.nt._$AI(t,this,0)}}disconnected(){}reconnected(){}};var Qa=class{constructor(e){this.lt=e}disconnect(){this.lt=void 0}reconnect(e){this.lt=e}deref(){return this.lt}},Ka=class{constructor(){this.ut=void 0,this.dt=void 0}get(){return this.ut}pause(){this.ut??=new Promise(e=>this.dt=e)}resume(){this.dt?.(),this.ut=this.dt=void 0}};var Ga=class extends va{constructor(){super(...arguments),this.ft=new Qa(this),this.vt=new Ka}render(e,t){return Me}update(e,[t,a]){if(this.isConnected||this.disconnected(),t===this.yt)return Me;this.yt=t;let o=0,{ft:i,vt:r}=this;return(async(l,c)=>{for await(let d of l)if(await c(d)===!1)return})(t,async l=>{for(;r.get();)await r.get();let c=i.deref();if(c!==void 0){if(c.yt!==t)return!1;a!==void 0&&(l=a(l,o)),c.commitValue(l,o),o++}return!0}),Me}commitValue(e,t){this.setValue(e)}disconnected(){this.ft.disconnect(),this.vt.pause()}reconnected(){this.ft.reconnect(this),this.vt.resume()}},Dp=Ve(Ga),Mp=Ve(class extends Ga{constructor(s){if(super(s),s.type!==2)throw Error("asyncAppend can only be used in child expressions")}update(s,e){return this.rt=s,super.update(s,e)}commitValue(s,e){e===0&&xi(this.rt);let t=_t(this.rt);wt(t,s)}}),ni=s=>Zl(s)?s._$litType$.h:s.strings,Cp=Ve(class extends Je{constructor(s){super(s),this.bt=new WeakMap}render(s){return[s]}update(s,[e]){let t=ii(this.gt)?ni(this.gt):null,a=ii(e)?ni(e):null;if(t!==null&&(a===null||t!==a)){let o=Qo(s).pop(),i=this.bt.get(t);if(i===void 0){let r=document.createDocumentFragment();i=Za(u,r),i.setConnected(!1),this.bt.set(t,i)}ga(i,[o]),_t(i,void 0,o)}if(a!==null){if(t===null||t!==a){let o=this.bt.get(a);if(o!==void 0){let i=Qo(o).pop();xi(s),_t(s,void 0,i),ga(s,[i])}}this.gt=e}else this.gt=void 0;return this.render(e)}});var Ep=Ve(class extends Je{constructor(s){if(super(s),s.type!==1||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(e=>s[e]).join(" ")+" "}update(s,[e]){if(this.wt===void 0){this.wt=new Set,s.strings!==void 0&&(this._t=new Set(s.strings.join(" ").split(/\s/).filter(a=>a!=="")));for(let a in e)e[a]&&!this._t?.has(a)&&this.wt.add(a);return this.render(e)}let t=s.element.classList;for(let a of this.wt)a in e||(t.remove(a),this.wt.delete(a));for(let a in e){let o=!!e[a];o===this.wt.has(a)||this._t?.has(a)||(o?(t.add(a),this.wt.add(a)):(t.remove(a),this.wt.delete(a)))}return Me}}),sc={},Tp=Ve(class extends Je{constructor(){super(...arguments),this.St=sc}render(s,e){return e()}update(s,[e,t]){if(Array.isArray(e)){if(Array.isArray(this.St)&&this.St.length===e.length&&e.every((a,o)=>a===this.St[o]))return Me}else if(this.St===e)return Me;return this.St=Array.isArray(e)?Array.from(e):e,this.render(e,t)}});var Pp=Ve(class extends Je{constructor(){super(...arguments),this.key=u}render(s,e){return this.key=s,e}update(s,[e,t]){return e!==this.key&&(ga(s),this.key=e),t}}),eo=Ve(class extends Je{constructor(s){if(super(s),s.type!==3&&s.type!==1&&s.type!==4)throw Error("The `live` directive is not allowed on child or event bindings");if(!bi(s))throw Error("`live` bindings can only contain a single expression")}render(s){return s}update(s,[e]){if(e===Me||e===u)return e;let t=s.element,a=s.name;if(s.type===3){if(e===t[a])return Me}else if(s.type===4){if(!!e===t.hasAttribute(a))return Me}else if(s.type===1&&t.getAttribute(a)===e+"")return Me;return ga(s),e}});var Yo=new WeakMap,qp=Ve(class extends va{render(s){return u}update(s,[e]){let t=e!==this.lt;return t&&this.$t(void 0),(t||this.Tt!==this.xt)&&(this.lt=e,this.Et=s.options?.host,this.$t(this.xt=s.element)),u}$t(s){if(this.lt!==void 0)if(this.isConnected||(s=void 0),typeof this.lt=="function"){let e=this.Et??globalThis,t=Yo.get(e);t===void 0&&(t=new WeakMap,Yo.set(e,t)),t.get(this.lt)!==void 0&&this.lt.call(this.Et,void 0),t.set(this.lt,s),s!==void 0&&this.lt.call(this.Et,s)}else this.lt.value=s}get Tt(){return typeof this.lt=="function"?Yo.get(this.Et??globalThis)?.get(this.lt):this.lt?.value}disconnected(){this.Tt===this.xt&&this.$t(void 0)}reconnected(){this.$t(this.xt)}}),li=(s,e,t)=>{let a=new Map;for(let o=e;o<=t;o++)a.set(s[o],o);return a},ve=Ve(class extends Je{constructor(s){if(super(s),s.type!==2)throw Error("repeat() can only be used in text expressions")}Ct(s,e,t){let a;t===void 0?t=e:e!==void 0&&(a=e);let o=[],i=[],r=0;for(let l of s)o[r]=a?a(l,r):r,i[r]=t(l,r),r++;return{values:i,keys:o}}render(s,e,t){return this.Ct(s,e,t).values}update(s,[e,t,a]){let o=Qo(s),{values:i,keys:r}=this.Ct(e,t,a);if(!Array.isArray(o))return this.Pt=r,i;let l=this.Pt??=[],c=[],d,h,p=0,m=o.length-1,f=0,g=i.length-1;for(;p<=m&&f<=g;)if(o[p]===null)p++;else if(o[m]===null)m--;else if(l[p]===r[f])c[f]=wt(o[p],i[f]),p++,f++;else if(l[m]===r[g])c[g]=wt(o[m],i[g]),m--,g--;else if(l[p]===r[g])c[g]=wt(o[p],i[g]),_t(s,c[g+1],o[p]),p++,g--;else if(l[m]===r[f])c[f]=wt(o[m],i[f]),_t(s,o[p],o[m]),m--,f++;else if(d===void 0&&(d=li(r,f,g),h=li(l,p,m)),d.has(l[p]))if(d.has(l[m])){let v=h.get(r[f]),$=v!==void 0?o[v]:null;if($===null){let _=_t(s,o[p]);wt(_,i[f]),c[f]=_}else c[f]=wt($,i[f]),_t(s,o[p],$),o[v]=null;f++}else Uo(o[m]),m--;else Uo(o[p]),p++;for(;f<=g;){let v=_t(s,c[g+1]);wt(v,i[f]),c[f++]=v}for(;p<=m;){let v=o[p++];v!==null&&Uo(v)}return this.Pt=r,ga(s,c),Me}}),$i="important",ic=" !"+$i,zp=Ve(class extends Je{constructor(s){if(super(s),s.type!==1||s.name!=="style"||s.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(s){return Object.keys(s).reduce((e,t)=>{let a=s[t];return a==null?e:e+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${a};`},"")}update(s,[e]){let{style:t}=s.element;if(this.Mt===void 0)return this.Mt=new Set(Object.keys(e)),this.render(e);for(let a of this.Mt)e[a]==null&&(this.Mt.delete(a),a.includes("-")?t.removeProperty(a):t[a]=null);for(let a in e){let o=e[a];if(o!=null){this.Mt.add(a);let i=typeof o=="string"&&o.endsWith(ic);a.includes("-")||i?t.setProperty(a,i?o.slice(0,-11):o,i?$i:""):t[a]=o}}return Me}}),Op=Ve(class extends Je{constructor(s){if(super(s),s.type!==2)throw Error("templateContent can only be used in child bindings")}render(s){return this.At===s?Me:(this.At=s,document.importNode(s.content,!0))}}),Kt=class extends Je{constructor(e){if(super(e),this.gt=u,e.type!==2)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(e){if(e===u||e==null)return this.kt=void 0,this.gt=e;if(e===Me)return e;if(typeof e!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(e===this.gt)return this.kt;this.gt=e;let t=[e];return t.raw=t,this.kt={_$litType$:this.constructor.resultType,strings:t,values:[]}}};Kt.directiveName="unsafeHTML",Kt.resultType=1;var Fp=Ve(Kt);var ba=class extends Kt{};ba.directiveName="unsafeSVG",ba.resultType=2;var we=Ve(ba),ci=s=>!Xl(s)&&typeof s.then=="function",di=1073741823;var Ko=class extends va{constructor(){super(...arguments),this.Ot=di,this.Ut=[],this.ft=new Qa(this),this.vt=new Ka}render(...e){return e.find(t=>!ci(t))??Me}update(e,t){let a=this.Ut,o=a.length;this.Ut=t;let i=this.ft,r=this.vt;this.isConnected||this.disconnected();for(let l=0;l<t.length&&!(l>this.Ot);l++){let c=t[l];if(!ci(c))return this.Ot=l,c;l<o&&c===a[l]||(this.Ot=di,o=0,Promise.resolve(c).then(async d=>{for(;r.get();)await r.get();let h=i.deref();if(h!==void 0){let p=h.Ut.indexOf(c);p>-1&&p<h.Ot&&(h.Ot=p,h.setValue(d))}}))}return Me}disconnected(){this.ft.disconnect(),this.vt.pause()}reconnected(){this.ft.reconnect(this),this.vt.resume()}},Rp=Ve(Ko);var rc=Symbol.for(""),nc=s=>{if(s?.r===rc)return s?._$litStatic$};var pi=new Map,_i=s=>(e,...t)=>{let a=t.length,o,i,r=[],l=[],c,d=0,h=!1;for(;d<a;){for(c=e[d];d<a&&(i=t[d],(o=nc(i))!==void 0);)c+=o+e[++d],h=!0;d!==a&&l.push(i),r.push(c),d++}if(d===a&&r.push(e[a]),h){let p=r.join("$$lit$$");(e=pi.get(p))===void 0&&(r.raw=r,pi.set(p,e=r)),t=l}return s(e,...t)},Ip=_i(n),Np=_i(Gt);window.litDisableBundleWarning||console.warn("Lit has been loaded from a bundle that combines all core features into a single file. To reduce transfer size and parsing cost, consider using the `lit` npm package directly in your project.");var ie={clapperboard:'<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2Z"/>',activity:'<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',calendar:'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',"calendar-days":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',"calendar-plus":'<path d="M16 18h6"/><path d="M16 2v3"/><path d="M19 15v6"/><path d="M21 11.5V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h8.3"/><path d="M3 9h18"/><path d="M8 2v3"/>',"calendar-clock":'<path d="M16 14v2.2l1.6 1"/><path d="M16 2v3"/><path d="M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338"/><path d="M3 9h5.859"/><path d="M8 2v3"/><circle cx="16" cy="16" r="6"/>',"calendar-range":'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M16 2v3"/><path d="M3 9h18"/><path d="M8 2v3"/><path d="M17 13h-6"/><path d="M13 17H7"/><path d="M7 13h.01"/><path d="M17 17h.01"/>',"calendar-check":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="m9 15 2 2 4-4"/>',"calendar-sync":'<path d="M11 10v4h4"/><path d="m11 14 1.535-1.605a5 5 0 018 1.5"/><path d="M16 2v3"/><path d="m21 18-1.535 1.605a5 5 0 01-8-1.5"/><path d="M21 22v-4h-4"/><path d="M21 8.517V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.517"/><path d="M3 9h4"/><path d="M8 2v3"/>',"calendar-x":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="m14 13-4 4"/><path d="m10 13 4 4"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',maximize:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',minimize:'<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',"clock-3":'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',"map-pin":'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',"chevron-left":'<path d="m15 18-6-6 6-6"/>',"chevron-right":'<path d="m9 18 6-6-6-6"/>',"chevron-down":'<path d="m6 9 6 6 6-6"/>',"chevron-up":'<path d="m18 15-6-6-6 6"/>',"grip-vertical":'<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',paperclip:'<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',check:'<path d="M20 6 9 17l-5-5"/>',search:'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',"sliders-horizontal":'<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',list:'<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>',"layout-grid":'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',"columns-3":'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',moon:'<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',"sun-moon":'<path d="M12 2v2"/><path d="M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715"/><path d="M16 12a4 4 0 0 0-4-4"/><path d="m19 5-1.256 1.256"/><path d="M20 12h2"/>',"message-circle":'<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',send:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',sparkles:'<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',"clipboard-paste":'<path d="M11 14h10"/><path d="M16 4h2a2 2 0 0 1 2 2v1.344"/><path d="m17 18 4-4-4-4"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113"/><rect x="8" y="2" width="8" height="4" rx="1"/>',images:'<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>',camera:'<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',"mic-off":'<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',"scan-text":'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8h8"/><path d="M7 12h10"/><path d="M7 16h6"/>',"message-square-text":'<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M7 11h10"/><path d="M7 15h6"/><path d="M7 7h8"/>',"loader-circle":'<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',zap:'<path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"/>',"wifi-off":'<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',"external-link":'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',trash:'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',"eye-off":'<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',palette:'<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',upload:'<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',download:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',"file-text":'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',"circle-alert":'<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',"rotate-ccw":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',"skip-forward":'<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',"door-open":'<path d="M11 20H2"/><path d="M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"/><path d="M11 4H8a2 2 0 0 0-2 2v14"/><path d="M14 12h.01"/><path d="M22 20h-3"/>',house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',briefcase:'<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',"party-popper":'<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>',server:'<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',cake:'<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',gift:'<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>',pill:'<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',dumbbell:'<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',stethoscope:'<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',"book-open":'<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',"circle-pause":'<circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/>',plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',heart:'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',"graduation-cap":'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',baby:'<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>',dog:'<path d="M11.25 16.25h1.5L12 17z"/><path d="M16 14v.5"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309"/><path d="M8 14v.5"/><path d="M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/>',bell:'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',"arrow-right":'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',sunrise:'<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',sunset:'<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',"list-checks":'<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',library:'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',"trending-up":'<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',receipt:'<path d="M12 17V7"/><path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>',wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',"spray-can":'<path d="M3 3h.01"/><path d="M7 5h.01"/><path d="M11 7h.01"/><path d="M3 7h.01"/><path d="M7 9h.01"/><path d="M3 11h.01"/><rect width="4" height="4" x="15" y="5"/><path d="m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2"/><path d="m13 14 8-2"/><path d="m13 19 8-2"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',"circle-check":'<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',smartphone:'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',"user-round":'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',"undo-2":'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',"bell-ring":'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',"triangle-alert":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',syringe:'<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>',"paw-print":'<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',hourglass:'<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',trophy:'<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>',crown:'<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',award:'<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',minus:'<path d="M5 12h14"/>',handshake:'<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',archive:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',"archive-restore":'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h2"/><path d="M20 8v11a2 2 0 0 1-2 2h-2"/><path d="m9 15 3-3 3 3"/><path d="M12 12v9"/>',sheet:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="3" x2="21" y1="15" y2="15"/><line x1="9" x2="9" y1="9" y2="21"/><line x1="15" x2="15" y1="9" y2="21"/>',braces:'<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',blocks:'<path d="M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2"/><rect x="14" y="2" width="8" height="8" rx="1"/>',database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',"thumbs-down":'<path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/><path d="M17 14V2"/>',"chart-column":'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',"clipboard-list":'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',contrast:'<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',"toggle-right":'<circle cx="15" cy="12" r="3"/><rect width="20" height="14" x="2" y="5" rx="7"/>',ellipsis:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',"notebook-pen":'<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',pin:'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',"cloud-sun":'<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',"cloud-rain":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',"cloud-lightning":'<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',"cloud-snow":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/>',"cloud-fog":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7"/><path d="M17 21H9"/>',wind:'<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',droplet:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',thermometer:'<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',snowflake:'<path d="M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',lightbulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',battery:'<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2M6 11v2"/>',tv:'<rect width="20" height="15" x="2" y="7" rx="2"/><path d="m17 2-5 5-5-5"/>',fuel:'<path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',"gamepad-2":'<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="2"/>',"shopping-cart":'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',"trending-down":'<path d="M22 17l-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',"arrow-up":'<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',"arrow-down":'<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'};var it=[{id:"vermelho",label:"Vermelho",fill:"#FF5A4F",ink:"#C42A1F"},{id:"coral",label:"Coral",fill:"#FF8A65",ink:"#C2410C"},{id:"laranja",label:"Laranja",fill:"#FFA23E",ink:"#B45309"},{id:"ouro",label:"Ouro",fill:"#F2C14E",ink:"#8A6100"},{id:"verde",label:"Verde",fill:"#8BD45F",ink:"#3F7A17"},{id:"menta",label:"Menta",fill:"#4ED3A6",ink:"#0E7A57"},{id:"turquesa",label:"Turquesa",fill:"#3CCBDA",ink:"#0B7285"},{id:"azul",label:"Azul",fill:"#62B5FF",ink:"#0B67A8"},{id:"indigo",label:"\xCDndigo",fill:"#8F9BFF",ink:"#3D4BC2"},{id:"lilas",label:"Lil\xE1s",fill:"#B99BFF",ink:"#6D3FD6"},{id:"rosa",label:"Rosa",fill:"#FF77A9",ink:"#BE185D"},{id:"grafite",label:"Grafite",fill:"#B5B9C2",ink:"#4E5560"}],yi=["turquesa","lilas","laranja","verde","rosa","azul","ouro","coral","menta","indigo","vermelho","grafite"],Se=s=>it.find(e=>e.id===s);function xa(s){if(!s||typeof s!="string")return null;let e=s.trim().toLowerCase(),t=Se(e)||it.find(h=>h.label.toLowerCase()===e||h.id===e.normalize("NFD").replace(/[\u0300-\u036f]/g,""));if(t)return t;let a=/^#?([0-9a-f]{6})$/i.exec(e);if(!a)return null;let o=h=>[0,2,4].map(p=>parseInt(h.slice(p,p+2),16)),[i,r,l]=o(a[1]),c=null,d=1/0;for(let h of it){let[p,m,f]=o(h.fill.slice(1)),g=2*(i-p)**2+4*(r-m)**2+3*(l-f)**2;g<d&&(d=g,c=h)}return c}var ki=s=>Se(yi[s%yi.length]);function wa(s,e){let t=s.replace("#",""),a=parseInt(t.length===3?t.replace(/./g,o=>o+o):t,16);return`rgba(${a>>16&255}, ${a>>8&255}, ${a&255}, ${e})`}function re(s,e,t="c"){return`--${t}:${s.fill};--${t}i:${e?s.fill:s.ink};--${t}s:${wa(s.fill,e?.18:.15)};`}var ss=s=>(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();var K=(s,e,t)=>`${s} ${s===1?e:t}`,Z=(s,e=38)=>s&&s.length>e?s.slice(0,e-1).trimEnd()+"\u2026":s||"",ye=s=>s&&s.charAt(0).toUpperCase()+s.slice(1);function to(s){let e=[],t=/https?:\/\/[^\s<>"')]+/g,a=0,o;for(;o=t.exec(s||"");)o.index>a&&e.push({text:s.slice(a,o.index)}),e.push({url:o[0]}),a=o.index+o[0].length;return a<(s||"").length&&e.push({text:s.slice(a)}),e}var ao=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],Ue=["dom","seg","ter","qua","qui","sex","s\xE1b"],rt=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],oo=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],Jt=s=>String(s).padStart(2,"0"),Y=s=>`${s.getFullYear()}-${Jt(s.getMonth()+1)}-${Jt(s.getDate())}`,ae=s=>`${Jt(s.getHours())}:${Jt(s.getMinutes())}`,Q=s=>{let[e,t,a]=s.split("-").map(Number);return new Date(e,t-1,a)},X=s=>new Date(s.getFullYear(),s.getMonth(),s.getDate()),H=(s,e)=>{let t=new Date(s.getFullYear(),s.getMonth(),s.getDate(),s.getHours(),s.getMinutes(),s.getSeconds());return t.setDate(t.getDate()+e),t},gt=(s,e)=>new Date(s.getFullYear(),s.getMonth()+e,1),De=(s,e)=>s.getFullYear()===e.getFullYear()&&s.getMonth()===e.getMonth()&&s.getDate()===e.getDate(),ue=(s,e)=>Math.round((X(s)-X(e))/864e5),yt=(s,e=0)=>H(X(s),-((s.getDay()-e+7)%7)),is=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)?Q(s):new Date(s);function Qe(s){let e=-s.getTimezoneOffset(),t=e>=0?"+":"-";return`${Y(s)}T${ae(s)}:00${t}${Jt(Math.floor(Math.abs(e)/60))}:${Jt(Math.abs(e)%60)}`}function xe(s,e=new Date,{long:t=!0,cap:a=!0}={}){let o=ue(s,e),i;return o===0?i="hoje":o===1?i="amanh\xE3":o===-1?i="ontem":(i=`${ao[s.getDay()]}, ${s.getDate()} de ${t?rt[s.getMonth()]:oo[s.getMonth()]}`,s.getFullYear()!==e.getFullYear()&&(i+=` de ${s.getFullYear()}`)),a?ye(i):i}var rs=s=>`${ao[s.getDay()]}, ${s.getDate()} de ${rt[s.getMonth()]}`,$e=(s,e=new Date)=>`${s.getDate()} ${oo[s.getMonth()]}${s.getFullYear()!==e.getFullYear()?` ${s.getFullYear()}`:""}`;function jt(s){let e=Math.round(s/6e4);if(e<1)return"agora";if(e<60)return`em ${e} min`;let t=Math.floor(e/60),a=e%60;if(t<24)return a&&t<4?`em ${t} h ${a} min`:`em ${t} h`;let o=Math.round(t/24);return`em ${K(o,"dia","dias")}`}function $a(s){let e=Math.round(s/6e4);if(e<60)return`${e} min`;let t=Math.floor(e/60),a=e%60;return a?`${t} h ${a} min`:`${t} h`}var Xt=[{id:"",label:"N\xE3o repete",short:"N\xE3o"},{id:"DAILY",label:"Todo dia",short:"Di\xE1rio"},{id:"WEEKLY",label:"Toda semana",short:"Semanal"},{id:"MONTHLY",label:"Todo m\xEAs",short:"Mensal"},{id:"YEARLY",label:"Todo ano",short:"Anual"}];function nt(s){if(!s)return"";let e=Object.fromEntries(s.replace(/^RRULE:/,"").split(";").map(i=>i.split("="))),t=Number(e.INTERVAL||1),a={DAILY:["Todo dia","dias"],WEEKLY:["Toda semana","semanas"],MONTHLY:["Todo m\xEAs","meses"],YEARLY:["Todo ano","anos"]}[e.FREQ];if(!a)return"Repete";let o=t>1?`A cada ${t} ${a[1]}`:a[0];if(e.BYDAY&&e.FREQ==="WEEKLY"){let i={SU:"dom",MO:"seg",TU:"ter",WE:"qua",TH:"qui",FR:"sex",SA:"s\xE1b"};o+=` (${e.BYDAY.split(",").map(r=>i[r]||r).join(", ")})`}if(e.COUNT)o+=`, ${K(Number(e.COUNT),"vez","vezes")}`;else if(e.UNTIL){let i=/^(\d{4})(\d{2})(\d{2})/.exec(e.UNTIL);i&&(o+=` at\xE9 ${Number(i[3])}/${Number(i[2])}/${i[1]}`)}return o}var Ai=["SU","MO","TU","WE","TH","FR","SA"];function ns(s,e){let t=/(?:^|;)BYDAY=([A-Z,0-9+-]+)/.exec(String(s||"").replace(/^RRULE:/,"")),a=t?t[1].split(",").map(i=>Ai.indexOf(i.replace(/^[+-]?\d+/,""))).filter(i=>i>=0):[];if(a.length)return[...new Set(a)].sort((i,r)=>i-r);let o=/^\d{4}-\d{2}-\d{2}$/.test(e||"")?new Date(Number(e.slice(0,4)),Number(e.slice(5,7))-1,Number(e.slice(8,10))):null;return o?[o.getDay()]:[]}function ls(s,e){let t=String(s||"FREQ=WEEKLY").replace(/^RRULE:/,"").split(";").filter(o=>o&&!/^BYDAY=/.test(o)&&!/^FREQ=/.test(o)),a=[...new Set(e)].filter(o=>o>=0&&o<7).sort((o,i)=>o-i);return["FREQ=WEEKLY",...t,...a.length?[`BYDAY=${a.map(o=>Ai[o]).join(",")}`]:[]].join(";")}function Si(s,e){if(!e.length||!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return s;let t=new Date(Number(s.slice(0,4)),Number(s.slice(5,7))-1,Number(s.slice(8,10)));for(let a=0;a<7&&!e.includes(t.getDay());a++)t.setDate(t.getDate()+1);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`}var Zt=s=>{let e=/FREQ=(\w+)/.exec(s||"");return e?e[1]:""};async function cs(s,e=1800){let t=a=>new Promise((o,i)=>{let r=new FileReader;r.onload=()=>o(String(r.result).split(",")[1]||""),r.onerror=()=>i(r.error),r.readAsDataURL(a)});try{let a=await createImageBitmap(s,{imageOrientation:"from-image"}),o=Math.min(1,e/Math.max(a.width,a.height)),i=document.createElement("canvas");i.width=Math.round(a.width*o),i.height=Math.round(a.height*o),i.getContext("2d").drawImage(a,0,0,i.width,i.height),a.close&&a.close();let r=await new Promise(l=>i.toBlob(l,"image/jpeg",.86));return{mime:"image/jpeg",data:await t(r),url:URL.createObjectURL(r)}}catch{return{mime:s.type||"image/jpeg",data:await t(s),url:URL.createObjectURL(s)}}}function Di(s){let e=new Map(s.map(a=>[a.id,String(a.name||"").split(/\s+/).filter(Boolean)])),t=new Map;for(let a of s){let o=e.get(a.id),i=0;for(let r of s){if(r.id===a.id)continue;let l=e.get(r.id),c=0;for(;c<o.length-1&&c<l.length-1&&o[c].toLowerCase()===l[c].toLowerCase();)c++;c>=2&&c>i&&(i=c)}t.set(a.id,i?{short:o.slice(i).join(" "),group:o.slice(0,i).join(" ")}:{short:a.name,group:""})}return t}var ea=s=>n`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,kt=s=>String(s).padStart(2,"0"),ds=/^\d{4}-\d{2}-\d{2}$/;function Mi(s){let e=/^(\d{1,2}):(\d{2})/.exec(String(s||""));if(!e)return"";let t=Number(e[1]),a=Number(e[2]);return t<24&&a<60?`${kt(t)}:${kt(a)}`:""}function ps(s,e=new Date){if(!ds.test(s||""))return"";let t=Q(s);return`${ye(Ue[t.getDay()])}, ${$e(t,e)}`}function lc(s,e=1){let t=yt(s,e),a=H(t,35).getMonth()===s.getMonth()?6:5;return Array.from({length:a*7},(o,i)=>H(t,i))}function Xe(s,e,{label:t="Hor\xE1rio",cls:a=""}={}){let o=Mi(s);return n`<button type="button" class="pickf t ${a}" data-value=${o} aria-label=${`${t}: ${o||"sem hor\xE1rio"}`} @click=${i=>uc(i.currentTarget,{value:o,title:t}).then(r=>r&&e(r))}>
    <span class="pf-v">${o||"--:--"}</span>${ea("clock")}
  </button>`}function Ci(s,e,{label:t="Data",cls:a="",min:o="",max:i="",weekStart:r=1}={}){let l=ps(s);return n`<button type="button" class="pickf d ${a}" data-value=${s||""} aria-label=${`${t}: ${l||"sem data"}`} @click=${c=>mc(c.currentTarget,{value:s,title:t,min:o,max:i,weekStart:r}).then(d=>d&&e(d))}>
    <span class="pf-v">${l||"Escolher"}</span>${ea("calendar")}
  </button>`}var cc=`
.wp .ss-sheet{max-height:min(86vh,680px)}
.wp-now{padding:0 20px 4px;font:600 40px/1.1 var(--wp-display);font-variant-numeric:tabular-nums;color:var(--wp-ink);flex:none}
.wp-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 16px 8px}
.wp-lab{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ss-mut);padding:12px 4px 6px}
.wp-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.wp-cell{min-width:0;min-height:44px;padding:0;border:0;border-radius:12px;background:var(--ss-soft2);color:inherit;font:inherit;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums;cursor:pointer}
.wp-cell:focus-visible{background:var(--ss-soft);outline:none}
.wp-foot{display:flex;padding:10px 16px 14px;flex:none}
.wp-ok{flex:1;min-height:48px;border:0;border-radius:999px;background:var(--ss-a);color:var(--wp-on-a);font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.wp-ok:focus-visible{outline:2px solid var(--wp-ink);outline-offset:2px}
.wp-mhead{display:flex;align-items:center;gap:4px;padding:0 0 8px}
.wp-mhead b{flex:1;text-align:center;font-size:17px;font-weight:600}
.wp-nav{width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;flex:none}
.wp-nav:focus-visible{background:var(--ss-soft2);outline:none}
.wp-nav:disabled{opacity:.3;cursor:default}
.wp-nav svg{width:22px;height:22px}
.wp-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.wp-wd{font-size:12px;font-weight:600;color:var(--ss-mut);text-align:center;padding:2px 0 4px}
.wp-day{min-width:0;height:44px;padding:0;border:0;border-radius:14px;background:transparent;color:inherit;font:inherit;font-size:16px;font-weight:500;font-variant-numeric:tabular-nums;cursor:pointer}
.wp-day:focus-visible{background:var(--ss-soft2);outline:none}
.wp-day.out{color:var(--ss-mut)}
.wp-day.today{box-shadow:inset 0 0 0 1.5px var(--ss-a);font-weight:700}
.wp-day.on{font-weight:700}
.wp-day:disabled{opacity:.3;cursor:default;background:transparent}
.wp svg.i{width:20px;height:20px}
.wp .wp-cell.on,.wp .wp-day.on{background:var(--ss-a);color:var(--wp-on-a)}
.wp .wp-cell.on:focus-visible,.wp .wp-day.on:focus-visible{outline:2px solid var(--wp-ink);outline-offset:2px}
/* 1.147.0 (o PADROES.md, \xABO contorno do foco s\xF3 com o teclado\xBB): com o mouse e o dedo (o data-foco do teclas.js), nem o contorno nem o fundo do foco */
html:not([data-foco="teclado"]) .wp :focus-visible{outline:none}
html:not([data-foco="teclado"]) .wp .wp-cell:not(.on):focus-visible{background:var(--ss-soft2)}
html:not([data-foco="teclado"]) .wp .wp-nav:focus-visible,html:not([data-foco="teclado"]) .wp .wp-day:not(.on):focus-visible{background:transparent}

`,Le=null;function dc(){if(typeof window>"u"||typeof window.addEventListener!="function"||typeof history>"u"||window.__whenPick)return;window.__whenPick={isOpen:()=>!!Le,close:()=>Lt(null)};let s=()=>{if(document.getElementById("wp-css"))return;let e=document.createElement("style");e.id="wp-css",e.textContent=cc,(document.head||document.documentElement).appendChild(e)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",s):s(),window.addEventListener("popstate",e=>{if(Le){if(e.stopImmediatePropagation(),Le.closing)return Le.finish&&Le.finish();Le.byBack=!0,Lt(null)}})}dc();var Ei=s=>{let e=String(s||"").trim();if(/^#[0-9a-f]{6}$/i.test(e))return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)};let t=/rgba?\(([^)]+)\)/.exec(e);if(!t)return null;let a=t[1].split(/[ ,/]+/).filter(Boolean).map(Number);return{r:a[0],g:a[1],b:a[2]}},pc=(s,e)=>{let t=Ei(s)||{r:100,g:160,b:240};return`rgba(${t.r},${t.g},${t.b},${e})`};function hc(s){let e=getComputedStyle(s),t=(r,l="")=>e.getPropertyValue(r).trim()||l,a=Ei(t("--rv-bg")),o=a?(.2126*a.r+.7152*a.g+.0722*a.b)/255<.45:!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches),i=t("--rv-accent","#64b5f6");return{"--ss-bg":t("--rv-surface",o?"#1b2229":"#ffffff"),"--ss-fg":t("--rv-text",o?"#e8edf3":"#141a22"),"--ss-mut":t("--rv-muted",o?"#9aa6b4":"#5b6573"),"--ss-line2":o?"rgba(255,255,255,.18)":"rgba(0,0,0,.14)","--ss-a":i,"--ss-soft":pc(i,o?.22:.16),"--ss-soft2":o?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)","--ss-scrim":t("--rv-scrim","rgba(0,0,0,.45)"),"--ss-font":e.fontFamily||"system-ui, sans-serif","--wp-on-a":t("--rv-on-accent","#ffffff"),"--wp-ink":t("--rv-accent-ink",i),"--wp-display":t("--rv-display",e.fontFamily||"system-ui, sans-serif")}}function Ti(s,e,t,a,o){return Le||typeof document>"u"?Promise.resolve(null):new Promise(i=>{let r=document.createElement("div");if(r.className="ss-wrap wp",s)for(let[h,p]of Object.entries(hc(s)))r.style.setProperty(h,p);let l=document.createElement("div");l.className="ss-back";let c=document.createElement("div");c.className="ss-sheet",c.setAttribute("role","dialog"),c.setAttribute("aria-modal","true"),e&&c.setAttribute("aria-label",e),r.append(l,c),document.body.appendChild(r);let d=()=>Za(n`<div class="ss-grab"></div>
          <div class="ss-head"><b>${e}</b><button type="button" class="ss-x" tabindex="-1" aria-label="Fechar" @click=${()=>Lt(null)}>${ea("x")}</button></div>
          ${a(t,d)}`,c);d(),Le={wrap:r,anchor:s,resolve:i,pending:null,closing:!1,byBack:!1},l.addEventListener("click",()=>Lt(null)),r.addEventListener("keydown",h=>{h.key==="Escape"&&(h.preventDefault(),h.stopPropagation(),Lt(null))});try{history.pushState(history.state,"")}catch{}requestAnimationFrame(()=>{r.classList.add("in");let h=c.querySelector(o)||c.querySelector(".ss-x");h&&(h.scrollIntoView({block:"nearest"}),h.focus({preventScroll:!0}))})})}function Lt(s){if(!Le||Le.closing)return;Le.closing=!0,Le.pending=s;let e=Le,t=()=>{if(Le===e){Le=null,e.wrap.classList.remove("in"),e.wrap.classList.add("out"),setTimeout(()=>e.wrap.remove(),220);try{e.anchor.focus({preventScroll:!0})}catch{}e.resolve(e.pending)}};if(e.finish=t,e.byBack)return t();history.back(),setTimeout(t,400)}function uc(s,{value:e="",title:t="Hor\xE1rio"}={}){let a=Mi(e)||"09:00",o={h:Number(a.slice(0,2)),m:Number(a.slice(3,5))},i=()=>Lt(`${kt(o.h)}:${kt(o.m)}`);return Ti(s,t,o,(l,c)=>n`<div class="wp-now" aria-live="polite">${kt(l.h)}:${kt(l.m)}</div>
    <div class="wp-body">
      <div class="wp-lab" id="wp-h">Hora</div>
      <div class="wp-grid wp-h" role="group" aria-labelledby="wp-h">
        ${Array.from({length:24},(d,h)=>n`<button type="button" class="wp-cell ${h===l.h?"on":""}" aria-pressed=${h===l.h?"true":"false"} @click=${()=>(l.h=h,c())}>${kt(h)}</button>`)}
      </div>
      <div class="wp-lab" id="wp-m">Minutos</div>
      <div class="wp-grid wp-m" role="group" aria-labelledby="wp-m">
        ${Array.from({length:12},(d,h)=>h*5).map(d=>n`<button type="button" class="wp-cell ${d===l.m?"on":""}" aria-pressed=${d===l.m?"true":"false"} @click=${()=>(l.m=d,i())}>${kt(d)}</button>`)}
      </div>
    </div>
    <div class="wp-foot"><button type="button" class="wp-ok" @click=${i}>${ea("check")}Pronto</button></div>`,".wp-h .wp-cell.on")}function mc(s,{value:e="",title:t="Data",min:a="",max:o="",weekStart:i=1}={}){let r=new Date,l=ds.test(e||"")?e:"",c=l?Q(l):a&&ds.test(a)&&a>Y(r)?Q(a):r,d={month:new Date(c.getFullYear(),c.getMonth(),1)},h=m=>(!a||m>=a)&&(!o||m<=o);return Ti(s,t,d,(m,f)=>{let g=m.month,v=Y(H(g,-1)),$=Y(new Date(g.getFullYear(),g.getMonth()+1,1)),_=b=>{m.month=new Date(g.getFullYear(),g.getMonth()+b,1),f()};return n`<div class="wp-body">
      <div class="wp-mhead" data-month=${Y(g).slice(0,7)}>
        <button type="button" class="wp-nav" aria-label="Mês anterior" ?disabled=${!!a&&v<a} @click=${()=>_(-1)}>${ea("chevron-left")}</button>
        <b aria-live="polite">${ye(rt[g.getMonth()])} de ${g.getFullYear()}</b>
        <button type="button" class="wp-nav" aria-label="Próximo mês" ?disabled=${!!o&&$>o} @click=${()=>_(1)}>${ea("chevron-right")}</button>
      </div>
      <div class="wp-days">
        ${[0,1,2,3,4,5,6].map(b=>n`<span class="wp-wd" aria-hidden="true">${Ue[(b+i)%7].slice(0,1).toUpperCase()}</span>`)}
        ${lc(g,i).map(b=>{let S=Y(b);return n`<button type="button" class="wp-day ${b.getMonth()!==g.getMonth()?"out":""} ${De(b,r)?"today":""} ${S===l?"on":""}" data-d=${S} aria-label=${xe(b,r)} aria-pressed=${S===l?"true":"false"} ?disabled=${!h(S)} @click=${()=>Lt(S)}>${b.getDate()}</button>`})}
      </div>
    </div>`},".wp-day.on, .wp-day.today, .wp-day:not(.out):not(:disabled)")}var _a=s=>{if(s==null)return null;try{return structuredClone(s)}catch{return JSON.parse(JSON.stringify(s))}};function Pi(s=window){let e=s.history;if(e.__naMemoria)return e.__naMemoria;let t=[_a(e.state)],a=0,o=()=>{let l=_a(t[a]);setTimeout(()=>{let c=s.PopStateEvent;s.dispatchEvent(typeof c=="function"?new c("popstate",{state:l}):Object.assign(new s.Event("popstate"),{state:l}))},0)},i=l=>{let c=a+l;!l||c<0||c>=t.length||(a=c,o())},r={get pos(){return a},get tamanho(){return t.length}};return Object.defineProperty(e,"state",{configurable:!0,get:()=>_a(t[a])}),e.pushState=l=>{t.splice(a+1,t.length,_a(l)),a=t.length-1},e.replaceState=l=>{t[a]=_a(l)},e.back=()=>i(-1),e.forward=()=>i(1),e.go=(l=0)=>i(Number(l)||0),e.__naMemoria=r,r}(function(){if(typeof window>"u"||window.tecladoComputador)return;let s='a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]',e={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:-1/0,End:1/0},t=".btn.primary, .btn.pri, .sair-salvar, [data-principal]",a="rgb(26, 127, 55)",o="form, section, .panel, .card, .sec, [role=dialog]",i='button[aria-label^="Conversar"], [data-conversar]',r="[data-caminho], [role=tab], .tabs > button, .tabbar > button, #nav button",l="nav, aside, .side, #side, #lado",c=()=>typeof matchMedia=="function"&&matchMedia("(hover: hover) and (pointer: fine)").matches;function d(){let y=document.activeElement;for(;y&&y.shadowRoot&&y.shadowRoot.activeElement;)y=y.shadowRoot.activeElement;return y}let h=y=>!!y&&y.getClientRects().length>0&&getComputedStyle(y).visibility!=="hidden";function p(y){return[...y.querySelectorAll(s)].filter(x=>x.tabIndex>=0&&!x.hasAttribute("data-sem-tab")&&!x.closest("[inert]")&&h(x))}function m(y,x){if(!y||!x)return null;let A=[...y.querySelectorAll(x)].filter(h);return A.length?A[A.length-1]:null}let f=(y,x)=>{for(let A=x;A;A=A.parentNode||A.host)if(A===y)return!0;return!1},g=()=>!!document.querySelector(".ss-wrap"),v=y=>!!y&&!!y.matches&&y.matches('textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]):not([type="color"]):not([type="file"])'),$=null,_=y=>{let x=$?$():null;for(let A of[document.documentElement,x&&x.host])A&&A.getAttribute("data-foco")!==y&&A.setAttribute("data-foco",y)};window.tecladoComputador=function(y){let x=Object.assign({raiz:()=>document,janelas:"",grupos:".chip-row, .seg, [role=radiogroup], [role=group]",adicionar:"",principal:t,resultados:"[data-resultados]",conversar:i,abas:r},y||{});$=x.raiz;let A=[],C=(T,V,W,L=!0)=>{!T||!T.addEventListener||(T.addEventListener(V,W,L),A.push(()=>T.removeEventListener(V,W,L)))},I=(T,V)=>{if(!V)return null;if(T&&typeof T.getElementById=="function")return T.getElementById(V)||document.getElementById?.(V)||null;let W=typeof CSS<"u"&&CSS.escape?CSS.escape(V):String(V).replace(/[^a-zA-Z0-9_-]/g,"\\$&");try{return T?.querySelector?.(`#${W}`)||document.getElementById?.(V)||null}catch{return document.getElementById?.(V)||null}};window.__teclasFoco||(window.__teclasFoco=!0,window.addEventListener("pointerdown",()=>_("ponteiro"),!0)),C(window,"keydown",T=>{(T.key==="Tab"||/^(Arrow|Page)|^(Home|End)$/.test(T.key)&&!v(d()))&&_("teclado")},!0);let R=T=>!!T&&!!T.matches&&T.matches('input[type="search"], input[data-busca], [data-busca] input'),ee=T=>x.janelas&&T.closest&&T.closest(x.janelas)||x.raiz(),me=T=>{let V=ee(T);return V&&[...V.querySelectorAll(x.resultados)].find(W=>T.compareDocumentPosition(W)&Node.DOCUMENT_POSITION_FOLLOWING&&j(W).length)||null},ge=T=>{let V=ee(T),W=V?[...V.querySelectorAll('input[type="search"], input[data-busca], [data-busca] input')].filter(L=>h(L)&&L.compareDocumentPosition(T)&Node.DOCUMENT_POSITION_FOLLOWING):[];return W.length?W[W.length-1]:null},he="li, [role=listitem], [role=option], tr, [data-resultado]",le=T=>[...T.querySelectorAll(s)].filter(V=>!!V.closest(he)&&f(T,V.closest(he))&&!V.matches("input, select, textarea")),j=T=>{let V=new Set;return le(T).filter(W=>{if(W.disabled||!h(W)||W.tabIndex<0&&!W.hasAttribute("data-res"))return!1;let L=W.closest(he);return V.has(L)?!1:(V.add(L),!0)})},B=()=>{let T=x.raiz();if(T)for(let V of T.querySelectorAll(x.resultados))for(let W of le(V))W.tabIndex>=0&&(W.tabIndex=-1,W.setAttribute("data-res",""))},J=()=>{if(!x.adicionar||typeof x.adicionar!="string")return null;let T=x.raiz(),V=T?[...T.querySelectorAll(x.adicionar)].filter(W=>!W.disabled):[];return V.find(h)||V[0]||null},fe=()=>{let T=x.raiz(),V=m(T,x.janelas);if(!V){let pe=d();if(V=pe&&pe.closest&&pe!==document.body?pe.closest(o):null,!V||!f(T,V))return null}let W=[...V.querySelectorAll(x.principal)].filter(pe=>!pe.disabled&&pe.getAttribute("aria-disabled")!=="true"&&!pe.closest("[inert]")&&h(pe)),L=W.filter(pe=>getComputedStyle(pe).backgroundColor===a);return L[L.length-1]||(V.matches(x.janelas||":not(*)")?W[W.length-1]:null)||null},q='input[type="search"], input[data-busca], [data-busca] input',te=T=>T?[...T.querySelectorAll(q)].filter(V=>!V.disabled&&!V.closest("[inert]")&&h(V)):[],D=()=>{let T=x.raiz(),V=te(m(T,x.janelas)||T);return V.find(W=>!W.closest(l))||V[0]||null},U=()=>{let T=x.raiz();return!T||m(T,x.janelas)?null:te(T).find(V=>!V.closest(l))||null},G=()=>{if(!x.conversar||typeof x.conversar!="string")return null;let T=x.raiz();return(T?[...T.querySelectorAll(x.conversar)].filter(W=>!W.disabled&&!W.closest("[inert]")):[]).find(h)||null},ce=()=>{let T=x.raiz(),V=m(T,x.janelas),W=V||T,L=W?[...W.querySelectorAll(".dobrar-tudo")].filter(Ae=>!Ae.hidden&&!Ae.disabled&&!Ae.closest("[inert]")&&h(Ae)):[];if(!L.length)return null;let pe=d(),je=!V&&pe&&pe.closest&&pe!==document.body?pe.closest(o):null;return je&&L.find(Ae=>f(je,Ae))||L.find(Ae=>!Ae.closest(l))||L[0]},se=(T,V)=>{let W=(T.getAttribute("aria-label")||T.textContent||"").replace(/\s+/g," ").trim(),L=W?`${W} (${V})`:V;T.title!==L&&(T.title=L)};C(window,"pointerover",T=>{if(T.pointerType&&T.pointerType!=="mouse")return;let V=T.composedPath().find(L=>L instanceof Element&&L.matches("input")&&R(L));if(V)return V===D()&&se(V,"F1");let W=T.composedPath().find(L=>L instanceof Element&&L.matches("button, a[href], [role=button]"));W&&(W===J()?se(W,"F2"):W===fe()?se(W,"F4"):W===G()?se(W,"F3"):W.matches(".dobrar-tudo")&&W===ce()&&se(W,W.getAttribute("data-estado")==="fechar"?"F6 ou Ctrl+<":"F6 ou Ctrl+>"))},!0);let be=0;C(window,"click",T=>{if(!T.detail||!x.abas||!c())return;let V=T.composedPath().find(je=>je instanceof Element&&je.matches(x.abas));if(!V||V.matches(".fab, .tab-add, [data-sem-procurar], input, textarea, select")||typeof x.adicionar=="string"&&x.adicionar&&V.matches(x.adicionar)||x.janelas&&V.closest(x.janelas))return;let W=++be,L=0,pe=()=>{if(W!==be)return;let je=x.raiz(),Ae=d();if(Ae&&Ae!==document.body&&Ae!==V&&Ae!==(je&&je.host)&&Ae.isConnected&&!V.contains(Ae)&&!(Ae.closest&&Ae.closest(x.abas)))return;let st=U();if(st){d()!==st&&st.focus({preventScroll:!0});return}++L<10&&setTimeout(pe,60)};setTimeout(pe,0)},!0),C(window,"keydown",T=>{if(T.defaultPrevented||T.altKey||g())return;if(T.ctrlKey||T.metaKey){let ne=T.key===">"||T.code==="Period"?"abrir":T.key==="<"||T.code==="Comma"?"fechar":"";if(!ne||T.repeat)return;let _e=ce();if(!_e||!window.dobrarTudo)return;T.preventDefault(),T.stopPropagation(),window.dobrarTudo.alternar(_e,ne);return}let V=x.raiz(),W=m(V,x.janelas),L=d();if(T.key==="F6"){let ne=T.shiftKey||T.repeat?null:ce();if(!ne)return;T.preventDefault(),T.stopPropagation(),ne.click();return}if(T.key==="F3"){if(T.shiftKey||T.repeat||W||!x.conversar)return;let ne=typeof x.conversar=="function"?null:G();if(typeof x.conversar!="function"&&!ne)return;T.preventDefault(),T.stopPropagation(),ne?ne.click():x.conversar();return}if(T.key==="F1"){let ne=T.shiftKey||T.repeat?null:D();if(!ne)return;T.preventDefault(),T.stopPropagation(),_("teclado"),ne.focus(),ne.select?.();return}if(T.key==="F2"||T.key==="F4"){if(T.shiftKey||T.repeat)return;if(T.key==="F2"){if(W||!x.adicionar)return;if(T.preventDefault(),typeof x.adicionar=="function")x.adicionar();else{let _e=J();_e&&_e.click()}return}let ne=fe();if(!ne)return;T.preventDefault(),T.stopPropagation(),L&&L!==ne&&L.matches&&L.matches("input, textarea, select, [contenteditable]")&&L.blur(),setTimeout(()=>{let _e=fe()||ne;_e.isConnected&&_e.click()},0);return}let pe=ne=>ne&&ne.closest&&ne.matches("button, [role=radio]")?ne.closest(x.grupos):null,je=(ne,_e=!0,Oe=L)=>{let ca=new Set,Ge=[];for(let Pe of p(W)){let Ye=pe(Pe);if(!Ye){Ge.push(Pe);continue}if(ca.has(Ye))continue;ca.add(Ye);let dt=p(Ye).filter(zt=>pe(zt)===Ye);Ge.push(dt.find(zt=>zt.classList.contains("on")||zt.getAttribute("aria-checked")==="true"||zt.getAttribute("aria-pressed")==="true")||dt[0]||Pe)}if(!Ge.length)return null;let qt=f(W,Oe)?pe(Oe):null,ct=qt?Ge.findIndex(Pe=>pe(Pe)===qt):Ge.indexOf(Oe);return ct<0&&!f(W,Oe)&&(ct=ne?0:-1),!_e&&(ne?ct<=0:ct>=Ge.length-1)?null:ne?Ge[(ct<=0?Ge.length:ct)-1]:Ge[(ct+1)%Ge.length]},Ae=L&&L.closest&&L.closest(he)?L.closest(x.resultados):null;if(T.key==="Tab"){if(B(),Ae){let _e=ge(Ae);if(T.shiftKey&&_e){T.preventDefault(),_e.focus();return}if(!W)return;let Oe=je(!1,!0,_e||L);if(!Oe)return;T.preventDefault(),Oe.focus();return}if(!W)return;let ne=je(T.shiftKey);if(!ne)return;T.preventDefault(),ne.focus();return}if(!(T.key in e)||!L||!L.closest)return;if(T.key==="ArrowDown"&&R(L)){let ne=me(L),_e=ne?j(ne):[];if(!_e.length)return;B(),T.preventDefault(),T.stopPropagation(),_("teclado"),_e[0].focus();return}if(Ae&&(T.key==="ArrowUp"||T.key==="ArrowDown"||T.key==="Home"||T.key==="End")){let ne=j(Ae),_e=ne.findIndex(Oe=>Oe===L||Oe.contains(L));if(_e<0)return;if(T.preventDefault(),T.stopPropagation(),T.key==="Home")ne[0].focus();else if(T.key==="End")ne[ne.length-1].focus();else if(T.key==="ArrowDown")ne[Math.min(ne.length-1,_e+1)].focus();else if(_e>0)ne[_e-1].focus();else{let Oe=ge(Ae);Oe&&Oe.focus()}return}if(L.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable]'))return;let st=L.closest(x.grupos);if(!st||W&&!f(W,st))return;let mt=[...st.querySelectorAll("button:not([disabled]), [role=radio], [role=tab]")].filter(ne=>h(ne)&&ne.closest(x.grupos)===st),Vs=mt.indexOf(L);if(Vs<0||mt.length<2)return;if(T.key==="ArrowUp"||T.key==="ArrowDown"){let ne=T.key==="ArrowDown",_e=L.getBoundingClientRect(),Oe=_e.top+_e.height/2,ca=_e.left+_e.width/2,Ge=Pe=>{let Ye=Pe.getBoundingClientRect();return[Ye.left+Ye.width/2,Ye.top+Ye.height/2]},qt=mt.filter(Pe=>Pe!==L).map(Pe=>[Pe,...Ge(Pe)]).filter(([,,Pe])=>ne?Pe>Oe+_e.height/2:Pe<Oe-_e.height/2);if(qt.length){let Pe=ne?Math.min(...qt.map(dt=>dt[2])):Math.max(...qt.map(dt=>dt[2])),Ye=qt.filter(dt=>Math.abs(dt[2]-Pe)<_e.height/2);Ye.sort((dt,zt)=>Math.abs(dt[1]-ca)-Math.abs(zt[1]-ca)),T.preventDefault(),T.stopPropagation(),Ye[0][0].focus();return}if(!W)return;let ct=je(!ne,!1);T.preventDefault(),T.stopPropagation(),ct&&ct.focus();return}T.preventDefault(),T.stopPropagation();let Bo=e[T.key],Rl=Bo===-1/0?0:Bo===1/0?mt.length-1:Math.max(0,Math.min(mt.length-1,Vs+Bo));mt[Rl].focus()},!0);let ze=(T,V,W=!0)=>{C(window,T,V,W);let L=x.raiz();L&&L!==document&&C(L,T,V,W)};ze("contentvisibilityautostatechange",T=>{let V=T.target;V&&V.setAttribute&&V.setAttribute("data-offscreen",T.skipped?"true":"false")},!0);let lt=0,ot="",Ne=T=>{if(x.realce===!1||!R(T.target))return;let V=T.target.value||"";clearTimeout(lt),lt=setTimeout(()=>{V!==ot&&(ot=V,P(x.raiz(),V))},150)};ze("input",Ne,!0),ze("search",Ne,!0),ze("click",T=>{if(T.defaultPrevented||typeof HTMLDialogElement<"u"&&"closedBy"in HTMLDialogElement.prototype)return;let V=T.target;if(!V||V.localName!=="dialog"||!V.open||V.getAttribute("closedby")!=="any")return;let W=V.getBoundingClientRect();if(!(W.top<=T.clientY&&T.clientY<=W.top+W.height&&W.left<=T.clientX&&T.clientX<=W.left+W.width)){let pe=typeof CustomEvent=="function"?new CustomEvent("cancel",{cancelable:!0}):null;(!pe||V.dispatchEvent?.(pe)!==!1)&&V.close?.()}},!1);let Qt=b(x.raiz());return()=>{$===x.raiz&&($=null);for(let T of A)T();A.length=0,clearTimeout(lt),Qt?.()}};function b(y){if(!(y&&y.host))return w(y);let x=null,A=null,C=()=>{let R=y.querySelector?.("main")||null;R!==x&&(A?.(),A=null,x=R,R&&(A=w(y)))},I=typeof MutationObserver=="function"?new MutationObserver(C):null;return I?.observe(y,{childList:!0,subtree:!0}),C(),()=>{I?.disconnect?.(),A?.()}}let S="M12 19V5M5 12l7-7 7 7",M="M12 5v14M19 12l-7 7-7-7",k=160;function w(y){let x=!!(y&&y.host),A=x?y.querySelector?.("main"):null;if(x&&!A)return()=>{};let C=x?y:document.head,I=x?A:document.body;if(!I||!C||(x?y.querySelector?.("#mwg-rolagem-css"):document.getElementById?.("mwg-rolagem-css")))return()=>{};let R=document.createElement("style");R.id="mwg-rolagem-css";let ee=L=>document.createElementNS?document.createElementNS("http://www.w3.org/2000/svg",L):document.createElement(L),me=(L,pe)=>`.mwg-topo{position:fixed;right:16px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:25;width:44px;height:44px;border-radius:50%;border:1px solid color-mix(in srgb,currentColor 16%,${L});background:${L};color:${pe};box-shadow:0 4px 16px rgba(0,0,0,.16);display:grid;place-items:center;cursor:pointer;visibility:hidden;opacity:0;pointer-events:none;translate:0 12px;transition:visibility .22s,opacity .22s ease,translate .22s ease}`,ge=[".mwg-topo svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}","@media (min-width:900px){.mwg-topo{bottom:24px;right:24px}}","@media (prefers-reduced-motion:reduce){.mwg-topo{transition:none}}"],he=L=>[`${L}[data-rolagem-modo='fim'] .mwg-topo{left:calc(var(--mwg-fim-x,50%) - 22px);right:auto;bottom:var(--mwg-fim-y,24px)}`,`${L}[data-rolagem-modo='fim']:not([data-longe='1']) .mwg-topo{visibility:hidden;opacity:0;pointer-events:none;translate:0 12px}`,`${L}[data-rolagem-modo='fim'][data-longe='1'] .mwg-topo{visibility:visible;opacity:1;pointer-events:auto;translate:0 0}`];R.textContent=x?[".mwg-prog{position:sticky;left:0;top:0;width:100%;height:2.5px;margin-bottom:-2.5px;pointer-events:none;z-index:20;transform-origin:0 50%;transform:scaleX(0);background:var(--rv-accent,#1a7f37)}","@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:scroll()){@keyframes mwg-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}.mwg-prog{animation:mwg-grow auto linear both;animation-timeline:scroll(nearest block)}}}",".mwg-sentinela{height:0;width:0;visibility:hidden;pointer-events:none}",me("var(--rv-surface,#fff)","var(--rv-text,#111)"),...ge,".mwg-topo:focus-visible{outline:2px solid var(--rv-accent,#1a7f37);outline-offset:2px}","main[data-rolado='1'] .mwg-topo{visibility:visible;opacity:1;pointer-events:auto;translate:0 0}",...he("main"),".root:has(.sheet,.sair-caixa,dialog[open]) .mwg-topo{visibility:hidden!important;opacity:0!important;pointer-events:none!important}"].join(`
`):[".mwg-prog{position:fixed;left:0;top:0;width:100%;height:2.5px;pointer-events:none;z-index:28;transform-origin:0 50%;transform:scaleX(0);background:var(--a,var(--accent,var(--verde,#1a7f37)))}","@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:scroll()){@keyframes mwg-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}.mwg-prog{animation:mwg-grow auto linear both;animation-timeline:scroll(root block)}}}","html{container-type:scroll-state}",".mwg-sentinela{position:absolute;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none}",me("var(--surface,var(--card,#fff))","var(--ink,var(--text,#111))"),...ge,".mwg-topo:focus-visible{outline:2px solid var(--a,var(--accent,#1a7f37));outline-offset:2px}","html[data-rolado='1'] .mwg-topo{visibility:visible;opacity:1;pointer-events:auto;translate:0 0}","@supports (container-type:scroll-state){@container scroll-state(scrollable:top){.mwg-topo{visibility:visible;opacity:1;pointer-events:auto;translate:0 0}}}",...he("html"),"body:has(dialog[open],.folha.on,.chat.on,.janela:not([hidden]),.jn-fundo:not([hidden]),.sair-fundo:not([hidden])) .mwg-topo{visibility:hidden!important;opacity:0!important;pointer-events:none!important}"].join(`
`),C.appendChild(R);let le=document.createElement("div");le.className="mwg-prog",le.setAttribute("aria-hidden","true");let j=document.createElement("div");j.className="mwg-sentinela",j.setAttribute("aria-hidden","true"),I.insertBefore(j,I.firstChild||null),I.insertBefore(le,j);let B=document.createElement("button");B.type="button",B.className="mwg-topo",B.setAttribute("aria-label","Ir para o come\xE7o"),B.setAttribute("title","Ir para o come\xE7o");let J=ee("svg");J.setAttribute("viewBox","0 0 24 24"),J.setAttribute("aria-hidden","true");let fe=ee("path");fe.setAttribute("d",S),J.appendChild(fe),B.appendChild(J);let q=x?A:window,te=x?A:document.documentElement,D=x?A:document,U=null,G=()=>U||D.querySelector?.('h1, [role="heading"][aria-level="1"]')||(x?A:document.querySelector?.('main, [role="main"], #view'))||null,ce=L=>{L&&(L.hasAttribute?.("tabindex")||L.setAttribute("tabindex","-1"),L.focus?.({preventScroll:!0}))},se=L=>!!L&&(L.scrollHeight||0)>(L.clientHeight||0)+1&&/auto|scroll/.test(String(getComputedStyle(L).overflowY)),be=()=>x?A:document.scrollingElement||document.documentElement,ze=()=>{if(se(U))return U.scrollHeight-(U.scrollTop||0)-U.clientHeight;let L=be(),pe=x?L.scrollTop||0:window.scrollY||0;return(L.scrollHeight||0)-pe-((x?L.clientHeight:window.innerHeight)||0)},lt=()=>{I.isConnected!==!1&&!(B.parentNode&&j.parentNode&&le.parentNode)&&(I.insertBefore(B,I.firstChild||null),I.insertBefore(j,B),I.insertBefore(le,j),Qt?.observe?.(j));let L=D.querySelector?.('[data-rolagem="fim"]'),pe=L&&L.getClientRects().length?L:null;if(pe!==U){U=pe;let mt=pe?"Ir para o fim":"Ir para o come\xE7o";B.setAttribute("aria-label",mt),B.setAttribute("title",mt),fe.setAttribute("d",pe?M:S),pe?te.setAttribute("data-rolagem-modo","fim"):te.removeAttribute("data-rolagem-modo")}if(!U)return te.removeAttribute("data-longe");te.setAttribute("data-longe",ze()>k?"1":"0");let je=U.getBoundingClientRect(),Ae=D.querySelector?.("[data-rolagem-pe]"),st=Ae&&Ae.getClientRects().length?Ae.getBoundingClientRect():null;B.style.setProperty("--mwg-fim-x",Math.round(je.left+je.width/2)+"px"),B.style.setProperty("--mwg-fim-y",(st?Math.max(0,Math.round((window.innerHeight||0)-st.top))+12:24)+"px")},ot=!1,Ne=()=>{if(ot)return;ot=!0;let L=()=>{ot=!1,lt()};typeof requestAnimationFrame=="function"?requestAnimationFrame(L):L()};B.addEventListener("click",()=>{let pe=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";if(U)return se(U)?U.scrollTo?.({top:U.scrollHeight,behavior:pe}):q.scrollTo?.({top:be().scrollHeight||0,behavior:pe}),ce(U);q.scrollTo?.({top:0,behavior:pe}),ce(G())}),B.addEventListener("focusout",L=>{L.relatedTarget||ce(G()||document.body)}),I.insertBefore(B,j.nextSibling||null);let Qt=null;(x||!(typeof CSS<"u"&&CSS.supports?.("container-type","scroll-state")))&&typeof IntersectionObserver=="function"&&(Qt=new IntersectionObserver(L=>{for(let pe of L)te?.setAttribute("data-rolado",pe.isIntersecting?"0":"1")},x?{root:A}:void 0),Qt.observe(j));let T=typeof MutationObserver=="function"?new MutationObserver(Ne):null;T?.observe(x?y:document.body,{childList:!0,subtree:!0});let V=x?A:window;V.addEventListener?.("scroll",Ne,{passive:!0});let W=x?y:document;return W.addEventListener?.("scroll",Ne,{passive:!0,capture:!0}),window.addEventListener?.("resize",Ne),Ne(),()=>{Qt?.disconnect?.(),T?.disconnect?.(),V.removeEventListener?.("scroll",Ne,{passive:!0}),W.removeEventListener?.("scroll",Ne,{passive:!0,capture:!0}),window.removeEventListener?.("resize",Ne),te.removeAttribute?.("data-rolagem-modo"),te.removeAttribute?.("data-longe");for(let L of[R,le,j,B])L.parentNode&&L.parentNode.removeChild(L)}}let z="script, style, input, textarea, .busca-rapida, .busca, .search-box, [data-busca-fora], nav, aside, .side, #side, .brand-head, .top-acts, #tabbar",O=y=>y.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();function P(y,x,A="busca-rapida"){if(typeof CSS>"u"||!CSS.highlights||typeof Highlight>"u"||typeof Range>"u")return 0;CSS.highlights.delete(A);let C=O(String(x||"")).replace(/\s+/g," ").trim();if(!C||!y||!document.createTreeWalker)return 0;let I=document.createTreeWalker(y,4),R=[];for(let ee=I.nextNode();ee;ee=I.nextNode()){let me=ee.nodeValue||"";if(me.length<C.length||!O(me).includes(C))continue;let ge=ee.parentElement;if(!ge||ge.closest(z))continue;let he=[],le=[];for(let J=0;J<me.length;J++){let fe=O(me[J]);for(let q=0;q<fe.length;q++)he.push(fe[q]),le.push(J)}let j=he.join(""),B=j.indexOf(C);for(;B!==-1;){let J=new Range;J.setStart(ee,le[B]),J.setEnd(ee,le[B+C.length-1]+1),R.push(J),B=j.indexOf(C,B+C.length)}}return R.length&&CSS.highlights.set(A,new Highlight(...R)),R.length}window.realcarBusca=P})();(function(){if(typeof window>"u"||window.abaNova)return;let s=/^\/(?:(?:app|hassio\/ingress)\/[^/]+|[a-z0-9]+_[a-z0-9_.-]+(?=\/|$))/,e=/^\/api\/hassio_ingress\//;function t(){let l=[];try{window.parent&&window.parent!==window&&l.push(window.parent)}catch{}try{window.top&&window.top!==window&&window.top!==window.parent&&l.push(window.top)}catch{}for(let c of l){let d;try{d=String(c.location.pathname)}catch{continue}if(e.test(d))return null;let h=s.exec(d);if(h)return c.location.origin+h[0]}return null}function a(l){let c=t();if(!c)return null;let d=String(l||"").trim();return!d||d==="/"?c:c+(d[0]==="/"?d:"/"+d)}function o(l){let c=l.composedPath?l.composedPath():[];for(let d of c)if(d&&d.nodeType===1&&d.hasAttribute("data-caminho"))return d;return null}function i(l){let c=a(l.getAttribute("data-caminho"));return c?(window.open(c,"_blank","noopener"),!0):!1}function r(l){l=l||document,!l.__abaNova&&(l.__abaNova=!0,l.addEventListener("mousedown",c=>{c.button===1&&o(c)&&t()&&c.preventDefault()},!0),l.addEventListener("auxclick",c=>{if(c.button!==1)return;let d=o(c);d&&i(d)&&(c.preventDefault(),c.stopPropagation())},!0),l.addEventListener("click",c=>{if(c.button!==0||!(c.ctrlKey||c.metaKey))return;let d=o(c);d&&i(d)&&(c.preventDefault(),c.stopImmediatePropagation())},!0))}window.abaNova={ligar:r,endereco:a}})();(function(){if(typeof window>"u"||window.dobrarTudo)return;let s=g=>`<svg class="dt-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`,e=s('<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>'),t=s('<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'),a=g=>g.getClientRects().length>0,o=g=>g.getAttribute("aria-expanded")!=="false",i=g=>g.getRootNode();function r(g,v=i(g),$=null){let _=g.getAttribute("data-escopo"),b=_&&_[0]==="^"?$||g.closest(_.slice(1)):_&&v.querySelector&&v.querySelector(_)||v;return!b||!b.querySelectorAll?[]:[...b.querySelectorAll(g.getAttribute("data-cabecas")||"[aria-expanded]")].filter(S=>S!==g&&S.hasAttribute("aria-expanded")&&a(S))}function l(g){for(let v of c.get(g)||[])for(let $ of g.querySelectorAll(v.janela)){if($.hasAttribute("data-sem-dobrar"))continue;let _=$.querySelector(".dobrar-linha > .dobrar-tudo");if(_&&!_.parentElement.classList.contains("dt-janela"))continue;let b=v.cabeca?$.querySelector(v.cabeca):null;if(_){let k=_.parentElement;if(b?k.previousElementSibling===b:k.parentElement===$)continue;k.remove()}let S=document.createElement("div");S.className="dobrar-linha dt-janela";let M=document.createElement("button");M.type="button",M.className="dobrar-tudo",M.tabIndex=-1,M.hidden=!0,M.setAttribute("data-cabecas",v.cabecas),M.setAttribute("data-escopo","^"+v.janela),S.appendChild(M),b?b.after(S):$.prepend(S)}}let c=new WeakMap;function d(g){if(!(!g||!g.querySelectorAll)){l(g);for(let v of g.querySelectorAll(".dobrar-tudo")){let $=r(v,g),_=$.some(o),b=_?"Fechar tudo":"Abrir tudo",S=$.length<(Number(v.getAttribute("data-min"))||(v.hasAttribute("data-todas")?1:2));v.hidden!==S&&(v.hidden=S),v.getAttribute("tabindex")!=="-1"&&v.setAttribute("tabindex","-1"),v.getAttribute("data-estado")!==(_?"fechar":"abrir")&&(v.setAttribute("data-estado",_?"fechar":"abrir"),v.innerHTML=`${_?e:t}<span class="dt-l">${b}</span>`),v.title!==b&&(v.title=b)}}}async function h(g,v){let $=i(g),_=g.getAttribute("data-escopo")||"",b=_[0]==="^"?_.slice(1):"",S=b?[...$.querySelectorAll(b)].indexOf(g.closest(b)):-1,M=()=>b?g.isConnected?g.closest(b):$.querySelectorAll(b)[S]||null:null,k=v==="fechar"||v==="abrir"?v==="fechar":r(g,$).some(o),w=g.hasAttribute("data-todas");w&&await p($,!0);let z=new Set;for(let O=0;O<400;O++){let P=M();if(b&&!P)break;let y=r(g,$,P).find(x=>o(x)===k&&!z.has(x));if(!y)break;z.add(y),y.click()}w&&await p($,!1),d($),setTimeout(()=>d($),80)}async function p(g,v){let $=new CustomEvent("dobrartudo-todas",{detail:{liga:v,espera:null}});g.dispatchEvent($),$.detail.espera&&await $.detail.espera}let m=new WeakSet;function f(g,v={}){if(!g)return;if(v.janelas&&c.set(g,[...c.get(g)||[],...v.janelas]),m.has(g))return d(g);m.add(g);let $=!1,_=()=>{$||($=!0,requestAnimationFrame(()=>{$=!1,d(g)}))};new MutationObserver(_).observe(g,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["aria-expanded","hidden"]}),g.addEventListener("click",b=>{let S=b.target&&b.target.closest&&b.target.closest(".dobrar-tudo");S&&(b.preventDefault(),h(S))}),g.addEventListener("beforematch",b=>{let S=b.target&&b.target.closest&&b.target.closest(".fechada")?.querySelector('[aria-expanded="false"]');S&&S.click()}),_()}window.dobrarTudo={observar:f,rotular:d,alternar:h}})();(function(){"use strict";if(typeof window>"u"||window.semCorte)return;var s=".seg > button, .btn, .chip, .pick, .pk, .escolha",e=.8,t=.05,a=["sc-sem-ic","sc-quebra","sc-parte"],o="(min-width: 1000px)",i=8,r=`.sc-linha { grid-template-columns: repeat(var(--sc-n), minmax(0, 1fr)) !important; }
.sc-sem-ic > svg, .sc-sem-ic > .ic { display: none !important; }
.sc-quebra { white-space: normal !important; height: auto !important; text-overflow: clip !important; line-height: 1.15 !important; }
.sc-quebra * { white-space: normal !important; text-overflow: clip !important; }
.sc-parte, .sc-parte * { overflow-wrap: anywhere !important; word-break: break-word !important; }
`,l=new WeakMap,c=new WeakSet,d=new WeakMap;function h(x){return!!(x.textContent||"").trim()}function p(x){if(!x.getClientRects().length)return!1;if(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+2)return!0;for(var A=x.querySelectorAll("*"),C=0;C<A.length;C++){var I=A[C];if(!(I.closest("svg")||I.closest("[data-sc-fora]"))){var R=I.clientWidth;if(R&&I.scrollWidth>R+1)return!0}}return!1}function m(x,A){A.antes||(A.antes=["font-size","min-height"].map(function(C){return[C,x.style.getPropertyValue(C),x.style.getPropertyPriority(C)]}))}function f(x){var A=d.get(x);A&&(a.forEach(function(C){x.classList.contains(C)&&x.classList.remove(C)}),A.antes&&A.antes.forEach(function(C){C[1]?x.style.setProperty(C[0],C[1],C[2]):x.style.removeProperty(C[0])}),d.delete(x))}function g(x,A,C){var I=d.get(x);if(I||(I={n:0,k:1,letra:0,antes:null},d.set(x,I)),A>=1&&!x.classList.contains("sc-sem-ic")&&x.classList.add("sc-sem-ic"),A>=2&&!x.classList.contains("sc-quebra")){m(x,I);var R=x.offsetHeight;R&&x.style.setProperty("min-height",R+"px","important"),x.classList.add("sc-quebra")}A>=3&&I.k!==C&&(m(x,I),I.letra||(I.letra=parseFloat(getComputedStyle(x).fontSize)||0),I.letra&&x.style.setProperty("font-size",(I.letra*C).toFixed(2)+"px","important"),I.k=C),A>=4&&!x.classList.contains("sc-parte")&&x.classList.add("sc-parte"),A>I.n&&(I.n=A)}function v(x,A,C){x.forEach(function(I){g(I,A,C)})}function $(x){return x.some(p)}function _(){return typeof window.matchMedia=="function"&&window.matchMedia(o).matches}function b(x){x.classList.remove("sc-linha"),x.style.removeProperty("--sc-n")}function S(x){return Math.max.apply(null,x.map(function(A){return A.offsetHeight}))}function M(x,A){if(!_()||A.length<2||A.length>i||!x.classList||x.hasAttribute("data-sc-grade"))return!1;var C=Array.prototype.filter.call(x.children,function(R){return R.getClientRects().length});if(C.length!==A.length||C.some(function(R){return A.indexOf(R)<0}))return!1;var I=getComputedStyle(x).display;return I==="grid"||I==="inline-grid"}function k(x,A){var C=x.classList&&x.classList.contains("sc-linha");if(!M(x,A))return C&&b(x),!1;if(C)return x.style.setProperty("--sc-n",String(A.length)),$(A)?(b(x),!1):!0;var I={};if(A.forEach(function(ee){I[Math.round(ee.getBoundingClientRect().top)]=1}),Object.keys(I).length<2)return!1;var R=S(A);return x.style.setProperty("--sc-n",String(A.length)),x.classList.add("sc-linha"),!$(A)&&S(A)<=R+1?!0:(b(x),!1)}function w(x,A,C){for(v(x,A,C);A<4&&$(x);)A<3?A++:C-t>=e-1e-9?C=Math.round((C-t)*100)/100:A=4,A===3&&C===1&&(C=1-t),v(x,A,C)}function z(x){var A=l.get(x);return A||(A={botoes:s,pedido:!1,tudo:!0,mo:null,folha:null,tag:null,largura:-1},l.set(x,A)),A}function O(x,A){if(x.nodeType!==9&&"adoptedStyleSheets"in x&&typeof CSSStyleSheet=="function"){if(A.folha&&x.adoptedStyleSheets.indexOf(A.folha)>=0)return;try{var C=A.folha||new CSSStyleSheet;A.folha||C.replaceSync(r),A.folha=C,x.adoptedStyleSheets=x.adoptedStyleSheets.concat([C]);return}catch{A.folha=null}}var I=x.nodeType===9?x.head||x.documentElement:x;if(!(A.tag&&A.tag.parentNode===I)){var R=x.nodeType===9?x:x.ownerDocument||document;A.tag=R.createElement("style"),A.tag.setAttribute("data-semcorte",""),A.tag.textContent=r,I.appendChild(A.tag)}}function P(x,A){A===void 0&&(A=!0);var C=z(x);O(x,C),A&&Array.prototype.forEach.call(x.querySelectorAll(".sc-linha"),b);var I=new Map;Array.prototype.forEach.call(x.querySelectorAll(C.botoes),function(ee){if(ee.closest("[data-sc-fora]")||!h(ee))return f(ee);A&&f(ee);var me=ee.parentNode;I.has(me)||I.set(me,[]),I.get(me).push(ee)});var R=0;return I.forEach(function(ee,me){var ge=0,he=1;if(ee.forEach(function(le){var j=d.get(le);j&&j.n>ge&&(ge=j.n),j&&j.k<he&&(he=j.k)}),!(!ge&&k(me,ee))){if(ge)w(ee,ge,he);else if($(ee))w(ee,1,1);else return;R++}}),C.mo&&C.mo.takeRecords(),R}function y(x,A){if(!x||c.has(x))return;var C=z(x);A&&A.botoes&&(C.botoes=A.botoes),c.add(x);var I=window.requestAnimationFrame?function(ge){window.requestAnimationFrame(ge)}:function(ge){setTimeout(ge,16)};function R(ge){ge&&(C.tudo=!0),!C.pedido&&(C.pedido=!0,I(function(){var he=C.tudo;C.pedido=!1,C.tudo=!1,P(x,he)}))}typeof MutationObserver=="function"&&(C.mo=new MutationObserver(function(){R(!1)}),C.mo.observe(x,{subtree:!0,childList:!0,characterData:!0,attributes:!0,attributeFilter:["class","hidden","open","aria-pressed","aria-expanded"]}));var ee=x.host||x.documentElement;typeof ResizeObserver=="function"&&ee&&new ResizeObserver(function(ge){var he=Math.round(ge[0].contentRect.width);he!==C.largura&&(C.largura=he,R(!0))}).observe(ee);var me=x.nodeType===9?x:x.ownerDocument;me&&me.fonts&&me.fonts.ready&&me.fonts.ready.then(function(){R(!0)},function(){}),R(!0)}window.semCorte={observar:y,conferir:P,corta:p,SELETOR:s}})();var qi=["dom","seg","ter","qua","qui","sex","s\xE1b"],zi={mensagem:"Mensagens",fotos:"Fotos",sugestao:"Sugest\xF5es",conversa:"Conversa"},Oi={erro:"erro",cota:"sem cota",formato:"resposta fora do formato"},At=s=>String(s).padStart(2,"0"),hs=s=>`${s.getFullYear()}-${At(s.getMonth()+1)}-${At(s.getDate())}`,so=s=>{let[e,t,a]=s.split("-").map(Number);return new Date(e,t-1,a)},Ii=s=>String(Math.round(s*10)/10).replace(".",","),Fi=s=>s>=1e3?`${Ii(s/1e3)} mil`:String(Math.round(s||0)),Ri=s=>`${s} ${s===1?"chamada":"chamadas"}`,fc=(s,e={})=>e[s]||(s||"").replace(/^ai_task\./,"").replace(/_/g," ")||"padr\xE3o do Home Assistant",gc=(s,e)=>{let t=new Date(s);if(!Number.isFinite(t.getTime()))return"";let a=`${At(t.getHours())}:${At(t.getMinutes())}`;return hs(t)===hs(e)?`hoje ${a}`:`${At(t.getDate())}/${At(t.getMonth()+1)} ${a}`},io=(s,e)=>n`<a href=${s} target="_blank" rel="noopener">${e}</a>`,vc=[[/google|gemini/,()=>n`Gemini: consumo e cota no ${io("https://aistudio.google.com/","Google AI Studio")}, em Dashboard › Usage (o site é em inglês); o saldo dos créditos, em Billing.`],[/openai|chatgpt|gpt/,()=>n`OpenAI: consumo e custo em ${io("https://platform.openai.com/usage","platform.openai.com/usage")}.`],[/anthropic|claude/,()=>n`Claude: consumo e custo no ${io("https://platform.claude.com/usage","Claude Console")}; o saldo dos créditos, em ${io("https://platform.claude.com/settings/billing","Billing")}.`]];function bc(s,e={}){let t=s.map(o=>`${o} ${e[o]||""}`).join(" ").toLowerCase(),a=vc.filter(([o])=>o.test(t));return a.length?a.map(([,o])=>n`<p class="uso-note">${o()}</p>`):n`<p class="uso-note">O consumo exato fica no painel do provedor da IA.</p>`}function Ni({u:s,day:e,onDay:t,head:a,app:o,using:i="",names:r={}}){if(!s||!s.hoje)return n`<div class="panel uso-panel" id="uso-ia">${a}<p class="panel-lead">Carregando…</p></div>`;let l=new Date,c=hs(l),d=b=>b.cota?n`<span class="s alert">${b.cota} ${b.cota>1?"vezes":"vez"} sem cota</span>`:b.erros?n`<span class="s alert">${b.erros} com erro</span>`:n`<span class="s">≈ ${Fi(b.tokens)} tokens</span>`,h=(b,S)=>n`<div class="uso-tile"><span class="k">${b}</span><span class="v">${S.chamadas||0}</span>${d(S)}</div>`,p=s.dias||[],m=Math.max(1,...p.map(b=>b.chamadas||0)),f=p.find(b=>b.dia===e)||p.find(b=>b.dia===c)||{dia:c,chamadas:0,erros:0,cota:0},g=b=>b.dia===c?"hoje":qi[so(b.dia).getDay()],v=s.semana&&s.semana.tipos||{},$=[...Object.keys(s.mes&&s.mes.ias||{}),...Object.keys(s.semana&&s.semana.ias||{}),...[].concat(i)].filter(Boolean),_=s.ultimas||[];return n`<div class="panel uso-panel" id="uso-ia">
    ${a}
    <div class="uso-tiles">${h("Hoje",s.hoje)}${h("7 dias",s.semana)}${h("Este m\xEAs",s.mes)}</div>
    <div class="uso-chart" role="group" aria-label="Chamadas de IA nos últimos 7 dias">
      ${p.map(b=>{let S=b.chamadas?Math.max(4,Math.round(b.chamadas/m*100)):0;return n`<button type="button" class="uso-bar ${b.dia===c?"today":""}" aria-pressed=${b.dia===f.dia?"true":"false"} aria-label="${g(b)}: ${Ri(b.chamadas)}" @click=${()=>t(b.dia)}><i style="height:${S}%"></i></button>`})}
    </div>
    <div class="uso-days" aria-hidden="true">${p.map(b=>n`<span>${g(b)}</span>`)}</div>
    <p class="uso-cap" aria-live="polite">${f.dia===c?"Hoje":`${qi[so(f.dia).getDay()]}, ${At(so(f.dia).getDate())}/${At(so(f.dia).getMonth()+1)}`}: <b>${Ri(f.chamadas)}</b>${f.erros?`, ${f.erros} com erro`:""}${f.cota?`, ${f.cota} sem cota`:""}.</p>
    ${Object.keys(v).length?n`<ul class="uso-kinds">${Object.keys(v).sort((b,S)=>v[S]-v[b]).map(b=>n`<li>${zi[b]||b} <b>${v[b]}</b></li>`)}</ul>`:u}
    <details class="uso-last">
      <summary><svg class="uso-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg><span>Últimas chamadas${_.length?` (${_.length})`:""}</span><svg class="uso-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <ul>
        ${_.length?_.map(b=>n`<li><b>${zi[b.tipo]||b.tipo}</b><span>${fc(b.ia,r)}</span>${Oi[b.resultado]?n`<span class="r-err">${Oi[b.resultado]}</span>`:u}
                <span class="t">${Ii(b.segundos)} s · ≈ ${Fi(b.tokens)} tokens${b.imagens?` \xB7 ${b.imagens} ${b.imagens>1?"imagens":"imagem"}`:""} · ${gc(b.quando,l)}</span></li>`):n`<li>Nenhuma chamada ainda.</li>`}
      </ul>
    </details>
    ${bc($,r)}
  </div>`}var ji=`
  .uso-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 4px 0 12px; }
  .uso-tile { background: var(--rv-bg); border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .uso-tile .k { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--rv-muted); }
  .uso-tile .v { font-family: var(--rv-display); font-weight: 700; font-size: 30px; line-height: 1.05; color: var(--rv-text); font-variant-numeric: tabular-nums; }
  .uso-tile .s { font-size: 12.5px; color: var(--rv-muted); line-height: 1.3; }
  .uso-tile .s.alert { color: var(--rv-late); font-weight: 600; }
  .uso-chart { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; align-items: end; height: 118px; padding-top: 6px; border-bottom: 1px solid var(--rv-line); }
  .uso-bar { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; background: none; border: 0; padding: 0 4px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .uso-bar i { display: block; width: 100%; max-width: 26px; min-height: 2px; border-radius: 4px 4px 0 0; background: var(--rv-accent); opacity: 0.45; }
  .uso-bar.today i, .uso-bar[aria-pressed="true"] i { opacity: 1; }
  .uso-bar:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 2px; border-radius: 4px; }
  .uso-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; font-size: 12px; color: var(--rv-muted); text-align: center; padding-top: 4px; }
  .uso-cap { font-size: 13.5px; color: var(--rv-muted); margin: 0; padding: 8px 0 10px; }
  .uso-cap b { color: var(--rv-text); font-weight: 600; }
  .uso-kinds { display: flex; flex-wrap: wrap; gap: 5px; padding: 0 0 10px; margin: 0; list-style: none; }
  .uso-kinds li { font-size: 12.5px; padding: 2px 8px; border: 1px solid var(--rv-line); border-radius: 6px; color: var(--rv-muted); }
  .uso-kinds b { color: var(--rv-text); font-weight: 600; }
  .uso-last { padding: 2px 0 8px; }
  .uso-last summary { display: flex; align-items: center; gap: 8px; list-style: none; font-size: 14.5px; font-weight: 600; color: var(--rv-accent-ink); cursor: pointer; padding: 6px 0; }
  .uso-last summary::-webkit-details-marker { display: none; }
  .uso-last summary .uso-ic { width: 18px; height: 18px; flex: none; }
  .uso-last summary .uso-chev { width: 18px; height: 18px; flex: none; margin-left: auto; color: var(--rv-muted); transition: transform 0.2s; transform: rotate(-90deg); }
  .uso-last[open] summary .uso-chev { transform: none; } /* PADROES.md: fechado, a seta para o lado; aberto, para baixo */
  .uso-last ul { list-style: none; margin: 0; padding: 0; }
  .uso-last li { display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: baseline; font-size: 13px; padding: 7px 0; border-top: 1px solid var(--rv-line); color: var(--rv-muted); }
  .uso-last li b { color: var(--rv-text); font-weight: 600; }
  .uso-last li .r-err { color: var(--rv-late); font-weight: 600; }
  .uso-last li .t { flex-basis: 100%; font-size: 12.5px; }
  .uso-note { font-size: 13px; line-height: 1.5; color: var(--rv-muted); margin: 0 0 10px; }
  .uso-note:last-child { margin-bottom: 16px; }
  .uso-note a { color: var(--rv-accent-ink); }
  .uso-note code { font-size: 12px; }
`;var xc=/[̀-ͯ]/g,Li=s=>s.normalize("NFD").replace(xc,"").toLowerCase()||s.toLowerCase(),ro=s=>[...String(s||"")].map(Li).join("");function wc(s,{room:e=null,query:t=""}={}){let a=ro(t).split(/\s+/).filter(Boolean),o=c=>ro(`${c.nome} ${c.zona||""} ${c.roomName||""}`),i=c=>a.every(d=>o(c).includes(d)),r=c=>{if(!a.length)return 0;let d=ro(c.nome);return d.startsWith(a[0])?0:d.includes(a[0])?1:2},l=s.filter(i).sort((c,d)=>r(c)-r(d)||c.nome.localeCompare(d.nome,"pt-BR"));return e?{inRoom:l.filter(c=>c.roomId===e),others:a.length?l.filter(c=>c.roomId!==e):[]}:{inRoom:[],others:a.length?l:[]}}function $c(s,e,t){let a=ro(t).split(/\s+/).filter(Boolean)[0];if(!a)return e;let o=[...e],i=o.map(Li),r=-1,l=-1;for(let c=0;c<o.length&&r<0;c++){let d="";for(let h=c;h<o.length;h++){if(d+=i[h],d===a){r=c,l=h+1;break}if(!a.startsWith(d))break}}return r<0?e:s`${o.slice(0,r).join("")}<mark>${o.slice(r,l).join("")}</mark>${o.slice(l).join("")}`}function Hi({lit:s,icon:e,items:t,room:a=null,roomName:o="",value:i=null,query:r="",more:l=!1,onQuery:c,onPick:d,onMore:h,onRemove:p,onAdd:m,adding:f=!1,autofocus:g=!1,bens:v=!1}){let{html:$,nothing:_}=s,b=(k,w)=>$`<div class="eq-sel">
      <span class="eq-ic">${e("package")}</span>
      <span class="eq-tx"><b>${k.nome}</b><small>${[k.zona,k.roomName].filter(Boolean).join(" \xB7 ")||"Sem c\xF4modo"}</small></span>
      <button type="button" class="icon-btn mini" aria-label="Tirar ${k.nome}" @click=${w}>${e("x")}</button>
    </div>`;if(Array.isArray(i)){let k=i.map(O=>t.find(P=>P.id===O)).filter(Boolean),w=k.map(O=>b(O,()=>p(O.id)));if(k.length&&!f)return $`<div class="eq-pick">${w}<button type="button" class="eq-more eq-add" @click=${()=>m()}>${e("plus")}${v?"Outro bem":"Outro equipamento"}</button></div>`;let z=t.filter(O=>!i.includes(O.id));return $`<div class="eq-pick">${w}${M(z,k.length>0||g)}</div>`}let S=i?t.find(k=>k.id===i):null;if(S)return b(S,()=>d(null));return M(t,g);function M(k,w){let{inRoom:z,others:O}=wc(k,{room:a,query:r}),P=l||!h?1/0:10,y=(R,ee)=>$`<button type="button" class="eq-row" data-resultado @click=${()=>d(R.id)}>
    <span class="eq-ic">${e("package")}</span>
    <span class="eq-tx"><b>${$c($,R.nome,r)}</b>${[R.zona,ee?R.roomName:""].filter(Boolean).length?$`<small>${[R.zona,ee?R.roomName:""].filter(Boolean).join(" \xB7 ")}</small>`:_}</span>
  </button>`,x=z.slice(0,P),A=O.slice(0,Math.max(0,P-x.length)),C=z.length+O.length-x.length-A.length,I=_;return!r&&!a?I=$`<p class="eq-hint">Escolha o cômodo ou busque entre ${k.length} ${k.length===1?"equipamento":"equipamentos"}.</p>`:!r&&a&&!z.length?I=$`<p class="eq-hint">${v?"Nenhum bem no InventarIA.":`Nenhum equipamento em ${o}. Busque nos outros c\xF4modos.`}</p>`:r&&!z.length&&!O.length&&(I=$`<p class="eq-hint">Nada com “${r}”.</p>`),$`<div class="eq-pick">
    <label class="eq-search">${e("search")}<input type="search" .value=${r} placeholder="Procurar" aria-label=${a?`Procurar em ${o}`:"Procurar equipamento"} ?autofocus=${w} @input=${R=>c(R.target.value)} /></label>
    <div class="eq-res" data-resultados>
    ${x.length?$`<div class="eq-list">${x.map(R=>y(R,!1))}</div>`:_}
    ${A.length?$`${a?$`<div class="eq-head">Em outros cômodos</div>`:_}<div class="eq-list">${A.map(R=>y(R,!0))}</div>`:_}
    </div>
    ${C>0?$`<button type="button" class="eq-more eq-ver" @click=${()=>h()}>${e("chevron-down")}Ver mais (${C})</button>`:_}
    ${I}
  </div>`}}var Bi=`
  .eq-pick { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .eq-search { display: flex; align-items: center; gap: 10px; padding: 0 14px; min-height: 50px; box-sizing: border-box; border-radius: 12px; border: 1px solid var(--rv-line-strong, var(--rv-line)); background: var(--rv-surface-2, var(--rv-input-bg, transparent)); color: var(--rv-muted); }
  .eq-search:focus-within { border-color: var(--rv-accent); }
  .eq-search .i { width: 18px; height: 18px; flex: none; }
  .eq-search input { flex: 1; min-width: 0; border: 0 !important; outline: 0; background: none !important; padding: 12px 0 !important; font: inherit; font-size: 16px; color: var(--rv-text); box-shadow: none !important; }
  .eq-search input::-webkit-search-cancel-button { filter: grayscale(1); }
  .eq-res { display: contents; }
  .eq-list { display: grid; border: 1px solid var(--rv-line); border-radius: 14px; overflow: hidden; }
  .eq-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; text-align: left; border-top: 1px solid var(--rv-line); background: none; color: var(--rv-text); }
  .eq-row:first-child { border-top: 0; }
  .eq-row:active { background: var(--rv-accent-soft); }
  .eq-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; flex: none; background: color-mix(in srgb, var(--rv-muted) 14%, transparent); color: var(--rv-text-2, var(--rv-muted)); }
  .eq-ic .i { width: 18px; height: 18px; }
  .eq-tx { display: flex; flex-direction: column; min-width: 0; flex: 1; }
  .eq-tx b { font-weight: 600; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .eq-tx small { font-size: 12.5px; color: var(--rv-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .eq-tx mark { background: none; color: var(--rv-accent-ink); font-weight: 700; }
  .eq-head { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--rv-muted); padding: 4px 2px 0; }
  .eq-more { justify-self: start; padding: 4px 2px; font-weight: 600; font-size: 14px; color: var(--rv-accent-ink); background: none; }
  .eq-hint { margin: 0; padding: 2px; font-size: 13px; color: var(--rv-muted); }
  .eq-sel { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 10px 6px 10px 12px; border-radius: 14px; border: 1.5px solid var(--rv-accent); background: var(--rv-accent-soft); }
  .eq-sel .eq-ic { background: var(--rv-accent); color: var(--rv-on-accent, #fff); }
  .eq-pick > .eq-pick { gap: 8px; }
  .eq-more, .eq-add { display: inline-flex; align-items: center; gap: 6px; }
  .eq-more .i, .eq-add .i { width: 16px; height: 16px; flex: none; }
`;var us="M8 0h20a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8L0 13V7z",_c="M9.7 10a2.7 2.7 0 1 0-5.4 0a2.7 2.7 0 1 0 5.4 0z";function Vi(s,e=new Date){let t=s.filter(o=>o.id!=="grafite"),a=Math.floor(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())/864e5);return t[(a%t.length+t.length)%t.length]}function Ui({theme:s,onTheme:e,icon:t}){return n`<div class="seg themes" role="radiogroup" aria-label="Tema">
    ${[["auto","Sistema","smartphone"],["light","Claro","sun"],["dark","Escuro","moon"]].map(([a,o,i])=>n`<button type="button" class=${s===a?"on":""} role="radio" aria-checked=${s===a?"true":"false"} @click=${()=>e(a)}>${t(i)}<span>${o}</span></button>`)}
  </div>`}function Yi({palette:s,value:e,onPick:t}){return n`<div class="tag-swatches" role="radiogroup" aria-label="Cor do app">
    ${s.map(a=>n`<button type="button" class="tsw ${e===a.id?"on":""}" role="radio" aria-checked=${e===a.id?"true":"false"} style="--a:${a.fill}" @click=${()=>t(a.id)}>
        <svg viewBox="-5 -5 40 30" aria-hidden="true"><path class="sw-ring" d=${us}></path><path class="sw-gap" d=${us}></path><path class="sw-fill" d=${us+_c}></path><path class="sw-check" d="m14.6 10.3 3.2 3.2 6.5-6.9"></path></svg>
        <span>${a.label}</span>
      </button>`)}
  </div>`}var Wi=`
  .seg.themes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; margin: 2px 0 18px; }
  .seg.themes { min-height: 50px; }
  .seg.themes button { display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 7px; height: auto; min-height: 0; padding: 0 6px; font-size: 15px; }
  .seg.themes button .i { width: 18px; height: 18px; margin: 0; flex: none; }
  @media (max-width: 380px) { .seg.themes button .i { display: none; } }
  .seg.themes button.on .i { color: inherit; }
  .tag-swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin: 0 -6px 14px; } /* 4 por linha: as 12 em 3 linhas cheias (o PADROES.md) */
  .tsw { --sw-bg: var(--rv-surface); position: relative; display: grid; justify-items: center; gap: 4px; padding: 8px 2px 7px; border-radius: 10px; background: var(--sw-bg); cursor: pointer; -webkit-tap-highlight-color: transparent; min-width: 0; }
  .tsw svg { width: 48px; height: 36px; overflow: visible; }
  .tsw .sw-fill { fill: var(--a); fill-rule: evenodd; stroke: color-mix(in srgb, var(--a) 80%, #000); stroke-width: 1; }
  .tsw .sw-ring, .tsw .sw-gap, .tsw .sw-check { fill: none; stroke-linejoin: round; stroke-linecap: round; visibility: hidden; }
  .tsw .sw-ring { stroke: var(--rv-text); stroke-width: 7; }
  .tsw .sw-gap { stroke: var(--sw-bg); stroke-width: 3.6; }
  .tsw .sw-check { stroke: rgba(20, 20, 20, 0.85); stroke-width: 2.4; }
  .tsw span { font-size: 13px; line-height: 1.2; color: var(--rv-muted); white-space: nowrap; letter-spacing: -0.01em; }
  @media (max-width: 420px) { .tsw span { font-size: 12px; } .tag-swatches { margin: 0 -10px 14px; gap: 2px; } }
  .tsw.on .sw-ring, .tsw.on .sw-gap, .tsw.on .sw-check { visibility: visible; }
  .tsw.on span { color: var(--rv-text); font-weight: 600; }
  .tsw:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 0; }
`;var Ki=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],Qi=["D","S","T","Q","Q","S","S"],yc=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],kc=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],Ht=s=>String(s).padStart(2,"0"),gs=(s,e,t)=>`${s}-${Ht(e)}-${Ht(t)}`,vt=s=>gs(s.getFullYear(),s.getMonth()+1,s.getDate()),ta=(s,e)=>new Date(s.getFullYear(),s.getMonth(),s.getDate()+e);function Gi(s="futuro",e=new Date){let t=new Date(e.getFullYear(),e.getMonth(),e.getDate());if(s==="passado")return[{label:"Hoje",date:vt(t)},{label:"Ontem",date:vt(ta(t,-1))}];if(s==="livre")return[{label:"Hoje",date:vt(t)},{label:"Ontem",date:vt(ta(t,-1))},{label:"Amanh\xE3",date:vt(ta(t,1))}];let a=t.getDay(),o=(6-a+7)%7||7,i=(1-a+7)%7||7,r=[{label:"Hoje",date:vt(t)},{label:"Amanh\xE3",date:vt(ta(t,1))}];return o>1&&r.push({label:"S\xE1bado",date:vt(ta(t,o))}),i>1&&r.push({label:"Pr\xF3x. semana",date:vt(ta(t,i))}),r}function Ji(s,e=new Date){return/^\d{4}-\d{2}/.test(s||"")?s.slice(0,7):`${e.getFullYear()}-${Ht(e.getMonth()+1)}`}function ms(s,e){let[t,a]=s.split("-").map(Number),o=new Date(t,a-1+e,1);return`${o.getFullYear()}-${Ht(o.getMonth()+1)}`}function fs(s){let[e,t]=s.split("-").map(Number),a=Ki[t-1];return`${a.charAt(0).toUpperCase()}${a.slice(1)} de ${e}`}function Ac(s){let[e,t,a]=s.split("-").map(Number);return`${yc[new Date(e,t-1,a).getDay()]}, ${a} de ${Ki[t-1]} de ${e}`}function Sc(s,e=0){let[t,a]=s.split("-").map(Number),o=(new Date(t,a-1,1).getDay()-e+7)%7,i=new Date(t,a,0).getDate(),r=Array.from({length:o},()=>null);for(let l=1;l<=i;l++)r.push(gs(t,a,l));for(;r.length%7;)r.push(null);return r}function Xi({icon:s,month:e,value:t,today:a,onPick:o,onMonth:i,min:r="",max:l="",weekStart:c=0,months:d=!1,onMonths:h=null}){let[p]=e.split("-").map(Number),m=_=>(!r||_>=r)&&(!l||_<=l),f=(_,b,S)=>n`<button type="button" class="icon-btn cal-nav" aria-label=${b} ?disabled=${!S} @click=${()=>i(ms(e,_))}>${s(_<0?"chevron-left":"chevron-right")}</button>`;if(d&&h){let _=b=>(!l||`${p}-${Ht(b+1)}-01`<=l)&&(!r||gs(p,b+1,new Date(p,b+1,0).getDate())>=r);return n`<div class="cal" role="group" aria-label="Escolher o mês">
      <div class="cal-head">
        ${f(-12,"Ano anterior",!r||Number(r.slice(0,4))<p)}
        <button type="button" class="cal-title" aria-label="Voltar aos dias" @click=${()=>h(!1)}>${p}</button>
        ${f(12,"Pr\xF3ximo ano",!l||Number(l.slice(0,4))>p)}
      </div>
      <div class="cal-months">
        ${kc.map((b,S)=>{let M=`${p}-${Ht(S+1)}`,k=!!t&&t.slice(0,7)===M;return n`<button type="button" class="cal-month ${k?"on":""} ${a&&a.slice(0,7)===M?"today":""}" aria-pressed=${k?"true":"false"} ?disabled=${!_(S)} @click=${()=>(i(M),h(!1))}>${b}</button>`})}
      </div>
    </div>`}let g=ms(e,-1),v=`${g}-${Ht(new Date(Number(g.slice(0,4)),Number(g.slice(5,7)),0).getDate())}`,$=`${ms(e,1)}-01`;return n`<div class="cal" role="group" aria-label="Escolher a data">
    <div class="cal-head" data-month=${e}>
      ${f(-1,"M\xEAs anterior",!r||v>=r)}
      ${h?n`<button type="button" class="cal-title" aria-live="polite" aria-label=${`${fs(e)}: escolher o m\xEAs`} @click=${()=>h(!0)}>${fs(e)}</button>`:n`<b class="cal-title" aria-live="polite">${fs(e)}</b>`}
      ${f(1,"Pr\xF3ximo m\xEAs",!l||$<=l)}
    </div>
    <div class="cal-grid">
      ${Qi.map((_,b)=>n`<span class="cal-wd" aria-hidden="true">${Qi[(b+c)%7]}</span>`)}
      ${Sc(e,c).map(_=>_?n`<button type="button" class="cal-day ${_===t?"on":""} ${_===a?"today":""}" data-d=${_} aria-pressed=${_===t?"true":"false"} aria-current=${_===a?"date":u} aria-label=${Ac(_)} ?disabled=${!m(_)} @click=${()=>o(_)}>${Number(_.slice(8))}</button>`:n`<span class="cal-gap"></span>`)}
    </div>
  </div>`}var Zi=`
  .cal {
    margin-top: 2px;
    padding: 8px 8px 10px;
    border-radius: 18px;
    border: 1.5px solid var(--rv-line-strong);
    background: var(--rv-bg);
  }
  .cal-head {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 4px;
  }
  .cal-title {
    flex: 1;
    min-width: 0;
    min-height: 40px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    text-align: center;
    font-size: 16px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .cal .cal-nav:disabled,
  .cal-day:disabled,
  .cal-month:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .cal-months {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    padding: 4px 2px 2px;
  }
  .cal-month {
    min-height: 44px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 500;
    color: var(--rv-text);
  }
  .cal-month.today {
    box-shadow: inset 0 0 0 1.5px var(--rv-accent);
    color: var(--rv-accent-ink);
    font-weight: 600;
  }
  .cal-month.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 700;
    box-shadow: none;
  }
  .cal .cal-nav {
    width: 40px;
    height: 40px;
    margin: 0;
    display: grid;
    place-items: center;
    flex: none;
    color: var(--rv-text-2);
  }
  .cal-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    row-gap: 2px;
  }
  .cal-wd {
    padding: 4px 0 6px;
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .cal-day {
    justify-self: center;
    width: min(100%, 42px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
    color: var(--rv-text);
  }
  .cal-day.today {
    box-shadow: inset 0 0 0 1.5px var(--rv-accent);
    color: var(--rv-accent-ink);
    font-weight: 600;
  }
  .cal-day.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 700;
    box-shadow: none;
  }
`;var Dc=(s,e=new Date)=>ye(xe(Q(s),e,{long:!1})),er=s=>n`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,tr=/^\d{4}-\d{2}-\d{2}$/,vs=class extends pt{static properties={value:{},kind:{},min:{},max:{},weekStart:{type:Number},bid:{},none:{},label:{},_month:{state:!0},_months:{state:!0}};constructor(){super(),this.value="",this.kind="futuro",this.min="",this.max="",this.weekStart=1,this.bid="",this.none="",this.label="Data",this._month=null,this._months=!1}createRenderRoot(){return this}_pick(e){this._month=null,this._months=!1,this.dispatchEvent(new CustomEvent("pick",{detail:{value:e}}))}_toggle(){let e=Y(new Date);this._months=!1,this._month=this._month?null:Ji(tr.test(this.value||"")?this.value:this.min&&this.min>e?this.min:this.max&&this.max<e?this.max:""),this._month&&this.updateComplete&&this.updateComplete.then(()=>{let t=this.querySelector(".cal");t&&t.scrollIntoView&&t.scrollIntoView({block:"nearest",behavior:"smooth"})})}render(){let e=tr.test(this.value||"")?this.value:"",t=i=>(!this.min||i>=this.min)&&(!this.max||i<=this.max),a=this.kind==="nenhum"?[]:Gi(this.kind).filter(i=>t(i.date)),o=!!e&&!a.some(i=>i.date===e);return n`<div class="chip-row grid dp-row" role="group" aria-label=${this.label}>
        ${this.none?n`<button type="button" class="pick ${e?"":"on"}" aria-pressed=${e?"false":"true"} @click=${()=>this._pick("")}>${this.none}</button>`:u}
        ${a.map(i=>n`<button type="button" class="pick ${i.date===e?"on":""}" aria-pressed=${i.date===e?"true":"false"} data-d=${i.date} @click=${()=>this._pick(i.date)}>${i.label}</button>`)}
        <button type="button" id=${this.bid||u} class="pick dp-other ${o?"on":""}" data-value=${e} aria-pressed=${o?"true":"false"} aria-expanded=${this._month?"true":"false"} @click=${()=>this._toggle()}>
          ${er("calendar")}<span>${o?Dc(e):"Outra data"}</span>
        </button>
      </div>
      ${this._month?Xi({icon:er,month:this._month,value:e||null,today:Y(new Date),min:this.min||"",max:this.max||"",weekStart:this.weekStart,months:this._months,onPick:i=>this._pick(i),onMonth:i=>this._month=i,onMonths:i=>this._months=i}):u}`}};typeof customElements<"u"&&customElements.define&&!customElements.get("date-pick")&&customElements.define("date-pick",vs);function ya(s,e,t,{kind:a="futuro",min:o="",max:i="",weekStart:r=1,bid:l="",none:c=""}={}){return n`<div class="field dp-field">
    <span class="flabel">${s}</span>
    <date-pick .value=${e||""} .kind=${a} .min=${o||""} .max=${i||""} .weekStart=${r} .bid=${l} .none=${c} .label=${s} @pick=${d=>t(d.detail.value)}></date-pick>
  </div>`}var bs=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.star||"")}</svg>`,Mc=3e4,Cc="Uma mem\xF3ria s\xF3, da casa, compartilhada por todos os apps: o que voc\xEA escreve aqui a IA lembra em toda conversa, em qualquer um deles.";function Ec(s){let e=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s&&s.em||"");return[e?`${e[3]}/${e[2]}/${e[1]} ${e[4]}:${e[5]}`:"",s&&s.app,s&&s.quem].filter(Boolean).join(" \xB7 ")}var ar=`
  .mem-ia .mem-campo { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
  .mem-ia .mem-campo .label { display: flex; align-items: center; gap: 8px; }
  .mem-ia textarea { width: 100%; box-sizing: border-box; height: auto; min-height: 50px; max-height: 40vh; field-sizing: content; resize: vertical; padding: 12px 14px; border-radius: 12px;
    border: 1px solid var(--rv-line-strong); background: var(--rv-surface-2); color: var(--rv-text); font: inherit; }
  .mem-ia textarea::placeholder { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mem-ia textarea:focus { outline: none; border-color: var(--rv-accent); }
  .mem-ia .ai-actions { margin-top: 10px; }
  .mem-ia .mem-lista { list-style: none; margin: 14px 0 0; padding: 0; }
  .mem-ia .busca-rapida { margin: 14px 0 0; }
  .mem-ia .busca-nada { margin: 10px 0 0; }
  .mem-ia .mem-lista li { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px solid var(--rv-line); }
  .mem-ia .mem-lista li:first-child { border-top: 0; padding-top: 0; }
  .mem-ia .mem-lista li > span { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
  .mem-ia .mem-lista small { color: var(--rv-muted); font-size: 13px; }
  /* PADROES.md, \xABApagar sempre em vermelho\xBB: o contorno e a lixeira vermelhos */
  .mem-ia .mem-del { flex: none; width: 44px; height: 44px; padding: 0; display: grid; place-items: center; border-radius: 12px;
    border: 1.5px solid color-mix(in srgb, var(--rv-late) 55%, transparent); background: transparent; color: var(--rv-late); cursor: pointer; }
  .mem-ia .mem-del svg { width: 20px; height: 20px; }
`,or=s=>class extends s{_memoriaIaLoad(e=Date.now()){this._memIaAt&&e-this._memIaAt<Mc||(this._memIaAt=e,this._memIa===void 0&&(this._memIa=null),this._memoriaIaDo("get"))}async _memoriaIaDo(e,t={}){try{let a=await this._memoriaIaCall(e,t);this._memIa={lista:Array.isArray(a&&a.lista)?a.lista:[],max:a&&a.max||60}}catch(a){return e!=="get"&&this._showToast(a&&a.message||"N\xE3o consegui salvar"),!1}return this.requestUpdate(),!0}async _memoriaIaAdd(){let e=this.renderRoot&&this.renderRoot.querySelector("#mem-ia-texto");e&&await this._memoriaIaDo("add",{texto:e.value})&&(e.value="",this._showToast("A IA vai lembrar"))}async _memoriaIaDel(e){await this._memoriaIaDo("del",{frase:e})&&this._showToast("Apagado da mem\xF3ria")}_renderMemoriaIa(){this._memoriaIaLoad();let e=this._memIa&&this._memIa.lista||[],t=this._casa?e.filter(a=>this._casa("mem",a.texto,a.app||"",a.quem||"")):e;return n`<div class="panel mem-ia" id="memoria-ia">
        ${this._secHead("sparkles","Mem\xF3ria da IA",Cc)}
        <div class="mem-campo">
          <label class="label" for="mem-ia-texto">${bs("star","lbl-ic")}O que lembrar</label>
          <textarea id="mem-ia-texto" rows="1" maxlength="240" placeholder="O café é sempre o da marca azul" aria-label="O que lembrar"></textarea>
        </div>
        <div class="ai-actions"><button class="btn nova" id="mem-ia-salvar" @click=${()=>this._memoriaIaAdd()}>${bs("plus")}Adicionar na memória</button></div>
        ${e.length>1&&this._buscaCampo?this._buscaCampo("mem","Procurar na mem\xF3ria",!t.length,"Nenhuma frase com isso."):u}
        ${t.length?n`<ul class="mem-lista">${t.map(a=>n`<li><span><b>${a.texto}</b><small>${Ec(a)}</small></span><button class="mem-del" tabindex="-1" aria-label="Apagar" @click=${()=>this._memoriaIaDel(a.id)}>${bs("trash")}</button></li>`)}</ul>`:u}
      </div>`}};var sr=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.star||"")}</svg>`,Ze=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(),ir=`
  .busca-rapida { display: flex; align-items: center; position: relative; margin: 0 0 18px; }
  .busca-rapida > .i { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--rv-muted); pointer-events: none; }
  .busca-rapida input { flex: 1; min-width: 0; box-sizing: border-box; height: 50px; padding: 0 46px 0 42px; border-radius: 12px;
    border: 1px solid var(--rv-line-strong); background: var(--rv-surface-2); color: var(--rv-text); font: inherit; font-size: 16px; }
  .busca-rapida input:focus { outline: none; border-color: var(--rv-accent); }
  .busca-rapida input::-webkit-search-cancel-button { display: none; }
  .busca-rapida .busca-x { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; padding: 0;
    display: grid; place-items: center; border: 0; border-radius: 50%; background: none; color: var(--rv-muted); cursor: pointer;
    -webkit-tap-highlight-color: transparent; }
  .busca-rapida .busca-x .i { width: 18px; height: 18px; }
  .busca-nada { color: var(--rv-muted); margin: 0 0 18px; }
  .busca-linha { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; }
  .busca-linha > .busca-rapida { flex: 1; min-width: 0; margin: 0; }
  .busca-linha > .dobrar-tudo { flex: none; }
  .busca-linha input { text-overflow: ellipsis; }
  [data-busca-fora] { display: none !important; }
  ::highlight(busca-rapida) { background-color: color-mix(in srgb, var(--rv-accent) 26%, var(--rv-surface)); color: inherit; text-decoration: underline 2px var(--rv-accent); text-underline-offset: 2px; }
`,xs=(s,e,t)=>typeof window<"u"&&typeof window.realcarBusca=="function"?window.realcarBusca(s,e,t):0,Tc=150,rr=s=>class extends s{_buscando(e){return!!this._busca&&!!Ze(this._busca[e])}_casa(e,...t){return this._buscando(e)?Ze(t.join(" ")).includes(Ze(this._busca[e])):!0}_buscaCampo(e,t,a=!1,o="Nada encontrado.",i=u){let r=this._busca&&this._busca[e]||"",l=n`<div class="busca-rapida">${sr("search")}<input id=${`busca-${e}`} type="search" autocomplete="off" enterkeyhint="search" placeholder="Procurar" aria-label=${t}
          .value=${r} @input=${c=>this._busca={...this._busca||{},[e]:c.target.value}}
          @keydown=${c=>{c.key==="Escape"&&r&&(c.stopPropagation(),this._buscaLimpar(e))}} />
        ${r?n`<button type="button" class="busca-x" aria-label="Limpar a busca" @click=${()=>this._buscaLimpar(e)}>${sr("x")}</button>`:u}</div>`;return n`${i===u?l:n`<div class="busca-linha">${l}${i}</div>`}
        ${a&&this._buscando(e)?n`<p class="busca-nada" role="status">${o}</p>`:u}`}_buscaLimpar(e){let t={...this._busca||{}};delete t[e],this._busca=t}_buscaSaiu(){this._busca&&Object.keys(this._busca).length&&(this._busca={}),clearTimeout(this._realceT),this._realceQ="",xs(null,"")}_realcarDepois(e=""){let t=Ze(e)?e:Object.values(this._busca||{}).find(a=>Ze(a))||"";if(clearTimeout(this._realceT),!Ze(t)){this._realceQ&&(this._realceQ="",xs(null,""));return}this._realceT=setTimeout(()=>{this._realceQ=t,xs(this.renderRoot,t)},Tc)}_buscaCartoes(e,t){let a=[...e.querySelectorAll(".panel")].filter(r=>!r.parentElement.closest(".panel")),o=!1,i=this._buscando(t)?Ze(this._busca[t]):"";for(let r of a)!i||Ze(r.textContent).includes(i)?(r.removeAttribute("data-busca-fora"),o=!0):r.setAttribute("data-busca-fora","");return o}};var ws=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.star||"")}</svg>`,Pc=/(Q|More|Adding|Busy|Open|Shut)$|^(busy|err|erro|step|rec|shut|aberto|loading)$/,lr=`
  .sair-fundo { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, .45); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .sair-caixa { width: 100%; max-width: 420px; box-sizing: border-box; background: var(--rv-surface, var(--rv-bg)); color: var(--rv-text); border-radius: 22px; padding: 20px 18px 18px; box-shadow: 0 20px 60px rgba(0, 0, 0, .4); }
  .sair-caixa .sair-cab { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
  .sair-caixa .sair-cab .ic { flex: none; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--rv-accent-soft); color: var(--rv-accent-ink); }
  .sair-caixa .sair-cab .ic .i { width: 20px; height: 20px; }
  .sair-caixa h2 { margin: 0; font-family: var(--rv-display); font-size: 23px; font-weight: 700; line-height: 1.1; }
  .sair-caixa p { margin: 0 0 16px; color: var(--rv-muted); }
  .sair-caixa .sair-bts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .sair-caixa .sair-bts button { height: 50px; border-radius: 12px; font: inherit; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; }
  .sair-caixa .sair-bts .i { width: 18px; height: 18px; }
  .sair-caixa .sair-descartar { background: transparent; border: 1.5px solid color-mix(in srgb, var(--rv-late) 55%, transparent); color: var(--rv-late); }
  .sair-caixa .sair-salvar { background: var(--acao, #1a7f37); border: 0; color: #fff; }
`,nr=(s,e)=>JSON.stringify(e.map(t=>s?s[t]:void 0)),cr=s=>class extends s{_guardaAbriu(){let e=this._form;if(!this._sheet||!e||!this._guardaSalvar(this._sheet)){this._guarda=null;return}let t=Object.keys(e).filter(a=>!Pc.test(a));this._guarda={sheet:this._sheet,chaves:t,sinal:nr(e,t)},this._sair=!1}_mudou(){let e=this._guarda;return!!(e&&this._sheet===e.sheet&&this._form&&nr(this._form,e.chaves)!==e.sinal)}_fechar(){if(this._mudou()){this._sair=!0,this.requestUpdate();return}this._closeSheet()}_guardaPop(){return this._guardaPula?(this._guardaPula=!1,this.requestUpdate(),!0):this._mudou()?this._sair?(this._sair=!1,this._guarda=null,!1):(this._guardaPula=!0,this._sair=!0,history.forward(),setTimeout(()=>{this._guardaPula&&(this._guardaPula=!1,this.requestUpdate())},800),!0):!1}_sairDescartar(){this._sair=!1,this._guarda=null,this._closeSheet()}async _sairSalvar(){this._sair=!1;let e=this._guardaSalvar(this._sheet);this.requestUpdate(),e&&typeof this[e]=="function"&&await this[e]()}_renderSair(){return!this._sair||!this._mudou()?u:n`<div class="sair-fundo" @click=${e=>{e.target===e.currentTarget&&(this._sair=!1,this.requestUpdate())}}>
        <div class="sair-caixa" role="alertdialog" aria-modal="true" aria-labelledby="sair-t">
          <div class="sair-cab"><span class="ic">${ws("circle-alert")}</span><h2 id="sair-t">Salvar as mudanças?</h2></div>
          <p>Você mudou e ainda não salvou.</p>
          <div class="sair-bts">
            <button class="sair-descartar" @click=${()=>this._sairDescartar()}>${ws("x")}Descartar</button>
            <button class="sair-salvar" @click=${()=>this._sairSalvar()}>${ws("check")}Salvar</button>
          </div>
        </div>
      </div>`}};var dr="./fonts/barlow-400.woff2";var pr="./fonts/barlow-500.woff2";var hr="./fonts/barlow-600.woff2";var ur="./fonts/barlow-condensed-500.woff2";var mr="./fonts/barlow-condensed-600.woff2";var fr="./fonts/barlow-condensed-700.woff2";var gr="./fonts/caveat-var.woff2";var vr='system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',br=`"CR Barlow", ${vr}`,xr=`"CR Barlow Condensed", ${vr}`;function wr(){if(document.getElementById("cronologia-fonts"))return;let s=(t,a,o)=>`@font-face{font-family:"${t}";src:url(${JSON.stringify(a)}) format("woff2");font-weight:${o};font-style:normal;font-display:swap}`,e=document.createElement("style");e.id="cronologia-fonts",e.textContent=[s("CR Barlow",dr,400),s("CR Barlow",pr,500),s("CR Barlow",hr,"600 900"),s("CR Barlow Condensed",ur,500),s("CR Barlow Condensed",mr,600),s("CR Barlow Condensed",fr,"700 900"),s("CR Caveat",gr,"400 700")].join(`
`),document.head.appendChild(e)}var no=()=>n`<svg class="app-ic" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M8 6h16a5 5 0 0 1 5 5v12.5L22.5 30H8a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill="var(--rv-accent)" />
  <path d="M8 6h16a5 5 0 0 1 5 5v1.6H3V11a5 5 0 0 1 5-5z" fill="#000" fill-opacity=".16" />
  <path d="M22.5 30v-4.6a1.9 1.9 0 0 1 1.9-1.9H29z" fill="#000" fill-opacity=".28" />
  <g fill="#000" fill-opacity=".17">
    <rect x="6.6" y="15.2" width="3.6" height="3.2" rx=".9" /><rect x="11.6" y="15.2" width="3.6" height="3.2" rx=".9" /><rect x="16.6" y="15.2" width="3.6" height="3.2" rx=".9" /><rect x="21.6" y="15.2" width="3.6" height="3.2" rx=".9" />
    <rect x="6.6" y="19.8" width="3.6" height="3.2" rx=".9" /><rect x="11.6" y="19.8" width="3.6" height="3.2" rx=".9" /><rect x="21.6" y="19.8" width="3.6" height="3.2" rx=".9" />
    <rect x="6.6" y="24.4" width="3.6" height="3.2" rx=".9" /><rect x="11.6" y="24.4" width="3.6" height="3.2" rx=".9" /><rect x="16.6" y="24.4" width="3.6" height="3.2" rx=".9" />
  </g>
  <rect x="16.6" y="19.8" width="3.6" height="3.2" rx=".9" fill="var(--rv-on-accent, #10262b)" />
  <path d="M11 2.8v6.4M21 2.8v6.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
</svg>`;var jc="(min-width: 1000px)";function $r(s,e=""){if(!s.touches||s.touches.length!==1||window.matchMedia&&window.matchMedia(jc).matches)return null;let t=s.touches[0];if(t.clientX<24||t.clientX>window.innerWidth-24)return null;let a=`input, textarea, select, [contenteditable], .grip, [data-noswipe]${e?`, ${e}`:""}`;for(let o of s.composedPath()){if(o===s.currentTarget)break;if(!(o instanceof Element))continue;if(o.matches(a))return null;let i=getComputedStyle(o);if((i.overflowX==="auto"||i.overflowX==="scroll")&&o.scrollWidth>o.clientWidth+2)return null}return{x:t.clientX,y:t.clientY,at:Date.now()}}function _r(s,e){if(!e||!s.changedTouches||!s.changedTouches.length)return 0;let t=s.changedTouches[0],a=t.clientX-e.x,o=t.clientY-e.y;return Math.abs(a)<70||Math.abs(a)<Math.abs(o)*2||Date.now()-e.at>800?0:a<0?1:-1}async function $s(s,e,t){for(let o=0;o<30&&s._view().name!==e;o++)await new Promise(i=>setTimeout(i,16));await s.updateComplete;let a=s.renderRoot.querySelector("main > .page, main > section");!a||!a.animate||window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches||a.animate([{opacity:0,transform:`translateX(${t>0?40:-40}px)`},{opacity:1,transform:"none"}],{duration:280,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})}var yr=We`
  :host {
    --rv-body: ${Fe(br)};
    --rv-display: ${Fe(xr)};
    /* the background and the cards are the ones of the Home Assistant theme (hatema.js, the same in all the apps); the
       grays come from them and the text, so every app of the family has the same background */
    --rv-bg: var(--ha-bg-light, #fafafa);
    --rv-surface: var(--ha-card-light, #ffffff);
    --rv-surface-2: color-mix(in srgb, var(--rv-surface) 95%, var(--rv-text));
    --rv-line: color-mix(in srgb, var(--rv-surface) 91%, var(--rv-text));
    --rv-line-strong: color-mix(in srgb, var(--rv-surface) 81%, var(--rv-text));
    --rv-text: #142026;
    --rv-text-2: #374850;
    --rv-muted: #52666f;
    --rv-faint: #9aadb4;
    --rv-nav: var(--rv-surface);
    --rv-scrim: rgba(10, 26, 32, 0.42);
    --rv-shadow: 0 18px 50px rgba(15, 60, 75, 0.18);
    --rv-on-accent: #0c1a1f;
    --rv-late: #b42318; /* a auditoria UX de 9/12: 4,5:1 também sobre o --rv-late-soft (o #d92d20 dava 4,1) */
    --rv-late-ink: #b42318;
    --rv-late-soft: rgba(217, 45, 32, 0.1);
    --rv-today: #b45309;
    --rv-today-soft: rgba(245, 158, 11, 0.14);
    --rv-skeleton: color-mix(in srgb, var(--rv-surface) 92%, var(--rv-text));
    --rv-header-bg: var(--app-header-background-color, var(--rv-bg));
    --rv-header-fg: var(--app-header-text-color, #142026);
    --rv-nav-h: 68px;
    --rv-side-w: 272px;
    color-scheme: light;
    display: block;
    height: 100%;
    position: relative;
    font-family: var(--rv-body);
    color: var(--rv-text);
    -webkit-tap-highlight-color: transparent;
    font-size: 16px;
    line-height: 1.5;
  }
  :host([dark]) {
    --rv-bg: var(--ha-bg-dark, #111111);
    --rv-surface: var(--ha-card-dark, #1c1c1c);
    --rv-text: #eef5f6;
    --rv-text-2: #cfdde0;
    --rv-muted: #8fa5ab;
    --rv-faint: #5d7378;
    --rv-scrim: rgba(0, 0, 0, 0.6);
    --rv-shadow: 0 18px 50px rgba(0, 0, 0, 0.55);
    --rv-late: #ff6b5e;
    --rv-late-ink: #ff6b5e;
    --rv-late-soft: rgba(255, 107, 94, 0.14);
    --rv-today: #ffb547;
    --rv-today-soft: rgba(255, 181, 71, 0.14);
    --rv-header-fg: var(--app-header-text-color, #eef5f6);
    color-scheme: dark;
  }
  :host([vh]) {
    height: 100vh;
    height: 100dvh;
  }
  * {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
  }
  input,
  textarea {
    font: inherit;
    color: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--rv-accent-ink);
    outline-offset: 2px;
  }
  .i {
    width: 22px;
    height: 22px;
    flex: none;
    display: block;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  /* 1.96.0: barras de rolagem finas e arredondadas, sem as setas (no Windows, o Chrome desenhava as antigas, com as
     setas). 1.145.1 (o dono: "esses scrolls dos apps são muito feios, não tem como melhorar?"; o PADROES.md, «Rolagem
     fina»): a mesma regra de todos os apps: só no computador (o mouse; no celular, a do aparelho), a barra na cor do
     texto bem clara (currentColor), sem mudar ao passar o mouse. Onde há ::-webkit-scrollbar (Chrome, Edge, Safari),
     ele; no Firefox, a fina dele. Nada de scrollbar-width nos elementos: no Chrome, ele passa por cima destas e as setas
     voltam. O que rola sem barra de propósito (a Tela cheia, as abas, a linha do dia) continua sem ela. */
  @media (hover: hover) and (pointer: fine) {
    *::-webkit-scrollbar {
      width: 10px;
      height: 10px;
    }
    *::-webkit-scrollbar-track,
    *::-webkit-scrollbar-corner {
      background: transparent;
    }
    *::-webkit-scrollbar-thumb {
      background: color-mix(in srgb, currentColor 22%, transparent);
      border: 3px solid transparent;
      border-radius: 99px;
      background-clip: padding-box;
    }
    *::-webkit-scrollbar-button {
      display: none;
    }
    @supports not selector(::-webkit-scrollbar) {
      * {
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, currentColor 25%, transparent) transparent;
      }
    }
  }

  /* ---------- shell ---------- */
  .root {
    display: contents;
  }
  .app {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--rv-bg);
    overflow: hidden;
  }
  .topbar {
    flex: none;
    height: var(--header-height, 56px);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 8px 0 4px;
    background: var(--rv-header-bg);
    color: var(--rv-header-fg);
  }
  .topbar .title {
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0;
    margin-left: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--rv-display);
  }
  .topbar .title b {
    font-weight: 700;
  }
  .icon-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    flex: none;
  }
  .icon-btn:active {
    background: rgba(127, 127, 127, 0.16);
  }
  main {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
  }
  .page {
    max-width: 720px;
    margin: 0 auto;
    padding: 18px 18px 36px;
    animation: rv-in 0.28s ease both;
  }
  @keyframes rv-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }

  .display {
    font-family: var(--rv-display);
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.05;
    margin: 0;
  }
  .page-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 2px 2px 12px;
  }
  .page-head h1 {
    font-size: 21px;
    font-weight: 600;
    line-height: 1.2;
  }
  .page-sub {
    color: var(--rv-muted);
    font-size: 16px;
    line-height: 1.5;
    margin: -8px 2px 20px;
  }
  .overline {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-muted);
  }

  /* ---------- hero (spiral notebook page) ---------- */
  .hero {
    position: relative;
    margin: 28px 4px 30px;
    transform: rotate(-1.4deg);
  }
  .hero-card {
    position: relative;
    background-color: var(--rv-accent);
    background-image: repeating-linear-gradient(
      to bottom,
      transparent 0 33px,
      rgba(0, 0, 0, 0.075) 33px 34.5px
    );
    background-position: 0 30px;
    color: var(--rv-on-accent);
    border-radius: 8px 8px 8px 8px;
    padding: 36px 22px 20px 28px;
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%);
    min-height: 160px;
  }
  .hero-card::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 18px;
    width: 2px;
    background: rgba(0, 0, 0, 0.12);
  }
  .hero-fold {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 30px;
    height: 30px;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.28) 0 50%, transparent 50%);
    border-radius: 0 0 0 6px;
    filter: drop-shadow(-2px -2px 3px rgba(0, 0, 0, 0.12));
  }
  .rings {
    position: absolute;
    left: 26px;
    right: 26px;
    top: -14px;
    display: flex;
    justify-content: space-between;
    z-index: 2;
    pointer-events: none;
  }
  .ring {
    position: relative;
    width: 12px;
    height: 34px;
  }
  .ring::before {
    /* the hole punched in the page */
    content: "";
    position: absolute;
    left: 1px;
    top: 21px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--rv-bg);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
  }
  .ring::after {
    /* the wire loop */
    content: "";
    position: absolute;
    left: 2px;
    top: 0;
    width: 8px;
    height: 27px;
    border-radius: 6px;
    border: 2.5px solid var(--rv-text-2);
    border-bottom-color: transparent;
    opacity: 0.85;
  }
  .hero-kicker {
    font-weight: 500;
    font-size: 15px;
    opacity: 0.75;
    margin-bottom: 8px;
  }
  .hero-big {
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: clamp(48px, 14vw, 76px);
    line-height: 0.95;
    letter-spacing: 0;
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
    font-variant-numeric: tabular-nums;
  }
  .hero-big small {
    font-size: 25px;
    letter-spacing: 0;
    font-weight: 600;
  }
  .hero-sub {
    margin-top: 12px;
    font-size: 14px;
    font-weight: 500;
    opacity: 0.78;
  }
  .stamp {
    position: absolute;
    right: 20px;
    top: 40px;
    transform: rotate(9deg);
    border: 3.5px solid currentColor;
    border-radius: 10px;
    padding: 4px 10px 3px;
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 22px;
    letter-spacing: 1.5px;
    opacity: 0.32;
    color: var(--rv-on-accent);
    animation: rv-stamp 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  @keyframes rv-stamp {
    from {
      transform: rotate(9deg) scale(1.6);
      opacity: 0;
    }
  }

  /* ---------- cards / panels ---------- */
  .sec-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin: 0 2px 12px;
  }
  .sec-head h2 {
    font-size: 25px;
    font-weight: 600;
    line-height: 1.1;
  }
  .text-btn {
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 14px;
    padding: 8px 4px;
  }
  .panel {
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-radius: 22px;
    padding: 6px 18px;
    margin-bottom: 18px;
  }
  .panel > .overline {
    padding: 16px 0 6px;
  }
  /* 1.130.3 (PADROES.md, «Seções e ícones»: o título de cada seção em 23 px, condensado, peso 700): no celular também, não
     mais a linha pequena em maiúsculas (era só no computador) */
  .page .sec-head .overline,
  .page .meds-head .overline,
  .page .bills-head .overline {
    font-family: var(--rv-display);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: 0.005em;
    text-transform: none;
    color: var(--rv-text);
  }
  /* os grupos (Agrupar por, as seções de Mais › Rotinas): 20 px */
  .page .cat-sec > .sec-head .overline {
    font-size: 20px;
  }
  /* Sensores no Home Assistant: the entities, one per line */
  .sensor-list {
    display: grid;
    gap: 2px;
    padding: 4px 0 14px;
  }
  .sensor-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    padding: 8px 0;
    border-top: 1px solid var(--rv-line);
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .ha-events {
    display: grid;
    gap: 4px;
    padding: 6px 0 0;
  }
  .ha-events > b {
    font-size: 15px;
    font-weight: 600;
  }
  .ha-ev-lead {
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  .sensor-row span code {
    font-size: 12.5px;
    padding: 0 4px;
  }
  .sensor-row code {
    font-size: 13px;
    padding: 1px 6px;
    border-radius: 6px;
    background: var(--rv-surface-2);
    color: var(--rv-text);
  }
  /* computer only: the actions at the top right */
  .top-acts {
    display: none;
  }
  /* Mais: section headings like the InventarIA (icon in a soft square + big title) */
  .mais-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 0 10px;
  }
  .mais-head h2 {
    margin: 0;
    font-family: var(--rv-display);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: 0.005em;
    color: var(--rv-text);
  }
  .mais-ic {
    display: grid;
    place-items: center;
    flex: none;
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .mais-ic .i {
    width: 21px;
    height: 21px;
    stroke-width: 1.9;
  }
  /* Mais: the menu, like the InventarIA (a row per screen, Configurações last) */
  .menu-list {
    list-style: none;
    margin: 0 0 18px;
  }
  .menu-row {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 76px;
    padding: 12px 0;
    text-align: left;
    border-top: 1px solid var(--rv-line);
  }
  .menu-list > li:first-child > .menu-row {
    border-top: 0;
  }
  .menu-row .mb {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .menu-row b {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.25;
  }
  .menu-row .mb span {
    color: var(--rv-muted);
    font-size: 14px;
    line-height: 1.35;
  }
  .menu-row > .i {
    flex: none;
    width: 20px;
    height: 20px;
    color: var(--rv-faint);
  }
  /* the screens of Mais: "‹ Mais" above the title, back to the menu */
  .uplink {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: 40px;
    margin: 12px 0 0 -6px;
    padding: 6px 10px 6px 2px;
    border-radius: 10px;
    color: var(--rv-text-2);
    font-weight: 500;
    font-size: 15px;
  }
  .uplink .i {
    width: 20px;
    height: 20px;
  }
  /* Novo › Rotina, Remédio, Manutenção › Repete: a grid of two lines, the choice filled like the chips */
  .seg.seg-grid {
    display: grid;
  }
  .seg.seg-grid button {
    padding: 8px 4px;
    min-height: 46px;
    font-size: 13.5px;
    line-height: 1.2;
    text-align: center;
    text-wrap: balance;
    min-width: 0;
  }
  .seg.seg-grid button.on,
  :host([dark]) .seg.seg-grid button.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  /* Novo › Evento › Repetir: one line, the choice filled like the chips */
  .seg.rep-seg button {
    padding: 9px 2px;
    font-size: 14px;
    min-width: 0;
  }
  .seg.rep-seg button.on,
  :host([dark]) .seg.rep-seg button.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  @media (max-width: 380px) {
    .seg.rep-seg button {
      font-size: 13px;
    }
  }
  .seg.week-seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin: 2px 0 18px;
  }
  .mais-head + .panel-lead {
    margin-top: 0;
  }
  .sec-actions {
    padding-bottom: 16px;
  }
  .panel > .panel-lead:last-child {
    margin-bottom: 18px;
  }
  .panel-title {
    font-size: 25px;
    padding: 18px 0 2px;
    font-weight: 600;
    line-height: 1.1;
  }

  .list-card {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 0;
    text-align: left;
    border-top: 1px solid var(--rv-line);
  }
  .panel > .overline + .list-card,
  .panel > .list-card:first-child {
    border-top: 0;
  }
  .list-card.off {
    opacity: 0.5;
  }
  .tile {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: var(--cs);
    color: var(--ci);
    flex: none;
  }
  .tile .i {
    width: 21px;
    height: 21px;
  }
  .lc-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .lc-title {
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lc-meta {
    font-size: 14px;
    color: var(--rv-muted);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .bar {
    height: 5px;
    border-radius: 3px;
    background: var(--rv-surface-2);
    overflow: hidden;
    margin-top: 4px;
  }
  .bar > i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c, var(--rv-accent));
    transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .lc-num {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 19px;
    line-height: 1;
    min-width: 26px;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .lc-num.zero {
    color: var(--ci);
  }
  .lc-num .i {
    width: 20px;
    height: 20px;
    margin-left: auto;
  }

  .tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--rv-line-strong);
    border-radius: 8px;
    padding: 2px 8px;
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-text-2);
    white-space: nowrap;
  }
  .tag .i {
    width: 13px;
    height: 13px;
  }
  .tag.late {
    border-color: transparent;
    background: var(--rv-late-soft);
    color: var(--rv-late-ink, var(--rv-late));
  }
  .tag.today {
    border-color: transparent;
    background: var(--rv-today-soft);
    color: var(--rv-today);
  }
  .tag.rep {
    border-color: transparent;
    background: var(--rv-surface-2);
    color: var(--rv-text-2);
  }
  .item.done .tag.rep {
    background: var(--cs, var(--rv-accent-soft));
    color: var(--ci, var(--rv-accent-ink));
  }
  .field-hint {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--rv-muted);
    margin-top: 2px;
  }
  .field-hint .i {
    width: 17px;
    height: 17px;
    margin-top: 1px;
    color: var(--rv-accent-ink);
  }
  .field input.num {
    width: 84px;
    border: 1.5px solid var(--rv-line-strong);
    background: var(--rv-bg);
    border-radius: 12px;
    padding: 9px 12px;
    font-size: 16px;
    outline: 0;
    text-align: center;
  }
  .field input.num:focus {
    border-color: var(--rv-accent);
  }
  .offline {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 9px 16px;
    font-size: 15px;
    font-weight: 500;
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .offline .i {
    width: 17px;
    height: 17px;
  }
  .tag.list {
    border-color: transparent;
    background: var(--cs);
    color: var(--ci);
  }

  /* ---------- list detail ---------- */
  .detail-head {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: -6px -8px 6px -12px;
  }
  .detail-head .dh-text {
    flex: 1;
    min-width: 0;
    padding-top: 6px;
  }
  .detail-head h1 {
    font-size: clamp(34px, 9vw, 46px);
    overflow-wrap: anywhere;
    font-weight: 700;
    line-height: 1;
  }
  .detail-head .overline {
    margin-bottom: 6px;
  }
  .progress {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 8px 2px 16px;
    font-size: 14px;
    color: var(--rv-muted);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }
  .progress .bar {
    flex: 1;
    margin: 0;
    height: 6px;
  }

  .quick {
    position: sticky;
    top: 0;
    z-index: 3;
    margin: 0 -18px 14px;
    padding: 6px 18px 10px;
    background: linear-gradient(var(--rv-bg) 78%, transparent);
  }
  .quick form {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--rv-surface);
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 18px;
    padding: 6px 6px 6px 16px;
    transition: border-color 0.15s;
  }
  .quick form:focus-within {
    border-color: var(--rv-accent);
  }
  .quick input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    font-size: 16px;
    padding: 10px 0;
  }
  .quick input::placeholder {
    color: var(--rv-faint);
  }
  .add-btn {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    display: grid;
    place-items: center;
    flex: none;
    transition: transform 0.12s;
  }
  .add-btn:active {
    transform: scale(0.92);
  }

  .panel.items {
    padding-top: 2px;
    padding-bottom: 2px;
  }
  .item {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 13px 0;
    border-top: 1px solid var(--rv-line);
  }
  .items > .item:first-child,
  .panel > .overline + .item {
    border-top: 0;
  }
  .items > .item:not(.dragging):nth-child(n + 13) {
    content-visibility: auto;
    contain-intrinsic-size: auto none auto 64px;
  }
  .item.dragging {
    z-index: 2;
    background: var(--rv-surface);
    border-radius: 14px;
    box-shadow: var(--rv-shadow), 0 0 0 10px var(--rv-surface);
    border-top-color: transparent;
    transition: none !important;
  }
  .item.shifting {
    transition: transform 0.18s ease;
  }
  .check {
    width: 24px;
    height: 24px;
    margin-top: -1px;
    border-radius: 9px;
    border: 2.2px solid var(--rv-line-strong);
    display: grid;
    place-items: center;
    flex: none;
    color: transparent;
    position: relative;
    transition: background 0.18s, border-color 0.18s, transform 0.12s;
  }
  .check::after {
    /* bigger touch target */
    content: "";
    position: absolute;
    inset: -10px;
  }
  .check .i {
    width: 16px;
    height: 16px;
    stroke-width: 3.2;
  }
  .check:active {
    transform: scale(0.88);
  }
  .check.on {
    background: var(--c, var(--rv-accent));
    border-color: var(--c, var(--rv-accent));
    color: var(--rv-on-accent);
    animation: rv-pop 0.32s cubic-bezier(0.2, 1.8, 0.4, 1);
  }
  @keyframes rv-pop {
    40% {
      transform: scale(1.18);
    }
  }
  .it-body {
    flex: 1;
    min-width: 0;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .it-text {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.4;
    overflow-wrap: anywhere;
    transition: color 0.2s;
  }
  .item.done .it-text {
    color: var(--rv-faint);
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
  }
  .it-desc {
    font-size: 14px;
    color: var(--rv-muted);
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  /* the rooms and the equipments of a maintenance or a task, like the ResolvIA */
  .tag.room {
    background: color-mix(in srgb, var(--rv-muted) 14%, transparent);
    color: var(--rv-text-2);
  }
  /* a grid of tags of the same width (1.60.3): side by side and aligned; a long name ends in "…" */
  .place-tags {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 8.5em), 1fr));
    gap: 6px;
    margin: 6px 0 2px;
    font-size: 12px;
  }
  .place-tags .tag {
    min-width: 0;
  }
  /* one tag alone (Vários equipamentos, Todos os cômodos, a long name): the whole line, its own width */
  .place-tags .tag:only-child {
    grid-column: 1 / -1;
    justify-self: start;
    max-width: 100%;
  }
  .place-tags .tag .i {
    flex: none;
  }
  .place-tags .tt {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    vertical-align: bottom;
    color: var(--ci, var(--rv-accent-ink));
    font-weight: 600;
    text-decoration: none;
    background: var(--cs, var(--rv-accent-soft));
    border-radius: 8px;
    padding: 1px 8px 1px 6px;
    margin: 1px 0;
  }
  .lnk span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lnk .i {
    width: 14px;
    height: 14px;
  }
  .item.done .lnk {
    opacity: 0.6;
  }
  mark {
    background: var(--rv-accent-soft);
    color: inherit;
    border-radius: 4px;
    padding: 0 1px;
  }
  .grip {
    width: 36px;
    height: 36px;
    margin: -5px -8px -5px 0;
    display: grid;
    place-items: center;
    color: var(--rv-faint);
    touch-action: none;
    cursor: grab;
    flex: none;
  }
  .grip:active {
    cursor: grabbing;
  }

  .done-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 24px 2px 10px;
  }
  .done-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 25px;
    line-height: 1.1;
  }
  .done-toggle .count {
    color: var(--rv-muted);
  }
  /* PADROES.md (setas): fechado, para o lado; aberto, para baixo */
  .done-toggle .i {
    transition: transform 0.2s;
    color: var(--rv-muted);
    transform: rotate(-90deg);
  }
  .done-toggle.open .i {
    transform: none;
  }

  .empty {
    text-align: center;
    padding: 34px 20px 30px;
    color: var(--rv-muted);
  }
  .empty .big-stamp {
    display: inline-block;
    transform: rotate(-6deg);
    border: 4px solid var(--rv-accent-ink);
    color: var(--rv-accent-ink);
    border-radius: 12px;
    padding: 6px 16px 4px;
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 28px;
    letter-spacing: 2px;
    margin-bottom: 16px;
    animation: rv-stamp2 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  @keyframes rv-stamp2 {
    from {
      transform: rotate(-6deg) scale(1.7);
      opacity: 0;
    }
  }
  .empty .em-icon {
    width: 50px;
    height: 50px;
    border-radius: 18px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    display: grid;
    place-items: center;
    margin: 0 auto 14px;
  }
  .empty h3 {
    color: var(--rv-text);
    font-family: var(--rv-display);
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 6px;
    line-height: 1.1;
  }
  .empty p {
    margin: 0 auto;
    max-width: 340px;
    line-height: 1.5;
    font-size: 16px;
  }

  .skeleton {
    height: 18px;
    border-radius: 6px;
    margin: 20px 0;
    background: linear-gradient(90deg, var(--rv-skeleton), var(--rv-surface-2), var(--rv-skeleton));
    background-size: 200% 100%;
    animation: rv-shimmer 1.2s linear infinite;
  }
  @keyframes rv-shimmer {
    to {
      background-position: -200% 0;
    }
  }

  /* ---------- search ---------- */
  /* 1.146.0 (o PADROES.md, «Toda busca igual»; o dono: "o buscar deve ser aquele com fundo mais cinza, isso vale para
     todos os apps"): a busca da Lista, a do Agora e a dos cadastros com o visual do Procurar das Configurações (o
     .busca-rapida do busca.js): o fundo cinza, a borda fina, os cantos de 12 px, 50 px e a lupa dentro, à esquerda */
  .search-box {
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    min-height: 50px;
    background: var(--rv-surface-2);
    border: 1px solid var(--rv-line-strong);
    border-radius: 12px;
    padding: 0 4px 0 14px;
    margin-bottom: 14px;
    color: var(--rv-muted);
  }
  .search-box > .i {
    width: 18px;
    height: 18px;
    flex: none;
  }
  .search-box:focus-within {
    border-color: var(--rv-accent);
  }
  .search-box input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    font-size: 16px;
    padding: 12px 0;
    color: var(--rv-text);
  }
  /* O X no fim de toda busca (o dono: "Cadê o x no final das buscas… quando eu começo a digitar?"; o PADROES.md): o do próprio
     campo, à vista com algo escrito, também com o teclado fechado; onde o app desenha o X dele, o do campo fica escondido */
  input[type="search"]::-webkit-search-decoration { -webkit-appearance: none; appearance: none; }
  input[type="search"]::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; flex: none; width: 36px; height: 36px; margin: -8px -10px -8px 4px; opacity: 1; pointer-events: auto; cursor: pointer; background: var(--rv-muted); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / 18px 18px no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / 18px 18px no-repeat; }
  .search-box input::-webkit-search-cancel-button {
    display: none;
  }
  .filters {
    display: flex;
    gap: 8px;
    margin: 0 0 18px;
    flex-wrap: wrap;
  }

  /* ---------- chips / pickers ---------- */
  .pick {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 12px;
    padding: 8px 13px;
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
    white-space: nowrap;
    max-width: 100%;
    position: relative;
  }
  .pick > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .pick .i {
    width: 16px;
    height: 16px;
  }
  .pick.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 600;
  }
  .pick.list .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .pick.list.on {
    background: var(--cs);
    border-color: var(--c);
    color: var(--rv-text);
  }
  .pick.ghost {
    border-style: dashed;
  }
  /* choices: buttons of the same width, in columns, like the EconomIA */
  .chip-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5em), 1fr));
    gap: 8px;
  }
  .chip-row > .pick {
    justify-content: center;
    min-height: 44px;
    padding: 8px 10px;
    text-align: center;
    white-space: normal;
    line-height: 1.2;
    min-width: 0;
  }
  .chip-row > .pick > span {
    overflow: visible;
    text-overflow: clip;
  }
  /* short labels (dates, durations, points): three or four in a row */
  .chip-row.c3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .chip-row.c4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  /* 1.130.3 (PADROES.md: nada torto nem cortado): os pontos, 3 por linha no celular, e o «Sem pontos» numa linha só.
     1.144.0 (o dono: "pontos para quem fizer com cor diferente, não precisa, deixa na cor padrão o fundo"): a classe é
     pts-row; com a pts, o campo pegava o fundo dourado e a letra da etiqueta dos pontos */
  @media (max-width: 430px) {
    .chip-row.c4.pts-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .chip-row.pts-row > .pick span {
    white-space: nowrap;
  }
  .chip-row.c3 > .pick,
  .chip-row.c4 > .pick {
    padding-left: 6px;
    padding-right: 6px;
  }
  /* a number or a time typed in the same row: as wide as a button */
  .chip-row > .num-input,
  .chip-row > .inline-time {
    width: 100% !important;
    min-height: 44px;
  }
  .chip-row > .pickf.inline-time {
    border-radius: 12px;
    padding: 0 10px 0 12px;
  }
  /* ideas to tap (Deméritos): they keep flowing like tags */
  .chip-row.dm-ideas {
    display: flex;
    flex-wrap: wrap;
  }
  .chip-row.dm-ideas > .pick {
    min-height: 0;
  }

  /* ---------- settings ---------- */
  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 13px 0;
    border-top: 1px solid var(--rv-line);
    width: 100%;
    text-align: left;
    min-height: 54px;
  }
  .panel > .overline + .row,
  .panel > .row:first-child {
    border-top: 0;
  }
  .row.col {
    flex-direction: column;
    align-items: stretch;
  }
  .row .grow {
    flex: 1;
    min-width: 0;
  }
  .row .label {
    font-size: 16px;
    font-weight: 500;
  }
  .row .hint {
    font-size: 14px;
    color: var(--rv-muted);
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .row .tile {
    width: 40px;
    height: 40px;
    border-radius: 12px;
  }
  .row .tile .i {
    width: 20px;
    height: 20px;
  }
  /* 1.153.0 (o dono, com o print do O placar fecha: "colocar os botões no modelo padrão, isso tem que estar no nosso
     padroes.md, esse jeito sem borda não fica bom"; à pergunta, "Em todo lugar"): a barra de escolhas é feita dos mesmos
     botões das escolhas (o .pick): cada um com a borda, do mesmo tamanho, lado a lado; a marcada cheia na cor do app.
     Nunca a barra cinza com a escolhida em branco. */
  .seg {
    display: flex;
    gap: 8px;
  }
  .seg button {
    flex: 1;
    padding: 9px 6px;
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 12px;
    font-weight: 500;
    font-size: 14px;
    color: var(--rv-text-2);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .seg button .i {
    width: 17px;
    height: 17px;
  }
  .seg button.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 600;
  }
  /* 1.116.0: Agrupar por, no padrão da família (o dos Consumíveis do InventarIA): o título pequeno que fecha o bloco (fechado,
     o escolhido ao lado), as escolhas numa barra só, do mesmo tamanho */
  /* 1.117.0 (PADROES.md, "O alto das listas"): a linha do Agrupar por igual nos apps: 40 px, o ícone de 18 px na cor do app,
     o nome em 15 px, peso 500, na cor do texto; fechado, o escolhido em cinza; a seta no fim */
  .agrupar {
    display: grid;
    gap: 4px;
    margin: -4px 0 8px;
  }
  .agrupar.fechado {
    gap: 0;
    margin-bottom: 0;
  }
  .agrupar-l {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 40px;
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--rv-text);
    font: inherit;
    font-size: 15px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  /* 1.139.0 (PADROES.md, «O alto das listas»): o Agrupar por num cartão só, o .panel, com o que abre dentro dele */
  .panel.alto-lista {
    padding: 4px 14px;
    margin: 0 0 14px;
  }
  /* 1.139.0 (PADROES.md, «Mudar a ordem é arrastar e soltar»): a Ordem dos cards pela alça */
  .nc-row .grip {
    cursor: grab;
    touch-action: none;
  }
  .nc-row.dragging {
    position: relative;
    z-index: 5;
    background: var(--rv-surface);
    border-radius: 12px;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
  }
  .nc-row.shifting {
    transition: transform 0.16s ease;
  }
  .agrupar-l > .lbl-ic {
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .agrupar-l > .seta {
    width: 18px;
    height: 18px;
    margin-left: auto;
    color: var(--rv-muted);
    transition: transform 0.2s;
  }
  .agrupar.fechado > .agrupar-l > .seta {
    transform: rotate(-90deg);
  }
  .agrupar-l > .agrupar-val {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .seg.agrupar-seg {
    display: grid;
    grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr));
  }
  .seg.agrupar-seg button {
    min-width: 0;
  }
  .seg.agrupar-seg button > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  @media (max-width: 380px) {
    .seg.agrupar-seg button .i {
      display: none;
    }
  }
  @media (max-width: 440px) {
    .seg.agrupar-seg[style*="--n:4"] button .i {
      display: none;
    }
  }
  .switch {
    position: relative;
    width: 50px;
    height: 30px;
    flex: none;
  }
  .switch input {
    position: absolute;
    inset: 0;
    opacity: 0;
    margin: 0;
    cursor: pointer;
    z-index: 1;
  }
  .switch .track {
    position: absolute;
    inset: 0;
    border-radius: 15px;
    background: var(--rv-line-strong);
    transition: background 0.18s;
  }
  .switch .track::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    transition: transform 0.2s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .switch input:checked + .track {
    background: var(--rv-accent);
  }
  .switch input:checked + .track::after {
    transform: translateX(20px);
  }
  .switch input:focus-visible + .track {
    outline: 2px solid var(--rv-accent-ink);
    outline-offset: 2px;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .sw {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--c);
    display: grid;
    place-items: center;
    color: var(--rv-on-accent);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
    transition: transform 0.12s;
  }
  .sw.on {
    box-shadow: 0 0 0 3px var(--rv-surface), 0 0 0 5px var(--c);
  }
  .sw .i {
    width: 19px;
    height: 19px;
    stroke-width: 3;
  }
  .icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));
    gap: 8px;
  }
  .ig {
    aspect-ratio: 1;
    border-radius: 13px;
    display: grid;
    place-items: center;
    color: var(--rv-muted);
    background: var(--rv-surface-2);
  }
  .ig.on {
    background: var(--cs);
    color: var(--ci);
    box-shadow: inset 0 0 0 2px var(--c);
  }
  .foot {
    text-align: center;
    color: var(--rv-muted);
    font-size: 13px;
    margin: 26px 0 8px;
    line-height: 1.6;
  }
  .foot b {
    font-family: var(--rv-display);
    font-size: 19px;
    color: var(--rv-muted);
    letter-spacing: 0.3px;
    font-weight: 600;
  }

  /* ---------- bottom nav ---------- */
  nav {
    flex: none;
    background: var(--rv-nav);
    border-top: 1px solid var(--rv-line);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  nav .tabs {
    max-width: 600px;
    margin: 0 auto;
    height: var(--rv-nav-h);
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    align-items: center;
  }
  .tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 500;
    color: var(--rv-muted);
    padding: 8px 0;
    position: relative;
  }
  .tab .i {
    width: 23px;
    height: 23px;
  }
  .tab.on {
    color: var(--rv-text);
    font-weight: 600;
  }
  .tab.on .i {
    color: var(--rv-accent-ink);
  }
  .tab .badge {
    position: absolute;
    top: 0;
    left: calc(50% + 5px);
    min-width: 22px;
    height: 20px;
    padding: 0 6px;
    border-radius: 11px;
    background: var(--rv-late);
    color: #fff;
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 0 0 2px var(--rv-nav);
    box-sizing: border-box;
  }
  /* Adicionar: only the + (1.75.0, every app of the family): the button stands out already, no text under it */
  .tab.fab {
    color: var(--rv-text);
    font-weight: 600;
    justify-content: center;
  }
  .tab.fab .pill {
    width: 62px;
    height: 44px;
    border-radius: 15px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    display: grid;
    place-items: center;
    transition: transform 0.12s;
  }
  .tab.fab:active .pill {
    transform: scale(0.92);
  }
  .tab.fab .pill .i {
    width: 24px;
    height: 24px;
    stroke-width: 2.4;
  }

  /* ---------- sheet ---------- */
  .scrim {
    position: fixed;
    inset: 0;
    background: var(--rv-scrim);
    z-index: 20;
    overflow: hidden;
    overscroll-behavior: contain;
    animation: rv-fade 0.2s ease both;
  }
  @keyframes rv-fade {
    from {
      opacity: 0;
    }
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 21;
    max-width: 640px;
    margin: 0 auto;
    max-height: 90%;
    overflow-y: auto;
    overscroll-behavior: contain;
    background: var(--rv-surface);
    border-radius: 28px 28px 0 0;
    padding: 10px 20px calc(22px + env(safe-area-inset-bottom, 0px));
    box-shadow: var(--rv-shadow);
    animation: rv-up 0.3s cubic-bezier(0.2, 0.9, 0.25, 1) both;
  }
  /* 1.167.0: a janela de uma tarefa no próprio ResolvIA (o quadro da mesma origem); a janela de lá tem o título e o X */
  .sheet.sheet-rv {
    height: min(860px, 94dvh);
    padding: 0;
    overflow: hidden;
  }
  .sheet.sheet-rv > .grab {
    display: none;
  }
  .sheet-rv > iframe {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
    background: transparent;
    opacity: 0;
  }
  .sheet-rv.pronto > iframe {
    opacity: 1;
  }
  .sheet-rv > .rv-espera {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: var(--rv-muted);
  }
  .sheet-rv.pronto > .rv-espera {
    display: none;
  }
  @keyframes rv-up {
    from {
      transform: translateY(100%);
    }
  }
  .grab {
    width: 42px;
    height: 5px;
    border-radius: 3px;
    background: var(--rv-line-strong);
    margin: 0 auto 12px;
  }
  .sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
  }
  .sheet-head h3 {
    font-size: 22px;
    font-weight: 600;
    line-height: 1.15;
  }
  .sheet-head .icon-btn {
    width: 42px;
    height: 42px;
    margin-right: -8px;
    color: var(--rv-muted);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 18px;
  }
  .field > .flabel {
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0;
    text-transform: none;
    color: var(--rv-text-2);
  }
  .field textarea,
  .field input[type="text"] {
    width: 100%;
    border: 1.5px solid var(--rv-line-strong);
    background: var(--rv-bg);
    border-radius: 14px;
    padding: 12px 14px;
    font-size: 16px;
    outline: 0;
    resize: none;
    line-height: 1.4;
  }
  .field textarea:focus,
  .field input:focus {
    border-color: var(--rv-accent);
  }
  /* 1.146.0 (o PADROES.md, «Campo obrigatório»; o dono: "campos obrigatórios deve ter talvez uma borda diferente"): o
     campo que o Salvar recusa vazio (o título, o valor de uma conta) tem a borda na cor do app, com a mesma espessura;
     recusado (aria-invalid), a borda vermelha, a do Apagar, até a pessoa escrever. O valor tem a borda no .money */
  .field textarea[aria-required="true"],
  .field input[aria-required="true"],
  .money:has(> input[aria-required="true"]) {
    border-color: color-mix(in srgb, var(--rv-accent) 55%, var(--rv-line-strong));
  }
  .field textarea[aria-required="true"]:focus,
  .field input[aria-required="true"]:focus,
  .money:has(> input[aria-required="true"]:focus) {
    border-color: var(--rv-accent);
  }
  .field textarea[aria-invalid="true"],
  .field input[aria-invalid="true"],
  .field textarea[aria-invalid="true"]:focus,
  .field input[aria-invalid="true"]:focus,
  .money:has(> input[aria-invalid="true"]),
  .money:has(> input[aria-invalid="true"]:focus) {
    border-color: var(--rv-late);
  }
  .field .time-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 4px;
  }
  .field .time-row input {
    width: auto;
    padding: 9px 12px;
    font-size: 16px;
  }
  /* from and until: the two times share the width */
  .field .time-row .pickf.t {
    flex: 1;
  }
  .field .time-row .tl {
    color: var(--rv-muted);
    font-weight: 500;
    font-size: 14px;
  }
  .sheet-actions {
    display: flex;
    gap: 10px;
    margin-top: 8px;
  }
  .btn {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 50px; /* o PADROES.md: uma altura só, 50 px */
    border-radius: 15px;
    font-weight: 500;
    font-size: 15px;
    padding: 0 18px;
    transition: transform 0.12s;
  }
  .btn:active {
    transform: scale(0.97);
  }
  /* PADROES.md (o dono: "os botões de adicionar/salvar devem ficar com outra cor, verde talvez… um verde padrão que não tenha nas cores dos temas"): a ação principal em verde, as escolhas na cor do app */
  .btn.primary {
    background: var(--acao, #1a7f37);
    color: #fff;
    font-weight: 600;
  }
  /* PADROES.md (o dono: "Em todas as telas de configurações, algum atalho para expandir e retrair TUDO"): o Abrir tudo e o
     Fechar tudo (o dobrartudo.js), na cor do app, sem caixa, à direita */
  .dobrar-tudo {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 2px;
    background: none;
    border: 0;
    color: var(--rv-accent-ink);
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .dobrar-tudo[hidden] {
    display: none;
  }
  /* PADROES.md (o dono: "não deixa ele avulso, coloca uma linha e na direita coloca a opção"): sem a busca ao lado, no fim
     de uma linha fina; escondido o botão, a linha some junto */
  .dobrar-linha {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 10px;
  }
  .dobrar-linha::before {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--rv-line);
  }
  .dobrar-linha:has(> .dobrar-tudo[hidden]) {
    display: none;
  }
  /* 1.138.0: nas janelas, logo depois do título (o dobrartudo.js põe) */
  .sheet .dobrar-linha.dt-janela {
    margin: -6px 0 8px;
  }
  /* PADROES.md (o dono: "Botões de novo/adicionar xxxxx deve ter uma cor fixa entre os apps, pode ser cor laranja que não
     temos em nossos temas"): o Nova <coisa> e o Adicionar <coisa> das telas em laranja, #c83c0a, fora da paleta */
  .btn.nova {
    background: var(--nova, #c83c0a);
    border-color: transparent;
    color: #fff;
    font-weight: 600;
  }
  .btn.outline {
    border: 1.5px solid var(--rv-line-strong);
  }
  /* PADROES.md: Apagar sempre em vermelho, o contorno e o texto */
  .btn.danger {
    flex: none;
    color: var(--rv-late);
    border: 1.5px solid color-mix(in srgb, var(--rv-late) 55%, transparent);
  }
  /* 1.151.3: o botão da janela do calendário (Abrir na tela padrão do HA); era .menu-row e passava por cima do Mais */
  .ha-row {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 13px 4px;
    font-size: 16px;
    font-weight: 500;
    text-align: left;
    border-top: 1px solid var(--rv-line);
  }
  .ha-row:first-of-type {
    border-top: 0;
  }
  .ha-row .i {
    color: var(--rv-muted);
  }
  /* 1.155.0: o campo Opções da janela do calendário, os itens no quadro recuado (como o Personalizar do ResolvIA) */
  .sheet .opt-rows {
    margin-left: 26px;
    padding: 2px 12px;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .sheet .opt-rows > .row {
    padding: 10px 0;
    border: 0;
  }
  .sheet .opt-rows > .row .label {
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  .sheet .opt-rows > .ha-row {
    padding: 12px 0;
    gap: 10px;
    font-size: 14px;
    color: var(--rv-text-2);
    border-top: 1px solid var(--rv-line);
  }
  .sheet .opt-rows > .ha-row .i {
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
  }
  .ha-row.danger,
  .ha-row.danger .i {
    color: var(--rv-late);
  }
  .ha-row .sub {
    margin-left: auto;
    color: var(--rv-muted);
    font-weight: 400;
    font-size: 14px;
  }
  .preview-tile {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px;
    border-radius: 18px;
    background: var(--rv-bg);
    margin-bottom: 18px;
  }
  .preview-tile .lc-title {
    font-size: 17px;
  }
  .confirm-text {
    color: var(--rv-text-2);
    font-size: 16px;
    line-height: 1.5;
    margin: -4px 0 20px;
  }

  /* ---------- import ---------- */
  .imp-btn {
    width: 42px;
    height: 42px;
    border-radius: 13px;
    display: grid;
    place-items: center;
    flex: none;
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
  }
  .imp-btn .i {
    width: 20px;
    height: 20px;
  }
  /* Novo › Evento: Colar mensagem / Escolher fotos / Digitalizar com IA, dashed tiles like the InventarIA and the ResolvIA */
  .imp-field {
    margin-bottom: 12px;
  }
  .imp-tiles {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  /* with Falar: four, lower */
  .imp-tiles:has(> :nth-child(4)) {
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .imp-tiles:has(> :nth-child(4)) .imp-tile {
    aspect-ratio: auto;
    min-height: 92px;
    padding: 8px 4px;
    font-size: 13px;
  }
  /* Digitalizar without camera (http): says so on the tile */
  .imp-tile.no-cam {
    border-style: dotted;
    color: var(--rv-muted);
  }
  .imp-tile.no-cam small {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--rv-late, var(--rv-muted));
  }
  .imp-tile {
    aspect-ratio: 1;
    border-radius: 12px;
    border: 1.5px dashed var(--rv-line-strong);
    background: transparent;
    color: var(--rv-text);
    display: grid;
    place-items: center;
    align-content: center;
    gap: 8px;
    padding: 8px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    text-align: center;
    text-wrap: balance;
  }
  .imp-tile .i {
    width: 22px;
    height: 22px;
    color: var(--rv-text-2);
  }
  .imp-tile:focus-visible {
    border-color: var(--rv-text-2);
    background: var(--rv-surface-2);
  }
  .imp-tile[disabled] {
    opacity: 0.45;
  }
  .imp-help {
    margin: 10px 0 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--rv-muted);
  }
  .ai-box {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 14px;
    border-radius: 12px;
    background: var(--rv-surface-2);
    border: 1px solid var(--rv-line);
    font-size: 14px;
    line-height: 1.5;
    color: var(--rv-muted);
    margin-bottom: 18px;
  }
  .ai-box .i {
    flex: none;
    width: 17px;
    height: 17px;
    margin-top: 2px;
  }
  .imp-options {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .imp-opt {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 13px 14px;
    border-radius: 16px;
    border: 1.5px solid var(--rv-line-strong);
    text-align: left;
  }
  .imp-opt:disabled {
    opacity: 0.45;
  }
  .imp-opt > .i {
    color: var(--rv-faint);
    width: 18px;
    height: 18px;
  }
  .imp-ic {
    width: 42px;
    height: 42px;
    border-radius: 13px;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    flex: none;
  }
  .imp-ic .i {
    width: 21px;
    height: 21px;
  }
  .imp-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .imp-tx b {
    font-size: 16px;
    font-weight: 600;
  }
  .imp-tx small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .imp-error {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    padding: 11px 13px;
    border-radius: 13px;
    background: var(--rv-late-soft);
    color: var(--rv-late);
    font-size: 13px;
    line-height: 1.45;
    margin-bottom: 14px;
  }
  .imp-error.soft {
    background: var(--rv-surface-2);
    color: var(--rv-text-2);
  }
  .imp-error .i {
    width: 17px;
    height: 17px;
    margin-top: 1px;
    flex: none;
  }
  .imp-error.soft .i {
    color: var(--rv-accent-ink);
  }
  .thumbs {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    margin: -2px 0 14px;
    padding-bottom: 2px;
  }
  .thumbs img {
    width: 64px;
    height: 64px;
    object-fit: cover;
    border-radius: 12px;
    flex: none;
    border: 1px solid var(--rv-line);
  }
  /* 1.84.0: o PDF lido (Escolher fotos ou PDF) */
  .thumbs .thumb-pdf {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    flex: none;
    display: grid;
    place-items: center;
    border: 1px solid var(--rv-line);
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .imp-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 26px 0 30px;
    color: var(--rv-muted);
    font-weight: 500;
    font-size: 15px;
  }
  .spin {
    color: var(--rv-accent-ink);
    animation: rv-spin 0.9s linear infinite;
  }
  .spin .i {
    width: 34px;
    height: 34px;
  }
  @keyframes rv-spin {
    to {
      transform: rotate(360deg);
    }
  }
  .imp-list {
    border: 1px solid var(--rv-line);
    border-radius: 16px;
    padding: 4px 6px 10px 12px;
    margin-bottom: 18px;
  }
  .imp-row {
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid var(--rv-line);
    padding: 4px 0;
  }
  .imp-row .check {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    margin: 0;
  }
  .imp-row .check .i {
    width: 14px;
    height: 14px;
  }
  .imp-row input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    font-size: 16px;
    padding: 10px 0;
  }
  .imp-row.off input {
    color: var(--rv-faint);
    text-decoration: line-through;
  }
  .icon-btn.mini {
    width: 36px;
    height: 36px;
    color: var(--rv-faint);
  }
  .icon-btn.mini .i {
    width: 18px;
    height: 18px;
  }
  .imp-list .add-row {
    margin-top: 10px;
  }
  .sheet-note {
    color: var(--rv-muted);
    font-size: 13px;
    line-height: 1.5;
    margin: 12px 2px 0;
  }
  .sheet-note.top {
    margin: -6px 2px 14px;
  }
  .sheet-head .back {
    width: 40px;
    height: 40px;
    margin-left: -10px;
    margin-right: -6px;
    color: var(--rv-text);
  }
  .sheet-head h3 {
    flex: 1;
  }
  .btn:disabled {
    opacity: 0.5;
  }

  /* ---------- page header (same values as EconomIA / InventarIA) ---------- */
  .brand-head {
    margin: 2px 2px 18px;
  }
  .eyebrow {
    margin: 0;
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-muted);
    font-weight: 600;
  }
  .brand {
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
    color: var(--rv-text);
  }
  .brand span {
    color: var(--rv-accent-ink);
  }
  /* the icon of the app before its name */
  .app-ic {
    display: inline-block;
    width: 1.15em;
    height: 1.15em;
    margin-right: 0.28em;
    vertical-align: -0.2em;
    color: var(--rv-text);
    overflow: visible;
  }
  .page-title {
    font-family: var(--rv-display);
    font-size: 34px;
    font-weight: 700;
    line-height: 1.02;
    margin: 4px 0 0;
    text-wrap: balance;
  }
  .status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    margin: 12px 0 0;
    color: var(--rv-muted);
    font-size: 14px;
  }
  .status > .dot + span:last-child {
    flex: 1 1 0;
    min-width: 0;
  }
  .status .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: none;
    background: var(--rv-accent);
    box-shadow: 0 0 0 3px var(--rv-accent-soft);
  }
  .status .dot.late {
    background: var(--rv-late);
    box-shadow: 0 0 0 3px var(--rv-late-soft);
  }
  .status .dot.off {
    background: var(--rv-faint);
    box-shadow: 0 0 0 3px rgba(127, 127, 127, 0.18);
  }

  /* ---------- camera ("Digitalizar com IA") ---------- */
  .cam {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: #000;
    color: #fff;
    display: flex;
    flex-direction: column;
    animation: rv-fade 0.2s ease both;
  }
  .cam video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cam-flash {
    position: absolute;
    inset: 0;
    background: #fff;
    animation: rv-flash 0.35s ease-out both;
    pointer-events: none;
  }
  @keyframes rv-flash {
    from {
      opacity: 0.85;
    }
    to {
      opacity: 0;
    }
  }
  .cam-top {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 10px;
    background: linear-gradient(rgba(0, 0, 0, 0.55), transparent);
  }
  .cam-title {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 21px;
  }
  .cam-btn {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
  }
  .cam-btn.on {
    background: #ffd54a;
    color: #1d0f10;
  }
  .cam-btn.ghost {
    background: none;
  }
  .cam-frame {
    position: relative;
    flex: 1;
    margin: 18px 26px 6px;
    pointer-events: none;
  }
  .cam-frame i {
    position: absolute;
    width: 38px;
    height: 38px;
    border: 4px solid rgba(255, 255, 255, 0.92);
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.5));
  }
  .cam-frame i:nth-child(1) {
    top: 0;
    left: 0;
    border-right: 0;
    border-bottom: 0;
    border-radius: 14px 0 0 0;
  }
  .cam-frame i:nth-child(2) {
    top: 0;
    right: 0;
    border-left: 0;
    border-bottom: 0;
    border-radius: 0 14px 0 0;
  }
  .cam-frame i:nth-child(3) {
    bottom: 0;
    left: 0;
    border-right: 0;
    border-top: 0;
    border-radius: 0 0 0 14px;
  }
  .cam-frame i:nth-child(4) {
    bottom: 0;
    right: 0;
    border-left: 0;
    border-top: 0;
    border-radius: 0 0 14px 0;
  }
  .cam-hint {
    position: relative;
    text-align: center;
    margin: 6px 24px 10px;
    font-size: 15px;
    font-weight: 500;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
  }
  .cam-msg {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 0 32px;
    text-align: center;
    font-size: 16px;
    line-height: 1.5;
  }
  .cam-msg > .i {
    width: 44px;
    height: 44px;
    opacity: 0.8;
  }
  .cam-msg .btn {
    flex: none;
  }
  .cam-bottom {
    position: relative;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 12px;
    padding: 18px 20px calc(22px + env(safe-area-inset-bottom, 0px));
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));
  }
  .cam-shots {
    display: flex;
    align-items: center;
  }
  .cam-shots img {
    width: 44px;
    height: 56px;
    object-fit: cover;
    border-radius: 8px;
    border: 2px solid #fff;
    margin-right: -18px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
  }
  .cam-shots span {
    margin-left: 24px;
    font-weight: 600;
    font-size: 14px;
  }
  .cam-shutter {
    width: 76px;
    height: 76px;
    border-radius: 50%;
    border: 4px solid #fff;
    display: grid;
    place-items: center;
  }
  .cam-shutter span {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: var(--rv-accent);
    transition: transform 0.1s;
  }
  .cam-shutter:active span {
    transform: scale(0.88);
  }
  .cam-shutter:disabled {
    opacity: 0.4;
  }
  .cam-done {
    justify-self: end;
    padding: 12px 16px;
    border-radius: 14px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 600;
    font-size: 15px;
  }
  .cam-done:disabled {
    background: rgba(255, 255, 255, 0.18);
    color: rgba(255, 255, 255, 0.6);
  }
  .more-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin: -6px 0 18px;
  }

  /* ---------- toast ---------- */
  .toast {
    position: fixed;
    left: 50%;
    bottom: calc(var(--rv-nav-h) + 16px + env(safe-area-inset-bottom, 0px));
    transform: translateX(-50%);
    z-index: 30;
    display: flex;
    align-items: center;
    gap: 14px;
    max-width: min(560px, calc(100% - 28px));
    width: max-content;
    padding: 12px 12px 12px 18px;
    border-radius: 16px;
    background: #2b2223;
    color: #f5eeee;
    font-size: 15px;
    font-weight: 500;
    box-shadow: 0 12px 34px rgba(0, 0, 0, 0.35);
    animation: rv-toast 0.28s cubic-bezier(0.2, 1.3, 0.4, 1) both;
  }
  :host([dark]) .toast {
    background: #f5eeee;
    color: #231a1b;
  }
  @keyframes rv-toast {
    from {
      opacity: 0;
      transform: translate(-50%, 14px);
    }
  }
  .toast span {
    min-width: 0;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 1.35;
  }
  .toast button {
    flex: none;
    color: var(--rv-accent);
    font-weight: 600;
    padding: 6px 8px;
    border-radius: 8px;
  }
  :host([dark]) .toast button {
    color: var(--rv-accent-ink-light);
  }
  .toast.has-sheet {
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  }

  @media (min-width: 700px) {
    .page {
      padding-top: 30px;
    }
    .hero {
      margin-left: 10px;
      margin-right: 10px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`,kr=We`
  /* ---------- timeline of the day ---------- */
  .tline {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    margin: -4px -18px 16px;
    padding: 2px 18px 6px;
    scrollbar-width: none;
  }
  .tline::-webkit-scrollbar {
    display: none;
  }
  .tchip {
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px 7px 10px;
    border-radius: 12px;
    border: 1.5px solid var(--rv-line-strong);
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
    max-width: 220px;
  }
  .tchip b {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 16px;
    font-variant-numeric: tabular-nums;
    color: var(--rv-text);
  }
  .tchip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tchip .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--c, var(--rv-accent));
    flex: none;
  }
  .tchip .i {
    width: 15px;
    height: 15px;
    color: var(--rv-muted);
  }
  .tchip.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .tchip.on b,
  .tchip.on .i {
    color: var(--rv-on-accent);
  }
  .tchip.on .dot {
    box-shadow: 0 0 0 2px var(--rv-on-accent);
  }
  .tchip.peek {
    border-color: var(--rv-accent);
  }
  .switcher {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin: -6px 0 14px;
  }

  /* ---------- page results ---------- */
  .result {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    width: 100%;
    padding: 13px 0;
    text-align: left;
    border-top: 1px solid var(--rv-line);
  }
  .panel > .overline + .result,
  .panel > .result:first-child {
    border-top: 0;
  }
  .result .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
    margin-top: 6px;
    flex: none;
  }
  .result .r-main {
    flex: 1;
    min-width: 0;
  }
  .result .r-title {
    font-weight: 600;
    font-size: 16px;
  }
  .result .r-snip {
    font-size: 14px;
    color: var(--rv-muted);
    line-height: 1.45;
    margin-top: 2px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .result .r-meta {
    font-size: 13px;
    color: var(--rv-faint);
    margin-top: 4px;
  }

  .time-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .time-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 6px 6px 12px;
    border-radius: 12px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 17px;
    font-variant-numeric: tabular-nums;
  }
  .time-chip button {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: inherit;
  }
  .time-chip .i {
    width: 15px;
    height: 15px;
  }
  .add-time {
    position: relative;
  }
  .new-strip {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    margin-bottom: 18px;
  }
  .new-strip button {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 13px 12px;
    border-radius: 14px;
    background: var(--rv-surface-2);
    font-size: 15px;
    font-weight: 500;
    text-align: left;
    color: var(--rv-text);
  }
  .new-strip button.main {
    grid-column: 1 / -1;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 600;
  }
  .new-strip .i {
    width: 21px;
    height: 21px;
    color: var(--rv-accent-ink);
    flex: none;
  }
  .new-strip button.main .i {
    color: var(--rv-on-accent);
  }
  .new-strip button:disabled {
    opacity: 0.45;
  }

  /* ---------- MemorIA bits ---------- */
  .boot-msg {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 60vh;
    padding: 24px;
    color: var(--rv-muted);
    text-align: center;
  }
  .icon-btn.ghost {
    pointer-events: none;
  }
  .result .r-title,
  .result .r-meta {
    display: block;
  }
  .status .now-btn {
    padding: 0 2px;
  }
  .hint-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    margin: -2px 0 16px;
    border-radius: 16px;
    background: var(--rv-accent-soft);
    color: var(--rv-text-2);
    font-size: 14px;
    line-height: 1.4;
  }
  .hint-card > .i {
    color: var(--rv-accent-ink);
  }
  .hint-card .text-btn {
    flex: none;
  }
  .when-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 2px 16px;
    font-size: 14px;
    color: var(--rv-muted);
    text-align: left;
  }
  .when-line .i {
    width: 17px;
    height: 17px;
    color: var(--rv-accent-ink);
  }
  .when-line b {
    color: var(--rv-text-2);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .day-row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 12px 0;
    text-align: left;
    border-top: 1px solid var(--rv-line);
  }
  .panel > .overline + .day-row {
    border-top: 0;
  }
  .day-row > b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    width: 48px;
  }
  .day-row .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .day-row .grow {
    flex: 1;
    min-width: 0;
  }
  .day-row .label {
    display: block;
    font-weight: 600;
  }
  .day-row .hint {
    display: block;
    font-size: 13px;
    color: var(--rv-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .day-row > .i {
    color: var(--rv-faint);
    width: 18px;
    height: 18px;
  }
  .now-tag {
    font-size: 12px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 8px;
    background: var(--cs);
    color: var(--ci);
  }
  .time-input {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    border: 1.5px solid var(--rv-line-strong);
    background: var(--rv-surface-2);
    border-radius: 12px;
    padding: 6px 10px;
    min-width: 104px;
  }
  .pick .pick-sub {
    font-size: 12px;
    font-weight: 500;
    opacity: 0.75;
    font-variant-numeric: tabular-nums;
  }
  code {
    font-family: ui-monospace, "SFMono-Regular", Menlo, monospace;
    font-size: 0.92em;
    background: var(--rv-surface-2);
    padding: 1px 5px;
    border-radius: 6px;
  }

  /* ---------- Leitura por IA ---------- */
  .panel-lead {
    margin: 0 0 14px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--rv-muted);
  }
  /* Mais › Configurações › Integrações: Usar a integração, then how it is going */
  .integ-switch + .ai-state {
    margin-top: 8px;
  }
  .ai-state {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .ai-state .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-top: 6px;
    flex: none;
    background: var(--rv-faint);
  }
  .ai-state.ok .dot {
    background: #2fb67c;
    box-shadow: 0 0 0 3px rgba(47, 182, 124, 0.2);
  }
  .ai-state.warn .dot {
    background: #e8a317;
    box-shadow: 0 0 0 3px rgba(232, 163, 23, 0.2);
  }
  .ai-state.bad .dot {
    background: var(--rv-late);
    box-shadow: 0 0 0 3px var(--rv-late-soft);
  }
  .ai-state b {
    display: block;
    font-weight: 600;
  }
  .ai-state span {
    display: block;
    font-size: 14px;
    color: var(--rv-muted);
    line-height: 1.45;
  }
  /* the boxes open the sheet of selectsheet.js, never the window of the phone */
  select:not([multiple]) {
    pointer-events: none;
  }
  .select {
    width: 100%;
    font: inherit;
    font-size: 16px;
    color: var(--rv-text);
    background-color: var(--rv-surface-2);
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 14px;
    padding: 12px 40px 12px 14px;
    appearance: none;
    -webkit-appearance: none;
    background-image: linear-gradient(45deg, transparent 50%, var(--rv-muted) 50%), linear-gradient(135deg, var(--rv-muted) 50%, transparent 50%);
    background-position: calc(100% - 20px) 52%, calc(100% - 14px) 52%;
    background-size: 6px 6px;
    background-repeat: no-repeat;
  }
  .select:focus {
    outline: 0;
    border-color: var(--rv-accent);
  }
  /* a long choice ends in "…" before the arrow, never cut */
  .select {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  /* Horário e data (whenpick.js): a field like the others, the value and a small icon; it opens the app's window */
  .pickf {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: 50px;
    padding: 0 12px 0 14px;
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 14px;
    background: var(--rv-bg);
    color: var(--rv-text);
    font-size: 16px;
    line-height: 1.2;
    text-align: left;
    white-space: nowrap;
  }
  .pickf:focus-visible {
    outline: 0;
    border-color: var(--rv-accent);
  }
  .pickf .pf-v {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 600;
  }
  .pickf.t .pf-v {
    font-family: var(--rv-display);
    font-size: 19px;
    font-variant-numeric: tabular-nums;
  }
  .pickf > .i {
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .pickf.sm {
    min-height: 36px;
    gap: 6px;
    padding: 0 8px 0 10px;
    border-radius: 10px;
    background: var(--rv-surface-2);
    font-size: 15px;
  }
  .pickf.sm.t .pf-v {
    font-size: 17px;
  }
  .pickf.sm > .i {
    width: 15px;
    height: 15px;
  }
  .ai-actions {
    display: flex;
    margin: 14px 0 6px;
  }
  /* Verificar de novo (IA, Falar): the width of the card on the phone, like the buttons of Dados (1.77.0) */
  .ai-actions .btn {
    flex: 1 1 100%;
    width: 100%;
    min-height: 50px;
  }
  /* 1.132.0 (o PADROES.md; o dono: "em nova linha mas à direita, gostei, faz assim"): no computador, 280 px, à direita */
  @media (min-width: 1000px) {
    .ai-actions {
      justify-content: flex-end;
    }
    .ai-actions .btn {
      flex: none;
      width: 280px;
    }
  }
  .steps-box {
    margin: 10px 0 14px;
    font-size: 14px;
  }
  .steps {
    margin: 6px 0 0;
    padding-left: 20px;
    color: var(--rv-text-2);
    line-height: 1.5;
  }
  .steps li + li {
    margin-top: 4px;
  }
  .text-btn.inline {
    display: inline;
    padding: 0 0 0 4px;
    font-size: inherit;
  }

  /* ---------- Dados ---------- */
  .data-row {
    padding: 14px 0;
    border-top: 1px solid var(--rv-line);
  }
  .panel > .overline + .data-row {
    border-top: 0;
    padding-top: 4px;
  }
  .data-row > b {
    display: block;
    font-weight: 600;
  }
  .data-row > p {
    margin: 2px 0 10px;
    font-size: 14px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  .btn-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn.sm {
    flex: none;
    min-height: 40px;
    font-size: 14px;
    padding: 0 14px;
    border-radius: 12px;
    gap: 6px;
    text-decoration: none;
    color: var(--rv-text);
  }
  .btn.sm .i {
    width: 18px;
    height: 18px;
  }
  .btn.primary.sm {
    color: #fff;
  }
  .btn.danger.sm {
    color: var(--rv-late);
  }
  /* Exportar (like the InventarIA and the ResolvIA): one line per file, with a border between them */
  .opts {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
    border-top: 1px solid var(--rv-line);
  }
  .opts > li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 0;
    border-bottom: 1px solid var(--rv-line);
  }
  .opts .ot {
    flex: 1;
    min-width: min(100%, 13em);
  }
  .opts .ot b {
    display: block;
    font-weight: 600;
    font-size: 15px;
  }
  /* 1.123.1 (o PADROES.md, Linha que abre e tem chave; como no Android): a linha fina em pé entre o que abre e a chave */
  .abre-sep {
    flex: none;
    align-self: center;
    width: 1px;
    height: 32px;
    margin: 0 4px 0 2px;
    background: var(--rv-line);
  }
  /* 1.123.1: o formato do Exportar com o ícone pequeno antes do nome, e a frase embaixo dele */
  .opts .ot b:has(> .lbl-ic) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .opts .ot:has(> b > .lbl-ic) > span {
    padding-left: 26px;
  }
  .opts .ot span {
    display: block;
    margin-top: 2px;
    font-size: 13.5px;
    line-height: 1.4;
    color: var(--rv-muted);
  }
  /* Dados: every button the same width; on the phone it goes under its text, all lined up */
  .opts > li {
    flex-wrap: wrap;
  }
  /* Dados: the buttons of the family (the GerencIA is the model): the width of the card on the phone (250 px from
     1000 px on), the same height, the icon beside the text; Criar backup full, the others with a border, Apagar tudo red */
  .opts .btn,
  #dados .opts .btn,
  #dados .sec-actions .btn {
    flex: 1 1 100%;
    width: 100%;
    min-height: 50px;
    font-size: 15px;
    padding: 0 18px;
    justify-content: center;
    white-space: nowrap;
  }
  @media (min-width: 1000px) {
    .opts .btn,
    #dados .opts .btn,
    #dados .sec-actions .btn {
      flex: none;
      width: 280px;
    }
    #dados .sec-actions:not(.two) {
      display: flex;
      justify-content: flex-end;
    }
  }
  #dados .sec-actions .btn.danger {
    color: var(--rv-late);
    border-color: color-mix(in srgb, var(--rv-late) 55%, transparent);
  }
  /* 1.128.0: Criar backup and Ver backups side by side, dividing the line on the phone */
  #dados .sec-actions.two {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  #dados .sec-actions.two .btn {
    width: auto;
    min-width: 0;
  }
  @media (min-width: 1000px) {
    #dados .sec-actions.two {
      grid-template-columns: 280px 280px;
      justify-content: end;
    }
  }
  .data-note {
    margin: 8px 0 0;
    font-size: 13px;
    color: var(--rv-late);
  }
  .data-list {
    margin-top: 10px;
  }
  .data-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--rv-line);
  }
  .data-item > div {
    flex: 1;
    min-width: 0;
  }
  .data-item b {
    display: block;
    font-weight: 600;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }
  .data-item span {
    display: block;
    font-size: 13px;
    color: var(--rv-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet .data-list {
    margin: 0 0 8px;
  }
  .sheet .data-item:first-child {
    border-top: 0;
  }

  /* ---------- computador (1000 px ou mais): barra lateral no lugar das abas, como no InventarIA ---------- */
  .side {
    display: none;
  }
  .side-brand {
    font-family: var(--rv-display);
    font-size: 25px;
    font-weight: 700;
    line-height: 1;
    padding: 4px 10px 18px;
    color: var(--rv-text);
  }
  .side-brand span {
    color: var(--rv-accent-ink);
  }
  /* 1.154.0: o ícone e o nome do app são um botão que leva ao Agora */
  button.marca {
    background: none;
    border: 0;
    cursor: pointer;
    text-align: left;
    -webkit-tap-highlight-color: transparent;
  }
  button.brand.marca {
    padding: 0;
  }
  button.side-brand.marca {
    display: block;
  }
  .side-add {
    flex: none;
    width: 100%;
    height: 46px;
    margin: 0 0 14px;
  }
  .side-nav {
    display: grid;
    gap: 2px;
  }
  .side-link {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 40px;
    padding: 8px 10px;
    border-radius: 10px;
    text-align: left;
    color: var(--rv-text);
    font-weight: 500;
  }
  .side-link .i {
    width: 20px;
    height: 20px;
    flex: none;
    color: var(--rv-muted);
  }
  .side-link:hover {
    background: var(--rv-surface-2);
  }
  .side-link[aria-current="page"] {
    background: var(--rv-surface);
    box-shadow: inset 3px 0 0 var(--rv-accent);
    font-weight: 600;
  }
  .side-link[aria-current="page"] .i {
    color: var(--rv-accent-ink);
  }
  .side-badge {
    margin-left: auto;
    min-width: 22px;
    height: 20px;
    padding: 0 6px;
    border-radius: 11px;
    background: var(--rv-late);
    color: #fff;
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 600;
    line-height: 20px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .side-foot {
    margin-top: auto;
    padding: 18px 10px 0;
    font-size: 13px;
    color: var(--rv-muted);
  }
  @media (min-width: 1000px) {
    .app {
      position: relative;
      padding-left: var(--rv-side-w);
    }
    .side {
      position: absolute;
      inset: 0 auto 0 0;
      width: var(--rv-side-w);
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 22px 14px 18px;
      overflow-y: auto;
      border-right: 1px solid var(--rv-line);
      background: var(--rv-bg);
    }
    nav {
      display: none;
    }
    .page {
      max-width: 880px;
      padding: 30px 40px 56px;
    }
    /* the app name is on the sidebar: the header keeps "Olá, Davi" */
    .eyebrow .brand,
    .eyebrow .sep {
      display: none;
    }
    /* outside Home Assistant: the name is already on the sidebar */
    .topbar {
      display: none;
    }
    /* the sheets become a window in the middle of the screen */
    .sheet {
      left: var(--rv-side-w);
      top: 0;
      bottom: 0;
      height: fit-content;
      max-height: 86%;
      margin: auto;
      border-radius: 24px;
      padding-bottom: 22px;
      animation-name: rv-pop;
    }
    .sheet .grab {
      display: none;
    }
    /* 1.180.0: as janelas de adicionar e de editar com o dobro da largura (até 1280 px), 24 px de folga de cada lado */
    .sheet.larga {
      max-width: min(1280px, calc(100vw - var(--rv-side-w) - 48px));
    }
    /* a wide sheet: the import tiles stop being squares */
    .imp-tile {
      aspect-ratio: auto;
      min-height: 96px;
    }
    .toast,
    .toast.has-sheet {
      left: calc(50% + var(--rv-side-w) / 2);
      bottom: 24px;
    }
  }
  @keyframes rv-pop {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.98);
    }
  }

  /* CronologIA on the computer: the small month and the calendars of the sidebar */
  .side-month {
    margin: 18px 0 0;
    padding: 0 4px;
  }
  .sm-head {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 0 4px 6px;
  }
  .sm-head b {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
  }
  /* 1.160.0: o Hoje do mês da barra (só longe de hoje), na cor do app, sem caixa */
  .sm-hoje {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 30px;
    padding: 0 6px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--rv-accent-ink);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .sm-hoje .i {
    width: 15px;
    height: 15px;
  }
  .sm-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1px;
    text-align: center;
  }
  .sm-wd {
    font-size: 11px;
    font-weight: 600;
    color: var(--rv-faint);
    padding: 4px 0;
  }
  .sm-day {
    height: 32px;
    border-radius: 50%;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--rv-text);
  }
  .sm-day.out {
    color: var(--rv-faint);
  }
  .sm-day.today {
    color: var(--rv-accent-ink);
    font-weight: 700;
  }
  .sm-day.sel {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    font-weight: 700;
  }
  /* 1.159.0 (o dono: "em telas grandes, deixa só o calendário do painel da direita, e nele coloca as cores e regras que
     temos no painel principal"): o número num círculo (verde com tudo feito, vermelho com algo para trás), as cores do
     dia embaixo e a faixa das férias; no computador, o mês grande do Calendário some */
  .sm-day {
    height: 38px;
    border-radius: 10px;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
  }
  .sm-day .num {
    width: 24px;
    height: 24px;
    line-height: 24px;
    border-radius: 50%;
  }
  .sm-day .dots {
    display: flex;
    gap: 2px;
    height: 4px;
  }
  .sm-day .dots i {
    width: 4px;
    height: 4px;
    border-radius: 50%;
  }
  .sm-day.out .dots {
    opacity: 0.45;
  }
  .sm-day.all-done:not(.sel) .num {
    color: var(--rv-ok);
    background: var(--rv-ok-soft);
  }
  .sm-day.left:not(.sel) .num {
    color: var(--rv-late);
    background: var(--rv-late-soft);
  }
  .sm-day.out.all-done:not(.sel) .num,
  .sm-day.out.left:not(.sel) .num {
    opacity: 0.6;
  }
  .sm-day.sel .dots i {
    box-shadow: 0 0 0 1px var(--rv-on-accent);
  }
  .sm-day.away::after {
    content: "";
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 0;
    height: 2px;
    border-radius: 2px;
    background: var(--rv-accent);
    opacity: 0.45;
  }
  @media (min-width: 1000px) {
    .cal-page .month {
      display: none;
    }
  }
  @media (min-width: 1000px) {
    .page.cal-page {
      max-width: none;
    }
  }
  /*
   * Computador, like the InventarIA: wider, the actions at the top right, sections on the page instead
   * of cards (a big title with its icon, lines between the rows) and Agora in two columns.
   * The calendar keeps its cards (the grid needs them).
   */
  @media (min-width: 1000px) {
    /* 1.159.0 (o dono: "quero que a tela inteira se adeque a tela do notebook, igual o correria faz"; "os outros ficam presos e sobram os lados"): a tela na largura toda, ao lado da barra lateral, como a Conversa do CorrerIA */
    .page {
      max-width: none;
      padding: 28px 40px 72px;
    }
    .head-row {
      min-height: 44px;
    }
    .page > .brand-head {
      margin-bottom: 18px;
    }
    /* 1.158.0 (o dono: "deixar o cabeçalho dos outros apps igual do correria, onde ele se adequa ao tamanho da tela, do
       zoom"): como o alto do CorrerIA, o Olá e o título numa coluna, do tamanho deles, e os botões no resto, à direita, da
       altura dos dois. Sem lugar para os nomes (a tela estreita, o zoom), os botões ficam só com o ícone; sem lugar nem
       assim, vão para a linha de baixo. Nunca por cima do título. No Calendário, o Olá e os botões na mesma linha. */
    .brand-head {
      display: grid;
      /* os botões ficam com o lugar deles só com o ícone (224 px): um título comprido quebra a linha */
      grid-template-columns: minmax(0, max-content) minmax(224px, 1fr);
      column-gap: 20px;
      align-items: start;
    }
    .brand-head > *,
    .brand-head > .head-row > * {
      grid-column: 1;
    }
    .brand-head > .head-row {
      display: contents;
    }
    .brand-head > .head-row > .top-acts {
      grid-column: 2;
      grid-row: 1 / span 4;
      justify-self: stretch;
      flex-wrap: wrap;
      justify-content: flex-end;
      align-content: flex-start;
      min-width: 0;
      container-type: inline-size;
    }
    .cal-page > .head-row > .eyebrow {
      flex: none;
    }
    .cal-page > .head-row > .top-acts {
      flex: 1 1 0;
      flex-wrap: wrap;
      justify-content: flex-end;
      min-width: 0;
      container-type: inline-size;
    }
    @container (max-width: 470px) {
      .head-row > .top-acts:has(.full-top) .mic-top .top-lbl {
        display: none;
      }
      .head-row > .top-acts:has(.full-top) .mic-top {
        width: 44px;
        padding: 0;
        justify-content: center;
        border-radius: 50%;
      }
    }
    @container (max-width: 360px) {
      .head-row > .top-acts .mic-top .top-lbl {
        display: none;
      }
      .head-row > .top-acts .mic-top {
        width: 44px;
        padding: 0;
        justify-content: center;
        border-radius: 50%;
      }
    }
    .top-acts {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }
    .top-acts .btn {
      min-height: 40px;
      border-radius: 10px;
      padding: 0 16px;
    }
    .mic-top {
      margin: 0;
      width: 40px;
      height: 40px;
    }
    /* 1.132.0 (o PADROES.md; o dono: "quando aberto em tela grande os botões lá de cima pode deixar com labels e não só o
       ícone"): o Conversar e o Falar com o nome */
    .top-acts .mic-top {
      display: inline-flex;
      align-items: center;
      width: auto;
      height: 44px;
      padding: 0 16px 0 12px;
      border-radius: 10px;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1;
    }
    .top-acts .mic-top .top-lbl {
      display: inline;
    }
    /* the microphone goes with the actions (the one by the title is for the phone) */
    .head-row > .mic-top {
      display: none;
    }
    /* 1.132.0 (o PADROES.md, «Tela grande»; o dono: "no resolvia está sem bordas nas configs, o correria está excelente"):
       no computador também, cada seção é um cartão (antes, as seções ficavam soltas na página) */
    /* Calendário: the top line goes across the page, so the actions sit at the top right, above the arrows */
    .cal-mes-box {
      flex: 1;
    }
    /* 1.155.0 (o dono: "rotinas deixa em duas colunas, faz os cards se organizarem, igual fizemos na parte das rondas, no
       correria"): os cartões do Agora numa grade de duas colunas, em mosaico (o _mosaico põe a .mosaico e o --mos de cada
       um: as linhas de 2 px que ele ocupa); a Rotina da casa na largura toda */
    .now-grade {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 18px;
      align-items: start;
    }
    .now-grade > * {
      min-width: 0;
    }
    /* 1.160.3 (o dono, com o vão ao lado dos Remédios de hoje, antes da Rotina da casa: "o card de tarefas caberia
       tranquilamente ali, pq não foi?"): o dense põe no vão antes de um cartão na largura toda o primeiro dos seguintes
       que cabe nele */
    .now-grade.mosaico {
      grid-auto-rows: 2px;
      grid-auto-flow: row dense;
      row-gap: 0;
      align-items: stretch;
    }
    .now-grade.mosaico > * {
      margin: 0 0 18px;
      grid-row-end: span var(--mos, 1);
    }
    .now-grade.mosaico.medindo > *,
    .now-grade.mosaico > .fechada {
      align-self: start;
    }
    /* 1.160.0 (o dono: "deixar do mesmo tamanho, veja que o card tem tamanhos diferentes"): os fechados com a altura do
       mais alto deles (o --fechada-h do _mosaico), com o título no meio */
    .now-grade.mosaico:not(.medindo) > .fechada {
      min-height: var(--fechada-h, 0);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    /* 1.179.0 (o dono, no Relatório: "em telas grandes poderia quebrar em 2 colunas, igual fizemos nos outros apps"): os
       cartões do Relatório no mesmo mosaico do Agora (o _mosaicoDe) */
    .rep-grade {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 18px;
      align-items: start;
    }
    .rep-grade > * {
      min-width: 0;
    }
    .rep-grade.mosaico {
      grid-auto-rows: 2px;
      grid-auto-flow: row dense;
      row-gap: 0;
      align-items: stretch;
    }
    .rep-grade.mosaico > * {
      margin: 0 0 18px;
      grid-row-end: span var(--mos, 1);
    }
    .rep-grade.mosaico.medindo > *,
    .rep-grade.mosaico > .fechada {
      align-self: start;
    }
    .rep-grade.mosaico:not(.medindo) > .fechada {
      min-height: var(--fechada-h, 0);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .now-grade > .panel.chores {
      grid-column: 1 / -1;
    }
    /* as rotinas e as manutenções em duas colunas, com a linha fina em pé entre elas; o título, a escolha de quem e o
       Concluídas na largura do cartão */
    .now-grade .panel.chores {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      align-content: start;
    }
    .now-grade .panel.chores > :not(.chore):not(.maint) {
      grid-column: 1 / -1;
    }
    .now-grade .panel.chores > .chore:nth-child(odd of .chore:not(.done)),
    .now-grade .panel.chores > .chore.done:nth-child(odd of .chore.done),
    .now-grade .panel.chores > .maint:nth-child(odd of .maint) {
      box-shadow: inset -1px 0 0 var(--rv-line);
      margin-right: 0;
    }
    /* 1.153.0: um cartão só, na largura toda; os Remédios de hoje com as doses em duas colunas; o nome de cada pessoa, o
       aviso dos atrasados e o resto na largura do cartão */
    .now-grade.solo {
      grid-template-columns: minmax(0, 1fr);
    }
    .now-grade.solo .panel.meds {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 12px;
      align-items: start;
    }
    .now-grade.solo .panel.meds > :not(.dose) {
      grid-column: 1 / -1;
    }
    /* 1.154.0 (o dono: "avisos do gerencia no agora do cronologia também em duas colunas"): os Avisos do GerencIA também,
       o título na largura do cartão; 1.181.0 (o dono, com os Avisos do GerencIA: "os avisos devem ficar em 2 colunas
       também"; com as Tarefas: "no cronologia as tarefas tbm"): sempre no computador, como a Rotina da casa, os Avisos e as
       Tarefas na largura toda, as linhas em duas colunas e a linha fina em pé entre elas (as sem prazo, .sem, depois do
       título delas, começam de novo na esquerda) */
    .now-grade > .panel.gavisos,
    .now-grade > .panel.todos {
      grid-column: 1 / -1;
    }
    .now-grade .panel.gavisos,
    .now-grade .panel.todos {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      align-content: start;
    }
    .now-grade .panel.gavisos > :not(.bill),
    .now-grade .panel.todos > :not(.chore) {
      grid-column: 1 / -1;
    }
    .now-grade .panel.gavisos > .bill:nth-child(odd of .bill) {
      box-shadow: inset -1px 0 0 var(--rv-line);
      margin-right: 0;
      padding-right: 20px;
    }
    .now-grade .panel.todos > .chore:not(.sem):nth-child(odd of .chore:not(.sem)),
    .now-grade .panel.todos > .chore.sem:nth-child(odd of .chore.sem) {
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
  }

  /* Falar: the microphone, with a ring that follows the voice */
  .voice {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 18px 8px 8px;
    text-align: center;
  }
  .voice-mic {
    position: relative;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: 0 6px 22px var(--rv-accent-soft);
  }
  .voice-mic .i {
    position: relative;
    width: 40px;
    height: 40px;
  }
  .voice-ring {
    position: absolute;
    inset: -10px;
    border-radius: 50%;
    background: var(--rv-accent-soft);
    transform: scale(calc(0.85 + var(--lvl, 0) * 0.45));
    transition: transform 0.12s ease-out;
  }
  .voice.on .voice-ring {
    animation: rv-breathe 1.6s ease-in-out infinite;
  }
  @keyframes rv-breathe {
    50% {
      opacity: 0.6;
    }
  }
  .voice-state {
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    margin-top: 6px;
  }
  .voice-time {
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
  }
  .voice-hint {
    margin: 0;
    max-width: 34ch;
    color: var(--rv-muted);
    font-size: 14px;
    line-height: 1.45;
  }
  /* the review after Falar: what was heard */
  .heard {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 4px 0 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--rv-surface-2);
    font-size: 14.5px;
    line-height: 1.4;
  }
  .heard .i {
    flex: none;
    width: 17px;
    height: 17px;
    margin-top: 2px;
    color: var(--rv-accent-ink);
  }

  /* Falar: the microphone at the top right of every screen */
  .head-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 26px;
  }
  .head-row .eyebrow {
    flex: 1;
    min-width: 0;
  }
  .mic-top {
    flex: none;
    width: 44px;
    height: 44px;
    margin: -6px -2px -6px 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .mic-top .i {
    width: 22px;
    height: 22px;
  }
  .top-lbl {
    display: none;
  }
  .mic-top:active {
    transform: scale(0.94);
  }
  /* ---------- Tela cheia (1.87.0): only the cards of Agora, for the tablet on the wall or the TV ---------- */
  :host([full]) .topbar,
  :host([full]) nav,
  :host([full]) .side,
  :host([full]) .brand-head .head-row,
  :host([full]) .home-search,
  :host([full]) .add-line {
    display: none !important;
  }
  .title-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .title-row > .page-title {
    flex: 1;
    min-width: 0;
  }
  .full-btn {
    flex: none;
    width: 44px;
    height: 44px;
    margin-top: 4px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .full-btn .i {
    width: 22px;
    height: 22px;
  }
  .full-clock {
    flex: none;
    font-family: var(--rv-display);
    font-size: 64px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    margin-top: 4px;
  }
  .full-btn:active {
    transform: scale(0.94);
  }
  @media (min-width: 1000px) {
    :host([full]) .app {
      padding-left: 0;
    }
    :host([full]) .page {
      max-width: none;
    }
  }
  /* 1.88.0: with a sheet of the MemorIA now, the sheet on one side (whole, big, like a page of the notebook) and the
     other cards on the other; on the phone and the tablet standing (1.90.0: under 1100 px the side of the cards would be
     too narrow), the sheet first, the whole width */
  .full-cols {
    display: grid;
    gap: 14px;
  }
  .full-rest {
    min-width: 0;
  }
  .full-memo .panel.memo {
    background: none;
    border: 0;
    box-shadow: none;
    overflow: visible;
  }
  .full-memo .memo-pad {
    margin: 6px 12px 10px 20px;
  }
  .full-memo .memo-leaf {
    padding-bottom: 22px;
  }
  .full-memo .memo-top {
    min-height: 52px;
    padding-top: 8px;
    font-size: 24px;
  }
  .full-memo .memo-ink {
    font-size: 28px;
    line-height: 36px;
  }
  .full-memo .memo-ink.normal {
    font-size: 19px;
  }
  .full-memo .pautado .memo-ink {
    background-image: repeating-linear-gradient(to bottom, transparent 0 35px, var(--rule) 35px 36px);
  }
  .full-memo .quadriculado .memo-ink,
  .full-memo .pontilhado .memo-ink {
    background-size: 36px 36px;
  }
  .full-memo .memo-ink .box {
    width: 23px;
    height: 23px;
    vertical-align: -3px;
  }
  @media (min-width: 1100px) {
    .full-cols {
      /* 1.90.0: the bigger part for the sheet */
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      gap: 32px;
      align-items: start;
    }
    /* 1.93.0: the page the height of the screen: the sheet always fits whole (no scrollbar beside it; what doesn't fit
       scrolls inside the sheet) and the side of the cards goes down on its own */
    :host([full]) main {
      display: flex;
      flex-direction: column;
    }
    :host([full]) main > .page {
      width: 100%;
      flex: none;
    }
    :host([full]) main > .full-page {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      padding-bottom: 14px;
    }
    .full-page > .brand-head {
      flex: none;
    }
    .full-page > .full-cols {
      flex: 1 1 0;
      min-height: 0;
      grid-template-rows: minmax(0, 1fr);
      align-items: stretch;
    }
    .full-memo {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .full-memo .panel.memo {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      margin: 0;
      padding: 0;
    }
    .full-memo .memo-pad {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .full-memo .memo-leaf {
      flex: 1 1 0;
      min-height: 0;
    }
    .full-memo .memo-top {
      flex: none;
    }
    .full-memo .memo-ink {
      flex: 1 1 0;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      /* the lines of the paper go with the text */
      background-attachment: local;
    }
    .full-memo .memo-ink::-webkit-scrollbar-thumb {
      background-color: color-mix(in srgb, var(--ink-soft) 55%, transparent);
    }
    .full-rest {
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 6px;
    }
  }

  /* the box of Agora: typing opens the search (Calendário › Lista) */
  .home-search {
    margin: 0 0 16px;
  }
  kbd {
    flex: none;
    font-size: 12px;
    font-weight: 500;
    line-height: 1;
    color: var(--rv-muted);
    border: 1px solid var(--rv-line-strong);
    border-bottom-width: 2px;
    border-radius: 5px;
    padding: 3px 6px;
    background: var(--rv-surface);
  }
  .home-search kbd {
    margin-right: 10px;
  }
  .side-link kbd {
    margin-left: auto;
  }
  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }

  /* 1.133.0: no computador, o foco do teclado aparece nas escolhas das janelas (as setas andam entre elas) */
  .sheet:focus {
    outline: none;
  }
  .sheet button:focus-visible,
  .sheet [role="radio"]:focus-visible {
    outline: 2px solid var(--rv-accent);
    outline-offset: 2px;
  }

  /* 1.147.0 (o PADROES.md, «O contorno do foco só com o teclado»; o dono: "percebi que o foco em vários campos fica muito
     estranho"): o contorno só com o teclado (o data-foco="teclado" que o teclas.js põe no host), na cor do app, 2 px, com os
     cantos do próprio elemento; nas linhas de lista, por dentro. Com o mouse e o dedo, e no foco que o app põe de volta
     depois de desenhar a tela, nada (o campo de texto fica com a borda dele). */
  .row:focus-visible,
  .menu-row:focus-visible,
  .more-row:focus-visible,
  .tk-row:focus-visible,
  .ev-row:focus-visible,
  .bring-row:focus-visible,
  .eq-row:focus-visible,
  .side-link:focus-visible,
  .grp-h:focus-visible {
    outline-offset: -2px;
  }
  :host(:not([data-foco="teclado"])) :focus-visible,
  :host(:not([data-foco="teclado"])) .switch input:focus-visible + .track {
    outline: none !important;
  }  /* 1.147.0: o Abrir tudo e o Fechar tudo dos cartões do Agora, à direita do Procurar (na Tela cheia, sem os dois) */
  .now-busca {
    margin: 0 0 16px;
  }
  .now-busca > .home-search {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  :host([full]) .now-busca {
    display: none;
  }
  /* 1.151.0 («Adicionar pelo CorrerIA», ?novo=<tipo>&janela=1): a página é a janela, e o CorrerIA põe a moldura: a janela
     ocupa a página toda, sem a sombra e os cantos (o fundo escuro e a alça nem são desenhados); o fundo é o do cartão */
  :host([janela]) .app {
    background: var(--rv-surface);
    padding-left: 0;
  }
  :host([janela]) .sheet {
    inset: 0;
    left: 0;
    max-width: none;
    max-height: none;
    height: auto;
    margin: 0;
    border-radius: 0;
    box-shadow: none;
    animation: none;
    padding-top: 16px;
  }
  :host([janela]) .toast,
  :host([janela]) .toast.has-sheet {
    left: 50%;
    bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  }

  /* 1.160.2 (o dono, com o print do alto: "os botoes tem tamanhos diferentes (altura diferente)"): no computador, o
     Conversar, o Falar e os outros botões redondos do alto com 50 px, a altura do Adicionar (o PADROES.md, «uma altura
     só»); sem o nome, o círculo também com 50. O nome de todos com a mesma letra (14 px, peso 600) e, no Adicionar, o texto
     branco no laranja (o .btn.sm, que vem depois do .btn.nova, deixava o texto escuro) */
  @media (min-width: 1000px) {
    .top-acts .mic-top {
      height: 50px;
      min-width: 50px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1;
    }
  }
  .btn.nova.sm {
    color: #fff;
  }

  /* 1.164.0 (o dono, com o print da tela de uma lista do ResolvIA: "Gostei dessa linha abaixo do título principal lá em
     cima… coloca esse divisor do título em todos os apps"; o PADROES.md, «O alto das telas»): embaixo do título, a linha de
     6 px, com os cantos redondos, no cinza dos campos, na largura toda. Na Tela cheia, não. */
  .page:not(.full-page) > .brand-head::after {
    content: "";
    display: block;
    grid-column: 1 / -1;
    height: 6px;
    margin-top: 14px;
    border-radius: 3px;
    background: var(--rv-surface-2);
  }
  :host {
    accent-color: var(--rv-accent, #62B5FF);
  }
  @media (prefers-reduced-motion: no-preference) {
    :host { interpolate-size: allow-keywords; }
    .toast { transition: opacity 0.16s ease-out, translate 0.16s ease-out; }
    @starting-style { .toast { opacity: 0; translate: 0 8px; } }
  }
  :is(input, select, textarea):focus-visible { scroll-margin-top: 20px; }
  h1, h2, h3 { text-wrap: balance; }
  p, .lead, .help, .hint, .g-empty { text-wrap: pretty; }
  :is(.badge, .g-n) { text-box: trim-both cap alphabetic; }
  @supports (container-type: scroll-state) {
    .tabs-wrap { container-type: scroll-state; container-name: sticky-bar; }
    @container sticky-bar scroll-state(stuck: top) {
      .more-tabs { box-shadow: 0 6px 18px color-mix(in srgb, #000 20%, transparent); }
    }
  }
  .sr-only { position: absolute !important; width: 1px !important; height: 1px !important; margin: -1px !important; overflow: hidden !important; clip-path: inset(50%) !important; white-space: nowrap !important; border: 0 !important; }
  .skeleton[aria-busy="true"] {
    --skeleton-tone: color-mix(in oklab, var(--rv-surface) 86%, var(--rv-text));
    --skeleton-highlight: color-mix(in oklab, var(--rv-surface) 74%, var(--rv-text));
  }
  .skeleton[aria-busy="true"] .skel-bar, .skeleton[aria-busy="true"] .skel-kpi {
    border-radius: 10px;
    background: linear-gradient(90deg, var(--skeleton-tone) 25%, var(--skeleton-highlight) 50%, var(--skeleton-tone) 75%);
    background-size: 200% 100%;
    animation: skel-shimmer 1.4s ease-in-out infinite;
  }
  .skeleton[aria-busy="true"] .skel-bar { height: 14px; margin: 10px 0; }
  .skeleton[aria-busy="true"] .skel-kpi { height: 74px; }
  @keyframes skel-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  /* 1.180.0 (o dono: "conforme eu vou mudando os filtros ele vai pipocando a tela"): ao filtrar, os Gráficos e o
     Relatório de antes ficam à vista, um pouco apagados, até os novos chegarem; a resposta rápida (menos de 150 ms)
     não apaga nada */
  .lendo { opacity: 0.55; transition: opacity 0.2s ease 0.15s; }
  @media (prefers-reduced-motion: reduce) {
    .skeleton[aria-busy="true"] .skel-bar, .skeleton[aria-busy="true"] .skel-kpi { animation: none; background: var(--skeleton-tone); }
    .lendo { transition: opacity 0s linear 0.15s; }
  }
  @media (forced-colors: active) {
    :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px; }
    .btn, .panel, .chip, .tab { border: 1px solid ButtonBorder; }
    .tab.on, .chip.on, .btn.pri { border: 2px solid Highlight; }
    .skeleton[aria-busy="true"] { --skeleton-tone: GrayText; --skeleton-highlight: GrayText; }
    .skeleton[aria-busy="true"] :is(.skel-bar, .skel-kpi) { forced-color-adjust: none; }
  }
  input[type="checkbox"][switch] { accent-color: var(--rv-accent); }
  input[type="checkbox"][switch]:focus-visible { outline: 3px solid var(--rv-accent); outline-offset: 3px; }
  .g-svg, .g-bars, .chart-svg { content-visibility: auto; contain-intrinsic-size: auto none auto 220px; }
  [data-offscreen="true"], [data-offscreen="true"] * { animation-play-state: paused !important; }
  /* A janela aberta não rola a tela de trás */
  dialog:modal { overscroll-behavior: contain; }
  dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }
  
`;var Ar=We`
  /* ---------- agenda rows ---------- */
  .panel.agenda {
    padding: 6px 14px 8px;
  }
  .panel.agenda > .overline {
    padding: 14px 4px 6px;
  }
  .ev-row {
    display: flex;
    align-items: stretch;
    gap: 10px;
    width: 100%;
    padding: 9px 4px;
    text-align: left;
    border-radius: 12px;
  }
  .ev-row:active {
    background: var(--rv-surface-2);
  }
  /* a line with the initials of each person on the right (Marcar por outras pessoas) */
  .ev-line {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ev-line > .ev-row {
    flex: 1;
    min-width: 0;
  }
  .ev-line > .qwho {
    flex: none;
    padding-right: 2px;
  }
  .ev-time {
    width: 46px;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding-top: 1px;
    font-family: var(--rv-display);
    font-variant-numeric: tabular-nums;
  }
  .ev-time b {
    font-size: 17px;
    font-weight: 600;
    line-height: 1.15;
  }
  /* a routine or task without a time: "Qualquer hora" */
  .ev-time b.any {
    font-size: 13.5px;
    letter-spacing: -0.01em;
    padding-top: 2px;
  }
  /* a routine for a part of the day: "Manhã" and its little sun */
  .ev-time small.per {
    display: flex;
    justify-content: flex-end;
  }
  .ev-time small.per .i {
    width: 15px;
    height: 15px;
  }
  .ev-time small {
    font-size: 13px;
    font-weight: 500;
    color: var(--rv-muted);
    line-height: 1.2;
  }
  .ev-bar {
    width: 4px;
    flex: none;
    border-radius: 4px;
    background: var(--c);
  }
  .ev-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .ev-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  /* the calendar's name in the row: smaller, in italics */
  .ev-sub .ev-cal {
    font-size: 0.86em;
    font-style: italic;
    opacity: 0.85;
  }
  .ev-sub {
    font-size: 14px;
    color: var(--rv-muted);
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ev-rep {
    align-self: center;
    color: var(--rv-faint);
  }
  .ev-rep .i {
    width: 16px;
    height: 16px;
  }
  .ev-row.live {
    background: var(--cs);
  }
  .now-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 2px 4px;
    color: var(--rv-late);
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .now-line::after {
    content: "";
    flex: 1;
    height: 2px;
    border-radius: 2px;
    background: var(--rv-late);
  }
  .now-line span {
    width: 46px;
    text-align: right;
  }
  .empty-line {
    margin: 6px 4px 10px;
    color: var(--rv-muted);
    font-size: 15px;
  }
  /* 1.129.0: agrupado por Quem faz, Cômodo ou Frequência, a Nova rotina no fim, na largura do cartão */
  .cat-nova {
    display: flex;
    margin: 4px 0 12px;
  }
  .cat-nova .btn {
    width: 100%;
    min-height: 50px;
  }
  @media (min-width: 1000px) {
    .cat-nova {
      justify-content: flex-end;
    }
    .cat-nova .btn {
      width: 280px;
    }
  }
  .add-line {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 4px 8px 60px;
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 14px;
  }
  .add-line .i {
    width: 18px;
    height: 18px;
  }
  /* Agora › Ordem dos cards: the button at the end of Agora and the list in the sheet */
  .add-line.now-order {
    justify-content: center;
    padding: 14px 4px 18px;
    color: var(--rv-muted);
  }
  .now-cards {
    list-style: none;
    margin: 0;
    padding: 0 4px;
  }
  .now-cards .row {
    gap: 10px;
    padding: 8px 0;
  }
  .now-cards .tile {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .now-cards .row.off .label {
    color: var(--rv-muted);
  }
  .now-cards .icon-btn:disabled {
    opacity: 0.3;
  }
  .add-line.now-reset {
    justify-content: center;
    padding: 14px 4px 6px;
  }
  /* Rotina da casa: the done ones folded */
  /* Pular: a routine skipped this time (not done): gray, the yellow skip mark in place of the check */
  .chore.done.skipped .chk.on {
    background: var(--rv-warn-soft);
    border-color: transparent;
    color: var(--rv-warn);
  }
  .chore.done.skipped .chore-tx b {
    color: var(--rv-muted);
    text-decoration: none;
  }
  .btn.kind-skip {
    width: 100%;
    margin-top: 8px;
  }
  /* 1.81.0: Pular e Amanhã lado a lado, do mesmo tamanho */
  .kind-later {
    display: grid;
    gap: 8px;
    margin-top: 8px;
  }
  .kind-later.two {
    grid-template-columns: 1fr 1fr;
  }
  /* 1.122.0: Pular, Hoje e Amanhã (num atrasado) */
  .kind-later.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .kind-later.three > .btn {
    padding-inline: 6px;
  }
  .kind-later > .btn {
    width: 100%;
    margin-top: 0;
    min-width: 0;
  }
  /* 1.180.0: o Pagar hoje e o Pagar amanhã da conta do GerencIA; o marcado cheio na cor do app (o mesmo toque tira) */
  .kind-later.pagar-em {
    margin: 0 0 14px;
  }
  .pagar-quando.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .kind-state.skipped .i {
    color: var(--rv-warn);
  }
  .add-line.done-fold {
    padding-left: 18px;
    color: var(--rv-muted);
  }
  .empty-line.all-done {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--rv-ok);
    font-weight: 600;
  }
  .empty-line.all-done .i {
    width: 18px;
    height: 18px;
  }
  /* Modo férias in Recompensas: what is paused, with the plane */
  .empty-line.away-line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .empty-line.away-line .i {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 2px;
    color: var(--rv-accent-ink);
  }
  /* a day in a list: a calendar leaf (weekday, day), the date, how many */
  .day-head {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    margin-top: 10px;
    padding: 16px 4px 6px;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    text-align: left;
    border-top: 2px solid var(--rv-line);
  }
  .panel.agenda > .overline + .day-head,
  .panel.agenda > .day-head:first-child,
  .panel.agenda.lista > .ag-dia:first-child > .day-head {
    margin-top: 0;
    border-top: 0;
    padding-top: 10px;
  }
  /* 1.159.0 (o dono: "no modo lista em tela grande, quebra em 2 colunas, igual nos outros apps"); 1.160.0 (o dono: "as
     colunas organizar, da esquerda para direita Hoje, amanhã, etc."; "hoje | amanha / depois de amanha | depois de depois
     de amanha"): os dias da Lista numa grade de duas colunas, linha por linha, com a linha fina em pé no meio (o ::before,
     no meio do cartão: os dois lados com o mesmo respiro); na primeira linha, o dia sem a linha de cima; um dia só, na
     largura toda */
  @media (min-width: 1000px) {
    .panel.agenda.lista {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 28px;
      align-items: start;
    }
    .panel.agenda.lista:has(> .ag-dia:only-child) {
      grid-template-columns: minmax(0, 1fr);
    }
    .panel.agenda.lista:has(> .ag-dia:nth-child(2))::before {
      content: "";
      position: absolute;
      top: 14px;
      bottom: 14px;
      left: 50%;
      width: 1px;
      background: var(--rv-line);
    }
    .panel.agenda.lista > .ag-dia {
      min-width: 0;
    }
    .panel.agenda.lista > .ag-dia:nth-child(-n + 2) > .day-head {
      margin-top: 0;
      border-top: 0;
      padding-top: 10px;
    }
    /* 1.160.0 (o dono, com a lista do dia no Mês: "pode colocar em 2 colunas no modo mês também, igual do modo lista"):
       os compromissos do dia e, depois do «Rotinas, tarefas e lembretes», o resto, cada parte (.dia-grupo) numa grade de
       duas colunas, linha por linha, com a linha fina em pé no meio */
    .mes-linhas > .dia-grupo {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 28px;
    }
    .mes-linhas > .dia-grupo:has(> :nth-child(2))::before {
      content: "";
      position: absolute;
      top: 4px;
      bottom: 4px;
      left: 50%;
      width: 1px;
      background: var(--rv-line);
    }
    .mes-linhas > .dia-grupo > * {
      min-width: 0;
    }
  }
  .dh-cal {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: 42px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid var(--rv-line-strong);
    background: var(--rv-surface-2);
    text-align: center;
  }
  .dh-cal small {
    font-family: var(--rv-body);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 2px 0 1px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .dh-cal b {
    font-size: 19px;
    line-height: 1;
    padding: 4px 0 5px;
  }
  .day-head.today .dh-cal,
  .day-title.today .dh-cal {
    border-color: var(--rv-accent);
  }
  .day-head.today .dh-cal small,
  .day-title.today .dh-cal small {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .dh-label {
    flex: 1;
    min-width: 0;
  }
  .dh-count {
    font-family: var(--rv-body);
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
    background: var(--rv-surface-2);
    border-radius: 8px;
    padding: 2px 8px;
  }
  .day-head.today {
    color: var(--rv-accent-ink);
  }

  /* ---------- Agora ---------- */
  .hero-ev {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    width: 100%;
    text-align: left;
    padding: 16px 18px 16px;
    margin-bottom: 14px;
    border-radius: 22px;
    background: linear-gradient(135deg, var(--cs), transparent 140%), var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-left: 6px solid var(--c);
  }
  .hero-ev .overline {
    color: var(--ci);
    font-weight: 700;
  }
  .hero-ev.empty {
    border-left-color: var(--rv-line-strong);
  }
  .hero-ev.empty .overline {
    color: var(--rv-muted);
  }
  .hero-title {
    font-family: var(--rv-display);
    font-size: 25px;
    font-weight: 600;
    line-height: 1.1;
    margin-top: 2px;
    overflow-wrap: anywhere;
  }
  .hero-meta {
    font-size: 15px;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .hero-bar {
    align-self: stretch;
    height: 6px;
    border-radius: 6px;
    background: var(--rv-surface-2);
    margin-top: 10px;
    overflow: hidden;
  }
  .hero-bar i {
    display: block;
    height: 100%;
    border-radius: 6px;
    background: var(--c);
  }
  .hero-next {
    margin-top: 10px;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .hero-next b {
    font-family: var(--rv-display);
    font-weight: 600;
    color: var(--rv-text-2);
  }
  /* appointment ticket ("Agora" / "A seguir") */
  .hero-ev.ticket {
    position: relative;
    padding: 0;
    gap: 0;
    border: 1px solid var(--rv-line);
    border-left: 1px solid var(--rv-line);
    background: radial-gradient(120% 140% at 0% 0%, var(--cs) 0%, transparent 55%), var(--rv-surface);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.07);
    overflow: visible;
  }
  :host([dark]) .hero-ev.ticket {
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  }
  .tk-main {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 16px 16px 14px 14px;
  }
  .tk-clock {
    flex: none;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: var(--cs);
    display: grid;
    place-items: center;
  }
  .tk-clock svg {
    width: 80px;
    height: 80px;
    overflow: visible;
  }
  .tk-clock .dial {
    fill: var(--rv-surface);
  }
  .tk-clock .tick {
    stroke: var(--rv-faint);
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .tk-clock .tick.major {
    stroke: var(--rv-muted);
    stroke-width: 2.2;
  }
  .tk-clock .span {
    fill: none;
    stroke: var(--c);
    stroke-width: 6;
    stroke-linecap: round;
  }
  .tk-clock .span.faint {
    stroke: var(--cs);
    stroke-width: 6;
  }
  .tk-clock .hand {
    stroke: var(--rv-text);
    stroke-linecap: round;
  }
  .tk-clock .hand.hour {
    stroke-width: 4;
  }
  .tk-clock .hand.min {
    stroke-width: 2.6;
  }
  .tk-clock .pin {
    fill: var(--ci);
  }
  .tk-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tk-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .tk-top .overline {
    color: var(--ci);
    font-weight: 700;
  }
  .tk-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: none;
    font-size: 12px;
    font-weight: 600;
    padding: 3px 9px 3px 7px;
    border-radius: 999px;
    background: var(--c);
    color: var(--rv-on-accent);
    white-space: nowrap;
  }
  .tk-pill .i.sm {
    width: 13px;
    height: 13px;
  }
  .ticket .hero-title {
    margin-top: 2px;
  }
  .tk-when {
    font-size: 15px;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .tk-when b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .tk-cut {
    position: relative;
    display: block;
    align-self: stretch;
    height: 0;
    margin: 0 14px;
    border-top: 2px dashed var(--rv-line-strong);
  }
  .tk-cut::before,
  .tk-cut::after {
    content: "";
    position: absolute;
    top: -11px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--rv-bg);
    border: 1px solid var(--rv-line);
  }
  .tk-cut::before {
    left: -26px;
    clip-path: inset(0 0 0 50%);
  }
  .tk-cut::after {
    right: -26px;
    clip-path: inset(0 50% 0 0);
  }
  .tk-stub {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 10px 18px 12px;
    font-size: 14px;
    color: var(--rv-muted);
    min-width: 0;
  }
  .tk-stub > span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-stub .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .tk-next b {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 16px;
    color: var(--rv-text-2);
    margin: 0 2px;
  }
  /* 1.93.0: A seguir with more than one appointment at the same time: one line each, with its color */
  .tk-list {
    display: flex;
    flex-direction: column;
    align-self: stretch;
    padding: 6px 8px 8px;
  }
  .tk-row {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    border-radius: 14px;
    text-align: left;
  }
  .tk-row:active {
    background: var(--cs);
  }
  .tk-row > .kind-ic .i {
    width: 18px;
    height: 18px;
  }
  .tk-row-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .tk-row-tx b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--rv-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-row-tx small {
    font-size: 14px;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tk-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }
  .hero-ev.ticket.empty .tk-main {
    padding-bottom: 16px;
  }
  .hero-ev.ticket.empty .tk-clock {
    background: var(--rv-surface-2);
  }

  /* the all-day ones, in the Hoje card under its title */
  .allday {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 2px 0 12px;
  }
  .ad-chip small {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--rv-muted);
  }
  .ad-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    max-width: 100%;
    padding: 6px 12px 6px 10px;
    border-radius: 10px;
    background: var(--cs);
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text);
  }
  .ad-chip span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ad-chip .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--c);
    flex: none;
  }
  .ad-chip.more {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
    font-weight: 600;
  }

  /* ---------- Calendário ---------- */
  /* the top line (app name, Conversar, microphone) spans the whole width, like on the other screens */
  .cal-page > .head-row {
    margin-left: 2px;
  }
  .cal-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 2px 0 12px 2px;
  }
  .cal-mes-box {
    min-width: 0;
  }
  /* 1.161.0: o mês embaixo do título Calendário, menor */
  .cal-mes {
    font-family: var(--rv-display);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    margin: 0;
  }
  .cal-mes-box .cal-mes {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cal-nav {
    display: flex;
    margin-right: -8px;
  }
  .cal-tools {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }
  .seg.compact {
    flex: 1;
  }
  .seg.compact button {
    font-size: 14px;
    gap: 5px;
    padding-left: 4px;
    padding-right: 4px;
  }
  .seg.compact .i {
    width: 16px;
    height: 16px;
  }
  /* phones: the five views fit in one line as words (Mês · Semana · 3 dias · Dia · Lista) */
  @media (max-width: 480px) {
    .seg.compact .i {
      display: none;
    }
    .cal-tools .seg.compact {
      gap: 4px;
    }
    .cal-tools .seg.compact button {
      font-size: 13.5px;
      padding-left: 2px;
      padding-right: 2px;
      white-space: nowrap;
    }
    .cal-tools > .pick {
      padding-left: 12px;
      padding-right: 12px;
    }
  }
  .cal-tools > .pick {
    flex: none;
  }
  .month {
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-radius: 22px;
    padding: 10px 8px 8px;
    margin-bottom: 14px;
    touch-action: pan-y;
  }
  .wd {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: var(--rv-muted);
    padding-bottom: 6px;
  }
  .cells {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }
  .cell {
    position: relative;
    height: 50px;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 3px;
    padding-top: 6px;
  }
  .cell .num {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .cell.out .num {
    color: var(--rv-faint);
    font-weight: 500;
  }
  .cell.today .num {
    color: var(--rv-accent-ink);
    box-shadow: inset 0 0 0 2px var(--rv-accent);
  }
  .cell.sel .num {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* Mês: everything done that day (green), something left behind (red) */
  .cell.all-done:not(.sel) .num {
    color: var(--rv-ok);
    background: var(--rv-ok-soft);
  }
  .cell.left:not(.sel) .num {
    color: var(--rv-late);
    background: var(--rv-late-soft);
  }
  .cell.out.all-done:not(.sel) .num,
  .cell.out.left:not(.sel) .num {
    opacity: 0.6;
  }
  .cell .dots {
    display: flex;
    gap: 3px;
    align-items: center;
    height: 6px;
  }
  .cell .dots i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .cell .dots b {
    font-size: 10px;
    line-height: 6px;
    color: var(--rv-muted);
  }
  .cell.out .dots {
    opacity: 0.5;
  }
  .cell:active {
    background: var(--rv-surface-2);
  }
  .day-title {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 4px 6px;
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
  }
  /* the day of Mês: the same calendar leaf as the days of Lista */
  .day-title .dt-label {
    flex: 1;
    min-width: 0;
  }
  .day-title .text-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: var(--rv-body);
  }
  .day-title .text-btn .i {
    width: 17px;
    height: 17px;
  }

  /* week strip and hour grid */
  .week-strip {
    display: grid;
    grid-template-columns: 34px repeat(var(--n, 7), 1fr);
    gap: 2px;
    margin-bottom: 6px;
  }
  .week-strip::before {
    content: "";
  }
  .week-strip.day-strip {
    grid-template-columns: repeat(7, 1fr);
  }
  .week-strip.day-strip::before {
    display: none;
  }
  .ws-day {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 4px 0 6px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--rv-muted);
    text-transform: lowercase;
  }
  .ws-day b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    color: var(--rv-text);
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-variant-numeric: tabular-nums;
  }
  .ws-day.today b {
    color: var(--rv-accent-ink);
    box-shadow: inset 0 0 0 2px var(--rv-accent);
  }
  .ws-day.sel b {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* everything done that day (green), something left behind (red), as in the Mês */
  .ws-day.all-done:not(.sel) b {
    color: var(--rv-ok);
    background: var(--rv-ok-soft);
  }
  .ws-day.left:not(.sel) b {
    color: var(--rv-late);
    background: var(--rv-late-soft);
  }
  /* Semana / Dia › Qualquer hora: a counter per day (done/total), the list opens from it */
  .tgrid-any {
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    align-items: center;
    padding: 2px 0 6px;
  }
  .tg-label.any-ic {
    display: grid;
    place-items: center;
    padding-top: 0;
  }
  .tg-label.any-ic .i {
    width: 17px;
    height: 17px;
  }
  .tg-any {
    justify-self: center;
    min-width: 0;
    max-width: 100%;
    padding: 3px 6px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
    white-space: nowrap;
  }
  /* all done that day: green */
  .tg-any.all {
    color: var(--rv-ok);
    background: var(--rv-ok-soft);
  }
  .any-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin: 0 0 8px;
    padding: 11px 14px;
    border-radius: 14px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 15px;
    text-align: left;
  }
  .any-bar span {
    flex: 1;
  }
  .any-bar b {
    font-variant-numeric: tabular-nums;
  }
  .any-bar .i {
    width: 18px;
    height: 18px;
  }
  .any-bar.all {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .any-list .chore .chk.ro {
    display: grid;
    place-items: center;
    border: 0;
    background: var(--cs);
    color: var(--ci);
  }
  .any-list .chore .chk.ro .i {
    width: 15px;
    height: 15px;
  }
  .tgrid-allday {
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    align-items: start;
    padding: 4px 0 6px;
    border-bottom: 1px solid var(--rv-line);
  }
  .tg-label {
    font-size: 11px;
    line-height: 1.1;
    color: var(--rv-muted);
    padding-top: 3px;
  }
  .tg-adcol {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .tg-ad {
    font-size: 12px;
    font-weight: 600;
    line-height: 1.25;
    padding: 2px 5px;
    border-radius: 6px;
    background: var(--cs);
    color: var(--rv-text);
    border-left: 3px solid var(--c);
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tg-admore {
    font-size: 12px;
    color: var(--rv-muted);
    padding-left: 4px;
  }
  .tgrid-scroll {
    max-height: calc(100vh - 330px);
    min-height: 360px;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 0 0 16px 16px;
  }
  .tgrid {
    position: relative;
    display: grid;
    grid-template-columns: 34px repeat(var(--n), 1fr);
    gap: 2px;
    height: calc(24 * var(--hh));
    background-image: repeating-linear-gradient(to bottom, var(--rv-line) 0 1px, transparent 1px var(--hh));
    background-position: 34px 0;
    background-size: calc(100% - 34px) 100%;
    background-repeat: no-repeat;
  }
  .tg-hours {
    position: relative;
  }
  .tg-hours span {
    position: absolute;
    right: 4px;
    transform: translateY(-50%);
    font-size: 11px;
    font-weight: 600;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
  }
  .tg-col {
    position: relative;
    min-width: 0;
  }
  .tg-col.today {
    background: var(--rv-accent-faint);
    border-radius: 6px;
  }
  .tg-ev {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    overflow: hidden;
    padding: 3px 5px;
    border-radius: 7px;
    background: var(--cs);
    border-left: 3px solid var(--c);
    color: var(--rv-text);
    text-align: left;
    box-shadow: 0 0 0 1px var(--rv-bg);
    background-color: var(--rv-surface);
    background-image: linear-gradient(var(--cs), var(--cs));
  }
  .tg-ev b {
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow-wrap: anywhere;
  }
  /* 3 dias: up to two lines, whole words (a narrow side-by-side block cuts the word instead of breaking it) */
  .tgrid.three .tg-ev b {
    -webkit-line-clamp: 2;
    overflow-wrap: normal;
    word-break: normal;
  }
  .tgrid.week .tg-ev b {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  .tg-ev.short b {
    -webkit-line-clamp: 1;
    white-space: nowrap;
    text-overflow: ellipsis;
    display: block;
    max-width: 100%;
  }
  /* a medicine dose: pill icon, dashed border all around and stripes, so it doesn't look like an event */
  .tg-ev.med {
    border: 1.5px dashed var(--c);
    border-radius: 10px;
    background-image: repeating-linear-gradient(135deg, var(--cs) 0 6px, transparent 6px 11px), linear-gradient(var(--cs), var(--cs));
  }
  .tg-ev.med b .i {
    display: inline-block;
    width: 12px;
    height: 12px;
    margin-right: 3px;
    vertical-align: -2px;
    color: var(--ci);
  }
  /* taken: solid green (the color comes from the element), no stripes */
  .tg-ev.med.done {
    border-style: solid;
    background-image: linear-gradient(var(--cs), var(--cs));
  }
  .tg-ev small {
    font-size: 12px;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .tg-now {
    position: absolute;
    left: -2px;
    right: 0;
    height: 2px;
    background: var(--rv-late);
    border-radius: 2px;
    z-index: 2;
    pointer-events: none;
  }
  .tg-now::before {
    content: "";
    position: absolute;
    left: -4px;
    top: -4px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--rv-late);
  }

  /* ---------- Agendas ---------- */
  .cal-row.off .tile,
  .cal-row.off .label {
    opacity: 0.5;
  }

  /* ---------- event sheet ---------- */
  .ev-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 14px;
  }
  .ev-swatch {
    width: 14px;
    height: 14px;
    border-radius: 5px;
    background: var(--c);
    margin-top: 10px;
    flex: none;
  }
  .ev-head-text {
    flex: 1;
    min-width: 0;
  }
  .ev-head-text h3 {
    font-size: 22px;
    font-weight: 600;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .ev-cal {
    margin: 4px 0 0;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .ev-cal b {
    color: var(--ci);
    font-weight: 600;
  }
  .ev-facts {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }
  .fact {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 16px;
    line-height: 1.4;
    color: var(--rv-text);
    text-decoration: none;
  }
  .fact > .i {
    color: var(--rv-muted);
    margin-top: 0;
  }
  .fact.link span {
    color: var(--rv-accent-ink);
    font-weight: 500;
  }
  .fact .i.sm {
    width: 16px;
    height: 16px;
    margin-top: 3px;
    color: var(--rv-accent-ink);
  }
  .fact.notes span {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--rv-text-2);
    font-size: 15px;
  }
  .fact.notes a {
    color: var(--rv-accent-ink);
  }
  .sheet-note .i {
    display: inline-block;
    width: 15px;
    height: 15px;
    vertical-align: -2px;
  }

  /* ---------- event form ---------- */
  .flabel-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .flabel-row .flabel {
    font-size: 14px;
    font-weight: 500;
  }
  .mini-switch {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 500;
    color: var(--rv-text-2);
  }
  /* 1.77.0: a text of one line that can be long (a title, a demérito, a prize, a place) shows all of it, growing with
     the text (and the corner makes it bigger, textareas.js) */
  .field textarea.grow,
  textarea.rv-title {
    field-sizing: content;
    min-height: 50px;
    max-height: 40vh;
  }
  textarea.rv-title {
    min-height: 0;
    resize: none;
    line-height: 1.35;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .ev-title-input {
    font-size: 18px !important;
    font-weight: 600;
    resize: none;
  }
  .field .time-row {
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .chip-row.dur {
    margin-top: 10px;
  }
  .chip-row.dur .pick {
    padding-left: 12px;
    padding-right: 12px;
  }

  /* ---------- import review ---------- */
  .rv-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .rv-card {
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 16px;
    padding: 10px 10px 8px 12px;
  }
  .rv-card.off {
    opacity: 0.5;
  }
  .rv-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rv-title {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    font-size: 16px;
    font-weight: 600;
    padding: 6px 0;
  }
  .rv-when {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin: 6px 0 2px 44px;
  }
  .rv-times {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .rv-when .pick {
    padding: 4px 10px;
  }
  .rv-meta {
    margin: 4px 0 0 44px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .help-card {
    border: 1px solid var(--rv-line);
    background: var(--rv-surface-2);
    border-radius: 16px;
    padding: 12px 14px;
    margin-bottom: 10px;
  }
  .help-card > b {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }
  .help-card > b .i {
    width: 19px;
    height: 19px;
    color: var(--rv-accent-ink);
  }
  .help-card p {
    margin: 6px 0 4px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--rv-text-2);
  }
  .help-card .text-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    text-decoration: none;
  }
  .help-card .text-btn .i {
    width: 15px;
    height: 15px;
  }
  .imp-opt.danger .imp-ic {
    color: var(--rv-late);
  }
  .imp-opt.danger b {
    color: var(--rv-late);
  }

  /* ---------- modelos: remédios, contas, rotina, manutenção ---------- */
  :host {
    --rv-ok: #1f9d63;
    --rv-ok-soft: rgba(31, 157, 99, 0.13);
    --rv-warn: #9a5d00;
    --rv-warn-soft: rgba(232, 163, 23, 0.16);
  }
  :host([dark]) {
    --rv-ok: #4fd18f;
    --rv-ok-soft: rgba(79, 209, 143, 0.15);
    --rv-warn: #ffbe4d;
    --rv-warn-soft: rgba(255, 190, 77, 0.15);
  }
  .model-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    margin: 0 0 16px;
  }
  .model-field > .model-strip {
    margin: 0;
  }
  .model {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    min-height: 42px;
    padding: 6px 6px;
    border-radius: 13px;
    border: 1.5px solid var(--rv-line-strong);
    font-size: 13.5px;
    font-weight: 600;
    color: var(--rv-text-2);
  }
  .model > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .model .i {
    width: 18px;
    height: 18px;
    flex: none;
  }
  .model.on {
    background: var(--rv-accent-soft);
    border-color: var(--rv-accent);
    color: var(--rv-accent-ink);
  }

  .ring2 {
    position: relative;
    width: 44px;
    height: 44px;
    flex: none;
    display: inline-grid;
    place-items: center;
    color: var(--rv-accent-ink);
  }
  .ring2 svg.rg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }
  .ring2 circle {
    fill: none;
    stroke-width: 3.6;
  }
  .ring2 .r-bg {
    stroke: var(--rv-line);
  }
  .ring2 .r-fg {
    stroke: var(--rv-accent);
    stroke-linecap: round;
  }
  .ring2 b {
    font-family: var(--rv-display);
    font-size: 13px;
    font-weight: 700;
    color: var(--rv-text);
    font-variant-numeric: tabular-nums;
  }
  .ring2 b.longo {
    font-size: 10px;
    letter-spacing: -0.2px;
  }
  .ring2 .i {
    width: 18px;
    height: 18px;
  }
  .ring2.ok .r-fg {
    stroke: var(--rv-ok);
  }
  .ring2.ok {
    color: var(--rv-ok);
  }
  .ring2.warn .r-fg {
    stroke: var(--rv-warn);
  }
  .ring2.warn {
    color: var(--rv-warn);
  }
  .ring2.bad .r-fg {
    stroke: var(--rv-late);
  }
  .ring2.bad {
    color: var(--rv-late);
  }

  /* a pet: the paw in place of the initial */
  .avatar .i {
    width: 58%;
    height: 58%;
  }
  .pet-btn {
    color: var(--rv-faint, var(--rv-muted));
  }
  .pet-btn.on {
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
  }
  /* 1.178.0: a janela Nova pessoa ou pet (era o .person-add, direto na tela) */
  .seg.pessoa-tipo button {
    gap: 6px;
  }
  .seg.pessoa-tipo .i {
    width: 16px;
    height: 16px;
  }
  .avatar {
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    display: inline-grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 14px;
  }
  .avatar.sm {
    width: 22px;
    height: 22px;
    font-size: 12px;
    margin-left: -4px;
  }
  .pick.on .avatar.sm {
    background: rgba(255, 255, 255, 0.4);
    color: inherit;
  }

  /* Remédios de hoje: the critical card */
  .panel.meds {
    padding: 0 0 4px;
    overflow: hidden;
    border-width: 1.5px;
  }
  .panel.meds.alert {
    border-color: var(--rv-late);
    box-shadow: 0 0 0 4px var(--rv-late-soft);
  }
  .meds-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 12px;
  }
  .meds-ic {
    width: 42px;
    height: 42px;
    flex: none;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .panel.meds.alert .meds-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .panel.meds.all .meds-ic {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .meds-tt {
    flex: 1;
    min-width: 0;
  }
  .meds-tt b {
    display: block;
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    line-height: 1.15;
  }
  .meds-alert {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin: 0 12px 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--rv-late);
    color: #fff;
    font-size: 15px;
    line-height: 1.35;
  }
  :host([dark]) .meds-alert {
    color: #1a0806;
  }
  .meds-alert .i {
    flex: none;
    width: 20px;
    height: 20px;
    margin-top: 1px;
  }
  .meds-who {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px 2px;
    font-size: 15px;
  }
  .meds-who small {
    color: var(--rv-muted);
    font-size: 13px;
  }
  /* 1.159.0: o que foi tomado, embaixo do Tomados (n) (até a 1.158.0, «Ana tomou todos» em cima dele) */
  .meds-tomados {
    padding: 0 0 4px;
  }
  .who-bell {
    margin-left: auto;
    color: var(--rv-muted);
  }
  .who-bell .i {
    width: 16px;
    height: 16px;
  }
  .dose {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px 4px 8px;
    margin: 2px 8px;
    border-radius: 14px;
  }
  .dose.agora {
    background: var(--rv-accent-faint);
  }
  .dose.atrasado {
    background: var(--rv-late-soft);
  }
  .dose-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    text-align: left;
  }
  .dose-time {
    width: 48px;
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .dose.atrasado .dose-time,
  .dose.atrasado .dose-tx small {
    color: var(--rv-late-ink, var(--rv-late));
  }
  .dose-tx {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .dose-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .dose-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
    line-height: 1.3;
  }
  .dose.tomado .dose-tx b {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: var(--rv-faint);
  }
  .dose.tomado .dose-time,
  .dose.pulado .dose-time {
    color: var(--rv-faint);
  }
  /* Pular: a dose skipped on purpose: gray, the yellow skip mark in place of the check */
  .dose.pulado .dose-tx b {
    color: var(--rv-muted);
  }
  .dose-done.skipped,
  :host([dark]) .dose-done.skipped {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .dose-btn {
    flex: none;
    min-width: 84px;
    min-height: 40px;
    padding: 0 14px;
    border-radius: 13px;
    font-weight: 700;
    font-size: 15px;
    border: 1.5px solid var(--rv-line-strong);
    color: var(--rv-text-2);
    transition: transform 0.12s;
  }
  .dose-btn:active {
    transform: scale(0.95);
  }
  /* a auditoria UX de 9/12 (o PADROES.md, «A cor só no que importa»): num cartão, um botão só cheio, o verde da ação
     principal, no primeiro de agora ou atrasado; os seguintes ficam com o contorno. O vermelho é só do Apagar (o atraso
     já aparece na hora e no texto da linha). */
  .dose-btn.agora,
  .dose-btn.atrasado {
    background: var(--acao, #1a7f37);
    border-color: var(--acao, #1a7f37);
    color: #fff;
  }
  :is(.dose, .bill, .maint, .pn-line):has(.dose-btn:is(.agora, .atrasado))
    ~ :is(.dose, .bill, .maint, .pn-line)
    .dose-btn:is(.agora, .atrasado) {
    background: transparent;
    border-color: var(--rv-line-strong);
    color: var(--rv-text-2);
  }
  .dose-btn.later {
    min-width: 0;
  }
  .dose-done {
    flex: none;
    width: 40px;
    height: 40px;
    margin: 0 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-ok);
    color: #fff;
  }
  :host([dark]) .dose-done {
    color: #06210f;
  }
  .dose-done .i {
    width: 20px;
    height: 20px;
    stroke-width: 3;
  }
  .panel-foot {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin-top: 6px;
    padding: 11px 16px 10px;
    border-top: 1px solid var(--rv-line);
    color: var(--rv-muted);
    font-size: 13.5px;
    text-align: left;
    line-height: 1.35;
  }
  .panel-foot > span {
    flex: 1;
  }
  .panel-foot .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .panel-foot.warn {
    color: var(--rv-warn);
  }

  /* Contas a pagar */
  .panel.bills {
    padding: 0 0 4px;
    overflow: hidden;
  }
  .panel.bills.alert {
    border-color: var(--rv-late);
  }
  .bills-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    padding: 14px 16px 6px;
  }
  .bills-sum {
    text-align: right;
    line-height: 1.1;
  }
  .bills-sum b {
    display: block;
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .bills-sum small {
    font-size: 12.5px;
    color: var(--rv-muted);
  }
  .panel.bills.alert .bills-sum small {
    color: var(--rv-late);
    font-weight: 600;
  }
  .bill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 12px 2px 8px;
    margin: 2px 8px;
    border-radius: 14px;
  }
  .bill.late {
    background: var(--rv-late-soft);
  }
  .bill.today {
    background: var(--rv-warn-soft);
  }
  .bill-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 0;
    text-align: left;
  }
  .bill-due {
    width: 42px;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 3px 0;
    border-radius: 10px;
    background: var(--rv-surface-2);
    line-height: 1.05;
  }
  .bill-due b {
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 700;
  }
  .bill-due small {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--rv-muted);
  }
  .bill.late .bill-due {
    background: var(--rv-late);
    color: #fff;
  }
  /* no escuro, o vermelho é claro (#ff6b5e): o dia e o mês em escuro, como no aviso dos remédios */
  :host([dark]) .bill.late .bill-due {
    color: #1a0806;
  }
  .bill.late .bill-due small {
    color: inherit;
    opacity: 0.85;
  }
  .bill-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .bill-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .bill-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
    line-height: 1.35;
  }
  .bill.late .bill-tx small {
    color: var(--rv-late);
  }
  .bill-val {
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 15px;
    color: var(--rv-text);
    font-variant-numeric: tabular-nums;
  }
  .bill.paid .bill-tx b,
  .bill.paid .bill-val {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-color: var(--rv-faint);
  }
  .bill .dose-btn {
    min-width: 76px;
  }
  .bill .dose-done {
    margin: 0 18px;
  }
  .panel-foot.plain {
    margin-top: 4px;
  }
  /* Avisos do GerencIA (1.79.0): as linhas das contas, com o ícone no lugar do dia (um card à parte: .panel.bills é só o
     das contas) */
  .panel.gavisos {
    padding: 0 0 4px;
    overflow: hidden;
  }
  a.bill.gav {
    color: inherit;
    text-decoration: none;
  }
  .bill.gav {
    gap: 10px;
    padding-top: 7px;
    padding-bottom: 7px;
  }
  .gav-ic {
    height: 42px;
    justify-content: center;
    color: #b58200;
    background: rgba(242, 193, 78, 0.22);
  }
  :host([dark]) .gav-ic {
    color: #f2c14e;
  }
  .gav-ic .i {
    width: 20px;
    height: 20px;
  }
  .bill.gav.alerta .gav-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .gav-n {
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-weight: 600;
    font-size: 17px;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .gav-n.late {
    color: var(--rv-late);
  }
  .gav-n small {
    display: block;
    font-family: var(--rv-font, inherit);
    font-size: 12px;
    font-weight: 400;
    color: var(--rv-muted);
  }
  .gav-chev {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }

  /* Rotina e manutenção */
  .panel.chores {
    padding: 0 0 4px;
  }
  .chores-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 14px 16px 4px;
  }
  .chores-head.sub {
    border-top: 1px solid var(--rv-line);
    margin-top: 6px;
  }
  .chores-head small {
    color: var(--rv-muted);
    font-size: 13px;
  }
  .chore {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 16px;
  }
  .chk {
    width: 30px;
    height: 30px;
    flex: none;
    border-radius: 50%;
    border: 2px solid var(--rv-line-strong);
    display: grid;
    place-items: center;
  }
  .chk.on {
    background: var(--rv-ok);
    border-color: var(--rv-ok);
    color: #fff;
  }
  .chk .i {
    width: 17px;
    height: 17px;
    stroke-width: 3;
  }
  /* Feito em parte (1.91.0): the circle filled as much as was done */
  .chk.part {
    border-color: var(--rv-ok);
    background: conic-gradient(var(--rv-ok) var(--f), transparent 0);
  }
  .part-pick {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 2px 16px 8px;
  }
  /* a auditoria UX de 9/12 (o PADROES.md, «Escolhas em botões» e «Uma altura só»): 50 px, com a borda e os cantos dos
     botões, e a marcada cheia na cor do app (era a pílula de 36 px) */
  .part-opt {
    min-height: 50px;
    border-radius: 12px;
    border: 1px solid var(--rv-line-strong);
    background: transparent;
    color: var(--rv-text);
    font: 600 13px/1 var(--rv-body, inherit);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 0 6px;
    white-space: nowrap;
  }
  .part-opt.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .part-opt .pie {
    width: 14px;
    height: 14px;
    flex: none;
    border-radius: 50%;
    background: conic-gradient(currentColor var(--f), transparent 0);
    box-shadow: inset 0 0 0 1.5px currentColor;
  }
  .chore-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 7px 0;
    text-align: left;
  }
  .chore-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .chore-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  /* 1.99.2: late or due today, in a tag as in the ResolvIA */
  .due-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 1px 7px;
    border-radius: 7px;
    font-size: 12.5px;
    font-weight: 700;
    white-space: nowrap;
    vertical-align: 1px;
  }
  .due-tag .i {
    width: 13px;
    height: 13px;
  }
  .due-tag.today {
    background: var(--rv-today-soft);
    color: var(--rv-today);
  }
  .due-tag.late {
    background: color-mix(in srgb, var(--rv-late) 16%, transparent);
    color: var(--rv-late);
  }
  .chore.done .chore-tx b {
    color: var(--rv-muted);
    text-decoration: line-through;
    text-decoration-color: var(--rv-faint);
  }
  .maint {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 12px 2px 10px;
    margin: 2px 6px;
    border-radius: 14px;
  }
  .maint.vencida {
    background: var(--rv-late-soft);
  }
  .maint-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 0;
    text-align: left;
  }
  .maint-tx {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .maint-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .maint-tx small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .maint.vencida .maint-tx small {
    color: var(--rv-late);
  }
  .maint .dose-btn {
    min-width: 72px;
  }
  .maint-list {
    margin: 0 -8px 8px;
  }
  .panel.bills .add-line,
  .panel.chores .add-line {
    padding-left: 16px;
  }

  /* model events in the calendar screens */
  .kind-ic {
    display: inline-flex;
    vertical-align: -2px;
    margin-right: 5px;
    color: var(--ci);
  }
  .kind-ic .i {
    width: 15px;
    height: 15px;
  }
  /* 1.92.0: the same circle as Agora's (.chk.on), a bit smaller: green with the ✓; a task of the ResolvIA, the square.
     1.92.1: under the time (Manhã, Qualquer hora, 18:00), not after the title */
  .ev-done {
    display: grid;
    place-items: center;
    flex: none;
    width: 20px;
    height: 20px;
    margin-top: 5px;
    border-radius: 50%;
    background: var(--rv-ok);
    color: #fff;
  }
  .ev-done.sq {
    border-radius: 6px;
  }
  .ev-done .i {
    width: 12px;
    height: 12px;
    stroke-width: 3.5;
  }
  /* Feito em parte (1.91.1): the circle filled as much as was done (done in part, or the rest still to do), as .chk.part */
  .ev-done.part {
    background: conic-gradient(var(--rv-ok) var(--f), transparent 0);
    box-shadow: inset 0 0 0 2px var(--rv-ok);
  }
  /* in the Calendário, under Rotinas, tarefas e lembretes: the width of the list */
  .day-sep + .part-pick {
    margin: 10px 0 6px;
  }
  /* Modo férias: the banner of Agora, the mark of the days away */
  /* sky to sand, the same every day (not the color of the day): it has to stand out */
  .away-card {
    --aw-ink: #0c4a6e;
    --aw-sky: #0284c7;
    position: relative;
    overflow: hidden;
    margin: -2px 0 16px;
    padding: 16px 16px 14px;
    border-radius: 22px;
    border: 1px solid #bae6fd;
    background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 52%, #fef3c7 100%);
    color: var(--aw-ink);
  }
  :host([dark]) .away-card {
    --aw-ink: #e0f2fe;
    --aw-sky: #38bdf8;
    border-color: rgba(56, 189, 248, 0.32);
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.26) 0%, rgba(14, 165, 233, 0.1) 55%, rgba(245, 158, 11, 0.16) 100%);
  }
  /* a big faint plane in the corner */
  .away-card::after {
    content: "";
    position: absolute;
    right: -26px;
    bottom: -34px;
    width: 130px;
    height: 130px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.55), transparent 70%);
    pointer-events: none;
  }
  :host([dark]) .away-card::after {
    background: radial-gradient(circle, rgba(56, 189, 248, 0.16), transparent 70%);
  }
  .aw-top {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .aw-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: var(--aw-sky);
    color: #fff;
    box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
  }
  :host([dark]) .aw-ic {
    color: #082f49;
  }
  .aw-ic .i {
    width: 28px;
    height: 28px;
  }
  .aw-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .aw-over {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--aw-sky);
  }
  .aw-title {
    font-family: var(--rv-display);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--aw-ink);
  }
  .aw-tx small {
    margin-top: 2px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--aw-ink);
    opacity: 0.75;
  }
  .away-card .aw-end {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: center;
    width: 100%;
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid rgba(2, 132, 199, 0.28);
    background: rgba(255, 255, 255, 0.7);
    color: var(--aw-ink);
    font-weight: 700;
  }
  :host([dark]) .away-card .aw-end {
    background: rgba(255, 255, 255, 0.1);
  }
  .aw-bar {
    position: relative;
    height: 8px;
    margin: 14px 0 2px;
    border-radius: 99px;
    background: rgba(2, 132, 199, 0.16);
    overflow: hidden;
  }
  .aw-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--aw-sky), #f59e0b);
  }
  .aw-chips {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }
  .aw-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.72);
    color: var(--aw-ink);
    font-size: 13px;
    font-weight: 600;
  }
  :host([dark]) .aw-chip {
    background: rgba(255, 255, 255, 0.07);
  }
  .aw-chip .i {
    width: 15px;
    height: 15px;
    color: var(--aw-sky);
  }
  .aw-chip.meds .i {
    color: var(--rv-ok);
  }
  .away-day {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 10px;
    padding: 8px 12px;
    border-radius: 12px;
    background: var(--rv-accent-soft);
    color: var(--rv-text-2);
    font-size: 13.5px;
    font-weight: 600;
  }
  .away-day .i {
    width: 16px;
    height: 16px;
    color: var(--rv-accent-ink);
  }
  /* 1.159.0: o Procurar da lista do dia, no Mês; 1.161.0: em cima do cartão do dia, como o da Lista */
  .day-busca {
    margin: 0 0 12px;
  }
  .day-busca .busca-rapida {
    margin: 0;
  }
  .cell.away:not(.sel) b {
    color: var(--rv-accent-ink);
  }
  .cell.away::after {
    content: "";
    position: absolute;
    left: 12%;
    right: 12%;
    bottom: 2px;
    height: 3px;
    border-radius: 2px;
    background: var(--rv-accent);
    opacity: 0.45;
  }
  .away-dates {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    margin-top: 12px;
  }
  .away-dates .field {
    margin: 0;
  }
  .field-hint.away-cal {
    margin-top: 10px;
  }
  /* Levar para o ResolvIA: a list for the maintenance and one for the routines */
  .field.mirror-pick {
    margin: 6px 0 10px;
  }
  /* Casa ou Bens (1.76.0): before the rooms of a task, two halves of the same size */
  .seg.where {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr)); /* 1.107.0: Nenhum, Casa, Bens */
  }
  .seg.where button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    padding-left: 4px;
    padding-right: 4px;
  }
  /* a site named in a text opens it (1.107.0) */
  a.site {
    color: var(--accent);
    font-weight: 600;
  }
  .seg.where .i {
    width: 18px;
    height: 18px;
  }
  /* Cômodo locked by the equipment (Novo › Tarefa): the rooms of the items stay marked, the others fade */
  .chip-row.locked .pick:disabled {
    cursor: default;
    opacity: 0.4;
  }
  .chip-row.locked .pick.on:disabled {
    opacity: 1;
  }
  .ev-done.missed {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .ev-done.skipped {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .ev-row.done .ev-title {
    color: var(--rv-muted);
  }
  /* done or skipped: faded (only these: one whose time passed but is not done stays clear) */
  /* 1.92.0: everything faded but the mark, which stays as on Agora */
  .ev-row.done > .ev-time > b,
  .ev-row.done > .ev-time > small,
  .ev-row.done > .ev-bar,
  .ev-row.done > .ev-rep,
  .ev-row.done .ev-sub,
  .ev-row.done .kind-ic {
    opacity: 0.5;
  }
  /* done in the grid: green (the color comes from the element), a bit faded */
  /* Mais › Rotinas: everything registered, one line each */
  .cat-search {
    margin-bottom: 14px;
  }
  .busca-linha.cat-busca > .cat-search {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  .cat-sec .chores-head.sec-head {
    padding: 4px 0 8px;
  }
  .cat-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .cat-row .hint {
    white-space: normal;
    line-height: 1.35;
  }
  .cat-row .hint .late {
    color: var(--rv-late);
  }
  .cat-sec .chores-head + .cat-row {
    border-top: 0;
  }
  /* 1.180.0 (o dono: "adicionar lápis no canto direito um botão para abrir a edição"): a linha do cadastro e o lápis
     lado a lado; a linha fina entre os cadastros passa para a .cat-linha (sem ela no primeiro, logo depois do título) */
  .cat-linha {
    display: flex;
    align-items: center;
    gap: 6px;
    border-top: 1px solid var(--rv-line);
  }
  .cat-linha > .cat-row {
    flex: 1;
    min-width: 0;
    border-top: 0;
  }
  .cat-sec .chores-head + .cat-linha,
  .panel > .cat-linha:first-child {
    border-top: 0;
  }
  .cat-linha > .cat-edit {
    flex: none;
    color: var(--rv-muted);
  }
  /* 1.114.0: Selecionar (como no ResolvIA e no GerencIA): a linha da contagem com o Selecionar, a marca em cada linha e a
     barra de baixo com Apagar e Alterar */
  /* 1.117.0 (PADROES.md): a contagem à esquerda, 15 px, cinza; o Selecionar à direita, na cor do app */
  .res-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin: 0 2px 12px;
    min-height: 40px;
  }
  .res-head:not(.sel-head) > .res-n {
    color: var(--rv-muted);
    font-size: 15px;
  }
  .res-head .text-btn {
    font-size: 15px;
  }
  /* 1.154.0: o Abrir tudo das Rotinas, logo à esquerda do Selecionar */
  .res-head > .dobrar-tudo {
    margin-left: auto;
  }
  .res-head.end {
    justify-content: flex-end;
  }
  .res-head.sel-head {
    justify-content: flex-start;
  }
  .res-head.sel-head .res-n {
    flex: 1;
    min-width: 0;
    font-size: 16px;
  }
  .cat-row .cat-mark {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    border: 2px solid var(--rv-line-strong);
    color: transparent;
  }
  .cat-row .cat-mark svg {
    width: 15px;
    height: 15px;
    stroke-width: 3;
  }
  .cat-row.sel-on .cat-mark {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .cat-row.sel-on {
    background: color-mix(in srgb, var(--rv-accent) 10%, transparent);
  }
  .cat-row.fora {
    opacity: 0.45;
  }
  .sel-bar {
    position: sticky;
    bottom: calc(var(--rv-nav-h) + 12px + env(safe-area-inset-bottom, 0px));
    z-index: 5;
    display: flex;
    gap: 10px;
    padding-top: 12px;
  }
  .sel-bar .btn {
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
  }
  .sel-bar .btn.outline {
    background: var(--rv-surface);
  }
  .sel-bar .btn.danger {
    flex: 1;
  }
  .cat-note {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .cat-note .i {
    width: 15px;
    height: 15px;
    flex: none;
  }
  .tg-ev.done,
  .tg-ad.done {
    opacity: 0.8;
  }
  .kind-state {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 10px 0 2px;
    padding: 10px 12px;
    border-radius: 14px;
    background: var(--rv-ok-soft);
    color: var(--rv-text);
    font-size: 15px;
  }
  .kind-state > .i {
    color: var(--rv-ok);
    flex: none;
  }
  .kind-state > span {
    flex: 1;
  }
  /* Feito em parte (1.92.2): the circle filled as much as was done, in place of the icon */
  .kind-state > .kind-pie {
    flex: none;
    margin-top: 0;
  }
  .fact > .kind-pie {
    flex: none;
    margin-top: 1px;
  }
  .btn.kind-act {
    width: 100%;
    margin: 12px 0 2px;
  }

  /* model forms */
  .times {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .time-pill {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 4px 2px 2px;
    border-radius: 14px;
    border: 1.5px solid var(--rv-line-strong);
  }
  .time-pill .pickf {
    min-height: 40px;
    padding: 0 6px 0 10px;
    border: 0;
    background: none;
  }
  .time-pill .pickf.t .pf-v {
    font-size: 17px;
  }
  /* 1.180.0 (o dono: "deixar os dias ali d s t ocuparem a largura inteira da tela"): os 7 dias na largura do campo, do
     mesmo tamanho, com a altura e os cantos das escolhas em botões (50 px, 12 px) */
  .wdp-row {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
    margin-top: 10px;
  }
  .wdp {
    width: 100%;
    min-width: 0;
    height: 50px;
    border-radius: 12px;
    border: 1.5px solid var(--rv-line-strong);
    font-weight: 700;
    color: var(--rv-text-2);
  }
  .wdp.on {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .field input[type="number"] {
    border: 1.5px solid var(--rv-line-strong);
    background: var(--rv-bg);
    border-radius: 14px;
    padding: 10px 12px;
    font-size: 17px;
    outline: 0;
    color: var(--rv-text);
  }
  .num-input {
    width: 78px !important;
    text-align: center;
    font-weight: 600;
  }
  .money {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1.5px solid var(--rv-line-strong);
    border-radius: 14px;
    padding: 0 14px;
    background: var(--rv-surface-2);
  }
  .money > span {
    font-weight: 600;
    color: var(--rv-muted);
  }
  .field .money input {
    border: 0 !important;
    background: none !important;
    padding-left: 0 !important;
    font-family: var(--rv-display);
    font-size: 22px;
    font-weight: 600;
  }
  .who-input {
    margin-top: 10px;
  }
  /* Horário of a routine: or a part of the day */
  .chip-row.per-row {
    margin-top: 8px;
  }

  .next-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -6px 2px 18px;
    color: var(--rv-text-2);
    font-size: 15px;
  }
  .next-line .i {
    color: var(--rv-accent-ink);
    flex: none;
  }
  .switch-row {
    margin-bottom: 8px;
  }
  .switch-row .hint {
    white-space: normal;
  }
  /* Name on top, the buttons on the right; below, the whole width: who gets the alerts of one without a phone. */
  .person-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    column-gap: 12px;
    row-gap: 8px;
    align-items: center;
    padding: 10px 0;
    border-top: 1px solid var(--rv-line);
  }
  .person-row:first-of-type {
    border-top: 0;
  }
  .person-row > .avatar {
    grid-column: 1;
    grid-row: 1 / span 2;
    align-self: start;
    margin-top: 2px;
  }
  .person-row .grow {
    grid-column: 2;
    grid-row: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .person-row .grow > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .person-row > .select.sm {
    grid-column: 2 / -1;
    grid-row: 2;
    width: 100%;
    max-width: 100%;
  }
  /* 1.99.0: the calendar of the person, under the line of who gets the alerts */
  .person-row > .select.sm.p-cal {
    grid-row: auto;
  }
  .person-row > .p-acts {
    grid-column: 3;
    grid-row: 1;
    display: flex;
    align-items: center;
  }
  .person-row > .p-acts:empty {
    display: none;
  }
  /* Mais › Avisos: a person or a pet, added only here */
  .people-field .add-line {
    padding-left: 0;
    border-top: 1px solid var(--rv-line);
  }
  .person-row small {
    font-size: 12.5px;
    color: var(--rv-muted);
  }
  .select.sm {
    width: auto;
    max-width: 52%;
    font-size: 14px;
    padding: 9px 34px 9px 12px;
    border-radius: 12px;
  }
  /* "No Home Assistant": information, not a warning */
  .steps-box .data-note {
    color: var(--rv-text-2);
    font-size: 13.5px;
    line-height: 1.45;
  }
  .steps-box .data-note code,
  .panel-lead code {
    font-size: 12.5px;
    word-break: break-all;
  }

  /* ---------- Recompensas ---------- */
  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin: 0 0 -4px -6px;
    padding: 6px 8px 6px 2px;
    color: var(--rv-accent-ink);
    font-weight: 600;
    font-size: 15px;
  }
  .avatar.xl {
    position: relative;
    width: 56px;
    height: 56px;
    font-size: 24px;
    background: var(--cs, var(--rv-accent-soft));
    color: var(--ci, var(--rv-accent-ink));
  }
  .avatar.sm2 {
    width: 30px;
    height: 30px;
    font-size: 14px;
    background: var(--cs, var(--rv-accent-soft));
    color: var(--ci, var(--rv-accent-ink));
  }
  .panel.board {
    padding: 18px 16px 0;
    overflow: hidden;
  }
  .duel {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
  }
  .duel-side {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  .duel-name {
    margin-top: 6px;
    font-size: 16px;
    font-weight: 600;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .duel-pts {
    font-family: var(--rv-display);
    font-size: 46px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--rv-text);
  }
  .duel-side.lead .duel-pts {
    color: var(--ci);
  }
  .duel-side small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .duel-x {
    font-family: var(--rv-display);
    font-size: 22px;
    color: var(--rv-faint);
    padding: 0 6px;
  }
  .crown {
    position: absolute;
    top: -15px;
    left: 50%;
    transform: translateX(-50%) rotate(-8deg);
    color: #e8a317;
    display: flex;
  }
  .crown .i {
    width: 22px;
    height: 22px;
    fill: #f2c14e;
  }
  .tug {
    position: relative;
    height: 10px;
    margin: 16px 0 0;
    border-radius: 6px;
    background: var(--b);
    overflow: hidden;
  }
  .tug > span {
    position: absolute;
    inset: 0 auto 0 0;
    background: var(--a);
    border-right: 3px solid var(--rv-surface);
    transition: width 0.4s ease;
  }
  .board-foot {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin: 0 -16px;
    padding: 11px 16px 12px;
    color: var(--rv-text-2);
    font-size: 14.5px;
  }
  .board-foot .i {
    width: 18px;
    height: 18px;
    color: #e8a317;
  }
  .ranking {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 6px;
  }
  .rank-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rank-n {
    width: 18px;
    text-align: center;
    font-family: var(--rv-display);
    font-weight: 700;
    color: var(--rv-muted);
  }
  .rank-row .avatar {
    background: var(--cs);
    color: var(--ci);
  }
  .rank-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .rank-bar {
    height: 8px;
    border-radius: 5px;
    background: var(--rv-surface-2);
    overflow: hidden;
  }
  .rank-bar i {
    display: block;
    height: 100%;
    background: var(--c);
    border-radius: 5px;
  }
  .rank-pts {
    font-family: var(--rv-display);
    font-size: 22px;
    font-weight: 700;
    min-width: 40px;
    text-align: right;
  }
  /* 1.145.0: o Placar compacto (o CorrerIA 1.76.0, para um bloco menor): as linhas mais baixas, a barra fina e os pontos menores */
  .now-board.compacto .ranking {
    gap: 6px;
    padding-bottom: 0;
  }
  .now-board.compacto .rank-row .avatar {
    width: 28px;
    height: 28px;
    font-size: 13px;
  }
  .now-board.compacto .rank-bar {
    height: 5px;
  }
  .now-board.compacto .rank-pts {
    font-size: 17px;
    min-width: 32px;
  }

  .result-card {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 18px;
    padding: 12px 14px;
    border-radius: 18px;
    background: var(--cs, var(--rv-surface-2));
    border: 1.5px solid var(--c, var(--rv-line));
  }
  .result-ic {
    width: 40px;
    height: 40px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: #f2c14e;
    color: #6b4a00;
  }
  .result-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .result-tx b {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 600;
    line-height: 1.2;
  }
  .result-score {
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
    margin-left: 4px;
  }
  .result-tx small {
    font-size: 14px;
    color: var(--rv-text-2);
  }

  /* 1.179.0 (o dono: "espaçamento fora do padrão aqui"): o Prêmio como os outros cartões das Recompensas (o .panel.chores):
     o cabeçalho do _panelHead e, embaixo, a linha do prêmio, as pessoas e o da próxima vez, 16 px dos lados como ele */
  .panel.prize {
    padding: 0 0 6px;
  }
  .prize-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 2px 16px 0;
  }
  .prize-head > .text-btn {
    margin-left: auto;
  }
  /* the other Recompensas sections: the same icon tile as the Prêmios one */
  .chores-head.sec-head {
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    padding: 16px 16px 8px;
  }
  .sec-head .overline {
    flex: 1;
    min-width: 0;
  }
  /* 1.180.0: o anel dos Remédios de hoje no cabeçalho de um cartão que conta X de Y */
  .head-anel {
    flex: none;
    display: inline-flex;
  }
  /* 1.130.3 (PADROES.md: o ícone da seção num quadrado de 38 px; o de um grupo, 36 px) */
  .sec-ic {
    width: 38px;
    height: 38px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 11px;
  }
  .sec-ic .i {
    width: 20px;
    height: 20px;
  }
  .cat-sec > .sec-head .sec-ic {
    width: 36px;
    height: 36px;
  }
  .sec-ic.ok {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .sec-ic.late {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .sec-ic.accent {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .sec-ic.muted {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .sec-ic.gold {
    background: rgba(242, 193, 78, 0.22);
    color: #b58200;
  }
  :host([dark]) .sec-ic.gold {
    color: #f2c14e;
  }
  .sec-ic.violet {
    background: rgba(185, 155, 255, 0.2);
    color: #7b5cd6;
  }
  :host([dark]) .sec-ic.violet {
    color: #b99bff;
  }
  /* inside the day's agenda (its own padding) and next to the bills' total */
  .panel.agenda > .sec-head {
    padding: 10px 2px 6px;
  }
  .bills-head {
    align-items: center !important;
    gap: 12px;
  }
  .bills-head .overline {
    flex: 1;
    min-width: 0;
  }
  .panel.prize.set > .sec-head .sec-ic {
    background: #f2c14e;
    color: #5b3e00;
  }
  .prize-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .prize-tx b {
    font-family: var(--rv-display);
    font-size: 21px;
    font-weight: 600;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .prize-empty {
    color: var(--rv-muted);
    font-size: 15px;
    line-height: 1.35;
  }
  /* a prize for each person */
  .prize-people {
    display: grid;
    gap: 8px;
    margin: 12px 16px 0;
  }
  .prize-person {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px 8px 8px;
    border-radius: 14px;
    background: var(--cs, var(--rv-surface-2));
  }
  .prize-person.lead {
    box-shadow: inset 0 0 0 1.5px var(--ci, var(--rv-accent));
  }
  .pp-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .pp-tx small {
    font-size: 12.5px;
    color: var(--rv-text-2);
  }
  .pp-tx b {
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 600;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .pp-tx i {
    font-style: normal;
    color: var(--rv-muted);
  }
  .pp-lead {
    color: #e0a100;
    display: grid;
  }
  :host([dark]) .pp-lead {
    color: #f2c14e;
  }
  .prize-next {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    margin: 12px 16px 0;
    padding: 10px 0 6px;
    border-top: 1px solid var(--rv-line);
    font-size: 14.5px;
    color: var(--rv-text-2);
  }
  .prize-next > span:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
  }
  .prize-next .i {
    width: 17px;
    height: 17px;
    flex: none;
    color: var(--rv-muted);
  }

  .pts {
    flex: none;
    min-width: 46px;
    padding: 4px 8px;
    border-radius: 10px;
    text-align: center;
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 15px;
    background: rgba(242, 193, 78, 0.2);
    color: #9a6b00;
    font-variant-numeric: tabular-nums;
  }
  :host([dark]) .pts {
    color: #f2c14e;
  }
  .pts.got {
    background: var(--cs, var(--rv-ok-soft));
    color: var(--ci, var(--rv-ok));
  }
  .chore.done .pts.got {
    text-decoration: none;
  }
  /* done with points: who got them (initial in their color) and the points */
  .won {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 46px;
    padding: 3px 10px 3px 3px;
    border-radius: 12px;
    background: var(--cs, var(--rv-ok-soft));
    color: var(--ci, var(--rv-ok));
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }
  /* 1.144.0: Todos (feito por todos): o ícone das pessoas, sem a cor de uma pessoa */
  .qw-btn.todos {
    background: var(--rv-surface-2);
    color: var(--rv-accent);
  }
  .qw-btn.todos .i {
    width: 20px;
    height: 20px;
  }
  .who-btn.todos {
    border-color: var(--rv-line-strong);
    background: var(--rv-surface-2);
  }
  .who-btn.todos .avatar {
    background: var(--rv-accent-soft, var(--rv-surface));
    color: var(--rv-accent);
  }
  .who-btn.todos .avatar .i {
    width: 60%;
    height: 60%;
  }
  .won.todos {
    background: var(--rv-ok-soft);
    color: var(--rv-ok);
  }
  .won.todos .won-who {
    background: var(--rv-ok);
  }
  .won.todos .won-who .i {
    width: 15px;
    height: 15px;
  }
  .won-who {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--c);
    color: #fff;
    font-size: 13px;
  }
  :host([dark]) .won-who {
    color: #1b1b1b;
  }
  .btn-pts {
    min-width: 58px;
    padding: 8px 10px;
    background: #f2c14e;
    color: #4a3200;
  }
  .chk.wrench {
    border: 0;
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .chk.wrench.vencida {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .chk.wrench.perto {
    background: var(--rv-warn-soft);
    color: var(--rv-warn);
  }
  .chk.wrench .i {
    width: 16px;
    height: 16px;
    stroke-width: 2;
  }
  .score-actions {
    display: flex;
    gap: 8px;
    padding: 10px 16px 12px;
    margin-top: 4px;
    border-top: 1px solid var(--rv-line);
  }
  /* 1.77.0: Novo demérito, Tarefa com pontos and Pontos avulsos at the width of the card on the phone (two share the line),
     250 px on the computer, like the other buttons of the family */
  .score-actions {
    flex-wrap: wrap;
  }
  .score-actions .btn {
    flex: 1 1 calc(50% - 4px);
    min-width: fit-content;
    min-height: 50px;
    font-size: 15px;
    padding: 0 12px;
    white-space: nowrap;
  }
  /* 1.171.1 (o dono: "botão de pontos avulsos deixa lá no lado direito"): no computador, à direita, com 280 px, como os
     botões dos cartões da família */
  @media (min-width: 1000px) {
    .score-actions {
      justify-content: flex-end;
    }
    .score-actions .btn {
      flex: none;
      width: 280px;
    }
  }
  .panel.score-today .empty-line {
    padding: 4px 16px 8px;
  }

  .panel.history {
    padding: 0 0 6px;
  }
  .hist-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 16px;
  }
  .feed-tx,
  .hist-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .feed-tx b,
  .hist-tx b {
    font-weight: 600;
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .feed-tx small,
  .hist-tx small {
    font-size: 13px;
    color: var(--rv-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hist-ic {
    width: 34px;
    height: 34px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-family: var(--rv-display);
    font-weight: 700;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-muted));
    box-shadow: 0 0 0 2px #f2c14e;
  }
  .hist-ic.tie {
    box-shadow: none;
  }

  /* ---------- Recompensas: Extrato ---------- */
  /* 1.159.0: o título de cada dia fecha e abre o dia (quantas linhas e a seta, à direita) */
  .extrato .ext-day {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 36px;
    padding: 8px 16px 2px;
    background: none;
    border: 0;
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-align: left;
    color: var(--rv-muted);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  /* 1.165.3: o ícone do dia, antes do nome, na cor do app */
  .extrato .ext-day .ext-ic {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
  }
  .extrato .ext-day .ext-n {
    font-weight: 500;
    letter-spacing: 0;
  }
  .extrato .ext-day .ext-seta {
    flex: none;
    width: 18px;
    height: 18px;
    margin-left: auto;
  }
  .extrato.plog > .ext-dia:first-child > .ext-day {
    padding-top: 0;
  }
  .panel.extrato > .sec-head > .dobrar-tudo {
    margin-left: auto;
  }
  .panel.extrato {
    padding: 0 0 6px;
  }
  .ext-more {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .ext-more .add-line {
    width: auto;
    padding: 10px 16px 8px;
  }
  .ext-more .add-line.less {
    margin-left: auto;
    color: var(--rv-muted);
  }
  .ext-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 7px 6px 7px 16px;
  }
  .hist-row:has(.hist-open) {
    padding: 0 8px 0 0;
  }
  .hist-open {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 4px 7px 16px;
    text-align: left;
    border-radius: 12px;
  }
  .hist-open > .i {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--rv-faint);
  }
  /* 1.179.0 (o dono, com o print do Extrato de um período: "espaçamento fora do padrão lá em cima no procurar e na
     linha"): a linha 14 px embaixo do resultado e o Procurar 18 px depois dela, como a linha embaixo do título das telas
     (o PADROES.md, «O alto das telas» e «Espaçamentos») */
  .plog-result {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0 14px;
    margin-bottom: 18px;
    border-bottom: 1px solid var(--rv-line);
  }
  .extrato.plog {
    margin: 0 -16px;
  }
  .extrato.plog .ext-row {
    padding-right: 16px;
  }
  .extrato .empty-line {
    padding: 4px 16px 10px;
    color: var(--rv-muted);
  }
  .ext-row .icon-btn.mini,
  .ext-x-gap {
    flex: none;
    width: 36px;
    margin-top: -1px;
  }
  .ext-row .avatar,
  .ext-row .hist-ic {
    margin-top: 2px;
  }
  .ext-row .feed-tx b {
    white-space: normal;
    font-weight: 600;
    font-size: 15px;
  }
  .ext-row .pts {
    margin-top: 2px;
  }
  .ext-row.closed .hist-ic .i {
    width: 17px;
    height: 17px;
  }
  .pts.swap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .pts.swap .i {
    width: 13px;
    height: 13px;
  }
  .hist-gift {
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    border: 1.5px solid var(--rv-line-strong);
    color: var(--rv-muted);
  }
  .hist-gift.on {
    background: var(--rv-ok);
    border-color: var(--rv-ok);
    color: #fff;
  }
  .hist-gift .i {
    width: 17px;
    height: 17px;
  }
  /* 1.117.1: o empate, igual ao entregue (o círculo cheio), no amarelo e com o aperto de mãos */
  .hist-gift.tie {
    background: var(--rv-warn);
    border-color: var(--rv-warn);
    color: #fff;
  }
  :host([dark]) .hist-gift.tie {
    color: #2a1d02;
  }

  .who-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 10px;
    margin-bottom: 14px;
  }
  /* event sheet with Marcar por outras pessoas: the people side by side, in place of Feito */
  .who-act {
    margin: 6px 0 4px;
  }
  .who-act .flabel b {
    color: var(--rv-accent-ink);
    font-weight: 700;
  }
  .who-grid.inline {
    margin-bottom: 0;
  }
  .who-grid.inline .who-btn {
    flex-direction: row;
    justify-content: center;
    padding: 12px 10px;
    font-size: 15.5px;
  }
  .who-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 16px 8px 14px;
    border-radius: 18px;
    border: 1.5px solid var(--c);
    background: var(--cs);
    font-size: 16px;
  }

  details.score-set {
    padding: 0 16px;
  }
  .add-line.center {
    width: 100%;
    justify-content: center;
    padding-left: 4px;
    margin: 4px 0 8px;
    color: var(--rv-text-2);
  }
  details.score-set summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 0;
    cursor: pointer;
  }
  details.score-set summary::-webkit-details-marker {
    display: none;
  }
  details.score-set summary > .i:last-child {
    transform: rotate(-90deg);
  }
  details.score-set[open] summary > .i:last-child {
    transform: none;
  }
  details.score-set summary .i {
    color: var(--rv-muted);
    transition: transform 0.2s;
  }

  /* ---------- tarefas com prazo (ResolvIA) ---------- */
  .panel.todos {
    padding: 0 0 4px;
  }
  .panel.todos.alert {
    border-color: var(--rv-late);
  }
  .chores-head small.late {
    color: var(--rv-late);
    font-weight: 600;
  }
  .chk.sq {
    border-radius: 9px;
  }
  /* a day's list: the events, then "Rotinas, tarefas e lembretes" */
  .day-sep {
    margin: 10px 0 2px;
    padding-top: 12px;
    border-top: 1px dashed var(--rv-line);
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-muted);
  }
  .day-sep.first {
    margin-top: 2px;
    padding-top: 4px;
    border-top: 0;
  }
  /* Tarefas do ResolvIA › whose the list is, as chosen in the ResolvIA (2.42.0+): only shown */
  .owner-of {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 6px;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .owner-of .i {
    width: 14px;
    height: 14px;
  }
  /* Tarefas do ResolvIA › De quem é (Todos, or one person) */
  .owner-pick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
    margin-top: 8px;
  }
  .owner-pick .op-l {
    flex-basis: 100%;
    font-size: 12.5px;
    color: var(--rv-muted);
  }
  .owner-pick button {
    font-size: 13px;
    font-weight: 500;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--rv-line-strong);
    color: var(--rv-text-2);
  }
  .owner-pick button.on {
    background: var(--rv-accent-soft);
    border-color: transparent;
    color: var(--rv-accent-ink);
    font-weight: 600;
  }
  /* Trazer do ResolvIA: review of the tasks of a list */
  .bring-list {
    display: grid;
    gap: 2px;
    margin: 4px 0 6px;
  }
  .bring-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 6px;
    border-radius: 12px;
    text-align: left;
    width: 100%;
  }
  .bring-row .chk {
    flex: none;
    pointer-events: none;
  }
  .bring-row.off .bring-tx {
    opacity: 0.55;
  }
  .bring-tx {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .bring-tx b {
    font-weight: 600;
    color: var(--rv-text);
    overflow-wrap: anywhere;
  }
  .bring-tx small {
    font-size: 13px;
    color: var(--rv-muted);
    line-height: 1.4;
  }
  .bring-all {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
  }
  .bring-lists .row {
    width: 100%;
    text-align: left;
  }
  .chore.todo.late .chore-tx small,
  .chore-tx small.late {
    color: var(--rv-late);
  }
  .chore.todo.late {
    background: var(--rv-late-soft);
    margin: 2px 8px;
    padding: 4px 8px;
    border-radius: 14px;
  }
  .row.switch-row.off .label {
    color: var(--rv-muted);
  }

  /* ---------- Mais › Configurações: tabs at the top ---------- */
  .more-tabs {
    position: sticky;
    top: 0;
    z-index: 4;
    margin: 0 0 14px;
    box-shadow: 0 0 0 6px var(--rv-bg);
  }
  /* the tabs of Configurações: they keep their width and the bar scrolls sideways if the screen is too narrow */
  .more-tabs {
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .more-tabs::-webkit-scrollbar {
    display: none;
  }
  .seg.compact.more-tabs button {
    flex: 1 0 auto;
    padding-left: 6px;
    padding-right: 6px;
    white-space: nowrap;
  }
  /* phones: smaller, so the five fit */
  @media (max-width: 440px) {
    .seg.compact.more-tabs {
      gap: 4px;
    }
    .seg.compact.more-tabs button {
      font-size: 13px;
      padding-left: 4px;
      padding-right: 4px;
    }
  }
  /* 320 px: the five (with Recompensas, 1.55.0) still fit */
  @media (max-width: 360px) {
    .seg.compact.more-tabs button {
      font-size: 11.5px;
      padding-left: 1px;
      padding-right: 1px;
      letter-spacing: -0.1px;
    }
  }
  /* the icons only where there is room for them */
  @media (max-width: 600px) {
    .more-tabs .i {
      display: none;
    }
  }

  .sub-overline {
    margin: 16px 0 2px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--rv-muted);
  }

  /* ---------- Recompensas: deméritos ---------- */
  .pts.neg,
  :host([dark]) .pts.neg {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  :host([dark]) .btn-pts {
    color: #4a3200;
  }
  .neg-text {
    color: var(--rv-late);
  }
  .dm-lead {
    margin: 0;
    padding: 0 16px 4px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .demerit {
    padding: 10px 16px 12px;
    border-top: 1px solid var(--rv-line);
  }
  /* Mais › Recompensas › Lembrete diário */
  .remind-seg button {
    gap: 6px;
  }
  .remind-seg .i {
    width: 16px;
    height: 16px;
  }
  /* the exact time, then the line of who gets it and Testar no meu celular */
  .remind-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
    margin-top: 10px;
  }
  .remind-row .pickf.remind-time {
    width: 100%;
  }
  /* Quem recebe (and Quem cuida): a button for each person, the same size, side by side; who has no phone says so */
  .flabel.quem-l {
    display: block;
    margin-top: 14px;
  }
  /* 1.153.0 (o dono, com o print do Quem participa: "não fica com os botões na largura grande da tela? revisar isto"): toda
     escolha de pessoas (o Quem participa, o Quem faz, o De quem, o Quem fez) é uma grade de dois por linha, na largura do
     campo, como o Quem recebe dos outros apps */
  .chip-row.quem,
  .chip-row.care-pick,
  .chip-row:has(> .pick.person) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .chip-row > .pick.person {
    justify-content: center;
    min-width: 0;
  }
  .chip-row > .pick.quem-p {
    flex-wrap: wrap;
    gap: 0 7px;
    min-width: 0;
  }
  .pick.quem-p b {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  .pick.quem-p small {
    width: 100%;
    color: var(--rv-muted);
    font-size: 12.5px;
    line-height: 1.2;
    white-space: nowrap;
  }
  .pick.quem-p.on small {
    color: inherit;
    opacity: 0.8;
  }
  .pick.quem-p .i {
    width: 17px;
    height: 17px;
    flex: none;
  }
  /* Testar no meu celular: the whole width, at the bottom (the same in all the apps) */
  #avisos .aviso-test {
    display: flex;
    width: 100%;
    min-height: 50px;
    margin: 4px 0 2px;
  }
  .remind-field .remind-test {
    display: flex;
    width: 100%;
    margin: 12px 0 0;
    min-height: 50px;
  }
  /* Modo férias: the deméritos rest */
  .dm-lead.dm-away {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px 14px;
    font-size: 15px;
  }
  .dm-lead.dm-away .i {
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .dm-lead + .demerit {
    border-top: 0;
  }
  .dm-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dm-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    text-align: left;
  }
  .dm-tx b {
    font-weight: 600;
    line-height: 1.25;
  }
  .dm-tx small {
    font-size: 12.5px;
    color: var(--rv-muted);
  }
  .dm-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 4px 14px 4px 4px;
    border-radius: 999px;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-text));
    font-weight: 600;
    font-size: 14px;
    transition: transform 0.12s;
  }
  .dm-btn:active {
    transform: scale(0.96);
  }
  .dm-ideas {
    padding: 2px 16px 8px;
  }
  .demerit.dm-edit {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    text-align: left;
    color: inherit;
  }
  /* 1.179.0 (o dono, com o print de Mais › Pontos e deméritos: "tirar os deméritos ali de negrito, pode deixar normal"):
     o nome de cada demérito da lista com o peso normal (o Deméritos do Agora continua com o nome em destaque) */
  .dm-edit .dm-nome {
    font-weight: 400;
    line-height: 1.3;
  }
  .demerit.dm-edit > .i {
    flex: none;
    color: var(--rv-muted);
  }
  /* 1.180.0 (o dono: "em telas grandes a aba de pontos e deméritos pode deixar em 2 colunas, no padrão que fizemos do
     resolvia"): no computador, as linhas dos Deméritos e do Valem pontos em duas colunas, na ordem (da esquerda para a
     direita), cada cartão na largura toda; a linha fina em pé entre as colunas vai no da esquerda, também no último
     sozinho na linha, e não num item sozinho na lista (o ResolvIA 2.115.0); o título e o resto na largura toda */
  @media (min-width: 1000px) {
    .panel.demerits-set,
    .panel.valem-pontos {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-content: start;
    }
    .panel.demerits-set > :not(.dm-edit),
    .panel.valem-pontos > :not(.vp-row) {
      grid-column: 1 / -1;
    }
    .panel.demerits-set > .dm-edit:nth-child(odd of .dm-edit),
    .panel.valem-pontos > .vp-row:nth-child(odd of .vp-row) {
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    .panel.valem-pontos > .vp-row:nth-child(odd of .vp-row) {
      padding-right: 14px;
    }
    .panel.valem-pontos > .vp-row:nth-child(even of .vp-row) {
      padding-left: 14px;
    }
    .panel.demerits-set > .dm-edit:nth-child(1 of .dm-edit):nth-last-child(1 of .dm-edit),
    .panel.valem-pontos > .vp-row:nth-child(1 of .vp-row):nth-last-child(1 of .vp-row) {
      box-shadow: none;
    }
    /* 1.180.0 (o dono, com o print das Pessoas e pets: "separar em 2 colunas em telas grandes"): as pessoas em duas
       colunas, na ordem, com a linha em pé entre elas; o aviso e o botão embaixo, na largura toda */
    #pessoas > .people-field {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 0;
      align-content: start;
    }
    #pessoas > .people-field > :not(.person-row) {
      grid-column: 1 / -1;
    }
    #pessoas > .people-field > .person-row:nth-child(odd of .person-row) {
      padding-right: 14px;
      box-shadow: inset -1px 0 0 var(--rv-line);
    }
    #pessoas > .people-field > .person-row:nth-child(even of .person-row) {
      padding-left: 14px;
    }
    #pessoas > .people-field > .person-row:nth-child(2 of .person-row) {
      border-top: 0;
    }
    #pessoas > .people-field > .person-row:nth-child(1 of .person-row):nth-last-child(1 of .person-row) {
      box-shadow: none;
    }
  }
  /* Recompensas › Rotinas futuras (1.179.0, um cartão dele; antes, o Próximas rotinas do Para pontuar hoje); 1.167.0 (o
     dono: "nome do fez antes está colado com a borda"): o mesmo recuo das linhas, também no computador */
  .future-note {
    margin: 0;
    padding: 2px 18px 6px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  /* 1.167.0: o dia em que vencem, por cima das rotinas dele (o ícone na cor do app, como os dias do Extrato) */
  .future-dia {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 0;
    padding: 4px 18px;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .future-dia .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
  }
  .future-dia small {
    margin-left: auto;
    font-size: 13px;
    font-weight: 400;
    color: var(--rv-muted);
  }
  /* Mais › Placar › Deméritos: the card has no padding of its own (the rows go edge to edge),
     so the heading and the text get the same 16 px as the rows */
  .panel.demerits-set > .mais-head,
  .panel.demerits-set > .panel-lead,
  .panel.demerits-set > .busca-rapida,
  .panel.demerits-set > .busca-nada,
  .panel.demerits-set > .cat-nova {
    padding-left: 16px;
    padding-right: 16px;
  }

  /* Agora › Tarefas: quick "who did it" buttons on tasks worth points */
  .qwho {
    flex: none;
    display: flex;
    gap: 6px;
  }
  .qw-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-text));
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 17px;
    transition: transform 0.12s;
  }
  .qw-btn:active {
    transform: scale(0.92);
  }
  .pts-inline {
    font-weight: 700;
    color: #9a6b00;
    font-variant-numeric: tabular-nums;
  }
  :host([dark]) .pts-inline {
    color: #f2c14e;
  }
  /* 1.159.0: os pontos de um demérito, na linha de baixo, no vermelho dos deméritos */
  .pts-inline.neg,
  :host([dark]) .pts-inline.neg {
    color: var(--rv-late);
  }

  /* Mais › Configurações › Integrações › Levar para o ResolvIA */
  .sub-lead {
    margin: 4px 0 8px;
    font-size: 13.5px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  .sub-lead .i {
    width: 15px;
    height: 15px;
    vertical-align: -2px;
    color: var(--rv-ok);
  }
  .sub-lead.with-icon {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin-top: 10px;
  }
  .sub-lead.with-icon .i {
    flex: none;
    margin-top: 2px;
  }
  /* ---------- one height, the same in every app of the family (50 px): buttons, fields, boxes of choice and the
     choices in buttons (the tabs of Configurações, Tema, Semana, Repetir, the dates and De quem é). Out of it: the
     buttons with only an icon, the tiles of the AI, the rows of the lists and of the calendar, the switches and the colors. */
  .btn,
  .btn.sm,
  .dose-btn,
  .model,
  .pickf,
  .select,
  .field input[type="text"],
  .money,
  .search-box {
    min-height: 50px;
  }
  .seg {
    min-height: 50px;
    align-items: stretch;
  }
  .seg button {
    padding-top: 0;
    padding-bottom: 0;
  }
  .pick,
  .chip-row.grid .pick,
  .chip-row.c3 > .pick,
  .chip-row.c4 > .pick {
    min-height: 50px;
  }
  .chip-row.grid .pick {
    padding-top: 6px;
    padding-bottom: 6px;
  }
  .chip-row > .pick,
  .chip-row > .num-input,
  .chip-row > .inline-time,
  .field .time-row input,
  .time-row .num-input {
    min-height: 50px;
  }
  .chip-row > .pick {
    padding-top: 6px;
    padding-bottom: 6px;
  }
  /* a seg in a grid (Repete, Mostrar antes): each line as tall as the inside of a seg of one line */
  .seg.seg-grid button {
    min-height: 42px;
    padding-top: 4px;
    padding-bottom: 4px;
  }
  /* the times of a medicine: the pill is the box of 50 */
  .time-pill {
    min-height: 50px;
  }
  .time-pill .pickf {
    min-height: 42px;
  }
  .field .money input {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    min-height: 0;
  }
  .owner-pick button {
    min-height: 50px;
    padding: 0 14px;
    border-radius: 12px;
    font-size: 14px;
  }
  /* the date field (datepick.js): the shortcuts in columns of the same width (as in the ResolvIA), the month under them */
  date-pick {
    display: block;
  }
  .chip-row.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5em), 1fr));
    gap: 8px;
  }
  .chip-row.grid .pick {
    justify-content: center;
    text-align: center;
    white-space: normal;
    line-height: 1.2;
    min-width: 0;
    padding-left: 10px;
    padding-right: 10px;
  }
  .chip-row.grid .pick > span {
    overflow: visible;
    text-overflow: clip;
  }
  date-pick .cal {
    margin-top: 8px;
  }
  .field .flabel .tl {
    font-weight: 500;
    color: var(--rv-muted);
  }
  .dp-until {
    margin-top: 10px;
  }
  /* Opções › Atalho no celular: the steps, and the path on the whole width (never cut) with Copiar under it */
  .shortcut .steps {
    margin: 0 0 14px;
    padding-left: 22px;
    font-size: 14px;
  }
  .shortcut .steps b {
    color: var(--rv-text);
    font-weight: 600;
  }
  /* 1.178.0 (o dono, com o print do Caminho e do Copiar: "espaçamento lixo"): embaixo do Copiar, o respiro de todo
     cartão (16 + os 6 do .panel), e no computador o Copiar à direita com 280 px (o PADROES.md, «Botões de ação») */
  .shortcut .field {
    margin-bottom: 16px;
  }
  .copy-row {
    display: grid;
    gap: 8px;
  }
  @media (min-width: 1000px) {
    .copy-row > .btn {
      justify-self: end;
      width: 280px;
    }
  }
  .copy-row input[type="text"] {
    min-width: 0;
    font-family: ui-monospace, monospace;
    font-size: 14px;
  }

  /* ---------- 1.82.0, the pattern of the family ---------- */
  /* the tabs that don't fit: the end where there are more fades, with an arrow */
  .tabs-wrap {
    position: sticky;
    top: 0;
    z-index: 4;
    margin: 0 0 14px;
  }
  .tabs-wrap > .more-tabs {
    position: relative;
    top: auto;
    z-index: 0;
    margin: 0;
  }
  .tabs-fim {
    position: absolute;
    top: 1px;
    bottom: 1px;
    z-index: 1;
    width: 48px;
    display: none;
    align-items: center;
    pointer-events: none;
    color: var(--rv-text);
  }
  .tabs-fim.dir {
    right: 1px;
    justify-content: flex-end;
    padding-right: 6px;
    border-radius: 0 12px 12px 0;
    background: linear-gradient(to right, transparent, var(--rv-bg) 62%);
  }
  .tabs-fim.esq {
    left: 1px;
    padding-left: 6px;
    border-radius: 12px 0 0 12px;
    background: linear-gradient(to left, transparent, var(--rv-bg) 62%);
  }
  .tabs-fim .i {
    width: 18px;
    height: 18px;
    display: block !important;
  }
  .tabs-wrap.tem-dir > .tabs-fim.dir,
  .tabs-wrap.tem-esq > .tabs-fim.esq {
    display: flex;
  }

  /* 1.161.1 (o dono, com o print das abas das Configurações: "Pq os botões ali da aba do Resolvia ficaram tão feios?
     Padronizar em todos os apps da tela de config o padrão ali do correria"): as abas são uma barra, como no CorrerIA, e
     não escolhas em botões: o fundo cinza com a borda fina e a escolhida um tom acima, sem a cor do app */
  .tabs-wrap > .seg.compact.more-tabs {
    display: flex;
    gap: 2px;
    padding: 4px;
    min-height: 50px;
    align-items: center;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .tabs-wrap > .seg.compact.more-tabs > button {
    flex: 1 0 auto;
    height: 40px;
    min-height: 0;
    padding: 0 10px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--rv-muted);
    font-size: 15px;
    font-weight: 500;
    gap: 6px;
  }
  .tabs-wrap > .seg.compact.more-tabs > button.on {
    background: var(--rv-surface);
    color: var(--rv-text);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  :host([dark]) .tabs-wrap > .seg.compact.more-tabs > button.on {
    background: color-mix(in srgb, var(--rv-surface) 84%, var(--rv-text));
  }
  .tabs-wrap > .tabs-fim.dir {
    border-radius: 0 13px 13px 0;
    background: linear-gradient(to right, transparent, var(--rv-surface-2) 62%);
  }
  .tabs-wrap > .tabs-fim.esq {
    border-radius: 13px 0 0 13px;
    background: linear-gradient(to left, transparent, var(--rv-surface-2) 62%);
  }
  @media (max-width: 400px) {
    .tabs-wrap > .seg.compact.more-tabs > button {
      padding: 0 6px;
      font-size: 14.5px;
    }
  }
  @media (max-width: 360px) {
    .tabs-wrap > .seg.compact.more-tabs {
      gap: 0;
      padding: 3px;
    }
    .tabs-wrap > .seg.compact.more-tabs > button {
      padding: 0 4px;
      font-size: 13.5px;
    }
  }
  /* 1.174.0 (o dono, com o print do Caixa do GerencIA: "são abas, deveria estar no padrão de abas igual das configs. Vale
     para todos os apps"): o Mês, a Semana, o Dia e a Lista do Calendário são abas, as mesmas das Configurações */
  .cal-tools > .seg.compact.cal-modo {
    display: flex;
    gap: 2px;
    padding: 4px;
    min-height: 50px;
    align-items: center;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
    min-width: 0;
  }
  .cal-tools > .seg.compact.cal-modo > button {
    flex: 1 1 auto;
    min-width: 0;
    height: 40px;
    min-height: 0;
    padding: 0 8px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--rv-muted);
    font-size: 15px;
    font-weight: 500;
    gap: 6px;
    white-space: nowrap;
  }
  .cal-tools > .seg.compact.cal-modo > button.on {
    background: var(--rv-surface);
    color: var(--rv-text);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  :host([dark]) .cal-tools > .seg.compact.cal-modo > button.on {
    background: color-mix(in srgb, var(--rv-surface) 84%, var(--rv-text));
  }
  @media (max-width: 480px) {
    .cal-tools > .seg.compact.cal-modo {
      gap: 0;
      padding: 3px;
    }
    .cal-tools > .seg.compact.cal-modo > button {
      padding: 0 3px;
      font-size: 13.5px;
    }
  }
  /* every title of an option or a field with its icon; no line between the options of a section (the lists with the
     square of the icon keep it) */
  .label:has(> .lbl-ic),
  .flabel:has(> .lbl-ic) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lbl-ic {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .row .grow:has(> .label > .lbl-ic) > .hint {
    padding-left: 26px;
    white-space: normal;
  }
  .panel > .row:not(:has(> .tile)):not(:has(> .em-icon)),
  .sub-box > .row:not(:has(> .tile)):not(:has(> .em-icon)) {
    border-top: 0;
  }
  /* the sub-options: in a box under the switch, to see whose they are */
  .sub-op {
    padding: 0 0 14px 26px;
  }
  .sub-box {
    padding: 12px 14px 14px;
    border: 1px solid var(--rv-line);
    border-radius: 14px;
    background: var(--rv-surface-2);
  }
  .sub-box > .ai-state {
    padding: 0;
    margin: 0;
    background: none;
  }
  .sub-box > .row:first-child {
    padding-top: 0;
  }
  .sub-box > .row:last-child {
    padding-bottom: 0;
  }
  .sub-box > .ai-actions {
    margin-top: 12px;
  }
  @media (max-width: 360px) {
    .sub-op {
      padding-left: 10px;
    }
    .sub-box {
      padding: 10px;
    }
  }
  .sub-box.sensor-list {
    display: grid;
    padding: 4px 14px;
  }
  .sensor-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    padding: 9px 0;
    border-top: 1px solid var(--rv-line);
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .sensor-row:first-child {
    border-top: 0;
  }
  .sensor-row code {
    font-size: 13px;
    padding: 1px 6px;
    border-radius: 6px;
    background: var(--rv-bg);
    color: var(--rv-text);
    overflow-wrap: anywhere;
  }
  /* the title of each screen and each window with its icon */
  .page-title:has(> .page-ic) {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .page-title > .page-ic {
    width: 42px;
    height: 42px;
    border-radius: 12px;
  }
  .page-title > .page-ic .i {
    width: 23px;
    height: 23px;
  }
  .sheet-head h3:has(> .sh-ic) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .sh-ic {
    flex: none;
    width: 30px;
    height: 30px;
    padding: 6px;
    border-radius: 9px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .text-btn:has(> .i) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .text-btn > .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .pick > .i + span {
    min-width: 0;
  }
  /* every card with a heading folds (a tap on it, the arrow at the end); each field of choices of a window too */
  .panel.dobra > .fold-head,
  .sheet .field.dobravel > .flabel,
  .sheet .field.dobravel > .flabel-row {
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .panel.dobra > .fold-head {
    position: relative;
    /* 1.155.0: a seta vai para dentro (--seta-x, o _setas): o lugar dela cresce junto */
    padding-right: calc(30px + max(var(--seta-x, 0px), 0px)) !important;
  }
  .sheet .field.dobravel > .flabel {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  /* 1.115.0: the title with a control beside it (Horário with Dia todo): the arrow after the control */
  .sheet .field.dobravel > .flabel-row {
    justify-content: flex-start;
    gap: 8px;
  }
  .sheet .field.dobravel > .flabel-row > .flabel {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .sheet .field.dobravel > .flabel-row > .mini-switch {
    margin-left: auto;
  }
  .sheet .field.dobravel.shut > .flabel-row > .mini-switch {
    display: none;
  }
  .panel.dobra > .fold-head::after,
  .sheet .field.dobravel > .flabel::after,
  .sheet .field.dobravel > .flabel-row::after {
    content: "";
    flex: none;
    width: 20px;
    height: 20px;
    background: var(--rv-muted);
    -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / 20px no-repeat;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / 20px no-repeat;
    transition: transform 0.2s;
  }
  .panel.dobra > .fold-head::after {
    position: absolute;
    right: var(--seta-x, 0px);
    top: 50%;
    margin-top: -10px;
  }
  .sheet .field.dobravel > .flabel::after {
    margin-left: auto;
    order: 2;
  }
  .sheet .field.dobravel.shut > .flabel-row::after {
    margin-left: auto;
  }
  /* closed: what is chosen or written, after the title */
  .sheet .field > .flabel > .fl-val,
  .sheet .field > .flabel-row > .flabel > .fl-val {
    display: none;
  }
  /* 1.115.0: closed, what is chosen or written comes after the title, also in the fields without their own .fl-val */
  .sheet .field.dobravel.shut > .flabel[data-val]::before {
    content: "· " attr(data-val);
    order: 1;
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .sheet .field.dobravel.shut > .flabel-row > .flabel > .fl-val,
  .sheet .field.dobravel.shut > .flabel > .fl-val {
    display: block;
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
    font-weight: 500;
  }
  .panel.dobra.fechada > .fold-head::after,
  .sheet .field.dobravel.shut > .flabel::after,
  .sheet .field.dobravel.shut > .flabel-row::after {
    transform: rotate(-90deg);
  }
  .panel.dobra.fechada > :not(.fold-head),
  .sheet .field.dobravel.shut > :not(.flabel):not(.flabel-row),
  /* 1.117.2: o que vem logo depois do campo e é dele (o aviso e o Sem prazo do Prazo, a Próxima da manutenção) fecha junto */
  .sheet .field.dobravel.shut + .com-prev,
  .sheet .field.dobravel.shut + .com-prev + .com-prev {
    display: none !important;
  }
  /* 1.174.2 (padrão do GerencIA): linha fina separando campos fixos (como Nome/Título) dos campos dobráveis */
  .sheet .field:not(.dobravel):has(+ .field.dobravel) {
    border-bottom: 1px solid var(--rv-line);
    padding-bottom: 18px;
  }
  .sheet .field.dobravel + .field:not(.dobravel) {
    border-top: 1px solid var(--rv-line);
    padding-top: 18px;
  }
  .cat-pick .pick .cat-dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c);
  }
  .panel.dobra.fechada > .fold-head {
    margin-bottom: 0;
  }
  .panel.dobra.fechada > .mais-head {
    padding-bottom: 16px;
  }
  /* 1.165.2 (o dono: "A borda de baixo o espaçamento dos cards está fora do padrão, menor que a borda de cima"; "coloca como
     padrão isso e revisa todos os apps"; o PADROES.md, «Seções e ícones»): fechado, o mesmo respiro embaixo do título que em
     cima (o do cartão mais o do título) */
  .panel.dobra.fechada > .bills-head,
  .panel.dobra.fechada > .meds-head {
    padding-bottom: 10px;
  }
  .panel.dobra.fechada > .chores-head {
    padding-bottom: 12px;
  }
  .panel.agenda.dobra.fechada > .fold-head {
    padding-bottom: 8px;
  }
  .panel.cat-sec.dobra.fechada > .fold-head {
    padding-bottom: 4px;
  }
  .panel.chores.dobra.fechada > .mais-head {
    padding-bottom: 12px;
  }
  .panel.alto-lista > .agrupar.fechado:first-child {
    margin-top: 0;
  }
  .panel.dobra > .fold-head:focus-visible,
  .sheet .field.dobravel > .flabel:focus-visible,
  .sheet .field.dobravel > .flabel-row:focus-visible {
    outline: 2px solid var(--rv-accent);
    outline-offset: 2px;
    border-radius: 10px;
  }
  /* inside a box of sub-options, the choices two by row, as everywhere */
  .sub-box .chip-row:not(.care-pick):not(.quem) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7em), 1fr));
    gap: 8px;
  }
  .sub-box .chip-row .pick {
    justify-content: center;
    min-width: 0;
  }
  @media (max-width: 420px) {
    .sub-box .seg button > .i {
      display: none;
    }
  }
  /* the buttons of the Agora (Tomei, Paguei, Feito, Entregue), the camera and the toast with their icons */
  .dose-btn,
  .cam-done,
  .toast button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
  }
  .dose-btn > .i,
  .cam-done > .i,
  .toast button > .i {
    width: 16px;
    height: 16px;
    flex: none;
  }
  /* 1.163.0 (o PADROES.md, «Espaçamentos»; o dono: "espaçamentos devem ter um padrão"): entre dois blocos de uma tela, 18 px
     (a busca, o cartão do Filtros e do Agrupar por, as abas, cada cartão); a linha sem cartão (a da contagem com o
     Selecionar, a do Abrir tudo sozinha, o mês do Calendário com as setas), a 8 px do bloco de cima e do de baixo */
  .panel.alto-lista {
    margin-bottom: 18px;
  }
  .page > .res-head {
    margin: -10px 2px 8px;
  }
  .page > .dobrar-linha {
    margin: -10px 0 8px;
  }
  .tabs-wrap {
    margin-bottom: 18px;
  }
  .hero-ev {
    margin-bottom: 18px;
  }
  .cal-top {
    margin: -10px 0 8px 2px;
  }
  .cal-tools,
  .month,
  .day-busca {
    margin-bottom: 18px;
  }
`;var _s=class{constructor(e,t){this.url=e,this.onStatus=t,this.nextId=1,this.pending=new Map,this.subs=new Set,this.byId=new Map,this.queue=[],this.open=!1,this.everOpened=!1,this.backoff=1e3,this.reconnectHandlers=[],this._connect()}_connect(){let e=new WebSocket(this.url);this.ws=e,e.onopen=()=>{this.open=!0,this.backoff=1e3;let t=this.everOpened;this.everOpened=!0;for(let a of this.subs)this._startSub(a);for(let a of this.queue.splice(0))e.send(a.text);if(this.onStatus&&this.onStatus(!0),t)for(let a of this.reconnectHandlers)a()},e.onmessage=t=>{let a;try{a=JSON.parse(t.data)}catch{return}if(a.type==="result"){let o=this.pending.get(a.id);if(!o)return;if(this.pending.delete(a.id),a.success)o.resolve(a.result);else{let i=new Error(a.error&&a.error.message||"Falhou");i.code=a.error&&a.error.code,a.error&&a.error.page&&(i.page=a.error.page),o.reject(i)}}else if(a.type==="event"){let o=this.byId.get(a.id);o&&o.cb(a.event)}},e.onclose=()=>{let t=this.open;this.open=!1,this.byId.clear(),this.queue=this.queue.filter(a=>!this.pending.has(a.id));for(let[,a]of this.pending){let o=new Error("Sem conex\xE3o com o CronologIA");o.code="disconnected",a.reject(o)}this.pending.clear(),t&&this.onStatus&&this.onStatus(!1),setTimeout(()=>this._connect(),this.backoff),this.backoff=Math.min(this.backoff*2,15e3)}}onReconnect(e){this.reconnectHandlers.push(e)}_send(e){let t=JSON.stringify(e);this.open?this.ws.send(t):this.queue.push({id:e.id,text:t})}sendMessagePromise(e){let t=this.nextId++;return new Promise((a,o)=>{this.pending.set(t,{resolve:a,reject:o}),this._send({...e,id:t})})}subscribeMessage(e,t){let a={cb:e,msg:t,id:null,first:null};this.subs.add(a);let o=new Promise((i,r)=>{a.first={resolve:i,reject:r}});return this.open&&this._startSub(a),o.then(()=>async()=>{this.subs.delete(a),a.id!=null&&(this.byId.delete(a.id),this.open&&this.sendMessagePromise({type:"unsubscribe_events",subscription:a.id}).catch(()=>{}))})}_startSub(e){let t=this.nextId++;e.id=t,this.byId.set(t,e),this.pending.set(t,{resolve:()=>{e.first&&e.first.resolve(),e.first=null},reject:a=>{a.code!=="disconnected"&&(this.byId.delete(t),this.subs.delete(e),e.first&&e.first.reject(a),e.first=null)}}),this.ws.send(JSON.stringify({...e.msg,id:t}))}};function ka(){for(let s of[window.parent,window.top])try{if(!s||s===window)continue;let e=s.document.querySelector("home-assistant");if(e&&e.hass)return e.hass}catch{}return null}var Sr=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;function Mr(){let s=ka();return s&&s.themes&&typeof s.themes.darkMode=="boolean"?s.themes.darkMode:!!(Sr&&Sr.matches)}function Dr(){for(let s of[window.parent,window.top])try{if(s&&s!==window&&s.document.querySelector("home-assistant"))return s}catch{}return window.parent}function Cr(){return{topbar:!(window.parent!==window),haptic(e){try{let t=Dr();t!==window&&t.dispatchEvent(new t.CustomEvent("haptic",{detail:e}))}catch{}},openInHA(e){try{let t=Dr();if(t!==window&&t.document){t.history.pushState(null,"",e),t.dispatchEvent(new t.CustomEvent("location-changed",{detail:{replace:!1}}));return}}catch{}window.open(e,"_top")}}}var lo=class{constructor(){let e=new URL("ws",location.href);e.protocol=location.protocol==="https:"?"wss:":"ws:",this.statusHandlers=[],this.conn=new _s(e.href,t=>this.statusHandlers.forEach(a=>a(t)))}onStatus(e){this.statusHandlers.push(e)}onReconnect(e){this.conn.onReconnect(e)}call(e,t={}){return this.conn.sendMessagePromise({type:e,...t})}bootstrap(){return this.call("cronologia/bootstrap")}registry(){return this.call("cronologia/registry")}subscribeCalendars(e){return this.conn.subscribeMessage(e,{type:"cronologia/subscribe_calendars"})}subscribePrefs(e){return this.conn.subscribeMessage(e,{type:"cronologia/prefs/subscribe"})}subscribeEvents(e,t,a,o){return this.conn.subscribeMessage(o,{type:"calendar/event/subscribe",entity_id:e,start:t,end:a})}listEvents(e,t,a){return this.call("cronologia/events/list",{entity_id:e,start:t,end:a})}createEvent(e,t){return this.call("calendar/event/create",{entity_id:e,event:t})}updateEvent(e,t,a,{recurrenceId:o,range:i}={}){let r={entity_id:e,uid:t,event:a};return o&&(r.recurrence_id=o),i&&(r.recurrence_range=i),this.call("calendar/event/update",r)}deleteEvent(e,t,{recurrenceId:a,range:o}={}){let i={entity_id:e,uid:t};return a&&(i.recurrence_id=a),o&&(i.recurrence_range=o),this.call("calendar/event/delete",i)}setCalendarPrefs(e,t){return this.call("cronologia/prefs/set_calendar",{entity_id:e,prefs:t})}setAppPrefs(e){return this.call("cronologia/prefs/set_app",{prefs:e})}aiStatus(){return this.call("cronologia/ai/status")}subscribeHome(e){return this.conn.subscribeMessage(e,{type:"cronologia/home/subscribe"})}skipCheck(e){return this.call("cronologia/check/set",{key:e,done:!0,kind:"rotina",skip:!0})}setCheck(e,t,a,o,i){return this.call("cronologia/check/set",{key:e,done:t,kind:a,...o?{who:o}:{},...i?{frac:i}:{}})}checkPart(e,t,a){return this.call("cronologia/check/part",{key:e,frac:t,...a?{who:a}:{}})}maintDone(e,t,a){return this.call("cronologia/maint/done",{entity_id:e,uid:t,...a?{who:a}:{}})}catalogBulk(e,t){return this.call("cronologia/catalog/bulk",{acao:e,itens:t})}toTomorrow(e,t,a=!1,o=null){return this.call("cronologia/event/tomorrow",{entity_id:e,uid:t,...a?{para:"hoje"}:{},...o?{recurrence_id:o}:{}})}maintSkip(e,t){return this.call("cronologia/maint/skip",{entity_id:e,uid:t})}scoreReassign(e,t){return this.call("cronologia/score/reassign",{key:e,who:t})}scoreExtra(e,t,a){return this.call("cronologia/score/extra",{who:e,points:t,title:a})}scoreDemerit(e,t){return this.call("cronologia/score/demerit",{demerit:e,who:t})}scoreRemove(e){return this.call("cronologia/score/remove",{key:e})}scoreLog(e,t,a,o){return this.call("cronologia/score/log",{before:e,limit:t,...a?{from:a,to:o}:{}})}scoreRestore(e){return this.call("cronologia/score/restore",{key:e})}scorePrizes(e,t,a){return this.call("cronologia/score/prizes",{period:e,shared:t,per:a})}scoreReward(e,t){return this.call("cronologia/score/reward",{period:e,text:t})}scoreDelivered(e,t){return this.call("cronologia/score/delivered",{period:e,delivered:t})}maintUndo(e,t){return this.call("cronologia/maint/undo",{entity_id:e,uid:t})}payBill(e,t){return this.call("cronologia/contas/pagar",{conta:e,...t?{valor:t}:{}})}unpayBill(e){return this.call("cronologia/contas/desfazer",{conta:e})}newBill(e){return this.call("cronologia/contas/nova",{conta:e})}dataUrl(e){return new URL(`api/export/${e}`,location.href).href}async importData(e){let t=await fetch(new URL("api/import",location.href),{method:"POST",headers:{"content-type":"application/octet-stream","x-file-name":encodeURIComponent(e.name||"")},body:e}),a=await t.json().catch(()=>({}));if(!t.ok)throw new Error(a.error||`Erro ${t.status}`);return a}versions(){return this.call("cronologia/versions/list")}restoreVersion(e){return this.call("cronologia/versions/restore",{name:e})}backups(){return this.call("cronologia/backups/list")}createBackup(){return this.call("cronologia/backups/create")}restoreBackup(e){return this.call("cronologia/backups/restore",{name:e})}resetData(){return this.call("cronologia/data/reset")}addTodo(e,t){return this.call("cronologia/todo/add",{entity_id:e,task:t})}memoriaNow(e=!1,t=new Date,a=!1){let o=i=>String(i).padStart(2,"0");return this.call("cronologia/memoria/agora",{fresh:e,...a?{casa:!0}:{},hora:`${o(t.getHours())}:${o(t.getMinutes())}`,dia:`${t.getFullYear()}-${o(t.getMonth()+1)}-${o(t.getDate())}`})}memoriaIa(e,t={}){return this.call(`cronologia/memoria_ia/${e}`,t)}aiUsage(){return this.call("cronologia/ai/usage")}bringPreview(e){return this.call("cronologia/todo/bring_preview",{entity_id:e})}bring(e,t,a,o=!0){return this.call("cronologia/todo/bring",{entity_id:e,calendar:t,uids:a,remove:o})}setTodo(e,t,a,o=""){return this.call("cronologia/todo/set",{entity_id:e,uid:t,done:a,who:o})}testAlert(e){return this.call("cronologia/notify/test",{person:e})}testScoreReminder(){return this.call("cronologia/score/remind_test",{})}exportUrl({calendars:e,start:t,end:a}){let o=new URL("api/export/ics",location.href);return o.searchParams.set("calendars",e.join(",")),o.searchParams.set("start",t),o.searchParams.set("end",a),o.href}voiceStatus(e=!1){return this.call("cronologia/voice/status",e?{fresh:!0}:{})}async voiceText(e){let t=await fetch(new URL("api/voice",location.href),{method:"POST",headers:{"content-type":"application/octet-stream"},body:e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)}),a=await t.json().catch(()=>({}));if(!t.ok){let o=new Error(a.error||`Erro ${t.status}`);throw o.code=a.code,o}return a}async chat(e){let t=await fetch(new URL("api/chat",location.href),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(e)}),a=await t.json().catch(()=>({}));if(!t.ok){let o=new Error(a.error||`Erro ${t.status}`);throw o.code=a.code,o}return a}async extract(e){let t=await fetch(new URL("api/extract",location.href),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(e)}),a=await t.json().catch(()=>({}));if(!t.ok){let o=new Error(a.error||`Erro ${t.status}`);throw o.code=a.code,o}return a}async reportData(e=""){let t=await fetch(new URL(`api/relatorio${e?`?${e}`:""}`,location.href)),a=await t.json().catch(()=>({}));if(!t.ok)throw new Error(a.error||`Erro ${t.status}`);return a}reportPdfUrl(e=""){return new URL(`api/relatorio.pdf${e?`?${e}`:""}`,location.href).href}};var ks={remedio:{tag:"#rem\xE9dio",label:"Rem\xE9dio",fields:{dose:"Dose",who:"Quem toma",alert:"Aviso no celular"}},conta:{tag:"#conta",label:"Conta a pagar",fields:{value:"Valor"}},rotina:{tag:"#rotina",label:"Rotina da casa",fields:{who:"Quem faz",points:"Pontos",period:"Per\xEDodo",after:"Volta",history:"Feito em",room:"C\xF4modo",equip:"Equipamento"}},manutencao:{tag:"#manuten\xE7\xE3o",label:"Manuten\xE7\xE3o",fields:{who:"Quem faz",every:"A cada",warn:"Avisar",history:"Feito em",points:"Pontos",room:"C\xF4modo",equip:"Equipamento"}}},Lc={remedio:"remedio",conta:"conta",rotina:"rotina",manutencao:"manutencao"},Vt={dias:[1,"dia","dias"],semanas:[7,"semana","semanas"],meses:[30,"m\xEAs","meses"],anos:[365,"ano","anos"]},F=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim(),po=s=>String(s).padStart(2,"0"),Hc=s=>`${s.getFullYear()}-${po(s.getMonth()+1)}-${po(s.getDate())}`;var Fr=(s,e)=>`${s}|${e.uid||e.summary}|${e.recurrence_id||e.start}`;function uo(s){let e=String(s||"").replace(/[^\d.,-]/g,"");if(!e)return null;e.includes(",")?e=e.replace(/\./g,"").replace(",","."):/\.\d{3}$/.test(e)&&!/\.\d{1,2}$/.test(e)&&(e=e.replace(/\./g,""));let t=Number(e);return Number.isFinite(t)&&t>0?Math.round(t*100)/100:null}var St=(s,e=!0)=>s==null?"":s.toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:e?2:0,maximumFractionDigits:e?2:0});function Er(s){let e=/(\d+)\s*([a-zçê]+)/i.exec(F(s));if(!e)return null;let t=Math.max(1,Math.min(999,Number(e[1]))),a=e[2],o=a.startsWith("dia")?"dias":a.startsWith("sem")?"semanas":a.startsWith("mes")?"meses":a.startsWith("ano")?"anos":null;return o?{n:t,unit:o}:null}var Bt=["away","search","meds","bills","gavisos","now","day","memoria","home","todos"],ys={now:"day"};function Rr(s){let e=(Array.isArray(s)?s:[]).filter((t,a,o)=>Bt.includes(t)&&o.indexOf(t)===a);for(let t of Bt){if(e.includes(t))continue;if(ys[t]&&e.includes(ys[t])){e.splice(e.indexOf(ys[t]),0,t);continue}let a=Bt.slice(0,Bt.indexOf(t)).reverse().find(o=>e.includes(o));e.splice(a?e.indexOf(a)+1:0,0,t)}return e}var et=[{id:"manha",label:"Manh\xE3",when:"de manh\xE3",icon:"sunrise",from:5,at:"09:00",span:["08:00","12:00"]},{id:"tarde",label:"Tarde",when:"\xE0 tarde",icon:"sun",from:12,at:"14:00",span:["13:00","17:00"]},{id:"noite",label:"Noite",when:"\xE0 noite",icon:"moon",from:18,at:"20:00",span:["18:00","22:00"]}],Re=s=>et.find(e=>e.id===s)||null,Bc=s=>{let e=F(s);return e.startsWith("manh")?"manha":e.startsWith("tard")?"tarde":e.startsWith("noit")?"noite":""},ht=s=>s>=18||s<5?"noite":s>=12?"tarde":"manha";function ho(s,e=new Date){if(!s)return 2;let t=e.getHours(),a=ht(t);if(s===a)return 0;let o=i=>et.findIndex(r=>r.id===i);return t>=5&&o(s)<o(a)?1+o(s)/10:3+o(s)}var mo=(s,e=new Date)=>ho(s,e)>0&&ho(s,e)<2,Ce=s=>s?`${s.n} ${s.n===1?Vt[s.unit][1]:Vt[s.unit][2]}`:"";function Ir(s,e){for(let t=e;;t+=e){let a=new Date(s.getFullYear(),s.getMonth()+t,s.getDate(),s.getHours(),s.getMinutes(),s.getSeconds());if(a.getDate()===s.getDate())return a}}function fo(s,e,t=1){let a=new Date(s.getFullYear(),s.getMonth(),s.getDate()),o=e.n*t;if(e.unit==="dias")a.setDate(a.getDate()+o);else if(e.unit==="semanas")a.setDate(a.getDate()+7*o);else{let i=e.unit==="anos"?12*o:o,r=a.getDate();a.setDate(1),a.setMonth(a.getMonth()+i);let l=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();a.setDate(Math.min(r,l))}return a}var Vc=/(\d{1,2})\/(\d{1,2})\/(\d{4})/g;function Tr(s){let e=[];for(let t of String(s||"").matchAll(Vc))e.push(`${t[3]}-${po(+t[2])}-${po(+t[1])}`);return e}var Pr=s=>s.map(e=>`${e.slice(8,10)}/${e.slice(5,7)}/${e.slice(0,4)}`).join(", "),qr=s=>{let e=/(\d+)/.exec(String(s||""));return e?Math.min(1e3,Number(e[1])):0};function Nr(s){let e=String(s||"").replace(/\r/g,"").split(`
`),t=0;for(;t<e.length&&!e[t].trim();)t++;let a=/^#\s*([a-z]+)\b/.exec(F(e[t])),o=a&&Lc[a[1]];if(!o)return null;let i=Object.entries(ks[o].fields).map(([c,d])=>[c,F(d)]),r={};for(t++;t<e.length;t++){let c=/^([^:]{2,24}):\s*(.*)$/.exec(e[t]);if(!c)break;let d=F(c[1]),h=i.find(([,p])=>p===d||`${p}s`===d||p.startsWith("aviso")&&d.startsWith("aviso"));if(!h)break;r[h[0]]=c[2].trim()}let l={kind:o,notes:e.slice(t).join(`
`).trim()};if(o==="remedio")l.dose=r.dose||"",l.who=r.who||"",l.alert=!/^(nao|desligado|off)/.test(F(r.alert));else if(o==="conta")l.value=uo(r.value);else if(o==="rotina")l.who=r.who||"",l.points=qr(r.points),l.period=Bc(r.period),l.after=r.after?Er(r.after):null,l.after&&(l.history=Tr(r.history)),l.rooms=co(r.room,zr),l.equips=co(r.equip),l.room=l.rooms[0]||"",l.equip=l.equips[0]||"";else{l.who=r.who||"",l.every=Er(r.every)||{n:6,unit:"meses"};let c=/(\d+)/.exec(r.warn||"");l.warn=c?Math.min(365,Number(c[1])):7,l.history=Tr(r.history),l.points=qr(r.points),l.rooms=co(r.room,zr),l.equips=co(r.equip),l.room=l.rooms[0]||"",l.equip=l.equips[0]||""}return l}var zr=40;function co(s,e=10){let t=[];for(let a of String(s||"").split(";")){let o=a.trim();o&&!t.some(i=>F(i)===F(o))&&t.push(o)}return t.slice(0,e)}function Ee(s,e){let t=Array.isArray(s)?s.map(a=>String(a||"").trim()).filter(Boolean):[];return t.length?t:e&&String(e).trim()?[String(e).trim()]:[]}function Or(s,e,t){let a=Ee(t.rooms,t.room).map(i=>i.replace(/;/g,",")),o=Ee(t.equips,t.equip).map(i=>i.replace(/;/g,","));s(a.length>1?`${e.room}s`:e.room,a.join("; ")),s(o.length>1?`${e.equip}s`:e.equip,o.join("; "))}function jr(s){let e=[ks[s.kind].tag],t=(i,r)=>{r!=null&&String(r).trim()&&e.push(`${i}: ${String(r).replace(/\s*\n\s*/g," ").trim()}`)},a=ks[s.kind].fields;s.kind==="remedio"?(t(a.dose,s.dose),t(a.who,s.who),s.alert===!1&&t(a.alert,"n\xE3o")):s.kind==="conta"?t(a.value,s.value!=null?St(s.value):""):s.kind==="rotina"?(t(a.who,s.who),s.points>0&&t(a.points,s.points),Re(s.period)&&t(a.period,Re(s.period).label),s.after&&s.after.n>0&&(t(a.after,`${Ce(s.after)} depois de feita`),t(a.history,Pr((s.history||[]).slice(0,8)))),Or(t,a,s)):(t(a.who,s.who),t(a.every,Ce(s.every)),t(a.warn,`${s.warn??7} ${(s.warn??7)===1?"dia":"dias"} antes`),t(a.history,Pr((s.history||[]).slice(0,8))),s.points>0&&t(a.points,s.points),Or(t,a,s));let o=String(s.notes||"").trim();return o?`${e.join(`
`)}
${o}`:e.join(`
`)}var Uc=/^todo\.[a-z0-9_]+$/;function Lr(s){let e=t=>Uc.test(t||"")?t:null;return!s||typeof s!="object"?{maint_list:null,routine_list:null}:"maint_list"in s||"routine_list"in s?{maint_list:e(s.maint_list),routine_list:e(s.routine_list)}:{maint_list:s.maint?e(s.list):null,routine_list:s.routine?e(s.list):null}}function Hr(s,e){if(!e||e.kind!=="rotina"||!e.after||s.rrule)return"";let t=(e.history||[])[0]||"",a=/^\d{4}-\d{2}-\d{2}$/.test(s.start||"")?s.start:Hc(new Date(s.start));return t&&t>=a?t:""}function go(s,e,t){let a=t||[],o=Object.keys(e||{}).find(h=>F(h)===F(s)),i=o&&e[o]||{};if(i.cal===!1)return null;if(typeof i.cal=="string"&&i.cal){let h=a.find(p=>p.id===i.cal);if(h)return{id:h.id,auto:!1}}let r=F(s).split(/\s+/)[0].replace(/[^a-z0-9]/g,"");if(r.length<2)return null;let l=new RegExp(`(^|[^a-z0-9])${r}([^a-z0-9]|$)`),c=a.filter(h=>l.test(F(h.name))),d=c.find(h=>/pessoa|agenda|particular/.test(F(h.name)))||c[0];return d?{id:d.id,auto:!0}:null}var Br=[{tipo:"evento",nome:"Compromisso",ic:"calendar-plus"},{tipo:"tarefa",nome:"Tarefa",ic:"list-checks"},{tipo:"remedio",nome:"Rem\xE9dio",ic:"pill"},{tipo:"conta",nome:"Conta",ic:"receipt"},{tipo:"rotina",nome:"Rotina",ic:"spray-can"},{tipo:"manutencao",nome:"Manuten\xE7\xE3o",ic:"wrench"}];var Vr=4,Yc=300*1e3,Ur=62,Wc=1e4;function vo(s,e){let t=is(e.start),a=is(e.end),o=e.all_day!=null?!!e.all_day:/^\d{4}-\d{2}-\d{2}$/.test(e.start);return{key:Fr(s,e),kind:Nr(e.description),cal:s,uid:e.uid||null,rid:e.recurrence_id||null,rrule:e.rrule||null,summary:e.summary||"(sem t\xEDtulo)",description:e.description||"",location:e.location||"",allDay:o,start:t,end:a>t?a:H(t,o?1:0),raw:e}}var bo=class{constructor(e,t){this.api=e,this.onChange=t,this.windows=[],this.calendars=[],this.noSubscribe=!1,this.version=0}setCalendars(e){let t=[...new Set(e)].sort();if(t.join()!==this.calendars.join()){this.calendars=t;for(let a of this.windows)this._syncWindow(a)}}ensure(e,t){let a=this._covering(H(X(e),-Ur),t);if(a)return a.used=Date.now(),a.cals.size>0&&[...a.cals.values()].every(i=>i.loaded);let o={start:H(X(e),-Ur),end:H(X(t),8),cals:new Map,used:Date.now()};return this.windows.push(o),this._syncWindow(o),this._gc(),!1}query(e,t,a=this.calendars){let o=this._covering(e,t),i=[];if(!o)return i;for(let r of a){let l=o.cals.get(r);if(l)for(let c of l.events)c.start<t&&c.end>e&&i.push(c)}return i.sort((r,l)=>r.start-l.start||Number(l.allDay)-Number(r.allDay)||r.summary.localeCompare(l.summary,"pt-BR"))}loading(e,t){let a=this._covering(e,t);return!a||[...a.cals.values()].some(o=>!o.loaded)}errors(){let e=new Map;for(let t of this.windows)for(let[a,o]of t.cals)o.error&&e.set(a,o.error);return e}refresh(e){for(let t of this.windows){let a=t.cals.get(e);a&&a.poll&&this._fetch(t,e,a)}}reloadAll(){for(let e of this.windows)for(let[t,a]of e.cals)a.poll&&this._fetch(e,t,a)}dispose(){for(let e of this.windows)for(let[t]of e.cals)this._drop(e,t);this.windows=[]}_covering(e,t){let a=null;for(let o of this.windows)o.start<=e&&o.end>=t&&(!a||o.end-o.start<a.end-a.start)&&(a=o);return a}_changed(){this.version++,this.onChange()}_syncWindow(e){for(let t of this.calendars)e.cals.has(t)||this._add(e,t);for(let t of[...e.cals.keys()])this.calendars.includes(t)||this._drop(e,t)}_add(e,t){let a={events:[],loaded:!1,error:null,unsub:null,poll:null};e.cals.set(t,a);let o=Qe(e.start),i=Qe(e.end);if(this.noSubscribe)return this._startPolling(e,t,a);a.unsub=this.api.subscribeEvents(t,o,i,r=>{e.cals.has(t)&&(r&&Array.isArray(r.events)?(a.events=r.events.map(l=>vo(t,l)),a.error=null):a.error="N\xE3o deu para ler os eventos agora",a.loaded=!0,this._changed())}).catch(r=>r&&r.code==="unknown_command"?(this.noSubscribe=!0,this._startPolling(e,t,a)):(a.loaded=!0,a.error=r&&r.message||"N\xE3o deu para ler este calend\xE1rio",this._changed(),null))}_startPolling(e,t,a){return this._fetch(e,t,a),a.poll=setInterval(()=>this._fetch(e,t,a),Yc),null}async _fetch(e,t,a){try{let o=await this.api.listEvents(t,Qe(e.start),Qe(e.end));if(!e.cals.has(t))return;a.events=(o.events||[]).map(i=>vo(t,i)),a.error=null}catch(o){a.error=o.message}a.loaded=!0,this._changed()}_drop(e,t){let a=e.cals.get(t);a&&(e.cals.delete(t),a.poll&&clearInterval(a.poll),a.unsub&&Promise.resolve(a.unsub).then(o=>typeof o=="function"&&o()).catch(()=>{}))}_gc(){if(this.windows.length<=Vr)return;let e=Date.now();this.windows.sort((o,i)=>i.used-o.used);let t=[],a=[];for(let o of this.windows)(t.length<Vr||e-o.used<Wc?t:a).push(o);this.windows=t;for(let o of a)for(let[i]of o.cals)this._drop(o,i)}};function ut(s,e){let t=X(e),a=H(t,1);return s.filter(o=>o.start<a&&o.end>t).map(o=>wo(o,t))}function xo(s,e=t=>t.start){let t=s&&s[0];if(!t)return[];let a=o=>Math.floor(+e(o)/6e4);return s.filter(o=>a(o)===a(t))}function Qc(s){return s.kind||s.todo||s.gerencia||s.movedDone?!1:(s.allDay?H(X(s.end),-1):X(new Date(s.end.getTime()-1)))>X(s.start)&&(s.allDay||s.end-s.start>=864e5)}function wo(s,e){if(!Qc(s))return s;let t=Y(e);return{...s,key:`${s.key}|${t}`,day:t}}function Yr(s,e){let t=X(e).getTime(),a=t+864e5,o=s.filter(d=>!d.allDay).map(d=>({e:d,s:Math.max(d.start.getTime(),t),t:Math.min(Math.max(d.end.getTime(),d.start.getTime()+30*6e4),a)})).sort((d,h)=>d.s-h.s||h.t-d.t),i=[],r=[],l=-1,c=()=>{let d=[];for(let h of r){let p=d.findIndex(m=>m<=h.s);p<0?(p=d.length,d.push(h.t)):d[p]=h.t,h.lane=p}for(let h of r)i.push({...h,lanes:d.length});r=[]};for(let d of o)r.length&&d.s>=l&&c(),r.push(d),l=Math.max(l,d.t);return r.length&&c(),i.map(d=>({event:d.e,top:(d.s-t)/36e5,height:(d.t-d.s)/36e5,lane:d.lane,lanes:d.lanes}))}var As=s=>s.replace(/\\([nN,;\\])/g,(e,t)=>t==="n"||t==="N"?`
`:t);function Kc(s){return s.replace(/\r\n/g,`
`).replace(/\n[ \t]/g,"").split(`
`)}function Gc(s){let e=-1,t=!1;for(let c=0;c<s.length;c++)if(s[c]==='"')t=!t;else if(s[c]===":"&&!t){e=c;break}if(e<0)return null;let a=s.slice(0,e),o=s.slice(e+1),[i,...r]=a.split(";"),l={};for(let c of r){let[d,h]=c.split("=");d&&(l[d.toUpperCase()]=(h||"").replace(/^"|"$/g,""))}return{name:i.toUpperCase(),params:l,value:o}}function Wr(s,e){try{let t=new Intl.DateTimeFormat("en-US",{timeZone:s,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}),a=Object.fromEntries(t.formatToParts(new Date(e)).map(i=>[i.type,i.value]));return Date.UTC(+a.year,+a.month-1,+a.day,+a.hour%24,+a.minute,+a.second)-e}catch{return null}}function Qr(s){let e=s.value.trim(),t=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(e);if(!t)return null;let[,a,o,i,r,l,c,d]=t;if(r==null||s.params.VALUE==="DATE")return{allDay:!0,date:new Date(+a,+o-1,+i)};if(d)return{allDay:!1,date:new Date(Date.UTC(+a,+o-1,+i,+r,+l,+(c||0)))};let h=s.params.TZID;if(h){let p=Date.UTC(+a,+o-1,+i,+r,+l,+(c||0)),m=Wr(h,p);if(m!=null){let f=p-m,g=Wr(h,f);return{allDay:!1,date:new Date(p-(g??m))}}}return{allDay:!1,date:new Date(+a,+o-1,+i,+r,+l,+(c||0))}}function Jc(s){let e=/^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(s.trim());if(!e)return null;let[,t,a,o,i,r,l]=e,c=((+a||0)*7*86400+(+o||0)*86400+(+i||0)*3600+(+r||0)*60+(+l||0))*1e3;return t==="-"?-c:c}function Kr(s){let e=[],t=null,a=0;for(let i of Kc(s)){if(/^BEGIN:VEVENT/i.test(i)){t={},a=0;continue}if(!t)continue;if(/^BEGIN:/i.test(i)){a++;continue}if(/^END:VEVENT/i.test(i)){e.push(t),t=null;continue}if(/^END:/i.test(i)){a--;continue}if(a>0)continue;let r=Gc(i);r&&(r.name==="SUMMARY"?t.summary=As(r.value):r.name==="DESCRIPTION"?t.description=As(r.value):r.name==="LOCATION"?t.location=As(r.value):r.name==="DTSTART"?t.dtstart=Qr(r):r.name==="DTEND"?t.dtend=Qr(r):r.name==="DURATION"?t.duration=Jc(r.value):r.name==="RRULE"?t.rrule=r.value.trim():r.name==="STATUS"?t.status=r.value.trim().toUpperCase():r.name==="RECURRENCE-ID"&&(t.recurrence=!0))}let o=[];for(let i of e){if(!i.dtstart||i.status==="CANCELLED"||i.recurrence)continue;let r=i.dtstart.date,l=i.dtend?i.dtend.date:i.duration!=null?new Date(r.getTime()+i.duration):null,c=i.dtstart.allDay,d={title:(i.summary||"").trim()||"Evento",date:Y(r),start:c?"":ae(r),end:"",end_date:"",location:(i.location||"").trim(),notes:(i.description||"").trim().slice(0,4e3),repeat:"",rrule:i.rrule&&/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/.test(i.rrule)?i.rrule:""};if(c){if(l){let h=new Date(l.getFullYear(),l.getMonth(),l.getDate()-1);h>r&&(d.end_date=Y(h))}}else l&&l>r&&(d.end=ae(l),Y(l)!==Y(r)&&(d.end_date=Y(l)));o.push(d)}return o}var aa=class{constructor(e){this.onLevel=e,this.chunks=[],this.length=0,this.rate=16e3}async start(){let e=navigator.mediaDevices;if(!e||!e.getUserMedia)throw Object.assign(new Error("no_api"),{name:"NoApi"});this.stream=await e.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});let t=window.AudioContext||window.webkitAudioContext;try{this.ctx=new t({sampleRate:16e3})}catch{this.ctx=new t}this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.rate=this.ctx.sampleRate,this.src=this.ctx.createMediaStreamSource(this.stream),this.node=this.ctx.createScriptProcessor(4096,1,1),this.node.onaudioprocess=a=>{let o=a.inputBuffer.getChannelData(0);this.chunks.push(new Float32Array(o)),this.length+=o.length;let i=0;for(let r=0;r<o.length;r+=4)i+=o[r]*o[r];this.onLevel&&this.onLevel(Math.min(1,Math.sqrt(i/(o.length/4))*5))},this.src.connect(this.node),this.node.connect(this.ctx.destination)}seconds(){return this.length/this.rate}stop(){this._close();let e=new Float32Array(this.length),t=0;for(let r of this.chunks)e.set(r,t),t+=r.length;this.chunks=[];let a=this.rate/16e3,o=Math.floor(e.length/a),i=new Int16Array(o);for(let r=0;r<o;r++){let l=Math.floor(r*a),c=Math.max(l+1,Math.min(e.length,Math.floor((r+1)*a))),d=0;for(let p=l;p<c;p++)d+=e[p];let h=Math.max(-1,Math.min(1,d/(c-l)));i[r]=h<0?h*32768:h*32767}return i}cancel(){this._close(),this.chunks=[],this.length=0}_close(){try{this.node&&(this.node.onaudioprocess=null),this.src&&this.src.disconnect(),this.node&&this.node.disconnect()}catch{}if(this.stream)for(let e of this.stream.getTracks())e.stop();this.ctx&&this.ctx.state!=="closed"&&this.ctx.close().catch(()=>{}),this.stream=null,this.node=null,this.src=null}};function $o(s){let e=s&&s.name||"";return e==="NotAllowedError"||e==="SecurityError"?"O microfone est\xE1 bloqueado. Permita o microfone para o Home Assistant (no navegador, no cadeado ao lado do endere\xE7o; no app do celular, nas permiss\xF5es do app Home Assistant) e tente de novo.":e==="NotFoundError"||e==="OverconstrainedError"?"N\xE3o achei um microfone neste aparelho.":e==="NotReadableError"?"O microfone est\xE1 sendo usado por outro app. Feche o outro e tente de novo.":e==="NoApi"?window.isSecureContext===!1?"Aqui, o microfone s\xF3 funciona num endere\xE7o seguro (https), como o do Home Assistant Cloud ou o seu endere\xE7o externo. Neste endere\xE7o (http), o celular e o navegador n\xE3o deixam usar o microfone, nem no app do Home Assistant.":"Este navegador n\xE3o deixa usar o microfone aqui.":`N\xE3o consegui abrir o microfone (${s&&s.message||e||"erro"}).`}var Xc=s=>n`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.package)}</svg>`,Gr="Todos os c\xF4modos",Zc="V\xE1rios c\xF4modos",ed="V\xE1rios equipamentos";function Jr(s=[],e=[]){let t=new Set((s||[]).filter(Boolean));return(e||[]).length>1&&e.every(a=>t.has(a))}var Aa=(s=[],e=[])=>Jr(s,e)?[Gr]:(s||[]).filter(Boolean);function oa(s=[],e=[],t=[]){let a=(s||[]).filter(Boolean),o=(e||[]).filter(Boolean);if(!a.length&&!o.length)return u;let i=(l,c,d=c)=>n`<span class="tag room" title=${d}>${Xc(l)}<span class="tt">${c}</span></span>`;if(o.length>1)return n`<span class="place-tags">${i("package",ed,o.join(", "))}</span>`;let r=Jr(a,t)?i("house",Gr,a.join(", ")):a.length>1?i("door-open",Zc,a.join(", ")):a.length?i("door-open",a[0]):u;return n`<span class="place-tags">${r}${o.length?i("package",o[0]):u}</span>`}var td=s=>n`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`;function Ut(s,e,t,a,o){if(!a)return u;let i=!!(s._folds&&s._folds[e]);return n`<button class="add-line done-fold off-fold" data-fold=${e} aria-expanded=${i?"true":"false"} @click=${()=>{s._folds={...s._folds||{},[e]:!i},s.requestUpdate()}}>${td(i?"chevron-down":"chevron-right")}<span>${t} (${a})</span></button>
    ${i?o():u}`}var Ss=s=>s&&typeof s._donosCal=="function"?s._donosCal():new Map;function bt(s,e){let t=typeof e=="string"?s&&s._cal?s._cal(e):null:e;return t?Ss(s).get(t.id)||t.name:typeof e=="string"?e:""}function xt(s,e,t=24,a="em"){let o=e&&Ss(s).get(e.id);return o?`para ${o}`:`${a} ${Z((e||{}).name||"",t)}`}function sa(s,e){let t=Ss(s),a=e.filter(o=>t.has(o.id));return{pessoas:a.length>0,lista:[...a,...e.filter(o=>!t.has(o.id))].map(o=>({c:o,label:t.get(o.id)||o.name}))}}var Xr="cronologia-rotinas-agrupar",Zr="cronologia-rotinas-agrupar-fechado",N=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Ie={"":{label:"Evento",icon:"calendar"},evento:{label:"Evento",icon:"calendar",verb:"Feito",done:"feito"},tarefa:{label:"Tarefa",icon:"list-checks",verb:"Concluir",done:"conclu\xEDda"},remedio:{label:"Rem\xE9dio",icon:"pill",verb:"Tomei",done:"tomado"},conta:{label:"Conta",icon:"receipt",verb:"Paguei",done:"paga"},rotina:{label:"Rotina",icon:"spray-can",verb:"Feito",done:"feito"},manutencao:{label:"Manuten\xE7\xE3o",icon:"wrench",verb:"Feito",done:"feita"}},en={remedio:"rem\xE9dios",conta:"contas",rotina:"rotinas",manutencao:"manuten\xE7\xF5es"},sn=["SU","MO","TU","WE","TH","FR","SA"],ad=["D","S","T","Q","Q","S","S"],od=[["1x ao dia",["08:00"]],["2x",["08:00","20:00"]],["3x",["08:00","14:00","20:00"]],["De 8 em 8 h",["06:00","14:00","22:00"]]],sd=[{n:1,unit:"meses"},{n:3,unit:"meses"},{n:6,unit:"meses"},{n:1,unit:"anos"}],id=s=>s.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),_o=s=>(s||"?").trim().charAt(0).toUpperCase(),tn=s=>s<60?`${s} min`:`${Math.floor(s/60)} h${s%60?` ${s%60} min`:""}`;function an(s,e,t){let a=ue(Q(s),e);return t?"paga":a<-1?`venceu h\xE1 ${a*-1} dias`:a===-1?"venceu ontem":a===0?"vence hoje":a===1?"vence amanh\xE3":`vence em ${a} dias`}function Ds(s,e){if(!s)return"";let t=ue(Q(s),e);return t<=0?"pagar hoje":t===1?"pagar amanh\xE3":`pagar ${xe(Q(s),e,{long:!1,cap:!1})}`}function rd(s,e,t=!1){return s&&e&&F(s)===F(e)?"Tomei":t&&s?`${s} tomou`:"Tomado"}function Ms(s){let e=Ee(s.equips,s.equip);return e.length?e.join(", "):Ee(s.rooms,s.room).join(", ")}function nd(s,e){return s.days<-1?`venceu h\xE1 ${-s.days} dias`:s.days===-1?"venceu ontem":s.days===0?"\xE9 hoje":s.days===1?"amanh\xE3":s.days<=60?`em ${s.days} dias`:`em ${$e(Q(s.due),e)}`}function ld(s,e){if(s.done&&s.done.part)return nn(s);if(s.done)return`${s.done.skipped?"pulada":`feito${s.done.frac?` ${Math.round(s.done.frac*100)}%`:""} por ${s.done.by||"algu\xE9m"}`} \xB7 volta ${s.next?xe(Q(s.next),e,{long:!1,cap:!1}):`em ${Ce(s.after)}`}`;let t=Re(s.period);return[s.late>0?s.late===1?"venceu ontem":`atrasada h\xE1 ${s.late} dias`:s.time||(t?t.when:"hoje"),s.part?rn(s):"",s.who,`volta ${Ce(s.after)} depois`].filter(Boolean).join(" \xB7 ")}var Ke=s=>Math.max(0,(s.points||0)-(s.part&&s.part.points||0)),cd=s=>s.done&&s.done.part?Math.round((s.points||0)*s.done.part.frac):s.done&&s.done.frac?Math.round((s.points||0)*s.done.frac):s.done&&s.done.parts?Math.max(0,(s.points||0)-s.done.parts.list.reduce((e,t)=>e+t.points,0)):s.points||0,rn=s=>`falta ${Math.round((1-s.part.done)*100)}%`;function nn(s){return`${Math.round((s.part&&s.part.done||s.done.part.frac)*100)}% feito${s.done.by?` por ${s.done.by}`:""} \xB7 o resto amanh\xE3`}function Da(s,e){if(s.after)return ld(s,e);if(s.done&&s.done.part)return nn(s);let t=Re(s.period);return[s.yesterday?"ficou de ontem":s.time||(t&&!s.done?t.when:""),!s.done&&s.part?rn(s):"",s.done?s.done.skipped?"pulada":`feito${s.done.frac?` ${Math.round(s.done.frac*100)}%`:""}${s.done.by?` por ${s.done.by}`:""}`:s.who].filter(Boolean).join(" \xB7 ")||"hoje"}var dd=s=>s.period||(s.time?ht(Number(String(s.time).slice(0,2))):""),ln=(s,e,t=null,a=null)=>{let i=2*Math.PI*15,r=Math.max(0,Math.min(1,s||0));return n`<span class="ring2 ${e}">
    <svg class="rg" viewBox="0 0 36 36" aria-hidden="true">
      <circle class="r-bg" cx="18" cy="18" r=${15}></circle>
      ${r>0?Gt`<circle class="r-fg" cx="18" cy="18" r=${15} stroke-dasharray=${`${(r*i).toFixed(2)} ${i.toFixed(2)}`}></circle>`:u}
    </svg>
    ${t!=null?n`<b class=${String(t).length>5?"longo":""}>${t}</b>`:a||u}
  </span>`},yo=(s,e,t=!1)=>ln(e?s/e:1,t?"bad":s>=e?"ok":"acc",`${s}/${e}`),Sa=(s,e)=>!s.done&&(!!s.yesterday||s.late>0||!!s.period&&mo(s.period,e)),cn=(s,e)=>Sa(s,e)?s.yesterday||s.late>0?2:1:0,Ma=(s,e,t=dd)=>s.map((a,o)=>[ho(t(a),e),o,a]).sort((a,o)=>a[0]-o[0]||a[1]-o[1]).map(a=>a[2]);function on(s,e){let t=Object.fromEntries(String(s||"").replace(/^RRULE:/,"").split(";").filter(Boolean).map(r=>r.split("="))),a={freq:"uma",byday:[e.getDay()],interval:3,dur:"sempre",until:Y(H(e,30)),days:7},o=Number(t.INTERVAL||1);t.FREQ==="DAILY"?Object.assign(a,o===1?{freq:"diario"}:o===2?{freq:"alternado"}:{freq:"intervalo",interval:o}):t.FREQ==="WEEKLY"?Object.assign(a,{freq:"semana",byday:t.BYDAY?t.BYDAY.split(",").map(r=>sn.indexOf(r.slice(-2))).filter(r=>r>=0):[e.getDay()]}):t.FREQ==="MONTHLY"?a.freq="mensal":t.FREQ==="YEARLY"&&(a.freq="anual");let i=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(t.UNTIL||"");if(i){let r=i[7]?new Date(Date.UTC(+i[1],+i[2]-1,+i[3],+i[4],+i[5],+i[6])):new Date(+i[1],+i[2]-1,+i[3]);Object.assign(a,{dur:"ate",until:Y(r)})}return a}var dn=s=>class extends s{_ix(){return this._home||{meds:[],routines:[],bills:[],maint:[],checks:{},people:[],caregivers:[],gerencia:{ligado:!1,contas:[]}}}_afterDoneOn(e){return e&&e.kind&&e.raw&&e.raw.start?Hr(e.raw,e.kind):""}_movedStale(e){let t=e&&e.kind;return!t||t.kind!=="rotina"||!t.after||e.rrule||!e.raw||!e.raw.start||this._afterDoneOn(e)?!1:Object.values(this._ix().checks||{}).some(a=>{let o=a&&a.moved;return!!o&&o.cal===e.cal&&o.start===e.raw.start&&(o.uid===e.uid||!!o.recreated&&o.summary===e.summary)})}_afterDone(e){let t=this._afterDoneOn(e);if(!t)return null;let a=this._ix().routines||[],o=a.find(i=>i.cal===e.cal&&i.uid===e.uid&&i.done)||a.find(i=>i.cal===e.cal&&i.summary===e.summary&&i.done);return o?{chk:o.done,key:o.key}:{chk:{at:null,by:"",day:t},key:null}}_partOfEvent(e){let t=e&&e.kind;if(!t||t.kind!=="rotina")return null;if(e.movedDone)return e.movedDone.item&&e.movedDone.item.part||null;let a=this._ix().routines||[],o=a.find(i=>i.key===e.key)||(t.after&&!e.rrule?a.find(i=>i.after&&i.cal===e.cal&&i.summary===e.summary):null);return o&&o.part||null}_checkOf(e){if(e.afterDue){let o=(this._ix().routines||[]).find(i=>i.after&&i.cal===e.cal&&i.summary===e.summary);return o&&o.done||null}if(e.gerencia)return e.gerencia.pago?{at:null,by:""}:null;if(e.todo)return e.todo.done?{at:null,by:""}:null;let t=this._ix().checks[e.key];if(t)return t;let a=this._afterDone(e);return a?a.chk:null}_careOn(){let e=this._ix().people||[];return((this._app("alerts",null)||{}).caregivers||[]).some(a=>e.some(o=>o.phone&&F(o.name)===F(a)))}_phoneOwner(e){let t=(this._ix().people||[]).find(a=>F(a.name)===F(e));return t&&t.reach?t.phone?t.name:t.care:""}_gerenciaEvents(e,t){let a=this._home&&this._home.gerencia;return!a||!a.ligado||this._app("gerencia_hidden",!1)?[]:((!this._gEvCache||this._gEvCache.g!==a)&&(this._gEvCache={g:a,list:(a.contas||[]).map(o=>{let i=Q(o.vencimento);return{key:`gerencia|${o.id}`,cal:"gerencia",uid:null,rid:null,rrule:null,summary:o.descricao,description:"",location:"",allDay:!0,start:i,end:H(i,1),raw:{},kind:{kind:"conta",value:o.valor},gerencia:o}})}),this._gEvCache.list.filter(o=>o.start<t&&o.end>e))}_movedDoneEvents(e,t){let a=this._ix(),o=Y(new Date(this._now)),i=[];for(let[r,l]of Object.entries(a.checks||{})){let c=l&&l.moved;if(!c||!c.day)continue;let d=l.skipped&&c.start?/T/.test(c.start)?Y(new Date(c.start)):String(c.start).slice(0,10):c.day,h=Q(d);if(!(h<t&&H(h,1)>e))continue;let p=c.day===o?(a.routines||[]).find($=>$.key===r):null,m=p&&p.summary||c.summary;if(!m)continue;let f=h,g=H(h,1),v=!0;if(/T/.test(c.start||"")){let $=new Date(c.start),_=new Date(c.end||c.start);f=new Date(h.getFullYear(),h.getMonth(),h.getDate(),$.getHours(),$.getMinutes()),g=new Date(f.getTime()+Math.max(15*6e4,_-$||0)),v=!1}i.push({key:r,cal:c.cal,uid:null,rid:null,rrule:null,summary:m,description:"",location:"",allDay:v,start:f,end:g,raw:{},kind:{kind:"rotina",points:p&&p.points||0,who:p&&p.who||""},movedDone:{item:p,by:l.by||"",day:d}})}return i}_afterDueEvents(e,t,a){let o=[];for(let i of a(H(e,-62),t)){let r=i.kind,l=this._afterDoneOn(i);if(!l||!r||!r.after)continue;let c=X(fo(Q(l),r.after));if(!(c<t&&H(c,1)>e)||Y(c)===Y(i.start))continue;let d=i.allDay?c:new Date(c.getFullYear(),c.getMonth(),c.getDate(),i.start.getHours(),i.start.getMinutes());o.push({...i,start:d,end:i.allDay?H(c,1):new Date(d.getTime()+Math.max(0,i.end-i.start)),afterDue:!0})}return o}_billsList(){let e=this._ix(),t=X(new Date(this._now)),a=Y(t),o=Y(H(t,8)),i=Y(H(t,-1)),r=[];for(let l of e.gerencia&&e.gerencia.contas||[]){let c=!l.pago,d=this._paidNow&&this._paidNow.has(l.id);if(c?!(l.atrasada||l.vencimento<=o):!d&&!(l.vencimento>=i&&l.vencimento<=o))continue;let h=c?this._pagarEm(l.id,a):null;r.push({id:l.id,source:"gerencia",title:l.descricao,value:l.valor,due:l.vencimento,paid:!!l.pago,overdue:c&&(l.atrasada||l.vencimento<a),sub:l.tipo==="fatura"?K(l.itens||0,"compra","compras"):l.categoria||"",...h?{plan:h}:{},c:l})}for(let l of e.bills||[]){let c=this._cal(l.cal);r.push({id:l.key,source:"cal",title:l.summary,value:l.value,due:l.due,paid:!!l.paid,overdue:l.overdue,sub:c?bt(this,c):"",item:l})}return r.sort((l,c)=>Number(l.paid)-Number(c.paid)||l.due.localeCompare(c.due)||l.title.localeCompare(c.title,"pt-BR"))}_pagarEm(e,t=Y(X(new Date(this._now)))){let a=(this._app("pagar_em",{})||{})[e];return a&&a>=t?a:null}async _pagarQuando(e,t){let a=Y(X(new Date(this._now))),o=this._app("pagar_em",{})||{},i=Object.fromEntries(Object.entries(o).filter(([,h])=>h>=a)),r=t==null?null:Y(H(X(new Date(this._now)),t)),l=i[e.id]||null;r&&l!==r?i[e.id]=r:delete i[e.id],await this._saveAppPrefs({pagar_em:Object.keys(i).length?i:null});let c=i[e.id]||null,d=c?c===a?"pagar hoje":"pagar amanh\xE3":"sem dia para pagar";this._showToast(`${Z(e.title||"",26)}: ${d}`,{label:"Desfazer",run:()=>{let h={...this._app("pagar_em",{})||{}};return l?h[e.id]=l:delete h[e.id],this._saveAppPrefs({pagar_em:Object.keys(h).length?h:null})}})}_eventOfItem(e){return vo(e.cal,{start:e.start,end:e.end,summary:e.summary,description:e.description,location:e.location,uid:e.uid,recurrence_id:e.rid,rrule:e.rrule})}_openIndexItem(e){this._openEvent(this._eventOfItem(e))}async _check(e,t){t==="remedio"&&(this._medsHold=!0);try{await this.api.setCheck(e.key,!0,t),this._haptic("success");let a=Ie[t];this._showToast(`${Z(e.summary,26)}: ${a.done}`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,t).catch(o=>this._showToast(o.message))})}catch(a){this._showToast(`N\xE3o consegui marcar: ${a.message}`)}}async _skip(e,t="rotina"){try{let a=await this.api.skipCheck(e.key);this._haptic("light");let o=a&&a.next?xe(Q(a.next),new Date(this._now),{long:!1,cap:!1}):"";this._showToast(`${Z(e.summary,24)}: ${t==="remedio"?"pulado":"pulada"}${o?`, volta ${o}`:""}`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,t).catch(()=>{})})}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}async _toTomorrow(e,t=!1){this._sheet&&await this._closeSheet();try{let a=e.rrule&&e.rid?e.rid:null,o=await(a?this.api.toTomorrow(e.cal,e.uid,t,a):t?this.api.toTomorrow(e.cal,e.uid,!0):this.api.toTomorrow(e.cal,e.uid));this._haptic("light"),this._showToast(`${Z(e.summary,24)}: fica para ${t?"hoje":"amanh\xE3"}`,o&&o.undo?{label:"Desfazer",run:()=>this.api.maintUndo(e.cal,e.uid).catch(i=>this._showToast(i.message))}:null)}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}_serieNoDia(e,t){let a=Y(t);return this._store.query(X(t),H(X(t),1)).some(o=>o.cal===e.cal&&o.uid===e.uid&&o.rid!==e.rid&&Y(o.start)===a)}async _undoCheck(e,t){try{await this.api.setCheck(e.key,!1,t),this._haptic("light"),this._showToast(`${Z(e.summary,26)}: desmarcado`,{label:"Refazer",run:()=>this.api.setCheck(e.key,!0,t).catch(()=>{})})}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}async _pay(e){if(e.source==="cal")return this._check(e.item,"conta");try{e.busy=!0,this.requestUpdate(),await this.api.payBill(e.id),(this._paidNow||(this._paidNow=new Set)).add(e.id),this._haptic("success"),this._showToast(`${Z(e.title,26)}: paga no GerencIA`,{label:"Desfazer",run:()=>this.api.unpayBill(e.id).catch(t=>this._showToast(t.message))})}catch(t){this._showToast(`O GerencIA n\xE3o deu baixa: ${t.message}`)}}async _unpay(e){if(e.source==="cal")return this._undoCheck(e.item,"conta");try{await this.api.unpayBill(e.id),this._showToast(`${Z(e.title,26)}: volta para a pagar`)}catch(t){this._showToast(`N\xE3o consegui: ${t.message}`)}}async _testAlert(e,t=!1){try{await this.api.testAlert(e),this._showToast(`Aviso de teste enviado para ${t?"o seu celular":`o celular de ${this._phoneOwner(e)||e}`}. Toque em Tomei nele para conferir o bot\xE3o.`)}catch(a){this._showToast(`N\xE3o foi: ${a.message}`)}}_goAlerts(){this._go("/mais/avisos").then(()=>this.updateComplete.then(()=>{let e=this.renderRoot.querySelector("#avisos");e&&e.scrollIntoView({block:"start"})}))}_ring(e,t,a=null,o=null){return ln(e,t,a,o)}_kindIcon(e){let t=Ie[e.kind?e.kind.kind:""]||Ie[""];return n`<span class="kind-ic">${N(t.icon)}</span>`}_renderMedsPanel(){let e=this._ix().meds||[];if(!e.length)return u;let t=e.filter(_=>_.state!=="pulado"),a=t.filter(_=>_.taken).length,o=e.filter(_=>_.state==="atrasado"),i=[];for(let _ of e){let b=_.who||"",S=i.find(M=>F(M.who)===F(b));S||i.push(S={who:b,list:[],phone:!1}),S.list.push(_),_.alert&&_.phone&&(S.phone=!0)}let r=a===t.length,l=e.filter(_=>_.taken).length;!l&&this._medsDoneN&&(this._medsDoneOpen=!1),this._medsDoneN=l;let c=!!(this._fullOn&&this._fullOn()),d=_=>!c||_.allDay||_.state!=="depois"||new Date(_.start).getTime()-this._now<=36e5,h=!c&&!!this._medsDoneOpen,p=_=>_.list.filter(b=>!b.taken),m=_=>p(_).filter(d),f=_=>(this._ix().people||[]).some(b=>b.pet&&F(b.name)===F(_)),g=i.filter(_=>m(_).length),v=h?i.filter(_=>_.list.some(b=>b.taken)):[];if(c&&!g.length)return u;let $=_=>i.length>1||_.who?n`<div class="meds-who"><span class="avatar">${f(_.who)?N("paw-print"):_o(_.who)}</span><b>${_.who||"Sem pessoa"}</b>${_.list.some(b=>b.state!=="pulado")?n`<small>${_.list.filter(b=>b.state==="tomado").length} de ${_.list.filter(b=>b.state!=="pulado").length}</small>`:u}${_.phone?n`<span class="who-bell" title="Aviso no celular de ${this._phoneOwner(_.who)}">${N("bell-ring")}</span>`:u}</div>`:u;return n`<div class="panel meds ${o.length?"alert":""} ${r?"all":""}" id="remedios-hoje">
        <div class="meds-head">
          <span class="meds-ic">${N("pill")}</span>
          <div class="meds-tt"><div class="overline">Remédios de hoje</div><b>${r?a?"Tudo tomado":"Doses puladas":`${a} de ${t.length} ${t.length===1?"tomado":"tomados"}`}</b></div>
          ${this._ring(t.length?a/t.length:1,o.length?"bad":r?"ok":"acc",`${a}/${t.length}`)}
        </div>
        ${o.length?n`<div class="meds-alert" role="alert">${N("triangle-alert")}<span>${o.length===1?n`<b>${o[0].summary}</b>${o[0].who?` de ${o[0].who}`:""} está atrasado ${tn(o[0].late_min)}`:n`<b>${o.length} doses atrasadas</b>: ${o.map(_=>_.summary).join(", ")}`}</span></div>`:u}
        ${g.map(_=>n`${$(_)}${ve(m(_),b=>b.key,b=>this._renderDose(b))}`)}
        ${l&&!c?n`<button class="add-line done-fold" aria-expanded=${h?"true":"false"} @click=${()=>(this._medsDoneOpen=!h,this.requestUpdate())}>
              ${N(h?"chevron-down":"chevron-right")}<span>Tomados (${l})</span>
            </button>
            ${v.length?n`<div class="meds-tomados">${v.map(_=>n`${$(_)}${ve(_.list.filter(b=>b.taken),b=>b.key,b=>this._renderDose(b))}`)}</div>`:u}`:u}
        ${c?u:this._alertsHint(e)}
      </div>`}_doseVerb(e,t=!1){return rd(e,this._me?this._me():"",t)}_renderDose(e){let t=e.state,a=[e.dose?`Dose: ${e.dose}`:"",t==="tomado"?`tomou \xE0s ${ae(new Date(e.taken.at))}${e.taken.by&&F(e.taken.by)!==F(e.who)?` \xB7 ${e.taken.by}`:""}`:t==="pulado"?"pulado":t==="atrasado"?`atrasado ${tn(e.late_min)}`:t==="agora"?"hora de tomar":""].filter(Boolean).join(" \xB7 ");return n`<div class="dose ${t}">
        <button class="dose-main" @click=${()=>this._openIndexItem(e)}>
          <span class="dose-time">${e.time||"dia"}</span>
          <span class="dose-tx"><b>${e.summary}</b>${a?n`<small>${a}</small>`:u}</span>
        </button>
        ${t==="tomado"||t==="pulado"?n`<button class="dose-done ${t==="pulado"?"skipped":""}" @click=${()=>this._undoCheck(e,"remedio")} aria-label="Desmarcar ${e.summary}">${N(t==="pulado"?"skip-forward":"check")}</button>`:n`<button class="dose-btn ${t}" aria-label="${this._doseVerb(e.who,!0)}: ${e.summary}" @click=${()=>this._check(e,"remedio")}>${N("check")}${this._doseVerb(e.who)}</button>`}
      </div>`}_alertsHint(e){if((this._app("alerts",null)||{}).meds===!1||!e.some(c=>c.alert))return u;let a=[...new Set(e.filter(c=>c.alert&&!c.phone&&c.who).map(c=>c.who))],o=this._careOn(),i=[...new Set(e.filter(c=>c.alert&&c.phone).map(c=>this._phoneOwner(c.who)||c.who))];if(!(!o&&(a.length>0||!i.length)))return u;let l=a.length?`Sem celular para ${a.join(", ")}: escolha quem cuida`:"Escolha quem cuida";return n`<button class="panel-foot warn" @click=${()=>this._goAlerts()}>${N("bell-ring")}<span>${l}</span>${N("chevron-right")}</button>`}_renderBillsPanel(){let e=this._billsList();if(!e.length)return u;let t=new Date(this._now),a=e.filter(c=>!c.paid),o=a.filter(c=>c.overdue),i=a.reduce((c,d)=>c+(d.value||0),0),r=e,l=this._ix().gerencia||{};return n`<div class="panel bills ${o.length?"alert":""}" id="contas">
        <div class="bills-head">
          <span class="sec-ic ${o.length?"late":"gold"}">${N("receipt")}</span>
          <span class="overline">Contas a pagar</span>
          ${a.length?n`<span class="bills-sum"><b>${St(i,!1)}</b><small>${o.length?`${K(o.length,"atrasada","atrasadas")}`:"pr\xF3ximos 8 dias"}</small></span>`:n`<span class="bills-sum"><small>tudo pago</small></span>`}
        </div>
        ${ve(r,c=>c.id,c=>{let d=Q(c.due),h=ue(d,t)===0;return n`<div class="bill ${c.paid?"paid":c.overdue?"late":h?"today":""}">
            <button class="bill-main" @click=${()=>c.source==="gerencia"?this._openSheet("bill",{b:c}):this._openIndexItem(c.item)}>
              <span class="bill-due"><b>${d.getDate()}</b><small>${oo[d.getMonth()]}</small></span>
              <span class="bill-tx"><b>${c.title}</b><small>${c.value!=null?n`<span class="bill-val">${St(c.value)}</span> · `:u}${[an(c.due,t,c.paid),Ds(c.plan,t),c.sub].filter(Boolean).join(" \xB7 ")}</small></span>
            </button>
            ${c.paid?n`<button class="dose-done" @click=${()=>this._unpay(c)} aria-label="Desfazer pagamento de ${c.title}">${N("check")}</button>`:n`<button class="dose-btn ${c.overdue?"atrasado":h?"agora":""}" ?disabled=${c.busy} @click=${()=>this._pay(c)}>${N("check")}Paguei</button>`}
          </div>`})}
        ${l.ligado?n`<div class="panel-foot plain">${N("wallet")}<span>${l.erro?`GerencIA: ${l.erro}`:"Contas do GerencIA: o Paguei daqui d\xE1 baixa l\xE1"}</span></div>`:u}
      </div>`}_renderGerenciaAvisos(){let e=this._ix().gerencia||{},t=e.ligado&&!e.erro&&Array.isArray(e.avisos)?e.avisos:[];if(!t.length)return u;let a={email:"mail",whatsapp:"message-circle",senha:"lock",erro:"circle-alert",venceu:"triangle-alert",vence:"calendar",valores:"clock",indices:"trending-up",beneficio:"gift",beneficio_para:"triangle-alert"},o=["erro","venceu","beneficio_para"],i=r=>{let l=r.valor!=null?n`<span class="gav-n">${St(r.valor,!1)}</span>`:r.dias!=null?n`<span class="gav-n late">${r.dias}<small>${r.dias===1?"dia":"dias"}</small></span>`:r.n?n`<span class="gav-n">${r.n}</span>`:u,c=n`<span class="bill-due gav-ic">${N(a[r.tipo]||"info")}</span><span class="bill-tx"><b>${r.titulo}</b><small>${r.texto}</small></span>${l}${e.painel?N("chevron-right","gav-chev"):u}`,d=`bill gav ${o.includes(r.tipo)?"alerta":""}`;return e.painel?n`<a class=${d} href=${e.painel+(r.caminho||"")} target="_top">${c}</a>`:n`<div class=${d}>${c}</div>`};return n`<div class="panel gavisos" id="gerencia-avisos">
        ${this._panelHead("triangle-alert","gold","Avisos do GerencIA",String(t.length))}
        ${ve(t,r=>r.id,i)}
      </div>`}_renderHomePanel(){if(this._awayNow&&this._awayNow())return u;let e=this._ix(),t=e.routines||[],a=t.length&&t.every(p=>p.done)&&!this._choresHold?[]:t,o=(e.maint||[]).filter(p=>p.state!=="ok"),i=(e.maint||[]).length;if(!a.length&&!o.length)return u;let r=a.filter(p=>p.done).length,l=new Date(this._now),c=Ma(a.filter(p=>!p.done),l),d=a.filter(p=>p.done),h=p=>this._choreRow(p,l);return n`<div class="panel chores" id="casa">
        ${a.length?n`${this._panelHead("spray-can","ok","Rotina da casa","",{anel:[r,a.length,a.some(p=>Sa(p,l))]})}
              ${c.length?this._renderPartPick():u}
              ${ve(c,p=>p.key,h)}
              ${c.length?u:n`<p class="empty-line all-done">${N("circle-check")}Tudo feito hoje.</p>`}
              ${d.length?n`<button class="add-line done-fold" aria-expanded=${this._choresDoneOpen?"true":"false"} @click=${()=>(this._choresDoneOpen=!this._choresDoneOpen,this.requestUpdate())}>
                      ${N(this._choresDoneOpen?"chevron-down":"chevron-right")}<span>Concluídas (${d.length})</span>
                    </button>
                    ${this._choresDoneOpen?ve(d,p=>p.key,h):u}`:u}`:u}
        ${o.length?n`${this._panelHead("wrench","gold","Manuten\xE7\xE3o da casa","",{cls:a.length?"sub":""})}
              ${ve(o,p=>p.key,p=>this._renderMaintRow(p))}`:u}
        ${i?n`<button class="add-line" @click=${()=>this._openSheet("maint",{})}>${N("wrench")}Todas as manutenções (${i})</button>`:u}
      </div>`}_choreRow(e,t){return n`<div class="chore ${e.done?"done":""} ${e.done&&e.done.skipped?"skipped":""}">
        ${this._renderChk(e)}
        <button class="chore-tx" @click=${()=>this._openIndexItem(e)}><b>${e.summary}</b><small class=${Sa(e,t)?"late":""}>${!e.done&&this._pickWho()&&e.points>0?n`<span class="pts-inline">+${Ke(e)}</span> · `:u}${Da(e,t)}</small></button>
        ${!e.done&&this._pickWho()?this._renderQuickWho(e.summary,Ke(e),a=>this._markDone(e,"rotina",a)):e.points>0&&this._scoreOn()?e.done?this._renderWon(this._pointsWho(e.done.part?e.done.part.entry:e.key,e.done.by),cd(e)):n`<span class="pts">+${Ke(e)}</span>`:u}
      </div>`}_renderMaintRow(e){let t=new Date(this._now),a=e.state==="vencida"?"bad":e.state==="perto"?"warn":"ok";return n`<div class="maint ${e.state}">
        <button class="maint-main" @click=${()=>this._openIndexItem(e)}>
          ${this._ring(e.progress,a,null,N("wrench"))}
          <span class="maint-tx"><b>${e.summary}</b><small>${nd(e,t)} · a cada ${Ce(e.every)}${e.who?` \xB7 ${e.who}`:""}${e.points>0&&this._scoreOn()?` \xB7 +${e.points}`:""}</small>${oa(Ee(e.rooms,e.room),Ee(e.equips,e.equip))}</span>
        </button>
        ${e.canMove?this._pickWho()?this._renderQuickWho(e.summary,e.points||0,o=>this._maintDone(e,o)):n`<button class="dose-btn ${e.state==="vencida"?"atrasado":e.state==="perto"?"agora":"later"}" @click=${()=>this._maintDone(e)}>${N("check")}Feito</button>`:u}
      </div>`}_renderMaintSheet(){let e=this._ix().maint||[];return n`${this._sheetHead("Manuten\xE7\xE3o da casa")}
                <div class="maint-list">${e.length?ve(e,t=>t.key,t=>this._renderMaintRow(t)):n`<p class="empty-line">Nenhuma manutenção ainda.</p>`}</div>
        <div class="sheet-actions"><button class="btn nova" @click=${()=>this._openKindForm({kind:"manutencao"})}>${N("plus")}Nova manutenção</button></div>`}_catalogCount(){let e=new Set;for(let t of this._ix().catalog||[])e.add(t.kind==="remedio"?`${t.cal}|${F(t.summary)}|${F(t.who)}|${F(t.dose)}`:`${t.key}`);return e.size}_renderCatalog(){let e=new Date(this._now),t=this._ix().catalog||[],a=this._roomNamesAll(),o=(this._catQ||"").trim(),i=F(o),r=i?t.filter(D=>F(`${D.summary} ${D.who} ${D.dose} ${D.location} ${Ee(D.rooms,D.room).join(" ")} ${Ee(D.equips,D.equip).join(" ")}`).includes(i)):t,l=D=>D?D.charAt(0).toLowerCase()+D.slice(1):"",c=D=>/FREQ=DAILY/.test(D.rrule||"")&&!/INTERVAL=([2-9]|\d\d)/.test(D.rrule||""),d=D=>D.kind==="manutencao"?`a cada ${Ce(D.every)}`:D.after?`volta ${Ce(D.after)} depois de feita`:D.rrule?l(nt(D.rrule)):"uma vez",h=this._awayNow()?this._away():null,p=D=>!!h&&(D.kind==="rotina"||D.kind==="manutencao")&&(D.late||D.next<=h.to),m=D=>{let U=ue(Q(D.next),e);if(p(D))return null;if(D.late||U<0){let ce=D.kind==="rotina"?"atrasada":"venceu";return{text:U===-1?`${ce} ontem`:`${ce} h\xE1 ${-U} dias`,late:!0}}return c(D)&&U<=1?null:{text:`${D.kind==="conta"?"vence":(D.kind==="manutencao","pr\xF3xima")} ${xe(Q(D.next),e,{long:!1,cap:!1})}`}},f=D=>D.points>0&&this._scoreOn()?n`<span class="pts-inline">+${D.points}</span>`:"",g=[];for(let D of r.filter(U=>U.kind==="remedio")){let U=`${D.cal}|${F(D.summary)}|${F(D.who)}|${F(D.dose)}`,G=g.find(ce=>ce.id===U);G?(D.time&&!G.times.includes(D.time)&&G.times.push(D.time),(D.next<G.first.next||D.next===G.first.next&&D.time<G.first.time)&&(G.first=D),G.keys.push(D.key)):g.push({id:U,first:D,times:D.time?[D.time]:[],keys:[D.key]})}let v=this._cselOn(),$=new Map,_=(D,U,G=null,ce=u,se=D.key,be=[D.key])=>{$.set(se,{kind:D.kind,keys:be,c:D});let ze=v&&this._csel.ids.has(se),lt=v&&!!this._csel.kind&&this._csel.kind!==D.kind,ot=!v&&D.uid&&this._canEdit(D.cal)?n`<button type="button" class="icon-btn cat-edit" aria-label="Editar ${D.summary}" title="Editar" @click=${()=>this._openForm({ev:this._eventOfItem(D)})}>${N("pencil")}</button>`:u;return n`<div class="cat-linha"><button class="row cat-row ${ze?"sel-on":""} ${lt?"fora":""}" style=${re(this._colorOfEvent(D),this._dark)} ?disabled=${lt} aria-pressed=${v?ze?"true":"false":u}
          @click=${()=>v?this._cselToggle(D.kind,se):this._openIndexItem(D)}
          @contextmenu=${Ne=>{v||(Ne.preventDefault(),this._cselStart(D.kind,se))}}>
        ${v?n`<span class="cat-mark" aria-hidden="true">${N("check")}</span>`:u}
        <span class="tile" aria-hidden="true">${N(Ie[D.kind].icon)}</span>
        <span class="grow"><div class="label">${D.summary}</div><div class="hint">${U}${G?n`${U?" \xB7 ":""}<span class=${G.late?"late":""}>${G.text}</span>`:u}</div>${ce}</span>
      </button>${ot}</div>`},b=(D,U,G=u)=>{let ce=U.filter(Boolean);return _(D,ce.length?ce.map((se,be)=>n`${be?" \xB7 ":""}${se}`):"",m(D),G)},S=[{kind:"rotina",ic:"spray-can",tone:"ok",title:"Rotina da casa",add:"Nova rotina",none:"Nenhuma rotina cadastrada."},{kind:"remedio",ic:"pill",tone:"accent",title:"Rem\xE9dios",add:"Novo rem\xE9dio",none:"Nenhum rem\xE9dio cadastrado."},{kind:"manutencao",ic:"wrench",tone:"gold",title:"Manuten\xE7\xE3o da casa",add:"Nova manuten\xE7\xE3o",none:"Nenhuma manuten\xE7\xE3o cadastrada."},{kind:"conta",ic:"receipt",tone:"violet",title:"Contas a pagar",add:"Nova conta",none:"Nenhuma conta cadastrada aqui."}],M=(D,U)=>D.kind==="remedio"?g.filter(({first:G})=>U.includes(G)).map(({id:G,first:ce,times:se,keys:be})=>{let ze=se.toSorted();return _(ce,[ce.dose,ce.who,ze.length?ze.join(", "):"",d(ce),ce.alert===!1?"sem aviso":""].filter(Boolean).join(" \xB7 "),null,u,G,be)}):D.kind==="rotina"?U.map(G=>b(G,[G.who,d(G),G.time||(Re(G.period)||{}).when,f(G)],oa(Ee(G.rooms,G.room),Ee(G.equips,G.equip),a))):D.kind==="manutencao"?U.map(G=>b(G,[d(G),G.who,f(G)],oa(Ee(G.rooms,G.room),Ee(G.equips,G.equip),a))):U.map(G=>b(G,[G.value!=null?St(G.value):"",d(G)])),k=S.map(D=>{let U=r.filter(ce=>ce.kind===D.kind),G=U.filter(p);return{sec:D,list:U,off:G,rows:M(D,U.filter(ce=>!p(ce)))}}),w=[...new Set([...a,...t.flatMap(D=>Ee(D.rooms,D.room))])],z=[["tipo","Tipo","layers"],["quem","Quem faz","user-round"],...w.length?[["comodo","C\xF4modo","door-open"]]:[],["freq","Frequ\xEAncia","repeat"]],O=(()=>{try{return JSON.parse(localStorage.getItem(Xr)||'"tipo"')}catch{return"tipo"}})(),P=z.some(([D])=>D===O)?O:"tipo",y=(()=>{try{return localStorage.getItem(Zr)==="true"}catch{return!1}})(),x=(D,U)=>{try{localStorage.setItem(D,JSON.stringify(U))}catch{}this.requestUpdate()},A=D=>{let U=/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/.exec(D.rrule||""),G=+((/INTERVAL=(\d+)/.exec(D.rrule||"")||[])[1]||1);if(U)return{DAILY:1,WEEKLY:7,MONTHLY:30,YEARLY:365}[U[1]]*G;let ce=D.kind==="manutencao"?D.every:D.after;return ce&&Vt[ce.unit]?Vt[ce.unit][0]*ce.n:0},C=[["dia","Todo dia","sunrise"],["semana","At\xE9 uma semana","calendar-days"],["mes","At\xE9 um m\xEAs","calendar-range"],["mais","Mais de um m\xEAs","calendar-clock"],["uma","Uma vez","calendar-check"]],I=D=>{let U=A(D);return U?U<=1?"dia":U<=7?"semana":U<=31?"mes":"mais":"uma"},R=()=>{let D=r.filter(se=>!p(se)),U,G;P==="quem"?(U=[...[...new Set(D.map(be=>(be.who||"").trim()).filter(Boolean))].sort((be,ze)=>be.localeCompare(ze,"pt-BR")).map(be=>[be,be,"user-round"]),["","Sem quem faz","users"]],G=be=>[(be.who||"").trim()]):P==="comodo"?(U=[...w.map(se=>[se,se,"door-open"]),["","Sem c\xF4modo","house"]],G=se=>{let be=Ee(se.rooms,se.room);return be.length?be:[""]}):(U=C,G=se=>[I(se)]);let ce=new Map(U.map(([se])=>[se,[]]));for(let se of D)for(let be of G(se))ce.has(be)&&ce.get(be).push(se);return U.map(([se,be,ze])=>{let lt=ce.get(se);return{k:se,nome:be,ic:ze,rows:S.flatMap(ot=>M(ot,lt.filter(Ne=>Ne.kind===ot.kind)))}}).filter(se=>se.rows.length)},ee=r.filter(p),me=(z.find(([D])=>D===P)||z[0])[1],ge=v?u:n`<div class="panel alto-lista"><div class="agrupar ${y?"fechado":""}">
            <button type="button" class="agrupar-l" id="cat-agrupar" tabindex="-1" aria-expanded=${y?"false":"true"} @click=${()=>x(Zr,!y)}>${N("layers","lbl-ic")}<span>Agrupar por</span>${y?n`<span class="agrupar-val">· ${me}</span>`:u}${N("chevron-down","seta")}</button>
            ${y?u:n`<div class="seg agrupar-seg" role="radiogroup" aria-labelledby="cat-agrupar" style="--n:${z.length}">
              ${z.map(([D,U,G])=>n`<button type="button" class=${P===D?"on":""} role="radio" aria-checked=${P===D?"true":"false"} @click=${()=>x(Xr,D)}>${N(G)}<span>${U}</span></button>`)}
            </div>`}
          </div></div>`;this._cselRows=$;let he=this._catalogCount(),j=(v?[...this._csel.ids].filter(D=>$.has(D)):[]).length,B=v&&this._csel.kind?[...$].filter(([,D])=>D.kind===this._csel.kind).map(([D])=>D):[],J=B.length>0&&B.every(D=>this._csel.ids.has(D)),fe=r.filter(D=>D.kind!=="remedio").length+g.length,q=v?n`<div class="res-head sel-head">
            <button class="icon-btn" @click=${()=>this._cselEnd()} aria-label="Cancelar seleção">${N("x")}</button>
            <b class="res-n">${j?`${j} ${j===1?"selecionado":"selecionados"}`:"Toque nos cadastros"}</b>
            ${this._csel.kind?n`<button class="text-btn" @click=${()=>this._cselAll(J?[]:B)}>${N(J?"x":"list-checks")}${J?"Nenhum":"Todos"}</button>`:u}
          </div>`:he&&r.length?n`<div class="res-head"><span class="res-n">${K(fe,"cadastro","cadastros")}</span><button class="text-btn sel-start" @click=${()=>this._cselStart()}>${N("list-checks")}Selecionar</button></div>`:u,te=v?this._csel.kind:"";return n`
        ${""}
        <div class="busca-linha cat-busca">
        <label class="search-box cat-search">
          ${N("search")}
          <input type="search" placeholder="Procurar" .value=${o} @input=${D=>(this._catQ=D.target.value,this.requestUpdate())} enterkeyhint="search" aria-label="Procurar nas rotinas, remédios e manutenções" />
          ${o?n`<button class="icon-btn" style="width:40px;height:40px" @click=${()=>(this._catQ="",this.requestUpdate())} aria-label="Limpar">${N("x")}</button>`:u}
        </label>
        ${v?u:n`<button type="button" class="dobrar-tudo" data-cabecas=".panel.cat-sec > .fold-head" data-escopo=".page" data-min="1" hidden></button>`}
        </div>
        ${i&&!r.length?n`<div class="panel"><div class="empty"><div class="em-icon">${N("search")}</div><h3>Nada encontrado</h3><p>Nenhum cadastro com “${Z(o,30)}”.</p></div></div>`:u}
        ${he&&r.length?ge:u}
        ${q}
        ${P!=="tipo"?n`${R().map(D=>n`<div class="panel cat-sec cat-grp" data-card="agrupar-${P}-${D.k||"sem"}">
                ${this._panelHead(D.ic,"accent",D.nome,String(D.rows.length))}
                ${D.rows}
              </div>`)}
              ${ee.length?n`<div class="panel cat-sec cat-grp">${Ut(this,"cat-pausadas","Pausadas",ee.length,()=>S.flatMap(D=>M(D,ee.filter(U=>U.kind===D.kind))))}</div>`:u}
`:u}
        ${P!=="tipo"?u:k.map(({sec:D,list:U,off:G,rows:ce})=>{let se=ce.length+G.length;return i&&!se?u:n`<div class="panel cat-sec" id="cat-${D.kind}">
            ${this._panelHead(D.ic,D.tone,D.title,se?String(se):"")}
            ${ce.length?ce:G.length?u:n`<p class="empty-line">${D.none}</p>`}
            ${Ut(this,`cat-${D.kind}`,"Pausadas",G.length,()=>M(D,G))}
            ${""}
          </div>`})}
        ${v?n`<div class="sel-bar ${te&&te!=="conta"?"two":""}">
              <button class="btn outline danger sel-apagar" ?disabled=${!j} @click=${()=>this._cselDelete()}>${N("trash")}Apagar</button>
              ${te&&te!=="conta"?n`<button class="btn primary sel-alterar" ?disabled=${!j} @click=${()=>this._cselAlter()}>${N("pencil")}${j?`Alterar ${j}`:"Alterar"}</button>`:u}
            </div>`:u}
      `}_cselOn(){return!!(this._csel&&this._csel.path===this._path)}_cselStart(e="",t=""){this._csel={path:this._path,kind:e,ids:new Set(t?[t]:[])},this._haptic("light");try{history.state&&history.state.rvSel||history.pushState({...history.state||{},rvSel:!0},"")}catch{}this.requestUpdate()}_cselToggle(e,t){let a=new Set(this._csel.ids);a.has(t)?a.delete(t):a.add(t),this._csel={...this._csel,ids:a,kind:a.size?this._csel.kind||e:""},this.requestUpdate()}_cselAll(e){this._csel={...this._csel,ids:new Set(e),kind:e.length?this._csel.kind:""},this.requestUpdate()}_cselEnd(){return this._csel=null,this.requestUpdate(),this._popEntry("rvSel")}_cselPicked(){if(!this._cselOn())return[];let e=this._cselRows||new Map;return[...this._csel.ids].map(t=>e.get(t)).filter(Boolean)}_cselAlter(){let e=this._cselPicked();e.length&&this._openSheet("catbulk",{kind:e[0].kind,quem:void 0,pontos:void 0,comodos:void 0,saving:!1})}_renderCatBulkSheet(){let e=this._form,a=this._cselPicked().length;if(!e||!a)return u;let o=Ie[e.kind],i=e.kind==="rotina"||e.kind==="manutencao",l=(this._ix().people||[]).filter(v=>e.kind==="remedio"||!v.pet),c=(v,$)=>n`<button class="pick keep ${v?"on":""}" aria-pressed=${v?"true":"false"} @click=${$}>${N("lock")}<span>Manter</span></button>`,d=this._roomNamesAll(),h=e.comodos||[],p=d.length>1&&d.every(v=>h.some($=>F($)===F(v))),m=v=>this._setForm({comodos:h.some($=>F($)===F(v))?h.filter($=>F($)!==F(v)):[...h,v]}),f=e.quem!==void 0||e.pontos!==void 0||e.comodos!==void 0,g=`${a} ${a===1?o.label.toLowerCase():en[e.kind]}`;return n`${this._sheetHead(`Alterar ${g}`,null,"pencil")}
        <div class="field" data-f="quem">
          <span class="flabel">${N("user-round","lbl-ic")}${e.kind==="remedio"?"Quem toma":"Quem faz"}</span>
          <div class="chip-row">
            ${c(e.quem===void 0,()=>this._setForm({quem:void 0}))}
            ${i?n`<button class="pick ${e.quem===""?"on":""}" @click=${()=>this._setForm({quem:""})}>${N("x")}<span>Ninguém</span></button>`:u}
            ${l.map(v=>n`<button class="pick person ${e.quem===v.name?"on":""}" @click=${()=>this._setForm({quem:v.name})}><span class="avatar sm">${v.pet?N("paw-print"):_o(v.name)}</span><span>${v.name}</span></button>`)}
          </div>
        </div>
        ${i&&this._scoreOn()?n`<div class="field" data-f="pontos">
              <span class="flabel">${N("trophy","lbl-ic")}Pontos para quem fizer</span>
              <div class="chip-row c4 pts-row">
                ${c(e.pontos===void 0,()=>this._setForm({pontos:void 0}))}
                ${[0,5,10,20,30,50].map(v=>n`<button class="pick ${e.pontos===v?"on":""}" @click=${()=>this._setForm({pontos:v})}>${N(v?"trophy":"x")}<span>${v?`+${v}`:"Sem pontos"}</span></button>`)}
              </div>
            </div>`:u}
        ${i&&d.length?n`<div class="field" data-f="comodos">
              <span class="flabel">${N("door-open","lbl-ic")}Cômodos</span>
              <div class="chip-row">
                ${c(e.comodos===void 0,()=>this._setForm({comodos:void 0}))}
                <button class="pick ${e.comodos!==void 0&&!h.length?"on":""}" @click=${()=>this._setForm({comodos:[]})}>${N("x")}<span>Nenhum</span></button>
                ${d.length>1?n`<button class="pick ${p?"on":""}" @click=${()=>this._setForm({comodos:p?[]:[...d]})}>${N("house")}<span>Todos</span></button>`:u}
                ${d.map(v=>{let $=e.comodos!==void 0&&h.some(_=>F(_)===F(v));return n`<button class="pick ${$?"on":""}" aria-pressed=${$?"true":"false"} @click=${()=>m(v)}>${N("door-open")}<span>${Z(v,22)}</span></button>`})}
              </div>
            </div>`:u}
        <div class="sheet-actions two">
          <button class="btn primary" ?disabled=${!f||e.saving} @click=${()=>this._cselSave()}>${N("check")}${e.saving?"Salvando\u2026":"Salvar"}</button>
        </div>`}async _cselSave(){let e=this._form,t=this._cselPicked(),a={};e.quem!==void 0&&(a.quem=e.quem),e.pontos!==void 0&&(a.pontos=e.pontos),e.comodos!==void 0&&(a.comodos=e.comodos);let o=t.flatMap(i=>i.keys.map(r=>({id:r,campos:a})));if(!(!o.length||!Object.keys(a).length)){this._setForm({saving:!0});try{let i=await this.api.catalogBulk("alterar",o);await this._closeSheet(),await this._cselEnd(),this._haptic("success");for(let r of new Set(t.map(l=>l.c.cal)))this._store.refresh(r);this._cselToast(i,`${K(t.length,"cadastro alterado","cadastros alterados")}`,i.desfazer&&i.desfazer.length?{label:"Desfazer",run:()=>this.api.catalogBulk("alterar",i.desfazer).then(r=>this._showToast(r.falhas.length?`N\xE3o deu para desfazer: ${r.falhas[0].erro}`:"Desfeito")).catch(r=>this._showToast(r.message))}:null)}catch(i){this._sheet==="catbulk"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui: ${i.message}`)}}}_cselDelete(){let e=this._cselPicked();if(!e.length)return;let t=e.length;this._openSheet("confirm",{title:t===1?`Apagar \u201C${Z(e[0].c.summary,28)}\u201D?`:`Apagar ${t} ${en[e[0].kind]}?`,text:"Saem da agenda deste em diante; o que j\xE1 passou fica no calend\xE1rio.",label:"Apagar",danger:!0,run:async()=>{try{let a=await this.api.catalogBulk("apagar",e.flatMap(o=>o.keys));await this._closeSheet(),await this._cselEnd(),this._haptic("medium");for(let o of new Set(e.map(i=>i.c.cal)))this._store.refresh(o);this._cselToast(a,K(t,"cadastro apagado","cadastros apagados"))}catch(a){this._showToast(`N\xE3o consegui apagar: ${a.message}`)}}})}_cselToast(e,t,a=null){let o=e&&e.falhas||[];if(!o.length)return this._showToast(ye(t),a);let i=o.length===1?Z(o[0].nome,28):K(o.length,"cadastro","cadastros");this._showToast(`${e.feitos?`${ye(t)}. `:""}N\xE3o deu em ${i}: ${o[0].erro}`,e.feitos?a:null)}_proximaVez(e,t){return t.kind==="rotina"&&(this._ix().catalog||[]).some(a=>a.kind==="rotina"&&a.cal===e.cal&&a.uid===e.uid&&a.next===Y(e.start))}_renderKindFacts(e){let t=e.kind,a=new Date(this._now),o=this._checkOf(e),i=null;if(t.kind==="rotina"&&t.after&&!e.rrule&&!this._ix().checks[e.key]){let w=this._afterDone(e),z=w?null:(this._ix().routines||[]).find(O=>O.cal===e.cal&&O.uid===e.uid&&O.done);w?(o=w.chk,i=w.key):z&&(o=z.done,i=z.key)}let r=[];if(t.kind==="remedio"){t.dose&&r.push(["pill",`Dose: ${t.dose}`]),t.who&&r.push(["user-round",`Quem toma: ${t.who}`]);let w=this._phoneOwner(t.who),z=(this._app("alerts",null)||{}).meds!==!1;r.push(["bell-ring",t.alert?z?w?`Aviso no celular de ${w}`:this._careOn()?"Aviso no celular de quem cuida":"Sem celular: escolha quem cuida em Mais \u203A Avisos":"Avisos no celular desligados":"Sem aviso no celular"])}else if(t.kind==="conta")t.value!=null&&r.push(["receipt",St(t.value)]);else if(t.kind==="rotina")t.who&&r.push(["user-round",`Quem faz: ${t.who}`]),Ee(t.rooms,t.room).length&&r.push(["door-open",Aa(Ee(t.rooms,t.room),this._roomNamesAll()).join(", ")]),t.points>0&&this._scoreOn()&&r.push(["award",`${t.points} pontos para quem fizer`]),Re(t.period)&&r.push([Re(t.period).icon,ye(Re(t.period).when)]),t.after&&!e.rrule&&(r.push(["repeat",`Volta ${Ce(t.after)} depois de feita (na agenda, s\xF3 a pr\xF3xima vez)`]),t.history&&t.history.length&&r.push(["check",`Feito em ${t.history.slice(0,4).map(w=>$e(Q(w),a)).join(", ")}`]));else if(t.kind==="manutencao"){t.points>0&&this._scoreOn()&&r.push(["award",`${t.points} pontos para quem fizer`]),r.push(["repeat",`A cada ${Ce(t.every)}, contando da \xFAltima vez`]),t.who&&r.push(["user-round",`Quem faz: ${t.who}`]);let w=Ee(t.rooms,t.room);w.length&&r.push(["door-open",Aa(w,this._roomNamesAll()).join(", ")]);for(let z of Ee(t.equips,t.equip))r.push(["package",z]);r.push(["bell-ring",`Aparece na tela inicial ${K(t.warn,"dia","dias")} antes`]),t.history&&t.history.length&&r.push(["check",`Feito em ${t.history.slice(0,4).map(z=>$e(Q(z),a)).join(", ")}`])}let l=Ie[t.kind],c=t.kind==="rotina"?this._partOfEvent(e):null,d=o&&o.part?c&&c.done||o.part.frac:!o&&c?c.done:0,h=Math.round(d*100),p=n`<span class="ev-done part kind-pie" style="--f:${h}%" aria-hidden="true"></span>`,m=o&&o.part&&o.at&&ue(new Date(o.at),a)===0,f=d&&t.points?Ke({points:t.points,part:c||{done:d,points:Math.round(t.points*d)}}):t.points||0;d&&!o&&r.push(["",n`${h}% feito${c.by&&c.by.length?` por ${c.by.join(" e ")}`:""} · falta ${100-h}%`,p]);let g=X(a),v=w=>!e.rrule||!!e.rid&&!o&&!this._serieNoDia(e,w),$=(t.kind==="rotina"||t.kind==="manutencao")&&v(H(g,1))&&e.start<H(g,1)?n`<button class="btn outline kind-tomorrow" @click=${()=>this._toTomorrow(e)}>${N("sunrise")}Amanhã</button>`:u,_=t.kind==="manutencao"?(this._ix().maint||[]).find(w=>w.cal===e.cal&&w.uid===e.uid):null,b=(t.kind==="rotina"||t.kind==="manutencao")&&!o&&v(g)&&(_?_.days>0:e.start>=H(X(a),1)),S=$!==u&&v(g)&&(_?_.days<0:e.start<X(a))?n`<button class="btn outline kind-today" @click=${()=>this._toTomorrow(e,!0)}>${N("calendar-check")}Hoje</button>`:b?n`<button class="btn outline kind-today" @click=${()=>this._toTomorrow(e,!0)}>${N("calendar-check")}Fazer hoje</button>`:u,M=w=>{let z=[w,S,$].filter(O=>O!==u);return z.length?z.length===1&&z[0]===w?w:n`<div class="kind-later ${["","","two","three"][z.length]}">${z}</div>`:u},k=u;if(t.kind==="manutencao"){let w=(this._ix().maint||[]).find(O=>O.cal===e.cal&&O.uid===e.uid),z=M(n`<button class="btn outline kind-skip" @click=${()=>this._maintSkip(w)}>${N("skip-forward")}Pular</button>`);w&&w.canMove&&(k=this._pickWho()?n`${this._renderWhoButtons(this._scoreOn()&&w.points||0,O=>this._maintDone(w,O))}${z}`:n`<button class="btn primary kind-act" @click=${()=>this._maintDone(w)}>${N("check")}Feito hoje</button>${z}`)}else if(e.start<H(X(a),2)||t.kind==="rotina"&&t.after&&!e.rrule||this._proximaVez(e,t)){let w={key:i||e.key,summary:e.summary},z=M(t.kind==="rotina"||t.kind==="remedio"?n`<button class="btn outline kind-skip" @click=${()=>this._closeSheet().then(()=>this._skip(w,t.kind))}>${N("skip-forward")}Pular</button>`:u);k=o&&o.skipped?n`<div class="kind-state skipped">${N("skip-forward")}<span>${t.kind==="remedio"?"Pulado":"Pulada"}${o.at?` ${ue(new Date(o.at),a)===0?"hoje":$e(new Date(o.at),a)} \xE0s ${ae(new Date(o.at))}`:""}</span><button class="text-btn" @click=${()=>this._undoCheck(w,t.kind)}>${N("undo-2")}Desfazer</button></div>`:o&&o.part?n`<div class="kind-state part">${p}<span>${h}% feito${o.at?` ${ue(new Date(o.at),a)===0?"hoje":$e(new Date(o.at),a)} \xE0s ${ae(new Date(o.at))}`:""}${o.by?` \xB7 ${o.by}`:""} · ${m?"o resto amanh\xE3":`falta ${100-h}%`}</span><button class="text-btn" @click=${()=>this._undoCheck(w,t.kind)}>${N("undo-2")}Desfazer</button></div>
              ${m?u:this._pickWho()?this._renderWhoButtons(f,O=>this._closeSheet().then(()=>this._markDone({...w,points:t.points||0,part:c},t.kind,O))):n`<button class="btn primary kind-act" @click=${()=>this._closeSheet().then(()=>this._markDone({...w,points:t.points||0,part:c},t.kind))}>${N("check")}${l.verb}${f>0&&this._scoreOn()?` \xB7 +${f}`:""}</button>`}`:o?n`<div class="kind-state">${N("circle-check")}<span>${ye(l.done)}${o.at?` ${ue(new Date(o.at),a)===0?"hoje":$e(new Date(o.at),a)} \xE0s ${ae(new Date(o.at))}`:o.day?` ${ue(Q(o.day),a)===0?"hoje":`em ${$e(Q(o.day),a)}`}`:""}${o.by?` \xB7 ${o.by}`:""}</span>${o.day?u:n`<button class="text-btn" @click=${()=>this._undoCheck(w,t.kind)}>${N("undo-2")}Desfazer</button>`}</div>`:(t.kind==="rotina"||t.kind==="manutencao")&&this._pickWho()?n`${this._renderWhoButtons(f,O=>this._closeSheet().then(()=>this._markDone({...w,points:t.points||0,part:c},t.kind,O)))}${z}`:t.kind==="rotina"||t.kind==="manutencao"?n`<button class="btn primary kind-act" @click=${()=>this._closeSheet().then(()=>this._markDone({...w,points:t.points||0,part:c},t.kind))}>${N("check")}${l.verb}${f>0&&this._scoreOn()?` \xB7 +${f}`:""}</button>${z}`:n`<button class="btn primary kind-act" @click=${()=>this._check(w,t.kind).then(()=>this._closeSheet())}>${N("check")}${t.kind==="remedio"?this._doseVerb(t.who,!0):l.verb}</button>${z}`}return n`${r.map(([w,z,O])=>n`<div class="fact">${O||N(w)}<span>${z}</span></div>`)}
        ${t.notes?n`<div class="fact notes">${N("file-text")}<span>${t.notes}</span></div>`:u}
        ${k}`}_renderBillSheet(){let e=this._form.b,t=((this._ix().gerencia||{}).contas||[]).find(i=>i.id===e.id)||e.c,a=new Date(this._now),o=Q(t.vencimento);return n`
        <div class="ev-head">
          <span class="ev-swatch"></span>
          <div class="ev-head-text"><h3 class="display">${t.descricao}</h3><p class="ev-cal">GerencIA · <b>${an(t.vencimento,a,t.pago)}</b></p></div>
          <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${N("x")}</button>
        </div>
        <div class="ev-facts">
          <div class="fact">${N("receipt")}<span><b>${St(t.valor)}</b>${t.tipo==="fatura"?` \xB7 ${K(t.itens||0,"compra","compras")} na fatura`:t.tipo==="fixo"?" \xB7 fixo do m\xEAs":""}</span></div>
          <div class="fact">${N("calendar")}<span>${ue(o,a)<0?"Venceu":"Vence"} ${xe(o,a,{cap:!1})}</span></div>
          ${t.categoria?n`<div class="fact">${N("layers")}<span>${t.categoria}</span></div>`:u}
          ${t.conta?n`<div class="fact">${N("wallet")}<span>${t.conta}</span></div>`:u}
        </div>
        <p class="sheet-note">${N("info")} ${t.pago?"J\xE1 est\xE1 paga no GerencIA.":t.tipo==="fatura"?"Paguei marca todas as compras desta fatura como pagas no GerencIA.":"Paguei d\xE1 baixa no GerencIA, como o Paguei de l\xE1."}</p>
        ${t.pago?u:this._renderPagarQuando({...e,id:t.id,title:t.descricao},a)}
        <div class="sheet-actions">
          ${t.pago?n`<button class="btn outline" @click=${()=>this._unpay({...e,id:t.id,title:t.descricao,source:"gerencia"}).then(()=>this._closeSheet())}>${N("undo-2")}Desfazer pagamento</button>`:n`<button class="btn primary" @click=${()=>this._pay({...e,id:t.id,title:t.descricao,source:"gerencia"}).then(()=>this._closeSheet())}>${N("check")}Paguei</button>`}
        </div>`}_renderPagarQuando(e,t){let a=Y(X(t)),o=this._pagarEm(e.id,a),i=(r,l,c)=>{let d=o===Y(H(X(t),r));return n`<button type="button" class="btn outline pagar-quando ${d?"on":""}" aria-pressed=${d?"true":"false"} @click=${()=>this._pagarQuando(e,r)}>${N(l)}${c}</button>`};return n`<div class="kind-later two pagar-em">${i(0,"calendar-check","Pagar hoje")}${i(1,"sunrise","Pagar amanh\xE3")}</div>`}_kindCal(e){let t=this._writable(),a={remedio:/rem[eé]dio|medica|sa[uú]de/i,conta:/conta|finan|pagar|boleto/i,rotina:/casa|lar|rotina|tarefa/i,manutencao:/manuten|casa|lar/i}[e];return(a&&t.find(i=>a.test(i.name)&&i.canUpdate)||t.find(i=>i.id===this._defaultCal())||t[0]||{}).id||null}_openKindForm({kind:e="remedio",ev:t=null,copy:a=!1,date:o=null}={}){let i=this._writable(),r=this._ix().gerencia||{};if(!i.length&&!(e==="conta"&&r.ligado)&&!(t&&!a)){this._openSheet("nocal",{});return}let l=X(new Date),c=o?X(o):l,d={mode:"add",kind:e,cal:this._kindCal(e),title:"",date:Y(c),times:e==="rotina"?["19:00"]:["08:00"],allDay:e!=="remedio",...on(e==="conta"?"":"FREQ=DAILY",c),dose:"",who:"",alert:!0,value:"",repeat:"mensal",dest:r.ligado?"gerencia":"cal",categoria:"",every:{n:6,unit:"meses"},afterN:2,period:"",last:Y(l),warn:7,history:[],points:this._scoreOn()&&(e==="rotina"||e==="manutencao")?e==="rotina"?10:30:0,notes:"",location:""};if(t){let h=t.kind,p=on(t.rrule,t.start);if(d={...d,...p,mode:a?"add":"edit",kind:h.kind,cal:a?this._cal(t.cal)&&this._cal(t.cal).canCreate?t.cal:this._kindCal(h.kind):t.cal,origCal:t.cal,uid:t.uid,rid:a?null:t.rid,title:t.summary,date:Y(t.start),times:t.allDay?["09:00"]:[ae(t.start)],allDay:t.allDay,dose:h.dose||"",who:h.who||"",alert:h.alert!==!1,value:h.value!=null?String(h.value.toFixed(2)).replace(".",","):"",repeat:p.freq==="mensal"?"mensal":p.freq==="anual"?"anual":"nao",dest:"cal",every:h.every||d.every,warn:h.warn??7,history:h.history||[],last:h.history&&h.history[0]||d.last,points:h.points||0,period:t.allDay&&h.period||"",notes:h.notes||"",location:t.location||"",roomNames:Ee(h.rooms,h.room),equipNames:Ee(h.equips,h.equip),equips:[]},(h.kind==="manutencao"||h.kind==="rotina")&&(d.roomNames.length||d.equipNames.length)){let{rooms:m,items:f}=this._invLists(),g=v=>{let $=f.filter(_=>F(_.nome)===F(v));return $.find(_=>F(_.roomName)===F(d.roomNames[0]||""))||$.find(_=>d.roomNames.some(b=>F(_.roomName)===F(b)))||$[0]};d.equips=[...new Set(d.equipNames.map(v=>(g(v)||{}).id).filter(Boolean))],d.rooms=d.roomNames.map(v=>(m.find($=>F($.nome)===F(v))||{}).id).filter(Boolean),d.room=d.rooms[0]||null}if(h.kind==="rotina"&&h.after&&!t.rrule&&Object.assign(d,{freq:"depois",afterN:Math.max(1,Math.round(h.after.n*Vt[h.after.unit][0]))}),d.wasAfter=d.freq==="depois",d.mode==="edit")try{d.before=this._kindEvents(d)[0]}catch{d.before=null}}this._openSheet("form",d),d.mode==="add"&&this.updateComplete.then(()=>{let h=this.renderRoot.querySelector(".sheet .ev-title-input");h&&h.focus()})}_kindRrule(e,t,a){let o;if(e.freq==="diario")o="FREQ=DAILY";else if(e.freq==="alternado")o="FREQ=DAILY;INTERVAL=2";else if(e.freq==="intervalo")o=`FREQ=DAILY;INTERVAL=${Math.max(2,Math.min(365,Number(e.interval)||3))}`;else if(e.freq==="semana")o=`FREQ=WEEKLY;BYDAY=${e.byday.toSorted().map(i=>sn[i]).join(",")}`;else if(e.freq==="mensal")o="FREQ=MONTHLY";else return null;if(e.dur!=="sempre"){let i=e.dur==="ate"?Q(e.until):H(a,Math.max(1,Number(e.days)||1)-1);if(i<a)throw new Error("A data final \xE9 antes do come\xE7o");o+=t?`;UNTIL=${Y(i).replace(/-/g,"")}`:`;UNTIL=${id(new Date(i.getFullYear(),i.getMonth(),i.getDate(),23,59,59))}`}return o}_kindEvents(e,{keepRrule:t=!0}={}){let a=(e.title||"").trim();if(!a)throw Object.assign(new Error(e.kind==="remedio"?"Qual \xE9 o rem\xE9dio?":"D\xEA um nome"),{campo:"title"});let o={kind:e.kind,notes:e.notes};if(e.kind==="remedio")Object.assign(o,{dose:e.dose,who:e.who,alert:e.alert});else if(e.kind==="rotina"){Object.assign(o,{who:e.who,points:Math.max(0,Math.round(Number(e.points)||0)),period:e.allDay&&e.period||""}),e.freq==="depois"&&Object.assign(o,{after:{n:Math.max(1,Math.min(365,Math.round(Number(e.afterN)||2))),unit:"dias"},history:e.mode==="edit"?e.history||[]:[]});let{rooms:g}=this._invLists(),v=(e.rooms||(e.room?[e.room]:[])).map($=>g.find(_=>_.id===$)).filter(Boolean);o.rooms=v.length?v.map($=>$.nome):g.length?[]:e.roomNames||[],o.equips=e.equipNames||[]}else if(e.kind==="conta"){if(o.value=uo(e.value),!o.value)throw Object.assign(new Error("Coloque o valor"),{campo:"value"})}else{if(!(e.every&&e.every.n>0))throw new Error("Escolha de quanto em quanto tempo");Object.assign(o,{who:e.who,every:e.every,warn:e.warn,history:e.mode==="edit"?e.history:e.last?[e.last]:[],points:Math.max(0,Math.round(Number(e.points)||0))});let{rooms:g,items:v}=this._invLists(),$=(e.equips||[]).map(b=>v.find(S=>S.id===b)).filter(Boolean),_=(e.rooms||(e.room?[e.room]:[])).map(b=>g.find(S=>S.id===b)).filter(Boolean);o.equips=v.length?$.map(b=>b.nome):e.equipNames||[],o.rooms=$.length?[...new Set($.map(b=>b.roomName).filter(Boolean))]:_.length?_.map(b=>b.nome):g.length?[]:e.roomNames||[]}let i={summary:a,description:jr(o)};if((e.location||"").trim()&&(i.location=e.location.trim()),e.kind==="manutencao"){let g=e.mode==="edit"?Q(e.date):fo(Q(e.last||Y(new Date)),e.every);return[{...i,start:Y(g),end:Y(H(g,1))}]}if(e.kind==="conta"){let g=Q(e.date),v={...i,start:Y(g),end:Y(H(g,1))};return t&&e.repeat!=="nao"&&(v.rrule=e.repeat==="anual"?"FREQ=YEARLY":"FREQ=MONTHLY"),[v]}let r=Q(e.date);if(e.freq==="semana"){if(!e.byday.length)throw new Error("Escolha os dias da semana");if(e.mode==="add")for(let g=0;g<7&&!e.byday.includes(r.getDay());g++)r=H(r,1)}let l=e.kind==="rotina"&&e.allDay,c=t?this._kindRrule(e,l,r):null,d=c?{rrule:c}:{};if(l)return[{...i,start:Y(r),end:Y(H(r,1)),...d}];let h=[...new Set((e.times||[]).filter(g=>/^\d{2}:\d{2}$/.test(g)))].sort();if(!h.length)throw new Error("Escolha o hor\xE1rio");let p=e.kind==="remedio"?15:30,m=g=>{if(e.freq==="alternado")return H(g,2);if(e.freq==="intervalo")return H(g,Math.max(2,Number(e.interval)||3));if(e.freq==="mensal")return Ir(g,1);if(e.freq==="semana"){let v=H(g,1);for(let $=0;$<7&&!e.byday.includes(v.getDay());$++)v=H(v,1);return v}return H(g,1)},f=new Date;return h.map(g=>{let[v,$]=g.split(":").map(Number),_=r;e.mode==="add"&&e.freq!=="uma"&&e.freq!=="depois"&&new Date(_.getFullYear(),_.getMonth(),_.getDate(),v,$)<f&&(_=m(_));let b=new Date(_.getFullYear(),_.getMonth(),_.getDate(),v,$);return{...i,start:Qe(b),end:Qe(new Date(b.getTime()+p*6e4)),...d}})}async _saveKindForm(){let e=this._form;if(e.saving)return;if(e.kind==="tarefa")return this._saveTodoForm();if(e.kind==="conta"&&e.dest==="gerencia"&&e.mode==="add"){let d=uo(e.value);if(!(e.title||"").trim())return this._showToast("D\xEA um nome \xE0 conta"),this._recusar("title");if(!d)return this._showToast("Coloque o valor"),this._recusar("value");this._setForm({saving:!0});try{await this.api.newBill({descricao:e.title.trim(),valor:d,vencimento:e.date,repete:e.repeat,categoria:e.categoria||""}),this._haptic("success"),this._closeSheet(),this._showToast("Conta criada no GerencIA")}catch(h){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`O GerencIA n\xE3o criou: ${h.message}`)}return}let t;try{t=this._kindEvents(e)}catch(d){this._showToast(d.message),this._recusar(d.campo);return}let a=this._cal(e.cal);if(!a)return this._showToast("Escolha o calend\xE1rio");let o=t[0];if(e.mode==="edit"&&e.rid&&a.canUpdate){this._openSheet("scope",{action:"edit",...e,event:o});return}this._setForm({saving:!0});let i=Ie[e.kind].label,r=["rotina","manutencao","conta"].includes(e.kind)?"a":"o",l=[...e.criados||[]],c=d=>`${e.cal}|${d.summary}|${d.start}`;try{if(e.mode==="add"){for(let d of t)l.includes(c(d))||(await this.api.createEvent(e.cal,d),l.push(c(d)));this._done(t.length>1?`${i} criad${r}: ${t.length} hor\xE1rios ${xt(this,a,20)}`:`${i} criad${r} ${xt(this,a)}`,e.cal,o.start)}else if(e.cal!==e.origCal){await this.api.createEvent(e.cal,o);let d=await this.api.deleteEvent(e.origCal,e.uid).then(()=>!0,()=>!1);this._store.refresh(e.origCal),this._done(d?`${i} movid${r} ${xt(this,a,24,"para")}`:`${i} copiad${r} ${xt(this,a,24,"para")} \xB7 n\xE3o consegui apagar o de antes`,e.cal,o.start)}else await this._saveInPlace(e,o),this._done(`${i} salv${r}${e.rid&&!a.canUpdate?" \xB7 a s\xE9rie recome\xE7a neste dia":""}`,e.cal,o.start)}catch(d){this._sheet==="form"&&this._setForm({saving:!1,criados:l});let h=t.filter(p=>l.includes(c(p))).length;this._showToast(h&&e.mode==="add"?`Criei ${h} de ${t.length} hor\xE1rios. N\xE3o consegui o resto: ${d.message}`:`N\xE3o consegui salvar: ${d.message}`)}}_renderModelChips(e){let t=this._form;return n`<div class="field model-field"><span class="flabel">Tipo<span class="fl-val">· ${(Ie[e]||Ie[""]).label}</span></span><div class="model-strip" role="radiogroup" aria-label="Modelo">
        ${Object.entries(Ie).filter(([a])=>a!=="evento"&&(a!=="tarefa"||this._todoLists().length)).map(([a,o])=>n`<button class="model ${e===a?"on":""}" role="radio" aria-checked=${e===a?"true":"false"} @click=${()=>{if(e===a)return;let i=t.date?Q(t.date):null;a==="tarefa"?this._openTodoForm({date:i}):a?this._openKindForm({kind:a,date:i}):this._openForm({date:i})}}>${N(o.icon)}<span>${o.label}</span></button>`)}
      </div></div>`}_dateField(e,t,a,o,{kind:i="futuro"}={}){return ya(e,t,r=>r&&a(r),{kind:i,max:i==="passado"?Y(new Date):"",weekStart:this._app("week_start",1),bid:o})}_whoField(e,{pets:t=!1}={}){let a=this._form,o=this._ix().people||[],i=l=>o.some(c=>c.pet&&F(c.name)===F(l)),r=[...new Set([...o.filter(l=>t||!l.pet).map(l=>l.name),...a.who?[a.who]:[]])];return n`<div class="field">
        <span class="flabel">${e}</span>
        <div class="chip-row">
          ${r.map(l=>n`<button class="pick person ${a.who===l?"on":""}" @click=${()=>this._setForm({who:a.who===l?"":l})}><span class="avatar sm">${i(l)?N("paw-print"):_o(l)}</span><span>${l}</span></button>`)}
        </div>
      </div>`}_freqField(e){let t=this._form,a=[["diario","Todo dia"],["alternado","Dia sim, dia n\xE3o"],["semana","Dias da semana"],["intervalo","A cada\u2026"],...t.kind==="rotina"?[["mensal","Todo m\xEAs"],["depois","Depois de feita"]]:[],["uma","S\xF3 uma vez"]],o=t.mode!=="edit"||t.kind!=="rotina"?a:t.wasAfter?a.filter(([i])=>i==="depois"):t.rid||t.freq!=="uma"?a.filter(([i])=>i!=="depois"):a;return n`<div class="field">
        <span class="flabel">${e}</span>
        ${(()=>{let i=o.length,r=i<=4?i:i<=6?3:4,l=i%r?r-i%r+1:1;return n`<div class="seg seg-grid" role="radiogroup" aria-label=${e} style="grid-template-columns:repeat(${r},1fr)">${o.map(([c,d],h)=>n`<button class=${t.freq===c?"on":""} role="radio" aria-checked=${t.freq===c?"true":"false"} style=${h===i-1&&l>1?`grid-column:span ${l}`:""} @click=${()=>this._setForm({freq:c})}>${d}</button>`)}</div>`})()}
        ${t.freq==="semana"?n`<div class="wdp-row" role="group" aria-label="Dias da semana">
              ${[0,1,2,3,4,5,6].map(i=>{let r=t.byday.includes(i);return n`<button class="wdp ${r?"on":""}" aria-pressed=${r?"true":"false"} aria-label=${Ue[i]} @click=${()=>this._setForm({byday:r?t.byday.filter(l=>l!==i):[...t.byday,i]})}>${ad[i]}</button>`})}
            </div>`:u}
        ${t.freq==="intervalo"?n`<div class="time-row"><span class="tl">A cada</span><input type="number" class="num-input" min="2" max="365" .value=${String(t.interval)} @input=${i=>this._setForm({interval:i.target.value})} /><span class="tl">dias</span></div>`:u}
        ${t.freq==="depois"?n`<div class="time-row"><span class="tl">Volta</span><input type="number" class="num-input" min="1" max="365" aria-label="Dias depois de feita" .value=${String(t.afterN)} @input=${i=>this._setForm({afterN:i.target.value})} /><span class="tl">${Number(t.afterN)===1?"dia":"dias"} depois de feita</span></div>
              <span class="field-hint">${N("rotate-ccw")}<span>Feita hoje, volta ${Number(t.afterN)===1?"amanh\xE3":`daqui a ${Math.max(1,Number(t.afterN)||2)} dias`}.</span></span>`:u}
      </div>`}_pointsField(){let e=this._form,t=Number(e.points)||0;return n`<div class="field">
        <span class="flabel">Pontos para quem fizer</span>
        <div class="chip-row c4 pts-row">
          ${[0,5,10,20,30,50].map(a=>n`<button class="pick ${t===a?"on":""}" @click=${()=>this._setForm({points:a})}>${N(a?"trophy":"x")}<span>${a?`+${a}`:"Sem pontos"}</span></button>`)}
          <input type="number" class="num-input" min="0" max="1000" .value=${String(t)} aria-label="Outro valor de pontos" @input=${a=>this._setForm({points:a.target.value})} />
        </div>
        ${t>0&&!this._scoreOn()?n`<span class="field-hint">${N("trophy")}<span>O placar está desligado (aba <b>Recompensas</b>).</span></span>`:u}
      </div>`}_durField(e){let t=this._form;if(t.freq==="uma")return u;let a=t.kind==="remedio"?[["sempre","Uso cont\xEDnuo"],["dias","Por alguns dias"],["ate","At\xE9 uma data"]]:[["sempre","Sem data para acabar"],["ate","At\xE9 uma data"]];return n`<div class="field">
        <span class="flabel">${e}</span>
        <div class="chip-row">${a.map(([o,i])=>n`<button class="pick ${t.dur===o?"on":""}" @click=${()=>this._setForm({dur:o})}>${i}</button>`)}</div>
        ${t.dur==="dias"?n`<div class="time-row"><span class="tl">Por</span><input type="number" class="num-input" min="1" max="365" .value=${String(t.days)} @input=${o=>this._setForm({days:o.target.value})} /><span class="tl">dias</span></div>`:u}
        ${t.dur==="ate"?n`<date-pick class="dp-until" .value=${t.until||""} kind="nenhum" .min=${t.date} .weekStart=${this._app("week_start",1)} .bid=${"kf-until"} .label=${"At\xE9"} @pick=${o=>o.detail.value&&this._setForm({until:o.detail.value})}></date-pick>`:u}
      </div>`}_calField(){let e=this._form,t=this._writable(),a=e.mode==="edit"?e.rid?t.filter(i=>i.id===e.cal):t.filter(i=>i.id===e.origCal||this._cal(e.origCal)&&this._cal(e.origCal).canDelete):t;if(a.length<=1)return u;let o=sa(this,a);return n`<div class="field">
        <span class="flabel">${o.pessoas?"De quem":"Calend\xE1rio"}</span>
        <div class="chip-row">${o.lista.map(({c:i,label:r})=>n`<button class="pick list ${e.cal===i.id?"on":""}" style=${re(i.color,this._dark)} @click=${()=>this._setForm({cal:i.id})}><span class="dot"></span><span>${Z(r,24)}</span></button>`)}</div>
      </div>`}_renderKindForm(){let e=this._form;if(e.kind==="tarefa")return this._renderTodoForm();let t=e.kind,a=Ie[t],o=new Date,i=this._ix().gerencia||{},r=t==="conta"&&e.dest==="gerencia"&&e.mode==="add",l={remedio:["Rem\xE9dio","Ex.: Sertralina 50 mg"],conta:["Conta","Ex.: Conta de luz, Internet"],rotina:["Tarefa","Ex.: Regar as plantas, Tirar o lixo"],manutencao:["O que fazer","Ex.: Trocar o filtro de \xE1gua"]}[t],c=n`<div class="field fold-txt"><span class="flabel">Observações${(e.notes||"").trim()?n`<span class="fl-val">· ${Z(e.notes.trim().split(`
`)[0],40)}</span>`:u}</span><textarea rows="2" aria-label="Observações" .value=${e.notes} placeholder=${t==="remedio"?"Ex.: tomar em jejum, depois do almo\xE7o":"Detalhes"} @input=${h=>this._setForm({notes:h.target.value})}></textarea></div>`,d;if(t==="remedio"){let h=e.mode==="add";d=n`
          <label class="field"><span class="flabel">Dose</span><input type="text" .value=${e.dose} placeholder="Ex.: 1 comprimido, 10 gotas, 1 caneta" @input=${p=>this._setForm({dose:p.target.value})} /></label>
          ${this._whoField("Quem toma",{pets:!0})}
          <div class="field">
            <span class="flabel">${h?"Hor\xE1rios":"Hor\xE1rio"}</span>
            ${h?n`<div class="chip-row" style="margin-bottom:10px">${od.map(([p,m])=>n`<button class="pick ${e.times.join()===m.join()?"on":""}" @click=${()=>this._setForm({times:[...m]})}>${p}</button>`)}</div>`:u}
            <div class="times">
              ${e.times.map((p,m)=>n`<span class="time-pill">${Xe(p,f=>this._setForm({times:e.times.map((g,v)=>v===m?f:g)}),{label:`Hor\xE1rio ${m+1}`})}${e.times.length>1?n`<button class="icon-btn mini" aria-label="Tirar horário" @click=${()=>this._setForm({times:e.times.filter((f,g)=>g!==m)})}>${N("x")}</button>`:u}</span>`)}
              ${h&&e.times.length<8?n`<button class="pick ghost" @click=${()=>this._setForm({times:[...e.times,"12:00"]})}>${N("plus")}<span>Horário</span></button>`:u}
            </div>
          </div>
          ${this._freqField("Frequ\xEAncia")}
          ${this._dateField(e.mode==="add"?"Come\xE7a":"Data",e.date,p=>this._setForm({date:p}),"kf-date")}
          ${this._durField("Por quanto tempo")}
          ${this._calField()}
          ${""}
          ${c}`}else if(t==="conta")d=n`
          <label class="field"><span class="flabel">Valor</span><span class="money"><span>R$</span><input type="text" inputmode="decimal" data-obrigatorio="value" aria-required="true" aria-invalid=${this._falta==="value"?"true":"false"} .value=${e.value} placeholder="0,00" @input=${h=>this._setForm({value:h.target.value})} /></span></label>
          ${this._dateField(e.repeat==="nao"?"Vence":"Primeiro vencimento",e.date,h=>this._setForm({date:h}),"kf-date")}
          <div class="field"><span class="flabel">Repete</span><div class="chip-row c3">${[["nao","N\xE3o"],["mensal","Todo m\xEAs"],["anual","Todo ano"]].map(([h,p])=>n`<button class="pick ${e.repeat===h?"on":""}" @click=${()=>this._setForm({repeat:h})}>${h!=="nao"?N("repeat"):u}<span>${p}</span></button>`)}</div></div>
          ${""}
          ${r&&(i.categorias||[]).length?n`<div class="field"><span class="flabel">Categoria</span><div class="chip-row cat-pick">
                <button class="pick ${e.categoria?"":"on"}" @click=${()=>this._setForm({categoria:""})}>${N("x")}<span>Sem categoria</span></button>
                ${""}
                ${i.categorias.map(h=>n`<button class="pick list ${e.categoria===h.id?"on":""}" style=${re(xa(h.cor)||Se("grafite"),this._dark)} title=${h.nome} @click=${()=>this._setForm({categoria:h.id})}><span class="cat-dot" aria-hidden="true"></span><span>${Z(h.nome,24)}</span></button>`)}
              </div></div>`:u}
          ${r?u:n`${this._calField()}${c}`}`;else if(t==="rotina")d=n`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(e,{equips:!1,multiRoom:!0})}
          <div class="field"><span class="flabel">Horário</span>
            <div class="chip-row">
              <button class="pick ${e.allDay&&!e.period?"on":""}" @click=${()=>this._setForm({allDay:!0,period:""})}>${N("clock")}<span>Qualquer hora</span></button>
              <button class="pick ${e.allDay?"":"on"}" @click=${()=>this._setForm({allDay:!1,period:""})}>${N("clock")}<span>Num horário</span></button>
              ${e.allDay?u:Xe(e.times[0]||"19:00",h=>this._setForm({times:[h]}),{label:"Hor\xE1rio",cls:"inline-time"})}
            </div>
            <div class="chip-row c3 per-row" role="group" aria-label="Período do dia">
              ${et.map(h=>n`<button class="pick ${e.allDay&&e.period===h.id?"on":""}" @click=${()=>this._setForm({allDay:!0,period:h.id})}>${N(h.icon)}<span>${h.label}</span></button>`)}
            </div>
          </div>
          ${this._pointsField()}
          ${this._freqField("Repete")}
          ${this._dateField(e.freq==="depois"?e.mode==="add"?"Primeira vez":"Pr\xF3xima vez":e.mode==="add"?"Come\xE7a":"Data",e.date,h=>this._setForm({date:h}),"kf-date")}
          ${e.freq==="depois"?u:this._durField("At\xE9 quando")}
          ${this._calField()}
          ${c}`;else{let h=e.mode==="edit"?Q(e.date):fo(Q(e.last||Y(o)),e.every);d=n`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(e,{multiRoom:!0})}
          <div class="field"><span class="flabel">A cada<span class="fl-val">· ${Ce(e.every)}</span></span>
            <div class="chip-row c4" style="margin-bottom:10px">${sd.map(p=>n`<button class="pick ${e.every.n===p.n&&e.every.unit===p.unit?"on":""}" @click=${()=>this._setForm({every:{...p}})}>${N("repeat")}<span>${Ce(p)}</span></button>`)}</div>
            <div class="time-row">
              <input type="number" class="num-input" min="1" max="999" .value=${String(e.every.n)} @input=${p=>this._setForm({every:{...e.every,n:Math.max(1,Number(p.target.value)||1)}})} aria-label="Quantidade" />
              <div class="seg compact">${Object.keys(Vt).map(p=>n`<button class=${e.every.unit===p?"on":""} @click=${()=>this._setForm({every:{...e.every,unit:p}})}>${p}</button>`)}</div>
            </div>
            <span class="field-hint">${N("repeat")}<span>Feito hoje, volta em ${Ce(e.every)}.</span></span>
          </div>
          ${e.mode==="add"?this._dateField("Feito pela \xFAltima vez",e.last,p=>this._setForm({last:p}),"kf-last",{kind:"passado"}):this._dateField("Pr\xF3xima vez",e.date,p=>this._setForm({date:p}),"kf-date")}
          <p class="next-line com-prev">${N("calendar-check")}<span>Próxima: <b>${ye(xe(h,o,{long:!1}))}</b>${ue(h,o)>1?` \xB7 em ${K(ue(h,o),"dia","dias")}`:""}</span></p>
          ${this._pointsField()}
          <div class="field"><span class="flabel">Mostrar na tela inicial, antes da data</span><div class="seg seg-grid" role="radiogroup" aria-label="Mostrar na tela inicial" style="grid-template-columns:repeat(5,1fr)">${[1,3,7,15,30].map(p=>n`<button class=${e.warn===p?"on":""} role="radio" aria-checked=${e.warn===p?"true":"false"} @click=${()=>this._setForm({warn:p})}>${p===1?"1 dia":`${p} dias`}</button>`)}</div></div>
          ${this._calField()}
          ${c}`}return n`
        ${this._sheetHead(e.mode==="add"?"Adicionar":`Editar ${a.label.toLowerCase()}`)}
        ${e.mode==="add"?this._renderModelChips(t):u}
        ${e.mode==="add"&&this._aiOn&&this._aiOn()?this._renderImportTiles():u}
        <label class="field">
          <span class="flabel">${l[0]}</span>
          <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder=${l[1]} @input=${h=>this._setForm({title:h.target.value})}></textarea>
        </label>
        ${d}
        ${e.rid?n`<div class="field-hint">${N("repeat")}<span>Este item se repete.</span></div>`:u}
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${e.saving} @click=${()=>this._saveKindForm()}>${N(e.mode==="add"?"plus":"check")}${e.saving?"Salvando\u2026":e.mode==="add"?r?"Adicionar no GerencIA":"Adicionar":"Salvar"}</button>
        </div>`}_renderAlertsPanel(e="pessoas"){let t=this._ix(),a=this._app("alerts",null)||{},o=a.meds!==!1,i=a.late==null?30:a.late,r=a.caregivers||[],l=t.people||[],c=l.filter(w=>w.phone),d=this._app("people",null)||{},h=w=>this._saveAppPrefs({alerts:{meds:o,late:i,caregivers:r,...w}}),p=(w,z)=>{let O={...d[w]||{}};return z?O.care=z:delete O.care,this._saveAppPrefs({people:{...d,[w]:O}})},m=(w,z)=>{let O={...d[w]||{}};z?O.pet=!0:delete O.pet;let P=this._score&&this._score();return z&&P&&(P.participants||[]).some(y=>F(y)===F(w))&&this._scorePrefs({participants:P.participants.filter(y=>F(y)!==F(w))}),this._saveAppPrefs({people:{...d,[w]:O}})},f=this._writable?this._writable():[],g=(w,z)=>{let O={...d[w]||{}};return O.cal=z===""?!1:z,this._saveAppPrefs({people:{...d,[w]:O}})},v=w=>{let z=go(w.name,d,f.map(P=>({id:P.id,name:P.name}))),O=z?z.id:"";return n`<select class="select sm p-cal" aria-label="Calendário de ${w.name}" @change=${P=>g(w.name,P.target.value)}>
          <option value="" ?selected=${!O}>Sem calendário</option>
          ${f.map(P=>n`<option value=${P.id} ?selected=${O===P.id}>Calendário: ${P.name}</option>`)}
        </select>`},$=w=>{let z={...d};delete z[w],this._saveAppPrefs({people:Object.keys(z).length?z:null})},_=w=>{let z=c.filter(P=>F(P.name)!==F(w.name)),O=w.care&&!z.some(P=>F(P.name)===F(w.care));return n`<select class="select sm" aria-label="Quem recebe os avisos de ${w.name}" @change=${P=>p(w.name,P.target.value)}>
          <option value="" ?selected=${!w.care}>No celular de quem cuida</option>
          ${z.map(P=>n`<option value=${P.name} ?selected=${!!w.care&&F(w.care)===F(P.name)}>No celular de ${P.name}</option>`)}
          ${O?n`<option value=${w.care} selected>${w.care} (sem celular)</option>`:u}
        </select>`},b=w=>w.person?o&&!w.phone?"Pessoa do Home Assistant, sem celular":"Pessoa do Home Assistant":w.pet?"Pet":"S\xF3 no CronologIA",S=this._me?this._me():"",M=l.find(w=>S&&F(w.name)===F(S)),k=n`<button class="btn outline aviso-test" ?disabled=${!(M&&M.phone)} title=${M&&M.phone?"":"Sem celular ligado a voc\xEA no Home Assistant"} @click=${()=>this._testAlert(M.name,!0)}>${N("send")}Testar no meu celular</button>`;return e==="aviso"?n`<div class="panel" id="avisos">
        ${this._secHead("bell-ring","Avisos de rem\xE9dio no celular",n`Na hora da dose, com <b>Tomei</b> e <b>Adiar 15 min</b>.`)}
        <div class="row switch-row">
          <div class="grow"><div class="label">Avisar no celular</div><div class="hint">Dá para desligar em cada remédio.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${o} @change=${w=>h({meds:w.target.checked})} aria-label="Avisar no celular" /><span class="track"></span></label>
        </div>
        ${o?n`<div class="sub-op"><div class="sub-box"><div class="field">
                <span class="flabel">Avisar de novo se não tomar</span>
                <div class="chip-row">${[[0,"N\xE3o"],[15,"15 min depois"],[30,"30 min"],[60,"1 hora"]].map(([w,z])=>n`<button class="pick ${i===w?"on":""}" @click=${()=>h({late:w})}>${N(w?"hourglass":"x")}<span>${z}</span></button>`)}</div>
              </div>
              ${c.length?n`<div class="field">
                    <span class="flabel">Quem cuida</span>
                    <div class="chip-row care-pick">${c.map(w=>{let z=r.some(O=>F(O)===F(w.name));return n`<button class="pick quem-p ${z?"on":""}" aria-pressed=${z?"true":"false"} @click=${()=>h({caregivers:z?r.filter(O=>F(O)!==F(w.name)):[...r,w.name]})}>${N("user-round")}<b>${w.name}</b></button>`})}</div>
                  </div>`:u}
              ${k}</div></div>`:u}
      </div>`:n`<div class="panel" id="pessoas">
        ${this._secHead("users","Pessoas e pets")}
        <div class="field people-field">
          ${l.length?l.map(w=>{let z=!w.person&&!!d[w.name];return n`<div class="person-row ${w.pet?"is-pet":""}">
                  <span class="avatar">${w.pet?N("paw-print"):_o(w.name)}</span>
                  <span class="grow"><b>${w.name}</b><small>${b(w)}</small></span>
                  ${o&&!w.phone&&c.length?_(w):u}
                  ${!w.pet&&f.length?v(w):u}
                  <span class="p-acts">
                    ${w.person?u:n`<button class="icon-btn pet-btn ${w.pet?"on":""}" aria-pressed=${w.pet?"true":"false"} aria-label="${w.name} é um pet" title=${w.pet?"Pet":"Marcar como pet"} @click=${()=>m(w.name,!w.pet)}>${N("paw-print")}</button>`}
                    ${o&&w.reach?n`<button class="icon-btn" aria-label="Testar aviso para ${w.name}" @click=${()=>this._testAlert(w.name)}>${N("bell-ring")}</button>`:u}
                    ${z?n`<button class="icon-btn mini" aria-label="Tirar ${w.name}" @click=${()=>$(w.name)}>${N("x")}</button>`:u}
                  </span>
                </div>`}):n`<p class="hint">As pessoas do Home Assistant aparecem aqui.</p>`}
          ${l.length?u:n`<button class="btn nova" @click=${()=>this._openPessoa()}>${N("plus")}Adicionar pessoa ou pet</button>`}
          ${o?n`<span class="field-hint">${N("info")}<span>${c.length?"Vai para o celular ligado a cada pessoa no Home Assistant. Sem celular (pet ou crian\xE7a): para quem voc\xEA escolher.":"Ningu\xE9m tem celular ligado no Home Assistant (Configura\xE7\xF5es \u203A Pessoas)."}</span></span>`:u}
        </div>

      </div>`}_openPessoa(){this._openSheet("pessoa",{name:"",pet:!1,mode:"add"})}_renderPessoaSheet(){let e=this._form||{};return n`${this._sheetHead("Nova pessoa ou pet")}
        <label class="field">
          <span class="flabel">Nome</span>
          <textarea class="ev-title-input grow" rows="1" maxlength="40" data-obrigatorio="name" aria-required="true" aria-invalid=${this._falta==="name"?"true":"false"} .value=${e.name||""} placeholder=${e.pet?"Ex.: Rex":"Ex.: Ana"}
            @input=${t=>this._setForm({name:t.target.value})}
            @keydown=${t=>t.key==="Enter"&&!t.shiftKey&&!t.isComposing&&t.keyCode!==229&&(t.preventDefault(),this._savePessoa())}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Tipo</span>
          <div class="seg pessoa-tipo" role="group" aria-label="Pessoa ou pet">
            <button class=${e.pet?"":"on"} aria-pressed=${e.pet?"false":"true"} @click=${()=>this._setForm({pet:!1})}>${N("user-round")}Pessoa</button>
            <button class=${e.pet?"on":""} aria-pressed=${e.pet?"true":"false"} @click=${()=>this._setForm({pet:!0})}>${N("paw-print")}Pet</button>
          </div>
        </div>
        <div class="sheet-actions">
          <button class="btn primary" @click=${()=>this._savePessoa()}>${N("plus")}Adicionar</button>
        </div>`}async _savePessoa(){let e=this._form||{},t=(e.name||"").trim().replace(/\s+/g," ").slice(0,40);if(!t)return this._showToast("Escreva o nome"),this._recusar("name");if((this._ix().people||[]).some(o=>F(o.name)===F(t)))return this._showToast(`${t} j\xE1 est\xE1 na lista`),this._recusar("name");let a=this._app("people",null)||{};await this._closeSheet(),await this._saveAppPrefs({people:{...a,[t]:e.pet?{pet:!0}:{}}}),this._showToast(e.pet?`Pet adicionado: ${t}`:`Pessoa adicionada: ${t}`)}_renderCorreriaPanel(){let e=this._app("correria_on",!1)===!0,t=e?(this._ix().correria||{}).ultimo:null,a="";if(t&&Number.isFinite(Date.parse(t.em))){let o=new Date(t.em),i=ue(new Date(this._now||Date.now()),o);a=`${t.cliente} usou ${i===0?"hoje":i===1?"ontem":`em ${$e(o,new Date(this._now||Date.now()))}`} \xE0s ${ae(o)}.`}return n`<div class="panel" id="correria">
        ${this._secHead("zap","CorrerIA","O CorrerIA junta os apps da casa no WhatsApp e em qualquer IA com MCP.")}
        <div class="row switch-row integ-switch">
          <div class="grow"><div class="label">Usar com o CorrerIA</div><div class="hint" style="white-space:normal">Pelo WhatsApp ou por uma IA com MCP, a IA lê e muda a agenda.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${o=>this._saveAppPrefs({correria_on:o.target.checked?!0:null})} aria-label="Usar com o CorrerIA" /><span class="track"></span></label>
        </div>
        ${e?n`<div class="sub-op"><div class="sub-box"><div class="ai-state ${a?"ok":"off"}"><span class="dot"></span><div>${a?n`<b>${a}</b>`:n`<b>Nenhum uso ainda</b><span>Conecte no app CorrerIA.</span>`}</div></div></div></div>`:u}
      </div>`}_renderGerenciaPanel(){let e=this._app("gerencia_on",!1)===!0,t=n`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Usar a integração</div><div class="hint" style="white-space:normal">As contas a pagar do GerencIA na agenda.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${r=>this._saveAppPrefs({gerencia_on:r.target.checked?!0:null})} aria-label="Usar a integração com o GerencIA" /><span class="track"></span></label>
      </div>`;if(!e)return n`<div class="panel" id="gerencia">
          ${this._secHead("wallet","Contas do GerencIA")}
          ${t}
        </div>`;let a=this._ix().gerencia||{},o=(a.contas||[]).filter(r=>!r.pago).length,i=a.ligado?a.erro?"warn":"ok":"off";return n`<div class="panel" id="gerencia">
        ${this._secHead("wallet","Contas do GerencIA")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="ai-state ${i}"><span class="dot"></span><div>
          <b>${a.ligado?a.erro?"N\xE3o consegui falar com o GerencIA":`Conectado ao GerencIA ${a.versao||""}`:"GerencIA n\xE3o encontrado"}</b>
          <span>${a.ligado?a.erro||`${K(o,"conta a pagar","contas a pagar")} entre os \xFAltimos 2 meses e os pr\xF3ximos 4. O Paguei daqui d\xE1 baixa l\xE1.`:"Com o GerencIA (o app de finan\xE7as) instalado, as contas a pagar, os fixos e as faturas aparecem aqui sozinhos. Nada a configurar."}</span>
        </div></div>
        ${a.ligado?n`<div class="row switch-row">
              <div class="grow"><div class="label">Mostrar no calendário</div><div class="hint">No dia do vencimento.</div></div>
              <label class="switch"><input type="checkbox" switch role="switch" .checked=${!this._app("gerencia_hidden",!1)} @change=${r=>this._saveAppPrefs({gerencia_hidden:r.target.checked?null:!0})} aria-label="Mostrar contas no calendário" /><span class="track"></span></label>
            </div>`:u}
        </div></div>
      </div>`}};var Te={quick:!1,editing:null,menu:!1,fonte:""},ko=()=>Object.assign(Te,{quick:!1,editing:null,menu:!1}),un=()=>!!(Te.quick||Te.editing||Te.menu),pn=()=>typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches,Yt=6;function mn(s){let e=Array.from(s&&s.clipboardData&&s.clipboardData.files||[]).filter(t=>/^image\//.test(t.type)||t.type==="application/pdf");return e.length?(s.preventDefault(),Te.fonte||(Te.fonte="arquivo"),e):null}async function Ao(s,e=[]){let t=e.slice(),a=i=>new Promise((r,l)=>{let c=new FileReader;c.onload=()=>r(String(c.result).split(",")[1]||""),c.onerror=()=>l(c.error),c.readAsDataURL(i)}),o=[];for(let i of Array.from(s||[])){let r=i.type==="application/pdf"||/\.pdf$/i.test(i.name||"");if(!r&&i.type&&!/^image\//.test(i.type)){o.push("Escolha uma foto ou um PDF.");continue}if(t.length>=Yt){o.push(`At\xE9 ${Yt} arquivos por mensagem.`);break}if(r){if(i.size>15*1024*1024){o.push("Arquivo grande demais (at\xE9 15 MB).");continue}t.push({nome:i.name||"arquivo.pdf",pdf:!0,mime:"application/pdf",data:await a(i),url:""});continue}try{let l=await createImageBitmap(i,{imageOrientation:"from-image"}),c=Math.min(1,1600/Math.max(l.width,l.height)),d=document.createElement("canvas");d.width=Math.max(1,Math.round(l.width*c)),d.height=Math.max(1,Math.round(l.height*c));let h=d.getContext("2d");h.fillStyle="#fff",h.fillRect(0,0,d.width,d.height),h.drawImage(l,0,0,d.width,d.height),l.close&&l.close();let p=await new Promise(m=>d.toBlob(m,"image/jpeg",.86));t.push({nome:i.name||`Foto ${t.length+1}.jpg`,pdf:!1,mime:"image/jpeg",data:await a(p),url:URL.createObjectURL(p)})}catch{o.push("N\xE3o deu para abrir esta foto. Use JPG ou PNG.")}}return{files:t,error:o[0]||""}}function pd(s,e=[]){try{let t=JSON.parse(localStorage.getItem(`${s}-perguntas`)||"null");if(Array.isArray(t))return t.filter(a=>typeof a=="string"&&a.trim())}catch{}return e}function hn(s,e){try{e==null?localStorage.removeItem(`${s}-perguntas`):localStorage.setItem(`${s}-perguntas`,JSON.stringify(e))}catch{}}function fn(s){try{let e=JSON.parse(localStorage.getItem(`${s}-perguntas-fechadas`)||"[]");return new Set(Array.isArray(e)?e:[])}catch{return new Set}}function hd(s,e){let t=fn(s);t.has(e)?t.delete(e):t.add(e);try{localStorage.setItem(`${s}-perguntas-fechadas`,JSON.stringify([...t]))}catch{}}function gn({lit:s,icon:e,app:t="",messages:a=[],draft:o="",busy:i=!1,error:r="",voice:l=null,examples:c=[],models:d=[],files:h=[],onDraft:p,onSend:m,onMic:f,onMicCancel:g,onAction:v,onAll:$,onClear:_,onClose:b,onAttach:S=null,onFileRemove:M=()=>{},onRedraw:k=()=>{}}){let{html:w,nothing:z}=s,O=()=>{let j=(o||"").trim();(j||h.length)&&!i&&m(j)},P=t?pd(t,c):c,y=j=>(Object.assign(Te,j),k()),x=j=>{y({quick:!1}),m(j)},A=()=>{let j=Te.editing;if(j){let B=q=>{let te=(j.draft||"").trim(),D=q&&q.closest(".chat-ed-new")&&q.closest(".chat-ed-new").querySelector("input");D&&(D.value=""),te&&y({editing:{list:[...j.list,te],draft:""}})},J=fn(t),fe=(q,te,D,U="")=>w`<button type="button" class="chat-ed-h chat-ed-dobra ${U}" data-dobra=${q} aria-expanded=${J.has(q)?"false":"true"} @click=${()=>(hd(t,q),y({}))}>${e(te)}<span>${D}</span><span class="chat-ed-seta">${e("chevron-down")}</span></button>`;return w`<div class="chat-ed">
        ${fe("prontas","pencil",`Perguntas prontas (${j.list.length})`)}
        ${J.has("prontas")?z:w`${j.list.map((q,te)=>w`<div class="chat-ed-row">
            <textarea class="chat-ed-txt" rows=${Math.min(4,Math.max(1,Math.ceil(q.length/32)))} maxlength="120" data-size="off" enterkeyhint="done" aria-label=${`Mudar \u201C${q}\u201D`} .value=${q}
              @input=${D=>j.list[te]=D.target.value} @keydown=${D=>{D.key==="Enter"&&!D.isComposing&&D.keyCode!==229&&(D.preventDefault(),D.target.blur())}}></textarea>
            <button type="button" class="icon-btn" aria-label=${`Tirar \u201C${q}\u201D`} @click=${()=>y({editing:{...j,list:j.list.filter((D,U)=>U!==te)}})}>${e("x")}</button></div>`)}
        <div class="chat-ed-new">
          <input type="text" maxlength="120" .value=${j.draft||""} placeholder="Nova pergunta" aria-label="Nova pergunta" enterkeyhint="done"
            @input=${q=>j.draft=q.target.value} @keydown=${q=>{q.key==="Enter"&&!q.isComposing&&q.keyCode!==229&&(q.preventDefault(),B(q.target))}} />
          <button type="button" class="btn nova sm" @click=${q=>B(q.currentTarget)}>${e("plus")}Adicionar</button>
        </div>`}
        ${(q=>q.length?w`${fe("mais","sparkles",`Mais perguntas (${q.length})`,"chat-ed-mais")}
          ${J.has("mais")?z:q.map(te=>w`<button type="button" class="chat-ed-row chat-ed-modelo" aria-label=${`P\xF4r \u201C${te}\u201D`} @click=${()=>y({editing:{...j,list:[...j.list,te]}})}><span>${te}</span><span class="chat-ed-mais-ic">${e("plus")}</span></button>`)}`:z)(d.filter((q,te)=>d.indexOf(q)===te&&!j.list.includes(q)))}
        <div class="chat-ed-acts">
          <button type="button" class="btn outline sm" @click=${()=>(hn(t,null),y({editing:{list:c.slice(),draft:""}}))}>${e("rotate-ccw")}Padrão</button>
          <button type="button" class="btn primary sm" @click=${()=>{let q=j.list.map(te=>String(te||"").trim()).filter(Boolean).concat((j.draft||"").trim()?[(j.draft||"").trim()]:[]);hn(t,q.join(`
`)===c.join(`
`)?null:q),y({editing:null})}}>${e("check")}Pronto</button>
        </div>
      </div>`}return w`<div class="chat-ex">${P.map(B=>w`<button type="button" class="pick" @click=${()=>x(B)}>${e("sparkles")}<span>${B}</span></button>`)}</div>
      ${t?w`<button type="button" class="text-btn chat-ed-open" @click=${()=>y({editing:{list:P.slice(),draft:""}})}>${e("pencil")}Editar perguntas</button>`:z}`},C=(j,B,J,fe)=>w`<div class="chat-act ${J.state||"todo"}">
    <span class="chat-act-ic">${e(J.state==="done"?"check":J.state==="failed"?"circle-alert":J.icon||"sparkles")}</span>
    <span class="chat-act-tx">${J.label}${J.note?w`<small>${J.note}</small>`:z}</span>
    ${J.state==="done"?w`<span class="chat-act-ok">Feito</span>`:J.state==="doing"?w`<span class="chat-act-ok">…</span>`:w`<button type="button" class="btn primary sm" @click=${()=>v(B,fe)}>${e(J.state==="failed"?"rotate-ccw":"check")}${J.state==="failed"?"Tentar de novo":"Fazer"}</button>`}
  </div>`,I=(j,B)=>{let J=(j.actions||[]).filter(q=>q.state!=="done"&&q.state!=="doing").length,fe=j.role==="user"&&Array.isArray(j.anexos)?j.anexos:[];return w`<div class="chat-msg ${j.role==="user"?"me":"ia"}">
      ${j.text||fe.length?w`<div class="chat-bubble">${fe.map(q=>w`<span class="chat-arq">${e("paperclip")}${q}</span>`)}${j.text||""}</div>`:z}
      ${(j.actions||[]).length?w`<div class="chat-acts">
            ${j.actions.map((q,te)=>C(j,B,q,te))}
            ${J>1?w`<button type="button" class="btn outline sm chat-all" @click=${()=>$(B)}>${e("check")}Fazer todas (${J})</button>`:z}
          </div>`:z}
    </div>`},R=l&&l.on,ee=!!S&&!R,me=ee&&Te.menu,ge=j=>(y({menu:!1,fonte:j}),S(j)),he=!!(l&&l.ready)&&(R||!(o||"").trim()&&!h.length),le=!!(l&&l.ready)&&!R&&h.length>0&&!(o||"").trim();return w`<div class="chat">
    <div class="chat-head">
      <span class="chat-title">${e("message-circle")}Conversa</span>
      ${a.length?w`<button type="button" class="text-btn chat-nova" aria-label="Nova conversa" @click=${()=>_()}>${e("plus")}<span>Nova conversa</span></button>`:z}
      <button type="button" class="icon-btn" tabindex="-1" aria-label="Fechar" @click=${()=>b()}>${e("x")}</button>
    </div>
    <div class="chat-log">
      ${a.length?a.map(I):P.length||t?w`<div class="chat-empty">${A()}</div>`:z}
      ${i?w`<div class="chat-msg ia"><div class="chat-bubble typing"><i></i><i></i><i></i></div></div>`:z}
      ${r?w`<div class="chat-error">${e("circle-alert")}<span>${r}</span></div>`:z}
    </div>
    ${a.length&&(Te.quick||Te.editing)?w`<div class="chat-quick">${A()}</div>`:z}
    ${me?w`<div class="chat-menu" role="menu">
          <button type="button" class="chat-op" role="menuitem" @click=${()=>ge("camera")}>${e("camera")}Tirar foto</button>
          <button type="button" class="chat-op" role="menuitem" @click=${()=>ge("fotos")}>${e("images")}Escolher fotos</button>
          <button type="button" class="chat-op" role="menuitem" @click=${()=>ge("arquivo")}>${e("file-text")}Escolher arquivo</button>
        </div>`:z}
    ${h.length?w`<div class="chat-files">${h.map((j,B)=>w`<div class="chat-file">${j.pdf?w`<span class="chat-pdf">${e("file-text")}</span>`:w`<img src=${j.url} alt="" width="36" height="36" decoding="async" />`}<span class="chat-file-n">${j.nome}</span><button type="button" class="icon-btn" aria-label=${`Tirar ${j.nome}`} @click=${()=>M(B)}>${e("x")}</button></div>`)}${ee&&h.length<Yt?w`<button type="button" class="chat-mais" @click=${()=>S(Te.fonte||"fotos")}>${e("plus")}<span>Adicionar mais</span></button>`:z}</div>`:z}
    <form class="chat-input" @submit=${j=>(j.preventDefault(),O())}>
      ${ee?w`<button type="button" class="icon-btn chat-clip ${me?"on":""}" aria-label="Anexar" title="Anexar" aria-expanded=${me?"true":"false"} ?disabled=${i} @click=${()=>y({menu:!Te.menu,quick:!1,editing:null})}>${e("paperclip")}<span class="cb-n">Anexar</span></button>`:z}
      ${R&&g?w`<button type="button" class="icon-btn chat-cancel" aria-label="Cancelar: não enviar o que falei" title="Cancelar" @click=${()=>g()}>${e("x")}<span class="cb-n">Cancelar</span></button>`:z}
      <textarea rows="1" data-size="off" .value=${o} placeholder=${R?"Ouvindo\u2026":"Pergunte o que quiser"} aria-label="Mensagem para a IA" ?disabled=${R}
        enterkeyhint=${pn()?"enter":"send"}
        @input=${j=>p(j.target.value)}
        @keydown=${j=>{j.key==="Enter"&&!j.shiftKey&&!j.isComposing&&j.keyCode!==229&&!pn()&&(j.preventDefault(),O())}}></textarea>
      ${a.length&&(P.length||t)&&!R&&!h.length?w`<button type="button" class="icon-btn chat-qbtn ${Te.quick||Te.editing?"on":""}" aria-label="Perguntas prontas" aria-expanded=${Te.quick||Te.editing?"true":"false"} title="Perguntas prontas" @click=${()=>y({quick:!(Te.quick||Te.editing),editing:null,menu:!1})}>${e("sparkles")}<span class="cb-n">Perguntas prontas</span></button>`:z}
      ${le?w`<button type="button" class="icon-btn chat-mic chat-falar2" aria-label="Falar: junto com os arquivos" title="Falar" ?disabled=${i||l.starting} @click=${()=>f()}>${e("mic")}<span class="cb-n">Falar</span></button>`:z}
      ${he?w`<button type="button" class="icon-btn chat-mic ${R?"on":""}" aria-label=${R?"Pronto: enviar o que falei":"Falar"} ?disabled=${i||l.starting} @click=${()=>f()}>${e(R?"check":"mic")}<span class="cb-n">${R?"Pronto":"Falar"}</span></button>`:w`<button type="submit" class="icon-btn chat-send" aria-label="Enviar" ?disabled=${i||R||!((o||"").trim()||h.length)}>${e("send")}<span class="cb-n">Enviar</span></button>`}
    </form>
  </div>`}var vn=`
  .chat { display: flex; flex-direction: column; height: min(78vh, 680px); margin: -4px -4px 0; }
  /* o PADROES.md (o dono: "o bot\xE3o de conversar deve abrir na lateral e n\xE3o em tela nova"): no computador, a Conversa \xE9 um
     painel na lateral direita, da altura da tela; a tela continua \xE0 vista. O app p\xF5e as classes sheet-chat e chat-scrim. */
  @keyframes chat-lado { from { transform: translateX(48px); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (min-width: 1000px) {
    .sheet.sheet-chat { left: auto !important; right: 0 !important; top: 0 !important; bottom: 0 !important; width: 440px !important; max-width: 440px !important; height: auto !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; padding: 18px 20px 20px !important; border-left: 1px solid var(--rv-line); display: flex; flex-direction: column; animation-name: chat-lado !important; }
    .sheet.sheet-chat > .grab { display: none; }
    .sheet.sheet-chat .chat { flex: 1; min-height: 0; height: auto; margin: 0; }
    .scrim.chat-scrim { background: rgba(0, 0, 0, 0.12) !important; backdrop-filter: none !important; }
  }
  .chat-head { display: flex; align-items: center; gap: 10px; padding: 0 0 10px; }
  .chat-title { display: inline-flex; align-items: center; gap: 8px; flex: 1; font-weight: 700; font-size: 18px; }
  .chat-title .i { width: 30px; height: 30px; padding: 6px; border-radius: 9px; background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-head .text-btn { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  @media (max-width: 340px) { .chat-nova span { display: none; } }
  .chat-head .text-btn .i { width: 16px; height: 16px; }
  .chat-log { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 6px 2px 12px; overscroll-behavior: contain; }
  /* as perguntas prontas no meio da largura, uma por linha, como no CorrerIA (igual em todos os apps) */
  .chat-empty { margin: auto 0 0; color: var(--rv-muted); font-size: 15px; line-height: 1.45; text-align: center; }
  .chat-empty p { margin: 0 0 12px; }
  .chat-ex { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .chat-ex .pick { font-size: 14px; padding: 8px 12px; min-height: 0; max-width: 100%; display: inline-flex; align-items: center; gap: 6px; text-align: left; }
  .chat-ex .pick .i { width: 16px; height: 16px; flex: none; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-msg { display: flex; flex-direction: column; gap: 6px; max-width: 88%; }
  .chat-msg.me { align-self: flex-end; align-items: flex-end; }
  .chat-msg.ia { align-self: flex-start; }
  .chat-bubble { padding: 10px 14px; border-radius: 18px; font-size: 15.5px; line-height: 1.42; white-space: pre-wrap; overflow-wrap: anywhere; }
  .chat-msg.me .chat-bubble { background: var(--rv-accent); color: var(--rv-on-accent, #fff); border-bottom-right-radius: 6px; }
  .chat-msg.ia .chat-bubble { background: color-mix(in srgb, var(--rv-muted) 14%, transparent); color: var(--rv-text); border-bottom-left-radius: 6px; }
  .chat-bubble.typing { display: inline-flex; gap: 5px; padding: 14px 16px; }
  .chat-bubble.typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--rv-muted); animation: chat-dot 1.2s infinite ease-in-out; }
  .chat-bubble.typing i:nth-child(2) { animation-delay: 0.15s; }
  .chat-bubble.typing i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes chat-dot { 0%, 80%, 100% { opacity: 0.25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
  .chat-acts { display: grid; gap: 8px; width: 100%; min-width: min(300px, 80vw); }
  .chat-act { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 10px; border-radius: 14px; border: 1.5px solid var(--rv-line); }
  .chat-act.done { opacity: 0.7; }
  .chat-act.failed { border-color: var(--rv-late, #e5484d); }
  .chat-act-ic { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; flex: none; background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-act-ic .i { width: 16px; height: 16px; }
  .chat-act-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: 14.5px; font-weight: 600; }
  .chat-act-tx small { font-weight: 400; font-size: 12.5px; color: var(--rv-muted); }
  .chat-act-ok { font-size: 13px; font-weight: 600; color: var(--rv-muted); padding: 0 8px; }
  .chat-act .btn.sm { min-height: 36px; padding: 0 14px; gap: 6px; }
  .chat-act .btn.sm .i, .chat-all .i { width: 16px; height: 16px; }
  .chat-all { justify-self: start; }
  .chat-error { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; color: var(--rv-late, #e5484d); }
  .chat-error .i { width: 18px; height: 18px; flex: none; }
  .chat-input { display: flex; align-items: flex-end; gap: 8px; padding-top: 10px; border-top: 1px solid var(--rv-line); }
  .chat-input textarea { flex: 1; min-width: 0; resize: none; max-height: 120px; min-height: 46px; padding: 12px 14px; border-radius: 16px; border: 1.5px solid var(--rv-line-strong, var(--rv-line)); background: var(--rv-input-bg, transparent); color: var(--rv-text); font: inherit; font-size: 16px; line-height: 1.35; field-sizing: content; }
  .chat-input textarea:focus { outline: none; border-color: var(--rv-accent); }
  .chat-input .icon-btn { width: 46px; height: 46px; flex: none; border-radius: 14px; }
  /* PADROES.md (o dono, com o print da barra da Conversa larga: "em modo tela cheia pode colocar os labels nos bot\xF5es, isso vale para
     todos os apps"): com a barra larga (600 px ou mais), cada bot\xE3o com o nome ao lado do \xEDcone; estreita (o celular, a
     Conversa na lateral do computador), s\xF3 o \xEDcone */
  .chat-input { container-type: inline-size; }
  .chat-input .cb-n { display: none; }
  @container (min-width: 600px) {
    .chat-input .icon-btn:has(> .cb-n) { width: auto; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 16px 0 12px; font-size: 14px; font-weight: 600; line-height: 1; white-space: nowrap; }
    .chat-input .cb-n { display: inline; }
  }
  .chat-send { background: var(--rv-accent); color: var(--rv-on-accent, #fff); }
  .chat-send:disabled { opacity: 0.4; }
  .chat-mic.on { background: var(--rv-late, #e5484d); color: #fff; }
  .chat-qbtn.on, .chat-clip.on { background: var(--rv-accent-soft); color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-input textarea::placeholder { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chat-menu { display: grid; gap: 2px; margin-top: 8px; padding: 6px; border-radius: 16px; border: 1.5px solid var(--rv-line); }
  .chat-op { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 0 12px; border-radius: 12px; font: inherit; font-size: 16px; color: var(--rv-text); text-align: left; background: none; border: 0; cursor: pointer; }
  .chat-op:active { background: var(--rv-accent-soft); }
  .chat-op .i { width: 20px; height: 20px; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-files { display: grid; gap: 6px; margin-top: 8px; }
  .chat-file { display: flex; align-items: center; gap: 10px; padding: 4px 4px 4px 6px; border-radius: 12px; border: 1.5px solid var(--rv-line); font-size: 14px; }
  .chat-file img, .chat-file .chat-pdf { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; flex: none; display: grid; place-items: center; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-file-n { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chat-file .icon-btn { width: 36px; height: 36px; flex: none; }
  .chat-mais { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 46px; border-radius: 12px; border: 1.5px dashed var(--rv-line-strong, var(--rv-line)); background: transparent; color: var(--rv-accent-ink, var(--rv-accent)); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  .chat-mais svg { width: 18px; height: 18px; }
  .chat-arq { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; }
  .chat-arq .i { width: 15px; height: 15px; flex: none; }
  .chat-quick { max-height: 42vh; overflow-y: auto; padding: 10px 2px; border-top: 1px solid var(--rv-line); text-align: center; }
  .chat-ed-open { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; }
  .chat-ed-open .i { width: 16px; height: 16px; }
  .chat-ed { display: grid; gap: 8px; color: var(--rv-text); text-align: left; }
  .chat-ed-h { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; }
  .chat-ed-h .i { width: 18px; height: 18px; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-ed-dobra { display: flex; width: 100%; min-height: 40px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 700; font-size: 15px; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .chat-ed-dobra > span:not(.chat-ed-seta) { flex: 1; min-width: 0; }
  .chat-ed-seta { flex: none; display: grid; place-items: center; transition: transform 0.2s; }
  .chat-ed-dobra .chat-ed-seta .i { width: 20px; height: 20px; color: var(--rv-muted); }
  .chat-ed-dobra[aria-expanded="false"] .chat-ed-seta { transform: rotate(-90deg); }
  .chat-ed-dobra:focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 4px; border-radius: 12px; }
  .chat-ed-row { display: flex; align-items: center; gap: 8px; padding: 4px 0 4px 12px; border-radius: 12px; border: 1.5px solid var(--rv-line); font-size: 14.5px; }
  .chat-ed-row span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .chat-ed-txt { flex: 1; min-width: 0; min-height: 24px; padding: 6px 0; border: 0; background: none; color: inherit; font: inherit; font-size: 14.5px; line-height: 1.35; resize: none; field-sizing: content; overflow-wrap: anywhere; }
  .chat-ed-txt:focus { outline: none; }
  .chat-ed-row:has(.chat-ed-txt:focus) { border-color: var(--rv-accent); }
  .chat-ed-row .icon-btn { width: 40px; height: 40px; flex: none; }
  .chat-ed-new { display: flex; gap: 8px; }
  .chat-ed-mais { margin-top: 6px; }
  .chat-ed-modelo { width: 100%; background: none; color: inherit; font: inherit; font-size: 14.5px; text-align: left; cursor: pointer; border-style: dashed; padding-right: 0; }
  .chat-ed-mais-ic { width: 40px; height: 40px; flex: none !important; display: grid; place-items: center; color: var(--rv-accent-ink, var(--rv-accent)); }
  .chat-ed-mais-ic .i { width: 20px; height: 20px; }
  .chat-ed-new input { flex: 1; min-width: 0; min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--rv-line-strong, var(--rv-line)); background: var(--rv-input-bg, transparent); color: var(--rv-text); font: inherit; font-size: 15px; }
  .chat-ed-new input:focus { outline: none; border-color: var(--rv-accent); }
  .chat-ed-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .chat-ed .btn.sm { min-height: 44px; justify-content: center; gap: 6px; }
  .chat-ed .btn.sm .i { width: 16px; height: 16px; }
`;var Do=[["calendarios","/mais/calendarios","Calend\xE1rios","layers","Nome, cor e quais aparecem na agenda."],["rotinas","/mais/rotinas","Rotinas","repeat","Rotinas, rem\xE9dios, manuten\xE7\xF5es e contas cadastrados."],["recompensas","/mais/recompensas","Pontos e dem\xE9ritos","award","Dem\xE9ritos e o que vale pontos."],["avisos","/mais/avisos","Pessoas e f\xE9rias","users","Pessoas, pets e os dias fora."],["graficos","/graficos","Gr\xE1ficos","chart-column","Agenda, dias da semana, rem\xE9dios, rotinas e pontos."],["relatorio","/relatorio","Relat\xF3rio","clipboard-list","Resumo do per\xEDodo com op\xE7\xE3o de baixar em PDF."],["config","/config","Configura\xE7\xF5es","sliders-horizontal","Integra\xE7\xF5es, dados, apar\xEAncia e op\xE7\xF5es."],["sobre","/mais/sobre","Sobre","info","CorrerIA Code, os apps e o GitHub."]],Ca=[["integracoes","Integra\xE7\xF5es","blocks"],["dados","Dados","archive"],["aparencia","Apar\xEAncia","palette"],["opcoes","Op\xE7\xF5es","toggle-right"]],ud=Do.filter(([s])=>s!=="config").map(([s])=>s),So=Ca.map(([s])=>s);function Mo(s){let e=(s||"").replace(/\/+$/,"");if(e==="/calendario")return{name:"calendar"};if(e==="/recompensas")return{name:"rewards"};if(e==="/rotinas")return{name:"routines"};if(e==="/graficos")return{name:"graficos"};if(e==="/relatorio")return{name:"relatorio"};if(e==="/agendas")return{name:"more",tab:"calendarios"};if(e==="/config")return{name:"more",tab:So[0],config:!0};let t=/^\/(mais|config)\/([a-z]+)$/.exec(e);return t&&t[2]==="placar"?{name:"more",tab:"recompensas"}:t&&t[1]==="mais"&&t[2]==="ferias"?{name:"more",tab:"avisos"}:t&&So.includes(t[2])?{name:"more",tab:t[2],config:!0}:t&&t[1]==="config"?{name:"more",tab:So[0],config:!0}:t&&ud.includes(t[2])?{name:"more",tab:t[2]}:e==="/mais"||t&&t[1]==="mais"?{name:"more",tab:"menu"}:{name:"now"}}function Ea(s){return s.name==="calendar"?"/calendario":s.name==="rewards"?"/recompensas":s.name==="routines"?"/rotinas":s.name==="graficos"?"/graficos":s.name==="relatorio"?"/relatorio":s.name!=="more"?"":s.config?s.tab===So[0]?"/config":`/config/${s.tab}`:s.tab==="menu"?"/mais":`/mais/${s.tab}`}var Ta=s=>Ea(Mo(s)),Pa=s=>s.name==="more"&&s.tab!=="menu"||s.name==="graficos"||s.name==="relatorio";function Es(s){if(s.config)return"Configura\xE7\xF5es";let e=Do.find(([t])=>t===s.tab);return e?e[2]:"Mais"}function bn(s){return s.tab==="menu"?"Mais (o menu)":s.config?`Mais \u203A Configura\xE7\xF5es \u203A ${Ca.find(([e])=>e===s.tab)[1]}`:`Mais \u203A ${Es(s)}`}var Cs="";function xn(){let s=Cs;return Cs="",s}function wn(s=typeof window>"u"?null:window){let e={recompensas:"/recompensas",calendario:"/calendario",agora:"/",rotinas:"/mais/rotinas"},t=a=>{let o=new URL(a.location.href),i=e[o.searchParams.get("aba")];return i?(Cs=i==="/mais/rotinas"?String(o.searchParams.get("comodo")||"").trim().slice(0,80):"",o.searchParams.delete("aba"),o.searchParams.delete("comodo"),a.history.replaceState(a.history.state,"",o.href),i):null};if(!s)return null;try{let a=t(s);if(a)return a;if(s.parent&&s.parent!==s)return t(s.parent)}catch{}return null}function $n(s,e=typeof window>"u"?null:window){if(!e||!e.parent||e.parent===e)return()=>{};let t=null,a=o=>{if(o.source!==e.parent||e.location&&o.origin&&o.origin!==e.location.origin||!o.data||o.data.type!=="home-assistant/properties")return;let i=String(o.data.route&&o.data.route.path||"").replace(/\/+$/,"");i!==t&&(t=i,i&&s(i))};e.addEventListener("message",a);try{e.parent.postMessage({type:"home-assistant/subscribe-properties"},"*")}catch{}return()=>e.removeEventListener("message",a)}function _n(s){let e=/^\/mais\/rotinas(?:\/comodo\/(.+))?$/.exec(s||"");if(e){let t=e[1]||"";try{t=decodeURIComponent(t)}catch{}return{path:"/mais/rotinas",room:t.trim().slice(0,80)}}return["/calendario","/recompensas"].includes(s)?{path:s,room:""}:null}function yn(s){let e=new URLSearchParams(s||"");return e.has("janela")&&e.has("novo")?{tipo:String(e.get("novo")||"").slice(0,20)}:null}function kn(s){let e=/^\/novo\/([a-z_]{1,20})$/.exec(String(s||"").replace(/\/+$/,""));return e?e[1]:""}var An=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Sn="cronologia-conversa",Dn=s=>`${s.slice(8,10)}/${s.slice(5,7)}`,md=s=>{let[e,t]=s.split(":").map(Number),a=Math.min(1439,e*60+t+60);return`${String(Math.floor(a/60)).padStart(2,"0")}:${String(a%60).padStart(2,"0")}`},Mn=s=>class extends s{_chatState(){if(!this._chat){let e=[];try{e=JSON.parse(sessionStorage.getItem(Sn)||"[]")}catch{}this._chat={messages:Array.isArray(e)?e:[],draft:"",busy:!1,error:"",rec:null,files:[]}}return this._chat}_setChat(e){if(this._chat={...this._chatState(),...e},"messages"in e)try{sessionStorage.setItem(Sn,JSON.stringify(this._chat.messages.slice(-30)))}catch{}this.requestUpdate()}_renderChatBtn(){return!this._aiOn()||!(this._ai&&this._ai.ready)?u:n`<button class="mic-top chat-top" aria-label="Conversar com a IA" title="Conversar com a IA" @click=${()=>this._openChat()}>${An("message-circle")}<span class="top-lbl">Conversar</span></button>`}_openChat(){ko(),this._colar||(this._colar=e=>{let t=this._chatState();if(this._sheet!=="chat"||t.busy||t.rec)return;let a=mn(e);a&&this._chatAddFiles(a)},document.addEventListener?.("paste",this._colar)),this._openSheet("chat",{}),this._chatScroll=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(".chat-input textarea");e&&window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches&&e.focus()})}_renderChatSheet(){let e=this._chatState(),t=this._voice||{};return gn({lit:{html:n,nothing:u},icon:An,app:"cronologia",onRedraw:()=>this.requestUpdate(),messages:e.messages,draft:e.draft,busy:e.busy,error:e.error,voice:{ready:!!t.ready&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),on:e.rec==="on",starting:e.rec==="starting"},examples:this._chatExamples(),models:this._chatModels(),onDraft:a=>this._setChat({draft:a}),onSend:a=>this._chatSend(a),onMic:()=>this._chatMic(),onMicCancel:()=>this._chatMicCancel(),onAction:(a,o)=>this._chatDo(a,o),onAll:a=>this._chatDoAll(a),onClear:()=>this._setChat({messages:[],error:""}),onClose:()=>this._closeSheet(),files:e.files||[],onAttach:a=>this._chatAttach(a),onFileRemove:a=>this._setChat({files:(e.files||[]).filter((o,i)=>i!==a)})})}_chatAttach(e){if(e==="camera")return this._openCamera({chat:!0});let t=document.createElement("input");t.type="file",t.accept=e==="fotos"?"image/*":"image/*,application/pdf",t.multiple=!this._isHaAndroid(),t.style.display="none",t.addEventListener("change",()=>{let a=Array.from(t.files||[]);t.remove(),a.length&&this._chatAddFiles(a)}),document.body.appendChild(t),t.click()}async _chatAddFiles(e){let{files:t,error:a}=await Ao(e,this._chatState().files||[]);this._setChat({files:t,error:a}),this._chatScroll=!0}_chatAddShots(e){let t=this._chatState().files||[],a=[...t,...e.map((o,i)=>({nome:`Foto ${t.length+i+1}.jpg`,pdf:!1,mime:o.mime||"image/jpeg",data:o.data,url:o.url}))];this._setChat({files:a.slice(0,Yt),error:a.length>Yt?`At\xE9 ${Yt} arquivos por mensagem.`:""}),this._sheet!=="chat"&&this._openChat()}_chatPool(){let e=!!(this._scoreOn&&this._scoreOn()),t=!!(this._resolviaOn&&this._resolviaOn()),a=(o,i=!0)=>i?[o]:[];return[...a("O que tenho hoje?"),...a("O que tenho amanh\xE3?"),...a("Quais rem\xE9dios faltam hoje?"),...a("Quais rotinas est\xE3o atrasadas?"),...a("Tem conta para pagar esta semana?"),...a("Estou livre amanh\xE3 \xE0 tarde?"),...a("O que tenho esta semana?"),...a("Resume o meu dia"),...a("Quando \xE9 o meu pr\xF3ximo compromisso?"),...a("Quais compromissos tenho no fim de semana?"),...a("O que tenho na pr\xF3xima semana?"),...a("Quem est\xE1 ganhando o placar?",e),...a("Quantos pontos eu tenho?",e),...a("O que ainda d\xE1 pontos hoje?",e),...a("Qual \xE9 o pr\xEAmio deste per\xEDodo?",e),...a("Qual \xE9 a pr\xF3xima manuten\xE7\xE3o da casa?"),...a("Tem manuten\xE7\xE3o vencida?"),...a("Quais rem\xE9dios eu tomo de manh\xE3?"),...a("J\xE1 tomei todos os rem\xE9dios de hoje?"),...a("Quais contas vencem este m\xEAs?"),...a("Tem alguma conta atrasada?"),...a("Quais rotinas s\xE3o minhas hoje?"),...a("Quem faz o qu\xEA hoje em casa?"),...a("Quais tarefas do ResolvIA vencem hoje?",t),...a("O que ficou para amanh\xE3?"),...a("Quais compromissos se repetem toda semana?"),...a("Qual \xE9 o pr\xF3ximo rem\xE9dio?"),...a("Qual dia da semana est\xE1 mais cheio?"),...a("Quais compromissos tenho este m\xEAs?"),...a("Quais rotinas da manh\xE3 ainda faltam?"),...a("Quais compromissos s\xE3o da casa toda?")]}_chatExamples(){let e=this._shownView?this._shownView():this._view(),t=e.name==="calendar"?["O que tenho esta semana?","Estou livre amanh\xE3 \xE0 tarde?"]:e.name==="rewards"&&this._scoreOn&&this._scoreOn()?["Quem est\xE1 ganhando o placar?","O que ainda d\xE1 pontos hoje?"]:[];return[...new Set([...t,...this._chatPool()])].slice(0,6)}_chatModels(){let e=this._chatExamples();return this._chatPool().filter(t=>!e.includes(t)).slice(0,20)}_chatScreen(){let e=this._shownView?this._shownView():this._view();if(e.name==="calendar"){let t=this._cursor?Y(this._cursor):"";return`Calend\xE1rio${t?`, no dia ${Dn(t)}`:""}`}return e.name==="rewards"?"Recompensas (placar, pr\xEAmios e extrato)":e.name==="routines"?"Rotinas (rotinas, rem\xE9dios, manuten\xE7\xF5es e contas cadastrados)":e.name==="more"?bn(e):"Agora (o dia de hoje: agenda, rem\xE9dios, rotinas e contas)"}_chatContext(){let e=new Date(this._now||Date.now()),t=X(e),a=this._view().name==="calendar"&&this._cursor&&this._cursor>t?X(this._cursor):t,o=this._ix(),i=m=>(this._cal(m)||{}).name||"",r=new Map((this._peopleCals&&this._peopleCals()||[]).map(m=>[m.cal,m.name])),l=(this._events(a,H(a,31))||[]).filter(m=>!m.kind&&!m.todo&&!m.gerencia),c=l.sort((m,f)=>m.start-f.start).slice(0,150).map(m=>({titulo:m.summary||"",data:Y(m.start),inicio:m.allDay?null:ae(m.start),fim:m.allDay?null:ae(m.end),calendario:i(m.cal),de:r.get(m.cal)||"",local:Z(m.location||"",120),notas:Z(String(m.description||"").replace(/\s+/g," ").trim(),200)})),d=this._score?this._score():null,h=this._todos?this._todos():{items:[]},p=this._away&&this._away();return{tela:`${this._chatScreen()}${p&&this._awayNow()?`; a fam\xEDlia est\xE1 de f\xE9rias at\xE9 ${p.to} (rotinas, tarefas e manuten\xE7\xE3o pausadas)`:""}`,criar:!!this._defaultCal(),agenda:c,rotinas:(o.routines||[]).map(m=>({id:m.key,nome:m.summary,feito:!!m.done,pulada:!!(m.done&&m.done.skipped),periodo:(Re(m.period)||{}).label||"",hora:m.time||null,quem:m.who||"",pontos:m.points||0,atrasada:!m.done&&(m.late>0||!!m.yesterday)})),remedios:(o.meds||[]).map(m=>({id:m.key,nome:m.summary,hora:m.time||null,quem:m.who||"",dose:m.dose||"",estado:m.state||""})),contas:(this._billsList?this._billsList():[]).filter(m=>!m.paid).map(m=>({nome:m.title,valor:m.value==null?null:Number(m.value),vence:m.due,atrasada:!!m.overdue})),manutencao:(o.maint||[]).map(m=>({nome:m.summary,vence:m.due,estado:m.state})),placar:d&&this._scoreOn&&this._scoreOn()?(d.rows||[]).map(m=>({pessoa:m.name,pontos:m.points})):[],recompensas:d&&this._scoreOn&&this._scoreOn()?{periodo:d.current&&d.current.label||"",premio:d.current&&(d.current.reward||Object.entries(d.current.prizes||{}).map(([m,f])=>`${m}: ${f}`).join(" \xB7 "))||"",extrato:(d.log||[]).slice(0,15).map(m=>({quando:String(m.at||"").slice(0,16).replace("T"," "),pessoa:m.who||"",pontos:Number(m.points)||0,o_que:m.title||""})),demeritos:(this._demerits&&this._demerits()||[]).map(m=>({nome:m.title,pontos:m.points}))}:null,cadastros:(o.catalog||[]).slice(0,200).map(m=>({tipo:m.kind||"",nome:m.summary||"",quem:m.who||"",quando:m.time||(Re(m.period)||{}).label||"",repete:m.kind==="manutencao"?`a cada ${Ce(m.every)}`:m.after?`volta ${Ce(m.after)} depois de feita`:m.rrule?nt(m.rrule):"uma vez",proxima:m.next||null,dose:m.dose||"",valor:m.value==null?null:Number(m.value),atrasada:!!m.late})),cadastros_total:(o.catalog||[]).length,pessoas:(o.people||[]).map(m=>({nome:m.name,pet:!!m.pet,calendario:i([...r].find(([,f])=>f===m.name)?.[0])})),eu:this._user&&(this._user.person||this._user.name)||"",tarefas:(h&&h.items||[]).filter(m=>!m.done).slice(0,60).map(m=>({nome:m.summary,lista:m.listName||"",prazo:m.undated||!m.due?null:String(m.due).slice(0,10),atrasada:!!m.overdue})),agenda_total:l.length,tarefas_total:(h&&h.items||[]).filter(m=>!m.done).length}}async _chatSend(e){let t=this._chatState();if(t.busy)return;let a=t.files||[],o=a.length?{role:"user",text:e,anexos:a.map(r=>r.nome)}:{role:"user",text:e},i=[...t.messages,o];this._setChat({messages:i,draft:"",busy:!0,error:"",files:[]}),this._chatScroll=!0;try{let r={messages:i.map(d=>({role:d.role,text:d.text||(d.actions||[]).map(h=>h.label).join("; "),...d.anexos?{anexos:d.anexos}:{}})),context:this._chatContext()},l=a.length?await this.api.chat({...r,files:a.map(d=>({data:d.data,mime:d.mime,nome:d.nome}))}):await this.api.call("cronologia/ai/chat",r);for(let d of a)d.url&&URL.revokeObjectURL(d.url);let c=(l.actions||[]).map(d=>({...d,label:this._chatLabel(d),icon:d.tipo==="evento"?"calendar-plus":d.tipo==="tomei"?"pill":"check",state:"todo"}));this._setChat({messages:[...this._chatState().messages,{role:"ia",text:l.reply||"",actions:c}],busy:!1})}catch(r){this._setChat({busy:!1,error:r.message||"A IA n\xE3o respondeu. Tente de novo.",...a.length?{files:a,messages:this._chatState().messages.filter(l=>l!==o)}:{}})}this._chatScroll=!0}_chatLabel(e){return e.tipo==="evento"?`Marcar "${Z(e.titulo,60)}" \xB7 ${Dn(e.data)}${e.inicio?` \xE0s ${e.inicio}`:""}`:e.tipo==="tomei"?`Tomei "${Z(e.nome,60)}"${e.hora?` (${e.hora})`:""}`:`"${Z(e.nome,60)}" feita`}_setAction(e,t,a){let o=this._chatState().messages.map((i,r)=>r===e?{...i,actions:i.actions.map((l,c)=>c===t?{...l,...a}:l)}:i);this._setChat({messages:o})}async _chatDo(e,t){let a=((this._chatState().messages[e]||{}).actions||[])[t];if(!a||a.state==="done"||a.state==="doing")return;this._setAction(e,t,{state:"doing",note:""});let o="";try{if(a.tipo==="evento"){let i=this._defaultCal();if(!i)throw new Error("Nenhum calend\xE1rio para criar eventos.");let r=this._eventFromForm({title:a.titulo,date:a.data,endDate:"",allDay:!a.inicio,start:a.inicio||"",end:a.inicio?a.fim||md(a.inicio):"",repeat:"",rrule:"",location:"",notes:""});await this.api.createEvent(i,r),o=Z((this._cal(i)||{}).name||"",30)}else await this.api.setCheck(a.id,!0,a.tipo==="tomei"?"remedio":"rotina");this._haptic&&this._haptic("success"),this._setAction(e,t,{state:"done",note:o})}catch(i){this._setAction(e,t,{state:"failed",note:i.message||"N\xE3o deu certo."})}}async _chatDoAll(e){let t=(this._chatState().messages[e]||{}).actions||[];for(let a=0;a<t.length;a++)t[a].state!=="done"&&await this._chatDo(e,a)}async _chatMic(){let e=this._chatState();if(e.rec==="on"){let a=this._chatRec;if(this._chatRec=null,clearTimeout(this._chatRecTimer),!a)return this._setChat({rec:null});let o=a.stop();if(this._setChat({rec:null}),o.length<16e3*.4)return this._setChat({error:"N\xE3o ouvi nada. Toque no microfone e fale."});this._setChat({busy:!0,error:""});try{let i=await this.api.voiceText(o);this._setChat({busy:!1}),i&&i.text&&this._chatSend(i.text)}catch(i){this._setChat({busy:!1,error:i.message||"N\xE3o consegui transcrever."})}return}if(e.rec)return;let t=new aa(()=>{});this._chatRec=t,this._setChat({rec:"starting",error:""});try{await t.start()}catch(a){return t.cancel(),this._chatRec=null,this._setChat({rec:null,error:$o(a)})}if(this._chatRec!==t)return t.cancel();this._setChat({rec:"on"}),this._chatRecTimer=setTimeout(()=>this._chatState().rec==="on"&&this._chatMic(),120*1e3)}_chatMicCancel(){clearTimeout(this._chatRecTimer),this._chatRec&&this._chatRec.cancel(),this._chatRec=null,this._setChat({rec:null,error:""})}_chatStop(){clearTimeout(this._chatRecTimer),this._chatRec&&this._chatRec.cancel(),this._chatRec=null,this._chat&&this._chat.rec&&(this._chat={...this._chat,rec:null})}_chatAfterRender(){if(!this._chatScroll||this._sheet!=="chat")return;this._chatScroll=!1;let e=this.renderRoot.querySelector(".chat-log");e&&(e.scrollTop=e.scrollHeight)}};var En={semana:{label:"Semanal",noun:"semana"},quinzena:{label:"Quinzenal",noun:"quinzena"},mes:{label:"Mensal",noun:"m\xEAs"}};var qs=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],fd=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];var Cn=s=>{let[e,t,a]=String(s).slice(0,10).split("-").map(Number);return new Date(e,t-1,a)};function ia(s,e,t){let a=typeof s=="string"?Cn(s):s,o=typeof e=="string"?Cn(e):e,i=new Date(o.getFullYear(),o.getMonth(),o.getDate()-1);return t==="mes"?`${fd[a.getMonth()].replace(/^./,r=>r.toUpperCase())}${a.getFullYear()!==new Date().getFullYear()?` de ${a.getFullYear()}`:""}`:a.getMonth()===i.getMonth()?`${a.getDate()} a ${i.getDate()} de ${qs[i.getMonth()]}`:`${a.getDate()} ${qs[a.getMonth()]} a ${i.getDate()} ${qs[i.getMonth()]}`}var tt={CREATE:1,UPDATE:4,DUE_DATE:16,DUE_DATETIME:32,DESCRIPTION:64},Tn="cronologia.todo_list",de=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Dt="laranja";var Co=s=>s.allDay?Q(s.due):new Date(s.due);function zs(s,e){if(s.undated)return"sem prazo";let t=Co(s),a=ue(t,e),o=s.allDay?"":` \xE0s ${ae(t)}`;return s.done?"conclu\xEDda":s.overdue?a===0?`venceu hoje${o}`:a===-1?`venceu ontem${o}`:`venceu h\xE1 ${-a} dias`:a===0?s.allDay?"vence hoje":`hoje${o}`:a===1?`amanh\xE3${o}`:`${xe(t,e,{long:!1,cap:!1})}${o}`}function gd(s,e){return s.done||s.undated?"":s.overdue?"late":ue(Co(s),e)===0?"today":""}var Pn=s=>s?s===1?"todo dia":s===7?"toda semana":s===14?"a cada 2 semanas":s===30?"todo m\xEAs":`a cada ${s} dias`:"",qn=s=>class extends s{_todosAll(){return this._ix().todos||{lists:[],items:[]}}_todos(){let e=this._todosAll(),t=this._listOwners(),a=this._me(),o=a&&(this._ix().people||[]).some(d=>d.person&&F(d.name)===F(a));if(!Object.keys(t).length||!o)return e;let i=this._todosView,r=JSON.stringify(t);if(i&&i.src===e&&i.me===a&&i.key===r)return i.view;let l=d=>!t[d]||F(t[d])===F(a),c={...e,lists:e.lists.filter(d=>l(d.id)),items:e.items.filter(d=>l(d.list))};return this._todosView={src:e,me:a,key:r,view:c},c}_listOwners(){let e=this._todosAll().app;return e&&e.donos||this._app("todo_owner",null)||{}}_ownersFromResolvia(){let e=this._todosAll().app;return!!(e&&e.donos)}_todoOwners(){let e=(this._ix().people||[]).filter(a=>a.person).map(a=>a.name),t=this._score&&this._score();return[...new Set([...e,...t&&t.participants||[]])]}_todoEvents(e,t){if(this._app("todo_off_calendar",!1))return[];let a=this._todos();return(!this._tEvCache||this._tEvCache.t!==a)&&(this._tEvCache={t:a,list:a.items.filter(o=>!o.undated).map(o=>{let i=Co(o);return{key:o.key,cal:"todo",uid:null,rid:null,rrule:null,summary:o.summary,description:o.description,location:"",allDay:o.allDay,start:i,end:o.allDay?H(i,1):new Date(i.getTime()+30*6e4),raw:{},kind:null,todo:o}})}),this._tEvCache.list.filter(o=>o.start<t&&o.end>e&&!(this._awayDay&&this._awayDay(o.start)))}_abrirTarefa(e){let t=this._todosAll().items.find(l=>l.key===e),a=this._todosAll().app,o=a&&a.tela;if(!t||!t.uid||!o||this._janela)return this._openSheet("todo",{key:e});let i=`${o}/?novo=item&janela=1&editar=${encodeURIComponent(t.uid)}&lista=${encodeURIComponent(t.list)}`,r={key:e,url:i,nome:t.summary,pronto:!1,fim:!1};return this._rvq=r,this._rvOuvir&&window.removeEventListener("message",this._rvOuvir),this._rvOuvir=l=>{let c=this.renderRoot&&this.renderRoot.querySelector(".sheet-rv iframe");this._rvq!==r||!c||l.source!==c.contentWindow||l.origin!==location.origin||!l.data||typeof l.data.novo!="string"||(l.data.novo==="pronto"?(r.pronto=!0,this.requestUpdate()):l.data.novo==="salvo"?this._rvFim(r,typeof l.data.nome=="string"&&l.data.nome.slice(0,120)||t.summary):l.data.novo==="fechou"&&this._rvFim(r,null))},window.addEventListener("message",this._rvOuvir),r.tempo=setTimeout(()=>{if(!(r.pronto||r.fim)){if(this._sheet!=="rvtodo"||this._rvq!==r)return void this._rvFim(r,null);this._showToast("O ResolvIA n\xE3o abriu."),this._rvFim(r,null).then(()=>this._openSheet("todo",{key:e}))}},1e4),this._openSheet("rvtodo",null)}_rvFim(e,t){return e.fim?Promise.resolve():(e.fim=!0,clearTimeout(e.tempo),this._rvOuvir&&window.removeEventListener("message",this._rvOuvir),this._rvOuvir=null,t&&this._showToast(`Tarefa salva no ResolvIA: ${Z(t,40)}`),this._sheet==="rvtodo"?this._closeSheet():Promise.resolve())}_rvFechar(){let e=this._rvq;if(!e||e.fim||!e.pronto)return this._rvFim(e||{fim:!1},null);let t=this.renderRoot&&this.renderRoot.querySelector(".sheet-rv iframe");if(t&&t.contentWindow)t.contentWindow.postMessage({novo:"fechar"},location.origin);else return this._rvFim(e,null);return Promise.resolve()}_renderRvTarefa(){let e=this._rvq;return e?n`<div class="rv-espera" aria-hidden="true">${de("hourglass")}<span>Abrindo o ResolvIA…</span></div><iframe title="Tarefa no ResolvIA" src=${e.url}></iframe>`:u}async _todoDone(e,t,a=null){let o=async i=>{this._sheet==="who"&&await this._closeSheet();try{let r=await this.api.setTodo(e.list,e.uid,t,i);this._haptic(t?"success":"light"),t&&r&&r.points?this._doneToast(e,r.who,r.points,{reassignKey:r.key}):this._showToast(`${Z(e.summary,28)}: ${t?"conclu\xEDda":"reaberta"}`,{label:"Desfazer",run:()=>this.api.setTodo(e.list,e.uid,!t).catch(l=>this._showToast(l.message))})}catch(r){this._showToast(`N\xE3o consegui: ${r.message}`)}};return t&&e.points>0?a?o(a):this._withWho(e.points,e.summary,o):o("")}_renderTodosPanel(){if(this._awayNow&&this._awayNow())return u;let e=new Date(this._now),t=this._todos().items,a=!!(this._fullOn&&this._fullOn()),o=t.filter(h=>h.undated?!a:h.done?h.days===0:h.overdue||h.days<=1);if(!o.length)return u;let i=o.filter(h=>h.overdue),r=o.filter(h=>!h.done),l=this._todosOpen||a?o:o.slice(0,6),c=this._scoreOn()?(this._score()||{}).participants||[]:[],d=h=>{let p=h.points>0&&!h.done&&c.length&&c.length<=3,m=h.equips&&h.equips.length?h.equips:h.equip?[h.equip]:[],f=h.rooms&&h.rooms.length?h.rooms:h.room?[h.room]:[],g=gd(h,e),v=[Pn(h.every),h.listName].filter(Boolean).join(" \xB7 "),$=g?n`<span class="due-tag ${g}">${de(g==="late"?"circle-alert":"clock")}${zs(h,e)}</span>${v?` \xB7 ${v}`:""}`:[h.undated?"":zs(h,e),v].filter(Boolean).join(" \xB7 ");return n`<div class="chore todo ${h.done?"done":""} ${h.overdue?"late":""} ${h.undated?"sem":""}">
          <button class="chk sq ${h.done?"on":""}" @click=${()=>this._todoDone(h,!h.done)} aria-label="${h.done?"Reabrir":"Concluir"} ${h.summary}">${h.done?de("check"):u}</button>
          <button class="chore-tx" @click=${()=>this._abrirTarefa(h.key)}><b>${h.summary}</b><small>${p?n`<span class="pts-inline">+${h.points}</span> · ${$}`:$}</small>${oa(f.map(_=>_.nome),m.map(_=>_.nome),this._roomNamesAll())}</button>
          ${p?this._renderQuickWho(h.summary,h.points,_=>this._todoDone(h,!0,_)):h.points>0&&this._scoreOn()?n`<span class="pts ${h.done?"got":""}">+${h.points}</span>`:u}
        </div>`};return n`<div class="panel todos ${i.length?"alert":""}" id="tarefas">
        ${this._panelHead("list-checks","violet",o.some(h=>h.undated)?"Tarefas":"Tarefas com prazo",i.length?K(i.length,"atrasada","atrasadas"):r.length?`${r.length} para fazer`:"tudo feito",{smallCls:i.length?"late":""})}
        ${ve(l.filter(h=>!h.undated),h=>h.key,h=>d(h))}
        ${l.some(h=>h.undated)?n`${l.some(h=>!h.undated)?n`<div class="chores-head sub"><span class="overline">Sem prazo</span></div>`:u}
              ${ve(l.filter(h=>h.undated),h=>h.key,h=>d(h))}`:u}
        ${o.length>6&&!a?n`<button class="add-line" @click=${()=>(this._todosOpen=!this._todosOpen,this.requestUpdate())}>${de(this._todosOpen?"chevron-up":"chevron-down")}${this._todosOpen?"Mostrar menos":`Mais ${o.length-6}`}</button>`:u}
        ${a?u:n`<div class="panel-foot plain">${de("list-checks")}<span>Das listas do ResolvIA. Escolha quais aparecem em Mais › Configurações › Integrações.</span></div>`}
      </div>`}_renderTodoSheet(){let e=new Date(this._now),t=this._todos().items.find(o=>o.key===this._form.key);if(!t)return n`${this._sheetHead("Tarefa")}<p class="sheet-note top">Essa tarefa não está mais na lista.</p>`;let a=t.undated?null:Co(t);return n`
        <div class="ev-head">
          <span class="ev-swatch"></span>
          <div class="ev-head-text"><h3 class="display">${t.summary}</h3><p class="ev-cal">${t.listName} · <b>${zs(t,e)}</b></p></div>
          <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${de("x")}</button>
        </div>
        <div class="ev-facts">
          <div class="fact">${de("calendar-clock")}<span>${a?n`Prazo: ${ye(xe(a,e))}${t.allDay?"":` \xE0s ${ae(a)}`}`:"Sem prazo"}</span></div>
          <div class="fact">${de("list-checks")}<span>Lista ${t.listName} (ResolvIA)</span></div>
          ${(t.rooms&&t.rooms.length?t.rooms:t.room?[t.room]:[]).length?n`<div class="fact">${de("door-open")}<span>${Aa((t.rooms&&t.rooms.length?t.rooms:[t.room]).map(o=>o.nome),this._roomNamesAll()).join(", ")}</span></div>`:u}
          ${(t.equips&&t.equips.length?t.equips:t.equip?[t.equip]:[]).map(o=>n`<div class="fact">${de("package")}<span>${o.nome}${o.comodo&&!t.room?` (${o.comodo})`:""}</span></div>`)}
          ${t.every?n`<div class="fact">${de("repeat")}<span>Volta ${Pn(t.every)} depois de concluída</span></div>`:u}
          ${t.points>0&&this._scoreOn()?n`<div class="fact">${de("award")}<span>${t.points} pontos para quem concluir</span></div>`:u}
          ${t.description?n`<div class="fact notes">${de("file-text")}<span>${to(t.description).map(o=>o.url?n`<a href=${o.url} target="_blank" rel="noopener noreferrer">${o.url}</a>`:o.text)}</span></div>`:u}
        </div>
        <p class="sheet-note">${de("info")} O prazo, as notas e a repetição se mudam no ResolvIA.</p>
        <div class="sheet-actions">
          ${t.done?n`<button class="btn outline" @click=${()=>this._closeSheet().then(()=>this._todoDone(t,!1))}>${de("undo-2")}Reabrir</button>`:n`<button class="btn primary" @click=${()=>this._closeSheet().then(()=>this._todoDone(t,!0))}>${de("check")}Concluir${t.points>0&&this._scoreOn()?` \xB7 +${t.points}`:""}</button>`}
        </div>`}_todoLists(){return(this._app("todo_create_any",!1)===!0?this._todosAll():this._todos()).lists.filter(t=>!t.unavailable&&t.features&tt.CREATE)}_otherOwner(e){let t=this._listOwners()[e],a=this._me();return t&&!(a&&F(t)===F(a))?t:null}_openTodoForm({date:e=null}={}){let t=this._todoLists(),a="";try{a=JSON.parse(localStorage.getItem(Tn)||'""')}catch{}let o=t.find(i=>i.id===a)||t.find(i=>!i.hidden&&i.features&tt.DUE_DATE&&!this._otherOwner(i.id))||t.find(i=>!this._otherOwner(i.id))||t[0];this._openSheet("form",{mode:"add",kind:"tarefa",title:"",list:o?o.id:"",date:Y(e?X(e):X(new Date)),noDue:!1,timed:!1,time:"09:00",notes:""}),this.updateComplete.then(()=>{let i=this.renderRoot.querySelector(".sheet .ev-title-input");i&&i.focus()})}_todoDueOk(){return(this._todosAll().app||{}).prazos!==!1}_invLists(){let e=this._todosAll().app||{},t=e.comodos||[],a=(e.equipamentos||[]).map(o=>{let i=t.find(r=>r.nome===o.comodo);return{id:o.id,nome:o.nome,zona:"",roomId:i?i.id:null,roomName:o.comodo||""}});return{rooms:t,items:a}}_roomNamesAll(){return this._invLists().rooms.map(e=>e.nome)}_renderRoomEquipFields(e,{equips:t=!0,multiRoom:a=!1}={}){let{rooms:o,items:i}=this._invLists(),r=t?i:[];return!o.length&&!r.length?u:this._renderRoomEquipMulti(e,o,r,{multiRoom:a})}_renderRoomEquipMulti(e,t,a,{multiRoom:o=!1}={}){let i=e.equips||[],r=i.length>0,l=O=>[...new Set(O.map(P=>(a.find(y=>y.id===P)||{}).roomId).filter(P=>P&&t.some(y=>y.id===P)))],c=(t.find(O=>O.tipo==="bens")||{}).id||null,d=o?(e.rooms||(e.room?[e.room]:[])).filter(O=>t.some(P=>P.id===O)):e.room?[e.room]:[],h=r?l(i):d,p=c?e.where||(h.includes(c)?"bens":h.length||r?"casa":"nenhum"):"casa",m=p==="bens",f=p==="casa"?t.filter(O=>O.id!==c):[],g=p==="nenhum"?[]:c?a.filter(O=>O.roomId===c===m):a,v=d.filter(O=>O!==c),$=r?l(i):v,_=O=>{if(O===p)return;let P=O==="nenhum"?[]:i.filter(y=>(a.find(x=>x.id===y)||{}).roomId===c==(O==="bens"));this._setForm({where:O,equips:P,equipQ:"",equipMore:!1,equipAdding:!1,...O==="bens"?{room:c,rooms:[c]}:{room:null,rooms:[]}})},b=(O,P,y)=>n`<button class=${p===O?"on":""} aria-pressed=${p===O?"true":"false"} @click=${()=>_(O)}>${de(P)}<span>${y}</span></button>`,S=c?n`<div class="field where-field">
            <span class="flabel">Onde</span>
            <div class="seg where" role="group" aria-label="Nenhum, Casa ou Bens">${b("nenhum","x","Nenhum")}${b("casa","house","Casa")}${b("bens","car","Bens")}</div>
          </div>`:u,M=O=>{if(!o)return this._setForm({room:e.room===O?null:O});let P=v.includes(O)?v.filter(y=>y!==O):[...v,O];this._setForm({rooms:P,room:P[0]||null})},k=f.map(O=>O.id),w=o&&!r&&f.length>1&&k.every(O=>$.includes(O)),z=m?c:r?$[0]||null:w?null:e.room||null;return n`${S}${f.length?n`<div class="field">
              <span class="flabel">${$.length>1?"C\xF4modos":"C\xF4modo"}</span>
              <div class="chip-row ${r?"locked":""}">
                <button class="pick ${$.length?"":"on"}" ?disabled=${r} @click=${()=>this._setForm({room:null,rooms:[]})}>${de("x")}<span>Nenhum</span></button>
                ${o&&f.length>1?n`<button class="pick all-rooms ${w?"on":""}" aria-pressed=${w?"true":"false"} ?disabled=${r} @click=${()=>this._setForm(w?{room:null,rooms:[]}:{rooms:k,room:k[0]})}>${de("house")}<span>Todos</span></button>`:u}
                ${f.map(O=>n`<button class="pick ${$.includes(O.id)?"on":""}" aria-pressed=${$.includes(O.id)?"true":"false"} ?disabled=${r} @click=${()=>M(O.id)}>${de("door-open")}<span>${Z(O.nome,22)}</span></button>`)}
              </div>
              ${r?n`<span class="field-hint">${de("lock")}<span>Vem ${i.length>1?"dos equipamentos":"do equipamento"}.</span></span>`:u}
            </div>`:u}
        ${g.length?n`<div class="field" data-varios=${m?"V\xE1rios bens":"V\xE1rios equipamentos"}>
              <span class="flabel">${m?i.length>1?"Bens":"Bem":i.length>1?"Equipamentos":"Equipamento"}</span>
              ${Hi({lit:{html:n,nothing:u},icon:de,items:g,bens:m,room:z,roomName:z&&(t.find(O=>O.id===z)||{}).nome||"",value:i,query:e.equipQ||"",more:!!e.equipMore,adding:!!e.equipAdding,autofocus:!!e.equipAdding,onQuery:O=>this._setForm({equipQ:O,equipMore:!1}),onMore:()=>this._setForm({equipMore:!0}),onAdd:()=>this._setForm({equipAdding:!0,equipQ:"",equipMore:!1}),onPick:O=>this._setForm({equips:[...i,O],equipQ:"",equipMore:!1,equipAdding:!1}),onRemove:O=>{let P=i.filter(y=>y!==O);this._setForm({equips:P,...m?{where:"bens"}:{},...P.length?{}:{room:l(i)[0]||e.room||null,...o?{rooms:l(i)}:{}}})}})}
            </div>`:u}`}_renderTodoForm(){let e=this._form,t=this._todoLists(),a=t.find(h=>h.id===e.list),o=Di(t),i=a?a.features:0,r=this._todoDueOk(),l=r&&!!(i&tt.DUE_DATE),c=r&&!!(i&tt.DUE_DATETIME),d=!!(i&tt.DESCRIPTION);return n`
        ${this._sheetHead("Adicionar")}
        ${this._renderModelChips("tarefa")}
        ${this._aiOn&&this._aiOn()?this._renderImportTiles():u}
        <label class="field">
          <span class="flabel">Tarefa</span>
          <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder="Ex.: Levar o carro na revisão" @input=${h=>this._setForm({title:h.target.value})} @keydown=${h=>h.key==="Enter"&&!h.shiftKey&&(h.preventDefault(),this._saveTodoForm())}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Lista do ResolvIA</span>
          <div class="chip-row">${t.map(h=>n`<button class="pick list ${e.list===h.id?"on":""}" style=${re(Se(Dt),this._dark)} title=${h.name} @click=${()=>this._setForm({list:h.id})}>${de(this._otherOwner(h.id)?"user-round":"list-checks")}<span>${Z(o.get(h.id).short,30)}</span></button>`)}</div>
          ${a&&o.get(a.id).short!==a.name?n`<div class="field-hint">${de("list-checks")}<span>No Home Assistant: <b>${a.name}</b></span></div>`:u}
          ${a&&this._otherOwner(a.id)?n`<div class="field-hint">${de("user-round")}<span>Lista de <b>${this._otherOwner(a.id)}</b>: a tarefa aparece no CronologIA de ${this._otherOwner(a.id)}.</span></div>`:u}
        </div>
        ${l||c?n`${e.noDue?u:this._dateField("Prazo",e.date,h=>this._setForm({date:h}),"td-date")}
              ${a&&a.appDue&&!e.noDue?n`<p class="field-hint app-due com-prev" style="margin:-8px 0 12px">${de("info")}<span>Guardado no ResolvIA: a lista não aceita data.</span></p>`:u}
              <div class="chip-row com-prev" style="margin:-8px 0 18px">
                <button class="pick ${e.noDue?"on":""}" @click=${()=>this._setForm({noDue:!e.noDue})}>${de("x")}<span>Sem prazo</span></button>
                ${c&&!e.noDue?n`<button class="pick ${e.timed?"on":""}" @click=${()=>this._setForm({timed:!e.timed})}>${de("clock")}<span>Com horário</span></button>
                      ${e.timed?Xe(e.time,h=>this._setForm({time:h}),{label:"Hor\xE1rio",cls:"inline-time"}):u}`:u}
              </div>`:n`<p class="field-hint" style="margin:-6px 0 18px">${de("info")}<span>${r?"Essa lista n\xE3o aceita prazo.":"Os prazos est\xE3o desligados no ResolvIA."}</span></p>`}
        ${this._renderRoomEquipFields(e,{multiRoom:!0})}
        ${d&&this._app("event_details",!1)===!0?n`<div class="field fold-txt"><span class="flabel">Notas${(e.notes||"").trim()?n`<span class="fl-val">· ${Z(e.notes.trim().split(`
`)[0],40)}</span>`:u}</span><textarea rows="2" aria-label="Notas" .value=${e.notes} placeholder="Detalhes, links" @input=${h=>this._setForm({notes:h.target.value})}></textarea></div>`:u}
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${e.saving||!a} @click=${()=>this._saveTodoForm()}>${de("plus")}${e.saving?"Salvando\u2026":"Adicionar"}</button>
        </div>`}async _saveTodoForm(){let e=this._form;if(e.saving)return;let t=this._todoLists().find(r=>r.id===e.list);if(!t)return this._showToast("Escolha a lista");if(!(e.title||"").trim())return this._showToast("D\xEA um nome \xE0 tarefa"),this._recusar("title");let a=this._todoDueOk()&&!e.noDue&&t.features&(tt.DUE_DATE|tt.DUE_DATETIME),o=a&&e.timed&&t.features&tt.DUE_DATETIME,i={summary:e.title.trim(),date:a?e.date:"",time:o?e.time:"",description:e.notes||"",...(e.equips||[]).length?{equips:e.equips}:(e.rooms||[]).length>1?{rooms:e.rooms}:e.room?{room:e.room}:{}};a&&!o&&!(t.features&tt.DUE_DATE)&&(i.time="09:00"),this._setForm({saving:!0});try{await this.api.addTodo(t.id,i);let r=this._otherOwner(t.id);if(!r)try{localStorage.setItem(Tn,JSON.stringify(t.id))}catch{}this._haptic("success"),await this._closeSheet(),this._showToast(`Tarefa criada em ${Z(t.name,24)}${r?` (lista de ${r})`:t.hidden?" (lista oculta aqui)":""}`)}catch(r){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui criar: ${r.message}`)}}_renderMirrorSettings(e){let t=Lr(this._app("mirror",null)),a=this._ix().mirror||{},o=e.filter(d=>d.features&tt.CREATE&&d.features&tt.UPDATE&&!d.unavailable),i=d=>this._saveAppPrefs({mirror:{...t,...d}}),r=(d,h)=>n`<label class="field mirror-pick">
          <span class="flabel">${h}</span>
          <select class="select" aria-label=${`Lista: ${h}`} @change=${p=>i({[d]:p.target.value||null})}>
            <option value="" ?selected=${!t[d]}>Nenhuma (não levar)</option>
            ${o.map(p=>n`<option value=${p.id} ?selected=${t[d]===p.id}>${p.name}${p.features&tt.DUE_DATE?"":" (sem prazo)"}</option>`)}
            ${t[d]&&!o.some(p=>p.id===t[d])?n`<option value=${t[d]} selected>${t[d]} (não encontrada)</option>`:u}
          </select>
        </label>`,l=t.maint_list||t.routine_list,c=this._scoreOn();return n`<div class="sub-overline" id="levar">Levar para o ResolvIA</div>
        <p class="sub-lead">Cada manutenção e cada rotina da casa vira uma tarefa numa lista do ResolvIA, com a próxima data${c?" e os pontos":""}. Concluir lá vale como feito aqui${c?" (os pontos v\xE3o para quem concluiu)":""} e a tarefa volta com a data seguinte.</p>
        ${r("maint_list","Manuten\xE7\xF5es")} ${r("routine_list","Rotina da casa")}
        ${a.problem?n`<p class="data-note">${a.problem}</p>`:l?n`<p class="sub-lead with-icon">${de("circle-check")}<span>${K(a.count||0,"tarefa","tarefas")} ${t.maint_list&&t.routine_list&&t.maint_list!==t.routine_list?"nas listas":"na lista"}. Elas não se repetem no card de Tarefas daqui.</span></p>`:u}`}_resolviaOn(){return this._app("resolvia_on",!1)===!0}_renderTodosSettings(){let e=this._resolviaOn(),t=n`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Usar a integração</div><div class="hint" style="white-space:normal">As tarefas das listas do ResolvIA na agenda.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${b=>this._saveAppPrefs({resolvia_on:b.target.checked?!0:null})} aria-label="Usar a integração com o ResolvIA" /><span class="track"></span></label>
      </div>`;if(!e)return n`<div class="panel" id="resolvia">
          ${this._secHead("list-checks","Tarefas do ResolvIA")}
          ${t}
        </div>`;let{lists:a,app:o}=this._todosAll(),i=this._listOwners(),r=this._ownersFromResolvia(),l=this._todoOwners(),c=(b,S)=>{let M={...i};S?M[b]=S:delete M[b],this._saveAppPrefs({todo_owner:Object.keys(M).length?M:null})},d=this._app("todo_hidden",null)||[],h=(b,S)=>this._saveAppPrefs({todo_hidden:S?d.filter(M=>M!==b):[...d,b]}),p=a.filter(b=>!b.hidden),m=p.reduce((b,S)=>b+S.due,0),f=p.reduce((b,S)=>b+S.overdue,0),g=this._todoDueOk(),v=g?`${K(a.length,"lista","listas")} \xB7 ${K(m,"tarefa com prazo","tarefas com prazo")}${f?`, ${K(f,"atrasada","atrasadas")}`:""}.`:`${K(a.length,"lista","listas")} \xB7 prazos desligados no ResolvIA.`,$=a.length?o?{tone:"ok",title:`Conectado ao ResolvIA ${o.versao||""}`.trim(),text:`${v} Concluir aqui conclui l\xE1, e a repeti\xE7\xE3o do ResolvIA continua valendo.`}:{tone:"ok",title:"Lendo as listas de tarefas do Home Assistant",text:`${v} Concluir aqui conclui l\xE1.`}:{tone:"off",title:"Nenhuma lista de tarefas encontrada",text:"Com o ResolvIA (ou qualquer lista de tarefas do Home Assistant), as tarefas com prazo aparecem aqui sozinhas. Nada a configurar."},_=b=>n`<div class="row switch-row ${b.hidden?"off":""}">
            <span class="tile" style=${re(Se(Dt),this._dark)}>${de("list-checks")}</span>
            <div class="grow"><div class="label">${b.name}</div><div class="hint">${b.info==="integracao"?"n\xE3o aceita prazo (as datas s\xE3o da integra\xE7\xE3o)":b.info==="resolvia"?"prazos desligados no ResolvIA":b.due?`${K(b.due,"tarefa com prazo","tarefas com prazo")}${b.overdue?` \xB7 ${K(b.overdue,"atrasada","atrasadas")}`:""}`:"nenhuma com prazo"}</div>
              ${r?i[b.id]&&!b.hidden?n`<div class="owner-of">${de("user-round")}<span>De ${i[b.id]}</span></div>`:u:l.length&&!b.hidden?n`<div class="owner-pick" role="radiogroup" aria-label="De quem é ${b.name}">
                    <span class="op-l">De quem é</span>
                    ${["",...l].map(S=>{let M=S?F(i[b.id]||"")===F(S):!i[b.id];return n`<button class=${M?"on":""} role="radio" aria-checked=${M?"true":"false"} @click=${()=>c(b.id,S)}>${de(S?"user-round":"users")}<span>${S||"Todos"}</span></button>`})}
                  </div>`:u}
            </div>
            <label class="switch"><input type="checkbox" switch role="switch" .checked=${eo(!b.hidden)} @change=${S=>h(b.id,S.target.checked)} aria-label="Mostrar ${b.name}" /><span class="track"></span></label>
          </div>`;return n`<div class="panel" id="resolvia">
        ${this._secHead("list-checks","Tarefas do ResolvIA")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="ai-state ${$.tone}"><span class="dot"></span><div><b>${$.title}</b><span>${$.text}</span></div></div>
        ${a.length?n`${g?n`<div class="row switch-row">
                    <div class="grow"><div class="label">Mostrar no calendário</div><div class="hint">No dia do prazo.</div></div>
                    <label class="switch"><input type="checkbox" switch role="switch" .checked=${!this._app("todo_off_calendar",!1)} @change=${b=>this._saveAppPrefs({todo_off_calendar:b.target.checked?null:!0})} aria-label="Tarefas no calendário" /><span class="track"></span></label>
                  </div>`:u}
              <div class="row switch-row">
                <div class="grow"><div class="label">${g?"Tarefas sem prazo na Agora":"Tarefas na Agora"}</div>${g?n`<div class="hint">Depois das que têm prazo.</div>`:u}</div>
                <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!this._app("todo_undated",!1)} @change=${b=>this._saveAppPrefs({todo_undated:b.target.checked?!0:null})} aria-label=${g?"Tarefas sem prazo na Agora":"Tarefas na Agora"} /><span class="track"></span></label>
              </div>
              ${this._todoOwners().length?n`<div class="row switch-row">
                    <div class="grow"><div class="label">Criar tarefas nas listas dos outros</div><div class="hint" style="white-space:normal">Para pedir algo a outra pessoa da casa.</div></div>
                    <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("todo_create_any",!1)===!0} @change=${b=>this._saveAppPrefs({todo_create_any:b.target.checked?!0:null})} aria-label="Criar tarefas nas listas dos outros" /><span class="track"></span></label>
                  </div>`:u}
              <div class="sub-overline">Listas</div>
              ${r?n`<p class="sub-lead">Escolha quais listas entram. De quem é cada uma se escolhe no ResolvIA (⋯ › Personalizar): a lista de uma pessoa só aparece no CronologIA dela.</p>`:this._todoOwners().length?n`<p class="sub-lead">Escolha quais listas entram e, se quiser, de quem é cada uma: a lista de uma pessoa só aparece no CronologIA dela (na Agora, no calendário e no Adicionar › Tarefa). Num aparelho sem pessoa da casa, aparece tudo.</p>`:u}`:u}
        ${ve(p,b=>b.id,_)}
        ${Ut(this,"todo-lists","Ocultas",a.length-p.length,()=>ve(a.filter(b=>b.hidden),b=>b.id,_))}
        ${a.length?this._renderMirrorSettings(a):u}
        ${a.length&&this._writable().length?n`<button class="row" @click=${()=>this._openBring()}>
              <span class="tile" style=${re(this._accent(),this._dark)}>${de("download")}</span>
              <span class="grow"><div class="label">Trazer uma lista para o CronologIA</div><div class="hint" style="white-space:normal">Cada tarefa vira uma Rotina da casa.</div></span>
              ${de("chevron-right")}
            </button>`:u}
        </div></div>
      </div>`}_openBring(){this._openSheet("bring",{step:"pick",listId:null,preview:null,chosen:[],cal:this._kindCal("rotina"),error:null,busy:!1})}async _bringLoad(e){this._setForm({listId:e,step:"loading",error:null});try{let t=await this.api.bringPreview(e);if(this._sheet!=="bring")return;this._setForm({step:"review",preview:t,chosen:t.items.filter(a=>!a.exists).map(a=>a.uid)})}catch(t){this._setForm({step:"pick",error:t.message})}}async _bringRun(){let e=this._form;if(!(!e.chosen.length||e.busy)){this._setForm({busy:!0,error:null});try{let t=await this.api.bring(e.listId,e.cal,e.chosen,!0),a=this._cal(t.calendar);await this._closeSheet(),this._haptic("success"),this._showToast(`${K(t.created,"rotina criada","rotinas criadas")}${a?` ${xt(this,a,18)}`:""}${t.removed?" \xB7 tiradas do ResolvIA":""}`)}catch(t){this._sheet==="bring"&&this._setForm({busy:!1,error:t.message})}}}_renderBringSheet(){let e=this._form,t=new Date(this._now),a=(r,l)=>n`<div class="sheet-head">
        ${l?n`<button class="icon-btn back" @click=${l} aria-label="Voltar">${de("chevron-left")}</button>`:u}
        <h3 class="display">${r}</h3>
        <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${de("x")}</button>
      </div>`,o=e.error?n`<div class="imp-error">${de("circle-alert")}<span>${e.error}</span></div>`:u;if(e.step==="loading")return n`${a("Trazer do ResolvIA")}<div class="imp-loading"><span class="spin">${de("loader-circle")}</span><span>Lendo a lista…</span></div>`;if(e.step==="review"&&e.preview){let r=e.preview,l=new Set(e.chosen),c=p=>this._setForm({chosen:l.has(p)?e.chosen.filter(m=>m!==p):[...e.chosen,p]}),d=this._writable(),h=p=>{let m=Q(p.date),f=ue(m,t)===0?"hoje":xe(m,t,{long:!1,cap:!1});return`${p.every?`a partir de ${f}`:f}${p.time?` \xE0s ${p.time}`:""}`};return n`
          ${a(r.name,()=>this._setForm({step:"pick",preview:null,error:null}))}
          <p class="sheet-note top">Cada tarefa marcada vira uma <b>Rotina da casa</b>.${r.canDelete?" Depois, ela sai do ResolvIA.":""}</p>
          ${r.items.length?n`<div class="bring-list">
                ${r.items.map(p=>n`<button class="bring-row ${l.has(p.uid)?"":"off"}" role="checkbox" aria-checked=${l.has(p.uid)?"true":"false"} @click=${()=>c(p.uid)}>
                    <span class="chk sq ${l.has(p.uid)?"on":""}">${l.has(p.uid)?de("check"):u}</span>
                    <span class="bring-tx"><b>${p.summary}</b><small>${[p.points>0?`+${p.points}`:"",p.every?`volta ${K(p.every,"dia","dias")} depois de feita`:"s\xF3 uma vez",h(p),p.exists?"j\xE1 existe uma rotina com esse nome":""].filter(Boolean).join(" \xB7 ")}</small></span>
                  </button>`)}
              </div>`:n`<p class="empty-line">Nenhuma tarefa para trazer nessa lista.</p>`}
          ${r.items.length>1?n`<div class="bring-all"><button class="text-btn" @click=${()=>this._setForm({chosen:e.chosen.length===r.items.length?[]:r.items.map(p=>p.uid)})}>${e.chosen.length===r.items.length?"Desmarcar todas":"Marcar todas"}</button></div>`:u}
          ${d.length>1?n`<div class="field"><span class="flabel">Calendário das rotinas</span>
                <div class="chip-row">${sa(this,d).lista.map(({c:p,label:m})=>n`<button class="pick list ${e.cal===p.id?"on":""}" style=${re(p.color,this._dark)} @click=${()=>this._setForm({cal:p.id})}><span class="dot"></span><span>${Z(m,22)}</span></button>`)}</div>
              </div>`:u}
          ${o}
          <div class="sheet-actions">
            <button class="btn primary" ?disabled=${!e.chosen.length||e.busy} @click=${()=>this._bringRun()}>${de("download")}${e.busy?"Trazendo\u2026":e.chosen.length?`Trazer ${K(e.chosen.length,"tarefa","tarefas")}`:"Nenhuma marcada"}</button>
          </div>`}let i=this._todosAll().lists.filter(r=>!r.unavailable);return n`
        ${a("Trazer do ResolvIA")}
        <p class="sheet-note top">Escolha a lista.</p>
        <div class="bring-lists">
          ${i.map(r=>n`<button class="row" @click=${()=>this._bringLoad(r.id)}>
              <span class="tile" style=${re(Se(Dt),this._dark)}>${de("list-checks")}</span>
              <span class="grow"><div class="label">${r.name}</div><div class="hint">${K(r.open,"tarefa pendente","tarefas pendentes")}</div></span>
              ${de("chevron-right")}
            </button>`)}
        </div>
        ${o}`}};var zn='"CR Caveat", "Segoe Print", "Bradley Hand", cursive',qe=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,vd={framboesa:{id:"framboesa",fill:"#E8508A",ink:"#A3124F"}},On=/^\s*(☐|☑|\[ \]|\[[xX]\])/,bd=/^\s*(☑|\[[xX]\])/,xd=6,wd=180*1e3,Fn=[1,3,5,10],Mt=s=>`${s.bloco_id}|${s.inicio}|${s.amanha?1:0}`,Rn="cronologia-memo-ultima",In="cronologia-memo-fixa",Eo={get(s){try{return globalThis.localStorage?globalThis.localStorage.getItem(s):null}catch{return null}},set(s,e){try{if(!globalThis.localStorage)return;e==null?globalThis.localStorage.removeItem(s):globalThis.localStorage.setItem(s,e)}catch{}}};function $d(s,e){let t=s||[];if(!t.length||t[0].agora)return 0;let a=e&&typeof e=="object"?e:{},o=a.folha_id?t.findIndex(r=>r.folha_id===a.folha_id):-1,i=o<0&&a.bloco_id?t.findIndex(r=>r.bloco_id===a.bloco_id):o;return Math.max(0,i)}var _d=["vermelho","laranja","verde","azul","lilas"],yd=()=>new RegExp(`\\*\\*(?=\\S)([^\\n]*?\\S)\\*\\*|\\+\\+(?=\\S)([^\\n]*?\\S)\\+\\+|\\{(${_d.join("|")}):([^{}\\n]+)\\}`,"g"),kd=Array.from({length:7},()=>n`<i></i>`);function To(s,e={}){let t=String(s||""),a=[],o=yd(),i=0,r,l=c=>c>i&&a.push({text:t.slice(i,c),bold:!!e.bold,big:!!e.big,color:e.color||""});for(;r=o.exec(t);)l(r.index),r[1]!=null?a.push(...To(r[1],{...e,bold:!0})):r[2]!=null?a.push(...To(r[2],{...e,big:!0})):a.push(...To(r[4],{...e,color:r[3]})),i=r.index+r[0].length;return l(t.length),a}var Nn=s=>To(s).map(e=>e.bold||e.big||e.color?n`<span class="fmt ${e.bold?"b":""} ${e.big?"big":""} ${e.color?`c-${e.color}`:""}">${e.text}</span>`:e.text),Ad=s=>String(s||"").split(`
`).reduce((e,t)=>e+Math.max(1,Math.ceil(t.length/36)),0)>xd;function Sd(s,e=new Date){let t=(l,c)=>{let[d,h]=l.split(":").map(Number),p=new Date(e.getFullYear(),e.getMonth(),e.getDate(),d,h);return(c||p.getTime()<=e.getTime())&&p.setDate(p.getDate()+1),p.getTime()},a=s||[],o=a.find(l=>!l.agora),i=a.find(l=>l.agora),r=[...o?[t(o.inicio,o.amanha)]:[],...i&&i.fim?[t(i.fim,!1)]:[]];return r.length?Math.min(...r):1/0}var jn=s=>class extends s{_memoriaOn(){return this._app("memoria_on",!1)===!0}_memoColor(e){return Se(e)||vd[e]||this._accent()}async _loadMemoria(e=!1){if(!this.api||!this.api.memoriaNow)return;this._memoBusy=!0,this._memoAt=Date.now();let t=!!this._full;try{this._memo=await this.api.memoriaNow(e,new Date,t),this._memoCasa=t}catch(a){this._memo={ligado:!0,encontrado:!0,erro:a.message||String(a),trechos:[]}}this._memoBusy=!1,this._memoUntil=Sd(this._memo.trechos),this.requestUpdate()}_memoBackMs(){let e=this._embedChat&&this._conv?Number(this._conv.recolher_ms):0;if(e>=6e4&&e<=36e5)return e;let t=Number(this._app?this._app("memo_back",null):null);return Fn.includes(t)?t*6e4:wd}_memoResponde(){let e=this._memo;return!!(this._memoriaOn()&&e&&e.ligado&&e.encontrado!==!1&&!e.erro)}_memoFixa(){return Eo.get(In)==="1"}_memoFixar(e=!this._memoFixa()){Eo.set(In,e?"1":null),this._memoArmar(),this.requestUpdate()}_memoNaConversa(){return!!(this._embedChat&&this._memoForce)}_memoGuardar(e){e&&this._memoForce&&Eo.set(Rn,JSON.stringify({folha_id:e.folha_id||null,bloco_id:e.bloco_id||""}))}_memoUltima(){try{return JSON.parse(Eo.get(Rn)||"null")}catch{return null}}_memoConversa(e,t){t&&t.aberta&&!(e&&e.aberta)&&this._memoForce?this._memoAbrir(!1):this._memoForce&&(e&&e.recolher_ms)!==(t&&t.recolher_ms)&&this._memoArmar()}_memoBlocos(){let e=this._memo,t=e&&e.trechos||[],a=new Map;for(let i of t)i.bloco_id&&!a.has(i.bloco_id)&&a.set(i.bloco_id,i);return(e&&Array.isArray(e.blocos)&&e.blocos.length?e.blocos:[...a.values()]).map(i=>{let r=a.get(i.bloco_id);return r?{...i,inicio:r.inicio,agora:r.agora,amanha:r.amanha}:i})}_memoArmarVolta(){clearTimeout(this._memoBack),!(this._memoForce&&this._memoFixa())&&(!this._memoPick&&!this._memoBloco&&!this._memoPicker||(this._memoBack=setTimeout(()=>{this._memoPick=null,this._memoBloco=null,this._memoPicker=!1,this._memoPickerQ="",this._memoTop()},this._memoBackMs())))}_memoToggleBlocos(){this._memoPicker=!this._memoPicker,this._memoPickerQ="",this._memoArmarVolta(),this._memoArmar(),this.requestUpdate()}_memoEscolherBloco(e){this._memoBloco=e&&e.bloco_id?e.bloco_id:null,this._memoPick=null,this._memoPicker=!1,this._memoPickerQ="",e&&this._memoGuardar(e),this._memoArmarVolta(),this._memoArmar(),this._memoTop()}_memoStep(e){let t=this._memo,a=t&&t.trechos||[];if(!a.length||!a[0].agora&&!this._memoForce)return!1;this._memoBloco=null,this._memoPicker=!1;let o=this._memoPick?Math.max(0,a.findIndex(r=>Mt(r)===this._memoPick)):0,i=Math.max(0,Math.min(a.length-1,o+e));return i===o?!1:(this._memoPick=i?Mt(a[i]):null,this._memoArmarVolta(),this._memoGuardar(a[i]),this._memoArmar(),this._memoTop(),!0)}_memoAbrir(e=!this._memoForce){clearTimeout(this._memoForceT),clearTimeout(this._memoBack),this._memoForce=!!e,this._memoPick=null,this._memoBloco=null,this._memoPicker=!1,this._memoPickerQ="";let t=this._memo&&this._memo.trechos||[];if(e&&t.length){let a=$d(t,this._memoUltima());a&&(this._memoPick=Mt(t[a])),this._memoGuardar(t[a])}this._memoArmar(),this._memoTop()}_memoArmar(){clearTimeout(this._memoForceT),!(!this._memoForce||this._memoFixa())&&(this._memoForceT=setTimeout(()=>{this._memoForce=!1,this._memoPick=null,this._memoBloco=null,this._memoPicker=!1,this._memoPickerQ="",this._memoTop()},this._memoBackMs()))}_memoTem(){let e=this._memo;return!!(this._memoriaOn()&&e&&e.ligado&&!e.erro&&(e.trechos||[]).length)}_renderMemoBtn(e=!1,t=null){if(this._embedChat){if(!this._memoResponde())return u;let r=!!this._memoForce&&!e;return n`<button class="full-btn memo-btn ${r?"on":""}" aria-pressed=${r?"true":"false"} @click=${()=>{if(r)return this._memoAbrir(!1);e&&t&&t(),this._memoAbrir(!0)}} aria-label="Anotações do MemorIA" title="Anotações do MemorIA">${qe("notebook-pen")}<span class="top-lbl">Anotações</span></button>`}if(!this._memoTem())return u;let a=!!this._memo.trechos[0].agora,o=(a||!!this._memoForce)&&!e;return n`<button class="full-btn memo-btn ${o?"on":""}" aria-pressed=${o?"true":"false"} @click=${()=>{if(e&&t){t(),a||this._memoAbrir(!0);return}o&&this._memoForce?this._memoAbrir(!1):o?(clearTimeout(this._memoBack),this._memoPick=null,this._memoTop()):this._memoAbrir(!0)}} aria-label="Anotações do MemorIA" title="Anotações do MemorIA">${qe("notebook-pen")}<span class="top-lbl">Anotações</span></button>`}_memoTop(){this.requestUpdate(),Promise.resolve(this.updateComplete).then(()=>{let e=this.renderRoot&&this.renderRoot.querySelector&&this.renderRoot.querySelector(".memo-full .memo-ink");e&&(e.scrollTop=0)})}_memoriaTick(){if(!this._ready||!this._memoriaOn()||this._memoBusy||this._view().name!=="now")return;let e=Date.now();!!this._memoCasa==!!this._full&&this._memoAt&&e-this._memoAt<6e4&&e<(this._memoUntil||1/0)||this._loadMemoria()}_renderMemoriaPanel(e=!1){let t=this._memo,a=e?this._memoBlocos():[];if(e&&this._memoNaConversa()&&this._memoResponde()&&!(t.trechos||[]).length&&!a.length)return n`<div class="panel memo memo-full memo-vazia" id="memoria"><span class="sec-ic memo-ic">${qe("notebook-pen")}</span><span>Nenhum bloco do MemorIA abre sozinho.</span></div>`;if(!this._memoriaOn()||!t||!t.ligado||t.erro||!(t.trechos||[]).length&&!(e&&this._memoForce&&a.length))return u;let o=(t.trechos||[])[0]&&t.trechos[0].agora?t.trechos[0]:null,i=e&&!!this._memoForce;if(!o&&!i)return u;let r=e?t.trechos||[]:[o],l=e&&this._memoPick?Math.max(0,r.findIndex(C=>Mt(C)===this._memoPick)):0,c=e&&this._memoBloco&&a.find(C=>C.bloco_id===this._memoBloco)||null,d=c||r[l]||a[0];if(!d)return u;let h=!!c||l>0||!d.agora,p=d.texto||"",m=d.texto_formatado||p,f=!e&&Ad(p),g=e||!!this._memoOpen&&f,v=m.split(`
`),$=d.inicio?`desde ${d.ontem?"ontem \xE0s ":""}${d.inicio}${d.fim?` at\xE9 ${d.fim}`:""}`:"",_=e&&a.length>1,b=_&&!!this._memoPicker,S=C=>String(C||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),M=S(this._memoPickerQ),k=b?a.filter(C=>!M||S(C.bloco).includes(M)||S(C.titulo).includes(M)):[],w=b?n`<div class="memo-picker" role="listbox" aria-label="Escolher bloco">
            ${a.length>=6?n`<div class="memo-pick-search"><input class="memo-pick-inp" type="search" placeholder="Procurar" aria-label="Procurar bloco" .value=${this._memoPickerQ||""} @input=${C=>{this._memoPickerQ=C.target.value,this._memoArmarVolta(),this.requestUpdate()}}></div>`:u}
            ${c&&r.length?n`<button type="button" class="memo-pick-it memo-pick-back" @click=${()=>this._memoEscolherBloco(null)}>${qe("clock")}<span class="memo-pick-txt"><b>Voltar para o horário</b><small>${r[0].bloco} · ${r[0].amanha?"amanh\xE3 ":""}${r[0].inicio}</small></span></button>`:u}
            ${k.length?k.map(C=>{let I=C.bloco_id===d.bloco_id,R=this._memoColor(C.cor);return n`<button type="button" class="memo-pick-it ${I?"on":""}" role="option" aria-selected=${I?"true":"false"} @click=${()=>this._memoEscolherBloco(C)}>
                    <span class="memo-pick-dot" style=${`background:${R.fill}`}></span>
                    <span class="memo-pick-txt"><b>${C.bloco}</b>${C.inicio?n`<small>${C.agora?"agora":`${C.amanha?"amanh\xE3 ":""}${C.inicio}`}</small>`:C.titulo?n`<small>${C.titulo}</small>`:u}</span>
                    ${I?qe("check","memo-pick-ok"):u}
                  </button>`}):n`<p class="memo-pick-empty">Nenhum bloco com esse nome.</p>`}
          </div>`:u,z=_?n`<button type="button" class="memo-name memo-name-btn" aria-haspopup="listbox" aria-expanded=${b?"true":"false"} aria-label="Escolher outro bloco" title="Escolher outro bloco" @click=${()=>this._memoToggleBlocos()}><span>${d.bloco}${!c&&d.outros?n` <small>+${d.outros}</small>`:u}</span>${qe("chevron-down",`memo-chev${b?" open":""}`)}</button>`:n`<span class="memo-name">${d.bloco}${!c&&d.outros?n` <small>+${d.outros}</small>`:u}</span>`,O=n`<span class="memo-cover"></span><span class="memo-stack"></span>
        <span class="memo-leaf ${d.papel||"pautado"}">
          <span class="memo-top">${z}${e?n`<span class="memo-nav">
                ${c&&r.length?n`<button type="button" class="memo-back-btn" @click=${()=>this._memoEscolherBloco(null)} aria-label="Voltar para o horário" title="Voltar para o horário">${qe("clock")}<span>${r[0].inicio}</span></button>`:r.length?n`<button class="memo-step" ?hidden=${l===0} aria-label="Horário anterior" title="Horário anterior" @click=${()=>this._memoStep(-1)}>${qe("chevron-left")}</button>
                        <span class="memo-pin ${h?"next":""}">${qe("clock")}${d.amanha?"amanh\xE3 ":""}${d.inicio}</span>
                        <button class="memo-step" ?hidden=${l>=r.length-1} aria-label="Próximo horário" title="Próximo horário" @click=${()=>this._memoStep(1)}>${qe("chevron-right")}</button>`:u}
              </span>${i?this._renderMemoFixar():u}`:n`<span class="memo-pin">${qe("clock")}${d.inicio}</span>`}</span>
          ${w}
          ${b?u:p.trim()?n`<span class="memo-ink ${d.letra==="normal"?"normal":""} ${g?"open":""}">${v.map((C,I)=>{let R=On.test(C),ee=R?C.replace(On,"").trimStart():C,me=I<v.length-1?`
`:"";return R?n`<span class="ck ${bd.test(C)?"done":""}"><span class="box">${qe("check")}</span><span>${Nn(ee)}</span>${me}</span>`:n`<span>${Nn(ee)}${me}</span>`})}</span>`:n`<span class="memo-ink empty">Folha em branco.</span>`}
        </span>
        <span class="memo-spiral" aria-hidden="true">${kd}</span>`,P=c?`${d.bloco}: bloco escolhido`:h?`${d.bloco}: a folha de ${d.amanha?"amanh\xE3 \xE0s ":""}${d.inicio}`:`${d.bloco}: a folha de agora, ${$}`,y=t.painel&&!e?n`<a class="memo-pad" href=${t.painel} target="_top" aria-label=${P}>${O}</a>`:n`<div class="memo-pad" role="group" aria-label=${P}>${O}</div>`,x=re(this._memoColor(d.cor),this._dark),A=()=>{this._memoArmar(),this._memoArmarVolta()};return e?n`<div class="panel memo memo-full${h?" memo-ahead":""}${i&&!o?" memo-aberta":""}" id="memoria" style=${x} @pointerdown=${A} @wheel=${A} @touchmove=${A} @keydown=${A}>${y}</div>`:n`<div class="panel memo" id="memoria" style=${x}>
        <div class="chores-head sec-head"><span class="sec-ic memo-ic">${qe("notebook-pen")}</span><span class="overline">MemorIA</span><small>${$}</small></div>
        ${y}
        ${f?n`<button class="add-line done-fold memo-more" aria-expanded=${g?"true":"false"} @click=${()=>(this._memoOpen=!g,this.requestUpdate())}>${qe(g?"chevron-down":"chevron-right")}<span>${g?"Ver menos":"Ver mais"}</span></button>`:u}
      </div>`}_memoEncher(e){let t=this.renderRoot&&this.renderRoot.querySelector(".now-grade .panel.memo");if(!t)return;t.removeAttribute("data-cabe");let a=t.querySelector(".memo-ink:not(.open):not(.empty)");if(!a||(a.style.removeProperty("--memo-linhas"),!e))return;a.style.setProperty("--memo-linhas","none");let o=a.scrollHeight,i=a.clientHeight;if(o<=i+1)return t.setAttribute("data-cabe","");let r=parseFloat(getComputedStyle(a).lineHeight)||28;a.style.setProperty("--memo-linhas",Math.max(1,Math.floor((i+1)/r)))}_renderMemoFixar(){let e=this._memoFixa(),t=e?"Soltar a folha":"Fixar a folha aberta";return n`<button class="memo-fixar ${e?"on":""}" aria-pressed=${e?"true":"false"} aria-label=${t} title=${t} @click=${()=>this._memoFixar(!e)}>${qe("pin")}</button>`}_renderMemoriaSettings(){let e=this._memoriaOn(),t=this._memo,a=n`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Trechos no Agora</div><div class="hint" style="white-space:normal">A folha de agora do MemorIA, de cada pessoa.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${l=>this._saveMemoria(l.target.checked)} aria-label="Trechos do MemorIA no Agora" /><span class="track"></span></label>
      </div>`,o=u;if(e&&t&&t.ligado){let l=t.encontrado?t.erro?"warn":"ok":"off",c=(t.trechos||[]).length;o=n`<div class="sub-op"><div class="sub-box"><div class="ai-state ${l}" id="memoria-estado"><span class="dot"></span><div>
          <b>${t.encontrado?t.erro?"N\xE3o consegui falar com o MemorIA":`Conectado ao MemorIA ${t.versao||""}`:"MemorIA n\xE3o encontrado"}</b>
          <span>${t.encontrado?t.erro?t.erro:c&&t.trechos[0].agora?`Agora: ${t.trechos[0].bloco}, desde ${t.trechos[0].inicio}.`:"Nada agora.":"Instale o MemorIA 1.13.0 ou mais novo no mesmo Home Assistant."}</span>
        </div></div></div></div>`}let i=Number(this._app("memo_back",null))||3,r=e?n`<div class="sub-op"><div class="sub-box"><div class="field" id="memoria-volta">
            <span class="flabel">Voltar para a folha de agora</span>
            <div class="chip-row">${Fn.map(l=>n`<button class="pick ${i===l?"on":""}" aria-pressed=${i===l?"true":"false"} @click=${()=>this._saveAppPrefs({memo_back:l===3?null:l})}>${qe("hourglass")}<span>${l} min</span></button>`)}</div>
            <span class="field-hint">${qe("info")}<span>Na tela cheia, depois de ver os próximos horários.</span></span>
          </div></div></div>`:u;return n`<div class="panel" id="memoria-config">
        ${this._secHead("notebook-pen","MemorIA")}
        ${a}
        ${o}
        ${r}
      </div>`}async _saveMemoria(e){await this._saveAppPrefs({memoria_on:e?!0:null}),this._memo=null,this._memoAt=0,e?await this._loadMemoria(!0):this.requestUpdate()}},Ln=We`
  .panel.memo {
    padding: 0 0 6px;
    overflow: hidden;
  }
  .memo-ic {
    background: var(--cs);
    color: var(--ci);
  }
  /* the sheet of now, like a sheet of the MemorIA (its colors: the paper, the ink, the lines, the spiral) */
  .memo-pad {
    --paper: #fffcf3;
    --paper-back: #f4eddb;
    --paper-edge: #e3d9bf;
    --ink: #253354;
    --ink-soft: #7a7f90;
    --rule: rgba(72, 125, 200, 0.3);
    --rule-dot: rgba(72, 105, 160, 0.38);
    --margin: rgba(226, 88, 88, 0.55);
    --wire: #9ba1aa;
    position: relative;
    display: block;
    margin: 4px 22px 18px 26px;
    color: inherit;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  :host([dark]) .memo-pad {
    --paper: #2a2622;
    --paper-back: #221f1c;
    --paper-edge: #3b3631;
    --ink: #f1e8d6;
    --ink-soft: #a99f8e;
    --rule: rgba(150, 180, 235, 0.15);
    --rule-dot: rgba(170, 190, 235, 0.24);
    --margin: rgba(240, 110, 110, 0.36);
    --wire: #8d9198;
  }
  .memo-cover {
    position: absolute;
    inset: 6px -6px -8px 4px;
    border-radius: 5px 13px 13px 5px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.14), transparent 45%), var(--c);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
  }
  .memo-stack {
    position: absolute;
    inset: 2px -2px -3px 1px;
    border-radius: 4px 10px 10px 4px;
    background: var(--paper-back);
    box-shadow: 1px 1px 0 var(--paper-edge), 2px 2px 0 var(--paper-back);
  }
  .memo-leaf {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-height: 150px;
    padding-bottom: 14px;
    border-radius: 4px 10px 10px 4px;
    background: var(--paper);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }
  .memo-leaf.pautado::before {
    /* the red margin line */
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 40px;
    width: 1.5px;
    background: var(--margin);
    pointer-events: none;
  }
  .memo-top {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    padding: 4px 12px 0 50px;
    color: var(--ink-soft);
    font-family: ${Fe(zn)};
    font-size: 19px;
  }
  .memo-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-name small {
    font-size: 15px;
  }
  /* 1.175.0: título clicável na Tela cheia para trocar de bloco */
  .memo-name-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px 4px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .memo-name-btn > span {
    min-width: 0;
    padding: 2px 6px 2px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-chev {
    width: 17px;
    height: 17px;
    flex: none;
    opacity: 0.72;
    transition: transform 0.15s;
  }
  .memo-chev.open {
    transform: rotate(180deg);
  }
  .memo-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--ci) 35%, transparent);
    background: color-mix(in srgb, var(--ci) 14%, transparent);
    color: var(--ci);
    font-family: var(--rv-body);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .memo-back-btn .i {
    width: 15px;
    height: 15px;
  }
  .memo-picker {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 14px 14px 50px;
    font-family: var(--rv-body);
  }
  .memo-pick-search {
    margin-bottom: 4px;
  }
  .memo-pick-inp {
    width: 100%;
    box-sizing: border-box;
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--paper-edge);
    background: color-mix(in srgb, var(--ink) 5%, var(--paper));
    color: var(--ink);
    font: inherit;
    font-size: 15px;
  }
  .memo-pick-it {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--paper-edge);
    border-radius: 12px;
    background: color-mix(in srgb, var(--paper-back) 55%, var(--paper));
    color: var(--ink);
    font: inherit;
    font-size: 15px;
    text-align: left;
    cursor: pointer;
  }
  .memo-pick-it.on {
    border-color: var(--ci);
    background: color-mix(in srgb, var(--ci) 14%, var(--paper));
  }
  .memo-pick-back {
    border-style: dashed;
    color: var(--ci);
  }
  .memo-pick-back .memo-pick-txt small {
    color: inherit;
    opacity: 0.82;
  }
  .memo-pick-back .i {
    width: 18px;
    height: 18px;
    flex: none;
  }
  .memo-pick-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    flex: none;
  }
  .memo-pick-txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .memo-pick-txt b {
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-pick-txt small {
    font-size: 13px;
    color: var(--ink-soft);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .memo-pick-ok {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--ci);
  }
  .memo-pick-empty {
    margin: 12px 4px;
    color: var(--ink-soft);
    font-size: 14px;
  }
  .memo-pin {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: none;
    color: var(--ci);
  }
  :host([dark]) .memo-pin {
    color: var(--c);
  }
  .memo-pin .i {
    width: 15px;
    height: 15px;
  }
  /* 1.98.0: the Tela cheia: ‹ the time › (a next one: in the color of the ink, not of now) */
  .memo-nav {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
  }
  .memo-pin.next {
    color: var(--ink);
    font-weight: 700;
  }
  .memo-step {
    width: 38px;
    height: 38px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: var(--ink-soft);
    background: color-mix(in srgb, var(--ink-soft) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--ink-soft) 25%, transparent);
    font: inherit;
    cursor: pointer;
  }
  /* 1.152.2 (o dono: "o modo fixar das anotações deixar o mesmo botão da conversa"): o Fixar da folha aberta pelo botão é
     o da Conversa do CorrerIA na Tela cheia: só o alfinete, num círculo de 40 px, o fundo na cor do bloco clarinha e, fixado,
     cheio */
  .memo-fixar {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
    color: var(--ci);
    background: color-mix(in srgb, var(--ci) 17%, transparent);
    border: 0;
    font: inherit;
    cursor: pointer;
  }
  .memo-fixar .i {
    width: 20px;
    height: 20px;
  }
  .memo-fixar.on {
    color: var(--paper);
    background: var(--ci);
  }
  .memo-vazia {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px;
    color: var(--rv-muted);
  }
  .memo-step[hidden] {
    display: grid;
    visibility: hidden;
  }
  .memo-step .i {
    width: 22px;
    height: 22px;
  }
  .memo-ink {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 6;
    overflow: hidden;
    padding: 0 16px 0 50px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: var(--ink);
    font-family: ${Fe(zn)};
    font-size: 22px;
    font-weight: 500;
    line-height: 28px;
    background-position: 0 0;
  }
  .memo-ink.normal {
    font-family: var(--rv-body);
    font-size: 16px;
    font-weight: 400;
  }
  .memo-ink.open {
    display: block;
    -webkit-line-clamp: unset;
  }
  .memo-ink.empty {
    color: var(--ink-soft);
  }
  .pautado .memo-ink {
    background-image: repeating-linear-gradient(to bottom, transparent 0 27px, var(--rule) 27px 28px);
  }
  .quadriculado .memo-ink {
    background-image: linear-gradient(var(--rule) 1px, transparent 1px), linear-gradient(90deg, var(--rule) 1px, transparent 1px);
    background-size: 28px 28px;
  }
  .pontilhado .memo-ink {
    background-image: radial-gradient(circle at 1px 1px, var(--rule-dot) 1.4px, transparent 1.9px);
    background-size: 28px 28px;
    background-position: 10px 26px;
  }
  /* Caixas de marcar, as in the MemorIA: ☐ to do, ☑ done (crossed out) */
  .memo-ink .box {
    display: inline-grid;
    place-items: center;
    width: 19px;
    height: 19px;
    margin-right: 8px;
    vertical-align: -2px;
    border: 2px solid var(--ink-soft);
    border-radius: 5px;
    color: transparent;
  }
  .memo-ink .box .i {
    width: 13px;
    height: 13px;
    stroke-width: 3;
  }
  .memo-ink .ck.done .box {
    background: var(--ci);
    border-color: var(--ci);
    color: var(--paper);
  }
  /* MemorIA 1.32.0: a part in bold, bigger (for a title, in the same line of the paper) or in a color, as there */
  .memo-ink .fmt.b {
    font-weight: 700;
  }
  .memo-ink .fmt.big {
    font-size: 1.35em;
  }
  .memo-ink .fmt[class*="c-"] {
    color: var(--fc);
  }
  .memo-ink .c-vermelho { --fc: #c42a1f; }
  .memo-ink .c-laranja { --fc: #b45309; }
  .memo-ink .c-verde { --fc: #3f7a17; }
  .memo-ink .c-azul { --fc: #0b67a8; }
  .memo-ink .c-lilas { --fc: #6d3fd6; }
  :host([dark]) .memo-ink .c-vermelho { --fc: #ff7a70; }
  :host([dark]) .memo-ink .c-laranja { --fc: #ffa23e; }
  :host([dark]) .memo-ink .c-verde { --fc: #8bd45f; }
  :host([dark]) .memo-ink .c-azul { --fc: #62b5ff; }
  :host([dark]) .memo-ink .c-lilas { --fc: #b99bff; }
  .memo-ink .ck.done .box ~ span {
    text-decoration: line-through;
    opacity: 0.55;
  }
  .memo-spiral {
    position: absolute;
    left: -11px;
    top: 10px;
    bottom: 10px;
    width: 30px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    z-index: 2;
    pointer-events: none;
  }
  .memo-spiral i {
    position: relative;
    height: 10px;
  }
  .memo-spiral i::before {
    content: "";
    position: absolute;
    left: 17px;
    top: 1px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--rv-surface, var(--rv-bg));
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.4);
  }
  .memo-spiral i::after {
    content: "";
    position: absolute;
    left: 0;
    top: 1px;
    width: 24px;
    height: 8px;
    border-radius: 5px;
    border: 2.2px solid var(--wire);
    border-right-color: transparent;
    transform: rotate(-9deg);
  }
  /* 1.160.1 (o dono: "o ver mais deve ficar igual o tomados"): o .add-line.done-fold do Tomados (n), cinza, a seta para
     o lado; só sobe um pouco, para ficar junto da folha */
  .memo-more {
    margin-top: -6px;
  }
  a.memo-pad:active .memo-leaf {
    filter: brightness(0.97);
  }
  /* computer: the inside lines up with the page, like the other sections */
  @media (min-width: 1000px) {
    .page:not(.cal-page) .panel.memo .memo-pad {
      margin-left: 12px;
      margin-right: 6px;
    }
    /* 1.159.0: no mosaico do Agora, a folha enche o cartão (esticado até o mais comprido da linha) e o Ver mais fica no
       fim; as linhas que cabem são o --memo-linhas do _memoEncher */
    .now-grade.mosaico > .panel.memo {
      display: flex;
      flex-direction: column;
    }
    .now-grade.mosaico > .panel.memo > .memo-pad {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .now-grade.mosaico > .panel.memo .memo-leaf {
      flex: 1 1 auto;
    }
    .now-grade.mosaico > .panel.memo .memo-ink {
      flex: 1 1 auto;
      min-height: 0;
      -webkit-line-clamp: var(--memo-linhas, 6);
    }
    .now-grade.mosaico > .panel.memo .memo-ink.open {
      -webkit-line-clamp: unset;
    }
    .now-grade.mosaico > .panel.memo > .memo-more {
      align-self: flex-start;
    }
    .now-grade.mosaico > .panel.memo[data-cabe] > .memo-more {
      display: none;
    }
    a.memo-pad:hover .memo-name {
      text-decoration: underline;
    }
  }
`;var ke=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Dd=s=>(s||"?").trim().charAt(0).toUpperCase(),Wn=12*36e5,Os={evento:"calendar",remedio:"pill",rotina:"spray-can",tarefa:"list-checks",manutencao:"wrench",conta:"receipt",anotacao:"notebook-pen",demerito:"thumbs-down"},Qn="cronologia-painel-tamanhos",Hn=s=>s==="meio"?"quadro-meio":s==="esquerda"?"quadro":`quadro-${s}`;function Kn(){try{let s=JSON.parse(localStorage.getItem(Qn)||"{}");return s&&typeof s=="object"&&!Array.isArray(s)?s:{}}catch{return{}}}function qa(s,e){let t=Kn();(Array.isArray(e)?e.length&&e.every(o=>Number.isFinite(o)&&o>0):Number.isFinite(e)&&e>0)?t[s]=e:delete t[s];try{localStorage.setItem(Qn,JSON.stringify(t))}catch{}return t}var Md=12;function Cd(s,e,t=Md){let a=F(String(e||"")).trim();if(a.length<2)return null;let o=[],i=new Map;for(let r of s&&s.catalog||[]){if(!F(r.summary).includes(a))continue;let l={kind:r.kind,ref:r,when:r.next||"",time:r.time||"",late:!!r.late};if(r.kind==="remedio"){let c=`${r.cal}|${F(r.summary)}|${F(r.who)}|${F(r.dose)}`,d=i.get(c);if(d&&(d.when<l.when||d.when===l.when&&d.time<=l.time))continue;d&&o.splice(o.indexOf(d),1),i.set(c,l)}o.push(l)}for(let r of s&&s.todos&&s.todos.items||[])r.done||!F(r.summary).includes(a)||o.push({kind:"tarefa",ref:r,when:r.undated||!r.due?"":String(r.due).slice(0,10),time:r.allDay||!r.due?"":ae(new Date(r.due)),late:!!r.overdue});return o.sort((r,l)=>(r.when||"9999").localeCompare(l.when||"9999")||r.time.localeCompare(l.time)||r.ref.summary.localeCompare(l.ref.summary,"pt-BR")),{lista:o.slice(0,t),total:o.length}}function Oa(s,e){if(!s.when)return"sem data";let t=ue(Q(s.when),e),a=s.time?` \xE0s ${s.time}`:"";if(s.late||t<0)return t===-1?"venceu ontem":t<0?`venceu h\xE1 ${-t} dias`:`venceu${a||" hoje"}`;if(t===0)return`hoje${a}`;if(t===1)return`amanh\xE3${a}`;let o=Q(s.when);return`${Ue[o.getDay()]}, ${$e(o,e)}${a}`}var Ed=[["evento","Compromissos"],["remedio","Rem\xE9dios"],["rotina","Rotinas"],["manutencao","Manuten\xE7\xF5es"],["conta","Contas"],["tarefa","Tarefas"],["anotacao","Anota\xE7\xF5es"],["demerito","Dem\xE9ritos"]],Td=5,Pd=90;function qd(s,e,t=new Date,a=Td){let o=Cd(s,e,1/0);if(!o)return null;let i=F(String(e||"")).trim(),r=o.lista.slice(),l=X(t),c=new Map;for(let p of s&&s.events||[]){if(p.kind||p.todo||p.gerencia||p.movedDone||p.afterDue||p.awayBack||!(p.end>t)||!F(`${p.summary||""} ${p.location||""}`).includes(i))continue;let m=`${p.cal}|${p.uid||p.summary}`,f=c.get(m);if(f&&f.ref.start<=p.start)continue;let g=p.start<l?l:X(p.start),v={kind:"evento",ref:p,when:Y(g),time:p.allDay||p.start<l?"":ae(p.start),agora:p.start<=t};f&&r.splice(r.indexOf(f),1),c.set(m,v),r.push(v)}for(let p of s&&s.gerencia&&s.gerencia.contas||[])p.pago||!F(p.descricao).includes(i)||r.push({kind:"conta",ref:{summary:p.descricao,key:`gerencia|${p.id}`,value:p.valor},gerencia:p,when:p.vencimento||"",time:"",late:!!p.atrasada});for(let p of s&&s.memo||[]){if(!p||!F(`${p.titulo||""} ${p.bloco||""} ${p.texto||""}`).includes(i))continue;let m=String(p.titulo||p.bloco||"Folha"),f=String(p.texto||"").split(`
`).map(zd).find(g=>g&&F(g).includes(i)&&F(g)!==F(m))||"";r.push({kind:"anotacao",ref:{summary:m,key:`memo|${p.bloco_id}|${p.inicio}|${p.amanha?1:0}`,bloco:p.bloco||"",linha:f,cor:p.cor,trecho:p},when:Y(p.amanha?H(l,1):l),time:String(p.inicio||""),agora:!!p.agora})}for(let p of s&&s.demeritos||[])!p||!p.id||!F(p.title).includes(i)||r.push({kind:"demerito",ref:{summary:String(p.title),key:`demerito|${p.id}`,points:Number(p.points)||0,d:p},when:"",time:""});let d=(p,m)=>+!!m.agora-+!!p.agora||(p.when||"9999").localeCompare(m.when||"9999")||p.time.localeCompare(m.time)||String(p.ref.summary).localeCompare(String(m.ref.summary),"pt-BR");return{grupos:Ed.map(([p,m])=>{let f=r.filter(g=>g.kind===p).sort(d);return{kind:p,nome:m,lista:f.slice(0,a),total:f.length}}).filter(p=>p.total),total:r.length}}var zd=s=>String(s||"").replace(/^\s*(☐|☑|\[ \]|\[[xX]\])\s*/,"").replace(/\*\*|\+\+/g,"").replace(/\{[a-z]+:([^{}\n]+)\}/g,"$1").trim();function Od(s,e){if(s.kind==="demerito")return`\u2212${s.ref.points}`;if(s.kind==="anotacao"){let t=s.ref.trecho||{};return s.agora?t.fim?`agora, at\xE9 ${t.fim}`:"agora":Oa(s,e)}if(s.kind==="evento"&&s.agora){let t=s.ref;if(!t.allDay&&t.end-t.start<Wn)return`agora, at\xE9 ${ae(t.end)}`;let a=X(new Date(t.end-1));return ue(a,e)>=1?`at\xE9 ${$e(a,e)}`:"hoje"}if(s.kind==="conta"&&s.when){let t=ue(Q(s.when),e);return s.late||t<0?t===-1?"venceu ontem":t<0?`venceu h\xE1 ${-t} dias`:"venceu":t===0?"vence hoje":t===1?"vence amanh\xE3":`vence ${Oa(s,e)}`}return Oa(s,e)}var Fd={evento:["compromisso","compromissos"],remedio:["rem\xE9dio","rem\xE9dios"],rotina:["rotina","rotinas"],tarefa:["tarefa","tarefas"],manutencao:["manuten\xE7\xE3o","manuten\xE7\xF5es"]},Rd={manha:12,tarde:18,noite:24},Bn=(s,e)=>{let[t,a]=String(e).split(":").map(Number),o=new Date(s);return o.setHours(t,a||0,0,0),o};function Id({events:s=[],meds:e=[],routines:t=[],maint:a=[],todos:o=[],bills:i=[],now:r=new Date,isDone:l=()=>!1}={}){let c=X(r),d=H(c,1),h=Bn(d,"12:00"),p=[],m=[],f=[],g=[],v=[],$={manha:[],tarde:[],noite:[],dia:[]};for(let k of s)k.kind||k.todo||l(k)||(k.allDay||k.end-k.start>=Wn?k.start<d&&k.end>c&&v.push(k):k.start>=d?k.start<h&&f.push({kind:"evento",at:k.start,ref:k}):k.end>r&&(k.start<=r?p:m).push({kind:"evento",at:k.start,ref:k}));for(let k of e)if(!(k.taken||k.state==="tomado"||k.state==="pulado"))if(k.state==="atrasado")g.push({kind:"remedio",at:k.allDay?null:new Date(k.start),ref:k});else if(k.allDay||!k.time)$.dia.push({kind:"remedio",at:null,ref:k});else{let w=new Date(k.start);(w<=r?p:m).push({kind:"remedio",at:w,ref:k})}for(let k of t){if(k.done)continue;let w=k.period||(k.time?ht(Number(String(k.time).slice(0,2))):"");if(k.late>0||k.yesterday||w&&mo(w,r)){g.push({kind:"rotina",at:null,ref:k});continue}let z=k.time?Bn(c,k.time):null;z&&z>r?m.push({kind:"rotina",at:z,ref:k}):$[w||"dia"].push({kind:"rotina",at:null,ref:k})}for(let k of o){if(k.done||k.undated)continue;let w=k.allDay?null:new Date(k.due);k.overdue?g.push({kind:"tarefa",at:w,ref:k}):k.days===0?w?(w>r?m:g).push({kind:"tarefa",at:w,ref:k}):$.dia.push({kind:"tarefa",at:null,ref:k}):k.days===1&&w&&w<h&&f.push({kind:"tarefa",at:w,ref:k})}for(let k of a)k.days<0||k.state==="vencida"?g.push({kind:"manutencao",at:null,ref:k}):k.days===0&&$.dia.push({kind:"manutencao",at:null,ref:k});let _=(k,w)=>k.at-w.at;m.sort(_),p.sort(_),f.sort(_),g.sort((k,w)=>(k.at?0:1)-(w.at?0:1)||(k.at&&w.at?k.at-w.at:0));let b=xo(m,k=>k.at),S=Y(c),M=i.filter(k=>!k.paid&&(k.plan?k.plan<=S:k.overdue||ue(Q(k.due),c)<=3));return{current:p,next:b,later:m.slice(b.length),soon:f.slice(0,3),late:g,groups:$,contas:M,allDay:v}}function Nd(s=new Date){let e=s.getHours(),t=ht(e),a=et.map(i=>i.id);return(e<5?["noite"]:a.slice(a.indexOf(t))).map(i=>{let r=Re(i),l=e<5?5:Rd[i],c=new Date(s);c.setHours(l,0,0,0);let d=h=>`${String(h).padStart(2,"0")}:00`;return{id:i,label:r.label,icon:r.icon,now:i===t,end:d(l),left:i===t?c-s:0,span:`${d(r.from)} \xE0s ${d(l)}`}})}function Vn(s){let e=[...new Set(s.map(t=>t.kind))];if(e.length===1){let[t,a]=Fd[e[0]];return K(s.length,t,a)}return K(s.length,"item","itens")}var Gn={temperatura:"thermometer",umidade:"droplet"},Ct={frio:"snowflake",calor:"sun",seco:"droplet",vento:"wind",auto:"repeat",ligado:"wind",temperatura:"thermometer",umidade:"droplet",luz:"lightbulb",porta:"door-open",trava:"lock",bateria:"battery",tocando:"tv",sem_sinal:"wifi-off",atualizar:"repeat",combustivel:"fuel",dinheiro:"wallet",entrada:"trending-up",saida:"trending-down",energia:"zap",sensor:"activity",remedio:"pill",rotina:"spray-can",conta:"receipt",manutencao:"wrench",evento:"calendar",tarefa:"list-checks",lista:"list-checks",compras:"shopping-cart",repor:"repeat",consumivel:"package",garantia:"shield",fatura:"mail",aviso:"triangle-alert",beneficio:"gift",oportunidade:"trending-up",saldo:"wallet",bloco:"notebook-pen",serie:"tv",filme:"clapperboard",jogo:"gamepad-2",livro:"book-open"},jd=["numeros","barras","estado","agenda","lista","capas","cartoes"],Un=/destrancad|abert[ao]|desarmad|vazamento|fumaça|monóxido|sem resposta|regar|fraca|atrasad/i,za=s=>String(s||"").split(" \xB7 ").map(e=>e.trim()).filter(Boolean),Po=["ouro","turquesa","coral","indigo","verde","rosa","azul","laranja","lilas","menta","vermelho"];function Ld(s){let e=0;for(let t of String(s))e=e*31+t.charCodeAt(0)>>>0;return it.find(t=>t.id===Po[e%Po.length]).fill}var Hd=s=>String(s).replace(/^(o|a|os|as)\s+/i,"").split(/\s+/).filter(e=>/^[\p{L}\p{N}]/u.test(e)).slice(0,2).map(e=>e[0].toUpperCase()).join(""),Yn=s=>String(s.cartao&&s.cartao.grande||s.partes&&s.partes[0]&&s.partes[0].texto||za(s.valor)[0]||"");function Fa(s){if(!s||typeof s!="object")return null;let e=(c,d)=>String(c??"").replace(/\s+/g," ").trim().slice(0,d),t=e(s.titulo,40),a=Number.isInteger(s.de)&&s.de>0&&s.de<=20?s.de:1,o=Number.isInteger(s.n)&&s.n>0&&s.n<=a?s.n:1;if(s.placar===!0)return{placar:!0,titulo:t||"Placar",n:o,de:a,...s.tamanho==="compacto"?{compacto:!0}:{}};if(Ud.includes(s.fixo))return{fixo:s.fixo,titulo:t||s.fixo,n:o,de:a};if(!Array.isArray(s.linhas))return null;let i=Vd(s.tempo),r=s.linhas.filter(c=>c&&typeof c=="object").slice(0,8).map(c=>({nome:e(c.nome,60),valor:e(c.valor,40),destaque:c.destaque===!0,...(d=>d.length?{partes:d}:{})((Array.isArray(c.partes)?c.partes:[]).filter(d=>d&&typeof d=="object"&&Gn[d.ic]&&e(d.texto,20)).slice(0,3).map(d=>({ic:d.ic,texto:e(d.texto,20)}))),...typeof c.n=="number"&&Number.isFinite(c.n)&&c.n>=0&&c.destaque!==!0?{n:c.n}:{},...c.tom==="atrasado"||c.tom==="hoje"?{tom:c.tom}:{},...(d=>d?{cartao:d}:{})(Bd(c.cartao,e))})).filter(c=>c.nome||c.valor);if(!t||!r.length)return null;let l={...s.estilo==="cartoes"?{estilo:"cartoes",...Ct[s.ic]?{ic:s.ic}:{}}:{},...s.estilo==="proprio"&&jd.includes(s.vis)?{estilo:"proprio",vis:s.vis,...Ct[s.ic]?{ic:s.ic}:{}}:{},...Number.isInteger(s.colunas)&&s.colunas>=1&&s.colunas<=3?{colunas:s.colunas}:{}};return{titulo:t,linhas:r,n:o,de:a,...i?{tempo:i}:{},...l}}function Bd(s,e){if(!s||typeof s!="object")return null;let t={...Ct[s.ic]?{ic:s.ic}:{},...e(s.titulo,24)?{titulo:e(s.titulo,24)}:{},...e(s.grande,16)?{grande:e(s.grande,16)}:{},...e(s.pequeno,30)?{pequeno:e(s.pequeno,30)}:{}};return Object.keys(t).length?t:null}var ra={sunny:"sun","clear-night":"moon",partlycloudy:"cloud-sun",cloudy:"cloud",fog:"cloud-fog",rainy:"cloud-rain",pouring:"cloud-rain","lightning-rainy":"cloud-lightning",lightning:"cloud-lightning",snowy:"cloud-snow","snowy-rainy":"cloud-snow",hail:"cloud-snow",windy:"wind","windy-variant":"wind",exceptional:"triangle-alert"};function Vd(s){if(!s||typeof s!="object"||!s.agora||typeof s.agora!="object")return null;let e=(r,l)=>String(r??"").replace(/\s+/g," ").trim().slice(0,l),t=r=>typeof r=="number"&&Number.isFinite(r)&&Math.abs(r)<1e3?Math.round(r):null,a=r=>typeof r=="string"&&Object.prototype.hasOwnProperty.call(ra,r)?r:"",o={cond:a(s.agora.cond),texto:e(s.agora.texto,40),temp:t(s.agora.temp)},i=(Array.isArray(s.dias)?s.dias:[]).filter(r=>r&&typeof r=="object").slice(0,5).map(r=>({curto:e(r.curto,8),cond:a(r.cond),texto:e(r.texto,40),max:t(r.max),min:t(r.min),chuva:t(r.chuva)}));return!o.texto&&o.temp==null?null:{un:e(s.un,4)||"\xB0C",agora:o,dias:i}}function Jn(s){return!s||typeof s!="object"?null:Fs.some(e=>e in s)?{nove:!0,...Object.fromEntries(Fs.map(e=>[e,Fa(s[e])]))}:{esquerda:Fa(s.esquerda),meio:Fa(s.meio)}}var Fs=["esq_cima","esq_meio","esq_baixo","meio_cima","meio_meio","meio_baixo","dir_cima","dir_meio","dir_baixo"],Ud=["agora","aseguir","depois","tarefasdia","folha"];function Xn(s){if(!s||typeof s!="object")return null;let e=(a,o)=>String(a??"").slice(0,o),t=e(s.resposta,600).replace(/\*\*?([^*]+)\*\*?/g,"$1").replace(/^\s*[-•]\s+/gm,"\xB7 ").replace(/\n{3,}/g,`

`).trim();return{enviando:s.enviando===!0,texto:e(s.texto,300),resposta:t,confirmar:s.confirmar===!0&&!s.enviando,erro:e(s.erro,200).trim()}}var Zn=s=>class extends s{_painelPlan(e){let t=this._ix(),a=this._awayNow&&this._awayNow();return Id({events:e,meds:t.meds||[],routines:a?[]:t.routines||[],maint:a?[]:t.maint||[],todos:a?[]:this._todos().items||[],bills:this._billsList(),now:new Date(this._now),isDone:o=>!!this._checkOf(o)})}_renderPainel({head:e,events:t,memo:a,top:o=u,placar:i=u}){let r=new Date(this._now),l=this._painelPlan(t);this._pnAgoraTem=l.current.length>0;let c=!!(this._embedChat&&this._conv&&this._conv.aberta),d=a!==u||c,h=d?"three":"two",p=Kn(),m=Array.isArray(p[h])&&p[h].length===(d?3:2)?p[h]:null,f=_=>p[_]>0?`--pn-alto:${Math.round(p[_])}px`:"",g=_=>_!==u&&_!==""&&_!=null;if(this._embedChat&&this._blocos&&this._blocos.nove)return this._renderPainel9({head:e,p:l,now:r,memo:a,top:o,chat:c,tam:p,alto:f,tem:g});let v=this._pnBloco("esquerda",i),$=this._pnBloco("meio",i);return n`<section class="page now-page full-page painel">
        ${e}
        <div class="full-cols pn-cols ${h}" style=${m?m.map((_,b)=>`--pn-c${b+1}:${_}fr`).join(";"):""}>
          <div class="pn-col pn-time ${p.esquerda>0?"alto":""}" data-col="esquerda" style=${f("esquerda")}>${o}${this._pnNow(l,r)}${this._pnHero(l,r)}${this._pnLater(l,r)}${g(v)?this._pnSplitH("esquerda"):u}${v}</div>
          ${this._pnSplitV(0,h)}
          <div class="pn-col pn-day ${p.meio>0?"alto":""}" data-col="meio" style=${f("meio")}>${this._pnTasks(l,r)}${g($)?this._pnSplitH("meio"):u}${$}</div>
          ${d?this._pnSplitV(1,h):u}
          ${c?n`<div class="pn-chat-slot" id="lugar-conversa" aria-hidden="true"></div>`:d?n`<div class="full-memo">${a}</div>`:u}
        </div>
      </section>`}_renderPainel9({head:e,p:t,now:a,memo:o,top:i,chat:r,tam:l,alto:c,tem:d}){let h=this._blocos,p=Fs.some(k=>h[k]&&h[k].fixo==="agora"),m=k=>this._pnSlot(k,h[k],t,a,o,p),f=k=>["cima","meio","baixo"].map(w=>m(`${k}_${w}`)),g=f("esq"),v=f("meio"),$=f("dir");r?$[0]=n`<div class="pn-chat-slot" id="lugar-conversa" aria-hidden="true"></div>`:this._embedChat&&this._memoForce&&o!==u&&($[0]=n`<div class="full-memo">${o}</div>`);let _=r||$.some(d),b=_?"three":"two",S=Array.isArray(l[b])&&l[b].length===(_?3:2)?l[b]:null,M=(k,w,[z,O,P],y=u)=>n`<div class="pn-col nove ${w} ${l[k]>0?"alto":""}" data-col=${k} style=${c(k)}>${y}${z}${O}${d(P)&&(d(z)||d(O))?this._pnSplitH(k):u}${P}</div>`;return n`<section class="page now-page full-page painel">
        ${e}
        <div class="full-cols pn-cols ${b}" style=${S?S.map((k,w)=>`--pn-c${w+1}:${k}fr`).join(";"):""}>
          ${M("esquerda","pn-time",g,i)}
          ${this._pnSplitV(0,b)}
          ${M("meio","pn-day",v)}
          ${_?n`${this._pnSplitV(1,b)}${M("direita","pn-dir",$)}`:u}
        </div>
      </section>`}_pnSlot(e,t,a,o,i,r=!1){return t?t.fixo==="agora"?this._pnNow(a,o):t.fixo==="aseguir"?r?this._pnHero(a,o):n`${this._pnNow(a,o)}${this._pnHero(a,o)}`:t.fixo==="depois"?this._pnLater(a,o):t.fixo==="tarefasdia"?this._pnTasks(a,o):t.fixo==="folha"?i===u||this._embedChat&&this._memoForce?u:n`<div class="full-memo">${i}</div>`:t.placar?this._renderPlacarNow(this._pnNav(e,t),!!t.compacto):this._pnLista(t,e):u}_pnSplitV(e,t){let a=l=>qa(t,l.map(c=>Math.round(c))),o=l=>[...l.children].filter(c=>!c.classList.contains("pn-split")).map(c=>c.getBoundingClientRect().width),i=(l,c)=>c.forEach((d,h)=>l.style.setProperty(`--pn-c${h+1}`,`${d}fr`)),r=(l,c,d)=>{let p=Math.max(220,Math.min(c[e]+c[e+1]-220,c[e]+d)),m=c.slice();return m[e+1]=c[e]+c[e+1]-p,m[e]=p,i(l,m),this._tellChatSlot&&this._tellChatSlot(),m};return n`<div class="pn-split pn-split-v" role="separator" aria-orientation="vertical" aria-label="Mudar a largura das colunas" title="Arraste para mudar a largura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${l=>{if(l.button!==0)return;l.preventDefault();let c=l.currentTarget,d=c.parentElement,h=o(d),p=h;c.setPointerCapture(l.pointerId),c.classList.add("on");let m=g=>p=r(d,h,g.clientX-l.clientX),f=()=>{c.removeEventListener("pointermove",m),c.classList.remove("on"),a(p),this.requestUpdate()};c.addEventListener("pointermove",m),c.addEventListener("pointerup",f,{once:!0}),c.addEventListener("pointercancel",f,{once:!0})}}
        @keydown=${l=>{if(l.key!=="ArrowLeft"&&l.key!=="ArrowRight")return;l.preventDefault();let c=l.currentTarget.parentElement;a(r(c,o(c),l.key==="ArrowLeft"?-24:24)),this.requestUpdate()}}
        @dblclick=${()=>{qa(t,null);let l=this.renderRoot.querySelector(".pn-cols");l&&[1,2,3].forEach(c=>l.style.removeProperty(`--pn-c${c}`)),this.requestUpdate()}}><span aria-hidden="true"></span></div>`}_pnSplitH(e){let t=o=>{let i=o.nextElementSibling,r=o.previousElementSibling,l=i?i.getBoundingClientRect().height:0,c=o.getBoundingClientRect().top,d=r?r.getBoundingClientRect().top+Math.min(120,r.getBoundingClientRect().height)+16:o.parentElement.getBoundingClientRect().top;return{h:l,max:Math.max(100,l+(c-d))}},a=(o,i,r,l)=>{let c=Math.round(Math.max(100,Math.min(r,i-l))),d=o.parentElement;return d.classList.add("alto"),d.style.setProperty("--pn-alto",`${c}px`),c};return n`<div class="pn-split pn-split-h" role="separator" aria-orientation="horizontal" aria-label="Mudar a altura" title="Arraste para mudar a altura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${o=>{if(o.button!==0)return;o.preventDefault();let i=o.currentTarget,{h:r,max:l}=t(i),c=r;i.setPointerCapture(o.pointerId),i.classList.add("on");let d=p=>c=a(i,r,l,p.clientY-o.clientY),h=()=>{i.removeEventListener("pointermove",d),i.classList.remove("on"),qa(e,c),this.requestUpdate()};i.addEventListener("pointermove",d),i.addEventListener("pointerup",h,{once:!0}),i.addEventListener("pointercancel",h,{once:!0})}}
        @keydown=${o=>{if(o.key!=="ArrowUp"&&o.key!=="ArrowDown")return;o.preventDefault();let i=o.currentTarget,{h:r,max:l}=t(i);qa(e,a(i,r,l,o.key==="ArrowUp"?-24:24)),this.requestUpdate()}}
        @dblclick=${o=>{qa(e,null);let i=o.currentTarget.parentElement;i.classList.remove("alto"),i.style.removeProperty("--pn-alto"),this.requestUpdate()}}><span aria-hidden="true"></span></div>`}_pnQuadro(){return this._pnBloco("esquerda",u)}_pnBloco(e,t){let a=e==="meio";if(!this._embedChat)return a?u:t;if(this._blocos===void 0)return a?t:this._pnLista(this._quadro,"esquerda");if(this._blocos===null)return a?t:u;let o=this._blocos[e];return o?o.placar?this._renderPlacarNow(this._pnNav(e,o)):this._pnLista(o,e):u}_pnNav(e,t){if(!t||t.de<2)return u;let a=o=>i=>{i.stopPropagation();try{window.parent.postMessage({painel:"quadro",bloco:e,passo:o},location.origin)}catch{}};return n`<span class="pn-nav"><small>${t.n} de ${t.de}</small>
        <button class="pn-nav-bt" aria-label="Lista anterior" title="Lista anterior" @click=${a(-1)}>${ke("chevron-left")}</button>
        <button class="pn-nav-bt" aria-label="Próxima lista" title="Próxima lista" @click=${a(1)}>${ke("chevron-right")}</button></span>`}_pnTempo(e,t){let a=e.tempo,o=r=>r==null?"":`${r}\xB0`,i=a.dias[0]&&a.dias[0].curto==="Hoje"?a.dias[0]:null;return n`<div class="panel pn-quadro pn-tempo" id=${Hn(t)} role="group" aria-label=${e.titulo}>
        ${this._panelHead(ra[a.agora.cond]||"sun","accent",e.titulo,"",{extra:this._pnNav(t,e)})}
        <div class="pn-tp-agora">
          <span class="pn-tp-ic" aria-hidden="true">${ke(ra[a.agora.cond]||"cloud")}</span>
          <div class="pn-tp-num"><b>${a.agora.temp!=null?n`${a.agora.temp}<small>${a.un}</small>`:"\u2013"}</b><span>${a.agora.texto}</span></div>
          ${i&&(i.max!=null||i.min!=null)?n`<div class="pn-tp-hoje"><span aria-label="Máxima">${ke("arrow-up")}${o(i.max)}</span><span class="mn" aria-label="Mínima">${ke("arrow-down")}${o(i.min)}</span>${i.chuva?n`<span class="ch">${ke("droplet")}${i.chuva}%</span>`:u}</div>`:u}
        </div>
        ${a.dias.length>1?n`<ul class="pn-tp-dias" style="--n:${a.dias.length}">${a.dias.map(r=>n`<li class=${r.chuva>=50?"chove":""}><span class="d">${r.curto}</span><span class="i" title=${r.texto}>${ke(ra[r.cond]||"cloud")}</span><b>${o(r.max)}</b><span class="mn">${o(r.min)}</span><span class="ch">${r.chuva?n`${ke("droplet")}${r.chuva}%`:u}</span></li>`)}</ul>`:u}
      </div>`}_pnLista(e,t){if(!e||e.placar)return u;if(e.tempo)return this._pnTempo(e,t);let a=e.linhas.filter(f=>typeof f.n=="number"),o=a.length?Math.max(...a.map(f=>f.n)):0,i=a.length>=1&&o>0,r=0,l=["turquesa","laranja","indigo","coral","azul","verde","rosa","ouro"].map(f=>it.find(g=>g.id===f).fill),c=f=>f.partes?f.partes.map(g=>n`<span class="pn-qd-p">${ke(Gn[g.ic],"pn-qd-ic")}${g.texto}</span>`):f.valor,d=f=>{if(f.destaque||!i||typeof f.n!="number")return n`<div class=${f.destaque?"big":""}><dt>${f.nome}</dt><dd>${c(f)}</dd></div>`;let g=l[r++%l.length];return n`<div class="pn-qd-bar"><dt>${f.nome}</dt><span class="pn-qd-t" aria-hidden="true"><span style="width:${Math.max(2,Math.round(f.n/o*100))}%;background:${g}"></span></span><dd>${f.valor}</dd></div>`},h=e.estilo==="cartoes"||e.estilo==="proprio"&&e.vis==="cartoes",p=e.colunas||(h?2:1),m=h?this._pnCartoes(e,p):e.estilo==="proprio"?this._pnProprio(e):n`<dl class=${["pn-qd",i&&"barras",p>1&&"cols"].filter(Boolean).join(" ")} style=${p>1?`--c:${p}`:""}>${e.linhas.map(d)}</dl>`;return n`<div class=${`panel pn-quadro${e.estilo==="proprio"?" pn-vis":""}`} id=${Hn(t)} role="group" aria-label=${e.titulo}>
        ${this._panelHead((e.estilo==="cartoes"||e.estilo==="proprio")&&e.ic?Ct[e.ic]:"activity","accent",e.titulo,"",{extra:this._pnNav(t,e)})}
        ${m}
      </div>`}_pnCartoes(e,t){let a=e.linhas.filter(i=>i.destaque),o=i=>{let r=i.cartao||{},l=Ct[r.ic]?r.ic:e.ic||"sensor",c=String(i.valor||"").length<=10,d=r.grande||(c?i.valor:""),h=r.pequeno||(c?"":i.valor);return n`<div class="pn-card ic-${l} ${i.tom||""}">
          <span class="pn-card-ic" aria-hidden="true">${ke(Ct[l]||"activity")}</span>
          <span class="pn-card-n">${i.nome}</span>
          ${d?n`<b class="pn-card-g">${d}</b>`:u}
          ${r.titulo?n`<span class="pn-card-t">${r.titulo}</span>`:u}
          ${h?n`<span class="pn-card-p">${h}</span>`:u}
        </div>`};return n`${a.map(i=>n`<p class="pn-card-resumo"><span>${i.nome}</span><b>${i.valor}</b></p>`)}
        <div class="pn-cards" style=${`--c:${t}`}>${e.linhas.filter(i=>!i.destaque).map(o)}</div>`}_pnProprio(e){let t=e.vis,a=e.linhas.filter(l=>!l.destaque),o=l=>Ct[l.cartao&&Ct[l.cartao.ic]&&l.cartao.ic||e.ic]||"activity",i=e.linhas.filter(l=>l.destaque).map(l=>n`<p class="pn-vh"><span>${l.nome}</span><b>${l.valor}</b></p>`),r=l=>l.length>1?n`<small>${l.slice(1).join(" \xB7 ")}</small>`:u;if(t==="numeros"){let l=Math.min(40,Math.floor(190/Math.max(4,...a.map(d=>Yn(d).length)))),c=d=>{let h=d.cartao||{},p=d.partes||[],m=h.pequeno||(p.length?p.slice(1).map(g=>g.texto):za(d.valor).slice(1)).join(" \xB7 "),f=Yn(d);return n`<div class=${["pn-vn",d.destaque&&"pn-vn-hero",d.tom].filter(Boolean).join(" ")} style=${d.destaque?`--k:${Math.min(40,Math.floor(190/Math.max(4,f.length)))}`:""}>
            <span class="pn-vn-t">${ke(o(d))}<span>${d.nome}</span></span><b class="pn-vn-g">${f}</b>${m?n`<small>${m}</small>`:u}
          </div>`};return n`<div class="pn-vnum" style=${`--k:${l}`}>${e.linhas.map(c)}</div>`}if(t==="barras"){let l=a.filter(d=>typeof d.n=="number").map(d=>d.n),c=l.length?Math.max(...l):0;return n`${i}<ul class="pn-vbar">${a.map((d,h)=>{let p=za(d.valor),m=d.tom==="atrasado"?"var(--rv-late)":it.find(f=>f.id===Po[h%Po.length]).fill;return n`<li class=${d.tom||""}><span class="pn-vb-l"><span>${d.nome}</span><b>${p[0]||""}</b></span>${r(p)}
            ${typeof d.n=="number"&&c>0?n`<span class="pn-vb-t" aria-hidden="true"><i style=${`background:${m};width:${Math.max(2,Math.round(d.n/c*100))}%`}></i></span>`:u}</li>`})}</ul>`}if(t==="estado"){let l=e.linhas.filter(c=>c.destaque).map(c=>{let d=Un.test(c.valor)&&!/tudo|nenhum|em dia/i.test(c.valor);return n`<p class=${["pn-vh",!a.length&&"so",d&&"alerta"].filter(Boolean).join(" ")}><span>${a.length?u:ke(d?"triangle-alert":"check")}${c.nome}</span><b>${c.valor}</b></p>`});return n`${l}${a.length?n`<ul class="pn-vest">${a.map(c=>{let d=c.tom==="atrasado"||Un.test(`${c.nome} ${c.valor}`);return n`<li class=${d?"alerta":c.tom==="hoje"?"ok":""}><i class="pn-vdot" aria-hidden="true"></i><span><b>${c.nome}</b>${c.valor?n`<small>${c.valor}</small>`:u}</span></li>`})}</ul>`:u}`}return t==="agenda"?n`${i}<ol class="pn-vag">${a.map(l=>{let c=za(l.valor);return n`<li class=${l.tom||""}><span class="pn-va-h">${String(c[0]||"").replace(/^às\s+/i,"")}</span><i class="pn-va-p" aria-hidden="true"></i><span class="pn-va-t"><b>${l.nome}</b>${r(c)}</span></li>`})}</ol>`:t==="lista"?n`${i}<ul class="pn-vlst">${a.map(l=>{let c=za(l.valor),d=c[0]&&c[0].length<=14&&/R\$|\d/.test(c[0])&&!/^(há|em|até|às)\b/i.test(c[0]),h=d?c.slice(1):c;return n`<li class=${l.tom||""}><span class="pn-vl-ic" aria-hidden="true">${ke(o(l))}</span><span class="pn-vl-t"><b>${l.nome}</b>${h.length?n`<small>${h.join(" \xB7 ")}</small>`:u}</span>${d?n`<b class="pn-vl-v">${c[0]}</b>`:u}</li>`})}</ul>`:n`${i}<div class="pn-vcapas">${a.map(l=>n`<div class=${`pn-vcapa ${l.tom||""}`} style=${`--c:${Ld(l.nome)}`}><span class="pn-vc-arte" aria-hidden="true">${ke(o(l))}<b>${Hd(l.nome)}</b></span><b class="pn-vc-n">${l.nome}</b>${l.valor?n`<small>${l.valor}</small>`:u}</div>`)}</div>`}_tellChatSlot(){if(!this._embedChat)return;let e=this.renderRoot&&this.renderRoot.querySelector("#lugar-conversa"),t=e?e.getBoundingClientRect():null,a=t?{x:Math.round(t.left),y:Math.round(t.top),w:Math.round(t.width),h:Math.round(t.height)}:null,o=JSON.stringify(a);if(o!==this._slotSent){this._slotSent=o;try{window.parent.postMessage({painel:"lugar",...a||{w:0,h:0,x:0,y:0}},location.origin)}catch{}}}_pnAllDay(e,t){if(!e.length)return u;let a=4,o=e.length>a?e.slice(0,a-1):e;return n`<div class="pn-sep"><span>O dia todo</span></div><div class="pn-allday" role="list" aria-label="O dia todo">
        ${o.map(i=>{let r=H(new Date(i.end),i.allDay?-1:0),l=i.end-i.start>864e5&&ue(r,t)>=1?` \xB7 at\xE9 ${$e(r,t)}`:"";return n`<button class="pn-chip" role="listitem" style=${re(this._colorOfEvent(i),this._dark)} @click=${()=>this._openEvent(i)}>${ke("calendar")}<span>${i.summary}${l}</span></button>`})}
        ${o.length<e.length?n`<span class="pn-chip more" role="listitem">+${e.length-o.length}</span>`:u}
      </div>`}_pnNow(e,t){return e.current.length?n`<div class="pn-now" role="group" aria-label="Acontecendo agora" id="acontecendo-agora" style=${re(this._pnColor(e.current[0]),this._dark)}>
        <span class="pn-now-badge" aria-hidden="true">${ke("activity")}</span>
        <div class="pn-now-body">
          <div class="pn-now-head"><span class="overline">Acontecendo agora</span></div>
          ${ve(e.current,a=>this._pnKey(a),a=>this._pnLine(a,t,{live:!0}))}
        </div>
      </div>`:u}_pnHero(e,t){let a=u;if(!e.next.length){let r=!e.current.length;return n`${a}<div class="hero-ev ticket empty pn-hero">
          <span class="tk-main">
            <span class="tk-clock">${this._clock(null,t)}</span>
            <span class="tk-info"><span class="tk-top"><span class="overline">A seguir</span></span><span class="hero-title">${r?"Nada mais com hor\xE1rio hoje":"Nada depois disso hoje"}</span></span>
          </span>
        </div>`}let o=e.next[0],i=jt(o.at-t);if(e.next.length===1&&o.kind==="evento"){let r=o.ref,l=this._cal(r.cal);return n`${a}${this._ticket(r,{label:"A seguir",pill:i,when:n`<b>${ae(r.start)}</b> – ${ae(r.end)} · hoje`,stub:n`<span class="dot"></span><span>${[l&&bt(this,l),r.location].filter(Boolean).join(" \xB7 ")}</span>`,now:t})}`}return n`${a}<div class="hero-ev ticket many pn-hero" role="group" aria-label="A seguir: ${Vn(e.next)} às ${ae(o.at)}" style=${re(this._pnColor(o),this._dark)}>
        <span class="tk-main">
          <span class="tk-clock">${this._clock(o.kind==="evento"?o.ref:null,o.kind==="evento"?t:o.at)}</span>
          <span class="tk-info">
            <span class="tk-top"><span class="overline">A seguir</span><span class="tk-pill">${ke("clock","sm")}${i}</span></span>
            <span class="pn-big"><b>${ae(o.at)}</b><small>${Vn(e.next)}</small></span>
          </span>
        </span>
        <span class="tk-cut" aria-hidden="true"></span>
        <span class="tk-list">${ve(e.next,r=>this._pnKey(r),r=>this._pnLine(r,t,{hero:!0}))}</span>
      </div>`}_pnLater(e,t){return!e.later.length&&!e.soon.length&&!e.allDay.length?u:n`<div class="panel pn-later" id="depois">
        ${this._panelHead("calendar-clock","accent","Depois",e.later.length?`${e.later.length} at\xE9 o fim do dia`:"nada mais hoje")}
        <div class="pn-tl">
          ${ve(e.later,a=>this._pnKey(a),a=>this._pnLine(a,t,{time:!0}))}
          ${e.soon.length?n`<div class="pn-sep"><span>Amanhã cedo</span></div>
                ${ve(e.soon,a=>this._pnKey(a),a=>this._pnLine(a,t,{time:!0,soon:!0}))}`:u}
          ${this._pnAllDay(e.allDay,t)}
        </div>
      </div>`}_pnTasks(e,t){let a=Nd(t).filter(c=>e.groups[c.id].length),o=e.late.length+a.reduce((c,d)=>c+e.groups[d.id].length,0)+e.groups.dia.length+e.contas.length,i=[e.late,e.groups.manha,e.groups.tarde,e.groups.noite,e.groups.dia].some(c=>c.some(d=>d.kind==="rotina")),r=(c,d,h="",p="")=>n`<div class="pn-grp ${p}">${ke(c)}<span>${d}</span>${h?n`<small>${h}</small>`:u}</div>`,l=(c,d=!1)=>ve(c,h=>this._pnKey(h),h=>this._pnLine(h,t,{late:d}));return n`<div class="panel pn-tasks ${e.late.length?"alert":""}" id="tarefas-do-dia">
        ${this._panelHead("list-checks","ok","Tarefas do dia",o?`${o} para fazer`:"tudo feito")}
        ${this._pnTasksBody(e,t,a,o,i,r,l)}
      </div>`}_pnBuscaCampo(){let e=String(this._pnBusca||""),t=!!this._pnBuscaAberta&&!!e.trim();return n`<form class="pn-busca ${e?"tem":""}" role="search" @submit=${a=>a.preventDefault()}
          @focusin=${()=>this._pnBuscaAberta=!0}
          @focusout=${a=>{a.currentTarget.contains(a.relatedTarget)||(this._pnBuscaAberta=!1)}}>
          ${ke("search")}
          <input id="pn-busca-q" type="search" .value=${e} placeholder="Procurar" autocomplete="off" enterkeyhint="search" aria-label="Procurar na tela: compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos"
            aria-expanded=${t?"true":"false"} aria-controls="pn-achados"
            @input=${a=>{this._pnBusca=a.target.value,this._pnBuscaAberta=!0}}
            @keydown=${a=>{a.key!=="Escape"||!e||(a.preventDefault(),a.stopPropagation(),this._pnBusca="")}} />
          ${e?n`<button type="button" class="pn-busca-x" tabindex="-1" aria-label="Limpar a busca" @click=${()=>this._pnBusca=""}>${ke("x")}</button>`:u}
          ${t?this._pnAchados(new Date(this._now)):u}
        </form>`}_pnAbreFolha(e){let t=this._memo&&this._memo.trechos||[],a=e?t.findIndex(o=>Mt(o)===Mt(e)):-1;return a<0?!1:(this._embedChat&&this._conv&&this._conv.aberta&&this._tellParent("conversa"),this._memoAbrir(!0),this._memoPick=a>0?Mt(t[a]):null,this._memoGuardar&&this._memoGuardar(t[a]),a>0&&(clearTimeout(this._memoBack),this._memoBack=setTimeout(()=>(this._memoPick=null,this._memoTop()),this._memoBackMs()),this._memoTop()),!0)}_pnAchados(e){let t=X(e),a=this._ix(),o=this._events(t,H(t,Pd)),i=this._memoTem&&this._memoTem()?this._memo.trechos:[],r=this._scoreOn()&&!(this._awayNow&&this._awayNow())?this._demerits():[],l=qd({catalog:a.catalog,todos:this._todos(),events:o,gerencia:a.gerencia,memo:i,demeritos:r},this._pnBusca,e),c=p=>p.preventDefault(),d=p=>{let m=p.ref,f=p.kind==="evento"||p.kind==="conta"?this._cal(m.cal):null,g=p.kind==="evento"?[f&&bt(this,f),m.location]:p.kind==="tarefa"?[m.listName,"ResolvIA"]:p.kind==="conta"?[m.value!=null?new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(m.value):"",p.gerencia?"GerencIA":f&&bt(this,f)]:p.kind==="manutencao"?[Ms(m)]:p.kind==="anotacao"?[m.bloco!==m.summary?m.bloco:"",m.linha]:p.kind==="demerito"?["Tira pontos"]:[m.who,p.kind==="remedio"&&m.dose?`Dose: ${m.dose}`:""],v=()=>{if(this._pnBuscaAberta=!1,p.kind==="evento")return this._openEvent(m);if(p.kind==="tarefa")return this._abrirTarefa(m.key);if(p.kind==="anotacao")return this._pnAbreFolha(m.trecho);if(p.kind==="demerito")return this._openSheet("who",{points:m.points,title:m.summary,demerito:!0,run:async _=>(this._sheet==="who"&&await this._closeSheet(),this._markDemerit(m.d,_))});if(p.gerencia){let _=p.gerencia;return this._openSheet("bill",{b:{id:_.id,source:"gerencia",title:_.descricao,value:_.valor,due:_.vencimento,paid:!!_.pago,overdue:!!_.atrasada,sub:_.categoria||"",c:_}})}return this._openIndexItem(m)},$=p.gerencia?Se("ouro"):p.kind==="anotacao"?this._memoColor(m.cor):p.kind==="demerito"?Se("vermelho"):this._pnColor(p);return n`<button type="button" class="pn-ach ${p.late?"late":""} ${p.agora?"agora":""}" role="option" style=${re($,this._dark)} @pointerdown=${c} @click=${v}>
          <span class="pn-ic" aria-hidden="true">${ke(Os[p.kind]||"calendar")}</span>
          <span class="pn-ach-tx"><b>${m.summary}</b>${g.filter(Boolean).length?n`<small>${g.filter(Boolean).join(" \xB7 ")}</small>`:u}</span>
          <span class="pn-ach-q">${Od(p,e)}</span>
        </button>`},h=l?l.grupos.length?l.grupos.map(p=>n`<div class="pn-ach-grp" role="presentation">${ke(Os[p.kind]||"calendar")}<span>${p.nome}</span><small>${p.total}</small></div>
                ${ve(p.lista,m=>`${m.kind}|${m.ref.key||`${m.ref.cal}|${m.ref.uid}`}`,d)}
                ${p.total>p.lista.length?n`<p class="pn-ach-mais">e mais ${p.total-p.lista.length}: escreva mais do nome.</p>`:u}`):n`<p class="pn-ach-dica">Nada com «${this._pnBusca.trim()}» na tela nem nos próximos dias.</p>`:n`<p class="pn-ach-dica">Escreva mais uma letra: acha compromissos, rotinas, remédios, contas, tarefas, anotações e deméritos, também dos próximos dias.</p>`;return n`<div class="pn-achados" id="pn-achados" role="listbox" aria-label="Achados" @pointerdown=${c}>${h}</div>`}_pnTasksBody(e,t,a,o,i,r,l){return n`
        ${i?this._renderPartPick():u}
        ${e.late.length?n`${r("triangle-alert","Atrasadas",String(e.late.length),"late")}${l(e.late,!0)}`:u}
        ${a.map(c=>n`${r(c.icon,c.label,c.now?`at\xE9 ${c.end} \xB7 ${Math.round(c.left/6e4)===1?"falta":"faltam"} ${$a(c.left)}`:c.span,c.now?"cur":"")}${l(e.groups[c.id])}`)}
        ${e.groups.dia.length?n`${r("sun","Qualquer hora","hoje")}${l(e.groups.dia)}`:u}
        ${e.contas.length?n`${r("receipt","Contas a pagar")}${ve(e.contas,c=>c.id,c=>this._pnBill(c,t))}`:u}
        ${o?u:n`<p class="empty-line all-done">${ke("circle-check")}Tudo feito hoje.</p>`}`}_pnKey(e){return`${e.kind}|${e.ref.key||`${e.ref.cal}|${e.ref.uid}|${+e.ref.start}`}`}_pnColor(e){return e.kind==="tarefa"?Se(Dt):this._colorOfEvent(e.ref)}_pnWho(e){if(!e)return u;let t=(this._ix().people||[]).some(a=>a.pet&&F(a.name)===F(e));return n`<span class="pn-av ${t?"pet":""}" style=${re(this._pColor(e),this._dark)} title=${e}>${t?ke("paw-print"):Dd(e)}</span>`}_pnLine(e,t,{time:a=!1,hero:o=!1,soon:i=!1,late:r=!1,live:l=!1}={}){let c=e.ref,d=c.summary,h=[],p=u,m="",f=()=>this._openIndexItem(c),g=S=>S>0&&this._scoreOn()?n`<span class="pts">+${S}</span>`:u,v=(S,M)=>this._pickWho()?this._renderQuickWho(c.summary,S,M):null;if(e.kind==="evento"){let S=this._cal(c.cal);h=[a||o?`${o?`${ae(c.start)} \u2013 `:"at\xE9 "}${ae(c.end)}`:`at\xE9 ${ae(c.end)}`,S&&bt(this,S),c.location],f=()=>this._openEvent(c)}else if(e.kind==="remedio")m=c.who,h=[c.dose?`Dose: ${c.dose}`:"",c.state==="atrasado"?`atrasado${c.late_min?` ${c.late_min<60?`${c.late_min} min`:`${Math.floor(c.late_min/60)} h`}`:""}`:c.state==="agora"?"hora de tomar":""],i||(p=n`<button class="dose-btn ${c.state}" aria-label="${this._doseVerb(c.who,!0)}: ${c.summary}" @click=${()=>this._check(c,"remedio")}>${ke("check")}${this._doseVerb(c.who)}</button>`);else if(e.kind==="rotina"){let S=Ke(c);h=[r||!e.at?Da(c,t):c.who];let M=v(S,k=>this._markDone(c,"rotina",k));p=M?n`${g(S)}${M}`:n`${g(S)}${this._renderChk(c)}`,M||(m=c.who)}else if(e.kind==="tarefa"){let S=this._scoreOn()?(this._score()||{}).participants||[]:[],M=c.allDay?"":ae(new Date(c.due));h=[c.overdue?c.days<0?c.days===-1?"venceu ontem":`venceu h\xE1 ${-c.days} dias`:`venceu${M?` \xE0s ${M}`:" hoje"}`:i?"":M&&!a?`at\xE9 ${M}`:"",c.listName,"ResolvIA"],f=()=>this._abrirTarefa(c.key),i||(p=c.points>0&&S.length&&S.length<=3?n`${g(c.points)}${this._renderQuickWho(c.summary,c.points,k=>this._todoDone(c,!0,k))}`:n`${g(c.points)}<button class="chk sq" @click=${()=>this._todoDone(c,!0)} aria-label="Concluir ${c.summary}"></button>`)}else if(e.kind==="manutencao"){h=[c.days<-1?`venceu h\xE1 ${-c.days} dias`:c.days===-1?"venceu ontem":"\xE9 hoje",Ms(c)];let S=c.canMove?v(c.points||0,M=>this._maintDone(c,M)):null;p=c.canMove?S?n`${g(c.points)}${S}`:n`${g(c.points)}<button class="dose-btn ${c.days<0?"atrasado":"agora"}" @click=${()=>this._maintDone(c)}>${ke("check")}Feito</button>`:u,S||(m=c.who)}let $=h.filter(Boolean).join(" \xB7 "),_=l&&e.kind==="evento"?c.end-c.start:0,b=_>0?Math.min(100,Math.max(0,Math.round((t-c.start)/_*100))):-1;return n`<div class="pn-line ${e.kind} ${r?"late":""} ${i?"soon":""} ${o||l?"big":""}" style=${re(this._pnColor(e),this._dark)}>
        ${a?n`<span class="pn-t">${ae(e.at)}</span><span class="pn-dot" aria-hidden="true"></span>`:u}
        <span class="pn-ic" aria-hidden="true">${ke(Os[e.kind])}</span>
        <span class="pn-main"><button class="pn-tx" @click=${f}><b>${d}</b>${$?n`<small>${$}</small>`:u}${b>=0?n`<span class="pn-went" aria-hidden="true"><i style="width:${b}%"></i></span>`:u}</button>${m||p!==u?n`<span class="pn-act">${m?this._pnWho(m):u}${p}</span>`:u}</span>
      </div>`}_pnBill(e,t){let a=Q(e.due),o=ue(a,t),i=e.overdue?o===-1?"venceu ontem":o<0?`venceu h\xE1 ${-o} dias`:"venceu":o===0?"vence hoje":o===1?"vence amanh\xE3":`vence em ${o} dias`,r=e.value!=null?new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(e.value):"";return n`<div class="pn-line conta ${e.overdue?"late":""}" style=${re(Se("ouro"),this._dark)}>
        <span class="pn-ic pn-due ${o<=0?"today":""}" aria-hidden="true"><b>${a.getDate()}</b></span>
        <button class="pn-tx" @click=${()=>e.source==="gerencia"?this._openSheet("bill",{b:e}):this._openIndexItem(e.item)}><b>${e.title}${r?` \xB7 ${r}`:""}</b><small>${[i,Ds(e.plan,t),e.source==="gerencia"?"GerencIA":e.sub].filter(Boolean).join(" \xB7 ")}</small></button>
        <button class="dose-btn ${e.overdue?"atrasado":o===0?"agora":""}" ?disabled=${e.busy} @click=${()=>this._pay(e)}>${ke("check")}Paguei</button>
      </div>`}},el=We`
  /* 1.96.0: the top of the panel in one line, half the height: Hoje and the date on the left, the clock on the right */
  .painel > .brand-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 2px 14px;
  }
  .painel > .brand-head > .title-row {
    display: contents;
  }
  .painel > .brand-head .page-title {
    order: 1;
    flex: none;
    margin: 0;
    font-size: 30px;
  }
  .painel > .brand-head .page-title > .page-ic {
    width: 34px;
    height: 34px;
    border-radius: 10px;
  }
  .painel > .brand-head .page-title > .page-ic .i {
    width: 19px;
    height: 19px;
  }
  .painel > .brand-head > .status {
    order: 2;
    flex: 1;
    min-width: 0;
    margin: 4px 0 0;
    font-size: 15px;
  }
  .painel > .brand-head .full-clock {
    order: 3;
    margin: 0;
    font-size: 44px;
  }
  /* 1.139.0 (o dono: "colocar um relógio na hora de ícone para ficar bonitinho"; "colocar ao lado da hora a temperatura
     atual"): o ícone do relógio antes da hora e a temperatura de agora depois, menores, na cor do app */
  .full-clock {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .full-clock > .fc-ic {
    width: 0.62em;
    height: 0.62em;
    color: var(--rv-accent);
  }
  /* 1.140.1 (o dono, com o print do alto: "deixar no mesmo tamanho os dois"): a temperatura do tamanho da hora, e o ícone
     do tempo do tamanho do ícone do relógio */
  .full-clock > .full-temp {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-left: 8px;
    font-size: 1em;
    color: var(--rv-muted);
  }
  .full-clock > .full-temp .i {
    width: 0.62em;
    height: 0.62em;
    color: var(--rv-accent);
  }
  /* 1.139.0 (o dono, com o print do painel no CorrerIA: "o modo full screen mostra scrolls muito feios"): na Tela cheia (a
     TV da casa), as listas rolam sem a barra à vista */
  .painel,
  .painel * {
    scrollbar-width: none;
  }
  .painel::-webkit-scrollbar,
  .painel *::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }
  /* 1.125.0: the quick request; 1.139.0: after the clock, before Conversar; the answer opens under it, over the panel */
  .painel > .brand-head .pn-pedir {
    order: 4;
    flex: 0 1 460px;
    min-width: 200px;
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 46px;
    padding: 0 5px 0 14px;
    border: 1px solid var(--rv-line);
    border-radius: 999px;
    background: var(--rv-surface);
  }
  .pn-pedir > .i {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--rv-accent);
  }
  .pn-pedir input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    font-size: 16px;
  }
  .pn-pedir-bt {
    width: 36px;
    height: 36px;
    flex: none;
    border: 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent);
    color: #fff;
    cursor: pointer;
  }
  .pn-pedir-bt[disabled] {
    opacity: 0.6;
  }
  .pn-pedir-bt .i {
    width: 18px;
    height: 18px;
  }
  .pn-pedir.ocupado .pn-pedir-bt .i {
    animation: pn-gira 1s linear infinite;
  }
  @keyframes pn-gira {
    to {
      transform: rotate(360deg);
    }
  }
  /* 1.149.0: com o Procurar ao lado, o Pedir algo pode ficar estreito: a resposta tem pelo menos 420 px (cresce para a esquerda) */
  .pn-resp {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 20;
    box-sizing: border-box;
    width: max(100%, 420px);
    padding: 12px 14px;
    border: 1px solid var(--rv-line);
    border-radius: 16px;
    background: var(--rv-surface);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  }
  .pn-resp-t {
    margin: 0 0 10px;
    max-height: 10em;
    overflow-y: auto;
    white-space: pre-line;
    font-size: 15px;
    line-height: 1.45;
  }
  .pn-resp.erro .pn-resp-t {
    color: var(--rv-late);
  }
  .pn-resp-bts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .pn-resp-bts .icon-btn {
    margin-left: auto;
  }
  .painel > .brand-head .full-btn {
    order: 5;
    width: 40px;
    height: 40px;
    margin: 0;
  }
  /* 1.97.0: the Conversa of the CorrerIA around (open: pressed; a new answer: the dot) */
  .painel > .brand-head .full-btn.conv {
    position: relative;
    width: 46px;
    height: 46px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .painel > .brand-head .full-btn.conv.on {
    box-shadow: 0 0 0 3px var(--rv-accent-soft);
  }
  .painel > .brand-head .full-btn.conv.novo::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--rv-late);
    border: 2px solid var(--rv-bg);
  }
  /* the columns: the time (A seguir, Depois), the day (Tarefas do dia, the placar) and the sheet of the MemorIA */
  .pn-col {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  /* 1.97.0: the place of the Conversa of the CorrerIA (it draws it over this, in its own page) */
  .pn-chat-slot {
    min-height: 300px;
    border-radius: 20px;
  }
  .pn-col > .panel {
    margin-bottom: 16px;
  }
  .pn-col > .hero-ev {
    margin-bottom: 16px;
  }
  /* 1.121.0: the Quadro de sensores of the CorrerIA: the name on the left, the value on the right, in one line each */
  .pn-qd {
    margin: 0;
    display: grid;
    gap: 2px;
  }
  .pn-qd > div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border-top: 1px solid var(--rv-line);
  }
  .pn-qd > div:first-child {
    border-top: 0;
  }
  .pn-qd dt {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
  }
  .pn-qd dd {
    margin: 0;
    flex: none;
    font-family: var(--rv-font-c, inherit);
    font-weight: 700;
    font-size: 20px;
    font-variant-numeric: tabular-nums;
  }
  /* 1.142.0 (o dono: "colocar ícones ali na temperatura e ícones na umidade"): cada parte com o ícone na cor do app */
  .pn-qd .pn-qd-p {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
  .pn-qd .pn-qd-p + .pn-qd-p {
    margin-left: 14px;
  }
  .pn-qd .pn-qd-ic {
    width: 18px;
    height: 18px;
    color: var(--rv-accent);
    align-self: center;
  }
  /* 1.143.0 (o dono: "em forma de linha (e a quantidade de colunas) ou em forma animada"): as linhas em colunas e os cartões */
  .pn-qd.cols {
    grid-template-columns: repeat(var(--c, 1), minmax(0, 1fr));
    column-gap: 24px;
  }
  .pn-qd.cols > div {
    border-top: 0;
    border-bottom: 1px solid var(--rv-line);
  }
  .pn-card-resumo {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 12px;
    font-weight: 600;
  }
  .pn-card-resumo b {
    font-family: var(--rv-font-c, inherit);
    font-size: 26px;
    font-weight: 700;
    color: var(--rv-accent);
  }
  .pn-cards {
    display: grid;
    grid-template-columns: repeat(var(--c, 2), minmax(0, 1fr));
    gap: 12px;
  }
  .pn-card {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas: "ic n" "ic g" "ic t" "ic p";
    column-gap: 14px;
    align-items: center;
    min-width: 0;
    padding: 14px 16px;
    border-radius: 16px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-card-ic {
    grid-area: ic;
    align-self: start;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent);
  }
  .pn-card-ic .i {
    width: 28px;
    height: 28px;
  }
  .pn-card-n,
  .pn-card-p {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--rv-muted);
  }
  .pn-card-n {
    grid-area: n;
    font-size: 15px;
  }
  .pn-card-p {
    grid-area: p;
    font-size: 14px;
  }
  .pn-card-g {
    grid-area: g;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--rv-font-c, inherit);
    font-size: 36px;
    font-weight: 700;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  .pn-card-t {
    grid-area: t;
    font-size: 16px;
    font-weight: 600;
  }
  .pn-card-t::first-letter {
    text-transform: uppercase;
  }
  .pn-card.atrasado .pn-card-ic {
    background: color-mix(in srgb, var(--rv-late, #e5484d) 16%, transparent);
    color: var(--rv-late, #e5484d);
  }
  .pn-card.atrasado .pn-card-g {
    color: var(--rv-late, #e5484d);
  }
  .pn-card.ic-frio .pn-card-ic {
    background: color-mix(in srgb, #1c7ed6 16%, transparent);
    color: #1c7ed6;
  }
  .pn-card.ic-calor .pn-card-ic {
    background: color-mix(in srgb, #e8590c 16%, transparent);
    color: #e8590c;
  }
  .pn-card.ic-seco .pn-card-ic {
    background: color-mix(in srgb, #0c8599 16%, transparent);
    color: #0c8599;
  }
  @media (prefers-reduced-motion: no-preference) {
    .pn-card.ic-frio .pn-card-ic .i,
    .pn-card.ic-vento .pn-card-ic .i,
    .pn-card.ic-ligado .pn-card-ic .i,
    .pn-card.ic-auto .pn-card-ic .i {
      animation: pn-gira 8s linear infinite;
    }
    .pn-card.ic-vento .pn-card-ic .i {
      animation-duration: 3s;
    }
    .pn-card.ic-seco .pn-card-ic .i,
    .pn-card.ic-calor .pn-card-ic .i,
    .pn-card.ic-tocando .pn-card-ic .i {
      animation: pn-pulsa 2.4s ease-in-out infinite;
    }
  }
  @keyframes pn-gira {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes pn-pulsa {
    50% {
      transform: scale(0.86);
      opacity: 0.75;
    }
  }
  /* 1.165.0: the own design of each ready quadro (vis), the same as the Gráficos of the CorrerIA */
  .pn-vh {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 12px;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-accent-soft);
    font-weight: 600;
  }
  .pn-vh > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .pn-vh b {
    font-family: var(--rv-display);
    font-size: 26px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--rv-accent-ink);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .pn-vh .i {
    width: 18px;
    height: 18px;
    color: var(--rv-accent-ink);
  }
  .pn-vh.so {
    margin: 0;
  }
  .pn-vh.alerta {
    background: var(--rv-late-soft, color-mix(in srgb, var(--rv-late) 14%, transparent));
  }
  .pn-vh.alerta b,
  .pn-vh.alerta .i {
    color: var(--rv-late);
  }
  .pn-vnum {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 10px;
  }
  .pn-vn {
    container-type: inline-size;
    display: grid;
    align-content: start;
    gap: 4px;
    min-width: 0;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vn.pn-vn-hero {
    grid-column: 1 / -1;
    border-color: transparent;
    background: var(--rv-accent-soft);
  }
  .pn-vn-t {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    color: var(--rv-muted);
    font-size: 14px;
  }
  .pn-vn-t .i {
    flex: none;
    width: 16px;
    height: 16px;
    color: var(--rv-accent-ink);
  }
  .pn-vn-t > span,
  .pn-vn small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-vn-g {
    font-family: var(--rv-display);
    font-size: clamp(19px, calc(var(--k, 17) * 1cqi), 32px);
    font-weight: 700;
    line-height: 1.08;
    font-variant-numeric: tabular-nums;
    overflow-wrap: break-word;
    text-wrap: balance;
  }
  .pn-vn.pn-vn-hero .pn-vn-g {
    font-size: clamp(24px, calc(var(--k, 11) * 1cqi), 44px);
    color: var(--rv-accent-ink);
  }
  .pn-vn small {
    color: var(--rv-muted);
    font-size: 13.5px;
  }
  .pn-vn.atrasado .pn-vn-g {
    color: var(--rv-late);
  }
  .pn-vbar {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  .pn-vbar li {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .pn-vb-l {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
  }
  .pn-vb-l > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-vb-l b {
    flex: none;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-vbar small,
  .pn-vest small,
  .pn-va-t small,
  .pn-vl-t small,
  .pn-vcapa small {
    color: var(--rv-muted);
    font-size: 13.5px;
  }
  .pn-vb-t {
    display: block;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    background: color-mix(in srgb, var(--rv-text) 8%, transparent);
  }
  .pn-vb-t i {
    display: block;
    height: 100%;
    border-radius: 5px;
  }
  .pn-vbar li.atrasado .pn-vb-l b {
    color: var(--rv-late);
  }
  .pn-vest {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 8px;
  }
  .pn-vest li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vest li > span,
  .pn-va-t,
  .pn-vl-t {
    display: grid;
    min-width: 0;
  }
  .pn-vest b,
  .pn-vest small,
  .pn-va-t b,
  .pn-vl-t b,
  .pn-vl-t small,
  .pn-vcapa small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-vest b,
  .pn-va-t b,
  .pn-vl-t b {
    font-weight: 600;
  }
  .pn-vdot {
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--rv-accent);
    box-shadow: 0 0 0 4px var(--rv-accent-soft);
  }
  .pn-vest li.ok .pn-vdot {
    background: var(--rv-ok, #1f9d63);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--rv-ok, #1f9d63) 22%, transparent);
  }
  .pn-vest li.alerta .pn-vdot {
    background: var(--rv-late);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--rv-late) 22%, transparent);
  }
  .pn-vest li.alerta small {
    color: var(--rv-late);
  }
  .pn-vag {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pn-vag li {
    position: relative;
    display: grid;
    grid-template-columns: 76px 14px minmax(0, 1fr);
    column-gap: 10px;
    align-items: start;
    padding: 6px 0;
  }
  .pn-vag li::before {
    content: "";
    position: absolute;
    left: 92px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--rv-line);
  }
  .pn-vag li:first-child::before {
    top: 14px;
  }
  .pn-vag li:last-child::before {
    bottom: calc(100% - 14px);
  }
  .pn-vag li:only-child::before {
    display: none;
  }
  .pn-va-h {
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--rv-accent-ink);
    text-align: right;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
  .pn-va-p {
    position: relative;
    z-index: 1;
    width: 12px;
    height: 12px;
    margin: 4px 1px 0;
    box-sizing: border-box;
    border-radius: 50%;
    background: var(--rv-surface, var(--rv-bg));
    border: 3px solid var(--rv-accent);
  }
  .pn-vag li.atrasado .pn-va-p {
    border-color: var(--rv-late);
    background: var(--rv-late);
  }
  .pn-vag li.atrasado .pn-va-h {
    color: var(--rv-late);
  }
  .pn-vag li.hoje .pn-va-p {
    background: var(--rv-accent);
  }
  .pn-vlst {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .pn-vlst li {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--rv-line);
    border-left: 4px solid var(--rv-line-strong, var(--rv-line));
    background: color-mix(in srgb, var(--rv-text) 4%, transparent);
  }
  .pn-vlst li.atrasado {
    border-left-color: var(--rv-late);
  }
  .pn-vlst li.hoje {
    border-left-color: var(--rv-accent);
  }
  .pn-vl-ic {
    flex: none;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .pn-vl-ic .i {
    width: 20px;
    height: 20px;
  }
  .pn-vlst li.atrasado .pn-vl-ic {
    background: color-mix(in srgb, var(--rv-late) 16%, transparent);
    color: var(--rv-late);
  }
  .pn-vl-t {
    flex: 1;
  }
  .pn-vlst li.atrasado .pn-vl-t small {
    color: var(--rv-late);
  }
  .pn-vl-v {
    flex: none;
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-vcapas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 12px;
  }
  .pn-vcapa {
    display: grid;
    gap: 4px;
    align-content: start;
    min-width: 0;
  }
  .pn-vc-arte {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    border-radius: 12px;
    overflow: hidden;
    color: #fff;
    background: linear-gradient(150deg, var(--c), color-mix(in srgb, var(--c) 45%, #000));
  }
  .pn-vc-arte .i {
    position: absolute;
    top: 8px;
    left: 8px;
    width: 18px;
    height: 18px;
    opacity: 0.85;
  }
  .pn-vc-arte b {
    font-family: var(--rv-display);
    font-size: 36px;
    font-weight: 700;
    line-height: 1;
    text-shadow: 0 1px 3px rgb(0 0 0 / 0.35);
  }
  .pn-vc-n {
    font-weight: 600;
    font-size: 15px;
    line-height: 1.25;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .pn-vcapa.hoje .pn-vc-arte {
    box-shadow: 0 0 0 3px var(--rv-accent);
  }
  /* 1.124.0: the bars (option 2 of the owner): the name, the bar and the value in one line */
  .pn-qd > .pn-qd-bar {
    align-items: center;
  }
  .pn-qd > .pn-qd-bar > dt {
    flex: 1.15 1 0;
  }
  .pn-qd-t {
    flex: 1 1 0;
    min-width: 40px;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    background: color-mix(in srgb, var(--rv-text) 10%, var(--rv-card, transparent));
  }
  .pn-qd-t > span {
    display: block;
    height: 100%;
    border-radius: 5px;
  }
  .pn-qd.barras > div {
    border-top: 0;
  }
  .pn-nav {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .pn-nav small {
    margin-right: 4px;
  }
  .pn-nav-bt {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--rv-line);
    background: transparent;
    color: var(--rv-text);
    display: inline-grid;
    place-items: center;
    cursor: pointer;
    padding: 0;
  }
  .pn-nav-bt svg {
    width: 18px;
    height: 18px;
  }
  .pn-qd > .big dd {
    font-size: 30px;
    color: var(--rv-accent);
  }
  .pn-qd > .big dt {
    color: var(--rv-text);
    font-weight: 600;
  }
  .pn-allday {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 6px 4px 4px 92px;
  }
  .pn-chip.more {
    background: var(--rv-surface-2);
    color: var(--rv-muted);
  }
  .pn-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--cs);
    color: var(--rv-text);
    font-size: 15px;
    font-weight: 600;
  }
  .pn-chip .i {
    width: 16px;
    height: 16px;
    color: var(--ci);
  }
  :host([dark]) .pn-chip .i {
    color: var(--c);
  }
  .pn-chip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* 1.97.0: Acontecendo agora, the first thing (above A seguir): what goes on now */
  .pn-now {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 14px;
    padding: 12px 8px 10px 16px;
    border-radius: 22px;
    background: color-mix(in srgb, var(--c) 12%, var(--rv-surface));
    border: 1.5px solid color-mix(in srgb, var(--c) 50%, var(--rv-line));
    box-shadow: var(--rv-shadow);
  }
  .pn-now-head {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 6px 10px 2px;
  }
  .pn-now-head .overline {
    color: var(--ci);
    font-weight: 700;
    font-size: 15px;
  }
  :host([dark]) .pn-now-head .overline {
    color: var(--c);
  }
  /* the big round icon, the size of the clock of A seguir, with its ring and a pulse around it */
  .pn-now-badge {
    flex: none;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rv-surface);
    color: var(--ci);
    box-shadow:
      inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
      0 0 0 0 color-mix(in srgb, var(--c) 50%, transparent);
    animation: pn-live 2.2s ease-out infinite;
  }
  :host([dark]) .pn-now-badge {
    color: var(--c);
  }
  .pn-now-badge .i {
    width: 40px;
    height: 40px;
    stroke-width: 2.4;
  }
  .pn-now-body {
    flex: 1;
    min-width: 0;
  }
  @keyframes pn-live {
    0% {
      box-shadow:
        inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
        0 0 0 0 color-mix(in srgb, var(--c) 50%, transparent);
    }
    70%,
    100% {
      box-shadow:
        inset 0 0 0 6px color-mix(in srgb, var(--c) 75%, transparent),
        0 0 0 14px transparent;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pn-now-badge {
      animation: none;
    }
  }
  .pn-now .pn-line.big .pn-tx b {
    font-size: 30px;
  }
  .pn-went {
    display: block;
    width: 100%;
    height: 5px;
    margin-top: 7px;
    border-radius: 3px;
    background: color-mix(in srgb, var(--c) 18%, transparent);
    overflow: hidden;
  }
  .pn-went i {
    display: block;
    height: 100%;
    border-radius: 3px;
    background: var(--c);
  }
  .pn-big {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-top: 2px;
  }
  .pn-big b {
    font-family: var(--rv-display);
    font-size: 52px;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .pn-big small {
    font-size: 18px;
    color: var(--rv-text-2);
  }
  /* one line: the time (Depois), the icon, the text, who, the button */
  .pn-line {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 5px 4px;
  }
  /* 1.151.1 (o dono, com o print do Depois: o nome espremido a uma letra pelos botões de quem fez e dos pontos): o nome
     fica com pelo menos 140 px; o que não cabe ao lado (quem, os pontos, as bolinhas de quem fez, o botão) desce para
     uma segunda linha, à direita, embaixo do nome (o horário e o ícone ficam na primeira) */
  .pn-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
  }
  .pn-act {
    flex: none;
    max-width: 100%;
    margin-left: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
  }
  .pn-t {
    width: 58px;
    flex: none;
    text-align: right;
    font-family: var(--rv-display);
    font-size: 23px;
    font-weight: 600;
    color: var(--rv-text-2);
    font-variant-numeric: tabular-nums;
  }
  .pn-dot {
    width: 12px;
    height: 12px;
    flex: none;
    border-radius: 50%;
    background: var(--c);
    box-shadow: 0 0 0 4px var(--rv-surface);
    position: relative;
    z-index: 1;
  }
  .pn-ic {
    width: 38px;
    height: 38px;
    flex: none;
    border-radius: 11px;
    display: grid;
    place-items: center;
    background: var(--cs);
    color: var(--ci);
  }
  :host([dark]) .pn-ic {
    color: var(--c);
  }
  .pn-ic .i {
    width: 20px;
    height: 20px;
  }
  .pn-due {
    flex-direction: column;
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    color: var(--rv-text-2);
    background: var(--rv-surface-2);
  }
  .pn-due.today {
    background: var(--rv-today-soft);
    color: var(--rv-today);
  }
  .pn-tx {
    flex: 1 1 140px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  .pn-tx b {
    max-width: 100%;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-tx small {
    max-width: 100%;
    font-size: 14px;
    color: var(--rv-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-line.big .pn-tx b {
    font-family: var(--rv-display);
    font-size: 27px;
    line-height: 1.15;
  }
  .pn-line.big .pn-tx small {
    font-size: 16px;
  }
  .pn-line.late .pn-tx small {
    color: var(--rv-late);
  }
  .pn-line.late .pn-ic {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .pn-line.soon {
    opacity: 0.6;
  }
  .pn-av {
    width: 34px;
    height: 34px;
    flex: none;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--cs);
    color: var(--ci);
    font-family: var(--rv-display);
    font-weight: 700;
    font-size: 17px;
  }
  :host([dark]) .pn-av {
    color: var(--c);
  }
  .pn-av .i {
    width: 18px;
    height: 18px;
  }
  .pn-line .pts {
    flex: none;
  }
  .pn-line .dose-btn {
    min-width: 0;
    min-height: 38px;
    padding: 0 12px;
  }
  /* Depois: a line down the times */
  .pn-tl {
    position: relative;
    padding: 0 6px 8px 0;
  }
  .pn-tl::before {
    content: "";
    position: absolute;
    left: 79px;
    top: 14px;
    bottom: 22px;
    width: 2px;
    background: var(--rv-line);
  }
  .pn-sep {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0 2px 92px;
    color: var(--rv-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .pn-sep::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--rv-line);
  }
  /* Tarefas do dia: the groups by when */
  .pn-grp {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 2px 2px;
    color: var(--rv-text-2);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .pn-grp .i {
    width: 17px;
    height: 17px;
    color: var(--rv-muted);
  }
  .pn-grp small {
    margin-left: auto;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
    color: var(--rv-muted);
  }
  .pn-grp.late,
  .pn-grp.late .i {
    color: var(--rv-late);
  }
  .pn-grp.cur small {
    color: var(--rv-today);
  }
  .pn-tasks .part-pick {
    margin-top: 4px;
  }
  /* 1.127.0: the Tempo of the CorrerIA as a forecast */
  .pn-tp-agora {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 6px;
  }
  .pn-tp-ic {
    flex: none;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .pn-tp-ic .i {
    width: 54px;
    height: 54px;
    stroke-width: 1.6;
  }
  .pn-tp-num {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .pn-tp-num b {
    font: 700 46px/0.95 var(--rv-display, inherit);
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-num b small {
    font-size: 20px;
    vertical-align: top;
    color: var(--rv-muted);
  }
  .pn-tp-num > span {
    color: var(--rv-muted);
    font-size: 15px;
    margin-top: 2px;
  }
  .pn-tp-hoje {
    flex: none;
    display: grid;
    gap: 3px;
    justify-items: end;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-hoje > span,
  .pn-tp-dias .ch {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .pn-tp-hoje .i {
    width: 15px;
    height: 15px;
  }
  .pn-tp-hoje .mn,
  .pn-tp-dias .mn {
    color: var(--rv-muted);
  }
  .pn-tp-hoje .ch,
  .pn-tp-dias .ch {
    color: #4a9fe0;
  }
  .pn-tp-dias {
    list-style: none;
    margin: 12px 0 0;
    padding: 10px 0 0;
    border-top: 1px solid var(--rv-line);
    display: grid;
    grid-template-columns: repeat(var(--n, 5), minmax(0, 1fr));
    gap: 2px;
  }
  .pn-tp-dias li {
    display: grid;
    justify-items: center;
    gap: 2px;
    padding: 4px 0;
    border-radius: 12px;
    font-variant-numeric: tabular-nums;
  }
  .pn-tp-dias li:first-child {
    background: color-mix(in srgb, var(--rv-accent) 12%, transparent);
  }
  .pn-tp-dias .d {
    font-size: 13px;
    font-weight: 600;
    color: var(--rv-muted);
  }
  .pn-tp-dias .i {
    width: 24px;
    height: 24px;
    color: var(--rv-accent-ink, var(--rv-accent));
  }
  .pn-tp-dias li.chove .i {
    color: #4a9fe0;
  }
  .pn-tp-dias .ch {
    font-size: 12px;
    min-height: 15px;
  }
  .pn-tp-dias .ch .i {
    width: 11px;
    height: 11px;
    color: inherit;
  }
  /* 1.127.0: the search of Tarefas do dia, the found ones (a tap opens the sheet); 1.144.0: the field always in sight */
  /* 1.146.0 («Toda busca igual»): o fundo cinza, a borda e os cantos do Procurar das Configurações */
  /* 1.149.0: no alto do painel, ao lado do Pedir algo (a mesma altura), e os achados embaixo dele, por cima do painel */
  .pn-busca {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    height: 46px;
    margin: 0;
    padding: 0 4px 0 14px;
    border: 1px solid var(--rv-line-strong);
    border-radius: 12px;
    background: var(--rv-surface-2);
  }
  .pn-busca:focus-within {
    border-color: var(--rv-accent);
  }
  .pn-busca > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  .pn-busca input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    font-size: 16px;
  }
  /* 1.144.0 (o dono, no CorrerIA: "está aparecendo duas vezes o X"): só o X daqui */
  .pn-busca input::-webkit-search-cancel-button {
    display: none;
    -webkit-appearance: none;
  }
  .pn-busca-x {
    flex: none;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--rv-muted);
    cursor: pointer;
  }
  .pn-busca-x .i {
    width: 18px;
    height: 18px;
  }
  /* sempre logo depois do relógio (a mesma ordem 4 do Pedir algo, antes dele no HTML) */
  .painel > .brand-head .pn-busca {
    order: 4;
    flex: 0 1 320px;
    min-width: 200px;
  }
  /* 1.152.1 (o dono: "quando eu clico em procurar ele aumenta de tamanho o campo, não faz sentido, pode deixar padrão"):
     o Procurar fica do mesmo tamanho ao escrever (antes crescia para 400 px) */
  .pn-achados {
    position: absolute;
    top: calc(100% + 8px);
    left: -1px;
    z-index: 20;
    box-sizing: border-box;
    width: max(calc(100% + 2px), 520px);
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 96px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 6px;
    border: 1px solid var(--rv-line);
    border-radius: 16px;
    background: var(--rv-surface);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  }
  .pn-ach-grp {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 10px 4px;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--rv-muted);
  }
  .pn-ach-grp:not(:first-child) {
    margin-top: 4px;
    border-top: 1px solid var(--rv-line);
    padding-top: 12px;
  }
  .pn-ach-grp .i {
    width: 16px;
    height: 16px;
  }
  .pn-ach-grp small {
    margin-left: auto;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0;
  }
  .pn-ach {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
    padding: 7px 8px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--rv-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .pn-ach > .pn-ic {
    width: 36px;
    height: 36px;
  }
  .pn-ach-tx {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .pn-ach-tx b,
  .pn-ach-tx small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pn-ach-tx b {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.25;
  }
  .pn-ach-tx small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  /* o quando de cada um, à direita */
  .pn-ach-q {
    flex: none;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--rv-surface-2);
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }
  .pn-ach.agora .pn-ach-q {
    background: var(--cs);
    color: var(--ci);
  }
  .pn-ach.late .pn-ach-q {
    background: var(--rv-late-soft);
    color: var(--rv-late);
  }
  .pn-ach-dica,
  .pn-ach-mais {
    margin: 6px 10px 8px;
    font-size: 14px;
    color: var(--rv-muted);
  }
  .pn-ach-mais {
    margin-top: 2px;
    font-size: 13px;
  }
  .pn-tasks .pn-line > .i:last-child {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-muted);
  }
  @media (min-width: 1100px) {
    /* each column goes down on its own; the sheet fits the screen (1.93.0) */
    /* 1.96.0: with the sheet, the column of A seguir narrower (30% less than in 1.94.0) and the sheet 20% wider */
    /* 1.135.0: between the columns, the dividers (the widths the person chose: --pn-c1…3) */
    .full-page > .pn-cols.three {
      grid-template-columns: minmax(0, var(--pn-c1, 0.86fr)) 24px minmax(0, var(--pn-c2, 1fr)) 24px minmax(0, var(--pn-c3, 1.2fr));
      gap: 0;
    }
    .full-page > .pn-cols.two {
      grid-template-columns: minmax(0, var(--pn-c1, 1.15fr)) 28px minmax(0, var(--pn-c2, 1fr));
      gap: 0;
    }
    /* 1.180.0 (o dono: "o tela cheia de dentro do cronologia parece que não fica na largura total do monitor"): sem o
       limite de 1880 px, a largura toda */
    :host([full]) .page.painel {
      max-width: none;
      padding-top: 12px;
    }
    /* A seguir and the placar always in view: the lists (Depois, Tarefas do dia) go down inside their cards */
    .pn-cols > .pn-col {
      min-height: 0;
      overflow: hidden;
    }
    .pn-col > * {
      flex: none;
    }
    /* (over the flat sections of the computer, .page:not(.cal-page) .panel) */
    .painel .pn-col > .panel {
      margin: 0 0 20px;
    }
    .painel .pn-col > .panel.pn-later,
    .painel .pn-col > .panel.pn-tasks {
      flex: 0 1 auto;
      min-height: 120px;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 6px;
    }
    /* the Quadro always at the bottom of its column, whole (Depois gives the room) */
    .painel .pn-col > .panel.pn-quadro,
    .painel .pn-col.pn-time > #placar-agora {
      margin-top: auto;
      flex: none; /* 1.124.0: whole, also in the middle column (the Tarefas do dia give the room) */
    }
    /* 1.180.0: o placar embaixo do Depois sempre à vista: o Depois cede o lugar (até só o título) */
    .painel .pn-col.pn-time:has(> #placar-agora) > .panel.pn-later {
      min-height: 64px;
    }
    /* (e, numa tela mais baixa, o Acontecendo agora também rola dentro dele) */
    .painel .pn-col.pn-time:has(> #placar-agora) > .pn-now {
      flex: 0 1 auto;
      min-height: 120px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .painel .pn-col > .panel:last-child,
    .painel .pn-col > .hero-ev:last-child,
    .painel .pn-col > .pn-now:last-child {
      margin-bottom: 0;
    }
    /* 1.145.0: in the nine blocks, a list of the CorrerIA stays where its block is (the divider takes the one at the bottom
       down); the sheet of the MemorIA and the Conversa fill what is left of their column */
    .painel .pn-col.nove > .panel.pn-quadro {
      margin-top: 0;
    }
    .painel .pn-col.nove > .full-memo,
    .painel .pn-col.nove > .pn-chat-slot {
      flex: 1 1 0;
      min-height: 220px;
      margin-bottom: 20px;
    }
    .painel .pn-col.nove > .full-memo:last-child,
    .painel .pn-col.nove > .pn-chat-slot:last-child {
      margin-bottom: 0;
    }
  }

  /* 1.135.0 (o dono: "splitters entre os cards… deve salvar o tamanho definido"): the dividers, only with the columns side
     by side; the line in the middle turns the color of the app under the mouse and while dragging */
  .pn-split {
    display: none;
  }
  @media (min-width: 1100px) {
    .pn-split {
      display: flex;
      align-items: center;
      justify-content: center;
      touch-action: none;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      outline: none;
    }
    .pn-split > span {
      border-radius: 99px;
      background: var(--rv-line);
      transition: background 0.15s;
    }
    .pn-split.on > span,
    .pn-split:focus-visible > span {
      background: var(--rv-accent);
    }
    .pn-split-v {
      align-self: stretch;
      cursor: col-resize;
    }
    .pn-split-v > span {
      width: 4px;
      height: 56px;
    }
    .pn-split-h {
      flex: none;
      height: 20px;
      margin-top: auto;
      cursor: row-resize;
    }
    .pn-split-h > span {
      width: 56px;
      height: 4px;
    }
    .painel .pn-col > .panel:has(+ .pn-split-h) {
      margin-bottom: 0;
    }
    .painel .pn-col > .pn-split-h + .panel {
      margin-top: 0;
    }
    .painel .pn-col.alto > .pn-split-h + .panel {
      flex: 0 0 var(--pn-alto);
      min-height: 100px;
      max-height: calc(100% - 140px);
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    /* 1.142.1 (o dono, com o print do bloco do Tempo e do Ar-condicionado fechado: "os campos tempo e ar condicionado não
       mostram nada"): fechado, o bloco de baixo fica só com o título, embaixo; sem a divisória, a lista de cima fica com o
       espaço. Antes ele guardava a altura da divisória e parecia um cartão vazio. */
    .painel .pn-col > .pn-split-h:has(+ .panel.fechada) {
      display: none;
    }
    .painel .pn-col > .pn-split-h + .panel.fechada {
      margin-top: auto;
    }
    .painel .pn-col.alto > .pn-split-h + .panel.fechada {
      flex: none;
      min-height: 0;
      overflow: visible;
    }
  }
  /* 1.135.0 (o dono: "os botões no modo Full screen devem ter label e devem estar alinhados lá na direita"): o relógio e os
     botões juntos na direita; os botões com o nome, como o Conversar e o Falar do computador */
  .painel > .brand-head .full-clock {
    margin-left: auto;
  }
  .painel > .brand-head .full-btn {
    width: auto;
    height: 44px;
    padding: 0 16px 0 12px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
  }
  .painel > .brand-head .full-btn + .full-btn {
    margin-left: -6px;
  }
  .painel > .brand-head .full-btn .top-lbl {
    display: inline;
  }
  .painel > .brand-head .full-btn.conv {
    width: auto;
    height: 44px;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.conv.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    box-shadow: none;
  }
  /* 1.152.0: o Adicionar do CorrerIA, como o dele; 1.178.0 (o dono, no CorrerIA: "padroniza o adicionar igual nos outros
     apps, cor em vermelho"): em laranja, o #c83c0a do Nova e do Adicionar (o PADROES.md), com o texto branco (a 1.174.1
     o pôs na cor do app) */
  .painel > .brand-head .full-btn.add {
    background: var(--nova, #c83c0a);
    color: #fff;
  }
  /* 1.140.0: as Anotações do MemorIA, como o Conversar (aberta: cheio na cor do app) */
  .painel > .brand-head .full-btn.memo-btn {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.memo-btn.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  /* 1.149.0 (o dono: "somente acima de 1280, abaixo você tira o label e deixa somente os botões sem label"): os botões do
     alto com o nome só acima de 1280 px (antes, a partir de 1100 px); até lá, só o ícone, com o nome no title */
  @media (max-width: 1280px) {
    .painel > .brand-head .full-btn,
    .painel > .brand-head .full-btn.conv {
      width: 44px;
      padding: 0;
      justify-content: center;
    }
    .painel > .brand-head .full-btn .top-lbl {
      display: none;
    }
  }
  /* com o Procurar e o Pedir algo lado a lado, o nome a partir de 1400 px: com o nome, abaixo disso, os dois campos ficavam
     com menos de 240 px; a partir dele, os dois com 240 px ou mais */
  @media (min-width: 1281px) and (max-width: 1399px) {
    .painel > .brand-head:has(.pn-pedir) .full-btn {
      width: 44px;
      padding: 0;
      justify-content: center;
    }
    .painel > .brand-head:has(.pn-pedir) .full-btn .top-lbl {
      display: none;
    }
  }
  @media (min-width: 1400px) {
    .painel > .brand-head:has(.pn-pedir) .pn-busca,
    .painel > .brand-head .pn-pedir {
      min-width: 240px;
    }
  }
  /* abaixo de 1100 px (só dentro do CorrerIA), os dois campos numa segunda linha, metade cada um */
  @media (max-width: 1099px) {
    .painel > .brand-head:has(.pn-busca) {
      flex-wrap: wrap;
      row-gap: 10px;
    }
    .painel > .brand-head:has(.pn-busca)::after {
      content: "";
      order: 6;
      flex-basis: 100%;
      height: 0;
    }
    .painel > .brand-head .pn-busca,
    .painel > .brand-head .pn-pedir {
      order: 7;
      flex: 1 1 0;
      min-width: 0;
    }
  }
`;var tl=".chore, .demerit, .ext-row, .hist-row, .prize-person, .prize-next";function Yd(s,e){let t=!1;for(let a of s.querySelectorAll(":scope > .panel")){let o=[...a.querySelectorAll(tl)],i=!1;for(let l of o){let c=!e||Ze(l.textContent).includes(e);l.toggleAttribute("data-busca-fora",!c),i=i||c}for(let l of a.querySelectorAll(".ext-day")){let c=l.nextElementSibling,d=!1;for(;c&&!c.classList.contains("ext-day");)c.matches(tl)&&!c.hasAttribute("data-busca-fora")&&(d=!0),c=c.nextElementSibling;l.toggleAttribute("data-busca-fora",!!e&&!d)}let r=!e||i||!o.length&&Ze(a.textContent).includes(e);a.toggleAttribute("data-busca-fora",!r),t=t||r}return t}var oe=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,qo=s=>s.key==="Enter"&&!s.shiftKey&&s.preventDefault(),Ra=["turquesa","rosa","laranja","lilas","verde","azul","ouro","coral","menta","indigo"],at=s=>(s||"?").trim().charAt(0).toUpperCase(),He="*",al=s=>s===He?"todos":s,Wd={semana:"semana",quinzena:"quinzena",mes:"m\xEAs"},Rs={semana:"desta semana",quinzena:"desta quinzena",mes:"deste m\xEAs"},zo={semana:"da pr\xF3xima semana",quinzena:"da pr\xF3xima quinzena",mes:"do pr\xF3ximo m\xEAs"},Qd={semana:"Semana passada",quinzena:"Quinzena passada",mes:"M\xEAs passado"},Kd=[["Toalha molhada na cama",5],["Lou\xE7a suja na pia",5],["Roupa no ch\xE3o",3],["Luz acesa sem ningu\xE9m",2]],ol=[2,3,5,10,20],Oo={semana:"nesta semana",quinzena:"nesta quinzena",mes:"neste m\xEAs"},sl=()=>Math.random().toString(36).slice(2,10).padEnd(8,"0"),il=s=>class extends s{_score(){return this._ix().score||null}_scoreOn(){let e=this._score();return!!(e&&e.enabled&&e.participants.length)}_scorePoints(e){if(!this._scoreOn())return 0;let t=e.kind;return t&&t.points>0?t.points:e.todo&&e.todo.points>0?e.todo.points:0}_participant(e){let t=this._score();if(!t||!e)return"";let a=F(e);return t.participants.find(o=>F(o)===a||F(o).split(" ")[0]===a.split(" ")[0])||""}_pColor(e){let t=F(e||""),a=this._pColors();if(a.has(t))return a.get(t);let o=this._personCal(e);return o?o.color:Se(Ra[0])}_pColors(){let e=this._score(),t=e&&e.participants||[],a=this._cals?this._cals():[],o=this._pColorCache;if(o&&o.cals===a&&o.parts===t.join("|"))return o.map;let i=new Map,r=new Set;for(let c of t){let d=this._personCal(c);d&&(i.set(F(c),d.color),r.add(d.color.id))}let l=0;for(let c of t){if(i.has(F(c)))continue;for(;l<Ra.length-1&&r.has(Ra[l]);)l++;let d=Ra[l%Ra.length];i.set(F(c),Se(d)),r.add(d)}return this._pColorCache={cals:a,parts:t.join("|"),map:i},i}_personCal(e){let t=F(e||"").split(" ")[0];if(!t||!this._cals)return null;let a=this._cals().filter(o=>!o.hidden&&F(o.name).split(/[^a-z0-9]+/).includes(t));return a.length===1?a[0]:null}_me(){return this._user&&this._user.person||""}_pickWho(){return this._scoreOn()&&this._app("who_pick",!1)===!0}_pointsWho(e,t=""){let a=this._score();if(a&&(a.entries||[]).some(i=>i.key.startsWith(`${e}|+`)))return He;let o=a&&(a.entries||[]).find(i=>i.key===e);return o&&o.who||this._participant(t||"")||""}_renderWon(e,t){return e?e===He?n`<span class="won todos" title="Todos ganharam ${t}" aria-label="Todos ganharam ${t} ${t===1?"ponto":"pontos"}"><span class="won-who">${oe("users")}</span>+${t}</span>`:n`<span class="won" style=${re(this._pColor(e),this._dark)} title="${e} ganhou ${t}" aria-label="${e} ganhou ${t} ${t===1?"ponto":"pontos"}"><span class="won-who">${at(e)}</span>+${t}</span>`:n`<span class="pts got">+${t}</span>`}_panelHead(e,t,a,o="",{cls:i="",smallCls:r="",extra:l=u,anel:c=null}={}){let d=c&&c[1]?n`<span class="head-anel" aria-label="${c[0]} de ${c[1]}">${yo(...c)}</span>`:u;return n`<div class="chores-head sec-head ${i}"><span class="sec-ic ${t}">${oe(e)}</span><span class="overline">${a}</span>${o?n`<small class=${r}>${o}</small>`:u}${d}${l}</div>`}_renderChk(e){let t=e.part?e.part.done:null,a=!!e.done&&!e.done.part;return n`<button class="chk ${a?"on":""} ${t!=null?"part":""}" style=${t!=null?`--f:${Math.round(t*100)}%`:""} @click=${()=>e.done?this._undoCheck(e,"rotina"):this._markDone(e,"rotina")} aria-label="${e.done?"Desmarcar":"Marcar"} ${e.summary}">${a?oe(e.done.skipped?"skip-forward":"check"):u}</button>`}_renderQuickWho(e,t,a,o=!1){let i=this._score()||{participants:[]},r=i.participants.slice(0,4),l=p=>o?`${e}: descontar de ${p} (\u2212${t})`:`${p} fez ${e}${t>0?` (+${t})`:""}`,c=p=>o?`Foi ${p} (\u2212${t})`:`${p} fez${t>0?` (+${t})`:""}`,d=o?`${e}: descontar de todos (\u2212${t} cada)`:`Todos fizeram ${e}${t>0?` (+${t} cada)`:""}`,h=o?`Foram todos (\u2212${t} cada)`:`Todos fizeram${t>0?` (+${t} cada)`:""}`;return n`<div class="qwho" role="group" aria-label="${o?"Quem foi":"Quem fez"} ${e}">
        ${r.map(p=>n`<button class="qw-btn" style=${re(this._pColor(p),this._dark)} aria-label=${l(p)} title=${c(p)} @click=${()=>a(p)}>${at(p)}</button>`)}
        ${i.participants.length>1?n`<button class="qw-btn todos" aria-label=${d} title=${h} @click=${()=>a(He)}>${oe("users")}</button>`:u}
      </div>`}_withWho(e,t,a,o=null){if(o)return a(o);if(!this._scoreOn()||!(e>0))return a("");let i=this._participant(this._me());return i?a(i):this._openSheet("who",{points:e,title:t,run:a})}_doneToast(e,t,a,{reassignKey:o,undo:i}){let r=this._scoreOn()&&t&&t!==He&&a>0?this._score().participants.filter(c=>F(c)!==F(t)):[],l=t===He&&a>0?`Feito por todos \xB7 +${a} cada`:t&&a>0?`Feito por ${t} \xB7 +${a}`:`${Z(e.summary,26)}: feito`;if(r.length===1&&o){let c=r[0];this._showToast(l,{label:`Foi ${c}`,run:()=>this.api.scoreReassign(o,c).then(()=>this._showToast(`Pontos para ${c}`)).catch(d=>this._showToast(d.message))})}else r.length>1&&o?this._showToast(l,{label:"Trocar",run:()=>this._openSheet("who",{points:a,title:e.summary,run:c=>this.api.scoreReassign(o,c).then(()=>this._closeSheet())})}):this._showToast(l,i?{label:"Desfazer",run:i}:null)}_partFrac(){return this._part||1}_renderPartPick(){let e=this._partFrac(),t=(a,o)=>n`<button class="part-opt ${e===a?"on":""}" aria-pressed=${e===a?"true":"false"} @click=${()=>(this._part=a,this.requestUpdate())}><span class="pie" style="--f:${a*100}%" aria-hidden="true"></span><span>${o}</span></button>`;return n`<div class="part-pick" role="group" aria-label="Quanto foi feito">${t(.25,"25%")}${t(.5,"50%")}${t(.75,"75%")}${t(1,"Tudo")}</div>`}_markPart(e,t,a=null){if(this._part=1,this._view().name==="now"&&(this._choresHold=!0),(e.part&&e.part.done||0)+t>.99)return this._markDone(e,"rotina",a);let o=e.points>0?Math.round(e.points*t):0;return this._withWho(o,e.summary,async i=>{this._sheet==="who"&&await this._closeSheet();try{let r=await this.api.checkPart(e.key,t,i);this._haptic("success");let l=r&&r.points>0&&i?` por ${al(i)} \xB7 +${r.points}${i===He?" cada":""}`:"";this._showToast(`${Z(e.summary,30)}: ${Math.round(t*100)}%${l} \xB7 o resto amanh\xE3`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,"rotina").catch(c=>this._showToast(c.message))})}catch(r){this._showToast(`N\xE3o consegui marcar: ${r.message}`)}},a)}_renderPartSheet(){let{it:e,frac:t,by:a}=this._form,o=Math.round(t*100),i=e.points>0&&this._scoreOn()?Math.round(e.points*t):0,r=l=>Promise.resolve(this._closeSheet()).then(l);return n`${this._sheetHead("Feito em parte")}
        <p class="sheet-note top">${Z(e.summary,40)} · <b>${o}%</b>${a?` por ${al(a)}`:""}${i?n` · <b>+${i}${a===He?" cada":""}</b>`:u}</p>
        <div class="sheet-actions part-ask">
          <button class="btn outline" @click=${()=>r(()=>this._markPart(e,t,a))}>${oe("calendar-clock")}O resto amanhã</button>
          <button class="btn primary" @click=${()=>r(()=>this._finishPart(e,t,a))}>${oe("circle-check")}Concluir com ${o}%</button>
        </div>`}_finishPart(e,t,a=null){this._part=1,this._view().name==="now"&&(this._choresHold=!0);let o=e.points>0?Math.round(e.points*t):0;return this._withWho(o,e.summary,async i=>{this._sheet==="who"&&await this._closeSheet();try{await this.api.setCheck(e.key,!0,"rotina",i,t),this._haptic("success"),this._doneToast(e,i,o,{reassignKey:e.key,undo:()=>this.api.setCheck(e.key,!1,"rotina").catch(r=>this._showToast(r.message))})}catch(r){this._showToast(`N\xE3o consegui marcar: ${r.message}`)}},a)}_markDone(e,t,a=null){if(t==="rotina"&&this._partFrac()<1){let o=this._partFrac();return(e.part&&e.part.done||0)+o>.99?this._markPart(e,o,a):this._openSheet("parte",{it:e,frac:o,by:a})}return t==="rotina"&&this._view().name==="now"&&(this._choresHold=!0),this._withWho(e.points||0,e.summary,async o=>{this._sheet==="who"&&await this._closeSheet();try{await this.api.setCheck(e.key,!0,t,o),this._haptic("success"),this._doneToast(e,o,e.points||0,{reassignKey:e.key,undo:()=>this.api.setCheck(e.key,!1,t).catch(i=>this._showToast(i.message))})}catch(i){this._showToast(`N\xE3o consegui marcar: ${i.message}`)}},a)}_maintDone(e,t=null,a=!1){return this._withWho(e.points||0,e.summary,async o=>{this._sheet&&(!a||this._sheet==="who")&&await this._closeSheet();try{let i=await this.api.maintDone(e.cal,e.uid,o);this._haptic("success");let r=i&&i.next?`Pr\xF3xima em ${$e(Q(i.next),new Date(this._now))}`:"";i&&i.key?this._doneToast(e,o,e.points,{reassignKey:i.key}):this._showToast(r?`Feito. ${r}`:"Feito",i&&i.undo?{label:"Desfazer",run:()=>this.api.maintUndo(e.cal,e.uid).catch(l=>this._showToast(l.message))}:null)}catch(i){this._showToast(`N\xE3o consegui: ${i.message}`)}},t)}async _maintSkip(e){this._sheet&&await this._closeSheet();try{let t=await this.api.maintSkip(e.cal,e.uid);this._haptic("light");let a=t&&t.next?`, pr\xF3xima em ${$e(Q(t.next),new Date(this._now))}`:"",o=t&&t.undo?()=>this.api.maintUndo(e.cal,e.uid):t&&t.key?()=>this.api.setCheck(t.key,!1,"manutencao"):null;this._showToast(`${Z(e.summary,24)}: pulada${a}`,o?{label:"Desfazer",run:()=>o().catch(i=>this._showToast(i.message))}:null)}catch(t){this._showToast(`N\xE3o consegui: ${t.message}`)}}_renderWhoButtons(e,t){let a=this._score()||{participants:[]};return n`<div class="field who-act">
        <span class="flabel">Quem fez?${e>0?n` <b>+${e}</b>`:u}</span>
        <div class="who-grid inline">
          ${a.participants.map(o=>n`<button class="who-btn" style=${re(this._pColor(o),this._dark)} @click=${()=>t(o)}><span class="avatar">${at(o)}</span><b>${o}</b></button>`)}
          ${a.participants.length>1?n`<button class="who-btn todos" @click=${()=>t(He)} aria-label="Todos fizeram${e>0?`: +${e} para cada um`:""}"><span class="avatar">${oe("users")}</span><b>Todos</b></button>`:u}
        </div>
      </div>`}_renderWhoSheet(){let e=this._form,t=this._score()||{participants:[]},a=!!e.demerito;return n`${this._sheetHead(a?"Quem foi?":"Quem fez?")}
        <p class="sheet-note top">${Z(e.title||"",40)}${e.points?n` · <b>${a?"\u2212":"+"}${e.points} pontos</b>`:u}</p>
        <div class="who-grid">
          ${t.participants.map(o=>n`<button class="who-btn" style=${re(this._pColor(o),this._dark)} @click=${()=>e.run(o)}>
              <span class="avatar xl">${at(o)}</span><b>${o}</b>
            </button>`)}
          ${t.participants.length>1?n`<button class="who-btn todos" @click=${()=>e.run(He)} aria-label="${a?`Foram todos: \u2212${e.points} para cada um`:`Todos fizeram${e.points?`: +${e.points} para cada um`:""}`}"><span class="avatar xl">${oe("users")}</span><b>Todos</b></button>`:u}
        </div>
        ${a?u:n`<button class="btn outline" style="width:100%" @click=${()=>e.run("")}>${oe("x")}Ninguém do placar (sem pontos)</button>`}`}_renderRewards(){let e=this._score();if(!e||!e.enabled||!e.participants.length)return this._renderRoutinesTab();let t=new Date(this._now),a=e.current,o=ue(Q(a.end),t),i=o<=1?"fecha hoje \xE0 meia-noite":`fecha em ${K(o,"dia","dias")}`,r=e.leader,l=e.rows.reduce((d,h)=>d+h.points,0),c=n`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`;return n`<section class="page rewards">
        ${this._renderHead("Recompensas",{text:`${ye(Wd[e.period])} de ${a.label} \xB7 ${i}`})}
        ${this._buscaCampo("recompensas","Procurar nas recompensas",!1,"",c)}${this._buscando("recompensas")?n`<p class="busca-nada" id="rec-nada" hidden>Nada com isso.</p>`:u}
        ${this._renderLastResult(e)}
        <div class="panel board">
          ${e.rows.length===2?this._renderDuel(e,l):this._renderRanking(e)}
          ${this._boardFoot(e,l)}
        </div>
        ${this._renderPrize(e)}
        ${e.manual?this._renderToScore():u}
        ${e.manual?this._renderFutureScore():u}
        ${this._renderDemerits(e)}
        ${this._renderExtrato(e)}
        ${this._renderHistory(e)}
      </section>`}_buscaRecompensas(){let e=this.renderRoot&&this.renderRoot.querySelector(".page.rewards");if(!e)return;let t=this._buscando("recompensas")?Ze(this._busca.recompensas):"",a=Yd(e,t),o=e.querySelector("#rec-nada");o&&(o.hidden=a||!t)}_boardFoot(e,t){let a=e.leader;return n`<div class="board-foot">${a?n`${oe("crown")}<span><b>${a}</b> na frente${e.rows[1]?` por ${K(e.rows[0].points-e.rows[1].points,"ponto","pontos")}`:""}</span>`:n`<span>${t?"Empatados":"Ningu\xE9m pontuou ainda"}</span>`}</div>`}_placarFullOn(){return this._app("placar_cheia",!0)!==!1}_renderPlacarNow(e=u,t=!1){if(!this._placarAqui())return u;let a=this._score(),o=a.rows.reduce((i,r)=>i+r.points,0);return n`<div class="panel board now-board ${t?"compacto":""}" id="placar-agora">
        ${this._panelHead("trophy","gold","Placar",e===u?a.current.label:"",{extra:e})}
        ${t?this._renderRanking(a):a.rows.length===2?this._renderDuel(a,o):this._renderRanking(a)}
        ${t?u:this._boardFoot(a,o)}
      </div>`}_fixosTem(){return{agora:!!this._pnAgoraTem,aseguir:!0,depois:!0,tarefasdia:!0,folha:!!this._folhaTem,placar:this._placarAqui()}}_placarAqui(){try{return!!(this._fullOn&&this._fullOn())&&this._scoreOn()&&this._placarFullOn()}catch{return!1}}_renderDuel(e,t){let[a,o]=e.participants.map(d=>e.rows.find(h=>h.name===d)||{name:d,points:0,count:0,demerits:0}),i=Math.min(0,a.points,o.points),r=a.points-i+(o.points-i),l=r?(a.points-i)/r:.5,c=(d,h)=>n`<div class="duel-side ${h?"right":""} ${e.leader===d.name?"lead":""}" style=${re(this._pColor(d.name),this._dark)}>
        <span class="avatar xl">${at(d.name)}${e.leader===d.name?n`<span class="crown">${oe("crown")}</span>`:u}</span>
        <b class="duel-name">${d.name}</b>
        <span class="duel-pts">${d.points}</span>
        <small>${K(d.count,"tarefa","tarefas")}${d.demerits?n` · <span class="neg-text">${K(d.demerits,"dem\xE9rito","dem\xE9ritos")}</span>`:u}</small>
      </div>`;return n`<div class="duel">
          ${c(a,!1)}
          <span class="duel-x">×</span>
          ${c(o,!0)}
        </div>
        <div class="tug" style="--a:${this._pColor(a.name).fill};--b:${this._pColor(o.name).fill}" role="img" aria-label="${a.name} ${a.points} pontos, ${o.name} ${o.points} pontos">
          <span style="width:${(l*100).toFixed(1)}%"></span>
        </div>`}_renderRanking(e){let t=Math.max(1,...e.rows.map(o=>o.points)),a=o=>Math.max(0,o.points/t*100).toFixed(1);return n`<div class="ranking">
        ${e.rows.map((o,i)=>n`<div class="rank-row ${e.leader===o.name?"lead":""}" style=${re(this._pColor(o.name),this._dark)}>
            <span class="rank-n">${i+1}</span><span class="avatar">${at(o.name)}</span>
            <span class="rank-main"><b>${o.name}</b><span class="rank-bar"><i style="width:${a(o)}%"></i></span></span>
            <span class="rank-pts">${o.points}</span>
          </div>`)}
      </div>`}_renderLastResult(e){let t=e.history&&e.history[0];if(!t||t.delivered)return u;let a=new Date(this._now);if(ue(a,Q(t.end))>14)return u;let o=Object.values(t.totals||{}).join(" \xD7 ");return n`<div class="result-card ${t.winner?"":"tie"}" style=${t.winner?re(this._pColor(t.winner),this._dark):""}>
        <span class="result-ic">${oe("trophy")}</span>
        <div class="result-tx">
          <span class="overline">${Qd[e.period]} · ${ia(t.start,t.end,e.period)}</span>
          <b>${t.winner?`${t.winner} venceu`:"Empate"} <span class="result-score">${o}</span></b>
          ${t.reward?n`<small>${t.winner?"Pr\xEAmio":"Pr\xEAmio em jogo"}: ${t.reward}</small>`:u}
        </div>
        ${t.winner&&t.reward?n`<button class="dose-btn agora" @click=${()=>this._setDelivered(t.key,!0)}>${oe("check")}Entregue</button>`:n`<button class="icon-btn" aria-label="Fechar" @click=${()=>this._setDelivered(t.key,!0)}>${oe("x")}</button>`}
      </div>`}_renderPrize(e){let t=e.current,a=e.next,o=c=>Object.keys(c.prizes||{}).length>0,i=(c,d)=>c.prizes&&c.prizes[d]||c.reward||"",r=o(t)||!!t.reward,l=o(a)||!!a.reward;return n`<div class="panel prize ${r?"set":""}" id="premio">
        ${this._panelHead("trophy","gold",`${o(t)?"Pr\xEAmios":"Pr\xEAmio"} ${Rs[e.period]}`)}
        <div class="prize-head">
          ${o(t)?u:n`<div class="prize-tx">${t.reward?n`<b>${t.reward}</b>`:n`<span class="prize-empty">Ainda sem prêmio. Pode ser um para todos ou um para cada pessoa.</span>`}</div>`}
          <button class="text-btn" @click=${()=>this._openPrize("current")}>${oe(r?"pencil":"plus")}${r?"Mudar":"Definir"}</button>
        </div>
        ${o(t)?n`<div class="prize-people">
              ${e.participants.map(c=>{let d=i(t,c);return n`<div class="prize-person ${e.leader===c?"lead":""}" style=${re(this._pColor(c),this._dark)}>
                  <span class="avatar sm2">${at(c)}</span>
                  <span class="pp-tx"><small>Se ${c} vencer</small>${d?n`<b>${d}</b>`:n`<i>ainda livre</i>`}</span>
                  ${e.leader===c?n`<span class="pp-lead">${oe("crown")}</span>`:u}
                </div>`})}
            </div>`:u}
        <div class="prize-next">
          <span>${oe("gift")}<span>${o(a)?n`${ye(zo[e.period].replace(/^d[ao] /,""))}: <b>${e.participants.map(c=>`${c}: ${i(a,c)||"livre"}`).join(" \xB7 ")}</b>`:a.reward?n`Prêmio ${zo[e.period]}: <b>${a.reward}</b>`:`Pr\xEAmio ${zo[e.period]} ainda livre`}</span></span>
          <button class="text-btn" @click=${()=>this._openPrize("next")}>${oe(l?"pencil":"plus")}${l?"Mudar":"Definir"}</button>
        </div>
      </div>`}_openPrize(e){let t=this._score(),a=e==="next"?t.next:t.current,o=a.prizes||{},i=Object.keys(o).length>0;this._openSheet("prize",{which:e,key:a.key,label:a.label,mode:i?"cada":"todos",shared:a.reward||"",per:Object.fromEntries(t.participants.map(r=>[r,o[r]||(i?"":a.reward||"")]))})}async _savePrize(){let e=this._form,t=e.mode==="todos"?(e.shared||"").trim():"",a=e.mode==="cada"?Object.fromEntries(Object.entries(e.per||{}).map(([o,i])=>[o,(i||"").trim()]).filter(([,o])=>o)):{};await this._closeSheet();try{await this.api.scorePrizes(e.key,t,a),this._haptic("success"),this._showToast(t||Object.keys(a).length?Object.keys(a).length?"Pr\xEAmios salvos":"Pr\xEAmio salvo":"Pr\xEAmio tirado")}catch(o){this._showToast(`N\xE3o consegui salvar: ${o.message}`)}}_renderPrizeSheet(){let e=this._form,t=this._score(),a=["Ex.: jantar fora","Ex.: massagem","Ex.: escolher o filme","Ex.: folga da lou\xE7a"];return n`${this._sheetHead(`Pr\xEAmio ${e.which==="next"?zo[t.period]:Rs[t.period]}`)}
        <p class="sheet-note top">${ye(e.label||"")}</p>
        <div class="seg" role="radiogroup" aria-label="Tipo de prêmio">
          ${[["todos","O mesmo para todos"],["cada","Um para cada pessoa"]].map(([o,i])=>n`<button class=${e.mode===o?"on":""} role="radio" aria-checked=${e.mode===o?"true":"false"} @click=${()=>this._setForm({mode:o})}>${i}</button>`)}
        </div>
        ${e.mode==="todos"?n`<label class="field" style="margin-top:14px">
              <span class="flabel">Quem fizer mais pontos ganha</span>
              <textarea class="grow" rows="1" .value=${e.shared||""} placeholder="Ex.: escolher o restaurante de domingo" maxlength="200" @keydown=${qo} @input=${o=>this._setForm({shared:o.target.value})}></textarea>
            </label>`:n`${t.participants.map((o,i)=>n`<label class="field" style=${i?"":"margin-top:14px"}>
                  <span class="flabel">Se ${o} vencer</span>
                  <textarea class="grow" rows="1" .value=${e.per&&e.per[o]||""} placeholder=${a[i%a.length]} maxlength="200" @keydown=${qo} @input=${r=>this._setForm({per:{...this._form.per,[o]:r.target.value}})}></textarea>
                </label>`)}
              <span class="field-hint">${oe("info")}<span>Quem vencer ganha o seu prêmio. Empate: ninguém leva.</span></span>`}
        <div class="sheet-actions">
          <button class="btn primary" @click=${()=>this._savePrize()}>${oe("check")}Salvar</button>
        </div>`}async _setDelivered(e,t){try{await this.api.scoreDelivered(e,t),t&&this._haptic("success")}catch(a){this._showToast(a.message)}}_renderScoreDone(e,t,a){let o=e.length+t.length;if(!o)return u;let i=!!this._scoreDoneOpen;return n`<button class="add-line done-fold score-done-fold" aria-expanded=${i?"true":"false"} @click=${()=>(this._scoreDoneOpen=!i,this.requestUpdate())}>
          ${oe(i?"chevron-down":"chevron-right")}<span>Concluídas hoje (${o})</span>
        </button>
        ${i?n`${ve(e,r=>r.key,r=>this._choreRow(r,a))}
            ${ve(t,r=>r.key,r=>n`<div class="chore todo done">
                <button class="chk sq on" @click=${()=>this._todoDone(r,!1)} aria-label="Reabrir ${r.summary}">${oe("check")}</button>
                <button class="chore-tx" @click=${()=>this._abrirTarefa(r.key)}><b>${r.summary}</b><small>concluída · ${r.listName} · ResolvIA</small></button>
                <span class="pts got">+${r.points}</span>
              </div>`)}`:u}`}_renderFutureScore(){if(this._awayNow&&this._awayNow()&&this._away())return u;let e=this._ix(),t=new Date(this._now),a=this._pickWho(),o=(e.routines||[]).filter(d=>d.points>0),i=Y(t),r=new Set(o.map(d=>`${d.cal}|${d.uid}`)),l=(e.catalog||[]).filter(d=>d.kind==="rotina"&&d.points>0&&!d.late&&d.next>i&&!r.has(`${d.cal}|${d.uid}`)&&!this._checkOf(d)).sort((d,h)=>d.next.localeCompare(h.next)||(d.time||"").localeCompare(h.time||"")||d.summary.localeCompare(h.summary,"pt-BR"));if(!l.length)return u;let c=[];for(let d of l){let h=c[c.length-1];h&&h.ymd===d.next?h.list.push(d):c.push({ymd:d.next,list:[d]})}return n`<div class="panel chores score-future" id="rotinas-futuras">
        ${this._panelHead("calendar-range","ok","Rotinas futuras",String(l.length))}
        <p class="future-note">Fez antes do dia? Marque aqui.</p>
              ${ve(c,d=>d.ymd,d=>n`<p class="future-dia">${oe("calendar-days")}<span>${xe(Q(d.ymd),t,{long:!1})}</span><small>${d.list.length}</small></p>
              ${ve(d.list,h=>h.key,h=>{let p={key:h.key,summary:h.summary,points:h.points},m=[h.time||"",h.after?`volta ${Ce(h.after)} depois`:"",h.who].filter(Boolean).join(" \xB7 ");return n`<div class="chore future">
                  <button class="chk" @click=${()=>this._markDone(p,"rotina")} aria-label="Marcar ${h.summary} como feita hoje"></button>
                  <button class="chore-tx" @click=${()=>this._openIndexItem(h)}><b>${h.summary}</b>${a||m?n`<small>${a?n`<span class="pts-inline">+${h.points}</span>${m?" \xB7 ":""}`:u}${m}</small>`:u}</button>
                  ${a?this._renderQuickWho(h.summary,h.points,f=>this._markDone(p,"rotina",f)):n`<span class="pts">+${h.points}</span>`}
                </div>`})}`)}
      </div>`}_renderToScore(){let e=this._ix(),t=new Date(this._now),a=(e.routines||[]).filter(g=>g.points>0),o=this._awayNow&&this._awayNow()?this._away():null,i=o?[]:(e.maint||[]).filter(g=>g.points>0&&g.state!=="ok"),r=o?[]:this._todos().items.filter(g=>g.points>0&&(g.undated||(g.done?g.days===0:g.overdue||g.days===0))),l=a.filter(g=>g.done).length+r.filter(g=>g.done).length,c=a.length+r.length,d=this._pickWho(),h=Ma(a.filter(g=>!g.done),t),p=r.filter(g=>!g.done),m=[...h.map(g=>({key:`r|${g.key}`,late:cn(g,t),row:()=>n`<div class="chore">
            ${this._renderChk(g)}
            <button class="chore-tx" @click=${()=>this._openIndexItem(g)}><b>${g.summary}</b><small class=${Sa(g,t)?"late":""}>${d?n`<span class="pts-inline">+${Ke(g)}</span> · `:u}${Da(g,t)}</small></button>
            ${d?this._renderQuickWho(g.summary,Ke(g),v=>this._markDone(g,"rotina",v)):n`<span class="pts">+${Ke(g)}</span>`}
          </div>`})),...p.map(g=>({key:`t|${g.key}`,late:!g.undated&&g.overdue?2:0,row:()=>n`<div class="chore">
            <button class="chk sq" @click=${()=>this._todoDone(g,!0)} aria-label="Concluir ${g.summary}"></button>
            <button class="chore-tx" @click=${()=>this._abrirTarefa(g.key)}><b>${g.summary}</b><small class=${!g.undated&&g.overdue?"late":""}>${d?n`<span class="pts-inline">+${g.points}</span> · `:u}${g.undated?"sem prazo":g.overdue?"atrasada":"hoje"} · ${g.listName} · ResolvIA</small></button>
            ${d?this._renderQuickWho(g.summary,g.points,v=>this._todoDone(g,!0,v)):n`<span class="pts">+${g.points}</span>`}
          </div>`})),...i.map(g=>({key:`m|${g.key}`,late:g.days<0?2:0,row:()=>n`<div class="chore maint-score">
            <span class="chk wrench ${g.state}">${oe("wrench")}</span>
            <button class="chore-tx" @click=${()=>this._openIndexItem(g)}><b>${g.summary}</b><small>${d?n`<span class="pts-inline">+${g.points}</span> · `:u}${g.days<0?`venceu h\xE1 ${K(-g.days,"dia","dias")}`:g.days===0?"\xE9 hoje":`em ${K(g.days,"dia","dias")}`} · manutenção</small></button>
            ${d?this._renderQuickWho(g.summary,g.points,v=>this._maintDone(g,v)):n`<button class="pts btn-pts" @click=${()=>this._maintDone(g)}>+${g.points}</button>`}
          </div>`}))],f=[2,1,0].flatMap(g=>m.filter(v=>v.late===g));return n`<div class="panel chores score-today">
        ${this._panelHead("star","ok","Para pontuar hoje","",{anel:[l,c,f.some(g=>g.late)]})}
        ${h.length?this._renderPartPick():u}
        ${ve(f,g=>g.key,g=>g.row())}
        ${c&&!h.length&&!p.length&&!i.length?n`<p class="empty-line all-done">${oe("circle-check")}Tudo pontuado hoje.</p>`:u}
        ${this._renderScoreDone(a.filter(g=>g.done),r.filter(g=>g.done),t)}
        ${o?n`<p class="empty-line away-line">${oe("plane")}<span><b>De férias até ${xe(Q(o.to),t,{long:!1,cap:!1})}</b>: rotinas, tarefas e manutenção pausadas.</span></p>`:n`${!a.length&&!i.length&&!r.length?n`<p class="empty-line">Nenhuma tarefa com pontos hoje. Dê pontos às tarefas em <b>Adicionar › Rotina</b> ou <b>Manutenção</b>${this._resolviaOn()?", ou a uma tarefa no ResolvIA":""}.</p>`:u}`}
        ${o?u:n`<div class="score-actions">
              <button class="btn outline sm" @click=${()=>this._openSheet("extra",{who:this._participant(this._me())||"",points:10,title:""})}>${oe("award")}Pontos avulsos</button>
            </div>`}
      </div>`}_demerits(){return this._app("demerits",null)||[]}async _saveDemerits(e){await this._saveAppPrefs({demerits:e.length?e:null})}async _addDemerit(e,t){await this._saveDemerits([...this._demerits(),{id:sl(),title:e,points:t}]),this._haptic("light"),this._showToast(`Dem\xE9rito criado: ${Z(e,28)} \xB7 \u2212${t}`)}async _markDemerit(e,t){try{let a=await this.api.scoreDemerit(e.id,t);this._haptic("warning"),this._showToast(`\u2212${e.points}${t===He?" cada, para todos":` para ${t}`}: ${Z(e.title,24)}`,{label:"Desfazer",run:()=>this.api.scoreRemove(a.key).catch(o=>this._showToast(o.message))})}catch(a){this._showToast(a.message)}}_openDemeritForm(e=null){this._openSheet("demerit",e?{id:e.id,title:e.title,points:e.points,mode:"edit"}:{id:null,title:"",points:5,mode:"add"})}async _saveDemeritForm(){let e=this._form,t=(e.title||"").trim(),a=Math.round(Math.abs(Number(e.points)||0));if(!t||a<1)return;let o=this._demerits(),i=e.id?o.map(r=>r.id===e.id?{...r,title:t,points:a}:r):[...o,{id:sl(),title:t,points:a}];await this._closeSheet(),await this._saveDemerits(i),this._showToast(e.id?"Dem\xE9rito salvo":`Dem\xE9rito criado: ${Z(t,28)} \xB7 \u2212${a}`)}_deleteDemerit(){let e=this._form;this._openSheet("confirm",{title:"Apagar este dem\xE9rito?",text:`\u201C${Z(e.title||"",40)}\u201D sai da lista. Os pontos j\xE1 descontados continuam no placar (d\xE1 para tirar cada um no hist\xF3rico de pontos).`,label:"Apagar",danger:!0,run:async()=>{await this._closeSheet(),await this._saveDemerits(this._demerits().filter(t=>t.id!==e.id)),this._showToast("Dem\xE9rito apagado")}})}_renderDemerits(e){let t=this._demerits();if(!t.length)return u;let a=i=>{let r={};for(let l of e.entries)l.kind==="demerito"&&String(l.key).startsWith(`demerito|${i.id}|`)&&(r[l.who]=(r[l.who]||0)+1);return Object.entries(r).map(([l,c])=>`${l} ${c}\xD7`).join(" \xB7 ")},o=e.entries.filter(i=>i.kind==="demerito").length;return this._awayNow&&this._awayNow()?n`<div class="panel chores demerits paused" id="demeritos">
          ${this._panelHead("thumbs-down","late","Dem\xE9ritos",o?`${K(o,"vez","vezes")} ${Oo[e.period]}`:"tiram pontos")}
          <p class="dm-lead dm-away">${oe("plane")}<span>Pausados nas férias.</span></p>
        </div>`:n`<div class="panel chores demerits" id="demeritos">
        ${this._panelHead("thumbs-down","late","Dem\xE9ritos",o?`${K(o,"vez","vezes")} ${Oo[e.period]}`:"tiram pontos")}
        <p class="dm-lead">Toque em quem foi para descontar.</p>
        ${ve(t,i=>i.id,i=>{let r=a(i);return n`<div class="demerit">
              <div class="dm-top">
                <div class="dm-tx"><b>${i.title}</b><small><span class="pts-inline neg">−${i.points}</span>${r?` \xB7 ${r} ${Oo[e.period]}`:""}</small></div>
                ${this._renderQuickWho(i.title,i.points,l=>this._markDemerit(i,l),!0)}
              </div>
            </div>`})}
      </div>`}_renderDemeritsSettings(){let e=this._demerits(),t=e.filter(a=>this._casa("rec",a.title));return this._buscando("rec")&&!t.length?u:n`<div class="panel chores demerits-set" id="demeritos-ajustes">
        ${this._secHead("thumbs-down","Dem\xE9ritos","O que tira pontos de quem fizer.")}
        ${e.length?ve(t,a=>a.id,a=>n`<button class="demerit dm-edit" @click=${()=>this._openDemeritForm(a)}>
                <span class="dm-tx dm-nome">${a.title}</span>
                <span class="pts neg">−${a.points}</span>
                ${oe("chevron-right")}
              </button>`):n`<div class="chip-row dm-ideas">${Kd.map(([a,o])=>n`<button class="pick" @click=${()=>this._addDemerit(a,o)}>${oe("plus")}<span>${a} −${o}</span></button>`)}</div>`}
        ${e.length?u:n`<div class="cat-nova">
              <button class="btn nova" @click=${()=>this._openDemeritForm()}>${oe("plus")}Novo demérito</button>
            </div>`}
      </div>`}_renderDemeritSheet(){let e=this._form,t=Number(e.points)||0,a=e.custom||t>0&&!ol.includes(t);return n`${this._sheetHead(e.mode==="edit"?"Editar dem\xE9rito":"Novo dem\xE9rito")}
        <label class="field">
          <span class="flabel">O que foi</span>
          <textarea class="grow" rows="1" aria-required="true" .value=${e.title||""} placeholder="Ex.: Toalha molhada na cama" maxlength="80" @keydown=${qo} @input=${o=>this._setForm({title:o.target.value})}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Quantos pontos tira</span>
          <div class="chip-row c4">
            ${ol.map(o=>n`<button class="pick ${t===o&&!a?"on":""}" @click=${()=>this._setForm({points:o,custom:!1})}>−${o}</button>`)}
            <button class="pick ${a?"on":""}" @click=${()=>this._setForm({custom:!0})}>${oe("pencil")}<span>Outro</span></button>
          </div>
          ${a?n`<div class="time-row"><input type="number" inputmode="numeric" min="1" max="1000" class="num" .value=${String(t||"")} @input=${o=>this._setForm({points:Math.max(0,Math.min(1e3,parseInt(o.target.value,10)||0))})} /><span class="tl">pontos</span></div>`:u}
        </div>
        <div class="sheet-actions">
          ${e.mode==="edit"?n`<button class="btn danger" @click=${()=>this._deleteDemerit()} aria-label="Apagar" title="Apagar">${oe("trash")}</button>`:u}
          <button class="btn primary" ?disabled=${!(e.title||"").trim()||!(t>0)} @click=${()=>this._saveDemeritForm()}>${oe(e.mode==="edit"?"check":"plus")}${e.mode==="edit"?"Salvar":"Adicionar"}</button>
        </div>`}async _removePoints(e){try{await this.api.scoreRemove(e.key);let t=()=>this.api.scoreRestore(e.key).catch(a=>this._showToast(a.message));this._showToast(e.points<0?`${Z(e.title,26)}: dem\xE9rito tirado`:`${Z(e.title,26)}: pontos de ${e.who.split(" ")[0]} tirados`,{label:"Desfazer",run:t})}catch(t){this._showToast(t.message)}}_renderExtraSheet(){let e=this._form,t=this._score()||{participants:[]};return n`${this._sheetHead("Pontos avulsos")}
        <p class="sheet-note top">Para o que não está na agenda.</p>
        <label class="field"><span class="flabel">O que foi feito</span><textarea class="grow" rows="1" id="ex-title" aria-required="true" .value=${e.title} placeholder="Ex.: Lavou o carro" maxlength="120" @keydown=${qo} @input=${a=>this._setForm({title:a.target.value})}></textarea></label>
        <div class="field"><span class="flabel">Quem fez</span>
          <div class="chip-row">${t.participants.map(a=>n`<button class="pick person ${e.who===a?"on":""}" @click=${()=>this._setForm({who:a})}><span class="avatar sm">${at(a)}</span><span>${a}</span></button>`)}${t.participants.length>1?n`<button class="pick person todos ${e.who===He?"on":""}" @click=${()=>this._setForm({who:He})}><span class="avatar sm">${oe("users")}</span><span>Todos</span></button>`:u}</div>
        </div>
        <div class="field"><span class="flabel">Pontos</span>
          <div class="chip-row c3">
            ${[5,10,20,30,50].map(a=>n`<button class="pick ${Number(e.points)===a?"on":""}" @click=${()=>this._setForm({points:a})}>+${a}</button>`)}
            <input type="number" class="num-input" min="-100" max="1000" .value=${String(e.points)} aria-label="Outro valor" @input=${a=>this._setForm({points:a.target.value})} />
          </div>
        </div>
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${!e.who||!(e.title||"").trim()||!Number(e.points)} @click=${()=>this._saveExtra()}>${oe("trophy")}Dar ${Number(e.points)||0} pontos${e.who===He?" a cada um":""}</button>
        </div>`}async _saveExtra(){let e=this._form;try{await this.api.scoreExtra(e.who,Number(e.points),e.title.trim()),this._haptic("success"),await this._closeSheet(),this._showToast(e.who===He?`+${e.points} para cada um`:`+${e.points} para ${e.who}`)}catch(t){this._showToast(t.message)}}_renderHistory(e){let t=e.history||[];if(!t.length)return u;let a=t.slice(0,10),o={};for(let i of t)i.winner&&(o[i.winner]=(o[i.winner]||0)+1);return n`<div class="panel history">
        ${this._panelHead("archive","muted","Hist\xF3rico",Object.entries(o).map(([i,r])=>`${i} ${r}`).join(" \xB7 "))}
        ${ve(a,i=>i.key,i=>n`<div class="hist-row">
            <button class="hist-open" aria-label="Extrato de ${ia(i.start,i.end,e.period)}" @click=${()=>this._openPeriodLog(i)}>
              <span class="hist-ic ${i.winner?"":"tie"}" style=${i.winner?re(this._pColor(i.winner),this._dark):""}>${i.winner?at(i.winner):"="}</span>
              <span class="hist-tx"><b>${i.winner?`${i.winner} venceu`:"Empate"} · ${Object.values(i.totals||{}).join(" \xD7 ")}</b><small>${ia(i.start,i.end,e.period)}${i.reward?` \xB7 ${i.reward}`:""}</small></span>
              ${oe("chevron-right")}
            </button>
            ${""}
            ${i.winner?n`<button class="hist-gift ${i.delivered?"on":""}" aria-pressed=${i.delivered?"true":"false"} aria-label="${i.delivered?"Pr\xEAmio entregue":"Marcar pr\xEAmio como entregue"}" @click=${()=>this._setDelivered(i.key,!i.delivered)}>${oe(i.delivered?"check":"gift")}</button>`:n`<span class="hist-gift tie" role="img" aria-label="Empate: ninguém leva">${oe("handshake")}</span>`}
          </div>`)}
      </div>`}_renderExtrato(e){this._extFor!==e.current.key&&(this._extFor=e.current.key,this._extMore=[],this._extEnd=!1);let t=e.log||[],a=t.length?Math.min(...t.map(l=>l.id)):1/0,o=[...t,...(this._extMore||[]).filter(l=>l.id<a)],i=Math.max(e.log_count||0,o.length);if(t.length&&!this._extEnd&&!this._extBusy&&o.length<i){let l=Math.min(...o.map(c=>c.id));Promise.resolve().then(()=>this._loadExtrato(l,e.current))}let r=n`<button type="button" class="dobrar-tudo" data-cabecas=".ext-dia > .ext-day" data-escopo="^.panel" data-min="1" hidden></button>`;return n`<div class="panel extrato">
        ${this._panelHead("file-text","accent",`Extrato ${Rs[e.period]}`,o.length?K(i,"mudan\xE7a","mudan\xE7as"):"",{extra:o.length?r:u})}
        ${o.length?this._extRows(o,e,new Map((e.entries||[]).map(l=>[l.key,l])),{busca:"recompensas"}):n`<p class="empty-line">Nada mexeu nos pontos ${Oo[e.period]} ainda.</p>`}
        ${this._extBusy?n`<p class="empty-line">Carregando…</p>`:u}
      </div>`}_extRows(e,t,a=null,{busca:o="",filtra:i=!1}={}){let r=new Date(this._now),l=m=>{let f=new Date(m),g=ue(f,r);return g===0?"Hoje":g===-1?"Ontem":`${ye(ao[f.getDay()])}, ${$e(f,r)}`},c=this._extFechados||(this._extFechados=new Set),d=!!o&&this._buscando(o),h=new Set,p=[];for(let m of e){let f=Y(new Date(m.at)),g=p[p.length-1];(!g||g.k!==f)&&p.push(g={k:f,label:l(m.at),rows:[]});let v=a&&m.key&&!h.has(m.key)&&["ganhou","perdeu","trocou","voltou","ajuste"].includes(m.type)?a.get(m.key):null;m.key&&h.add(m.key),!(i&&!this._casa(o,...this._extBusca(m)))&&g.rows.push(this._renderExtLine(m,t,v,!!a))}return p.filter(m=>m.rows.length).map(m=>{let f=c.has(m.k)&&!d;return n`<div class="ext-dia ${f?"shut":""}" data-dia=${m.k}>
            <button type="button" class="ext-day" tabindex="-1" aria-expanded=${f?"false":"true"} @click=${()=>this._extDobra(m.k)}>${oe("calendar-days","ext-ic")}<span>${m.label}</span><small class="ext-n">${m.rows.length}</small>${oe(f?"chevron-right":"chevron-down","ext-seta")}</button>
            ${f?u:m.rows}
          </div>`})}_extDobra(e){let t=this._extFechados||(this._extFechados=new Set);t.has(e)?t.delete(e):t.add(e),this.requestUpdate()}_extBusca(e){let t=[e.who,e.by,e.from,e.title,e.winner,e.reward].filter(Boolean);return e.type==="fechou"?t:[...t,...this._extText(e)]}async _loadExtrato(e,t){this._extBusy=!0,this.requestUpdate();try{let a=await this.api.scoreLog(e,40,t.start,t.end)||[],o=new Set((this._extMore||[]).map(i=>i.id));this._extMore=[...this._extMore||[],...a.filter(i=>!o.has(i.id))],(a.length<40||!a.some(i=>i.id<e))&&(this._extEnd=!0)}catch(a){this._showToast(a.message)}this._extBusy=!1,this.requestUpdate()}async _openPeriodLog(e){this._buscaLimpar("plog"),await this._openSheet("periodlog",{period:e,lines:null,end:!1,busy:!0}),this._morePeriodLog()}async _morePeriodLog(){let e=this._form;if(!e||!e.period)return;let t=e.period;this._setForm({busy:!0});try{let a=e.lines&&e.lines.length?Math.min(...e.lines.map(r=>r.id)):0,o=await this.api.scoreLog(a,60,t.start,t.end)||[];if(!this._form||this._form.period!==t)return;let i=o.length<60;this._setForm({lines:[...this._form.lines||[],...o],end:i,busy:!1}),!i&&o.length&&this._morePeriodLog()}catch(a){this._form&&this._form.period===t&&this._setForm({busy:!1,lines:this._form.lines||[],end:!0}),this._showToast(a.message)}}_renderPeriodLogSheet(){let e=this._form,t=this._score()||{},a=e.period,o=Object.entries(a.totals||{});return n`${this._sheetHead(`Extrato \xB7 ${ia(a.start,a.end,t.period)}`)}
        <div class="plog-result">
          <span class="hist-ic ${a.winner?"":"tie"}" style=${a.winner?re(this._pColor(a.winner),this._dark):""}>${a.winner?at(a.winner):"="}</span>
          <span class="hist-tx"><b>${a.winner?`${a.winner} venceu`:"Empate"}</b><small>${o.map(([i,r])=>`${i} ${r}`).join(" \xD7 ")}${a.reward?` \xB7 ${a.reward}`:""}</small></span>
        </div>
        ${e.lines&&e.lines.length?this._buscaCampo("plog","Procurar no extrato",!e.lines.some(i=>this._casa("plog",...this._extBusca(i))),"Nada com isso.",n`<button type="button" class="dobrar-tudo" data-cabecas=".ext-dia > .ext-day" data-escopo="^.sheet" data-min="1" hidden></button>`):u}
        <div class="extrato plog">
          ${e.lines==null?n`<p class="empty-line">Carregando…</p>`:e.lines.length?this._extRows(e.lines,t,null,{busca:"plog",filtra:!0}):n`<p class="empty-line">Nada registrado nesse período.</p>`}
          ${e.lines&&e.lines.length&&!e.end?n`<p class="empty-line">Carregando…</p>`:u}
        </div>`}_extText(e){let t=(p,m)=>F(p||"").split(" ")[0]===F(m||"").split(" ")[0],a=e.who||"",o=e.by&&!t(e.by,a)?e.by:"",i=!!e.by&&!o,r=Math.abs(e.points||0),l=K(r,"ponto","pontos"),c=e.via==="ResolvIA"?" no ResolvIA":e.via==="Automa\xE7\xE3o"?" por automa\xE7\xE3o":["Claude","Gemini","WhatsApp","CorrerIA"].includes(e.via)?` pelo ${e.via}`:"",d=e.title||"",h=e.kind==="extra"?"Avulso: ":e.kind==="demerito"?"Dem\xE9rito: ":e.kind==="manutencao"?"Manuten\xE7\xE3o: ":e.kind==="tarefa"?"Tarefa do ResolvIA: ":"";switch(e.type){case"ganhou":return[`${a} ganhou ${l}${o?`, marcado por ${o}`:""}${c}`,`${h}${d}`];case"perdeu":return[o?`${o} tirou ${l} de ${a}${c}`:`${a} perdeu ${l}${c}`,`${h}${d}`];case"tirou":return e.points>0?[o?`${o} devolveu ${l} para ${a}`:`${a} recebeu ${l} de volta`,`Dem\xE9rito cancelado: ${d}`]:[o?`${o} tirou ${l} de ${a}`:i?`${a} tirou os pr\xF3prios ${l}`:`${a} perdeu ${l}`,`Pontos cancelados: ${d}`];case"desmarcou":return[`${a} ${e.points>0?"recebeu de volta":"perdeu"} ${l}${o?`, desmarcado por ${o}`:i?" ao desmarcar":c?`, reaberto${c}`:""}`,`Desmarcado: ${d}`];case"trocou":return[`${l} passaram de ${e.from||"?"} para ${a}${o?`, por ${o}`:""}${c}`,d];case"voltou":return[e.points<0?`${a} perdeu ${l} de novo${o?`, ${o} desfez`:""}`:o?`${o} desfez: ${l} voltaram para ${a}`:`${l} voltaram para ${a}`,`Desfeito: ${d}`];case"ajuste":return[`${a} ${e.points>0?"ganhou mais":"perdeu"} ${l}${o?`, por ${o}`:""}`,`Pontos mudaram: ${d}`];default:return[`${a} ${e.points<0?"perdeu":"ganhou"} ${l}`,d]}}_renderExtLine(e,t,a,o=!0){let i=ae(new Date(e.at));if(e.type==="fechou"){let d=Object.values(e.totals||{}).join(" \xD7 ");return n`<div class="ext-row closed">
          <span class="hist-ic" style=${e.winner?re(this._pColor(e.winner),this._dark):""}>${oe("trophy")}</span>
          <span class="feed-tx"><b>${e.winner?`${e.winner} venceu`:"Empate"}${d?` \xB7 ${d}`:""}</b><small>Fechou: ${e.period?ia(e.period.start,e.period.end,t.period):""}${e.reward&&e.winner?` \xB7 ${e.reward}`:""} · ${i}</small></span>
        </div>`}let[r,l]=this._extText(e),c=Math.abs(e.points||0);return n`<div class="ext-row" style=${re(this._pColor(e.who),this._dark)}>
        <span class="avatar sm2">${at(e.who)}</span>
        <span class="feed-tx"><b>${r}</b><small>${l?`${l} \xB7 `:""}${i}</small></span>
        ${e.type==="trocou"?n`<span class="pts swap" title="Passaram de ${e.from} para ${e.who}">${oe("repeat")}${c}</span>`:n`<span class="pts ${e.points<0?"neg":"got"}">${e.points>0?"+":e.points<0?"\u2212":""}${c}</span>`}
        ${a?n`<button class="icon-btn mini" aria-label="${a.points<0?"Cancelar o dem\xE9rito":"Tirar os pontos"}: ${a.title}" title=${a.points<0?"Cancelar o dem\xE9rito":"Tirar os pontos"} @click=${()=>this._removePoints(a)}>${oe("x")}</button>`:o?n`<span class="ext-x-gap"></span>`:u}
      </div>`}_scorePrefs(e){let t=this._score()||{},a={enabled:!!t.enabled,participants:t.participants||[],period:t.period||"semana",anchor:t.anchor||Y(new Date),notify:t.notify!==!1,manual:!!t.manual,remind:t.remind||null,remind_to:Array.isArray(t.remind_to)?t.remind_to:null};return this._saveAppPrefs({score:{...a,...e}})}_renderScoreSettings(){let e=this._score(),t=!!(e&&e.enabled&&e.participants.length),a=e&&e.participants&&e.participants.length?e.participants:(this._ix().people||[]).filter(i=>i.person&&!i.pet).map(i=>i.name),o=n`<div class="row switch-row">
        <div class="grow"><div class="label">Usar recompensas</div><div class="hint">${t||a.length?"Placar da casa, pr\xEAmio e dem\xE9ritos.":"Sem pessoas no Home Assistant."}</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${t} ?disabled=${!t&&!a.length} @change=${i=>this._scorePrefs(i.target.checked?{enabled:!0,participants:a,anchor:Y(new Date)}:{enabled:!1})} aria-label="Usar recompensas" /><span class="track"></span></label>
      </div>`;return t?this._renderScoreSettingsPanel(e,o):n`<div class="panel score-set" id="placar">${this._secHead("trophy","Placar")}${o}</div>`}_renderRewardsMais(e=u){let t=this._score();if(!(t&&t.enabled&&t.participants.length))return n`<div class="panel score-off" id="recompensas-off">
          ${this._secHead("trophy","Placar desligado","Ligue o Usar recompensas em Configura\xE7\xF5es \u203A Op\xE7\xF5es.")}
          <div class="cat-nova"><button class="btn outline" @click=${()=>this._go(Ea({name:"more",tab:"opcoes",config:!0}))}>${oe("sliders-horizontal")}Abrir as Opções</button></div>
        </div>`;let a=this._demerits().some(o=>this._casa("rec",o.title))||this._valemLista().some(o=>this._casa("rec",o.summary,o.who||""));return n`${this._buscaCampo("rec","Procurar nos dem\xE9ritos e no que vale pontos",!a,"Nada com isso.",e)}
        ${this._renderDemeritsSettings()} ${this._renderValemPontos()}`}_valemLista(){let e=(this._ix().catalog||[]).filter(o=>o.points>0),t=new Set;return e.filter(o=>{let i=`${o.kind}|${o.cal}|${o.summary}|${o.who||""}`;return t.has(i)?!1:(t.add(i),!0)}).sort((o,i)=>i.points-o.points||String(o.summary).localeCompare(String(i.summary),"pt-BR"))}_renderValemPontos(){let e=this._valemLista(),t=new Date(this._now),a=i=>i.next?` \xB7 ${Oa({when:i.next,time:i.time||"",late:!!i.late},t)}`:"",o=e.filter(i=>this._casa("rec",i.summary,i.who||""));return this._buscando("rec")&&!o.length?u:n`<div class="panel valem-pontos" id="valem-pontos">
        ${this._secHead("star","Valem pontos",e.length?null:"Nenhuma rotina com pontos ainda. Os pontos ficam na ficha de cada uma.")}
        ${ve(o,i=>i.key,i=>n`<button class="row cat-row vp-row" style=${re(this._colorOfEvent(i),this._dark)} @click=${()=>this._openIndexItem(i)}>
            <span class="tile" aria-hidden="true">${oe(Ie[i.kind]?Ie[i.kind].icon:"repeat")}</span>
            <span class="grow"><div class="label">${i.summary}</div><div class="hint">${Ie[i.kind]?Ie[i.kind].label:""}${i.who?` \xB7 ${i.who}`:""}<span class="vp-quando">${a(i)}</span></div></span>
            <span class="pts">+${i.points}</span>
            ${oe("chevron-right")}
          </button>`)}
      </div>`}_renderScoreSettingsPanel(e,t){let a=(this._ix().people||[]).filter(i=>!i.pet).map(i=>i.name),o=[...new Set([...e.participants,...a])];return n`<div class="panel score-set" id="placar">
        ${this._secHead("trophy","Placar")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="field"><span class="flabel">Quem participa</span>
          <div class="chip-row">${o.map(i=>{let r=e.participants.includes(i);return n`<button class="pick person ${r?"on":""}" aria-pressed=${r?"true":"false"} @click=${()=>this._scorePrefs({participants:r?e.participants.filter(l=>l!==i):[...e.participants,i]})}><span class="avatar sm">${at(i)}</span><span>${i}</span></button>`})}</div>
        </div>
        <div class="field"><span class="flabel">O placar fecha</span>
          <div class="seg">${Object.entries(En).map(([i,r])=>n`<button class=${e.period===i?"on":""} @click=${()=>this._scorePrefs({period:i,anchor:Y(new Date)})}>${oe({semana:"calendar-days",quinzena:"calendar-range",mes:"calendar"}[i]||"calendar")}<span>${r.label}</span></button>`)}</div>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar pontos em Recompensas</div><div class="hint">O card <b>Para pontuar hoje</b>.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!e.manual} @change=${i=>this._scorePrefs({manual:i.target.checked})} aria-label="Marcar pontos em Recompensas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar por outras pessoas</div><div class="hint" style="white-space:normal">As iniciais de cada pessoa ao lado das tarefas.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._app("who_pick",!1)===!0} @change=${i=>this._saveAppPrefs({who_pick:i.target.checked?!0:null})} aria-label="Marcar por outras pessoas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Resultado no celular</div><div class="hint">Quem venceu, quando o período fecha.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${e.notify!==!1} @change=${i=>this._scorePrefs({notify:i.target.checked})} aria-label="Resultado no celular" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Na tela cheia da Agora</div><div class="hint">Os pontos e quem está ganhando.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${this._placarFullOn()} @change=${i=>this._saveAppPrefs({placar_cheia:i.target.checked?null:!1})} aria-label="Placar na tela cheia da Agora" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Lembrete diário</div><div class="hint">Os pontos e quem está ganhando, no celular.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!e.remind} @change=${i=>this._scorePrefs({remind:i.target.checked?"20:00":null})} aria-label="Lembrete diário" /><span class="track"></span></label>
        </div>
        ${e.remind?n`<div class="sub-op"><div class="sub-box">${this._renderScoreRemind(e)}</div></div>`:u}
        </div></div>
      </div>`}_renderScoreRemind(e){let t=Object.fromEntries(et.map(p=>[p.id,p.at])),a=ht(Number(e.remind.slice(0,2))),o=this._ix().people||[],i=p=>!!(o.find(m=>F(m.name)===F(p))||{}).reach,r=Array.isArray(e.remind_to)?e.participants.filter(p=>e.remind_to.includes(p)):e.participants,l=r.filter(p=>!i(p)),c=p=>p.length>1?`${p.slice(0,-1).join(", ")} e ${p.at(-1)}`:p[0],d=i(this._me?this._me():""),h=p=>{let m=r.includes(p)?r.filter(f=>f!==p):e.participants.filter(f=>f===p||r.includes(f));this._scorePrefs({remind_to:m.length===e.participants.length?null:m})};return n`<div class="field remind-field">
        <span class="flabel">Quando</span>
        <div class="seg remind-seg">${et.map(p=>n`<button class=${a===p.id?"on":""} @click=${()=>this._scorePrefs({remind:t[p.id]})}>${oe(p.icon)}${p.label}</button>`)}</div>
        <div class="remind-row">
          ${Xe(e.remind,p=>this._scorePrefs({remind:p}),{label:"Hor\xE1rio do lembrete",cls:"remind-time"})}
        </div>
        <span class="flabel quem-l">Quem recebe</span>
        <div class="chip-row quem" role="group" aria-label="Quem recebe o lembrete">${e.participants.map(p=>{let m=r.includes(p);return n`<button class="pick quem-p ${m?"on":""} ${i(p)?"":"sem"}" aria-pressed=${m?"true":"false"} @click=${()=>h(p)}>${oe("user-round")}<b>${p}</b>${i(p)?u:n`<small>sem celular</small>`}</button>`})}</div>
        ${r.length?l.length?n`<span class="field-hint">${oe("info")}<span>Sem celular para ${c(l)}: ligue o celular à pessoa no Home Assistant.</span></span>`:u:n`<span class="field-hint">${oe("info")}<span>Escolha quem recebe.</span></span>`}
        <button class="btn outline remind-test" ?disabled=${!d} title=${d?"":"Sem celular ligado a voc\xEA no Home Assistant"} @click=${()=>this._testScoreReminder()}>${oe("send")}Testar no meu celular</button>
      </div>`}async _testScoreReminder(){try{await this.api.testScoreReminder(),this._showToast("Lembrete enviado para o seu celular. Toque nele para abrir Recompensas.")}catch(e){this._showToast(`N\xE3o foi: ${e.message}`)}}};var Be=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Gd=s=>s>1048576?`${(s/1048576).toFixed(1).replace(".",",")} MB`:`${Math.max(1,Math.round(s/1024))} KB`,Jd={"antes-de-importar":"antes de importar","antes-de-restaurar":"antes de restaurar","antes-de-zerar":"antes de come\xE7ar do zero"},rl=s=>class extends s{_dateTime(e){let t=new Date(e),a=o=>String(o).padStart(2,"0");return`${a(t.getDate())}/${a(t.getMonth()+1)}/${t.getFullYear()} \xE0s ${a(t.getHours())}:${a(t.getMinutes())}`}async _loadBackups(){if(this.api.backups){try{this._backups=await this.api.backups()}catch(e){this._backups={available:!1,error:e.message,backups:[]}}this.requestUpdate()}}async _createBackup(){this._busy="backup",this.requestUpdate();try{let e=await this.api.createBackup();this._showToast(`Backup salvo em ${e.folder}/${e.name}`),this._haptic("success"),await this._loadBackups()}catch(e){this._showToast(`N\xE3o consegui criar o backup. ${e.message}`)}this._busy=null,this.requestUpdate()}_exportData(e,t){!this.api.dataUrl||!this.api.dataUrl(e)?(t.preventDefault(),this._showToast("Na pr\xE9via os arquivos n\xE3o s\xE3o baixados.")):e!=="json"&&this._showToast("Juntando os eventos de todos os calend\xE1rios\u2026")}_pickDataImport(){let e=this.renderRoot.querySelector("#cr-data-import");e&&(e.value="",e.click())}_onDataImport(e){let t=e.target.files&&e.target.files[0];e.target.value="",t&&this._openSheet("confirm",{title:"Importar arquivo?",text:`Os dados do app (nomes e cores das agendas, pessoas e avisos, placar e marca\xE7\xF5es) passam a ser os de \u201C${Z(t.name,40)}\u201D. Os eventos dos calend\xE1rios n\xE3o mudam. Antes, o app guarda uma c\xF3pia do que existe hoje em Vers\xF5es anteriores.`,label:"Importar",run:async()=>{this._closeSheet();try{let a=await this.api.importData(t);this._haptic("success"),this._showToast(`Importado: ${K(a.calendars,"agenda","agendas")} e ${K(a.points,"ponto registrado","pontos registrados")}`)}catch(a){this._showToast(`N\xE3o consegui importar. ${a.message}`)}}})}async _openBackups(){this._openSheet("backups",{}),await this._loadBackups(),this._sheet==="backups"&&this.requestUpdate()}_renderBackups(){let e=this._backups;return n`
        ${this._sheetHead("Backups")}
        ${e?e.available===!1?n`<div class="imp-error">${Be("circle-alert")}<span>A pasta share não está disponível para o app.</span></div>`:!e.backups||!e.backups.length?n`<p class="sheet-note top">Ainda não há backups.</p>`:n`<div class="data-list">
                  ${e.backups.slice(0,10).map(t=>n`<div class="data-item"><div><b>${this._dateTime(t.date)}</b><span title=${t.name}>${Gd(t.size)} · ${t.name}</span></div>
                      <button class="btn outline sm" @click=${()=>this._confirmRestoreBackup(t)}>${Be("archive-restore")}Restaurar</button></div>`)}
                </div>`:n`<div class="imp-loading"><span class="spin">${Be("loader-circle")}</span><span>Carregando…</span></div>`}
      `}_confirmRestoreBackup(e){this._openSheet("confirm",{title:"Restaurar este backup?",text:`Os dados do app passam a ser os do backup de ${this._dateTime(e.date)}. Os eventos dos calend\xE1rios n\xE3o mudam (est\xE3o no .zip, para importar se precisar). Antes, o app guarda uma c\xF3pia do que existe hoje.`,label:"Restaurar",run:async()=>{this._closeSheet();try{await this.api.restoreBackup(e.name),this._showToast("Backup restaurado")}catch(t){this._showToast(t.message)}}})}_confirmReset(){this._openSheet("confirm",{title:"Come\xE7ar do zero?",text:"Apaga tudo, menos as configura\xE7\xF5es: os rem\xE9dios, rotinas, contas e manuten\xE7\xF5es do app nos calend\xE1rios ligados aqui, as marca\xE7\xF5es e o placar. Os outros compromissos ficam. Antes, o app guarda uma c\xF3pia em Vers\xF5es anteriores; restaurar traz os eventos de volta.",label:"Apagar tudo",danger:!0,run:async()=>{this._closeSheet();try{await this.api.resetData(),this._haptic("success"),this._showToast("Pronto: come\xE7ou do zero")}catch(e){this._showToast(`N\xE3o consegui apagar. ${e.message}`)}}})}async _openVersions(){this._openSheet("versions",{list:null,error:null});try{let e=await this.api.versions();this._sheet==="versions"&&this._setForm({list:e})}catch(e){this._sheet==="versions"&&this._setForm({error:e.message})}}_confirmRestoreVersion(e){this._openSheet("confirm",{title:"Restaurar esta vers\xE3o?",text:`Os dados do app voltam a ser os de ${this._dateTime(e.when)}.${e.events?` ${K(e.events,"evento volta","eventos voltam")} aos calend\xE1rios.`:""} Antes, o app guarda uma c\xF3pia do que existe hoje.`,label:"Restaurar",run:async()=>{this._closeSheet();try{await this.api.restoreVersion(e.name),this._showToast("Vers\xE3o restaurada")}catch(t){this._showToast(t.message)}}})}_renderVersions(){let e=this._form;return n`
        ${this._sheetHead("Vers\xF5es anteriores")}
        ${e.error?n`<div class="imp-error">${Be("circle-alert")}<span>${e.error}</span></div>`:e.list==null?n`<div class="imp-loading"><span class="spin">${Be("loader-circle")}</span><span>Carregando…</span></div>`:e.list.length?n`<div class="data-list">
                  ${e.list.map(t=>n`<div class="data-item"><div><b>${this._dateTime(t.when)}</b><span>${K(t.calendars,"agenda","agendas")} · ${K(t.points,"ponto","pontos")}${t.events?n` · ${K(t.events,"evento","eventos")}`:u} · ${Jd[t.reason]||"autom\xE1tica"}</span></div>
                      <button class="btn outline sm" @click=${()=>this._confirmRestoreVersion(t)}>${Be("archive-restore")}Restaurar</button></div>`)}
                </div>`:n`<p class="sheet-note top">Ainda não há versões anteriores. Elas aparecem depois das primeiras alterações.</p>`}
      `}_renderDataPanel(){let e=this._backups,t=this._writable(),a=(i,r,l,c)=>n`<li><div class="ot"><b>${Be(c,"lbl-ic")}${i}</b><span>${r}</span></div>${l}</li>`,o=(i,r)=>n`<a class="btn outline sm" href=${this.api.dataUrl&&this.api.dataUrl(i)||"#"} download @click=${l=>this._exportData(i,l)}>${Be("download")}${r}</a>`;return n`<div id="dados">
        <div class="panel">
          ${this._secHead("download","Exportar")}
          <ul class="opts">
            ${a("Eventos (CSV)","Abre no Excel e no Google Planilhas, com um evento por linha.",o("csv","Baixar CSV"),"sheet")}
            ${a("Agenda (.ics)","Os eventos dos calend\xE1rios que voc\xEA escolher, para abrir no Google Agenda, no Outlook ou no iPhone.",n`<button class="btn outline sm" @click=${()=>this._openExport()}>${Be("calendar")}Escolher</button>`,"calendar")}
            ${a("Dados completos (JSON)","Os ajustes, modelos, marca\xE7\xF5es e pontos do app, para backup ou para outro sistema.",o("json","Baixar JSON"),"braces")}
            ${a("Tudo (ZIP)","Os dados do app, os eventos de cada calend\xE1rio em .ics e as planilhas de eventos e pontos num arquivo s\xF3.",o("zip","Baixar ZIP"),"archive")}
          </ul>
        </div>
        <div class="panel">
          ${this._secHead("archive","Backup na pasta share",n`Cópia completa em <code>share/cronologia</code>. Os backups do Home Assistant também incluem o CronologIA.`)}
          <div class="btn-row sec-actions two">
            <button class="btn primary sm" ?disabled=${this._busy==="backup"||e&&e.available===!1} @click=${()=>this._createBackup()}>${Be("archive")}${this._busy==="backup"?"Criando\u2026":"Criar backup"}</button>
            <button class="btn outline sm" @click=${()=>this._openBackups()}>${Be("archive-restore")}Ver backups</button>
          </div>
          ${e&&e.available===!1?n`<p class="data-note">A pasta share não está disponível para o app.</p>`:u}
        </div>
        <div class="panel" id="importar">
          ${this._secHead("upload","Importar","Um .zip ou .json exportado pelo CronologIA, ou os eventos de um .ics (um convite, outra agenda).")}
          <div class="btn-row sec-actions">
            <button class="btn outline sm" @click=${()=>this._pickDataImport()}>${Be("upload")}Escolher arquivo</button>
            <button class="btn outline sm" ?disabled=${!t.length} @click=${()=>this._openImport("ics")}>${Be("calendar-plus")}Escolher .ics</button>
          </div>
        </div>
        <div class="panel">
          ${this._secHead("archive-restore","Vers\xF5es anteriores","Uma c\xF3pia a cada 10 minutos de uso e antes de importar, restaurar ou come\xE7ar do zero. Ficam as 3 autom\xE1ticas e as 3 de antes mais recentes.")}
          <div class="btn-row sec-actions"><button class="btn outline sm" @click=${()=>this._openVersions()}>${Be("archive-restore")}Ver versões</button></div>
        </div>
        <div class="panel">
          ${this._secHead("database","Onde ficam os dados",n`Os eventos ficam nos calendários; os ajustes do app, em <code>/data/cronologia.json</code>, no backup do Home Assistant.`)}
        </div>
        <div class="panel" id="zerar">
          ${this._secHead("trash","Come\xE7ar do zero","Apaga tudo, menos as configura\xE7\xF5es: os rem\xE9dios, rotinas, contas e manuten\xE7\xF5es do app nos calend\xE1rios ligados aqui, as marca\xE7\xF5es e o placar. Uma c\xF3pia fica em Vers\xF5es anteriores, e restaurar traz os eventos de volta.")}
          <div class="btn-row sec-actions"><button class="btn danger sm" @click=${()=>this._confirmReset()}>${Be("trash")}Apagar tudo</button></div>
        </div>
        <input id="cr-data-import" class="sr" type="file" accept=".zip,.json,application/zip,application/json" tabindex="-1" aria-hidden="true" @change=${i=>this._onDataImport(i)} />
      </div>`}};var nl="https://github.com/diegozapella63",Xd=[["CronologIA","cronologia-ha","calendar-days","Agenda da fam\xEDlia, rem\xE9dios, rotinas e placar."],["ResolvIA","resolvia-ha","list-checks","Listas de tarefas com prazos, pontos e repeti\xE7\xE3o."],["GerencIA","gerencia-ha","wallet","Finan\xE7as da casa: caixa, cart\xF5es e investimentos."],["InventarIA","inventario-ha","package","Invent\xE1rio da casa: c\xF4modos, itens e valores."],["EconomIA","economia-ha","receipt","Lista de compras com o melhor pre\xE7o perto de casa."],["MemorIA","memoria-ha","book-open","Cadernos de anota\xE7\xE3o que abrem na hora certa."],["OdisseIA","odisseia","clapperboard","Filmes, s\xE9ries e jogos: o que ver, jogar e onde."],["CorrerIA","correria-ha","message-circle","Pergunte e pe\xE7a a qualquer app, no chat ou no WhatsApp."]],na=s=>n`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.info)}</svg>`,Zd=s=>n`<span class="ab-wm">${s.slice(0,-2)}<span>${s.slice(-2)}</span></span>`,ll=(s,e,t)=>n`<a class=${t} href=${s} target="_blank" rel="noopener">${e}</a>`;function cl({app:s,version:e}){return n`<div class="about">
    <div class="about-hero">
      <span class="ab-mark" aria-hidden="true">${na("zap")}</span>
      <h2 class="ab-name">Correr<span>IA</span> Code</h2>
      <p class="ab-what">desenvolvimento de softwares</p>
      <p class="ab-tag">Feito na correria, rodado pela IA.</p>
    </div>

    <div class="panel about-why">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${na("hourglass")}</span><h2>Por que CorrerIA?</h2></div>
      <p>Porque eu sou um programador sem tempo: vivo na correria. Então eu uso a IA para rodar tudo isso aqui. Ela escreve, testa e publica; eu dou as ideias e reclamo dos botões tortos.</p>
    </div>

    <div class="panel">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${na("layers")}</span><h2>Os apps</h2></div>
      <ul class="about-apps" aria-label="Os apps">
        ${Xd.map(([t,a,o,i])=>n`<li>
            ${ll(`${nl}/${a}`,n`<span class="mais-ic" aria-hidden="true">${na(o)}</span>
                <span class="mb"><b class="ab-app">${Zd(t)}${t===s?n`<em class="ab-here">Este app · v${e}</em>`:""}</b><span>${i}</span></span>
                ${na("external-link")}`,`ab-row${t===s?" here":""}`)}
          </li>`)}
      </ul>
    </div>

    ${ll(nl,n`${na("external-link")}Meu GitHub`,"btn primary ab-github")}
  </div>`}var dl=We`
  .about-hero {
    position: relative;
    overflow: hidden;
    text-align: center;
    padding: 30px 20px 26px;
    margin-bottom: 18px;
    border-radius: 22px;
    border: 1px solid var(--rv-line);
    background:
      radial-gradient(120% 90% at 50% 0%, var(--rv-accent-soft), transparent 70%),
      var(--rv-surface);
  }
  .ab-mark {
    display: inline-grid;
    place-items: center;
    width: 58px;
    height: 58px;
    border-radius: 18px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    transform: rotate(-8deg);
    box-shadow: 0 10px 24px -12px var(--rv-accent);
  }
  .ab-mark .i {
    width: 30px;
    height: 30px;
    fill: currentColor;
    stroke-width: 1.4;
  }
  .ab-name {
    margin: 16px 0 4px;
    font-family: var(--rv-display);
    font-size: 34px;
    font-weight: 700;
    line-height: 1.05;
    color: var(--rv-text);
  }
  .ab-name span,
  .ab-wm span {
    color: var(--rv-accent-ink);
  }
  .ab-what {
    margin: 0;
    color: var(--rv-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  @media (max-width: 360px) {
    .ab-what {
      font-size: 11px;
      letter-spacing: 0.06em;
    }
  }
  .ab-tag {
    margin: 14px 0 0;
    color: var(--rv-text);
    font-size: 16px;
    font-style: italic;
  }
  .about-why p {
    margin: 0 0 16px;
    color: var(--rv-text);
    font-size: 15.5px;
    line-height: 1.55;
  }
  .about-apps {
    list-style: none;
    margin: 0 0 6px;
    padding: 0;
  }
  .ab-row {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 68px;
    padding: 10px 0;
    color: inherit;
    text-decoration: none;
    border-top: 1px solid var(--rv-line);
  }
  .about-apps > li:first-child > .ab-row {
    border-top: 0;
  }
  .ab-row .mb {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .ab-row b {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 8px;
    font-family: var(--rv-display);
    font-size: 18px;
    font-weight: 600;
    line-height: 1.2;
  }
  .ab-row .mb > span {
    color: var(--rv-muted);
    font-size: 14px;
    line-height: 1.35;
  }
  .ab-row > .i {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--rv-faint);
  }
  .ab-here {
    font-family: var(--rv-body, inherit);
    font-size: 12px;
    font-style: normal;
    font-weight: 600;
    color: var(--rv-accent-ink);
    background: var(--rv-accent-soft);
    border-radius: 999px;
    padding: 2px 8px;
  }
  .ab-github {
    display: flex;
    width: 100%;
    margin: 4px 0 8px;
    text-decoration: none;
  }
  .ab-github .i {
    width: 19px;
    height: 19px;
  }
`;var ep=":scope > .flabel, :scope > .flabel-row > .flabel";var Ro=s=>(s||"").replace(/\s+/g," ").trim(),tp="small, .pick-sub, .sub, .imp-sub, .badge, .count",Fo=s=>Ro([...s.childNodes].filter(e=>e.nodeType===3||e.nodeType===1&&!e.matches(tp)).map(e=>e.textContent).join(" "));function ap(s){let e=l=>l.closest(".field")===s&&!l.closest(".flabel, .flabel-row"),t=[...s.querySelectorAll(".eq-sel .eq-tx > b")].filter(e).map(Fo).filter(Boolean);if(t.length)return t.length===1?t[0]:s.getAttribute("data-varios")||"V\xE1rios equipamentos";let a=[...s.querySelectorAll("input[type='checkbox']")].filter(l=>e(l)&&l.checked).map(l=>l.getAttribute("aria-label")||Fo(l.closest(".row, li, label")||l)),o=[...s.querySelectorAll(".on, .sel, [aria-pressed='true'], [aria-checked='true'], [aria-selected='true']")].filter(l=>e(l)&&l.matches("button, [role='radio'], [role='checkbox'], [role='option'], .pick, .pk, .chip, .swatch, .sw")).map(l=>Fo(l)||l.getAttribute("title")||l.getAttribute("aria-label")||"").concat([...s.querySelectorAll(".time-chip")].filter(e).map(Fo)).concat(a).filter(Boolean);if(o.length)return[...new Set(o)].join(", ");let i=[...s.querySelectorAll("textarea, input:not([type='checkbox']):not([type='radio']):not([type='file']):not([type='hidden']):not([type='range']), select")].filter(e).map(l=>l.tagName==="SELECT"?(l.selectedOptions[0]||{}).textContent:(l.value||"").split(`
`)[0]).map(Ro).filter(Boolean);return i.length?i.join(" "):[...s.querySelectorAll(".pickf .pf-v")].filter(e).map(l=>Ro(l.textContent)).filter(l=>l&&!/^--/.test(l)).join(" at\xE9 ")||s.getAttribute("data-vazio")||""}var op=/^(notas?|observaç|lista|cor\b|fotos?|descriç|data|hora|dose|frequência|zona|duraç|pessoa|repetiç|categoria|opç)/i;function sp(s){let e=Ro(s);return/^categoria/i.test(e)?"Sem categoria":/^quem\b/i.test(e)?"Ningu\xE9m":op.test(e)?"Nenhuma":"Nenhum"}function pl(s){if(!(!s||!s.querySelectorAll))for(let e of s.querySelectorAll(".sheet .field.dobravel")){let t=e.querySelector(ep);if(!t)continue;let a=t.querySelector(".fl-val")?"":ap(e)||sp(t.textContent),o=a.length>48?a.slice(0,47)+"\u2026":a;o?t.getAttribute("data-val")!==o&&t.setAttribute("data-val",o):t.hasAttribute("data-val")&&t.removeAttribute("data-val")}}var Tt=(s,e,t,a,o="",i=null)=>{let r=i&&i[1]>0;return n`<div class="g-kpi${r?" com-anel":""}"><span class="g-kpi-ic">${s(e)}</span><b>${t}</b><span class="g-kpi-t">${a}</span>${r?n`<span class="g-kpi-anel" role="img" aria-label="${i[0]} de ${i[1]}">${yo(i[0],i[1])}</span>`:u}${o?n`<small>${o}</small>`:u}</div>`},hl=We`
  /* ---------- Gráficos: mesmo padrão do ResolvIA (g-grid, g-panel, g-split, g-row) ---------- */
  .g-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }
  @media (min-width: 1000px) {
    .g-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px 24px;
      align-items: stretch;
    }
    .g-grid > .g-panel.g-full {
      grid-column: 1 / -1;
    }
    .g-grid > .g-panel.fechada {
      align-self: start;
    }
  }
  .g-grid > .g-panel {
    margin: 0;
  }
  .g-panel {
    padding-bottom: 14px;
  }
  .g-panel.fechada {
    padding-bottom: 6px;
  }
  /* 1.179.0 (o dono, com o print do Relatório: "espaçamento do card fora dos padrões"): os números no fim do cartão Resumo
     (o do Relatório e o dos Gráficos) a 18 px da borda de baixo, o mesmo respiro dos lados */
  .g-panel > .g-kpis:last-child {
    margin-bottom: 4px;
  }
  /* 1.179.0 (o dono: "deixar os filtros no mesmo padrão de cards dos filtros dos outros lugares dos apps"): o Filtros é o
     cartão do alto das listas (.panel.alto-lista, a linha .agrupar-l); dentro dele, o Calendário a 18 px do Período (os
     4 da grade e mais 14) e o título dele a 7 px da caixa (o PADROES.md, «Espaçamentos») */
  .g-filtros .field {
    margin: 14px 0 0;
    gap: 7px;
  }
  .g-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 4px;
  }
  @media (min-width: 640px) {
    .g-kpis {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  /* 1.180.0: o ícone e o nome em cima, o número embaixo; o anel à direita num que conta (o kpiCartao) */
  .g-kpi {
    min-width: 0;
    padding: 12px 14px;
    border-radius: 14px;
    background: var(--rv-surface-2);
    border: 1px solid var(--rv-line);
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr);
    align-items: center;
    align-content: start;
    column-gap: 10px;
    row-gap: 6px;
  }
  .g-kpi.com-anel {
    grid-template-columns: 30px minmax(0, 1fr) auto;
  }
  .g-kpi-ic {
    grid-column: 1;
    grid-row: 1;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .g-kpi-ic .i {
    width: 18px;
    height: 18px;
  }
  .g-kpi > .g-kpi-t {
    grid-column: 2 / -1;
    grid-row: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--rv-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .g-kpi > b {
    grid-column: 1 / 3;
    grid-row: 2;
    min-width: 0;
    font-family: var(--rv-display);
    font-size: 26px;
    font-weight: 700;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  /* na linha do número, à direita: o nome fica com a linha de cima inteira (no celular, duas colunas estreitas) */
  .g-kpi > .g-kpi-anel {
    grid-column: 3;
    grid-row: 2;
    display: inline-flex;
  }
  .g-kpi > small {
    grid-column: 1 / -1;
    grid-row: 3;
    margin-top: -4px;
    font-size: 12px;
    color: var(--rv-muted);
  }
  .g-split {
    display: flex;
    gap: 2px;
    height: 12px;
    margin: 2px 0 12px;
  }
  .g-split i {
    display: block;
    min-width: 4px;
    background: var(--c, var(--rv-accent));
  }
  .g-split i:first-child {
    border-radius: 6px 0 0 6px;
  }
  .g-split i:last-child {
    border-radius: 0 6px 6px 0;
  }
  .g-split i:only-child {
    border-radius: 6px;
  }
  .g-row {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    column-gap: 12px;
    row-gap: 7px;
    align-items: center;
    padding: 8px 0;
    color: var(--rv-text);
  }
  .g-row.bare {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .g-tile {
    grid-row: 1 / 3;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    display: grid;
    place-items: center;
    background: var(--cs, var(--rv-surface-2));
    color: var(--ci, var(--rv-text-2));
  }
  .g-tile .i {
    width: 18px;
    height: 18px;
  }
  .g-name {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    min-width: 0;
    height: 20px;
    overflow: hidden;
  }
  .g-name b {
    flex: 0 1 auto;
    max-width: 100%;
    min-width: 0;
    font-size: 15.5px;
    font-weight: 600;
    line-height: 20px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .g-name small {
    flex: none;
    font-size: 13px;
    line-height: 20px;
    color: var(--rv-muted);
    white-space: nowrap;
  }
  .g-n {
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .g-bar {
    grid-column: 2 / -1;
    height: 8px;
    border-radius: 4px;
    background: var(--rv-surface-2);
    overflow: hidden;
  }
  .g-row.bare .g-bar {
    grid-column: 1 / -1;
  }
  .g-row.with-pct .g-bar {
    grid-column: 2 / 3;
  }
  .g-row.bare.with-pct .g-bar {
    grid-column: 1 / 2;
  }
  .g-bar i {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--c, var(--rv-accent));
  }
  .g-pct {
    font-size: 12.5px;
    line-height: 1;
    color: var(--rv-muted);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .g-cols {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 8px;
    align-items: end;
    height: 136px;
    margin-top: 8px;
  }
  .g-col {
    display: grid;
    grid-template-rows: auto 1fr auto;
    align-items: end;
    justify-items: center;
    gap: 6px;
    height: 100%;
  }
  .g-col b {
    font-family: var(--rv-display);
    font-size: 15px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .g-col-track {
    width: 100%;
    max-width: 30px;
    height: 100%;
    border-radius: 8px;
    background: var(--rv-surface-2);
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }
  .g-col-bar {
    width: 100%;
    border-radius: 8px;
    background: var(--rv-accent);
  }
  .g-col span {
    font-size: 12.5px;
    color: var(--rv-muted);
    text-transform: uppercase;
  }
  .g-empty {
    margin: 4px 0 6px;
    color: var(--rv-muted);
    font-size: 14.5px;
  }

  /* ---------- Relatório (1.179.0, o dono: "relatório fora do padrão igual os outros apps"): as opções como no ResolvIA
     (o período e o calendário, as chaves em botões com contorno e o Baixar PDF, 280 px cada no computador), o cabeçalho
     dos apps (.rep-cab), os cartões em mosaico no computador (.rep-grade) e a marca da CorrerIA Code no fim ---------- */
  .rep-tools {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 8px;
    margin: 0 0 18px;
  }
  .rep-tools .btn {
    justify-content: center;
    min-width: 0;
    text-decoration: none;
  }
  .rep-tools .select {
    min-width: 0;
    width: 100%;
  }
  .rep-tools .select.so,
  .rep-tools .rep-pdf {
    grid-column: 1 / -1;
  }
  /* até 420 px, uma coluna, como no ResolvIA */
  @media (max-width: 420px) {
    .rep-tools {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* 1.179.0 (o dono, com os prints do Relatório do ResolvIA e do CorrerIA: "veja o relatório do correria os campos se
     expandem na largura… faz igual do correria que ficou top"): as escolhas num cartão (.panel.rep-tools), na largura toda
     dele; no computador, as caixas e o Baixar PDF numa linha (12 colunas: as caixas e o PDF com 4 cada, ou o Período com
     8; 1.180.0: sem as chaves) */
  .panel.rep-tools {
    padding: 14px;
    margin: 0 0 18px;
    gap: 10px;
  }
  @media (min-width: 1000px) {
    .rep-tools {
      grid-template-columns: repeat(12, minmax(0, 1fr));
    }
    .rep-tools > .select {
      grid-column: span 4;
    }
    .rep-tools > .select.so {
      grid-column: span 8;
    }
    .rep-tools > .rep-pdf {
      grid-area: 1 / 9 / 2 / 13;
    }
  }
  /* o cabeçalho dos apps: a faixa na cor do app, o ícone, Cronolog**IA** · o que é, o título, o período, a contagem e quando */
  .rep-cab {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 18px;
    padding: 16px 18px;
    background: var(--rv-surface);
    border: 1px solid var(--rv-line);
    border-left: 6px solid var(--rv-accent);
    border-radius: 22px;
  }
  .rep-cab .app-ic {
    flex: none;
    width: 52px;
    height: 52px;
    color: var(--rv-text);
  }
  .rep-cab-t {
    min-width: 0;
  }
  .rep-app {
    margin: 0;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--rv-muted);
  }
  .rep-wm {
    font-family: var(--rv-display);
    font-size: 19px;
    font-weight: 700;
    color: var(--rv-text);
  }
  .rep-wm b {
    color: var(--rv-accent-ink);
  }
  .rep-tit {
    margin: 4px 0;
    font-family: var(--rv-display);
    font-size: 30px;
    font-weight: 700;
    line-height: 1.05;
    text-wrap: balance;
  }
  .rep-meta {
    margin: 0;
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  /* a marca da CorrerIA Code, como no Sobre */
  .rep-marca {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 10px 0 6px;
    padding-top: 20px;
    border-top: 1px solid var(--rv-line);
  }
  .rep-raio {
    display: grid;
    place-items: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: var(--rv-accent);
    color: var(--rv-on-accent);
    transform: rotate(-8deg);
  }
  .rep-raio .i {
    width: 19px;
    height: 19px;
  }
  .rep-marca-nome {
    display: block;
    font-family: var(--rv-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
  }
  .rep-marca-nome i {
    font-style: normal;
    color: var(--rv-accent-ink);
  }
  .rep-marca small {
    display: block;
    margin-top: 4px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--rv-muted);
  }
  .rep-list {
    list-style: none;
    margin: 4px 0 0;
    padding: 0;
    display: grid;
  }
  .rep-list li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--rv-line);
    font-size: 15px;
  }
  .rep-list li:first-child {
    border-top: 0;
  }
  .rep-main {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .rep-main b {
    font-weight: 600;
  }
  .rep-main small {
    font-size: 13.5px;
    color: var(--rv-muted);
  }
  .rep-right {
    flex: none;
    font-family: var(--rv-display);
    font-size: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
`,Io=[["7d","7 dias"],["30d","30 dias"],["mes","Este m\xEAs"],["90d","3 meses"],["ano","1 ano"]],ul="cronologia-graficos-filtros-fechado";function ip(s=gl()){try{return JSON.parse(s&&s.getItem(ul)||"false")===!0}catch{return!1}}function rp(s,e,t=gl()){try{t&&t.setItem(ul,JSON.stringify(!!s))}catch{}e&&e.requestUpdate&&e.requestUpdate()}var np=[["semana","Esta semana"],["mes","Este m\xEAs"],["mes-passado","M\xEAs passado"],["30d","\xDAltimos 30 dias"],["90d","\xDAltimos 3 meses"],["ano","\xDAltimo ano"]],ml={evento:"calendar-days",rotina:"repeat",manutencao:"wrench",remedio:"pill",conta:"receipt"},lp={manha:"sunrise",tarde:"sun",noite:"moon",dia:"calendar-days"},la=(s,e)=>s&&e?Math.max(1,Math.round(s/e*100)):0;function Ia(s,e){return e.length<2?u:n`<div class="g-split" role="img" aria-label="${s}: ${e.map(t=>`${t.name} ${t.n}`).join(", ")}">
    ${e.map(t=>n`<i style="flex:${t.n} 1 0;--c:${t.color}" title="${t.name}: ${t.n}"></i>`)}
  </div>`}function Et(s,{name:e,sub:t="",n:a,max:o,pct:i=null,tile:r="",color:l="var(--rv-accent)"}){let c=`--c:${l};--ci:${l};--cs:color-mix(in srgb, ${l} 15%, transparent)`;return n`<div class="g-row ${r?"":"bare"} ${i!=null?"with-pct":""}" style=${c}>
    ${r?n`<span class="g-tile">${s(r)}</span>`:u}
    <span class="g-name"><b>${e}</b>${t?n`<small>${t}</small>`:u}</span>
    <span class="g-n">${a}</span>
    <span class="g-bar"><i style="width:${la(a,o)}%"></i></span>
    ${i!=null?n`<span class="g-pct">${i}%</span>`:u}
  </div>`}function fl(s,e){let t=s._grafPeriodo||"30d",a=s._grafCal||"",o=(s._cals?s._cals():[]).filter(v=>!v.hidden),i=s._grafData,r=!!s._grafBusy,l=s._grafErr||"",c=(v,$)=>{s._grafPeriodo=v,s._grafCal=$,s._loadGrafRel("graf",!0),s.requestUpdate()},d=ip(),h=(Io.find(([v])=>v===t)||Io[1])[1],p=o.find(v=>v.id===a),m=o.length>1?`${h}, ${p?p.name:"Todos os calend\xE1rios"}`:h,f=i&&!r?{text:`${K(i.resumo.total,"registro","registros")} \xB7 ${i.periodoLabel||`${i.periodo.startBr} a ${i.periodo.endBr}`}`}:null,g;if(l)g=n`<div class="panel"><p class="g-empty">${l}</p></div>`;else if(!i)g=n`<p class="sr-only">Carregando gráficos…</p>
      <div class="g-grid skeleton" aria-busy="true" aria-hidden="true">
        <div class="panel g-panel g-full"><div class="g-kpis"><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:45%"></div><div class="skel-bar" style="width:92%"></div><div class="skel-bar" style="width:74%"></div></div>
        <div class="panel g-panel"><div class="skel-bar" style="width:52%"></div><div class="skel-bar" style="width:88%"></div><div class="skel-bar" style="width:66%"></div></div>
      </div>`;else{let v=i.resumo,$=Math.max(1,...i.porDiaSemana.map(P=>P.total)),_=Math.max(1,...i.porTipo.map(P=>P.total)),b=i.porTipo.reduce((P,y)=>P+y.total,0),S=Math.max(1,...i.porCal.map(P=>P.total)),M=i.porCal.reduce((P,y)=>P+y.total,0),k=Math.max(1,...i.porPeriodo.map(P=>P.total)),w=i.porPeriodo.reduce((P,y)=>P+y.total,0),z=Math.max(1,...i.porComodo.map(P=>P.total)),O=Math.max(1,...i.pontos.map(P=>Math.abs(P.pontos)));g=n`<div class="g-grid${r?" lendo":""}" aria-busy=${r?"true":"false"}>
      <div class="panel g-panel g-full" id="cg-resumo">
        ${s._secHead("chart-column","Resumo",`${i.periodo.startBr} a ${i.periodo.endBr}`)}
        <div class="g-kpis">
          ${Tt(e,"calendar-range",v.total,"No per\xEDodo",`${String(v.mediaDia).replace(".",",")} por dia`)}
          ${Tt(e,"calendar-days",v.eventos,"Compromissos",K(i.periodo.dias,"dia","dias"))}
          ${Tt(e,"spray-can",v.rotinasTotal?`${v.rotinasPct}%`:"\u2014","Rotinas feitas",v.rotinasTotal?"":"Nenhuma",[v.rotinasFeitas,v.rotinasTotal])}
          ${Tt(e,"pill",v.remediosTotal?`${v.remediosPct}%`:"\u2014","Rem\xE9dios",v.remediosTotal?"tomados":"Nenhum",[v.remediosTomados,v.remediosTotal])}
        </div>
      </div>

      <div class="panel g-panel" id="cg-tipo">
        ${s._secHead("layers","Por tipo","Compromissos, rotinas, manuten\xE7\xF5es e rem\xE9dios.")}
        ${i.porTipo.length?n`${Ia("Por tipo",i.porTipo.map(P=>({name:P.label,n:P.total,color:P.color})))}
              ${i.porTipo.map(P=>Et(e,{name:P.label,n:P.total,max:_,pct:la(P.total,b),tile:ml[P.id]||"calendar-days",color:P.color}))}`:n`<p class="g-empty">Nada registrado nesse período.</p>`}
      </div>

      <div class="panel g-panel" id="cg-cal">
        ${s._secHead("users","Por calend\xE1rio","Distribui\xE7\xE3o entre pessoas e calend\xE1rios.")}
        ${i.porCal.length?n`${Ia("Por calend\xE1rio",i.porCal.map(P=>({name:P.nome,n:P.total,color:P.cor})))}
              ${i.porCal.map(P=>Et(e,{name:P.nome,n:P.total,max:S,pct:la(P.total,M),tile:"calendar-days",color:P.cor}))}`:n`<p class="g-empty">Nenhum calendário com ocorrências.</p>`}
      </div>

      <div class="panel g-panel" id="cg-semana">
        ${s._secHead("calendar-days","Por dia da semana","Quais dias concentram mais compromissos e rotinas.")}
        <div class="g-cols" role="img" aria-label="Distribuição por dia da semana">
          ${i.porDiaSemana.map(P=>n`<div class="g-col">
              <b>${P.total||""}</b>
              <div class="g-col-track"><span class="g-col-bar" style=${`height:${P.total?Math.max(8,Math.round(P.total/$*100)):0}%`}></span></div>
              <span>${P.label}</span>
            </div>`)}
        </div>
      </div>

      <div class="panel g-panel" id="cg-periodo">
        ${s._secHead("clock","Por per\xEDodo do dia","Manh\xE3, tarde, noite e dia inteiro.")}
        ${i.porPeriodo.length?n`${Ia("Por per\xEDodo",i.porPeriodo.map(P=>({name:P.label,n:P.total,color:"var(--rv-accent)"})))}
              ${i.porPeriodo.map(P=>Et(e,{name:P.label,n:P.total,max:k,pct:la(P.total,w),tile:lp[P.id]||"clock",color:"var(--rv-accent)"}))}`:n`<p class="g-empty">Sem horários nesse período.</p>`}
      </div>

      ${i.remedios.length?n`<div class="panel g-panel" id="cg-remedios">
            ${s._secHead("pill","Rem\xE9dios","Doses tomadas sobre as previstas no per\xEDodo.")}
            ${i.remedios.map(P=>Et(e,{name:P.nome,sub:P.quem||P.dose,n:`${P.tomadas}/${P.previstas}`,max:P.previstas,pct:P.pct,tile:"pill",color:P.pct>=80?"#4ED3A6":"#FF5A4F"}))}
          </div>`:u}

      ${i.pontos.length?n`<div class="panel g-panel" id="cg-pontos">
            ${s._secHead("trophy","Pontos e recompensas",`${v.pontosTotal} pontos no per\xEDodo.`)}
            ${i.pontos.map(P=>Et(e,{name:P.nome,n:P.pontos,max:O,tile:"trophy",color:"var(--rv-accent)"}))}
          </div>`:u}

      ${i.porComodo.length?n`<div class="panel g-panel" id="cg-comodos">
            ${s._secHead("wrench","Por c\xF4modo","Onde se concentram rotinas e manuten\xE7\xF5es.")}
            ${i.porComodo.map(P=>Et(e,{name:P.nome,n:P.total,max:z,color:"#FFA23E"}))}
          </div>`:u}
    </div>`}return n`<section class="page">
    ${s._renderHead("Gr\xE1ficos",f,u,!s._desk)}
    <div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div>
    ${""}
    <div class="panel alto-lista g-filtros" id="cg-filtros">
      <div class="agrupar ${d?"fechado":""}">
        <button type="button" class="agrupar-l filtros-l" id="cg-filtros-l" tabindex="-1" aria-expanded=${d?"false":"true"} @click=${()=>rp(!d,s)}>${e("sliders-horizontal","lbl-ic")}<span>Filtros</span>${d?n`<span class="agrupar-val">· ${m}</span>`:u}${e("chevron-down","seta")}</button>
        ${d?u:n`<div class="seg agrupar-seg" role="group" aria-labelledby="cg-filtros-l" aria-label="Período" style="--n:${Io.length}">
                ${Io.map(([v,$])=>n`<button type="button" class=${t===v?"on":""} aria-pressed=${t===v?"true":"false"} @click=${()=>c(v,a)}><span>${$}</span></button>`)}
              </div>
              ${o.length>1?n`<label class="field">
                    <span class="flabel">Calendário</span>
                    <select class="select" aria-label="Calendário" @change=${v=>c(t,v.target.value)}>
                      <option value="" ?selected=${!a}>Todos os calendários</option>
                      ${o.map(v=>n`<option value=${v.id} ?selected=${a===v.id}>${v.name}</option>`)}
                    </select>
                  </label>`:u}`}
      </div>
    </div>
    ${g}
  </section>`}function Is(){return{periodo:"mes",inicio:"",fim:"",cal:""}}function gl(){try{return globalThis.localStorage||null}catch{return null}}var No=s=>String(s).padStart(2,"0"),cp=s=>`${No(s.getDate())}/${No(s.getMonth()+1)}/${s.getFullYear()} \xE0s ${No(s.getHours())}:${No(s.getMinutes())}`;function vl(s,e){let t=s._relFiltro||Is(),a=(s._cals?s._cals():[]).filter(p=>!p.hidden),o=s._relData,i=!!s._relBusy,r=s._relErr||"",l=p=>{s._relFiltro={...t,...p},s._loadGrafRel("rel",!0),s.requestUpdate()},c=s._relQuery?s._relQuery():"",d=s.api&&s.api.reportPdfUrl?s.api.reportPdfUrl(c):"#",h;if(r)h=n`<div class="panel"><p class="g-empty">${r}</p></div>`;else if(!o)h=n`<p class="sr-only">Montando relatório…</p>
      <div class="panel skeleton" aria-busy="true" aria-hidden="true">
        <div class="skel-bar" style="width:38%"></div>
        <div class="g-kpis"><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div><div class="skel-kpi"></div></div>
        <div class="skel-bar" style="width:86%"></div>
        <div class="skel-bar" style="width:68%"></div>
      </div>`;else{let p=o.resumo,m=Math.max(1,...o.porTipo.map(M=>M.total)),f=o.porTipo.reduce((M,k)=>M+k.total,0),g=Math.max(1,...o.porCal.map(M=>M.total)),v=o.porCal.reduce((M,k)=>M+k.total,0),$=t.cal&&(a.find(M=>M.id===t.cal)||{}).name||"",_=[o.periodoLabel||`${o.periodo.startBr} a ${o.periodo.endBr}`,$,K(p.total,"registro","registros"),cp(new Date(s._now||Date.now()))].filter(Boolean),b=(M,k)=>k?`${M}%`:"\u2014",S=i?" lendo":"";h=n`
      <header class="rep-cab${S}">
        ${no()}
        <div class="rep-cab-t">
          <p class="rep-app"><span class="rep-wm">Cronolog<b>IA</b></span> · agenda da família</p>
          <h2 class="rep-tit">Relatório da agenda</h2>
          <p class="rep-meta">${_.join(" \xB7 ")}</p>
        </div>
      </header>

      <div class="panel g-panel${S}" id="cr-resumo">
        ${s._secHead("chart-column","Resumo")}
        <div class="g-kpis">
          ${Tt(e,"calendar-range",p.total,"Total",`${String(p.mediaDia).replace(".",",")}/dia`)}
          ${Tt(e,"calendar-days",b(p.eventosPct??0,p.eventos),"Compromissos",p.eventos?"realizados":"Nenhum",[p.eventosRealizados||0,p.eventos])}
          ${Tt(e,"spray-can",b(p.rotinasPct,p.rotinasTotal),"Rotinas",p.rotinasTotal?"feitas":"Nenhuma",[p.rotinasFeitas,p.rotinasTotal])}
          ${Tt(e,"pill",b(p.remediosPct,p.remediosTotal),"Rem\xE9dios",p.remediosTotal?"tomados":"Nenhum",[p.remediosTomados,p.remediosTotal])}
        </div>
      </div>

      <div class="rep-grade${S}">
        ${o.porTipo.length?n`<div class="panel g-panel" id="cr-tipos">
              ${s._secHead("layers","Por tipo")}
              ${Ia("Por tipo",o.porTipo.map(M=>({name:M.label,n:M.total,color:M.color})))}
              ${o.porTipo.map(M=>Et(e,{name:M.label,n:M.total,max:m,pct:la(M.total,f),tile:ml[M.id]||"calendar-days",color:M.color}))}
            </div>`:u}

        ${o.porCal.length>1?n`<div class="panel g-panel" id="cr-cals">
              ${s._secHead("users","Por calend\xE1rio")}
              ${Ia("Por calend\xE1rio",o.porCal.map(M=>({name:M.nome,n:M.total,color:M.cor})))}
              ${o.porCal.map(M=>Et(e,{name:M.nome,n:M.total,max:g,pct:la(M.total,v),tile:"calendar-days",color:M.cor}))}
            </div>`:u}

        ${o.compromissos.length?n`<div class="panel" id="cr-eventos">
              ${s._secHead("calendar-days","Compromissos",`${K(o.compromissosTotal,"compromisso","compromissos")}.`)}
              <ul class="rep-list">
                ${o.compromissos.map(M=>n`<li>
                    <span class="rep-main"><b>${M.nome}</b><small>${[M.calendario,M.quando,M.local].filter(Boolean).join(" \xB7 ")}</small></span>
                    <span class="rep-right">${M.realizados}/${M.total} (${M.pct}%)</span>
                  </li>`)}
              </ul>
            </div>`:u}

        ${o.rotinas.length?n`<div class="panel" id="cr-rotinas">
              ${s._secHead("repeat","Rotinas e manuten\xE7\xF5es",`${K(o.rotinas.length,"item","itens")}.`)}
              <ul class="rep-list">
                ${o.rotinas.map(M=>n`<li>
                    <span class="rep-main"><b>${M.nome}</b><small>${[M.tipo==="manutencao"?"Manuten\xE7\xE3o":"Rotina",M.quem,M.comodos.join(", ")].filter(Boolean).join(" \xB7 ")}</small></span>
                    <span class="rep-right">${M.feitas}/${M.previstas} (${M.pct}%)</span>
                  </li>`)}
              </ul>
            </div>`:u}

        ${o.remedios.length?n`<div class="panel" id="cr-remedios">
              ${s._secHead("pill","Rem\xE9dios",`${K(o.remedios.length,"rem\xE9dio","rem\xE9dios")}.`)}
              <ul class="rep-list">
                ${o.remedios.map(M=>n`<li>
                    <span class="rep-main"><b>${M.nome}</b><small>${[M.quem,M.dose,M.horarios.join(", ")].filter(Boolean).join(" \xB7 ")}</small></span>
                    <span class="rep-right">${M.tomadas}/${M.previstas} (${M.pct}%)</span>
                  </li>`)}
              </ul>
            </div>`:u}

        ${o.pontos.length?n`<div class="panel" id="cr-pontos">
              ${s._secHead("trophy","Pontos e recompensas")}
              <ul class="rep-list">
                ${o.pontos.map(M=>n`<li><span class="rep-main"><b>${M.nome}</b></span><span class="rep-right">${M.pontos} pts</span></li>`)}
              </ul>
            </div>`:u}
      </div>

      <footer class="rep-marca${S}">
        <span class="rep-raio" aria-hidden="true">${e("zap")}</span>
        <span><b class="rep-marca-nome">Correr<i>IA</i> Code</b><small>desenvolvimento de softwares</small></span>
      </footer>
    `}return n`<section class="page relatorio-tela" aria-busy=${o&&i?"true":"false"}>
    ${s._renderHead("Relat\xF3rio",null,u,!s._desk)}
    <div class="panel rep-tools">
      <select class="select ${a.length>1?"":"so"}" aria-label="Período" @change=${p=>l({periodo:p.target.value})}>
        ${np.map(([p,m])=>n`<option value=${p} ?selected=${t.periodo===p}>${m}</option>`)}
      </select>
      ${a.length>1?n`<select class="select" aria-label="Calendário" @change=${p=>l({cal:p.target.value})}>
            <option value="" ?selected=${!t.cal}>Todos os calendários</option>
            ${a.map(p=>n`<option value=${p.id} ?selected=${t.cal===p.id}>${p.name}</option>`)}
          </select>`:u}
      <a class="btn primary rep-pdf" href=${d} download=${`cronologia-relatorio-${o&&o.periodo&&o.periodo.startYmd||"periodo"}.pdf`}>${e("download")}Baixar PDF</a>
    </div>
    ${h}
  </section>`}var bl=14,xl=90,wl=`dos \xFAltimos ${bl} dias aos pr\xF3ximos ${xl}`;function $l(s){let e=X(s);return{start:H(e,-bl),end:H(e,xl+1)}}var jo={tarefa:"uma tarefa",remedio:"um rem\xE9dio",conta:"uma conta",rotina:"uma rotina",manutencao:"uma manuten\xE7\xE3o"},_l={daily:"diario",weekly:"semana",monthly:"mensal"},dp={monthly:"mensal",yearly:"anual"};function yl(s,e,t={}){if(!e||!jo[s])return{};let a={title:e.title||t.title||""};return e.notes&&(a.notes=e.notes),s==="tarefa"?(e.date&&Object.assign(a,{date:e.date,noDue:!1}),e.time&&Object.assign(a,{timed:!0,time:e.time}),a):s==="remedio"?(e.dose&&(a.dose=e.dose),e.times&&e.times.length&&(a.times=[...e.times]),e.date&&(a.date=e.date),e.days>0&&Object.assign(a,{dur:"dias",days:e.days}),a):s==="conta"?(e.value>0&&(a.value=e.value.toFixed(2).replace(".",",")),e.date&&(a.date=e.date),a.repeat=dp[e.repeat]||"nao",a):s==="rotina"?(e.time?Object.assign(a,{allDay:!1,times:[e.time],period:""}):e.period&&Object.assign(a,{allDay:!0,period:e.period}),_l[e.repeat]&&(a.freq=_l[e.repeat]),e.repeat==="weekly"&&e.weekdays&&e.weekdays.length&&(a.byday=[...e.weekdays]),e.date&&(a.date=e.date),a):(e.every_n>0&&e.every_unit&&(a.every={n:e.every_n,unit:e.every_unit}),e.last&&(a.last=e.last),a)}var kl="cronologia.theme",Al="cronologia.mode",Ns={CREATE:1,DELETE:2,UPDATE:4},js=(s,e)=>(Number(s)&e)===e,Pt=48,pp=1100,Ho=(()=>{try{return typeof location<"u"&&new URLSearchParams(location.search).has("painel")}catch{return!1}})(),Wt=(()=>{try{return Ho&&new URLSearchParams(location.search).has("conversa")}catch{return!1}})(),Ol=typeof location<"u"?yn(location.search):null;Ol&&typeof window<"u"&&Pi(window);var Sl=new Set(Br.map(s=>s.tipo)),hp=new Set(["form","todo","pessoa","demerit","calendar","catbulk","extra","prize","import","rvtodo"]),up={local_calendar:{label:"Calend\xE1rio local",icon:"calendar"},google:{label:"Google Agenda",icon:"calendar-days"},caldav:{label:"CalDAV",icon:"server"},ms365_calendar:{label:"Outlook (Microsoft 365)",icon:"briefcase"},o365:{label:"Outlook (Office 365)",icon:"briefcase"},remote_calendar:{label:"Calend\xE1rio remoto (.ics)",icon:"link"},ics_calendar:{label:"Calend\xE1rio .ics",icon:"link"},holiday:{label:"Feriados",icon:"party-popper"},workday:{label:"Dias \xFAteis",icon:"briefcase"},todo:{label:"Tarefas",icon:"list-checks"}},mp=s=>up[s]||{label:s?ye(s.replace(/_/g," ")):"Outros",icon:"calendar"},E=(s,e="")=>n`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${we(ie[s]||ie.calendar)}</svg>`,Dl={Hoje:"clock-3",Agora:"clock-3",Recompensas:"trophy","Pontos e dem\xE9ritos":"award",Rotinas:"repeat",Gr\u00E1ficos:"chart-column",Relat\u00F3rio:"clipboard-list",Mais:"ellipsis",Calend\u00E1rios:"layers",Calend\u00E1rio:"calendar-days",Avisos:"bell-ring",F\u00E9rias:"plane","Pessoas e f\xE9rias":"users",Configura\u00E7\u00F5es:"sliders-horizontal",Sobre:"info"},fp=(s="")=>/^Apagar/.test(s)?"trash":/^Mudar|^Editar/.test(s)?"pencil":/^Adicionar|^Novo|^Nova/.test(s)?"plus":/^Prêmio/.test(s)?"gift":/^Extrato|^Pontos/.test(s)?"trophy":/^Versões/.test(s)?"archive-restore":/^Backups/.test(s)?"archive":/^Trazer|^Revisar/.test(s)?"list-checks":/^Quem fez/.test(s)?"users":/^Feito em parte/.test(s)?"circle-pause":/^Qualquer hora/.test(s)?"clock":/^Personalizar/.test(s)?"sliders-horizontal":/Outlook|^Exportar/.test(s)?"external-link":/^Ordem/.test(s)?"layers":/calendário/i.test(s)?"calendar-days":/^Manutenção/.test(s)?"wrench":/^Lendo/.test(s)?"scan-text":/^Falar|disse/.test(s)?"mic":/^Colar/.test(s)?"clipboard-paste":/^Tarefa/.test(s)?"list-checks":/^Conversa/.test(s)?"message-circle":"calendar",gp=[[/^Tipo/,"layout-grid"],[/^Cor do dia/,"calendar"],[/^Cor/,"palette"],[/^Usar IA|^IA usada|Trazer de mensagem/,"sparkles"],[/CorrerIA/,"zap"],[/sensores/i,"activity"],[/Trechos no Agora/,"notebook-pen"],[/^Fala/,"mic"],[/^Usar a integração/,"blocks"],[/^Mostrar n[oa] (calendário|agenda)/,"calendar-check"],[/^Mostrar na tela inicial/,"smartphone"],[/Tarefas|^Lista|^Tarefa/,"list-checks"],[/^Local e notas|^Local|^Onde$/,"map-pin"],[/^De férias/,"plane"],[/recompensas|^Marcar|pontos|^Pontos|placar|ganha|^Quantos pontos/i,"trophy"],[/^Se .* vencer/,"crown"],[/^Resultado|^Lembrete|^Avisar|^Aviso/,"bell"],[/^Pessoas|^Quem|^De quem|participa/,"users"],[/^Para conversar/,"message-circle"],[/^Para ler fotos/,"scan-text"],[/^Voltar para a folha/,"hourglass"],[/^Calendário|^Adicionar em|^Onde guardar/,"calendar-days"],[/^Notas|^Observações|^O que foi feito/,"notebook-pen"],[/^Título|^Nome|^O que foi/,"pencil"],[/^Quando/,"calendar-clock"],[/^Horário/,"clock"],[/^Até|^Período/,"calendar-range"],[/^Repet|^A cada/,"repeat"],[/^Dose/,"pill"],[/^Valor/,"wallet"],[/^Categoria/,"layers"],[/^Caminho/,"smartphone"],[/^Mensagem/,"message-square-text"],[/^Cômodo/,"door-open"],[/^Equipamento|^Bem/,"package"],[/^Calendários/,"layers"],[/^Opções$/,"sliders-horizontal"]],vp=s=>(gp.find(([e])=>e.test(s))||[0,"circle-check"])[1],bp=(s,e)=>{let t=document.createElement("template");return t.innerHTML=`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ie[s]||ie.calendar}</svg>`,t.content.firstChild},Ml="cronologia-fechadas",Cl=2,xp=18,wp=19,El="cronologia-campos",Fl=".mais-head, .meds-head, .bills-head, .chores-head, .prize-head, .sec-head",Tl=s=>{if(!s)return"";let e=s.firstElementChild&&s.firstElementChild.matches(Fl)?s.firstElementChild:null,t=e&&(e.querySelector("h2, .overline")||e);return s.id||s.dataset&&s.dataset.card||(t?t.textContent.trim():"")},Pl=s=>{let e=s&&s.querySelector(":scope > .flabel, :scope > .flabel-row > .flabel");return e?e.textContent.trim().replace(/\s*[(·].*$/,"").replace(/s$/,""):""},ql=s=>{try{return new Set(JSON.parse(localStorage.getItem(s)||"[]"))}catch{return new Set}},$p=(s,e)=>{try{localStorage.setItem(s,JSON.stringify([...e]))}catch{}},Lo={get(s,e){try{let t=localStorage.getItem(s);return t==null?e:JSON.parse(t)}catch{return e}},set(s,e){try{localStorage.setItem(s,JSON.stringify(e))}catch{}}},Ls=(s,e,t,a,o)=>Gt`<line class=${o} x1=${s} y1=${e} x2=${t} y2=${a}></line>`,zl=(s,e)=>Gt`<path class=${e} d=${s}></path>`,_p=s=>s.allDay?"Dia todo":`${ae(s.start)} \u2013 ${ae(s.end)}`,yp=s=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s)}`,Hs=class extends cr(rr(or(Zn(Mn(rl(jn(qn(il(dn(pt)))))))))){static properties={_busca:{state:!0},_sair:{state:!0},_csel:{state:!0},_desk:{state:!0},_wide:{state:!0},_full:{state:!0},_conv:{state:!0},_quadro:{state:!0},_blocos:{state:!0},_pedido:{state:!0},_pnBusca:{state:!0},_pnBuscaAberta:{state:!0},api:{attribute:!1},env:{attribute:!1},_ready:{state:!0},_bootError:{state:!0},_online:{state:!0},_path:{state:!0},_sheet:{state:!0},_form:{state:!0},_falta:{state:!0},_toast:{state:!0},_theme:{state:!0},_dark:{state:!0},_now:{state:!0},_cursor:{state:!0},_mode:{state:!0},_query:{state:!0},_cam:{state:!0},_ver:{state:!0},_home:{state:!0}};static styles=[yr,kr,Ar,dl,hl,Fe(ji),Fe(Wi),Fe(Zi),Fe(Bi),Fe(vn),Ln,el,Fe(ar),Fe(ir),Fe(lr)];constructor(){super(),this._busca={},this.api=null,this.env=null,this._ready=!1,this._bootError=null,this._online=!0,this._path=Ta(history.state&&history.state.rvPath||""),history.state&&history.state.rvPath!=null&&history.state.rvPath!==this._path&&history.replaceState({...history.state,rvPath:this._path},""),this._janela=Ol;let e=this._janela?null:wn();if(e){this._path=e,history.replaceState({...history.state||{},rvDepth:0,rvPath:e},"");let t=xn();t&&(this._catQ=t)}this._sheet=null,this._form=null,this._toast=null,this._theme=Lo.get(kl,"auto"),this._dark=!1,this._now=Date.now(),this._cursor=X(new Date),this._mode=Lo.get(Al,"mes"),this._query="",this._cam=null,this._ver=0,this._home=null,this._states={},this._entities={},this._devices={},this._prefs={calendars:{},app:{}},this._ai={ready:!1,images:!1,entities:[]},this._aiAt=0,this._user={name:""},this._version="",this._showAllDay=!1,this._scrollWeek=!0,this._onPopState=this._onPopState.bind(this),this._onVisible=this._onVisible.bind(this),this._mql=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null,this._onScheme=()=>this._syncDark(),this._deskMq=window.matchMedia?window.matchMedia("(min-width: 1000px)"):null,this._desk=!!(this._deskMq&&this._deskMq.matches),this._onDesk=()=>this._desk=!!this._deskMq.matches,this._embed=Ho,this._conv=null,this._embedChat=Wt,this._quadro=null,this._blocos=void 0,this._placarDito=void 0,this._pedido=null,this._pedidoFim=0,this._onSlotResize=()=>{this._tellChatSlot&&this._tellChatSlot(),this._mosaicoDepois()},this._onParentMsg=t=>{if(this._janela)return this._janelaOrdem(t);if(!Wt||t.origin!==location.origin||t.source!==window.parent)return;t.data&&typeof t.data=="object"&&"quadro"in t.data&&(this._quadro=Fa(t.data.quadro)),t.data&&typeof t.data=="object"&&"blocos"in t.data&&!("painel"in t.data)&&(this._blocos=Jn(t.data.blocos)),t.data&&typeof t.data=="object"&&"pedido"in t.data&&!("painel"in t.data)&&this._setPedido(Xn(t.data.pedido));let a=t.data&&t.data.conversa;if(!a||typeof a!="object")return;let o=Number(a.recolher_ms),i={aberta:!!a.aberta,novidade:!!a.novidade,pedir:!!a.pedir,recolher_ms:o>=6e4&&o<=36e5?o:0,adicionar:!!a.adicionar},r=this._conv;(!r||r.aberta!==i.aberta||r.novidade!==i.novidade||r.pedir!==i.pedir||r.recolher_ms!==i.recolher_ms||r.adicionar!==i.adicionar)&&(this._conv=i),this._memoConversa(r,i)},this._full=Ho,this._wideMq=window.matchMedia?window.matchMedia(`(min-width: ${pp}px)`):null,this._wide=!!(this._wideMq&&this._wideMq.matches),this._onWide=()=>{this._wide=!!this._wideMq.matches,!this._wide&&this._full&&!this._embed&&this._setFull(!1)},this._onFsChange=()=>{let t=this._fsDoc;t&&t.fullscreenElement?this._fsOn=!0:this._fsOn&&(this._fsOn=!1,this._full&&this._setFull(!1))}}connectedCallback(){super.connectedCallback(),wr(),window.addEventListener("popstate",this._onPopState),window.addEventListener("keydown",this._onKey),window.addEventListener("message",this._onParentMsg),window.addEventListener("resize",this._onSlotResize),Wt&&this._tellParent("pronto",{blocos:9,placar:this._placarAqui(),tem:this._fixosTem()}),!Ho&&!this._janela&&(this._stopHaPath=$n(e=>{if(e==="/buscar")return this._toSearch();let t=kn(e);if(t)return this._novoPede(t);let a=_n(e)||{path:Ta(e),room:""};a.room&&(this._catQ=a.room),a.path!==this._path?this._go(a.path):this.requestUpdate()})),document.addEventListener("visibilitychange",this._onVisible),this._mql&&this._mql.addEventListener&&this._mql.addEventListener("change",this._onScheme),this._deskMq&&this._deskMq.addEventListener&&this._deskMq.addEventListener("change",this._onDesk),this._wideMq&&this._wideMq.addEventListener&&this._wideMq.addEventListener("change",this._onWide),this._tick=setInterval(()=>this._now=Date.now(),3e4),this._themeTimer=setInterval(()=>this._syncDark(),3e3),this._syncDark(),this.api&&!this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stopHaPath&&this._stopHaPath(),this._stopTeclas&&this._stopTeclas(),window.removeEventListener("popstate",this._onPopState),window.removeEventListener("keydown",this._onKey),window.removeEventListener("message",this._onParentMsg),window.removeEventListener("resize",this._onSlotResize),document.removeEventListener("visibilitychange",this._onVisible),this._mql&&this._mql.removeEventListener&&this._mql.removeEventListener("change",this._onScheme),this._deskMq&&this._deskMq.removeEventListener&&this._deskMq.removeEventListener("change",this._onDesk),this._wideMq&&this._wideMq.removeEventListener&&this._wideMq.removeEventListener("change",this._onWide),this._fsDoc&&this._fsDoc.removeEventListener("fullscreenchange",this._onFsChange),clearInterval(this._tick),clearInterval(this._themeTimer),clearTimeout(this._toastTimer),clearTimeout(this._memoBack),this._stopStream(),this._store&&this._store.dispose()}willUpdate(e){e.has("api")&&this.api&&!this._started&&this.isConnected&&this._start()}_tellParent(e,t={}){try{window.parent.postMessage({painel:e,...t},location.origin)}catch{}}_toggleChatKey(){return Wt?(this._tellParent("conversa"),!0):this._sheet==="chat"?(this._closeSheet(),!0):this._sheet||!this._aiOn()||!(this._ai&&this._ai.ready)?!1:(this._openChat(),!0)}_onKey=e=>{if(e.ctrlKey&&!e.altKey&&!e.metaKey&&(e.code==="Space"||e.key===" ")){this._toggleChatKey()&&e.preventDefault();return}if(e.key==="Escape"&&this._full&&!this._embed&&!this._sheet&&!this._cam){let a=e.composedPath&&e.composedPath()[0]||e.target;a&&a.closest&&a.closest(".sheet")||this._setFull(!1);return}if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&this._fullOn()&&!this._sheet&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){let a=e.composedPath&&e.composedPath()[0]||e.target;if(a&&a.closest&&a.closest("input, textarea, select, [contenteditable]"))return;this._memoStep(e.key==="ArrowRight"?1:-1)&&e.preventDefault();return}if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||this._sheet||this._fullOn())return;let t=e.composedPath&&e.composedPath()[0]||e.target;t&&t.closest&&t.closest("input, textarea, select, [contenteditable]")||(e.preventDefault(),this._toSearch())};_toSearch(e=null){e!=null&&(this._query=e),this._focusSearch=!0,this._mode="lista",this._view().name!=="calendar"?this._go("/calendario"):this.requestUpdate()}_markTabs(){let e=this.renderRoot&&this.renderRoot.querySelector(".tabs-wrap > .more-tabs");if(e&&(e.parentElement.classList.toggle("tem-esq",e.scrollLeft>2),e.parentElement.classList.toggle("tem-dir",e.scrollLeft+e.clientWidth<e.scrollWidth-2),window.ResizeObserver&&(!this._tabsRo||this._tabsRo.t!==e))){this._tabsRo&&this._tabsRo.ro.disconnect();let t=new ResizeObserver(()=>this._markTabs());t.observe(e),e.querySelectorAll("button").forEach(a=>t.observe(a)),this._tabsRo={t:e,ro:t}}}_labelIcons(){let e=this.renderRoot;if(!(!e||!e.querySelectorAll))for(let t of e.querySelectorAll(".flabel, .row .grow > .label")){if(t.querySelector(":scope > svg")||t.closest(".row:has(> .tile), .now-cards"))continue;let a=t.textContent.trim();a&&t.prepend(bp(vp(a),"lbl-ic"))}}_applyFolds(){let e=this.renderRoot;if(!(!e||!e.querySelectorAll)){this._fechadas=this._fechadas||ql(Ml),this._camposFechados=this._camposFechados||ql(El);for(let t of e.querySelectorAll(".panel")){let a=t.firstElementChild;if(!a||!a.matches(Fl)||a.matches(".chores-head.sub"))continue;a.classList.add("fold-head");let o=Tl(t);if(!o)continue;let i=this._fechadas.has(o);t.classList.add("dobra"),t.classList.toggle("fechada",i),a.setAttribute("role","button"),a.setAttribute("tabindex","-1"),a.setAttribute("aria-expanded",i?"false":"true")}for(let t of e.querySelectorAll(".sheet .field")){let a=t.querySelector(":scope > .flabel-row"),o=a||t.querySelector(":scope > .flabel");if(!o||a&&!a.querySelector(":scope > .flabel")||t.parentElement&&t.parentElement.closest(".field")||t.querySelector(":scope > .ev-title-input"))continue;let i=Pl(t);if(!i)continue;let r=this._camposFechados.has(i);t.classList.add("dobravel"),t.classList.toggle("shut",r),o.setAttribute("role","button"),o.setAttribute("tabindex","-1"),o.setAttribute("aria-expanded",r?"false":"true")}this._fieldVals()}}_fieldVals(){pl(this.renderRoot)}_toggleFold(e,t){let a=t?Pl(e.parentElement):Tl(e.parentElement);if(!a)return;let o=t?this._camposFechados:this._fechadas;o.has(a)?o.delete(a):o.add(a),$p(t?El:Ml,o),this._applyFolds(),this._mosaicoDepois()}_mosaico(){if(!this.renderRoot)return;let e=this.renderRoot.querySelector(".now-grade");e&&this._mosaicoDe(e,!0);let t=this.renderRoot.querySelector(".rep-grade");t&&this._mosaicoDe(t,!1)}_mosaicoDe(e,t){let a=[...e.children];if(a.forEach(m=>m.style.removeProperty("--mos")),e.style.removeProperty("--fechada-h"),e.classList.remove("mosaico"),t&&this._memoEncher(!1),!this._desk||e.classList.contains("solo")||getComputedStyle(e).gridTemplateColumns.split(" ").length<2)return;e.classList.add("mosaico","medindo");let o=a.map(m=>m.getBoundingClientRect().height);e.classList.remove("medindo");let i=a.map((m,f)=>m.classList.contains("fechada")?f:-1).filter(m=>m>=0);if(i.length>1){let m=Math.max(...i.map(f=>o[f]));e.style.setProperty("--fechada-h",`${Math.ceil(m)}px`),i.forEach(f=>o[f]=m)}let r=o.map(m=>Math.max(1,Math.ceil((m+xp)/Cl)));a.forEach((m,f)=>m.style.setProperty("--mos",r[f]));let l=e.getBoundingClientRect().width,c=m=>{let f=new Map;m.forEach(v=>{let $=a[v].getBoundingClientRect(),_=Math.round($.left);(!f.has(_)||$.bottom>f.get(_).b)&&f.set(_,{i:v,b:$.bottom})});let g=Math.max(...[...f.values()].map(v=>v.b));f.forEach(({i:v,b:$})=>{let _=Math.round((g-$)/Cl);_>0&&!a[v].classList.contains("fechada")&&a[v].style.setProperty("--mos",r[v]+_)})},d=a.map(m=>m.getBoundingClientRect()),h=d.filter(m=>m.width>l*.75).map(m=>m.top),p=new Map;d.forEach((m,f)=>{if(m.width>l*.75)return;let g=h.filter(v=>v<=m.top).length;p.set(g,[...p.get(g)||[],f])}),p.forEach(c),t&&this._memoEncher(!0)}_mosaicoDepois(){this._mosPede||(this._mosPede=!0,requestAnimationFrame(()=>{this._mosPede=!1,this._mosaico(),this._setas()}))}_setas(){let e=this.renderRoot;if(!(!e||!e.querySelectorAll))for(let t of e.querySelectorAll(".panel.dobra > .fold-head")){let a=t.parentElement.getBoundingClientRect(),o=t.getBoundingClientRect();if(!o.width)continue;let i=`${Math.round(wp-(a.right-o.right))}px`;t.style.getPropertyValue("--seta-x")!==i&&t.style.setProperty("--seta-x",i)}}firstUpdated(){this._stopTeclas&&this._stopTeclas(),this._stopTeclas=window.tecladoComputador({raiz:()=>this.renderRoot,realce:!1,janelas:".sheet, .sair-caixa",adicionar:".tab.fab"}),window.dobrarTudo.observar(this.renderRoot,{janelas:[{janela:".sheet",cabeca:".sheet-head",cabecas:".field.dobravel > [aria-expanded]"}]}),this.renderRoot.addEventListener("dobrartudo-todas",t=>{this._cfgTodas=!!t.detail.liga,this.requestUpdate(),t.detail.espera=this.updateComplete}),window.semCorte&&window.semCorte.observar(this.renderRoot,{botoes:".seg > button, .btn, .pick, .chip, .model"}),window.abaNova.ligar(this.renderRoot);let e=t=>{if(!t.target.closest)return null;let a=t.target.closest("button, a, input, select, textarea, label:not(.flabel):not(.field)"),o=t.target.closest(".panel.dobra > .fold-head");if(o)return a?null:[o,!1];let i=t.target.closest(".sheet .field.dobravel > .flabel, .sheet .field.dobravel > .flabel-row");return i&&!(a&&i.contains(a))?[i,!0]:null};this.renderRoot.addEventListener("click",t=>{let a=e(t);a&&(a[1]&&t.preventDefault(),this._toggleFold(a[0],a[1]))}),this.renderRoot.addEventListener("keydown",t=>{if(t.key!=="Enter"&&t.key!==" ")return;let a=e(t);a&&(t.preventDefault(),this._toggleFold(a[0],a[1]))})}updated(e){if(this.toggleAttribute("dark",this._dark),this._mosaicoDepois(),this._buscaConfig(),this._buscaRecompensas(),this._realcarDepois(this._query),this._overSync(),this.toggleAttribute("full",this._fullOn()),this.toggleAttribute("janela",!!this._janela),this._novoPasso(),this._embedChat&&requestAnimationFrame(()=>this._tellChatSlot()),this._embedChat&&this._started){let t=this._placarAqui();t!==this._placarDito&&(this._placarDito=t,this._tellParent("placar",{tem:t}));let a=JSON.stringify(this._fixosTem());a!==this._fixosDito&&(this._fixosDito=a,this._tellParent("fixos",{tem:this._fixosTem()}))}if(this._full&&!this._embed&&this._ready&&this._shownView().name!=="now"&&this._setFull(!1,!0),this._markTabs(),this._labelIcons(),this._applyFolds(),requestAnimationFrame(()=>this._fieldVals()),this._chatAfterRender(),this._memoriaTick(),this._focusSearch){let t=this.renderRoot.querySelector("input[data-q='buscar']");if(t){this._focusSearch=!1,t.focus({preventScroll:!0});try{t.setSelectionRange(t.value.length,t.value.length)}catch{}}}if(this._scrollWeek){let t=this.renderRoot.querySelector(".tgrid-scroll");if(t){this._scrollWeek=!1;let a=new Date,o=this._view().name==="calendar"&&De(this._cursor,a)?Math.max(0,a.getHours()-1):7;t.scrollTop=o*Pt}}if(e.has("_path")&&this._view().name==="more"){let t=this.renderRoot.querySelector(".more-tabs"),a=t&&t.querySelector("button.on");if(a){let i=a.offsetLeft,r=i+a.offsetWidth;i<t.scrollLeft?t.scrollLeft=i-8:r>t.scrollLeft+t.clientWidth&&(t.scrollLeft=r-t.clientWidth+8)}let o=this._view().tab;o==="integracoes"&&(this._refreshAi(!1),this._loadUsage(),this._memoriaOn()&&this._loadMemoria(!0)),o==="dados"&&this._loadBackups()}}_onVisible(){document.visibilityState==="visible"&&(this._now=Date.now(),this._syncDark())}_syncDark(){let e=this._theme==="dark"?!0:this._theme==="light"?!1:Mr();e!==this._dark&&(this._dark=e)}_setTheme(e){this._theme=e,Lo.set(kl,e),this._syncDark()}async _start(){this._started=!0,this._store=new bo(this.api,()=>this._ver++),this.api.onStatus(e=>this._online=e),this.api.onReconnect(()=>this._boot(!0)),await this._boot(!1),this.api.subscribeCalendars(e=>this._onCalendar(e)).catch(()=>{}),this.api.subscribePrefs(e=>this._setPrefs(e)).catch(()=>{}),this.api.subscribeHome&&this.api.subscribeHome(e=>{let t=e&&e.test;t&&this._home&&t.at!==this._testSeen&&Date.now()-t.at<12e4&&(this._haptic("success"),this._showToast(`${t.person?`${t.person}: o`:"O"} bot\xE3o ${t.action==="tomei"?"Tomei":"Adiar"} chegou ao app`)),this._testSeen=t&&t.at,this._home=e}).catch(()=>{})}async _boot(e){try{let t=await this.api.bootstrap();this._version=t.version||"",this._atalho=t.atalho||null,this._user=t.user||{name:""},this._ai=t.ai||this._ai,this._aiAt=Date.now(),this._loadVoice(),this._states=t.states||{},this._entities=t.entities||{},this._devices=t.devices||{},this._prefs=t.prefs||{calendars:{},app:{}},this._ready=!0,this._bootError=null,this._syncStore(),e&&this._store.reloadAll()}catch(t){this._ready||(this._bootError=t.message||String(t)),e||setTimeout(()=>this._boot(!1),3e3)}}_onCalendar(e){let t={...this._states},a=e.entity_id in t;e.new_state?t[e.entity_id]=e.new_state:delete t[e.entity_id],this._states=t,(!a||!e.new_state)&&this.api.registry().then(o=>{this._entities=o.entities||{},this._devices=o.devices||{},this.requestUpdate()}).catch(()=>{}),this._syncStore(),this.requestUpdate()}_setPrefs(e){e&&(this._prefs={calendars:e.calendars||{},app:e.app||{}},this._syncStore(),this.requestUpdate())}_syncStore(){this._store&&this._store.setCalendars(this._cals().filter(e=>!e.hidden).map(e=>e.id))}_app(e,t){let a=this._prefs.app?this._prefs.app[e]:void 0;return a===void 0?t:a}_accentDaily(){return this._app("accent_daily",!0)!==!1}_accent(){return this._accentDaily()?Vi(it,new Date(this._now||Date.now())):xa(this._app("accent","turquesa"))||Se("turquesa")}_cals(){if(this._calsCache&&this._calsCache.states===this._states&&this._calsCache.prefs===this._prefs&&this._calsCache.entities===this._entities)return this._calsCache.list;let e=Object.keys(this._states).map(a=>{let o=this._states[a],i=this._entities[a]||{},r=i.device_id?this._devices[i.device_id]:null,l=mp(i.platform),c=o.attributes&&o.attributes.friendly_name||a;return{id:a,st:o,reg:i,dev:r,plat:l,orig:c}});e.sort((a,o)=>a.plat.label.localeCompare(o.plat.label,"pt-BR")||a.orig.localeCompare(o.orig,"pt-BR"));let t=e.map(({id:a,st:o,reg:i,dev:r,plat:l,orig:c},d)=>{let h=(this._prefs.calendars||{})[a]||{},p=Number(o.attributes&&o.attributes.supported_features)||0;return{id:a,name:h.name||c,origName:c,group:l.label,icon:l.icon,device:r?r.name_by_user||r.name:null,color:xa(h.color)||ki(d),colorId:h.color||null,hidden:!!h.hidden,features:p,canCreate:js(p,Ns.CREATE),canUpdate:js(p,Ns.UPDATE),canDelete:js(p,Ns.DELETE),unavailable:o.state==="unavailable"}});return this._calsCache={states:this._states,prefs:this._prefs,entities:this._entities,list:t},t}_cal(e){return this._cals().find(t=>t.id===e)}_visible(){return this._cals().filter(e=>!e.hidden)}_writable(){return this._cals().filter(e=>e.canCreate&&!e.unavailable)}_peopleCals(e=this._writable()){let t=this._app("people",null)||{},a=e.map(i=>({id:i.id,name:i.name})),o=[];for(let i of this._ix&&this._ix().people||[]){if(i.pet)continue;let r=go(i.name,t,a);r&&!o.some(l=>l.cal===r.id)&&o.push({name:i.name,cal:r.id,auto:r.auto})}return o}_donosCal(){return this._donosMemo||(this._donosMemo=new Map(this._peopleCals().map(e=>[e.cal,e.name]))),this._donosMemo}_calLabel(e){return bt(this,e)}_emCal(e,t=24,a="em"){return xt(this,e,t,a)}_calOpcoes(e){return sa(this,e)}_defaultCal(){let e=this._writable(),t=this._app("default_calendar",null),a=e.filter(i=>!i.hidden),o=a.find(i=>i.canUpdate&&i.canDelete)||a.find(i=>i.canDelete)||a[0];return(e.find(i=>i.id===t)||o||e[0]||{}).id||null}_events(e,t){this._store.ensure(e,t);let a=this._store.query(e,t),o=this._away();o&&(a=[...a.filter(d=>!(d.kind&&(d.kind.kind==="rotina"||d.kind.kind==="manutencao")&&this._awayDay(d.start))),...this._awayBack(o,e,t)]),a=a.filter(d=>!this._movedStale(d));let i=new Set(a.filter(d=>this._afterDoneOn(d)===Y(d.start)).map(d=>`${d.cal}|${d.summary}|${Y(d.start)}`)),r=this._movedDoneEvents(e,t).filter(d=>!i.has(`${d.cal}|${d.summary}|${Y(d.start)}`)),l=this._afterDueEvents(e,t,(d,h)=>this._store.query(d,h)),c=[...this._gerenciaEvents(e,t),...this._todoEvents(e,t),...r,...l];return c.length?[...a,...c].sort((d,h)=>d.start-h.start||Number(h.allDay)-Number(d.allDay)||d.summary.localeCompare(h.summary,"pt-BR")):a}_awayBack(e,t,a){let o=H(Q(e.to),1);if(!(o<a&&H(o,1)>t))return[];let i=Q(e.from);this._store.ensure(i,o);let r=l=>l.kind&&!l.rrule&&(l.kind.kind==="rotina"&&l.kind.after||l.kind.kind==="manutencao");return this._store.query(i,o).filter(l=>r(l)&&this._awayDay(l.start)).map(l=>{let c=l.allDay?o:new Date(o.getFullYear(),o.getMonth(),o.getDate(),l.start.getHours(),l.start.getMinutes());return{...l,start:c,end:l.allDay?H(o,1):new Date(c.getTime()+Math.max(0,l.end-l.start)),awayBack:!0}})}_away(){let e=this._app("away",null);return e&&e.from&&e.to?e:null}_awayDay(e){let t=this._away(),a=Y(e);return!!(t&&a>=t.from&&a<=t.to)}_awayNow(){return this._awayDay(new Date(this._now))}_renderAwayBanner(){let e=this._away(),t=new Date(this._now);if(!e||e.to<Y(t))return u;let a=this._awayNow(),o=Q(e.from),i=Q(e.to),r=ue(i,o)+1,l=ue(X(t),o)+1,c=h=>xe(h,t,{long:!1,cap:!1}),d=a?l>=r?"\xDAltimo dia":`Dia ${l} de ${r}`:`${K(r,"dia","dias")}, at\xE9 ${c(i)}`;return n`<div class="away-card ${a?"on":"ahead"}" role="status">
      <div class="aw-top">
        <span class="aw-ic" aria-hidden="true">${E("plane")}</span>
        <span class="aw-tx">
          <span class="aw-over">${a?"De f\xE9rias":"F\xE9rias marcadas"}</span>
          <b class="aw-title">${a?`at\xE9 ${c(i)}`:`a partir de ${c(o)}`}</b>
          <small>${d}</small>
        </span>
      </div>
      ${a?n`<div class="aw-bar" role="progressbar" aria-valuemin="1" aria-valuemax=${r} aria-valuenow=${Math.min(l,r)} aria-label="Dia ${Math.min(l,r)} de ${r}"><span style="width:${Math.round(Math.min(l,r)/r*100)}%"></span></div>`:u}
      <div class="aw-chips">
        <span class="aw-chip">${E("circle-pause")}Rotinas, tarefas e manutenção pausadas</span>
      </div>
      <button class="text-btn aw-end" @click=${()=>this._saveAppPrefs({away:null})}>${E("x")}${a?"Encerrar f\xE9rias":"Cancelar f\xE9rias"}</button>
    </div>`}async _saveCalPrefs(e,t){try{this._setPrefs(await this.api.setCalendarPrefs(e,t))}catch(a){this._showToast(`N\xE3o consegui salvar: ${a.message}`)}}async _saveAppPrefs(e){try{this._setPrefs(await this.api.setAppPrefs(e))}catch(t){this._showToast(`N\xE3o consegui salvar: ${t.message}`)}}_view(){return Mo(this._path)}async _go(e,t=!1){if(e=Ta(e),this._part=1,this._sheet&&this._closeSheet(),this._janela)return void(this._path=e);this._buscaSaiu(),this._popping&&await this._popping,history.state&&history.state.rvSel?await this._leaveSel():this._csel=null;let a=history.state||{},i={rvDepth:(a.rvDepth||0)+(t?0:1),rvPath:e},r=this._view();Pa(Mo(e))&&(t?a.rvUp:r.name==="more"&&r.tab==="menu")&&(i.rvUp=!0),t?history.replaceState(i,""):history.pushState(i,""),this._path=e,e==="/calendario"&&(this._scrollWeek=!0),e==="/graficos"&&this._loadGrafRel("graf"),e==="/relatorio"&&this._loadGrafRel("rel");let l=this.renderRoot&&this.renderRoot.querySelector("main");l&&l.scrollTo({top:0,behavior:"instant"})}async _goMenu(){this._sheet&&await this._closeSheet(),history.state&&history.state.rvSel?await this._leaveSel():this._csel=null,history.state&&history.state.rvUp?await this._popEntry("rvUp"):await this._go("/mais",!0);let e=this.renderRoot&&this.renderRoot.querySelector("main");e&&e.scrollTo({top:0,behavior:"instant"})}_onSwipeStart(e){this._sw=this._sheet||this._cam||this._fullOn()?null:$r(e,".month")}_onSwipeEnd(e){let t=_r(e,this._sw);if(this._sw=null,!t||this._sheet)return;if(Pa(this._view())){if(t>0)return;this._haptic("light"),this._goMenu().then(()=>$s(this,"more",t));return}let a=[["now",""],["calendar","/calendario"],this._fourthTab(),["more","/mais"]],o=a.findIndex(([r])=>r===this._shownView().name),i=o+t;o<0||i<0||i>=a.length||(this._haptic("light"),this._goTab(a[i][1]),$s(this,a[i][0],t))}async _goTab(e){let t=this._view();if(e==="/mais"&&(t.name==="more"||Pa(t))){if(Pa(t))return this._goMenu();let o=this.renderRoot.querySelector("main");o&&o.scrollTo({top:0});return}e!==""&&this._sheet&&await this._closeSheet(),e!==""&&history.state&&history.state.rvSel?await this._leaveSel():e!==""&&(this._csel=null),e!==""&&history.state&&history.state.rvUp&&await this._popEntry("rvUp");let a=this._view().name;if(e===""){if(a==="now"){let i=this.renderRoot.querySelector("main");i&&i.scrollTo({top:0});return}let o=history.state&&history.state.rvDepth||0;o>0?history.go(-o):this._go("",!0);return}if(e==="/calendario"&&a==="calendar"){this._cursor=X(new Date),this._scrollWeek=!0;return}this._go(e,a!=="now")}_openDay(e,t){this._cursor=X(e),t&&this._setMode(t),this._view().name!=="calendar"&&this._go("/calendario")}_setMode(e){this._mode=e,Lo.set(Al,e),this._scrollWeek=!0}_leaveSel(){return this._csel=null,this._popEntry("rvSel")}_popEntry(e,t=1){if(!(history.state&&history.state[e]))return Promise.resolve();let a=new Promise(o=>{let i=()=>{clearTimeout(r),this._popWaiters=(this._popWaiters||[]).filter(l=>l!==i),this._popping===a&&(this._popping=null),o()},r=setTimeout(i,600);this._popWaiters=[...this._popWaiters||[],i]});return this._popping=a,history.go(-t),a}_overWant(){return!!(this._sheet&&(this._rec||this._chatRec||this._sheet==="chat"&&un()))}_overSync(){if(this._janela||!this._sheet||this._cam)return;let e=!!(history.state&&history.state.rvOver),t=this._overWant();if(t&&!e)try{history.pushState({...history.state||{},rvOver:!0},"")}catch{}else!t&&e&&!this._overPop&&(this._overPop=!0,history.back())}_onPopState(){if(this._janela)return;if(this._sobra=!1,this._overPop){this._overPop=!1;for(let a of[...this._popWaiters||[]])a();return}if(this._passo&&!(history.state&&history.state.rvStep)&&(this._passo=!1,this._sheet==="import"&&history.state&&history.state.rvSheet&&!this._cam)){this._stopVoice(),this._importToken=0,this._setForm({step:"pick",error:null,note:null});for(let a of[...this._popWaiters||[]])a();return}if(this._parentSheet&&!(history.state&&history.state.rvSub)&&!this._cam){let a=this._parentSheet;if(this._parentSheet=null,this._sheet&&history.state&&history.state.rvSheet){this._releaseImages(),this._stopVoice(),this._sheet=a.sheet,this._form=a.form,this._guarda=a.guarda,this._sair=!1;for(let o of[...this._popWaiters||[]])o();return}}if(this._sheet&&history.state&&history.state.rvSheet&&!history.state.rvOver&&!this._cam&&this._overWant()){let a=!!this._rec;a&&this._stopVoice(),this._chatRec&&this._chatMicCancel(),ko(),a&&this._form&&this._form.step==="voice"&&this._setForm({rec:"off"}),this.requestUpdate();for(let o of[...this._popWaiters||[]])o();return}if(this._sheet&&(this._guardaPula||!(history.state&&history.state.rvSheet))&&!this._cam&&this._guardaPop()){for(let a of[...this._popWaiters||[]])a();return}this._cam&&!(history.state&&history.state.rvCam)&&this._closeCamera(!0),this._full&&!this._embed&&!this._sheet&&!(history.state&&history.state.rvFull)&&this._setFull(!1,!0),this._csel&&!this._sheet&&!(history.state&&history.state.rvSel)&&(this._csel=null),this._sheet&&!(history.state&&history.state.rvSheet)&&(this._releaseImages(),this._stopVoice(),this._chatStop(),this._sheet=null,this._form=null);let e=history.state&&history.state.rvPath||"",t=Ta(e);t!==e&&history.replaceState({...history.state,rvPath:t},""),t!==this._path&&(this._path=t);for(let a of[...this._popWaiters||[]])a()}async _openSheet(e,t=null){let a=!!this._sheet;if(!a&&this._popping&&await this._popping,this._sheet=e,this._form=t,this._falta="",this._guardaAbriu(),!a&&matchMedia("(hover: hover) and (pointer: fine)").matches&&this.updateComplete.then(()=>{let o=this.renderRoot&&this.renderRoot.querySelector(".sheet");o&&!o.contains(this.renderRoot.activeElement)&&o.focus({preventScroll:!0})}),!a&&!this._janela)try{history.pushState({...history.state||{},rvSheet:!0},"")}catch{}}_closeSheet(){if(!this._sheet)return Promise.resolve();if(this._releaseImages(),this._stopVoice(),this._chatStop(),this._janela)return this._janelaFecha();let e=history.state||{},t=!!(this._parentSheet&&e.rvSub),a=1+(t?1:0)+(e.rvStep||this._sobra&&!t?1:0)+(e.rvOver?1:0);return this._sobra=!1,this._parentSheet=null,this._passo=!1,this._sheet=null,this._form=null,this._popEntry("rvSheet",a)}_openSubSheet(e,t,a=!1){if(!this._sheet)return this._openSheet(e,t);this._parentSheet={sheet:this._sheet,form:this._form,guarda:this._guarda},this._sheet=e,this._form=t,this._falta="",this._guardaAbriu();let o={...history.state||{},rvSheet:!0,rvSub:!0,rvOver:!1,rvCam:!1};try{this._janela?this.requestUpdate():a||this._sobra?history.replaceState(o,""):history.pushState(o,"")}catch{}return this._sobra=!1,Promise.resolve()}_importDaqui(e=!1){let t=this._form;return this._sheet==="form"&&t&&t.mode==="add"?this._openImport("pick",{tipo:this._importTipo()},!0,e):this._openImport("pick")}_importTipo(){let e=this._form;return this._sheet==="form"&&e&&e.mode==="add"&&jo[e.kind]?e.kind:null}_voltarAoPai(e={}){let t=this._parentSheet;if(!t)return;let a=!this._janela&&!!(history.state&&history.state.rvOver);if(this._importToken=0,this._releaseImages(),this._stopVoice(),this._parentSheet=null,this._sheet=t.sheet,this._form={...t.form,...e},this._guarda=t.guarda,this._falta=null,this._janela)return this.requestUpdate();a&&(this._overPop=!0),history.go(a?-2:-1)}_guardaPop(){let e=this._rvq;return this._sheet==="rvtodo"&&e&&e.pronto&&!e.fim&&!this._guardaPula?(this._guardaPula=!0,history.forward(),this._rvFechar(),setTimeout(()=>{this._guardaPula&&(this._guardaPula=!1,this.requestUpdate())},800),!0):super._guardaPop()}_fechar(){if(this._sheet==="rvtodo")return this._rvFechar();if(this._parentSheet&&(this._janela||history.state&&history.state.rvSub)&&!this._mudou()){let e=this._parentSheet,t=!this._janela&&!!history.state.rvOver;if(this._releaseImages(),this._stopVoice(),this._chatStop(),this._parentSheet=null,this._sheet=e.sheet,this._form=e.form,this._guarda=e.guarda,this._janela)return this.requestUpdate();t&&(this._overPop=!0),history.go(t?-2:-1);return}return super._fechar()}_passoEntra(e=!1){if(this._janela||this._sheet!=="import"||this._parentSheet||history.state&&history.state.rvStep)return;let t={...history.state||{},rvStep:!0,rvOver:!1,rvCam:!1};try{e||this._sobra?history.replaceState(t,""):history.pushState(t,""),this._passo=!0}catch{}this._sobra=!1}_sobraSai(){this._sobra&&(this._sobra=!1,history.state&&history.state.rvSheet&&!history.state.rvStep&&!history.state.rvSub&&history.back())}_setForm(e){this._falta&&this._falta in e&&(this._falta=""),this._form={...this._form,...e}}async _recusar(e){e&&(this._falta=e,await this.updateComplete,Ys(this.renderRoot&&this.renderRoot.querySelector(`.sheet [data-obrigatorio="${e}"]`)))}_openInHA(e){this._closeSheet(),this.env&&this.env.openInHA&&this.env.openInHA(e)}_haptic(e){this.env&&this.env.haptic&&this.env.haptic(e)}_showToast(e,t=null){clearTimeout(this._toastTimer),this._toast={text:e,action:t,id:Date.now()},this._toastTimer=setTimeout(()=>this._toast=null,t?5e3:2800)}_fullClock(){let e=ka(),t=e&&e.states?Object.values(e.states).filter(i=>i&&String(i.entity_id).startsWith("weather.")&&!["unavailable","unknown"].includes(i.state)).sort((i,r)=>i.entity_id.localeCompare(r.entity_id))[0]:null,a=t&&t.attributes?Number(t.attributes.temperature):NaN,o=Number.isFinite(a)?n`<span class="full-temp" title=${t.attributes.friendly_name||"Tempo"}>${E(ra[t.state]||"cloud")}${Math.round(a)}°</span>`:u;return n`<span class="full-clock">${E("clock-3","fc-ic")}${ae(new Date(this._now))}${o}</span>`}_userName(){let e=ka();return(this._user&&this._user.name||e&&e.user&&e.user.name||"").trim().split(/\s+/)[0]}_isAdmin(){let e=ka();return e&&e.user?!!e.user.is_admin:!0}_openEvent(e){if(e.movedDone)return e.movedDone.item?this._openIndexItem(e.movedDone.item):this._showToast(`${Z(e.summary,30)}: feita ${xe(Q(e.movedDone.day),new Date(this._now),{long:!1,cap:!1})}${e.movedDone.by?` por ${e.movedDone.by}`:""}`);if(e.gerencia){this._openSheet("bill",{b:{id:e.gerencia.id,c:e.gerencia}});return}if(e.todo){this._abrirTarefa(e.todo.key);return}this._openSheet("event",{ev:e})}_money(e){return e.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}_openForm({ev:e=null,date:t=null,hour:a=null,cal:o=null,copy:i=!1}={}){if(e&&e.kind)return this._openKindForm({ev:e,copy:i});if(!this._writable().length&&!(e&&!i)){this._openSheet("nocal",{});return}let l;if(e){let c=e.allDay?H(e.end,-1):e.end;l={mode:i?"add":"edit",cal:i?this._cal(e.cal)&&this._cal(e.cal).canCreate?e.cal:this._defaultCal():e.cal,origCal:e.cal,uid:e.uid,rid:i?null:e.rid,title:e.summary,allDay:e.allDay,date:Y(e.start),endDate:e.allDay?ue(c,e.start)>0?Y(c):"":De(e.start,e.end)?"":Y(e.end),start:e.allDay?"09:00":ae(e.start),end:e.allDay?"10:00":ae(e.end),repeat:Zt(e.rrule),rrule:e.rrule||"",location:e.location,notes:e.description}}else{let c=t?X(t):X(new Date),d=new Date,h=a??(De(c,d)?Math.min(23,d.getHours()+1):9),p=m=>String(m).padStart(2,"0");l={mode:"add",cal:o&&this._cal(o)&&this._cal(o).canCreate?o:this._defaultCal(),title:"",allDay:!1,date:Y(c),endDate:"",start:`${p(h)}:00`,end:`${p(Math.min(23,h+1))}:${h+1>23?"59":"00"}`,repeat:"",rrule:"",location:"",notes:""}}if(l.details=!!(String(l.location||"").trim()||String(l.notes||"").trim()),l.mode==="edit")try{l.before=this._eventFromForm(l)}catch{l.before=null}this._openSheet("form",l),l.mode==="add"&&!l.title&&this.updateComplete.then(()=>{let c=this.renderRoot.querySelector(".sheet .ev-title-input");c&&c.focus()})}_renderWeekDays(e){let t=e.rrule&&Zt(e.rrule)==="WEEKLY"?e.rrule:"FREQ=WEEKLY",a=ns(t,e.date),o=i=>{let r=a.includes(i)?a.filter(l=>l!==i):[...a,i];r.length&&this._setForm({rrule:ls(t,r)})};return n`<div class="wdp-row" role="group" aria-label="Dias da semana">${[0,1,2,3,4,5,6].map(i=>n`<button type="button" class="wdp ${a.includes(i)?"on":""}" aria-pressed=${a.includes(i)?"true":"false"} aria-label=${Ue[i]} @click=${()=>o(i)}>${"DSTQQSS"[i]}</button>`)}</div>
      <div class="field-hint">${E("repeat")}<span>${nt(t.includes("BYDAY")?t:ls(t,a))}</span></div>`}_eventFromForm(e,{keepRrule:t=!0}={}){if(e.kind)return this._kindEvents(e,{keepRrule:t})[0];let a=(e.title||"").trim();if(!a)throw Object.assign(new Error("D\xEA um nome ao evento"),{campo:"title"});if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date||""))throw new Error("Escolha a data");let o={summary:a},i=t&&e.repeat==="WEEKLY"&&/BYDAY=/.test(e.rrule||"")?ns(e.rrule,e.date):null;if(i&&!e.rid){let r=Si(e.date,i);if(r!==e.date){let l=Math.round((Q(r)-Q(e.date))/864e5);e={...e,date:r,endDate:e.endDate&&e.endDate>e.date?Y(H(Q(e.endDate),l)):e.endDate}}}if(e.allDay){let r=e.endDate&&e.endDate>e.date?e.endDate:e.date;o.start=e.date,o.end=Y(H(Q(r),1))}else{let[r,l]=(e.start||"09:00").split(":").map(Number),[c,d]=(e.end||e.start||"10:00").split(":").map(Number),h=Q(e.date),p=new Date(h.getFullYear(),h.getMonth(),h.getDate(),r,l),m=e.endDate&&e.endDate>e.date?Q(e.endDate):h,f=new Date(m.getFullYear(),m.getMonth(),m.getDate(),c,d);f<=p&&(f=H(f,1)),f-p<6e4&&(f=new Date(p.getTime()+30*6e4)),o.start=Qe(p),o.end=Qe(f)}if((e.location||"").trim()&&(o.location=e.location.trim()),(e.notes||"").trim()&&(o.description=e.notes.trim()),t){let r=e.rrule&&Zt(e.rrule)===e.repeat?e.rrule:e.repeat?`FREQ=${e.repeat}`:"";r&&(o.rrule=r)}return o}async _saveForm(){let e=this._form;if(e.saving)return;if(e.kind)return this._saveKindForm();let t;try{t=this._eventFromForm(e)}catch(o){this._showToast(o.message),this._recusar(o.campo);return}let a=this._cal(e.cal);if(!a)return this._showToast("Escolha o calend\xE1rio");if(e.mode==="edit"&&e.rid&&a.canUpdate){this._openSheet("scope",{action:"edit",...e,event:t});return}this._setForm({saving:!0});try{if(e.mode==="add")await this.api.createEvent(e.cal,t),this._done(`Evento criado ${this._emCal(a)}`,e.cal,t.start);else if(e.cal!==e.origCal){await this.api.createEvent(e.cal,t);let o=await this.api.deleteEvent(e.origCal,e.uid).then(()=>!0,()=>!1);this._store.refresh(e.origCal),this._done(o?`Evento movido ${this._emCal(a,24,"para")}`:`Evento copiado ${this._emCal(a,24,"para")} \xB7 n\xE3o consegui apagar o de antes`,e.cal,t.start)}else await this._saveInPlace(e,t),this._done(e.rid&&!a.canUpdate?"Evento salvo \xB7 a s\xE9rie recome\xE7a neste dia":"Evento salvo",e.cal,t.start)}catch(o){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui salvar: ${o.message}`)}}async _saveInPlace(e,t){let a=this._cal(e.cal);if(!a||a.canUpdate)return this.api.updateEvent(e.cal,e.uid,t);if(!(a.canCreate&&a.canDelete))throw new Error("Esse calend\xE1rio n\xE3o deixa mudar eventos");await this.api.deleteEvent(e.cal,e.uid);try{await this.api.createEvent(e.cal,t)}catch(o){throw e.before&&await this.api.createEvent(e.cal,e.before).catch(()=>{}),o}}_canEdit(e){let t=this._cal(e);return!!t&&(t.canUpdate||t.canCreate&&t.canDelete)}_done(e,t,a){this._haptic("success"),this._janela&&(this._janelaSalvo=!0),this._closeSheet(),this._store.refresh(t);let o=a?X(new Date(/^\d{4}-\d{2}-\d{2}$/.test(a)?Q(a):a)):null;this._showToast(e,o&&this._view().name!=="calendar"?{label:"Ver",run:()=>this._openDay(o)}:null)}async _applyScope(e){let t=this._form,a={recurrenceId:t.rid,range:e==="future"?"THISANDFUTURE":void 0};try{if(t.action==="edit"){let o=t.event;e==="one"&&(o=this._eventFromForm(t,{keepRrule:!1})),await this.api.updateEvent(t.cal,t.uid,o,a),this._done(e==="one"?"S\xF3 este evento foi alterado":"Este e os pr\xF3ximos foram alterados",t.cal,o.start)}else await this.api.deleteEvent(t.cal,t.uid,e==="all"?{}:a),this._done(e==="all"?"A s\xE9rie toda foi apagada":e==="one"?"Evento apagado":"Este e os pr\xF3ximos foram apagados",t.cal)}catch(o){this._showToast(`N\xE3o consegui: ${o.message}`)}}_askDelete(e){if(e.rid){this._openSheet("scope",{action:"delete",cal:e.cal,uid:e.uid,rid:e.rid,title:e.summary});return}this._openSheet("confirm",{title:`Apagar \u201C${Z(e.summary,28)}\u201D?`,text:`${ye(xe(e.start,new Date(this._now)))} \xB7 ${_p(e)}. Ele sai do calend\xE1rio ${Z((this._cal(e.cal)||{}).name||"",30)}.`,label:"Apagar",danger:!0,run:async()=>{try{await this.api.deleteEvent(e.cal,e.uid),this._haptic("medium"),this._closeSheet(),this._store.refresh(e.cal);let t={summary:e.summary,start:e.raw.start,end:e.raw.end};e.location&&(t.location=e.location),e.description&&(t.description=e.description),this._showToast("Evento apagado",{label:"Desfazer",run:()=>this.api.createEvent(e.cal,t).then(()=>this._store.refresh(e.cal)).catch(a=>this._showToast(a.message))})}catch(t){this._showToast(`N\xE3o consegui apagar: ${t.message}`)}}})}_openImport(e="pick",t={},a=!1,o=!1){let i=this._defaultCal();if(!i&&!t.tipo)return this._openSheet("nocal",{}),Promise.resolve();this._releaseImages(),this._importToken=0;let r=this[a?"_openSubSheet":"_openSheet"]("import",{target:i,step:e==="text"?"text":e==="voice"?"voice":"pick",rec:e==="voice"?"starting":"off",text:"",images:[],items:[],provider:null,error:null,note:null,...t},o);return e==="photos"&&this._pickFiles("photos"),e==="scan"&&this._openCamera(),e==="text"&&this._focusSheetText(),e==="ics"&&this._pickFiles("ics"),e==="voice"&&r.then(()=>this._startVoice()),r}async _loadVoice(e=!1){if(this.api.voiceStatus){try{this._voice=await this.api.voiceStatus(e)}catch(t){this._voice={ready:!1,reason:t.message}}this.requestUpdate()}}async _chooseVoice(e){await this._saveAppPrefs({voice_engine:e||null}),await this._loadVoice(!0),this._showToast("Fala para texto atualizada")}_renderVoicePanel(){let e=this._voice,t=this._app("voice_engine","")||"",a=e&&e.options||[],o=!e||this._voiceChecking,i=o?"off":e.ready&&!e.missing?"ok":e.ready?"warn":"bad",r=o?"Verificando\u2026":e.ready?"Pronto para ouvir":"Sem fala para texto",l=o?"":e.ready?`Transcreve com ${e.name}.${e.missing?" O escolhido n\xE3o foi encontrado: usando o autom\xE1tico.":""}`:e.reason||"",c=async()=>{this._voiceChecking=!0,this.requestUpdate(),await this._loadVoice(!0),this._voiceChecking=!1,this.requestUpdate()};return n`<div class="panel" id="falar">
      ${this._secHead("mic","Falar","Quem transforma a fala em texto. N\xE3o muda o assistente de voz do Home Assistant.")}
      <div class="ai-state ${i}"><span class="dot"></span><div><b>${r}</b>${l?n`<span>${l}</span>`:u}</div></div>
      ${a.length||t?n`<label class="field" style="margin:14px 0 0">
            <span class="flabel">Fala para texto</span>
            <select class="select" aria-label="Fala para texto" @change=${d=>this._chooseVoice(d.target.value)}>
              <option value="" ?selected=${!t}>Automático${e&&e.auto?`: ${e.auto.name}`:""}</option>
              ${a.map(d=>n`<option value=${d.id} ?selected=${d.id===t}>${d.name}</option>`)}
              ${t&&!a.some(d=>d.id===t)?n`<option value=${t} selected>${t} (não encontrado)</option>`:u}
            </select>
          </label>`:u}
      <div class="ai-actions"><button class="btn outline" ?disabled=${o} @click=${c}>${E("rotate-ccw")}Verificar de novo</button></div>
      ${e&&!e.ready?n`<div class="steps-box">
            <b>Como configurar</b>
            <ol class="steps">
              <li>Com o <a class="site" href="https://www.nabucasa.com/" target="_blank" rel="noopener noreferrer">Home Assistant Cloud</a>, a fala para texto já vem pronta.</li>
              <li>Sem ele, instale um motor de fala: o app Whisper (local, de graça) com a integração Wyoming, ou a fala para texto de uma IA como Google Gemini ou OpenAI.</li>
              <li>Volte aqui, toque em Verificar de novo e escolha o motor na lista.</li>
            </ol>
          </div>`:u}
    </div>`}async _startVoice(){if(this._rec||!this._form)return;this._setForm({step:"voice",rec:"starting",secs:0,level:0,error:null,heard:""});let e=new aa(t=>this._voiceLevel=t);this._rec=e;try{await e.start()}catch(t){e.cancel(),this._rec===e&&(this._rec=null),this._form&&this._form.step==="voice"&&this._setForm({rec:"off",error:$o(t)});return}if(this._rec!==e||!this._form||this._form.step!=="voice")return e.cancel();this._setForm({rec:"on"}),clearInterval(this._recTimer),this._recTimer=setInterval(()=>{if(this._rec!==e)return clearInterval(this._recTimer);let t=e.seconds();this._setForm({secs:t,level:this._voiceLevel||0}),t>=120&&this._finishVoice()},120)}_stopVoice(){clearInterval(this._recTimer),this._rec&&this._rec.cancel(),this._rec=null}async _finishVoice(){let e=this._rec;if(!e)return;clearInterval(this._recTimer),this._rec=null;let t=e.stop();if(t.length<16e3*.4){this._setForm({rec:"off",error:"N\xE3o ouvi nada. Toque no microfone e fale."});return}let a=this._importToken=(this._importToken||0)+1;this._setForm({step:"loading",error:null,prevStep:"voice",loadingText:"Transcrevendo o que voc\xEA disse\u2026"});try{let o=await this.api.voiceText(t);if(this._importToken!==a||!this._form)return;this._setForm({text:o.text,heard:o.text}),this._readText()}catch(o){if(this._importToken!==a||!this._form)return;this._setForm({step:"voice",rec:"off",error:o.message||"N\xE3o consegui transcrever."})}}_renderMicBtn(){let e=this._voice;return!e||!e.ready||!this._aiOn()||!(this._ai&&this._ai.ready)?u:n`<button class="mic-top" aria-label="Falar: adicionar compromisso falando" title="Falar" @click=${()=>this._openImport("voice")}>${E("mic")}<span class="top-lbl">Falar</span></button>`}_renderVoiceStep(e){let t=this._form,a=this._voice||{},o=t.rec==="on",i=Math.floor((t.secs||0)/60),r=String(Math.floor((t.secs||0)%60)).padStart(2,"0");return n`
      ${this._sheetHead("Falar")}
      <div class="voice ${o?"on":""}">
        <button class="voice-mic" style="--lvl:${o?(t.level||0).toFixed(2):0}" aria-label=${o?"Pronto: enviar o que falei":"Come\xE7ar a falar"} @click=${()=>o?this._finishVoice():this._startVoice()}>
          <span class="voice-ring"></span>${E(o?"check":"mic")}
        </button>
        <div class="voice-state">${o?n`<b>Ouvindo…</b> <span class="voice-time">${i}:${r}</span>`:t.rec==="starting"?"Abrindo o microfone\u2026":"Toque no microfone e fale"}</div>
        <p class="voice-hint">${o?"Toque de novo quando terminar.":n`Por exemplo: <i>“Dentista quinta às 15h na Clínica Sorriso”</i> ou <i>“Aniversário da Ana sábado, o dia todo”</i>.`}</p>
      </div>
      ${t.error?n`<div class="imp-error">${E("circle-alert")}<span>${t.error}</span></div>`:u}
      <div class="sheet-actions">
        <button class="btn primary" ?disabled=${!o} @click=${()=>this._finishVoice()}>${E("sparkles")}Pronto</button>
      </div>
      ${a.ready?u:n`<p class="sheet-note">${a.reason||""}</p>`}
    `}_focusSheetText(){this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(".sheet textarea");e&&e.focus()})}_pickFiles(e){let t=this.renderRoot.querySelector(e==="scan"?"#cr-scan":e==="ics"?"#cr-ics":"#cr-photos");t&&(t.value="",t.click())}_releaseImages(){let e=this._form;if(e&&e.images)for(let t of e.images)t.url&&URL.revokeObjectURL(t.url)}_isHaAndroid(){return/Home Assistant\//.test(navigator.userAgent)&&/Android/.test(navigator.userAgent)}async _onFiles(e){let t=r=>r.type==="application/pdf"||/\.pdf$/i.test(r.name||""),a=[...e.target.files||[]].filter(r=>!r.type||r.type.startsWith("image/")||t(r)).slice(0,6);if(e.target.value="",a.some(t)&&(a=[a.find(t)]),!a.length)return this._sobraSai();this._sheet!=="import"&&await this._importDaqui();let o=this._form.step==="review";this._setForm({step:"loading",error:null,loadingText:"Preparando as fotos\u2026",prevStep:o?"review":"pick"});let i=[];for(let r of a)if(t(r)){let{files:l}=await Ao([r]);l[0]&&i.push({mime:"application/pdf",data:l[0].data,url:"",pdf:!0,nome:l[0].nome})}else i.push(await cs(r));this._readImages(i,o)}async _onIcsFile(e){let t=e.target.files&&e.target.files[0];if(e.target.value="",!t)return;let a;try{a=Kr(await t.text())}catch{a=[]}if(!a.length){this._showToast("N\xE3o encontrei eventos nesse arquivo .ics");return}this._sheet!=="import"&&await this._openImport("pick"),this._setForm({step:"review",items:a.map(o=>({...o,on:!0})),provider:"ics",fileName:t.name,note:null,error:null})}_readImages(e,t){if(this._sheet!=="import"||!e.length)return;t||this._passoEntra();let a=t?[...this._form.images||[],...e]:(this._releaseImages(),e);this._setForm({step:"loading",images:a,prevStep:t?"review":"pick",loadingText:e.some(o=>o.pdf)?"Lendo o PDF com IA\u2026":e.length>1?`Lendo ${e.length} fotos com IA\u2026`:"Lendo a foto com IA\u2026"}),this._runExtract({images:e,appending:t})}async _runExtract({text:e,images:t,appending:a=!1}){let o=this._importToken=Date.now(),i=()=>o===this._importToken&&this._sheet==="import",r=a?this._form.items||[]:[];try{let l=this._form.tipo||null,c=await this.api.extract({text:e,images:t?t.map(({data:h,mime:p})=>({data:h,mime:p})):void 0,...l?{tipo:l}:{}});if(!i())return;if(l)return this._preencheLido(l,c.item,!!e);let d=c.events||[];if(!d.length){let h=e?"N\xE3o encontrei eventos com data nessa mensagem.":"N\xE3o encontrei eventos com data nessa foto. Tente mais de perto e com boa luz.";a?this._setForm({step:"review",note:h}):this._setForm({step:e?"text":"pick",error:h});return}this._haptic("success"),this._setForm({step:"review",items:[...r,...d.map(h=>({...h,on:!0}))],provider:c.provider||null,note:null,error:null})}catch(l){if(!i())return;if(this._form.tipo&&!e)return this._voltarAoPai(),this._showToast(l.message||"Algo deu errado");a?this._setForm({step:"review",note:l.message||"Algo deu errado"}):this._setForm({step:e?"text":"pick",error:l.message||"Algo deu errado"})}}_readText(){let e=(this._form.text||"").trim();if(!e)return this._focusSheetText();if(!this._ai.ready){this._setForm({error:"Para ler mensagens, configure uma IA no Home Assistant (veja em Mais \u203A Configura\xE7\xF5es \u203A Integra\xE7\xF5es)."});return}this._setForm({step:"loading",error:null,note:null,prevStep:"text",loadingText:this._form.tipo?"Lendo a mensagem com IA\u2026":"Procurando eventos com IA\u2026"}),this._runExtract({text:e})}_clipOk(){return!!(navigator.clipboard&&navigator.clipboard.readText)&&!this._clipFailed}async _pasteClipboard(){let e="";try{e=await navigator.clipboard.readText()}catch{this._clipFailed=!0,this._focusSheetText(),this._showToast("Este aparelho n\xE3o deixa o app ler o que foi copiado. Toque e segure no campo e escolha Colar."),this.requestUpdate();return}if(!e){this._focusSheetText(),this._showToast("N\xE3o h\xE1 nada copiado.");return}this._setForm({text:e,error:null})}_setItem(e,t){let a=this._form.items.slice();a[e]={...a[e],...t},this._setForm({items:a})}_itemEvent(e){let t=o=>{let[i,r]=o.split(":").map(Number),l=Math.min(1439,i*60+r+60);return`${String(Math.floor(l/60)).padStart(2,"0")}:${String(l%60).padStart(2,"0")}`},a={daily:"DAILY",weekly:"WEEKLY",monthly:"MONTHLY",yearly:"YEARLY"}[e.repeat]||"";return this._eventFromForm({title:e.title,date:e.date,endDate:e.end_date||"",allDay:!e.start,start:e.start,end:e.end||(e.start?t(e.start):""),repeat:e.rrule?Zt(e.rrule):a,rrule:e.rrule||"",location:e.location,notes:e.notes})}async _importAdd(){let e=this._form,t=e.items.filter(r=>r.on&&(r.title||"").trim()),a=this._cal(e.target);if(!t.length||!a)return;this._setForm({adding:!0});let o=0,i=null;for(let r of t)try{let l=this._itemEvent(r);await this.api.createEvent(e.target,l),o++,(!i||l.start<i)&&(i=l.start)}catch(l){this._showToast(`\u201C${Z(r.title,24)}\u201D: ${l.message}`)}this._sheet==="import"&&this._setForm({adding:!1}),o&&this._done(`${K(o,"evento adicionado","eventos adicionados")} ${this._emCal(a,20)}`,e.target,i)}_camEntry(e){if(!this._janela)try{let t=history.state||{};if(e&&t.rvOver){let{rvOver:a,...o}=t;history.replaceState({...o,rvCam:!0},"")}else history.pushState({...t,rvCam:!0},"")}catch{}}async _openCamera(e={}){let t=navigator.mediaDevices,a=!!e.chat,o=!a&&!!(this._form&&this._form.step==="review");if(!t||!t.getUserMedia){this._cam={status:"error",shots:[],chat:a,appending:o,flash:0,error:window.isSecureContext===!1?"Aqui, a c\xE2mera s\xF3 funciona num endere\xE7o seguro (https), como o do Home Assistant Cloud ou o seu endere\xE7o externo. Neste endere\xE7o (http), escolha uma foto: tire na hora pela c\xE2mera do celular e depois escolha.":"Este navegador n\xE3o deixa o app usar a c\xE2mera. Escolha uma foto: d\xE1 para tirar na hora pela c\xE2mera do celular e depois escolher."},this._camEntry(a);return}this._cam={status:"starting",shots:[],torch:!1,torchOk:!1,appending:o,chat:a,flash:0},this._camEntry(a);try{let i=await t.getUserMedia({audio:!1,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1440}}});if(!this._cam){i.getTracks().forEach(d=>d.stop());return}this._stream=i;let r=i.getVideoTracks()[0],l=r&&r.getCapabilities?r.getCapabilities():{};this._cam={...this._cam,status:"live",torchOk:!!l.torch},await this.updateComplete;let c=this.renderRoot.querySelector(".cam video");c&&(c.srcObject=i,c.play().catch(()=>{}))}catch(i){if(!this._cam)return;let r=i&&(i.name==="NotAllowedError"||i.name==="SecurityError");this._cam={...this._cam,status:"error",error:r?"Sem permiss\xE3o para usar a c\xE2mera. Libere a c\xE2mera para o app do Home Assistant nas configura\xE7\xF5es do celular, ou escolha uma foto.":"N\xE3o consegui abrir a c\xE2mera. Voc\xEA pode escolher uma foto da galeria."}}}_stopStream(){this._stream&&this._stream.getTracks().forEach(e=>e.stop()),this._stream=null}_closeCamera(e=!1){if(this._cam){if(this._stopStream(),!this._cam.used)for(let t of this._cam.shots||[])URL.revokeObjectURL(t.url);this._cam=null,e||this._popEntry("rvCam")}}async _toggleTorch(){let e=this._stream&&this._stream.getVideoTracks()[0];if(!e)return;let t=!this._cam.torch;try{await e.applyConstraints({advanced:[{torch:t}]}),this._cam={...this._cam,torch:t}}catch{this._cam={...this._cam,torchOk:!1}}}async _shoot(){let e=this.renderRoot.querySelector(".cam video");if(!e||!e.videoWidth||!this._cam||this._cam.shots.length>=6)return;let t=1800,a=Math.min(1,t/Math.max(e.videoWidth,e.videoHeight)),o=document.createElement("canvas");o.width=Math.round(e.videoWidth*a),o.height=Math.round(e.videoHeight*a),o.getContext("2d").drawImage(e,0,0,o.width,o.height);let i=await new Promise(l=>o.toBlob(l,"image/jpeg",.86));if(!i||!this._cam)return;let r=await cs(i,t);this._haptic("light"),this._cam={...this._cam,shots:[...this._cam.shots,r],flash:Date.now()}}async _useShots(){if(!this._cam||!this._cam.shots.length)return;let e=this._cam.shots,t=this._cam.appending,a=this._cam.chat;if(this._cam={...this._cam,used:!0},!a&&this._sheet==="form"&&this._form&&this._form.mode==="add"&&(this._janela||history.state&&history.state.rvCam))return this._closeCamera(!0),await this._importDaqui(!0),this._readImages(e,!1);if(!a&&!t&&this._sheet==="import"&&!this._parentSheet&&history.state&&history.state.rvCam&&!history.state.rvStep)return this._closeCamera(!0),this._passoEntra(!0),this._readImages(e,!1);if(this._closeCamera(),this._popping&&await this._popping,a)return this._chatAddShots(e);this._sheet!=="import"&&await this._openImport("pick"),this._readImages(e,t&&this._form.step==="review")}_cameraFallback(){let e=this._cam&&this._cam.appending;if(this._cam&&this._cam.chat)return this._closeCamera(),this._chatAttach("fotos");let t=this._sheet==="form"&&this._form&&this._form.mode==="add"||this._sheet==="import"&&!this._parentSheet;if(!e&&t&&history.state&&history.state.rvCam&&!history.state.rvStep){this._closeCamera(!0);try{history.replaceState({...history.state,rvCam:!1},""),this._sobra=!0}catch{}return this._pickFiles("scan")}this._closeCamera(),e&&this._form&&this._setForm({step:"review"}),this._pickFiles("scan")}async _refreshAi(e=!0){if(!(!e&&Date.now()-this._aiAt<6e4)){this._aiChecking=!0,this.requestUpdate();try{this._ai=await this.api.aiStatus()}catch(t){this._ai={...this._ai,ready:!1,images:!1,reason:t.message}}this._aiAt=Date.now(),this._aiChecking=!1,this.requestUpdate()}}async _chooseAi(e,t="ai_entity"){await this._saveAppPrefs({[t]:e||null}),await this._refreshAi(),this._showToast("IA do app atualizada")}_goAiSettings(){this._closeSheet(),this._go("/config",this._view().name!=="now").then(()=>this.updateComplete.then(()=>{let e=this.renderRoot.querySelector("#leitura-ia");e&&e.scrollIntoView({block:"start",behavior:"smooth"})}))}_openExport(){this._openSheet("export",{cals:this._visible().map(e=>e.id),range:"12m"})}_exportRange(e){let t=X(new Date);return e==="3m"?[t,gt(t,3)]:e==="year"?[gt(t,-12),gt(t,12)]:[t,gt(t,12)]}render(){if(this._donosMemo=null,!this._ready)return n`<div class="root"><div class="app"><main><div class="boot-msg">${this._bootError?n`${E("circle-alert")}<span>Não consegui abrir o CronologIA: ${this._bootError}. Tentando de novo…</span>`:n`<span class="spin">${E("loader-circle")}</span><span>Abrindo a agenda…</span>`}</div></main></div></div>`;let e=this._shownView(),t=this._accent(),a=this._dark,o=`--rv-accent:${t.fill};--rv-accent-ink:${a?t.fill:t.ink};--rv-accent-soft:${wa(t.fill,a?.18:.14)};--rv-accent-faint:${wa(t.fill,a?.08:.07)};--rv-accent-ink-light:${t.ink};`;if(this._janela)return n`<div class="root" style=${o}><div class="app"></div>${this._renderSheet()} ${this._renderToast()} ${this._renderCamera()} ${this._renderFileInputs()}</div>`;let i;return e.name==="calendar"?i=this._renderCalendar():e.name==="graficos"?(!this._grafData&&!this._grafBusy&&!this._grafErr&&this._loadGrafRel("graf"),i=fl(this,E)):e.name==="relatorio"?(!this._relData&&!this._relBusy&&!this._relErr&&this._loadGrafRel("rel"),i=vl(this,E)):e.name==="more"?i=this._renderMore():e.name==="rewards"?i=this._renderRewards():e.name==="routines"?i=this._renderRoutinesTab():i=this._renderNow(),e.name!=="now"&&(this._medsHold=this._choresHold=!1),n`
      <div class="root" style=${o}>
        <div class="app">
          ${!this.env||this.env.topbar?n`<header class="topbar"><div class="title">Cronolog<b>IA</b></div></header>`:u}
          ${this._online?u:n`<div class="offline">${E("wifi-off")}<span>Sem conexão com o CronologIA. Reconectando…</span></div>`}
          ${this._renderSide(e)}
          <main @touchstart=${r=>this._onSwipeStart(r)} @touchend=${r=>this._onSwipeEnd(r)}>${i}</main>
          ${this._renderNav(e)}
        </div>
        ${this._renderSheet()} ${this._renderToast()} ${this._renderCamera()} ${this._renderFileInputs()}
      </div>
    `}_renderFileInputs(){return n`<input id="cr-photos" class="sr" type="file" accept="image/*,application/pdf" ?multiple=${!this._isHaAndroid()} tabindex="-1" aria-hidden="true" @change=${e=>this._onFiles(e)} @cancel=${()=>this._sobraSai()} />
      <input id="cr-scan" class="sr" type="file" accept="image/*" capture="environment" tabindex="-1" aria-hidden="true" @change=${e=>this._onFiles(e)} @cancel=${()=>this._sobraSai()} />
      <input id="cr-ics" class="sr" type="file" accept=".ics,text/calendar" tabindex="-1" aria-hidden="true" @change=${e=>this._onIcsFile(e)} />`}_novoAbre(e){if(e==="evento")this._openForm({});else if(e==="tarefa"){if(!this._todoLists().length)return!1;this._openTodoForm()}else if(Sl.has(e))this._openKindForm({kind:e});else return!1;return!0}_novoPede(e){this._novoQuer=e,this.requestUpdate()}_novoDados(){return this._ready&&!!(this._home||!(this.api&&this.api.subscribeHome))}_novoPasso(){if(this._novoQuer&&this._novoDados()){let t=this._novoQuer;this._novoQuer="",this._novoAbre(t)}let e=this._janela;if(!(!e||this._janelaFase)){if(!Sl.has(e.tipo))return this._janelaFim("fechou",{erro:"tipo"});if(this._novoDados()){if(this._janelaFase="aberta",!this._novoAbre(e.tipo))return this._janelaFim("fechou",{erro:"tipo"});this.updateComplete.then(()=>this._janelaFase==="aberta"&&this._tellJanela("pronto"))}}}_tellJanela(e,t={}){if(window.parent!==window)try{window.parent.postMessage({novo:e,tipo:this._janela.tipo,...t},location.origin)}catch{}}_janelaFim(e,t={}){this._janelaFase!=="fim"&&(this._janelaFase="fim",this._tellJanela(e,t))}_janelaFecha(){let e=this._form||{},t=!!(this._janelaSalvo||e.saving===!0),a=String(e.title||"").trim().slice(0,80);return this._janelaSalvo=!1,this._parentSheet=null,this._passo=!1,this._sobra=!1,this._sair=!1,this._sheet=null,this._form=null,this._janelaFim(t?"salvo":"fechou",t&&a?{nome:a}:{}),Promise.resolve()}_janelaOrdem(e){if(!(window.parent===window||e.source!==window.parent||e.origin!==location.origin)&&!(!e.data||typeof e.data!="object"||e.data.novo!=="fechar")){if(this._janelaFase!=="aberta"||!this._sheet)return this._janelaFim("fechou");if(this._cam)return this._closeCamera();if(this._sair)return this._sairDescartar();this._fechar()}}_addHere(e){return this._naRotinas(e)?this._openKindForm({kind:"rotina"}):this._naPessoas(e)?this._openPessoa():this._naDemeritos(e)?this._openDemeritForm():this._openForm({date:e.name==="calendar"?this._cursor:null})}_addNome(e){return this._naRotinas(e)?"Nova rotina":this._naPessoas(e)?"Nova pessoa ou pet":this._naDemeritos(e)?"Novo dem\xE9rito":"Adicionar"}_naDemeritos(e){return e.name==="more"&&e.tab==="recompensas"}_naPessoas(e){return e.name==="more"&&e.tab==="avisos"}_naRotinas(e){return e.name==="routines"||e.name==="more"&&e.tab==="rotinas"}_renderNav(e){let t=o=>e.name===o,a=(o,i,r,l)=>n`<button class="tab ${t(o)?"on":""}" @click=${()=>this._goTab(i)} aria-label=${r}>${E(l)}<span>${r}</span></button>`;return n`<nav>
      <div class="tabs">
        ${a("now","","Agora","clock-3")} ${a("calendar","/calendario","Calend\xE1rio","calendar-days")}
        <button class="tab fab" @click=${()=>this._addHere(e)} aria-label=${this._addNome(e)}>
          <span class="pill">${E("plus")}</span>
        </button>
        ${a(...this._fourthTab())} ${a("more","/mais","Mais","ellipsis")}
      </div>
    </nav>`}_fourthTab(){return this._scoreOn()?["rewards","/recompensas","Recompensas","trophy"]:["routines","/rotinas","Rotinas","repeat"]}_shownView(){let e=this._view();return e.name==="rewards"&&!this._scoreOn()?{name:"routines"}:e}_renderRoutinesTab(){let e=this._catalogCount();return n`<section class="page more-page routines-tab">
      ${this._renderHead("Rotinas",{text:e?K(e,"cadastro","cadastros"):"Nada cadastrado ainda"})}
      ${this._renderCatalog()}
    </section>`}_marca(e){return n`<button type="button" class="${e} marca" tabindex="-1" aria-label="Ir para o Agora" title="Agora" @click=${()=>this._goTab("")}>${no()}Cronolog<span>IA</span></button>`}_renderSide(e){let t=o=>e.name===o,a=(o,i,r,l)=>n`<button class="side-link" data-caminho=${i||"/"} aria-current=${t(o)?"page":"false"} @click=${()=>this._goTab(i)}>${E(l)}<span>${r}</span></button>`;return n`<aside class="side" aria-label="Navegação">
      ${this._marca("side-brand")}
      <div class="side-nav">
        ${a("now","","Agora","clock-3")}
        ${a("calendar","/calendario","Calend\xE1rio","calendar-days")}
        ${this._scoreOn()?a("routines","/rotinas","Rotinas","repeat"):u}
        ${a(...this._fourthTab())}
        ${a("graficos","/graficos","Gr\xE1ficos","chart-column")}
        ${a("relatorio","/relatorio","Relat\xF3rio","clipboard-list")}
        ${a("more","/mais","Mais","ellipsis")}
      </div>
      ${this._renderSideMonth(e)}
      <div class="side-foot">CronologIA${this._version?` ${this._version}`:""}</div>
    </aside>`}_renderSideMonth(e){let t=new Date(this._now),a=this._sideMonth||this._cursor,o=new Date(a.getFullYear(),a.getMonth(),1),i=this._app("week_start",1),r=yt(o,i),l=H(r,35).getMonth()===o.getMonth()?6:5,c=Array.from({length:l*7},($,_)=>H(r,_)),d=e.name==="calendar"?this._cursor:null,h=this._events(r,H(r,l*7)),p=$=>{this._sideMonth=gt(o,$),this.requestUpdate()},m=o.getMonth()!==t.getMonth()||o.getFullYear()!==t.getFullYear()||!De(this._cursor,t),f=()=>{this._sideMonth=null,this._cursor=X(t),this._scrollWeek=!0,this.requestUpdate()},g=$=>$&&c.some(_=>De(_,$)),v=[this._smFoco,d,t].find(g)||o;return n`<div class="side-month">
      <div class="sm-head">
        <b>${ye(rt[o.getMonth()])}${o.getFullYear()!==t.getFullYear()?` ${o.getFullYear()}`:""}</b>
        ${m?n`<button class="sm-hoje" aria-label="Voltar para hoje" @click=${f}>${E("sun")}<span>Hoje</span></button>`:u}
        <button class="icon-btn mini" aria-label="Mês anterior" @click=${()=>p(-1)}>${E("chevron-left")}</button>
        <button class="icon-btn mini" aria-label="Próximo mês" @click=${()=>p(1)}>${E("chevron-right")}</button>
      </div>
      <div class="sm-grid" role="group" aria-label="Dias de ${rt[o.getMonth()]}" @focusin=${$=>this._smFocou($)}>
        ${[0,1,2,3,4,5,6].map($=>n`<span class="sm-wd">${Ue[($+i)%7].slice(0,1).toUpperCase()}</span>`)}
        ${c.map($=>{let _=ut(h,$),b=this._dayState(_,$,t),S=this._awayDay($),M=[...new Set(_.map(k=>this._colorOfEvent(k).fill))].slice(0,3);return n`<button tabindex=${De($,v)?"0":"-1"} data-dia=${Y($)} class="sm-day ${$.getMonth()!==o.getMonth()?"out":""} ${De($,t)?"today":""} ${d&&De($,d)?"sel":""} ${S?"away":""} ${b}" aria-label="${xe($,t)}${S?" (f\xE9rias)":""}: ${K(_.length,"evento","eventos")}${b==="all-done"?", tudo feito":b==="left"?", algo ficou para tr\xE1s":""}" @click=${()=>{this._sideMonth=null,this._openDay($)}}><span class="num">${$.getDate()}</span><span class="dots">${M.map(k=>n`<i style="background:${k}"></i>`)}</span></button>`})}
      </div>
    </div>`}_smFocou(e){let t=e.target&&e.target.closest?e.target.closest(".sm-day"):null;if(!t||!t.dataset.dia)return;let a=Q(t.dataset.dia);this._smFoco&&De(this._smFoco,a)||(this._smFoco=a,this.requestUpdate())}_renderHead(e,t,a=u,o=!1){let i=this._userName(),r=this._online?null:{text:"Reconectando ao CronologIA\u2026",tone:"off"};return n`<header class="brand-head">
      <div class="head-row"><p class="eyebrow">${this._marca("brand")}${i?n`<span class="sep"> · </span>Olá, ${i}`:""}</p>${this._renderChatBtn()}${this._renderMicBtn()}${this._renderTopActs()}</div>
      ${o?n`<button class="uplink" @click=${()=>this._goMenu()}>${E("chevron-left")}<span>Mais</span></button>`:u}
      ${this._withFullBtn(n`<h1 class="page-title">${Dl[e]?n`<span class="mais-ic page-ic" aria-hidden="true">${E(Dl[e])}</span>`:u}${e}</h1>`)}
      ${r?n`<p class="status"><span class="dot ${r.tone||""}" aria-hidden="true"></span><span>${r.text}</span></p>`:u}
      ${a}
    </header>`}_renderTopActs(){let e=this._view().name==="calendar";return n`<div class="top-acts">
      ${this._renderChatBtn()}${this._renderMicBtn()}
      ${""}
      ${this._fullTopBtn()}
      <button class="btn nova sm" @click=${()=>e?this._openForm({date:this._cursor}):this._addHere(this._view())}>${E("plus")}Adicionar</button>
    </div>`}_fullTopBtn(){return this._view().name!=="now"||!this._cals().length||!this._wide||this._embed||this._fullOn()?u:n`<button class="mic-top full-top" @click=${()=>this._setFull(!0)} aria-label="Tela cheia" title="Tela cheia">${E("maximize")}<span class="top-lbl">Tela cheia</span></button>`}_fullOn(){return!!this._full&&(!!this._wide||!!this._embed)&&this._shownView().name==="now"}_renderAddPainel(e){return n`<button class="full-btn add" @click=${a=>{let o=a.currentTarget.getBoundingClientRect();e("adicionar",{x:Math.round(o.left),y:Math.round(o.top),w:Math.round(o.width),h:Math.round(o.height)})}} aria-haspopup="true" aria-label="Adicionar" title="Adicionar">${E("plus")}<span class="top-lbl">Adicionar</span></button>`}_withFullBtn(e){if(this._view().name!=="now"||!this._cals().length||!this._wide&&!this._embed)return e;let t=this._fullOn();if(this._embed){let o=(d,h)=>this._tellParent(d,h),i=this._conv||{},r=Wt?n`<button class="full-btn conv ${i.aberta?"on":""} ${i.novidade?"novo":""}" aria-pressed=${i.aberta?"true":"false"} @click=${()=>o("conversa")} aria-label="Conversar" title="Conversar">${E("message-circle")}<span class="top-lbl">Conversar</span></button>
            <button class="full-btn" @click=${()=>o("sair")} aria-label="Sair da tela cheia" title="Sair da tela cheia">${E("minimize")}<span class="top-lbl">Sair da tela cheia</span></button>${i.adicionar?this._renderAddPainel(o):u}`:u,l=Wt&&t&&i.pedir?this._renderPedir():u,c=t?this._renderMemoBtn(!!(Wt&&i.aberta),()=>o("conversa")):u;return n`<div class="title-row">${e}${t?this._fullClock():u}${t?this._pnBuscaCampo():u}${l}${c}${r}</div>`}if(!t)return e;let a="Sair da tela cheia";return n`<div class="title-row">${e}${t?this._fullClock():u}${t?this._pnBuscaCampo():u}${t?this._renderMemoBtn():u}<button class="full-btn" @click=${()=>this._setFull(!t)} aria-label=${a} title=${a}>${E(t?"minimize":"maximize")}${t?n`<span class="top-lbl">${a}</span>`:u}</button></div>`}_renderPedir(){let e=this._pedido,t=!!(e&&e.enviando),a=i=>{i=String(i||"").trim().slice(0,300),!(!i||t)&&(this._tellParent("pedir",{texto:i}),this._setPedido({enviando:!0,texto:i}))},o=e&&(e.enviando||e.resposta||e.erro)?n`<div class="pn-resp ${e.erro?"erro":""}" role="status" aria-live="polite">
          <p class="pn-resp-t">${e.enviando?"Pensando\u2026":e.erro||e.resposta}</p>
          ${e.enviando?u:n`<div class="pn-resp-bts">
                ${e.confirmar?n`<button type="button" class="btn outline sm" @click=${()=>a("N\xE3o")}>${E("x")}Não</button><button type="button" class="btn primary sm" @click=${()=>a("Sim")}>${E("check")}Sim</button>`:u}
                <button type="button" class="btn outline sm" @click=${()=>{this._setPedido(null),this._tellParent("conversa")}}>${E("message-circle")}Abrir na Conversa</button>
                <button type="button" class="icon-btn" aria-label="Fechar a resposta" title="Fechar" @click=${()=>this._setPedido(null)}>${E("x")}</button>
              </div>`}
        </div>`:u;return n`<form class="pn-pedir ${t?"ocupado":""}" role="search" @submit=${i=>{i.preventDefault();let r=i.currentTarget.querySelector("input");a(r.value),r.value=""}}>
      ${E("sparkles")}<input type="text" enterkeyhint="send" maxlength="300" autocomplete="off" placeholder="Pedir algo…" aria-label="Pedir algo à IA, sem abrir a Conversa" ?disabled=${t} />
      <button type="submit" class="pn-pedir-bt" aria-label="Enviar" title="Enviar" ?disabled=${t}>${E(t?"loader-circle":"send")}</button>
      ${o}
    </form>`}_setPedido(e){this._pedido=e,clearTimeout(this._pedidoFim),e&&!e.enviando&&!e.confirmar&&(this._pedidoFim=setTimeout(()=>this._pedido=null,4e4))}_setFull(e,t=!1){if(!!this._full===e)return;if(this._haptic("light"),this._full=e,e)try{history.pushState({...history.state||{},rvFull:!0},"")}catch{}else!t&&history.state&&history.state.rvFull&&history.back();let a=document.documentElement;try{window.frameElement&&(a=window.frameElement)}catch{}let o=a.ownerDocument;this._fsDoc!==o&&(this._fsDoc&&this._fsDoc.removeEventListener("fullscreenchange",this._onFsChange),this._fsDoc=o,o.addEventListener("fullscreenchange",this._onFsChange));try{e&&!o.fullscreenElement&&a.requestFullscreen&&a.requestFullscreen().catch(()=>{}),!e&&o.fullscreenElement&&o.exitFullscreen&&o.exitFullscreen().catch(()=>{})}catch{}}_colorOfEvent(e){if(e.gerencia)return Se("ouro");if(e.todo)return Se(Dt);let t=this._cal(e.cal);return t&&t.color||this._accent()}_realEvent(e){return!e.kind&&!e.todo&&!e.gerencia}_dayState(e,t,a){let o=X(a);return X(t)>o||!e.length?"":e.every(i=>this._rowDone(i))?"all-done":X(t)<o?"left":""}_rowDone(e){return e.todo?!!e.todo.done:e.gerencia?!!this._checkOf(e):e.kind?!!(e.kind&&e.kind.kind!=="manutencao"&&this._checkOf(e)):!!this._checkOf(e)}_openAnyDay(e){this._buscaLimpar("qhora"),this._openSheet("anyday",{day:Y(e)})}_renderAnyDaySheet(){let e=new Date(this._now),t=Q(this._form.day),a=ut(this._events(t,H(t,1)),t).filter(l=>l.allDay&&!this._realEvent(l)),o=[...this._byPeriod(a.filter(l=>!this._rowDone(l)),t),...a.filter(l=>this._rowDone(l))],i=a.length-a.filter(l=>!this._rowDone(l)).length,r=o.filter(l=>this._casa("qhora",l.summary,l.kind&&l.kind.who||"",l.todo&&l.todo.listName||"",this._calLabel(this._cal(l.cal)||{})||""));return n`${this._sheetHead("Qualquer hora")}
      <p class="sheet-note top">${ye(xe(t,e))} · ${i} de ${K(a.length,"feita","feitas")}</p>
      ${o.length?this._buscaCampo("qhora","Procurar no Qualquer hora",!r.length,"Nada com isso."):u}
      <div class="any-list">
        ${this._partPickFor(r,t)}
        ${r.length?r.map(l=>this._renderAnyRow(l,t)):o.length?u:n`<p class="empty-line">Nada sem horário neste dia.</p>`}
      </div>`}_markerOf(e,t){let a=e.kind,o=a?a.kind:e.todo?"tarefa":"conta",i=this._rowDone(e),r=this._scorePoints(e),l=X(t)<=X(new Date(this._now)),c={key:e.key,summary:e.summary,points:a&&a.points||0,part:this._partOfEvent(e)},d=null,h=null;if(!(e.movedDone&&!e.movedDone.item)){if(o==="rotina"&&l)d=m=>this._markDone(c,"rotina",m),h=()=>this._undoCheck(c,"rotina");else if(o==="remedio"&&l)d=()=>this._check(c,"remedio"),h=()=>this._undoCheck(c,"remedio");else if(e.todo)d=m=>this._todoDone(e.todo,!0,m),h=()=>this._todoDone(e.todo,!1);else if(o==="manutencao"){let m=(this._ix().maint||[]).find(f=>f.cal===e.cal&&f.uid===e.uid&&f.canMove);m&&(d=f=>this._maintDone(m,f,!0))}}let p=!i&&!!d&&this._pickWho()&&(o==="rotina"||o==="manutencao"||!!e.todo&&r>0);return{kind:o,done:i,pts:c.part&&r?i?c.part.points:Ke(c):r,mark:d,unmark:h,quick:p}}_renderAnyRow(e,t){let a=e.kind,{kind:o,done:i,pts:r,mark:l,unmark:c,quick:d}=this._markerOf(e,t),h=i&&!e.todo&&!e.gerencia&&a?this._checkOf(e):null,p=!!(h&&h.skipped),m=o==="rotina"?this._partOfEvent(e):null,f=h&&h.part?m&&m.done||h.part.frac:!i&&m?m.done:null,g=i&&f==null,v=f!=null?`--f:${Math.round(f*100)}%`:"",$=this._cal(e.cal),_=[a&&a.who,!i&&m?`falta ${Math.round((1-m.done)*100)}%`:"",e.todo?e.todo.listName:$?this._calLabel($):e.gerencia?"GerencIA":""].filter(Boolean).join(" \xB7 ");return n`<div class="chore ${i?"done":""} ${p?"skipped":""}" style=${re(this._colorOfEvent(e),this._dark)}>
      ${l||i&&c?n`<button class="chk ${g?"on":""} ${v?"part":""}" style=${v} aria-label="${i?"Desmarcar":"Marcar"} ${e.summary}" @click=${()=>i?c&&c():l(null)}>${g?E(p?"skip-forward":"check"):u}</button>`:i||v?n`<span class="chk ${g?"on":""} ${v?"part":""}" style=${v} aria-label=${p?"Pulada":v?"Feita em parte":"Feito"}>${g?E(p?"skip-forward":"check"):u}</span>`:n`<span class="chk ro" aria-hidden="true">${E({manutencao:"wrench",conta:"receipt",remedio:"pill",rotina:"spray-can",tarefa:"list-checks"}[o]||"calendar")}</span>`}
      <button class="chore-tx" @click=${()=>this._openEvent(e)}><b>${e.summary}</b><small>${d&&r?n`<span class="pts-inline">+${r}</span> · `:u}${_||{rotina:"Rotina",manutencao:"Manuten\xE7\xE3o",remedio:"Rem\xE9dio",conta:"Conta",tarefa:"Tarefa"}[o]}</small></button>
      ${d?this._renderQuickWho(e.summary,r,b=>l(b)):r?n`<span class="pts ${i?"got":""}">+${r}</span>`:u}
    </div>`}_byPeriod(e,t){let a=new Date(this._now),o=De(t,a)?a:new Date(t.getFullYear(),t.getMonth(),t.getDate(),6);return Ma(e,o,i=>i.kind&&i.kind.period||(i.allDay?"":ht(i.start.getHours())))}_anyTime(e){return!!e.allDay&&(!!e.todo||!!e.kind&&e.kind.kind!=="conta")}_dayHead(e,t,a){let o=new Date(this._now);return n`<button class="day-head ${De(e,o)?"today":""}" @click=${a}>
      <span class="dh-cal" aria-hidden="true"><small>${Ue[e.getDay()].slice(0,3)}</small><b>${e.getDate()}</b></span>
      <span class="dh-label">${xe(e,o)}</span>
      <span class="dh-count">${t}</span>
    </button>`}_renderDayRows(e,t,{grupos:a=!1}={}){let o=p=>(!p.kind||p.kind.kind==="remedio")&&!p.todo&&!p.gerencia,i=(p,m)=>Number(p.allDay)-Number(m.allDay)||p.start-m.start,r=e.filter(o).sort(i),l=e.filter(p=>!o(p)).sort(i),c=l.filter(p=>!this._rowDone(p));l.splice(0,l.length,...this._byPeriod(c,t),...l.filter(p=>this._rowDone(p)));let d=this._awayDay(t)?n`<div class="away-day">${E("plane")}<span>Férias: rotinas, tarefas e manutenção pausadas</span></div>`:u,h=p=>{let m=p.map(f=>this._renderRow(f,t));return a?n`<div class="dia-grupo">${m}</div>`:m};return n`${d}${r.length?h(r):u}${l.length?n`<div class="day-sep ${r.length?"":"first"}">Rotinas, tarefas e lembretes</div>${this._partPickFor(l,t)}${h(l)}`:u}`}_partPickFor(e,t){return e.some(o=>o.kind&&o.kind.kind==="rotina"&&!this._rowDone(o)&&this._markerOf(o,t).mark)?this._renderPartPick():u}_renderRow(e,t,{showCal:a=!0}={}){let o=this._now,i=e.end.getTime()<=o,r=this._cal(e.cal),l;if(e.allDay){let w=ue(e.end,e.start),z=w<=1&&this._anyTime(e)&&e.kind&&Re(e.kind.period);l=z?n`<b class="any">${z.label}</b><small class="per">${E(z.icon)}</small>`:w<=1&&this._anyTime(e)?n`<b class="any">Qualquer</b><small>hora</small>`:n`<b>Dia</b><small>${w>1?`${ue(t,e.start)+1}/${w}`:"todo"}</small>`}else{let w=De(e.start,t),z=De(e.end,t)||e.end.getHours()===0&&e.end.getMinutes()===0&&ue(e.end,t)===1;l=n`<b>${w?ae(e.start):"\u2026"}</b><small>${z?ae(e.end):"segue"}</small>`}let c=e.kind,d=e.todo?e.todo.done:c?c.kind!=="manutencao"&&this._checkOf(e):this._checkOf(e),h=!d&&e.start.getTime()<=o&&e.end.getTime()>o&&!e.allDay,p=!d&&c&&c.kind==="remedio"&&X(e.start)<X(new Date(o)),f=[...c?c.kind==="remedio"?[c.dose,c.who]:c.kind==="conta"&&c.value!=null?[this._money(c.value)]:[c.who]:[],e.location].filter(Boolean).join(" \xB7 "),g=a?r?this._calLabel(r):e.gerencia?"GerencIA":e.todo?`${e.todo.listName} \xB7 ResolvIA`:"":"",v=(c||e.todo)&&this._pickWho()?this._markerOf(e,t):null,$=c&&c.kind==="rotina"?this._partOfEvent(e):null,_=this._scoreOn()&&!d?c&&(c.kind==="rotina"||c.kind==="manutencao")&&c.points>0?c.points:e.todo&&e.todo.points>0?e.todo.points:0:0,b=_&&$?Ke({points:_,part:$}):_,S=!d&&$?`falta ${Math.round((1-$.done)*100)}%`:"",M=e.rrule?nt(e.rrule):c&&c.kind==="rotina"&&c.after?`Volta ${Ce(c.after)} depois de feita`:c&&c.kind==="manutencao"&&c.every?`A cada ${Ce(c.every)}`:"",k=n`<button class="ev-row ${i?"past":""} ${h?"live":""} ${d?"done":""}" style=${re(this._colorOfEvent(e),this._dark)} @click=${()=>this._openEvent(e)}>
      <span class="ev-time">${l}${this._evMark(e,d,$,p)}</span>
      <span class="ev-bar"></span>
      <span class="ev-main"><span class="ev-title">${e.todo?n`<span class="kind-ic">${E("list-checks")}</span>`:this._kindIcon(e)}${e.summary}</span>${f||b||g||S?n`<span class="ev-sub">${[b?n`<span class="pts-inline">+${b}</span>`:"",S,f,g?n`<span class="ev-cal">${g}</span>`:""].filter(w=>w!=="").map((w,z)=>z?n` · ${w}`:w)}</span>`:u}</span>
      ${M&&!(v&&v.quick)?n`<span class="ev-rep" title=${M}>${E("repeat")}</span>`:u}
    </button>`;return v&&v.quick?n`<div class="ev-line">${k}${this._renderQuickWho(e.summary,v.pts,w=>v.mark(w))}</div>`:k}_evMark(e,t,a,o){let i=e.todo?"sq":"",r=t&&t.part?a&&a.done||t.part.frac:!t&&a?a.done:null;if(r!=null){let l=Math.round(r*100),c=t?`Feita em parte (${l}%)`:`Feita em parte: falta ${100-l}%`;return n`<span class="ev-done part" style="--f:${l}%" title=${c} aria-label=${c}></span>`}if(t){let l=t.skipped?e.kind&&e.kind.kind==="remedio"?"Pulado":"Pulada":"";return n`<span class="ev-done ${i} ${t.skipped?"skipped":""}" title=${l||"Feito"} aria-label=${l||"Feito"}>${E(t.skipped?"skip-forward":"check")}</span>`}return o?n`<span class="ev-done missed" title="Não tomado" aria-label="Não tomado">${E("x")}</span>`:u}_renderNow(){let e=new Date(this._now),t=X(e),a=this._events(H(t,-1),H(t,2)).filter(q=>!q.kind&&!q.todo),o=this._store.loading(H(t,-1),H(t,2)),i=this._ix().meds.filter(q=>q.state==="atrasado"),r=ut(a,t),l=q=>q.end-q.start>=12*36e5,c=r.filter(q=>(q.allDay||l(q))&&!this._checkOf(q)),d=r.filter(q=>!q.allDay&&!l(q)),h=d.filter(q=>q.start<=e&&q.end>e&&!this._checkOf(q)).sort((q,te)=>te.start-q.start),p=H(t,1),m=a.filter(q=>!q.allDay&&q.start>e&&q.start<p&&!l(q)&&!this._checkOf(q)).sort((q,te)=>q.start-te.start),f=m[0],g=xo(m),v=this._visible();if(!this._cals().length)return this._renderNoCalendars();let $=r.filter(q=>!this._checkOf(q)),_=d.filter(q=>!this._checkOf(q)),b=_.filter(q=>q.end>e).length,S=this._awayNow()?"de f\xE9rias":r.length?$.length?`${K($.length,"evento","eventos")} hoje${b&&b<_.length?` \xB7 ${b} pela frente`:""}`:"tudo feito hoje":"nada hoje",M=i.length?{text:`${ye(rs(e))} \xB7 ${i.length===1?`${i[0].summary} atrasado`:`${i.length} rem\xE9dios atrasados`}`,tone:"late"}:{text:`${ye(rs(e))} \xB7 ${S}`},k,w=null;if(h.length){w=h[0];let q=h[0],te=this._cal(q.cal);k=this._ticket(q,{label:"Agora",pill:`termina ${jt(q.end-e)}`,when:n`<b>${ae(q.start)}</b> – <b>${ae(q.end)}</b> · ${$a(q.end-q.start)}`,stub:f?n`<span class="tk-next">Depois <b>${ae(f.start)}</b> ${g.map(D=>D.summary).join(", ")}</span>`:n`<span class="dot"></span><span>${[te&&this._calLabel(te),q.location].filter(Boolean).join(" \xB7 ")}</span>`,now:e,live:!0})}else if(g.length>1)w=f,k=this._ticketMany(g,{label:"A seguir",pill:jt(f.start-e),now:e});else if(f){w=f;let q=this._cal(f.cal);k=this._ticket(f,{label:"A seguir",pill:jt(f.start-e),when:n`<b>${ae(f.start)}</b> – ${ae(f.end)} · hoje`,stub:n`<span class="dot"></span><span>${[q&&this._calLabel(q),f.location].filter(Boolean).join(" \xB7 ")}</span>`,now:e})}let z=w&&d.length===1&&d[0]===w||!d.some(q=>q.end>e&&!this._checkOf(q)),O=this._showAllDay||c.length<=3?c:c.slice(0,2),P=n`<div class="now-line"><span>${ae(e)}</span></div>`,y=!1,x=this._ix().meds||[],A=x.length>0&&x.every(q=>q.taken)&&!this._medsHold,C=v.length?u:n`<div class="hint-card">${E("eye-off")}<span>Todos os calendários estão ocultos.</span><button class="text-btn" @click=${()=>this._go("/mais/calendarios")}>${E("eye")}Mostrar</button></div>`,I=n`${A?u:this._renderMedsPanel()} ${this._renderBillsPanel()}`,R=q=>{let te=H(new Date(q.end),q.allDay?-1:0);return q.end-q.start>864e5&&ue(te,t)>=1?` \xB7 at\xE9 ${$e(te,e)}`:""},ee=c.length?n`<div class="allday" aria-label="O dia todo">
          ${O.map(q=>n`<button class="ad-chip" style=${re(this._colorOfEvent(q),this._dark)} @click=${()=>this._openEvent(q)}><span class="dot"></span><span>${q.summary}<small>${R(q)}</small></span></button>`)}
          ${c.length>O.length?n`<button class="ad-chip more" @click=${()=>(this._showAllDay=!0,this.requestUpdate())}>+${c.length-O.length} o dia todo</button>`:u}
        </div>`:u,me=!(z&&!c.length);this._nowShown={now:!!k,day:me};let ge=n`${me?n`<div class="panel agenda">
        ${this._panelHead("calendar-days","accent",`Hoje \xB7 ${$e(e,e)}`)}
        ${ee}
        ${z?k?u:n`<p class="empty-line">${o?"Carregando\u2026":d.length?"Nada mais com hor\xE1rio hoje.":"Nenhum hor\xE1rio marcado hoje."}</p>`:n`${d.length?d.map(q=>{let te=!y&&q.start>e?(y=!0,P):u;return n`${te}${this._renderRow(q,t)}`}):n`<p class="empty-line">${o?"Carregando\u2026":"Nenhum hor\xE1rio marcado hoje."}</p>`}
            ${d.length&&!y&&d[d.length-1].end<=e?P:u}`}
        <button class="add-line" @click=${()=>this._openForm({date:t})}>${E("plus")}Evento hoje</button>
      </div>`:u}`,he={away:this._renderAwayBanner(),search:n`<div class="busca-linha now-busca">${this._renderNowSearch()}<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div> ${C}`,meds:A?u:this._renderMedsPanel(),bills:this._renderBillsPanel(),gavisos:this._fullOn()?u:this._renderGerenciaAvisos(),now:k||u,day:me?ge:u,memoria:this._renderMemoriaPanel(),home:this._renderHomePanel(),todos:this._renderTodosPanel()},le=this._nowOrder(),j=q=>le.filter(te=>q.includes(te)).map(te=>he[te]),B=n`<button class="add-line now-order" @click=${()=>this._openSheet("nowcards")}>${E("sliders-horizontal")}Ordem dos cards</button>`,J=this._fullOn()?this._renderMemoriaPanel(!0):u;this._folhaTem=J!==u;let fe=this._renderPlacarNow(u,!this._embedChat);if(this._fullOn())return this._renderPainel({head:this._renderHead("Hoje",M),events:a,memo:J,top:he.away,placar:fe});if(this._desk){let q=U=>U!=null&&U!==u&&U!=="",te=le.filter(U=>U!=="away"&&U!=="search").flatMap(U=>U==="meds"?[he[U],fe]:[he[U]]).filter(q);le.includes("meds")||te.unshift(...[fe].filter(q));let D=te.length<2;return n`<section class="page now-page">
        ${this._renderHead("Agora",M)}
        ${j(["away","search"])}
        <div class="now-grade ${D?"solo":""}">${te}</div>
        ${B}
      </section>`}return n`<section class="page">
      ${this._renderHead("Agora",M)}
      ${fe}
      ${le.map(q=>he[q])}
      ${B}
    </section>`}_nowKey(){return this._user&&(this._user.person||this._user.name)||""}_nowOrder(){return Rr((this._app("now_order",null)||{})[this._nowKey()])}_saveNowOrder(e){let t={...this._app("now_order",null)||{}};e&&e.join()!==Bt.join()?t[this._nowKey()]=e:delete t[this._nowKey()],this._saveAppPrefs({now_order:Object.keys(t).length?t:null})}_moveNowCard(e,t){let a=this._nowOrder(),o=a.indexOf(e),i=o+t;o<0||i<0||i>=a.length||([a[o],a[i]]=[a[i],a[o]],this._saveNowOrder(a))}_dropNowCard(e,t){let a=this._nowOrder(),o=a.indexOf(e),i=a.indexOf(t);o<0||i<0||o===i||(a.splice(o,1),a.splice(i,0,e),this._saveNowOrder(a))}_cardDragStart(e){if(e.button>0)return;e.preventDefault();let t=e.currentTarget,a=t.closest(".nc-row"),o=[...a.parentElement.querySelectorAll(":scope > .nc-row")],i=o.indexOf(a);if(i<0||o.length<2)return;let r=o.map(p=>p.getBoundingClientRect()),l=r.map(p=>p.top+p.height/2),c={y:e.clientY,target:i};try{t.setPointerCapture(e.pointerId)}catch{}a.classList.add("dragging"),o.forEach((p,m)=>m!==i&&p.classList.add("shifting"));let d=p=>{let m=p.clientY-c.y;a.style.transform=`translateY(${m}px)`;let f=0;for(let g=0;g<o.length;g++)g!==i&&l[g]<l[i]+m&&f++;c.target=f,o.forEach((g,v)=>{if(v===i)return;let $=i<f&&v>i&&v<=f?-1:f<i&&v>=f&&v<i?1:0;g.style.transform=$?`translateY(${r[v+$].top-r[v].top}px)`:""})},h=()=>{t.removeEventListener("pointermove",d),t.removeEventListener("pointerup",h),t.removeEventListener("pointercancel",h),o.forEach(p=>{p.style.transform="",p.classList.remove("dragging","shifting")}),c.target!==i&&this._dropNowCard(a.dataset.card,o[c.target].dataset.card)};t.addEventListener("pointermove",d),t.addEventListener("pointerup",h),t.addEventListener("pointercancel",h)}_renderNowCardsSheet(){let e=this._nowOrder(),t=r=>this._app(r,!1)!==!0,a=this._nowShown||{},o={away:["plane","F\xE9rias",()=>this._renderAwayBanner()===u?"S\xF3 com f\xE9rias marcadas":""],search:["search","Busca",()=>""],meds:["pill","Rem\xE9dios de hoje",()=>this._renderMedsPanel()===u?"Sem nada agora":""],bills:["receipt","Contas do GerencIA",()=>t("gerencia_on")?"Integra\xE7\xE3o desligada":this._renderBillsPanel()===u?"Sem nada agora":""],gavisos:["triangle-alert","Avisos do GerencIA",()=>t("gerencia_on")?"Integra\xE7\xE3o desligada":this._renderGerenciaAvisos()===u?"Sem nada agora":""],now:["clock","Agora ou a seguir",()=>a.now===!1?"Sem nada agora":""],day:["calendar-days","Hoje",()=>a.day===!1?"Nada mais hoje":""],memoria:["notebook-pen","MemorIA",()=>t("memoria_on")?"Integra\xE7\xE3o desligada":this._renderMemoriaPanel()===u?"Sem nada agora":""],home:["spray-can","Rotina da casa",()=>this._renderHomePanel()===u?"Sem nada agora":""],todos:["list-checks","Tarefas do ResolvIA",()=>t("resolvia_on")?"Integra\xE7\xE3o desligada":this._renderTodosPanel()===u?"Sem nada agora":""]},i=e.join()!==Bt.join();return n`${this._sheetHead("Ordem dos cards")}
      <p class="sheet-note top">A ordem da Agora, só para você.</p>
      <ol class="now-cards">
        ${e.map(r=>{let[l,c,d]=o[r],h=d();return n`<li class="row nc-row ${h?"off":""}" data-card=${r}>
            <span class="tile">${E(l)}</span>
            <div class="grow"><div class="label">${c}</div>${h?n`<div class="hint">${h}</div>`:u}</div>
            <button class="icon-btn grip" tabindex="-1" aria-label="Arrastar ${c}" title="Arrastar para mudar a ordem" @pointerdown=${p=>this._cardDragStart(p)} @click=${p=>p.preventDefault()}>${E("grip-vertical")}</button>
          </li>`})}
      </ol>
      ${i?n`<button class="add-line now-reset" @click=${()=>this._saveNowOrder(null)}>${E("rotate-ccw")}Voltar à ordem de sempre</button>`:u}`}_renderNowSearch(){return n`<form class="search-box home-search" role="search" @submit=${e=>{e.preventDefault(),this._toSearch(e.target.q.value.trim())}}>
      ${E("search")}
      <input type="search" name="q" placeholder="Procurar" aria-label="Procurar nos eventos" autocomplete="off" enterkeyhint="search" @input=${e=>{if(!e.target.value.trim())return;let t=e.target.value;e.target.value="",this._toSearch(t)}} />
      <kbd>/</kbd>
    </form>`}_ticket(e,{label:t,pill:a,when:o,stub:i,now:r,live:l=!1}){return n`<button class="hero-ev ticket ${l?"live":""}" style=${re(this._colorOfEvent(e),this._dark)} @click=${()=>this._openEvent(e)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(e,r,l)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${t}</span><span class="tk-pill">${E("clock","sm")}${a}</span></span>
          <span class="hero-title">${e.summary}</span>
          <span class="tk-when">${o}</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-stub">${i}</span>
    </button>`}_ticketMany(e,{label:t,pill:a,now:o}){let i=e[0];return n`<div class="hero-ev ticket many" role="group" aria-label="${t}: ${K(e.length,"compromisso","compromissos")} às ${ae(i.start)}" style=${re(this._colorOfEvent(i),this._dark)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(i,o)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${t}</span><span class="tk-pill">${E("clock","sm")}${a}</span></span>
          <span class="hero-title">${K(e.length,"compromisso","compromissos")}</span>
          <span class="tk-when"><b>${ae(i.start)}</b> · hoje</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-list">
        ${e.map(r=>{let l=this._cal(r.cal);return n`<button class="tk-row" style=${re(this._colorOfEvent(r),this._dark)} @click=${()=>this._openEvent(r)}>
            ${this._kindIcon(r)}<span class="tk-row-tx"><b>${r.summary}</b><small>${[`at\xE9 ${ae(r.end)}`,l&&this._calLabel(l),r.location].filter(Boolean).join(" \xB7 ")}</small></span>${E("chevron-right")}
          </button>`})}
      </span>
    </div>`}_clock(e,t,a=!1){let r=S=>(S.getHours()%12*60+S.getMinutes())/720*2*Math.PI,l=(S,M)=>[40+M*Math.sin(S),40-M*Math.cos(S)],c=(S,M,k)=>{let w=M-S;for(;w<=0;)w+=2*Math.PI;if(w=Math.max(w,.42),w>=2*Math.PI-.01)return`M 40 ${40-k} A ${k} ${k} 0 1 1 ${39.99} ${40-k}`;let[z,O]=l(S,k),[P,y]=l(S+w,k);return`M ${z.toFixed(2)} ${O.toFixed(2)} A ${k} ${k} 0 ${w>Math.PI?1:0} 1 ${P.toFixed(2)} ${y.toFixed(2)}`},d=Array.from({length:12},(S,M)=>{let k=M/12*2*Math.PI,[w,z]=l(k,M%3?27:24),[O,P]=l(k,29);return Ls(w,z,O,P,M%3?"tick":"tick major")}),h="",p="",m=t;if(e){let S=e.end-e.start>=432e5;h=S?c(0,2*Math.PI,34):c(r(e.start),r(e.end),34),a&&!S&&(p=c(r(e.start),r(t),34)),m=a?t:e.start}let f=r(m),g=m.getMinutes()/60*2*Math.PI,[v,$]=l(f,15),[_,b]=l(g,23);return n`<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle class="dial" cx="40" cy="40" r="30"></circle>
      ${d}
      ${h?zl(h,a?"span faint":"span"):u}
      ${p?zl(p,"span"):u}
      ${Ls(40,40,v,$,"hand hour")}
      ${Ls(40,40,_,b,"hand min")}
      <circle class="pin" cx="40" cy="40" r="3"></circle>
    </svg>`}_renderNoCalendars(){return n`<section class="page">
      ${this._renderHead("Agora",{text:"Nenhum calend\xE1rio no Home Assistant",tone:"off"})}
      <div class="panel"><div class="empty"><div class="em-icon">${E("calendar-plus")}</div><h3>Comece um calendário</h3><p>O CronologIA mostra os calendários do Home Assistant: um calendário local, o Google Agenda, o Outlook, feriados… Adicione um deles no Home Assistant e ele aparece aqui sozinho.</p></div></div>
      ${this._renderAddCalendars()}
    </section>`}_renderCalendar(){let e=new Date(this._now),t=this._cursor,a=this._mode,o=this._app("week_start",1),i,r,l;if(a==="mes"||a==="lista")i=`${ye(rt[t.getMonth()])}${t.getFullYear()!==e.getFullYear()?` ${t.getFullYear()}`:""}`,r=()=>this._cursor=a==="lista"?H(t,-30):gt(t,-1),l=()=>this._cursor=a==="lista"?H(t,30):gt(t,1);else if(a==="semana"||a==="3dias"){let p=a==="3dias"?3:7,m=a==="3dias"?t:yt(t,o),f=H(m,p-1);i=m.getMonth()===f.getMonth()?`${m.getDate()}\u2013${f.getDate()} ${rt[f.getMonth()].slice(0,3)}`:`${m.getDate()} ${rt[m.getMonth()].slice(0,3)} \u2013 ${f.getDate()} ${rt[f.getMonth()].slice(0,3)}`,r=()=>this._cursor=H(t,-p),l=()=>this._cursor=H(t,p)}else i=xe(t,e),r=()=>this._cursor=H(t,-1),l=()=>this._cursor=H(t,1);let c=[["mes","M\xEAs","layout-grid"],["semana","Semana","calendar-range"],["3dias","3 dias","columns-3"],["dia","Dia","calendar"],["lista","Lista","list"]],d;a==="semana"?d=this._renderTimeGrid(yt(t,o),7):a==="3dias"?d=this._renderTimeGrid(t,3):a==="dia"?d=this._renderTimeGrid(t,1):a==="lista"?d=this._renderList():d=this._renderMonth();let h=a==="mes"?t.getMonth()===e.getMonth()&&t.getFullYear()===e.getFullYear()&&De(t,e):De(t,e);return n`<section class="page cal-page">
      ${this._renderHead("Calend\xE1rio",null)}
      <div class="cal-top">
        <div class="cal-mes-box">
          <h2 class="cal-mes">${i}</h2>
        </div>
        <div class="cal-nav">
          <button class="icon-btn" aria-label="Anterior" @click=${()=>{r(),this._scrollWeek=!0}}>${E("chevron-left")}</button>
          <button class="icon-btn" aria-label="Próximo" @click=${()=>{l(),this._scrollWeek=!0}}>${E("chevron-right")}</button>
        </div>
      </div>
      <div class="cal-tools">
        <div class="seg compact cal-modo" role="tablist" aria-label="Modo">
          ${c.map(([p,m,f])=>n`<button class=${a===p?"on":""} role="tab" aria-selected=${a===p?"true":"false"} @click=${()=>this._setMode(p)}>${E(f)}<span>${m}</span></button>`)}
        </div>
        <button class="pick ${h?"on":""}" @click=${()=>{this._cursor=X(new Date),this._scrollWeek=!0}}>${E("sun")}<span>Hoje</span></button>
      </div>
      ${d}
    </section>`}_renderMonth(){let e=new Date(this._now),t=this._cursor,a=this._app("week_start",1),o=new Date(t.getFullYear(),t.getMonth(),1),i=yt(o,a),r=H(i,42),l=this._events(i,r),c=[];for(let f=0;f<42;f++){let g=H(i,f),v=ut(l,g);c.push({d:g,list:v})}let d=c[35].d.getMonth()!==t.getMonth()?5:6,h=ut(l,t),p=h.filter(f=>this._casa("mesdia",f.summary,f.location||"",f.kind&&f.kind.who||"",f.todo&&f.todo.listName||"")),m={x:0,y:0};return n`
      <div class="month" @touchstart=${f=>(m.x=f.touches[0].clientX,m.y=f.touches[0].clientY)} @touchend=${f=>{let g=f.changedTouches[0].clientX-m.x,v=f.changedTouches[0].clientY-m.y;Math.abs(g)>60&&Math.abs(v)<50&&(this._cursor=gt(t,g<0?1:-1))}}>
        <div class="wd">${[0,1,2,3,4,5,6].map(f=>n`<span>${Ue[(f+a)%7].slice(0,1).toUpperCase()}</span>`)}</div>
        <div class="cells">
          ${c.slice(0,d*7).map(({d:f,list:g})=>{let v=f.getMonth()!==t.getMonth(),$=[...new Set(g.map(b=>this._colorOfEvent(b).fill))].slice(0,4),_=this._dayState(g,f,e);return n`<button class="cell ${v?"out":""} ${De(f,e)?"today":""} ${De(f,t)?"sel":""} ${this._awayDay(f)?"away":""} ${_}" @click=${()=>this._cursor=f} aria-label="${xe(f,e)}${this._awayDay(f)?" (f\xE9rias)":""}: ${K(g.length,"evento","eventos")}${_==="all-done"?", tudo feito":_==="left"?", algo ficou para tr\xE1s":""}">
              <span class="num">${f.getDate()}</span>
              <span class="dots">${$.map(b=>n`<i style="background:${b}"></i>`)}${g.length>4?n`<b>+</b>`:u}</span>
            </button>`})}
        </div>
      </div>
      ${""}
      ${h.length?n`<div class="day-busca">${this._buscaCampo("mesdia","Procurar neste dia",!p.length,"Nada com isso.")}</div>`:u}
      <div class="panel agenda day-panel">
        <div class="day-title ${De(t,e)?"today":""}">
          <span class="dh-cal" aria-hidden="true"><small>${Ue[t.getDay()].slice(0,3)}</small><b>${t.getDate()}</b></span>
          <span class="dt-label">${xe(t,e)}</span>
          <button class="text-btn" @click=${()=>this._openForm({date:t})}>${E("plus")}Evento</button>
        </div>
        ${p.length?n`<div class="mes-linhas">${this._renderDayRows(p,t,{grupos:!0})}</div>`:h.length?u:n`<p class="empty-line">${this._store.loading(i,r)?"Carregando\u2026":"Nada marcado."}</p>`}
      </div>
    `}_renderTimeGrid(e,t){let a=new Date(this._now),o=Array.from({length:t},(b,S)=>H(e,S)),i=this._events(o[0],H(o[t-1],1)),r=Array.from({length:24},(b,S)=>S),l=this._app("week_start",1),c=b=>b.allDay&&!this._realEvent(b),d=b=>!c(b)&&(b.allDay||b.end-b.start>=12*36e5),h=o.map(b=>ut(i,b).filter(d)),p=Math.max(0,...h.map(b=>b.length)),m=o.map(b=>ut(i,b).filter(c)),f={fill:this._dark?"#4fd18f":"#1f9d63",ink:"#167a4b"},g=(b,S)=>{let M=S.filter(k=>this._rowDone(k)).length;return{done:M,total:S.length,all:M===S.length}},v=t>1?o:Array.from({length:7},(b,S)=>H(yt(this._cursor,l),S)),$=t>1?i:this._events(v[0],H(v[6],1)),_=b=>{let S=this._dayState(ut($,b),b,a);return n`<button class="ws-day ${De(b,a)?"today":""} ${De(b,this._cursor)?"sel":""} ${S}" @click=${()=>this._cursor=b} aria-label="${xe(b,a)}${S==="all-done"?", tudo feito":S==="left"?", algo ficou para tr\xE1s":""}">
        <span>${Ue[b.getDay()]}</span><b>${b.getDate()}</b>
      </button>`};return n`
      ${t>1?n`<div class="week-strip" style="--n:${t}">${v.map(_)}</div>`:n`<div class="week-strip day-strip">${v.map(_)}</div>`}
      ${m.some(b=>b.length)?t===1?(()=>{let b=g(o[0],m[0]);return n`<button class="any-bar ${b.all?"all":""}" @click=${()=>this._openAnyDay(o[0])}>
                ${E(b.all?"circle-check":"list-checks")}<span>Qualquer hora</span><b>${b.done}/${b.total}</b>${E("chevron-right")}
              </button>`})():n`<div class="tgrid-any" style="--n:${t}">
              <span class="tg-label any-ic" title="Qualquer hora">${E("list-checks")}</span>
              ${m.map((b,S)=>{if(!b.length)return n`<span></span>`;let M=g(o[S],b);return n`<button class="tg-any ${M.all?"all":""}" aria-label="Qualquer hora, ${xe(o[S],a)}: ${M.done} de ${M.total} feitas" @click=${()=>this._openAnyDay(o[S])}>${M.done}/${M.total}</button>`})}
            </div>`:u}
      ${p?n`<div class="tgrid-allday" style="--n:${t}">
            <span class="tg-label">dia todo</span>
            ${h.map(b=>n`<div class="tg-adcol">${b.slice(0,3).map(S=>n`<button class="tg-ad ${this._checkOf(S)?"done":""}" style=${re(this._checkOf(S)?f:this._colorOfEvent(S),this._dark)} @click=${()=>this._openEvent(S)}>${S.summary}</button>`)}${b.length>3?n`<span class="tg-admore">+${b.length-3}</span>`:u}</div>`)}
          </div>`:u}
      <div class="tgrid-scroll">
        <div class="tgrid ${t===1?"one":t===3?"three":"week"}" style="--n:${t};--hh:${Pt}px">
          <div class="tg-hours">${r.map(b=>n`<span style="top:${b*Pt}px">${b?`${String(b).padStart(2,"0")}h`:""}</span>`)}</div>
          ${o.map(b=>{let S=Yr(ut(i,b).filter(w=>!d(w)),b),M=De(b,a),k=(a.getHours()+a.getMinutes()/60)*Pt;return n`<div class="tg-col ${M?"today":""}" @click=${w=>{if(w.target!==w.currentTarget)return;let z=w.offsetY;this._openForm({date:b,hour:Math.max(0,Math.min(23,Math.floor(z/Pt)))})}}>
              ${S.map(({event:w,top:z,height:O,lane:P,lanes:y})=>{let x=Math.max(O*Pt-2,Pt/2-2),A=!!(w.kind&&w.kind.kind==="remedio"),C=!!this._checkOf(w);return n`<button class="tg-ev ${x<34?"short":""} ${A?"med":""} ${C?"done":""}" style="${re(C?f:this._colorOfEvent(w),this._dark)}top:${z*Pt}px;height:${x}px;left:calc(${P/y*100}% + 1px);width:calc(${100/y}% - 2px)" @click=${()=>this._openEvent(w)}>
                  <b>${A?E(C?"check":"pill"):C?"\u2713 ":""}${w.summary}</b>${x>=34?n`<small>${ae(w.start)}${t===1&&w.location?` \xB7 ${w.location}`:""}${t===1&&A&&w.kind.dose?` \xB7 ${w.kind.dose}`:""}</small>`:u}
                </button>`})}
              ${M?n`<i class="tg-now" style="top:${k}px"></i>`:u}
            </div>`})}
        </div>
      </div>
    `}_renderList(){let e=new Date(this._now),t=this._query.trim(),a=ss(t),o,i;a?{start:o,end:i}=$l(e):(o=this._cursor,i=H(this._cursor,30));let r=this._events(o,i);a&&(r=r.filter(p=>ss(`${p.summary} ${p.location} ${p.description}`).includes(a)));let l=new Map,c=(p,m)=>{let f=Y(p);l.has(f)||l.set(f,{d:p,list:[]}),l.get(f).list.push(m)};for(let p of r){let m=X(p.start<o?o:p.start);if(c(m,wo(p,m)),a)continue;let f=p.allDay?H(X(new Date(p.end)),-1):X(new Date(p.end-1));for(let g=H(m,1);g<=f&&g<i;g=H(g,1))c(g,wo(p,g))}let d=[...l.values()].sort((p,m)=>p.d-m.d),h=this._store.loading(o,i);return n`
      <label class="search-box">
        ${E("search")}
        <input type="search" data-q="buscar" placeholder="Procurar" .value=${this._query} @input=${p=>this._query=p.target.value} enterkeyhint="search" aria-label="Procurar em todos os eventos" />
        ${this._query?n`<button class="icon-btn" style="width:40px;height:40px" @click=${()=>this._query=""} aria-label="Limpar">${E("x")}</button>`:u}
      </label>
      ${a?n`<p class="page-sub" style="margin-top:0">${h?"Buscando\u2026":K(r.length,"evento encontrado","eventos encontrados")} · ${wl}</p>`:u}
      ${d.length?n`<div class="panel agenda lista">
            ${d.map(({d:p,list:m})=>n`<div class="ag-dia">${this._dayHead(p,m.length,()=>this._openDay(p,"dia"))}${this._renderDayRows(m,p)}</div>`)}
          </div>`:n`<div class="panel"><div class="empty"><div class="em-icon">${E(a?"search":"calendar-check")}</div><h3>${a?"Nada encontrado":h?"Carregando\u2026":"Nada marcado"}</h3><p>${a?`Nenhum evento com \u201C${Z(t,30)}\u201D.`:"Nenhum evento nos pr\xF3ximos 30 dias."}</p></div></div>`}
    `}_renderCalendarsTab(e=u){let t=this._cals(),a=t.filter(d=>this._casa("cals",d.name,d.origName||"",this._donosCal().get(d.id)||"",d.group||"",d.id)),o=[];for(let d of a){let h=o.find(p=>p.label===d.group);h||o.push(h={label:d.group,list:[],off:[]}),(d.hidden?h.off:h.list).push(d)}let i=this._store?this._store.errors():new Map,r=this._writable(),l=this._defaultCal(),c=d=>n`<div class="row cal-row ${d.hidden?"off":""}" style=${re(d.color,this._dark)}>
      <button class="tile" @click=${()=>this._openCalSheet(d)} aria-label="Personalizar ${d.name}">${E(d.icon)}</button>
      <button class="grow" style="text-align:left" @click=${()=>this._openCalSheet(d)}>
        <div class="label">${d.name}</div>
        <div class="hint">${[this._donosCal().get(d.id)?`de ${this._donosCal().get(d.id)}`:"",d.device,i.get(d.id)?"n\xE3o carregou":d.unavailable?"indispon\xEDvel":d.canCreate?d.canUpdate?"cria e edita":"cria eventos":"s\xF3 leitura"].filter(Boolean).join(" \xB7 ")}</div>
      </button>
      <span class="abre-sep" aria-hidden="true"></span><label class="switch"><input type="checkbox" switch role="switch" .checked=${eo(!d.hidden)} @change=${h=>this._saveCalPrefs(d.id,{hidden:h.target.checked?null:!0})} aria-label="Mostrar ${d.name}" /><span class="track"></span></label>
    </div>`;return n`
      ${t.length?this._buscaCampo("cals","Procurar nos calend\xE1rios",!a.length,"Nenhum calend\xE1rio com isso.",e):u}
      ${o.map(d=>n`<div class="panel">
          ${this._secHead("calendar-days",d.label)}
          ${ve(d.list,h=>h.id,c)}
          ${d.off.length?n`<div class="cal-ocultos">${Ut(this,`cals:${d.label}`,"Ocultos",d.off.length,()=>ve(d.off,h=>h.id,c))}</div>`:u}
        </div>`)}
      <div class="panel" id="novos-eventos">
        ${this._secHead("calendar-plus","Novos eventos")}
        ${r.length?n`<label class="field" style="margin:4px 0 14px">
              <span class="flabel">Calendário padrão</span>
              <select class="select" @change=${d=>this._saveAppPrefs({default_calendar:d.target.value})}>
                ${r.map(d=>n`<option value=${d.id} ?selected=${d.id===l}>${this._calLabel(d)}</option>`)}
              </select>
            </label>`:n`<div class="row"><div class="hint" style="white-space:normal">Nenhum calendário aceita eventos novos.</div></div>`}
      </div>
      ${this._renderAddCalendars()}
    `}_renderAddCalendars(){let e=this._isAdmin(),t=(o,i,r,l)=>n`<button class="row" @click=${l}>
      <span class="tile" style=${re(this._accent(),this._dark)}>${E(o)}</span>
      <span class="grow"><div class="label">${i}</div><div class="hint" style="white-space:normal">${r}</div></span>
      ${E("chevron-right")}
    </button>`,a=o=>()=>e?this._openInHA(`/config/integrations/dashboard/add?domain=${o}`):this._showToast("Pe\xE7a para um administrador do Home Assistant adicionar.");return n`<div class="panel">
      ${this._secHead("plus","Adicionar calend\xE1rios")}
      ${t("calendar-plus","Calend\xE1rio local","Fica no pr\xF3prio Home Assistant e aceita tudo: criar, editar, repetir.",a("local_calendar"))}
      ${t("calendar-days","Google Agenda","Integra\xE7\xE3o oficial do Home Assistant. Atualiza a cada 15 minutos.",a("google"))}
      ${t("briefcase","Outlook / Microsoft 365","Pelo MS365 Calendar (HACS) ou por um link .ics. Toque para ver como.",()=>this._openSheet("outlook",{}))}
      ${t("link","Link .ics (calend\xE1rio remoto)","Qualquer agenda publicada por link. S\xF3 leitura, atualiza uma vez por dia.",a("remote_calendar"))}
      ${t("party-popper","Feriados","Feriados nacionais e do seu estado.",a("holiday"))}
    </div>`}_openCalSheet(e){this._openSheet("calendar",{id:e.id,name:e.colorId||e.name!==e.origName?e.name:"",color:e.colorId,hidden:e.hidden,dono:this._donosCal().get(e.id)||""})}async _saveCalSheet(){let e=this._form,t=this._cal(e.id);if(!t)return;let a=(e.name||"").trim();await this._saveCalPrefs(e.id,{name:a&&a!==t.origName?a:null,color:e.color||null,hidden:e.hidden?!0:null});let o=this._donosCal().get(e.id)||"";if(t.canCreate&&F(e.dono||"")!==F(o)){let i={...this._app("people",null)||{}},r=l=>Object.keys(i).find(c=>F(c)===F(l))||l;o&&(i[r(o)]={...i[r(o)]||{},cal:!1}),e.dono&&(i[r(e.dono)]={...i[r(e.dono)]||{},cal:e.id}),await this._saveAppPrefs({people:i})}this._closeSheet(),this._showToast("Calend\xE1rio salvo")}_renderMenu(){return n`<section class="page more-menu">
      ${this._renderHead("Mais",null)}
      <ul class="panel menu-list" aria-label="Mais">
        ${Do.filter(([e])=>(e!=="rotinas"||this._scoreOn()&&!this._desk)&&!((e==="graficos"||e==="relatorio")&&this._desk)).map(([e,t,a,o,i])=>n`<li>
            <button class="menu-row" data-k=${e} @click=${()=>this._go(t)}>
              <span class="mais-ic" aria-hidden="true">${E(o)}</span><span class="mb"><b>${a}</b><span>${i}</span></span>${E("chevron-right")}
            </button>
          </li>`)}
      </ul>
      ${this._renderFoot()}
    </section>`}_relQuery(){let e=this._relFiltro||Is(),t=new URLSearchParams;t.set("periodo",e.periodo||"mes"),e.periodo==="outro"&&(e.inicio&&t.set("inicio",e.inicio),e.fim&&t.set("fim",e.fim)),e.cal&&t.set("cal",e.cal);let a=this._accent?this._accent():null;return a&&a.fill&&t.set("cor",a.fill),t.toString()}async _loadGrafRel(e,t=!1){if(!this.api||!this.api.reportData)return;let a=e==="graf",o=new URLSearchParams;a&&(o.set("periodo",this._grafPeriodo||"30d"),this._grafCal&&o.set("cal",this._grafCal));let i=a?o.toString():this._relQuery(),r=a?"_grafKey":"_relKey",l=a?"_grafBusy":"_relBusy",c=a?"_grafData":"_relData",d=a?"_grafErr":"_relErr";if(!(!t&&this[r]===i&&(this[c]||this[l]))){this[r]=i,this[l]=!0,this[d]="",this.requestUpdate();try{let h=await this.api.reportData(i);if(this[r]!==i)return;this[c]=h}catch(h){if(this[r]!==i)return;this[d]=`N\xE3o consegui carregar: ${h.message}`}finally{this[r]===i&&(this[l]=!1,this.requestUpdate())}}}_renderFoot(){return n`<p class="foot"><b>CronologIA</b><br />v${this._version} · Agenda da família, remédios, rotinas e placar.</p>`}_renderMore(){let e=this._view();if(e.tab==="menu")return this._renderMenu();let t=e.tab,a,o=null,i=e.config&&this._buscando("config"),r=()=>n`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderCorreriaPanel()} ${this._renderAiPanel()} ${this._aiOn()&&this.api.memoriaIa?this._renderMemoriaIa():u} ${this._aiOn()&&this.api.voiceStatus?this._renderVoicePanel():u} ${this._aiOn()?this._renderUsage():u} ${this._renderSensorsPanel()}`;if(i||e.config&&this._cfgTodas)a=n`${r()} ${this._renderDataPanel()} ${this._renderAppearance()} ${this._renderOptions()}`;else if(e.config)t==="integracoes"?a=n`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderCorreriaPanel()} ${this._renderAiPanel()} ${this._aiOn()&&this.api.memoriaIa?this._renderMemoriaIa():u} ${this._aiOn()&&this.api.voiceStatus?this._renderVoicePanel():u} ${this._aiOn()?this._renderUsage():u} ${this._renderSensorsPanel()}`:t==="dados"?a=this._renderDataPanel():t==="aparencia"?a=this._renderAppearance():a=this._renderOptions();else if(t==="rotinas"){a=this._renderCatalog();let d=this._catalogCount();o={text:d?`${K(d,"cadastro","cadastros")}`:"Nada cadastrado ainda"}}else if(t==="recompensas")a=this._renderRewardsMais(n`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`);else if(t==="avisos")a=n`${this._renderAlertsPanel("pessoas")} ${this._renderAwayOptions("tela")}`;else if(t==="sobre")a=cl({app:"CronologIA",version:this._version});else{a=this._renderCalendarsTab(n`<button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button>`);let d=this._cals(),h=d.filter(p=>p.canCreate).length;o={text:d.length?`${K(d.length,"calend\xE1rio","calend\xE1rios")} \xB7 ${h?K(h,"com edi\xE7\xE3o","com edi\xE7\xE3o"):"s\xF3 leitura"}`:"Nenhum calend\xE1rio ainda"}}let l=t==="sobre"||t==="rotinas"||t==="calendarios"||t==="recompensas"?u:n`<div class="dobrar-linha"><button type="button" class="dobrar-tudo" data-cabecas=".panel.dobra > .fold-head" data-escopo=".page" data-min="1" hidden></button></div>`;if(!e.config)return n`<section class="page more-page">${this._renderHead(Es(e),o,u,!0)} ${l} ${a}</section>`;let c=d=>{d!==t&&(this._haptic("light"),this._go(Ea({name:"more",tab:d,config:!0}),!0))};return n`<section class="page more-page config-page">
      ${this._renderHead("Configura\xE7\xF5es",o,u,!0)}
      ${this._buscaCampo("config","Procurar",!1,"",n`<button type="button" class="dobrar-tudo" data-cabecas=".panel > .fold-head" data-escopo=".page" data-todas hidden></button>`)}<p class="busca-nada" id="config-nada" hidden>Nenhuma configuração com isso.</p>
      ${i?n`<div class="config-tudo">${a}</div>`:n`<div class="tabs-wrap"><div class="seg compact more-tabs" role="tablist" aria-label="Seções de Configurações" @scroll=${()=>this._markTabs()}>
        ${Ca.map(([d,h,p])=>n`<button class=${t===d?"on":""} role="tab" aria-selected=${t===d?"true":"false"} @click=${()=>c(d)}>${E(p)}<span>${h}</span></button>`)}
      </div><span class="tabs-fim esq" aria-hidden="true">${E("chevron-left")}</span><span class="tabs-fim dir" aria-hidden="true">${E("chevron-right")}</span></div>
      <div role="tabpanel" aria-label=${Ca.find(d=>d[0]===t)[1]}>${a}</div>`}
    </section>`}_buscaConfig(){let e=this.renderRoot&&this.renderRoot.querySelector(".config-page .config-tudo");if(!e)return;let t=this._buscaCartoes(e,"config"),a=this.renderRoot.querySelector("#config-nada");a&&(a.hidden=t||!this._buscando("config"))}_renderAppearance(){let e=this._accentDaily(),t=this._accent().id;return n`
      <div class="panel">
        ${this._secHead("contrast","Tema","Cada aparelho guarda a sua escolha.")}
        ${Ui({theme:this._theme,onTheme:a=>this._setTheme(a),icon:E})}
      </div>
      <div class="panel">
        ${this._secHead("palette","Cor do app","Vale para todos os aparelhos.")}
        <div class="row switch-row daily-row">
          <div class="grow"><div class="label">Cor do dia</div><div class="hint">Muda a cor do app todo dia.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${a=>this._saveAppPrefs({accent_daily:a.target.checked?null:!1})} aria-label="Cor do dia" /><span class="track"></span></label>
        </div>
        ${Yi({palette:it,value:t,onPick:a=>this._saveAppPrefs({accent:a,accent_daily:!1})})}
      </div>
    `}_renderOptions(){let e=this._app("week_start",1),t=this._app("event_details",!1)===!0;return n`
      <div class="panel">
        ${this._secHead("calendar-plus","Adicionar")}
        <div class="row switch-row">
          <div class="grow"><div class="label">Local e notas</div><div class="hint" style="white-space:normal">Os campos Local e Notas no Adicionar.</div></div>
          <label class="switch"><input type="checkbox" switch role="switch" .checked=${t} @change=${a=>this._saveAppPrefs({event_details:a.target.checked?!0:null})} aria-label="Local e notas" /><span class="track"></span></label>
        </div>
      </div>
      <div class="panel">
        ${this._secHead("calendar-days","Semana","Vale para o calend\xE1rio e o placar.")}
        <div class="seg week-seg" role="radiogroup" aria-label="Início da semana">
          ${[[0,"Domingo"],[1,"Segunda"]].map(([a,o])=>n`<button class=${e===a?"on":""} role="radio" aria-checked=${e===a?"true":"false"} @click=${()=>this._saveAppPrefs({week_start:a})}>${E("calendar-days")}<span>${o}</span></button>`)}
        </div>
      </div>
      ${""}
      ${""}
      ${this._renderAlertsPanel("aviso")}
      ${this._renderScoreSettings()}
      ${this._renderShortcut()}
    `}_renderShortcut(){return this._atalho?n`<div class="panel shortcut">
      ${this._secHead("smartphone","Atalho no celular","Um \xEDcone na tela inicial do celular que abre o CronologIA direto.")}
      <ol class="steps">
        <li>No app do Home Assistant: <b>Configurações › Aplicativo complementar › Gerenciar atalhos</b>.</li>
        <li>Em <b>Atalho fixado</b>, escolha o tipo <b>Painel</b> e cole o <b>Caminho</b> abaixo.</li>
      </ol>
      <label class="field">
        <span class="flabel">Caminho</span>
        <span class="copy-row"
          ><input type="text" id="cr-atalho" readonly .value=${this._atalho} @focus=${e=>e.target.select()} /><button
            type="button"
            class="btn outline"
            @click=${()=>this._copyShortcut()}
          >
            ${E("copy")}Copiar
          </button></span
        >
      </label>
    </div>`:u}async _copyShortcut(){let e=this.renderRoot.querySelector("#cr-atalho");try{await navigator.clipboard.writeText(e.value),this._showToast("Caminho copiado")}catch{e.focus(),e.select(),this._showToast("Toque e segure no texto para copiar")}}_renderAwayOptions(e=!0){let t=this._away(),a=Y(new Date(this._now)),o=(i,r)=>this._saveAppPrefs({away:{from:i,to:r<i?i:r}});return n`<div class="panel" id="ferias">
      ${e==="tela"?this._secHead("plane","Dias fora"):e?this._secHead("plane","F\xE9rias","Rotinas, tarefas e manuten\xE7\xE3o pausadas."):u}
      <div class="row switch-row">
        <div class="grow"><div class="label">De férias</div><div class="hint">${t?`${$e(Q(t.from),new Date(this._now))} a ${$e(Q(t.to),new Date(this._now))}`:"Pausa as rotinas, tarefas e manuten\xE7\xF5es nos dias fora."}</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${!!t} @change=${i=>this._saveAppPrefs({away:i.target.checked?{from:a,to:Y(H(Q(a),4))}:null})} aria-label="De férias" /><span class="track"></span></label>
      </div>
      ${t?n`<div class="sub-op"><div class="sub-box"><div class="away-dates">
            ${ya("De",t.from,i=>i&&o(i,t.to),{weekStart:this._app("week_start",1),bid:"away-from"})}
            ${ya("At\xE9",t.to,i=>i&&o(t.from,i),{min:t.from,weekStart:this._app("week_start",1),bid:"away-to"})}
          </div>
          <span class="field-hint away-cal">${E("calendar-x")}<span>No Google, as rotinas saem desses dias e voltam em ${$e(H(Q(t.to),1),new Date(this._now))}.</span></span></div></div>`:u}
    </div>`}_camOk(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}_preencheLido(e,t,a){if(!t){let o=`N\xE3o encontrei ${jo[e]} ${a?"nessa mensagem":"nessa foto. Tente mais de perto e com boa luz"}.`;return a?this._setForm({step:"text",error:o}):(this._voltarAoPai(),this._showToast(o))}this._haptic("success"),this._voltarAoPai(yl(e,t,this._parentSheet.form)),this._showToast("Preenchido pela IA: confira e toque em Adicionar")}_renderImportTiles(){let e=this._ai||{},t=this._camOk(),a=(o,i,r,l=!1,c="")=>n`<button type="button" class="imp-tile ${c?"no-cam":""}" ?disabled=${l} @click=${()=>o==="photos"?this._pickFiles("photos"):o==="scan"?this._openCamera():this._openImport(o,{tipo:this._importTipo()},!0)}>${E(i)}<span>${r}</span>${c?n`<small>${c}</small>`:u}</button>`;return n`<div class="field imp-field">
        <span class="flabel">Trazer de mensagem ou foto</span>
        <div class="imp-tiles">
          ${a("text","clipboard-paste","Colar mensagem")}
          ${a("photos","images","Escolher fotos ou PDF",!e.images)}
          ${a("scan","scan-text","Digitalizar com\xA0IA",!e.images,t?"":"Precisa de https")}
        </div>
        ${e.images&&!t?n`<p class="imp-help">Em http a câmera não abre aqui: tire a foto pelo celular e use Escolher fotos ou PDF.</p>`:u}
      </div>
      ${e.ready?u:n`<div class="ai-box">${E("scan-text")}<span>Para ler mensagens e fotos, configure a IA do Home Assistant em Mais › Configurações › Integrações.</span></div>`}`}_memoriaIaCall(e,t={}){return this.api.memoriaIa(e,t)}_secHead(e,t,a=null){return n`<div class="mais-head"><span class="mais-ic" aria-hidden="true">${E(e)}</span><h2>${t}</h2></div>${a?n`<p class="panel-lead">${a}</p>`:u}`}async _loadUsage(){if(this.api.aiUsage){try{this._usage=await this.api.aiUsage()}catch{this._usage=null}this.requestUpdate()}}_renderUsage(){let e=this._ai||{};return Ni({u:this._usage,day:this._usageDay,onDay:t=>(this._usageDay=t,this.requestUpdate()),head:this._secHead("chart-column","Uso da IA","As chamadas do app para a IA. Os tokens s\xE3o estimados."),app:"CronologIA",using:[e.using&&e.using.id,e.photos&&e.photos.id],names:Object.fromEntries((e.entities||[]).map(t=>[t.id,t.name]))})}_aiOn(){return!this._app("ai_off",!1)}_renderSensorsPanel(){let e=this._app("sensors_on",!1)===!0,t=this._score&&this._score(),a=!!(t&&t.enabled&&t.participants.length),o=[["sensor.cronologia_remedios_hoje","doses a tomar hoje (com as atrasadas e a pr\xF3xima)"],["binary_sensor.cronologia_remedio_atrasado","liga quando um rem\xE9dio atrasa"],["sensor.cronologia_rotinas_pendentes","rotinas da casa que faltam hoje"],["sensor.cronologia_manutencoes_vencidas","manuten\xE7\xF5es vencidas e as pr\xF3ximas"],["sensor.cronologia_proximo","quando come\xE7a o pr\xF3ximo compromisso, com o t\xEDtulo e o local"],["binary_sensor.cronologia_ferias","liga no modo f\xE9rias"],...a?[["sensor.cronologia_placar","quem lidera o placar e os pontos"]]:[],...this._aiOn()?[["sensor.cronologia_ia_hoje","chamadas de IA hoje, com erros, cota e tokens estimados"]]:[]];return n`<div class="panel" id="sensores">
      ${this._secHead("activity","Sensores no Home Assistant","Para usar em pain\xE9is e automa\xE7\xF5es do Home Assistant.")}
      <div class="row switch-row">
        <div class="grow"><div class="label">Criar sensores</div><div class="hint" style="white-space:normal">A agenda, os remédios e o placar viram sensores no Home Assistant.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${i=>this._saveAppPrefs({sensors_on:i.target.checked?!0:null})} aria-label="Criar sensores" /><span class="track"></span></label>
      </div>
      ${e?n`<div class="sub-op"><div class="sub-box sensor-list">${o.map(([i,r])=>n`<div class="sensor-row"><code>${i}</code><span>${r}</span></div>`)}</div></div>`:u}
      <div class="ha-events">
        <b>Eventos para automações</b>
        <span class="ha-ev-lead">Para marcar de fora do app, numa automação, numa rotina da Alexa ou numa etiqueta NFC. Funcionam com os sensores ligados ou não.</span>
        <div class="sensor-list">
          <div class="sensor-row"><code>cronologia_feito</code><span>com <code>nome: Filtro de água</code>${a?n` (e <code>quem: Davi</code>, se vale pontos)`:u}: a manutenção, a rotina ou o remédio de hoje com esse nome fica feito.</span></div>
          ${a?n`<div class="sensor-row"><code>cronologia_demerito</code><span>com <code>nome</code> e <code>quem</code>: desconta esse demérito de quem foi.</span></div>`:u}
        </div>
      </div>
    </div>`}_renderAiPanel(){let e=this._aiOn(),t=n`<div class="row switch-row">
        <div class="grow"><div class="label">Usar IA</div><div class="hint" style="white-space:normal">Leitura por IA, Conversar e Falar.</div></div>
        <label class="switch"><input type="checkbox" switch role="switch" .checked=${e} @change=${h=>this._saveAppPrefs({ai_off:h.target.checked?null:!0})} aria-label="Usar IA" /><span class="track"></span></label>
      </div>`;if(!e)return n`<div class="panel" id="leitura-ia">
        ${this._secHead("sparkles","IA","Usa a IA configurada no Home Assistant.")}
        ${t}
      </div>`;let a=this._ai||{},o=a.entities||[],i=this._app("ai_entity",""),r=this._app("ai_photos",""),l=this._aiChecking?"off":a.ready&&a.images?"ok":a.ready?"warn":"bad",c=this._aiChecking?"Verificando\u2026":a.ready&&a.images?"Pronta para ler fotos":a.ready?"S\xF3 l\xEA mensagens":"N\xE3o configurada",d="";return a.ready&&a.using&&(d=`Usando ${a.using.name}${i?"":" (a IA padr\xE3o do Home Assistant)"}.`,a.photos&&(d+=` Para fotos, ${a.photos.name}.`)),a.reason&&(d=`${d} ${a.reason}`.trim()),n`<div class="panel" id="leitura-ia">
      ${this._secHead("sparkles","IA","Usa a IA configurada no Home Assistant.")}
      ${t}
      <div class="sub-op"><div class="sub-box">
      <div class="ai-state ${l}"><span class="dot"></span><div><b>${c}</b>${d?n`<span>${d}</span>`:u}</div></div>
      ${o.length||i||r?n`<label class="field" style="margin:14px 0 0">
              <span class="flabel">Para conversar</span>
              <select class="select" aria-label="IA para conversar" @change=${h=>this._chooseAi(h.target.value)}>
                <option value="" ?selected=${!i}>Padrão do Home Assistant</option>
                ${o.map(h=>n`<option value=${h.id} ?selected=${h.id===i}>${h.name}${h.available?"":" (indispon\xEDvel)"}</option>`)}
                ${i&&!o.some(h=>h.id===i)?n`<option value=${i} selected>${i} (não encontrada)</option>`:u}
              </select>
            </label>
            <label class="field" style="margin:14px 0 0">
              <span class="flabel">Para ler fotos e PDFs</span>
              <select class="select" aria-label="IA para ler fotos e PDFs" @change=${h=>this._chooseAi(h.target.value,"ai_photos")}>
                <option value="" ?selected=${!r}>Igual à de conversar</option>
                ${o.filter(h=>h.images||h.id===r).map(h=>n`<option value=${h.id} ?selected=${h.id===r}>${h.name}${h.available?"":" (indispon\xEDvel)"}</option>`)}
                ${r&&!o.some(h=>h.id===r)?n`<option value=${r} selected>${r} (não encontrada)</option>`:u}
              </select>
            </label>`:u}
      ${a.ready&&a.images?u:n`<div class="steps-box">
            <b>Como configurar</b>
            <ol class="steps">
              <li>No Home Assistant, abra Configurações › Dispositivos e serviços › Adicionar integração.</li>
              <li>Escolha a IA: Anthropic (Claude), OpenAI, Google Gemini ou Ollama (modelo local, de graça). Cole a chave de API quando pedir.</li>
              <li>Na integração, adicione uma tarefa de IA (AI Task). Para ler fotos, use um modelo que entenda imagens.</li>
              <li>Volte aqui e escolha essa IA na lista.</li>
            </ol>
          </div>`}
      </div></div>
      ${""}
      <div class="ai-actions"><button class="btn outline" ?disabled=${this._aiChecking} @click=${()=>this._refreshAi()}>${E("rotate-ccw")}Verificar de novo</button></div>
    </div>`}_renderSheet(){if(!this._sheet)return u;let e=this._form||{},t=u,a=null;if(this._sheet==="event")t=this._renderEventSheet(),a=e.ev&&this._colorOfEvent(e.ev);else if(this._sheet==="form")t=this._renderFormSheet(),a=this._cal(e.cal)&&this._cal(e.cal).color;else if(this._sheet==="scope")t=this._renderScope();else if(this._sheet==="confirm")t=this._renderConfirm();else if(this._sheet==="catbulk")t=this._renderCatBulkSheet();else if(this._sheet==="import")t=this._renderImportSheet(),a=this._cal(e.target)&&this._cal(e.target).color;else if(this._sheet==="calendar"){t=this._renderCalSheet();let i=this._cal(e.id);a=Se(e.color)||i&&i.color}else this._sheet==="export"?t=this._renderExportSheet():this._sheet==="outlook"?t=this._renderOutlookSheet():this._sheet==="nocal"?t=this._renderNoCalSheet():this._sheet==="maint"?t=this._renderMaintSheet():this._sheet==="anyday"?t=this._renderAnyDaySheet():this._sheet==="versions"?t=this._renderVersions():this._sheet==="backups"?t=this._renderBackups():this._sheet==="who"?t=this._renderWhoSheet():this._sheet==="parte"?t=this._renderPartSheet():this._sheet==="periodlog"?t=this._renderPeriodLogSheet():this._sheet==="todo"?(t=this._renderTodoSheet(),a=Se(Dt)):this._sheet==="rvtodo"?t=this._renderRvTarefa():this._sheet==="bring"?t=this._renderBringSheet():this._sheet==="nowcards"?t=this._renderNowCardsSheet():this._sheet==="chat"?t=this._renderChatSheet():this._sheet==="extra"?t=this._renderExtraSheet():this._sheet==="demerit"?t=this._renderDemeritSheet():this._sheet==="pessoa"?t=this._renderPessoaSheet():this._sheet==="prize"?t=this._renderPrizeSheet():this._sheet==="bill"&&(t=this._renderBillSheet(),a=Se("ouro"));let o=a?`--rv-accent:${a.fill};--rv-accent-ink:${this._dark?a.fill:a.ink};--rv-accent-soft:${wa(a.fill,this._dark?.18:.14)};${re(a,this._dark)}`:"";return n`
      ${this._janela?u:n`<div class="scrim ${this._sheet==="chat"?"chat-scrim":""}" @click=${()=>this._fechar()}></div>`}
      <div class="sheet ${hp.has(this._sheet)?"larga":""} ${this._sheet==="chat"?"sheet-chat":""} ${this._sheet==="rvtodo"?`sheet-rv ${this._rvq&&this._rvq.pronto?"pronto":""}`:""}" tabindex="-1" role="dialog" aria-modal="true" style=${o} @keydown=${i=>i.key==="Escape"&&this._fechar()}>
        ${this._janela?u:n`<div class="grab"></div>`}
        ${t}
      </div>
      ${this._renderSair()}
    `}_guardaSalvar(e){let t=this._form||{};return e==="form"?t.kind==="tarefa"?"_saveTodoForm":t.kind?"_saveKindForm":"_saveForm":{calendar:"_saveCalSheet",prize:"_savePrize",catbulk:"_cselSave",demerit:"_saveDemeritForm",extra:"_saveExtra",pessoa:"_savePessoa"}[e]||null}_sheetHead(e,t,a=""){return n`<div class="sheet-head">
      ${t?n`<button class="icon-btn back" @click=${t} aria-label="Voltar">${E("chevron-left")}</button>`:u}
      <h3 class="display">${E(a||fp(e),"sh-ic")}${e}</h3>
      <button class="icon-btn" tabindex="-1" @click=${()=>this._fechar()} aria-label="Fechar">${E("x")}</button>
    </div>`}_renderEventSheet(){let e=this._form.ev,t=new Date(this._now),a=this._cal(e.cal),o;if(e.allDay){let r=H(e.end,-1);o=De(r,e.start)?`${xe(e.start,t)} \xB7 ${this._anyTime(e)?"qualquer hora":"dia todo"}`:`${ye($e(e.start,t))} \u2013 ${$e(r,t)} \xB7 ${K(ue(e.end,e.start),"dia","dias")}`}else De(e.start,e.end)||e.end.getHours()===0&&e.end.getMinutes()===0&&ue(e.end,e.start)===1?o=`${xe(e.start,t)} \xB7 ${ae(e.start)} \u2013 ${ae(e.end)} (${$a(e.end-e.start)})`:o=`${ye($e(e.start,t))}, ${ae(e.start)} \u2013 ${$e(e.end,t)}, ${ae(e.end)}`;let i=e.start>t?jt(e.start-t):e.end>t?"acontecendo agora":"";return n`
      <div class="ev-head">
        <span class="ev-swatch"></span>
        <div class="ev-head-text">
          <h3 class="display">${e.summary}</h3>
          <p class="ev-cal">${a?this._calLabel(a):e.cal}${i?n` · <b>${i}</b>`:u}</p>
        </div>
        <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${E("x")}</button>
      </div>
      <div class="ev-facts">
        <div class="fact">${E("clock")}<span>${o}</span></div>
        ${e.rrule?n`<div class="fact">${E("repeat")}<span>${nt(e.rrule)}</span></div>`:u}
        ${e.location?n`<a class="fact link" href=${yp(e.location)} target="_blank" rel="noopener noreferrer">${E("map-pin")}<span>${e.location}</span>${E("external-link","sm")}</a>`:u}
        ${e.kind?this._renderKindFacts(e):!e.todo&&!e.gerencia?this._renderEventDone(e):u}
        ${e.description&&!e.kind?n`<div class="fact notes">${E("file-text")}<span>${to(e.description).map(r=>r.url?n`<a href=${r.url} target="_blank" rel="noopener noreferrer">${r.url}</a>`:r.text)}</span></div>`:u}
      </div>
      ${a&&!a.canUpdate&&!a.canDelete?n`<p class="sheet-note">${E("lock")} Só leitura: este calendário não deixa editar pelo Home Assistant.</p>`:u}
      <div class="sheet-actions">
        ${a&&a.canDelete&&e.uid?n`<button class="btn danger" @click=${()=>this._askDelete(e)} aria-label="Apagar">${E("trash")}</button>`:u}
        ${this._writable().length?n`<button class="btn outline" @click=${()=>this._openForm({ev:e,copy:!0})}>${E("copy")}Duplicar</button>`:u}
        ${a&&this._canEdit(e.cal)&&e.uid?n`<button class="btn primary" @click=${()=>this._openForm({ev:e})}>${E("pencil")}Editar</button>`:u}
      </div>
    `}_renderEventDone(e){let t=new Date(this._now),a=this._checkOf(e),o={key:e.key,summary:e.summary};return a?n`<div class="kind-state">${E("circle-check")}<span>Feito${a.at?` ${ue(new Date(a.at),t)===0?"hoje":$e(new Date(a.at),t)} \xE0s ${ae(new Date(a.at))}`:""}${a.by?` \xB7 ${a.by}`:""}</span><button class="text-btn" @click=${()=>this._undoCheck(o,"evento")}>${E("undo-2")}Desfazer</button></div>`:(e.day?Q(e.day):e.start)>=H(X(t),2)?u:n`<button class="btn outline kind-act ev-done-btn" @click=${()=>this._check(o,"evento").then(()=>this._closeSheet())}>${E("check")}Feito</button>`}_renderWhoseField(e,t){let a=this._peopleCals(t),o=new Set(a.map(l=>l.cal)),i=(l,c)=>{let d=this._cal(l);return n`<button class="pick list ${e.cal===l?"on":""}" style=${d?re(d.color,this._dark):""} @click=${()=>this._setForm({cal:l})}><span class="dot"></span><span>${Z(c,24)}</span></button>`},r=a.length?"De quem":"Calend\xE1rio";return n`<div class="field whose-field">
      <span class="flabel">${r}${this._cal(e.cal)?n`<span class="fl-val">· ${Z(this._calLabel(e.cal),24)}</span>`:u}</span>
      <div class="chip-row">${a.map(l=>i(l.cal,l.name))}${t.filter(l=>!o.has(l.id)).map(l=>i(l.id,l.name))}</div>
    </div>`}_renderFormSheet(){let e=this._form;if(e.kind)return this._renderKindForm();let t=this._writable(),a=e.mode==="edit"?e.rid?t.filter(f=>f.id===e.cal):t.filter(f=>f.id===e.origCal||this._cal(e.origCal)&&this._cal(e.origCal).canDelete):t,o=new Date,i=this._app("week_start",1),r=f=>this._setForm({date:f,endDate:e.endDate&&e.endDate<f?"":e.endDate}),l=f=>{if(!f)return;let g=_=>{let[b,S]=_.split(":").map(Number);return b*60+S},v=Math.max(15,(g(e.end)-g(e.start)+1440)%1440||60),$=(g(f)+v)%1440;this._setForm({start:f,end:`${String(Math.floor($/60)).padStart(2,"0")}:${String($%60).padStart(2,"0")}`})},c=f=>{let[g,v]=e.start.split(":").map(Number),$=Math.min(1439,g*60+v+f);this._setForm({end:`${String(Math.floor($/60)).padStart(2,"0")}:${String($%60).padStart(2,"0")}`,endDate:""})},d=f=>{let[g,v]=(f||"0:0").split(":").map(Number);return g*60+v},h=(d(e.end)-d(e.start)+1440)%1440,p=e.endDate?null:et.find(f=>e.start===f.span[0]&&e.end===f.span[1])||null,m=!e.allDay&&!e.endDate&&d(e.end)<=d(e.start);return n`
      ${this._sheetHead(e.mode==="add"?"Adicionar":"Editar evento")}
      ${e.mode==="add"?this._renderModelChips(""):u}
      ${e.mode==="add"&&this._aiOn()?this._renderImportTiles():u}
      <label class="field">
        <span class="flabel">Título</span>
        <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder="Ex.: Dentista, Reunião, Aniversário" @input=${f=>this._setForm({title:f.target.value})} @keydown=${f=>f.key==="Enter"&&!f.shiftKey&&(f.preventDefault(),this._saveForm())}></textarea>
      </label>
      ${a.length>1?this._renderWhoseField(e,a):u}
      <div class="field">
        <span class="flabel">Quando</span>
        <date-pick .value=${e.date} kind="futuro" .weekStart=${i} .bid=${"cr-date"} .label=${"Data"} @pick=${f=>f.detail.value&&r(f.detail.value)}></date-pick>
        ${e.allDay?n`<div class="field dp-field dp-ate">
              <span class="flabel">Até${e.endDate?n` <span class="tl">· ${K(ue(Q(e.endDate),Q(e.date))+1,"dia","dias")}</span>`:u}</span>
              <date-pick .value=${e.endDate||""} kind="nenhum" .none=${"Um dia"} .min=${e.date} .weekStart=${i} .bid=${"cr-ate"} .label=${"At\xE9"} @pick=${f=>this._setForm({endDate:f.detail.value>e.date?f.detail.value:""})}></date-pick>
            </div>`:u}
      </div>
      <div class="field ev-hours">
        <!-- 1.86.2: Quando is the day; Horário, the hours: the parts of the day and the lengths first, then from and until -->
        <div class="flabel-row"><span class="flabel">Horário<span class="fl-val">· ${e.allDay?"Dia todo":e.endDate?`${e.start} at\xE9 ${e.end}, ${ps(e.endDate)}`:p?p.label:`${e.start} at\xE9 ${e.end}`}</span></span>
          <label class="mini-switch"><span>Dia todo</span><span class="switch"><input type="checkbox" switch role="switch" .checked=${e.allDay} @change=${f=>this._setForm({allDay:f.target.checked})} aria-label="Dia todo" /><span class="track"></span></span></label>
        </div>
        ${e.allDay?u:n`<div class="chip-row dur c3" role="group" aria-label="Duração">
                ${et.map(f=>n`<button class="pick part ${p===f?"on":""}" aria-pressed=${p===f?"true":"false"} @click=${()=>this._setForm({start:f.span[0],end:f.span[1],endDate:""})}>${E(f.icon)}<span>${f.label}</span></button>`)}
                ${[[15,"15 min"],[30,"30 min"],[60,"1 h"]].map(([f,g])=>n`<button class="pick ${!p&&h===f&&!e.endDate?"on":""}" @click=${()=>c(f)}>${E("hourglass")}<span>${g}</span></button>`)}
              </div>
              <div class="time-row">
                ${Xe(e.start,l,{label:"Come\xE7a"})}
                <span class="tl">até</span>
                ${Xe(e.end,f=>this._setForm({end:f}),{label:"Termina"})}
              </div>
              ${m?n`<div class="field-hint">${E("info")}<span>Termina no dia seguinte.</span></div>`:u}`}
      </div>
      <div class="field">
        <span class="flabel">Repetir<span class="fl-val">· ${(Xt.find(f=>f.id===e.repeat)||Xt[0]).short}</span></span>
        <div class="seg rep-seg" role="radiogroup" aria-label="Repetir">${Xt.map(f=>n`<button class=${e.repeat===f.id?"on":""} role="radio" aria-checked=${e.repeat===f.id?"true":"false"} title=${f.label} @click=${()=>this._setForm({repeat:f.id})}>${f.short}</button>`)}</div>
        ${e.repeat==="WEEKLY"?this._renderWeekDays(e):u}
        ${e.rrule&&Zt(e.rrule)===e.repeat&&e.repeat!=="WEEKLY"&&nt(e.rrule)!==(Xt.find(f=>f.id===e.repeat)||{}).label?n`<div class="field-hint">${E("repeat")}<span>${nt(e.rrule)}</span></div>`:u}
        ${e.rid?n`<div class="field-hint">${E("repeat")}<span>Este evento se repete.</span></div>`:u}
      </div>
      ${this._app("event_details",!1)===!0||e.details?n`<div class="field fold-txt">
              <span class="flabel">Local${(e.location||"").trim()?n`<span class="fl-val">· ${Z(e.location.trim(),40)}</span>`:u}</span>
              <textarea class="grow" rows="1" aria-label="Local" .value=${e.location} placeholder="Endereço, sala ou link" @keydown=${f=>f.key==="Enter"&&!f.shiftKey&&f.preventDefault()} @input=${f=>this._setForm({location:f.target.value})}></textarea>
            </div>
            <div class="field fold-txt">
              <span class="flabel">Notas${(e.notes||"").trim()?n`<span class="fl-val">· ${Z(e.notes.trim().split(`
`)[0],40)}</span>`:u}</span>
              <textarea rows="3" aria-label="Notas" .value=${e.notes} placeholder="Detalhes, o que levar…" @input=${f=>this._setForm({notes:f.target.value})}></textarea>
            </div>`:u}
      <div class="sheet-actions">
        <button class="btn primary" ?disabled=${e.saving} @click=${()=>this._saveForm()}>${E(e.mode==="add"?"plus":"check")}${e.saving?"Salvando\u2026":e.mode==="add"?"Adicionar":"Salvar"}</button>
      </div>
    `}_renderScope(){let e=this._form,t=e.action==="edit",a=(o,i,r,l=!1)=>n`<button class="imp-opt ${l?"danger":""}" @click=${()=>this._applyScope(o)}>
      <span class="imp-ic">${E(o==="one"?"calendar-check":o==="future"?"calendar-range":"calendar-x")}</span>
      <span class="imp-tx"><b>${i}</b><small>${r}</small></span>${E("chevron-right")}
    </button>`;return n`
      ${this._sheetHead(t?"Mudar evento que se repete":"Apagar evento que se repete")}
      <p class="sheet-note top">“${Z(e.title,40)}” se repete. O que você quer ${t?"mudar":"apagar"}?</p>
      <div class="imp-options">
        ${a("one","S\xF3 este evento",t?"Os outros continuam como est\xE3o":"Os outros continuam na agenda")}
        ${a("future","Este e os pr\xF3ximos",t?"Os anteriores ficam como estavam":"Os anteriores continuam na agenda")}
        ${t?u:a("all","Toda a s\xE9rie","Apaga todas as repeti\xE7\xF5es",!0)}
      </div>
    `}_renderConfirm(){let e=this._form,t=e.icon||(/^Apagar/.test(e.label)?"trash":/^Restaurar/.test(e.label)?"archive-restore":/^Importar/.test(e.label)?"upload":/^Pular/.test(e.label)?"skip-forward":"circle-alert");return n`
      <div class="sheet-head"><h3 class="display">${E(t,"sh-ic")}${e.title}</h3></div>
      <p class="confirm-text">${e.text}</p>
      <div class="sheet-actions">
        <button class="btn outline" @click=${()=>this._fechar()}>${E("x")}Cancelar</button>
        <button class="btn ${e.danger||/^Apagar/.test(e.label)?"danger":"primary"}" @click=${()=>e.run()}>${E(t)}${e.label}</button>
      </div>
    `}_renderImportSheet(){let e=this._form,t=this._aiOn(),a=t?this._ai||{}:{},o=this._writable(),i=this._cal(e.target),r=()=>{if(this._importToken=0,this._parentSheet)return this._fechar();if(this._passo&&history.state&&history.state.rvStep)return history.go(history.state.rvOver?-2:-1);this._setForm({step:"pick",error:null,note:null})},l=e.error?n`<div class="imp-error">${E("circle-alert")}<span>${e.error}</span></div>`:u,c=e.images&&e.images.length?n`<div class="thumbs">${e.images.map(h=>h.pdf?n`<span class="thumb-pdf" title=${h.nome||"PDF"}>${E("file-text")}</span>`:n`<img src=${h.url} alt="" width="72" height="72" decoding="async" />`)}</div>`:u,d=n`<div class="imp-error soft">${E("sparkles")}<span>${a.reason||"Para ler mensagens e fotos, o Home Assistant precisa de uma integra\xE7\xE3o de IA com tarefa de IA."}
      <button class="text-btn inline" @click=${()=>this._goAiSettings()}>${E("sparkles")}Ver IA</button></span></div>`;if(e.step==="voice")return this._renderVoiceStep(r);if(e.step==="text")return n`
        ${this._sheetHead(e.heard?"O que voc\xEA disse":"Colar mensagem",r)}
        <label class="field">
          <span class="flabel">Mensagem</span>
          <textarea rows="7" .value=${e.text} placeholder="Cole aqui o convite, a mensagem do WhatsApp ou o e-mail…" @input=${h=>this._setForm({text:h.target.value,error:null})}></textarea>
        </label>
        ${l} ${a.ready?u:d}
        <div class="sheet-actions">
          ${this._clipOk()?n`<button class="btn outline" @click=${()=>this._pasteClipboard()}>${E("clipboard-paste")}Colar</button>`:u}
          <button class="btn primary" ?disabled=${!(e.text||"").trim()||!a.ready} @click=${()=>this._readText()}>${E("sparkles")}${e.tipo?"Ler a mensagem":"Encontrar eventos"}</button>
        </div>
        
      `;if(e.step==="loading")return n`
        ${this._sheetHead("Lendo\u2026")}
        ${c}
        <div class="imp-loading"><span class="spin">${E("loader-circle")}</span><span>${e.loadingText||"Lendo\u2026"}</span></div>
        <div class="sheet-actions"><button class="btn outline" @click=${()=>(this._importToken=0,this._setForm({step:e.prevStep||"pick"}))}>${E("x")}Cancelar</button></div>
      `;if(e.step==="review"){let h=e.items.filter(f=>f.on&&(f.title||"").trim()).length,p=e.provider==="ics"?`do arquivo ${Z(e.fileName||".ics",28)}`:e.provider?`lidos por ${e.provider}`:"",m=new Date;return n`
        ${this._sheetHead("Revisar eventos",r)}
        ${c}
        ${e.heard?n`<p class="heard">${E("mic")}<span>“${e.heard}”</span></p>`:u}
        <p class="sheet-note top">${K(e.items.length,"evento encontrado","eventos encontrados")}${e.provider==="ics"&&p?` \xB7 ${p}`:""}.</p>
        ${e.note?n`<div class="imp-error soft">${E("sparkles")}<span>${e.note}</span></div>`:u}
        <div class="rv-list">
          ${e.items.map((f,g)=>n`<div class="rv-card ${f.on?"":"off"}">
              <div class="rv-top">
                <button class="check ${f.on?"on":""}" role="checkbox" aria-checked=${f.on?"true":"false"} aria-label="Incluir" @click=${()=>this._setItem(g,{on:!f.on})}>${E("check")}</button>
                <textarea class="rv-title" rows="1" data-size="off" .value=${f.title} aria-label="Título" @keydown=${v=>v.key==="Enter"&&!v.shiftKey&&v.preventDefault()} @input=${v=>this._setItem(g,{title:v.target.value})}></textarea>
                <button class="icon-btn mini" aria-label="Remover" @click=${()=>this._setForm({items:e.items.filter((v,$)=>$!==g)})}>${E("x")}</button>
              </div>
              <div class="rv-when">
                ${Ci(f.date,v=>this._setItem(g,{date:v}),{label:"Data",cls:"sm",weekStart:this._app("week_start",1)})}
                ${f.start?n`<span class="rv-times">${Xe(f.start,v=>this._setItem(g,{start:v}),{label:"Come\xE7a",cls:"sm"})}<span>–</span>${Xe(f.end,v=>this._setItem(g,{end:v}),{label:"Termina",cls:"sm"})}</span>`:n`<button class="pick ghost" @click=${()=>this._setItem(g,{start:"09:00",end:"10:00"})}>${E("clock")}<span>Dia todo</span></button>`}
              </div>
              <p class="rv-meta">${ye(xe(Q(f.date),m))}${f.end_date?` at\xE9 ${$e(Q(f.end_date),m)}`:""}${f.location?` \xB7 ${f.location}`:""}${f.repeat||f.rrule?` \xB7 ${f.rrule?nt(f.rrule):Xt.find(v=>v.id===f.repeat.toUpperCase()).label}`:""}</p>
            </div>`)}
        </div>
        ${a.images&&e.provider!=="ics"?n`<div class="more-row">
              <button class="pick" @click=${()=>this._pickFiles("photos")}>${E("images")}<span>Mais fotos</span></button>
              <button class="pick" @click=${()=>this._openCamera()}>${E("scan-text")}<span>Digitalizar mais</span></button>
            </div>`:u}
        ${o.length>1?n`<div class="field">
              <span class="flabel">Adicionar em</span>
              <div class="chip-row">${o.map(f=>n`<button class="pick list ${e.target===f.id?"on":""}" style=${re(f.color,this._dark)} @click=${()=>this._setForm({target:f.id})}><span class="dot"></span><span>${Z(this._calLabel(f),24)}</span></button>`)}</div>
            </div>`:u}
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${!h||e.adding} @click=${()=>this._importAdd()}>
            ${E("plus")}${e.adding?"Adicionando\u2026":h?`Adicionar ${K(h,"evento","eventos")}${i&&o.length<=1?` em ${Z(i.name,16)}`:""}`:"Nenhum evento marcado"}
          </button>
        </div>
      `}return n`
      ${this._sheetHead("Trazer eventos")}
      <div class="imp-options">
        ${t?n`<button class="imp-opt" ?disabled=${!a.ready} @click=${()=>(this._passoEntra(),this._setForm({step:"text",error:null}),this._focusSheetText())}>
          <span class="imp-ic">${E("message-square-text")}</span><span class="imp-tx"><b>Colar mensagem</b><small>WhatsApp, e-mail, convite</small></span>${E("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!a.images} @click=${()=>this._pickFiles("photos")}>
          <span class="imp-ic">${E("images")}</span><span class="imp-tx"><b>Escolher fotos ou PDF</b><small>Prints, fotos da galeria ou um PDF</small></span>${E("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!a.images} @click=${()=>this._openCamera()}>
          <span class="imp-ic">${E("scan-text")}</span><span class="imp-tx"><b>Digitalizar com IA</b><small>${this._camOk()?"Fotografe um convite ou cart\xE3o de consulta":"Neste endere\xE7o (http) a c\xE2mera n\xE3o abre: precisa de https"}</small></span>${E("chevron-right")}
        </button>`:u}
        <button class="imp-opt" @click=${()=>this._pickFiles("ics")}>
          <span class="imp-ic">${E("file-text")}</span><span class="imp-tx"><b>Arquivo .ics</b><small>Convite de e-mail ou exportação de outra agenda</small></span>${E("chevron-right")}
        </button>
      </div>
      ${t&&!a.images?d:u}
      ${l}
    `}_renderCalSheet(){let e=this._form,t=this._cal(e.id);if(!t)return this._sheetHead("Calend\xE1rio");let a=Se(e.color)||t.color;return n`
      ${this._sheetHead("Personalizar")}
      <div class="preview-tile" style=${re(a,this._dark)}>
        <span class="tile">${E(t.icon)}</span>
        <span class="lc-main"><span class="lc-title">${(e.name||"").trim()||t.origName}</span><span class="lc-meta">${t.group}${t.device?` \xB7 ${t.device}`:""}</span></span>
      </div>
      <label class="field">
        <span class="flabel">Nome no app</span>
        <input type="text" maxlength="60" .value=${e.name} placeholder=${t.origName} @input=${o=>this._setForm({name:o.target.value})} />
      </label>
      ${this._renderCalDono(t)}
      <div class="field">
        <span class="flabel">Cor</span>
        <div class="swatches">${it.map(o=>n`<button class="sw ${a.id===o.id?"on":""}" style="--c:${o.fill}" aria-label=${o.label} @click=${()=>this._setForm({color:o.id})}>${a.id===o.id?E("check"):u}</button>`)}</div>
      </div>
      ${""}
      <div class="field" data-f="opcoes">
        <span class="flabel">Opções</span>
        <div class="opt-rows">
          <div class="row">
            <div class="grow"><div class="label">Mostrar na agenda</div><div class="hint">${t.canCreate?t.canUpdate?"Cria e edita eventos":"Cria eventos":"S\xF3 leitura"} · <code>${t.id}</code></div></div>
            <label class="switch"><input type="checkbox" switch role="switch" .checked=${!e.hidden} @change=${o=>this._setForm({hidden:!o.target.checked})} aria-label="Mostrar na agenda" /><span class="track"></span></label>
          </div>
          ${this._isAdmin()?n`<button class="ha-row" @click=${()=>this._openInHA(`/calendar?entity_id=${t.id}`)}>${E("external-link")}Abrir na tela padrão do HA</button>`:u}
        </div>
      </div>
      <div class="sheet-actions">
        <button class="btn outline" @click=${()=>this._setForm({name:"",color:null,hidden:!1})}>${E("rotate-ccw")}Padrão</button>
        <button class="btn primary" @click=${()=>this._saveCalSheet()}>${E("check")}Salvar</button>
      </div>
    `}_renderCalDono(e){let t=(this._ix&&this._ix().people||[]).filter(i=>!i.pet);if(!e.canCreate||!t.length)return u;let a=this._form,o=(i,r,l)=>n`<button class="pick person ${F(a.dono||"")===F(i)?"on":""}" @click=${()=>this._setForm({dono:i})}><span class="avatar sm">${l}</span><span>${r}</span></button>`;return n`<div class="field cal-dono">
      <span class="flabel">De quem</span>
      <div class="chip-row">${t.map(i=>o(i.name,i.name,i.name.trim().charAt(0).toUpperCase()))}${o("","Ningu\xE9m",E("users"))}</div>
    </div>`}_renderExportSheet(){let e=this._form,t=this._cals(),[a,o]=this._exportRange(e.range),i=e.cals.length?this.api.exportUrl({calendars:e.cals,start:Qe(a),end:Qe(o)}):null,r=l=>this._setForm({cals:e.cals.includes(l)?e.cals.filter(c=>c!==l):[...e.cals,l]});return n`
      ${this._sheetHead("Exportar agenda")}
      <div class="field">
        <span class="flabel">Calendários</span>
        <div class="chip-row">${t.map(l=>n`<button class="pick list ${e.cals.includes(l.id)?"on":""}" style=${re(l.color,this._dark)} @click=${()=>r(l.id)}><span class="dot"></span><span>${Z(this._calLabel(l),24)}</span></button>`)}</div>
      </div>
      <div class="field">
        <span class="flabel">Período</span>
        <div class="chip-row">
          ${[["3m","Pr\xF3ximos 3 meses"],["12m","Pr\xF3ximos 12 meses"],["year","\xDAltimo ano e pr\xF3ximo"]].map(([l,c])=>n`<button class="pick ${e.range===l?"on":""}" @click=${()=>this._setForm({range:l})}>${E("calendar-range")}<span>${c}</span></button>`)}
        </div>
      </div>
      <p class="sheet-note">Cada repetição vira um evento no arquivo. Abre no Google Agenda, no Outlook e no iPhone.</p>
      <div class="sheet-actions">
        ${i&&this.api.exportUrl({calendars:["calendar.x"],start:"a",end:"b"})?n`<a class="btn primary" href=${i} download @click=${()=>setTimeout(()=>this._closeSheet(),300)}>${E("download")}Baixar .ics</a>`:n`<button class="btn primary" ?disabled=${!i} @click=${()=>this._showToast("Na pr\xE9via os arquivos n\xE3o s\xE3o baixados.")}>${E("download")}Baixar .ics</button>`}
      </div>
    `}_renderOutlookSheet(){let e=this._isAdmin();return n`
      ${this._sheetHead("Outlook no Home Assistant")}
      <p class="sheet-note top">O CronologIA mostra o Outlook quando ele está no Home Assistant. Há dois caminhos:</p>
      <div class="help-card">
        <b>${E("briefcase")}MS365 Calendar (HACS)</b>
        <p>Cria calendários normais no Home Assistant e, com a opção de editar ligada, deixa <b>criar, mudar e apagar</b> eventos do Outlook por aqui. Precisa de um registro de app no Microsoft Entra (Azure), que é gratuito; desde 2024 isso pede uma conta de trabalho/escola ou um diretório do Entra.</p>
        <a class="text-btn" href="https://rogerselwyn.github.io/MS365-Calendar/" target="_blank" rel="noopener noreferrer">Ver o passo a passo ${E("external-link","sm")}</a>
      </div>
      <div class="help-card">
        <b>${E("link")}Link .ics publicado</b>
        <p>No Outlook na web: Configurações › Calendário › Calendários compartilhados › Publicar um calendário, e copie o link ICS. No Home Assistant, adicione um <b>Calendário remoto</b> com esse link. É só leitura e atualiza uma vez por dia.</p>
        ${e?n`<button class="text-btn" @click=${()=>this._openInHA("/config/integrations/dashboard/add?domain=remote_calendar")}>Adicionar calendário remoto ${E("chevron-right","sm")}</button>`:u}
      </div>
      <p class="sheet-note">Dica: vinculando a mesma agenda (Google ou Outlook) no app da Alexa, o que você pedir por voz também aparece aqui.</p>
    `}_renderNoCalSheet(){return n`
      ${this._sheetHead("Nenhum calend\xE1rio aceita eventos")}
      <p class="sheet-note top">Os calendários daqui são só de leitura. Adicione um que aceite edição:</p>
      ${this._renderAddCalendars()}
    `}_renderCamera(){let e=this._cam;if(!e)return u;let t=e.shots.length;return n`
      <div class="cam" role="dialog" aria-label="Digitalizar com IA">
        <video playsinline muted autoplay></video>
        ${e.flash?n`<div class="cam-flash" .key=${e.flash}></div>`:u}
        <div class="cam-top">
          <button class="cam-btn" aria-label="Fechar" @click=${()=>this._closeCamera()}>${E("x")}</button>
          <span class="cam-title">${e.chat?"Tirar foto":"Digitalizar com IA"}</span>
          ${e.torchOk?n`<button class="cam-btn ${e.torch?"on":""}" aria-label="Lanterna" @click=${()=>this._toggleTorch()}>${E("zap")}</button>`:n`<span class="cam-btn ghost"></span>`}
        </div>
        ${e.status==="error"?n`<div class="cam-msg">${E("camera")}<p>${e.error}</p><button class="btn primary" @click=${()=>this._cameraFallback()}>${E("images")}Escolher foto</button></div>`:n`<div class="cam-frame"><i></i><i></i><i></i><i></i></div>
              <p class="cam-hint">${e.status==="starting"?"Abrindo a c\xE2mera\u2026":t?`${K(t,"foto","fotos")}. Fotografe outra ou toque em Pronto.`:"Enquadre o convite ou o cart\xE3o e toque no bot\xE3o"}</p>`}
        <div class="cam-bottom">
          <div class="cam-shots">${e.shots.slice(-3).map(a=>n`<img src=${a.url} alt="" width="44" height="44" decoding="async" />`)}${t>3?n`<span>+${t-3}</span>`:u}</div>
          <button class="cam-shutter" aria-label="Fotografar" ?disabled=${e.status!=="live"||t>=6} @click=${()=>this._shoot()}><span></span></button>
          <button class="cam-done" ?disabled=${!t} @click=${()=>this._useShots()}>${E("check")}Pronto${t?` (${t})`:""}</button>
        </div>
      </div>
    `}_renderToast(){if(!this._toast)return u;let e=this._toast;return n`<div class="toast ${this._sheet?"has-sheet":""}" role="status">
      <span>${e.text}</span>
      ${e.action?n`<button @click=${()=>{this._toast=null,e.action.run()}}>${E(e.action.icon||(e.action.label==="Desfazer"?"undo-2":"arrow-right"))}${e.action.label}</button>`:u}
    </div>`}};customElements.get("cronologia-app")||customElements.define("cronologia-app",Hs);Us();var kp=document.getElementById("app"),Bs=document.createElement("cronologia-app");Bs.env=Cr();Bs.api=new lo;kp.replaceChildren(Bs);})();
