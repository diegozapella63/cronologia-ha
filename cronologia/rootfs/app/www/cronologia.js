/* CronologIA · Lit (BSD-3), Lucide icons (ISC), Barlow & Barlow Condensed (OFL) */
window.litDisableBundleWarning=true;
(()=>{(()=>{if(typeof window>"u"||window.__selectSheet)return;let i=window.__selectSheet={theme:null,icon:null,isOpen:()=>!!e},e=null,t=0,a=null,s=`
select:not([multiple]){pointer-events:none}
.ss-wrap{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;font-family:var(--ss-font);-webkit-tap-highlight-color:transparent}
dialog.ss-wrap{width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:visible}
dialog.ss-wrap::backdrop{background:transparent}
.ss-back{position:absolute;inset:0;background:var(--ss-scrim);opacity:0;transition:opacity .18s}
.ss-sheet{position:relative;width:100%;max-width:560px;max-height:min(72vh,640px);display:flex;flex-direction:column;background:var(--ss-bg);color:var(--ss-fg);border-radius:28px 28px 0 0;box-shadow:0 -8px 32px rgba(0,0,0,.25);transform:translateY(100%);transition:transform .2s cubic-bezier(.2,.8,.2,1);padding-bottom:env(safe-area-inset-bottom)}
.ss-wrap.out{pointer-events:none}
.ss-wrap.in .ss-back{opacity:1}
.ss-wrap.in .ss-sheet{transform:none}
.ss-grab{width:40px;height:4px;border-radius:2px;background:var(--ss-line2);margin:10px auto 2px;flex:none}
.ss-head{display:flex;align-items:center;gap:10px;padding:6px 10px 8px 16px;flex:none}
.ss-ic{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:9px;background:var(--ss-soft);color:var(--ss-a)}
.ss-ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ss-head b{flex:1;font-size:17px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ss-x{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:var(--ss-mut);display:grid;place-items:center;cursor:pointer;flex:none}
.ss-x:hover{background:var(--ss-soft2)}
.ss-x svg,.ss-opt svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.ss-list{overflow-y:auto;overscroll-behavior:contain;padding:0 10px 12px}
.ss-group{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ss-mut);padding:12px 12px 4px}
.ss-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:10px 12px;border:0;border-radius:14px;background:transparent;color:inherit;font:inherit;font-size:16px;line-height:1.3;text-align:left;cursor:pointer}
.ss-opt span{flex:1;min-width:0;overflow-wrap:anywhere}
.ss-opt:hover,.ss-opt:focus-visible{background:var(--ss-soft2);outline:none}
.ss-opt.on{background:var(--ss-soft);font-weight:600}
.ss-opt.on svg{color:var(--ss-a)}
.ss-opt:not(.on) svg{visibility:hidden}
.ss-opt:disabled{opacity:.45;cursor:default}
@media (min-width:700px){.ss-wrap{align-items:center}.ss-sheet{max-width:440px;border-radius:28px;transform:translateY(16px) scale(.98);opacity:0;transition:transform .16s,opacity .16s}.ss-wrap.in .ss-sheet{opacity:1}.ss-grab{display:none}.ss-head{padding-top:14px}}
@media (prefers-reduced-motion:reduce){.ss-back,.ss-sheet{transition:none}}
`,o='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',r='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',n='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',c=()=>{if(document.getElementById("ss-css"))return;let b=document.createElement("style");b.id="ss-css",b.textContent=s,(document.head||document.documentElement).appendChild(b)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",c):c();let d=b=>b.parentNode&&b.parentNode.host&&b.parentNode.nodeType===11?b.parentNode.host:b.parentNode||(b.host?b.host:null),p=b=>{let w=/rgba?\(([^)]+)\)/.exec(b||"");if(!w)return null;let S=w[1].split(/[ ,/]+/).filter(Boolean).map(Number);return{r:S[0],g:S[1],b:S[2],a:S.length>3?S[3]:1}},h=({r:b,g:w,b:S})=>(.2126*b+.7152*w+.0722*S)/255,u=(b,w)=>{let S=p(b)||(/^#([0-9a-f]{6})$/i.test(b)?{r:parseInt(b.slice(1,3),16),g:parseInt(b.slice(3,5),16),b:parseInt(b.slice(5,7),16)}:{r:100,g:160,b:240});return`rgba(${S.r},${S.g},${S.b},${w})`};function f(b){let w=getComputedStyle(b),S=J=>{for(let ee of J){let $e=w.getPropertyValue(ee).trim();if($e)return $e}return""},M=null;for(let J=b;J&&J.nodeType===1;J=d(J)){let ee=p(getComputedStyle(J).backgroundColor);if(ee&&ee.a>.5){M=h(ee)<.45;break}}M===null&&(M=!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches));let q=i.theme&&i.theme()||{};M=q.dark??M;let N=q.accent||S(["--rv-accent","--a","--accent","--cor"])||"#64b5f6",le=q.bg||S(["--rv-surface","--surface","--card"]),he=q.fg||S(["--rv-text","--text","--fg","--ink"]),pe=q.muted||S(["--rv-muted","--muted","--mut"]);return{"--ss-bg":le||(M?"#1b2229":"#ffffff"),"--ss-fg":he||(M?"#e8edf3":"#141a22"),"--ss-mut":pe||(M?"#9aa6b4":"#5b6573"),"--ss-line2":M?"rgba(255,255,255,.18)":"rgba(0,0,0,.14)","--ss-a":N,"--ss-soft":u(N,M?.22:.16),"--ss-soft2":M?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)","--ss-scrim":S(["--rv-scrim","--scrim"])||"rgba(0,0,0,.45)","--ss-font":w.fontFamily||"system-ui, sans-serif"}}function v(b){let w=b.getAttribute("aria-label");if(w)return w;let S=b.getRootNode(),M=b.getAttribute("aria-labelledby");if(M&&S.getElementById){let N=M.split(/\s+/).map(le=>(S.getElementById(le)||{}).textContent||"").join(" ").trim();if(N)return N}if(b.id&&S.querySelector){let N=S.querySelector(`label[for="${CSS.escape(b.id)}"]`);if(N)return N.textContent.trim()}let q=b.closest("label, .field");if(q){let N=q.querySelector(".flabel, .label, legend, b, span");if(N&&!N.contains(b))return N.textContent.trim()}return""}function x(b){try{let N=i.icon&&i.icon(b);if(N)return N}catch{}let w=b.getRootNode(),S=[],M=b.getAttribute("aria-labelledby");M&&w.getElementById&&M.split(/\s+/).forEach(N=>S.push(w.getElementById(N))),b.id&&w.querySelector&&S.push(w.querySelector(`label[for="${CSS.escape(b.id)}"]`));let q=b.closest("label, .field, .campo");q&&S.push(q.querySelector("label, .lbl, .flabel, .label, legend, b, span"));for(let N of S){let le=N&&!N.contains(b)&&N.querySelector("svg");if(le)return le.outerHTML}return n}function $(b){let w=b.closest?b.closest("dialog"):null;if(!w||!w.open)return!1;try{return w.matches(":modal")}catch{return!0}}function k(b){if(e||!b||b.disabled||b.multiple)return;let w=$(b),S=document.createElement(w?"dialog":"div");S.className="ss-wrap";for(let[J,ee]of Object.entries(f(b)))S.style.setProperty(J,ee);let M=v(b),q=document.createElement("div");q.className="ss-sheet",q.setAttribute("role","dialog"),q.setAttribute("aria-modal","true"),M&&q.setAttribute("aria-label",M),q.innerHTML=`<div class="ss-grab"></div><div class="ss-head"><span class="ss-ic" aria-hidden="true">${x(b)}</span><b></b><button type="button" class="ss-x" tabindex="-1" aria-label="Fechar">${o}</button></div><div class="ss-list" role="listbox"></div>`,q.querySelector(".ss-head b").textContent=M;let N=q.querySelector(".ss-list"),le=null,he=J=>{let ee=document.createElement("button");ee.type="button",ee.className=`ss-opt${J.selected?" on":""}`,ee.setAttribute("role","option"),ee.setAttribute("aria-selected",J.selected?"true":"false"),ee.disabled=J.disabled,ee.innerHTML=`<span></span>${r}`,ee.firstChild.textContent=J.label||J.textContent,ee.addEventListener("click",()=>y(J.value)),J.selected&&(le=ee),N.appendChild(ee)};for(let J of b.children)if(J.tagName==="OPTGROUP"){let ee=document.createElement("div");ee.className="ss-group",ee.textContent=J.label,N.appendChild(ee);for(let $e of J.children)$e.tagName==="OPTION"&&!$e.hidden&&he($e)}else J.tagName==="OPTION"&&!J.hidden&&he(J);let pe=document.createElement("div");if(pe.className="ss-back",S.append(pe,q),document.body.appendChild(S),e={sel:b,wrap:S,pending:null,closing:!1},w){try{S.showModal()}catch{}S.addEventListener("cancel",J=>{J.preventDefault(),g()})}pe.addEventListener("click",()=>g()),q.querySelector(".ss-x").addEventListener("click",()=>g()),S.addEventListener("keydown",J=>{if(J.key==="Escape")J.preventDefault(),J.stopPropagation(),g();else if(J.key==="ArrowDown"||J.key==="ArrowUp"){let ee=[...N.querySelectorAll(".ss-opt:not(:disabled)")],$e=ee.indexOf(document.activeElement),Oe=ee[Math.max(0,Math.min(ee.length-1,$e+(J.key==="ArrowDown"?1:-1)))];Oe&&(J.preventDefault(),Oe.focus())}});try{history.pushState(history.state,"")}catch{}requestAnimationFrame(()=>{S.classList.add("in"),le?(le.scrollIntoView({block:"center"}),le.focus({preventScroll:!0})):q.querySelector(".ss-x").focus({preventScroll:!0})})}function g(b=null){if(!e||e.closing)return;e.closing=!0,e.pending=b;let w=e,S=()=>{if(e!==w)return;e=null,w.wrap.open&&w.wrap.close(),w.wrap.classList.remove("in"),w.wrap.classList.add("out"),setTimeout(()=>w.wrap.remove(),220);let M=w.sel;w.pending!==null&&M.value!==w.pending&&(M.value=w.pending,M.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),M.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})));try{M.focus({preventScroll:!0})}catch{}};if(w.finish=S,w.byBack)return S();history.back(),setTimeout(S,400)}let y=b=>g(b);window.addEventListener("popstate",b=>{if(e){if(b.stopImmediatePropagation(),e.closing)return e.finish&&e.finish();e.byBack=!0,g()}});function _(b){let w=b.composedPath?b.composedPath():[b.target],S=w[0];if(S&&S.tagName==="SELECT")return S;if(typeof b.clientX!="number")return null;for(let M of w.slice(0,6)){if(!M||M.nodeType!==1||M===document.body||M===document.documentElement)break;for(let q of M.querySelectorAll("select")){if(q.disabled||q.multiple)continue;let N=q.getBoundingClientRect();if(N.width&&b.clientX>=N.left&&b.clientX<=N.right&&b.clientY>=N.top&&b.clientY<=N.bottom&&C(q,b.clientX,b.clientY))return q}}return null}function C(b,w,S){let M=b.style.getPropertyValue("pointer-events");b.style.setProperty("pointer-events","auto","important");let q=null;try{let N=b.getRootNode();q=(N.elementFromPoint?N:document).elementFromPoint(w,S)}catch{}return M?b.style.setProperty("pointer-events",M):b.style.removeProperty("pointer-events"),q===b}let E=b=>{let w=b.composedPath?b.composedPath()[0]:b.target;return w&&w.tagName==="SELECT"&&!w.disabled&&!w.multiple?w:null};window.addEventListener("touchstart",b=>{let w=b.touches[0];a=w?{x:w.clientX,y:w.clientY}:null},{capture:!0,passive:!0}),window.addEventListener("touchend",b=>{let w=E(b);if(!w||e)return;let S=b.changedTouches[0];a&&S&&Math.hypot(S.clientX-a.x,S.clientY-a.y)>10||(b.preventDefault(),t=Date.now(),k(w))},{capture:!0,passive:!1}),window.addEventListener("mousedown",b=>{E(b)&&b.preventDefault()},!0),window.addEventListener("click",b=>{if(e)return;let w=_(b);w&&(b.preventDefault(),b.stopPropagation(),Date.now()-t>600&&k(w))},!0),window.addEventListener("keydown",b=>{let w=E(b);!w||e||(b.key==="Enter"||b.key===" "||b.key==="F4"||b.altKey&&(b.key==="ArrowDown"||b.key==="ArrowUp"))&&(b.preventDefault(),k(w))},!0),i.open=k,i.close=()=>g()})();(function(){if(window.__haTema)return;var i={light:{bg:"#fafafa",card:"#ffffff"},dark:{bg:"#111111",card:"#1c1c1c"}},e={cores:{light:i.light,dark:i.dark},doHA:null,aplicar:o};window.__haTema=e;function t(){var h=[];try{window.parent&&window.parent!==window&&h.push(window.parent)}catch{}try{window.top&&window.top!==window&&h.indexOf(window.top)<0&&h.push(window.top)}catch{}for(var u=0;u<h.length;u++)try{var f=h[u].document,v=f&&f.querySelector("home-assistant");if(v)return{win:h[u],doc:f,el:v}}catch{}return null}function a(h){var u=document.createElement("canvas").getContext("2d");if(!u)return!1;u.fillStyle="#000",u.fillStyle=h;var f=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(u.fillStyle),v=f?[parseInt(f[1],16),parseInt(f[2],16),parseInt(f[3],16)]:(u.fillStyle.match(/\d+(\.\d+)?/g)||[0,0,0]).map(Number);return(.2126*v[0]+.7152*v[1]+.0722*v[2])/255<.5}function s(){var h=t();if(!h)return null;try{var u=h.win.getComputedStyle(h.doc.documentElement),f=u.getPropertyValue("--primary-background-color").trim(),v=u.getPropertyValue("--ha-card-background").trim()||u.getPropertyValue("--card-background-color").trim();if(!f)return null;var x=h.el.hass&&h.el.hass.themes,$=x&&typeof x.darkMode=="boolean"?x.darkMode:a(f);return{modo:$?"dark":"light",bg:f,card:v||i[$?"dark":"light"].card}}catch{return null}}function o(){var h=s(),u=document.documentElement.style;e.doHA=h?h.modo:null,["light","dark"].forEach(function(f){var v=h&&h.modo===f?{bg:h.bg,card:h.card}:i[f];e.cores[f]=v,u.getPropertyValue("--ha-bg-"+f)!==v.bg&&u.setProperty("--ha-bg-"+f,v.bg),u.getPropertyValue("--ha-card-"+f)!==v.card&&u.setProperty("--ha-card-"+f,v.card)}),d()}var r=null,n=0;function c(){n||(n=setTimeout(function(){n=0,o()},60))}function d(){var h=t();if(!(!h||r===h.doc.documentElement||typeof MutationObserver!="function"))try{new MutationObserver(c).observe(h.doc.documentElement,{attributes:!0,attributeFilter:["style","class"]}),r=h.doc.documentElement}catch{}}o();try{var p=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)");p&&p.addEventListener&&p.addEventListener("change",c)}catch{}document.addEventListener("visibilitychange",function(){document.hidden||c()}),setTimeout(o,400),setTimeout(o,2e3)})();function Gs(i=window){if(!i||i.__tecladoCalmo)return;i.__tecladoCalmo=!0;let e=i.matchMedia&&i.matchMedia("(hover: none) and (pointer: coarse)"),t=i.HTMLElement&&i.HTMLElement.prototype;if(e&&e.matches&&t&&t.focus){let r=null,n=0,c=null,d=0,p=x=>!x||!x.tagName||x.disabled||x.readOnly?!1:x.isContentEditable||x.tagName==="TEXTAREA"?!0:x.tagName==="INPUT"&&/^(text|search|email|number|tel|url|password|)$/.test((x.getAttribute("type")||"").toLowerCase()),h=x=>x.composedPath&&x.composedPath()[0]||x.target,u=()=>!!r||Date.now()-n<1e3,f=x=>{if(!c||Date.now()-d>1500)return!1;if(c===x||x.contains&&x.contains(c))return!0;let $=c.closest&&c.closest("label");return!!($&&($.contains(x)||$.htmlFor&&$.htmlFor===x.id))||!!(c.closest&&c.closest("[data-escrever]"))};i.addEventListener("pointerdown",x=>{c=h(x),d=Date.now()},!0),i.addEventListener("focusin",x=>{let $=h(x);if(!p($)){r=null;return}if(!u()&&!f($)){$.blur();return}r=$},!0),i.addEventListener("focusout",x=>{p(h(x))&&(r=null,n=Date.now())},!0);let v=t.focus;t.focus=function(){if(!(p(this)&&!u()&&!f(this)))return v.apply(this,arguments)}}let a=()=>{for(let r of[i.parent,i.top])try{if(!r||r===i)continue;let n=r.document&&r.document.scrollingElement;(r.scrollY||n&&n.scrollTop)&&r.scrollTo(0,0)}catch{}},s=0,o=()=>{a(),Date.now()<s&&i.setTimeout(o,60)};i.addEventListener("focusin",r=>{let n=r.composedPath&&r.composedPath()[0]||r.target;if(!n||!/^(INPUT|TEXTAREA)$/.test(n.tagName||""))return;let c=Date.now()>=s;s=Date.now()+900,c&&o()},!0),i.visualViewport&&i.visualViewport.addEventListener("resize",a)}function Zs(i,e=window){if(!i)return"";if(e.matchMedia&&e.matchMedia("(hover: hover) and (pointer: fine)").matches)return i.focus({preventScroll:!0}),i.scrollIntoView({block:"center"}),"foco";let t=i.getBoundingClientRect();return t.top<0||t.bottom>(e.innerHeight||0)?(i.scrollIntoView({block:"center"}),"rolou"):""}(()=>{if(window.__textareas)return;let i=()=>`textareas:${(document.title||"app").split(/[·|-]/)[0].trim()}:`,e=h=>h.dataset.size||h.id||h.name||h.getAttribute("aria-label")||h.placeholder||"",t=h=>{try{return Number(localStorage.getItem(i()+h))||0}catch{return 0}},a=(h,u)=>{try{localStorage.setItem(i()+h,String(Math.round(u)))}catch{}},s=new WeakMap,o=typeof ResizeObserver=="function"?new ResizeObserver(h=>h.forEach(({target:u})=>{let f=parseFloat(u.style.height);!f||f===u.__tsSet||(clearTimeout(s.get(u)),s.set(u,setTimeout(()=>{let v=e(u),x=parseFloat(u.style.height);v&&x&&a(v,x),u.__tsSet=x},400)))})):null,r=h=>{if(!(h instanceof HTMLTextAreaElement)||h.dataset.size==="off"||h.__tsDone)return;h.__tsDone=!0,h.style.resize="vertical";let u=e(h),f=u&&t(u);f&&(h.style.height=`${f}px`,h.__tsSet=f),o&&o.observe(h)},n=new WeakSet,c=h=>{!h||h.nodeType!==1||(h.tagName==="TEXTAREA"&&r(h),h.shadowRoot&&d(h.shadowRoot),h.querySelectorAll&&(h.querySelectorAll("textarea").forEach(r),h.querySelectorAll("*").forEach(u=>u.shadowRoot&&d(u.shadowRoot))))};function d(h){n.has(h)||(n.add(h),new MutationObserver(u=>u.forEach(f=>f.addedNodes.forEach(c))).observe(h,{childList:!0,subtree:!0}),h.querySelectorAll("textarea").forEach(r),h.querySelectorAll("*").forEach(u=>u.shadowRoot&&d(u.shadowRoot)))}window.__textareas={fit:r,keyOf:e};let p=()=>d(document.body||document.documentElement);document.body?p():document.addEventListener("DOMContentLoaded",p)})();var oa=globalThis,ns=oa.ShadowRoot&&(oa.ShadyCSS===void 0||oa.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ls=Symbol(),Xs=new WeakMap,ia=class{constructor(e,t,a){if(this._$cssResult$=!0,a!==ls)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.i,t=this.t;if(ns&&e===void 0){let a=t!==void 0&&t.length===1;a&&(e=Xs.get(t)),e===void 0&&((this.i=e=new CSSStyleSheet).replaceSync(this.cssText),a&&Xs.set(t,e))}return e}toString(){return this.cssText}},ye=i=>new ia(typeof i=="string"?i:i+"",void 0,ls),Re=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((a,s,o)=>a+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[o+1],i[0]);return new ia(t,i,ls)},wn=(i,e)=>{if(ns)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let a=document.createElement("style"),s=oa.litNonce;s!==void 0&&a.setAttribute("nonce",s),a.textContent=t.cssText,i.appendChild(a)}},eo=ns?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let a of e.cssRules)t+=a.cssText;return ye(t)})(i):i,{is:$n,defineProperty:_n,getOwnPropertyDescriptor:yn,getOwnPropertyNames:kn,getOwnPropertySymbols:An,getPrototypeOf:Sn}=Object,ga=globalThis,to=ga.trustedTypes,Dn=to?to.emptyScript:"",Mn=ga.reactiveElementPolyfillSupport,zt=(i,e)=>i,os={toAttribute(i,e){switch(e){case Boolean:i=i?Dn:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},bo=(i,e)=>!$n(i,e),ao={attribute:!0,type:String,converter:os,reflect:!1,useDefault:!1,hasChanged:bo};Symbol.metadata??=Symbol("metadata"),ga.litPropertyMetadata??=new WeakMap;var Xe=class extends HTMLElement{static addInitializer(e){this.o(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this.u&&[...this.u.keys()]}static createProperty(e,t=ao){if(t.state&&(t.attribute=!1),this.o(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let a=Symbol(),s=this.getPropertyDescriptor(e,a,t);s!==void 0&&_n(this.prototype,e,s)}}static getPropertyDescriptor(e,t,a){let{get:s,set:o}=yn(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let n=s?.call(this);o?.call(this,r),this.requestUpdate(e,n,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ao}static o(){if(this.hasOwnProperty(zt("elementProperties")))return;let e=Sn(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(zt("finalized")))return;if(this.finalized=!0,this.o(),this.hasOwnProperty(zt("properties"))){let t=this.properties,a=[...kn(t),...An(t)];for(let s of a)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[a,s]of t)this.elementProperties.set(a,s)}this.u=new Map;for(let[t,a]of this.elementProperties){let s=this.p(t,a);s!==void 0&&this.u.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let a=new Set(e.flat(1/0).reverse());for(let s of a)t.unshift(eo(s))}else e!==void 0&&t.push(eo(e));return t}static p(e,t){let a=t.attribute;return a===!1?void 0:typeof a=="string"?a:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this.v=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this.m=null,this._()}_(){this.S=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this.$(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this.P??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this.P?.delete(e)}$(){let e=new Map,t=this.constructor.elementProperties;for(let a of t.keys())this.hasOwnProperty(a)&&(e.set(a,this[a]),delete this[a]);e.size>0&&(this.v=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return wn(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this.P?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this.P?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,a){this._$AK(e,a)}C(e,t){let a=this.constructor.elementProperties.get(e),s=this.constructor.p(e,a);if(s!==void 0&&a.reflect===!0){let o=(a.converter?.toAttribute!==void 0?a.converter:os).toAttribute(t,a.type);this.m=e,o==null?this.removeAttribute(s):this.setAttribute(s,o),this.m=null}}_$AK(e,t){let a=this.constructor,s=a.u.get(e);if(s!==void 0&&this.m!==s){let o=a.getPropertyOptions(s),r=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:os;this.m=s;let n=r.fromAttribute(t,o.type);this[s]=n??this.T?.get(s)??n,this.m=null}}requestUpdate(e,t,a,s=!1,o){if(e!==void 0){let r=this.constructor;if(s===!1&&(o=this[e]),a??=r.getPropertyOptions(e),!((a.hasChanged??bo)(o,t)||a.useDefault&&a.reflect&&o===this.T?.get(e)&&!this.hasAttribute(r.p(e,a))))return;this.M(e,t,a)}this.isUpdatePending===!1&&(this.S=this.k())}M(e,t,{useDefault:a,reflect:s,wrapped:o},r){a&&!(this.T??=new Map).has(e)&&(this.T.set(e,r??t??this[e]),o!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||a||(t=void 0),this._$AL.set(e,t)),s===!0&&this.m!==e&&(this.A??=new Set).add(e))}async k(){this.isUpdatePending=!0;try{await this.S}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this.v){for(let[s,o]of this.v)this[s]=o;this.v=void 0}let a=this.constructor.elementProperties;if(a.size>0)for(let[s,o]of a){let{wrapped:r}=o,n=this[s];r!==!0||this._$AL.has(s)||n===void 0||this.M(s,void 0,o,n)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this.P?.forEach(a=>a.hostUpdate?.()),this.update(t)):this.U()}catch(a){throw e=!1,this.U(),a}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this.P?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}U(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this.S}shouldUpdate(e){return!0}update(e){this.A&&=this.A.forEach(t=>this.C(t,this[t])),this.U()}updated(e){}firstUpdated(e){}};Xe.elementStyles=[],Xe.shadowRootOptions={mode:"open"},Xe[zt("elementProperties")]=new Map,Xe[zt("finalized")]=new Map,Mn?.({ReactiveElement:Xe}),(ga.reactiveElementVersions??=[]).push("2.1.2");var cs=globalThis,so=i=>i,ra=cs.trustedTypes,oo=ra?ra.createPolicy("lit-html",{createHTML:i=>i}):void 0,ds="$lit$",We=`lit$${Math.random().toFixed(9).slice(2)}$`,ps="?"+We,Cn=`<${ps}>`,dt=document,qt=()=>dt.createComment(""),Pt=i=>i===null||typeof i!="object"&&typeof i!="function",hs=Array.isArray,wo=i=>hs(i)||typeof i?.[Symbol.iterator]=="function",ts=`[ 	
\f\r]`,Tt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,io=/-->/g,ro=/>/g,lt=RegExp(`>|${ts}(?:([^\\s"'>=/]+)(${ts}*=${ts}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),no=/'/g,lo=/"/g,$o=/^(?:script|style|textarea|title)$/i,us=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),l=us(1),wt=us(2),Vc=us(3),ve=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),co=new WeakMap,ct=dt.createTreeWalker(dt,129);function _o(i,e){if(!hs(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return oo!==void 0?oo.createHTML(e):e}var yo=(i,e)=>{let t=i.length-1,a=[],s,o=e===2?"<svg>":e===3?"<math>":"",r=Tt;for(let n=0;n<t;n++){let c=i[n],d,p,h=-1,u=0;for(;u<c.length&&(r.lastIndex=u,p=r.exec(c),p!==null);)u=r.lastIndex,r===Tt?p[1]==="!--"?r=io:p[1]!==void 0?r=ro:p[2]!==void 0?($o.test(p[2])&&(s=RegExp("</"+p[2],"g")),r=lt):p[3]!==void 0&&(r=lt):r===lt?p[0]===">"?(r=s??Tt,h=-1):p[1]===void 0?h=-2:(h=r.lastIndex-p[2].length,d=p[1],r=p[3]===void 0?lt:p[3]==='"'?lo:no):r===lo||r===no?r=lt:r===io||r===ro?r=Tt:(r=lt,s=void 0);let f=r===lt&&i[n+1].startsWith("/>")?" ":"";o+=r===Tt?c+Cn:h>=0?(a.push(d),c.slice(0,h)+ds+c.slice(h)+We+f):c+We+(h===-2?n:f)}return[_o(i,o+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),a]},Ft=class i{constructor({strings:e,_$litType$:t},a){let s;this.parts=[];let o=0,r=0,n=e.length-1,c=this.parts,[d,p]=yo(e,t);if(this.el=i.createElement(d,a),ct.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=ct.nextNode())!==null&&c.length<n;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(ds)){let u=p[r++],f=s.getAttribute(h).split(We),v=/([.?@])?(.*)/.exec(u);c.push({type:1,index:o,name:v[2],strings:f,ctor:v[1]==="."?la:v[1]==="?"?ca:v[1]==="@"?da:ht}),s.removeAttribute(h)}else h.startsWith(We)&&(c.push({type:6,index:o}),s.removeAttribute(h));if($o.test(s.tagName)){let h=s.textContent.split(We),u=h.length-1;if(u>0){s.textContent=ra?ra.emptyScript:"";for(let f=0;f<u;f++)s.append(h[f],qt()),ct.nextNode(),c.push({type:2,index:++o});s.append(h[u],qt())}}}else if(s.nodeType===8)if(s.data===ps)c.push({type:2,index:o});else{let h=-1;for(;(h=s.data.indexOf(We,h+1))!==-1;)c.push({type:7,index:o}),h+=We.length-1}o++}}static createElement(e,t){let a=dt.createElement("template");return a.innerHTML=e,a}};function pt(i,e,t=i,a){if(e===ve)return e;let s=a!==void 0?t.N?.[a]:t.O,o=Pt(e)?void 0:e._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(i),s._$AT(i,t,a)),a!==void 0?(t.N??=[])[a]=s:t.O=s),s!==void 0&&(e=pt(i,s._$AS(i,e.values),s,a)),e}var na=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}R(e){let{el:{content:t},parts:a}=this._$AD,s=(e?.creationScope??dt).importNode(t,!0);ct.currentNode=s;let o=ct.nextNode(),r=0,n=0,c=a[0];for(;c!==void 0;){if(r===c.index){let d;c.type===2?d=new va(o,o.nextSibling,this,e):c.type===1?d=new c.ctor(o,c.name,c.strings,this,e):c.type===6&&(d=new pa(o,this,e)),this._$AV.push(d),c=a[++n]}r!==c?.index&&(o=ct.nextNode(),r++)}return ct.currentNode=dt,s}V(e){let t=0;for(let a of this._$AV)a!==void 0&&(a.strings!==void 0?(a._$AI(e,a,t),t+=a.strings.length-2):a._$AI(e[t])),t++}},va=class ko{get _$AU(){return this._$AM?._$AU??this.D}constructor(e,t,a,s){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=a,this.options=s,this.D=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=pt(this,e,t),Pt(e)?e===m||e==null||e===""?(this._$AH!==m&&this._$AR(),this._$AH=m):e!==this._$AH&&e!==ve&&this.L(e):e._$litType$!==void 0?this.j(e):e.nodeType!==void 0?this.I(e):wo(e)?this.H(e):this.L(e)}B(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}I(e){this._$AH!==e&&(this._$AR(),this._$AH=this.B(e))}L(e){this._$AH!==m&&Pt(this._$AH)?this._$AA.nextSibling.data=e:this.I(dt.createTextNode(e)),this._$AH=e}j(e){let{values:t,_$litType$:a}=e,s=typeof a=="number"?this._$AC(e):(a.el===void 0&&(a.el=Ft.createElement(_o(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===s)this._$AH.V(t);else{let o=new na(s,this),r=o.R(this.options);o.V(t),this.I(r),this._$AH=o}}_$AC(e){let t=co.get(e.strings);return t===void 0&&co.set(e.strings,t=new Ft(e)),t}H(e){hs(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,a,s=0;for(let o of e)s===t.length?t.push(a=new ko(this.B(qt()),this.B(qt()),this,this.options)):a=t[s],a._$AI(o),s++;s<t.length&&(this._$AR(a&&a._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let a=so(e).nextSibling;so(e).remove(),e=a}}setConnected(e){this._$AM===void 0&&(this.D=e,this._$AP?.(e))}},ht=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,a,s,o){this.type=1,this._$AH=m,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=o,a.length>2||a[0]!==""||a[1]!==""?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=m}_$AI(e,t=this,a,s){let o=this.strings,r=!1;if(o===void 0)e=pt(this,e,t,0),r=!Pt(e)||e!==this._$AH&&e!==ve,r&&(this._$AH=e);else{let n=e,c,d;for(e=o[0],c=0;c<o.length-1;c++)d=pt(this,n[a+c],t,c),d===ve&&(d=this._$AH[c]),r||=!Pt(d)||d!==this._$AH[c],d===m?e=m:e!==m&&(e+=(d??"")+o[c+1]),this._$AH[c]=d}r&&!s&&this.W(e)}W(e){e===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},la=class extends ht{constructor(){super(...arguments),this.type=3}W(e){this.element[this.name]=e===m?void 0:e}},ca=class extends ht{constructor(){super(...arguments),this.type=4}W(e){this.element.toggleAttribute(this.name,!!e&&e!==m)}},da=class extends ht{constructor(e,t,a,s,o){super(e,t,a,s,o),this.type=5}_$AI(e,t=this){if((e=pt(this,e,t,0)??m)===ve)return;let a=this._$AH,s=e===m&&a!==m||e.capture!==a.capture||e.once!==a.once||e.passive!==a.passive,o=e!==m&&(a===m||s);s&&this.element.removeEventListener(this.name,this,a),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},pa=class{constructor(e,t,a){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(e){pt(this,e)}},En={q:ds,J:We,Z:ps,F:1,G:yo,K:na,X:wo,Y:pt,tt:va,st:ht,it:ca,et:da,ht:la,ot:pa},Tn=cs.litHtmlPolyfillSupport;Tn?.(Ft,va),(cs.litHtmlVersions??=[]).push("3.3.3");var xa=(i,e,t)=>{let a=t?.renderBefore??e,s=a._$litPart$;if(s===void 0){let o=t?.renderBefore??null;a._$litPart$=s=new va(e.insertBefore(qt(),o),o,void 0,t??{})}return s._$AI(i),s},ms=globalThis;var je=class extends Xe{constructor(){super(...arguments),this.renderOptions={host:this},this.rt=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this.rt=xa(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this.rt?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this.rt?.setConnected(!1)}render(){return ve}};je._$litElement$=!0,je.finalized=!0,ms.litElementHydrateSupport?.({LitElement:je});var zn=ms.litElementPolyfillSupport;zn?.({LitElement:je});(ms.litElementVersions??=[]).push("4.2.2");var{tt:On}=En,po=i=>i,qn=i=>i===null||typeof i!="object"&&typeof i!="function";var ho=(i,e)=>e===void 0?i?._$litType$!==void 0:i?._$litType$===e,Pn=i=>i?._$litType$?.h!=null;var Ao=i=>i.strings===void 0,uo=()=>document.createComment(""),et=(i,e,t)=>{let a=i._$AA.parentNode,s=e===void 0?i._$AB:e._$AA;if(t===void 0){let o=a.insertBefore(uo(),s),r=a.insertBefore(uo(),s);t=new On(o,r,i,i.options)}else{let o=t._$AB.nextSibling,r=t._$AM,n=r!==i;if(n){let c;t._$AQ?.(i),t._$AM=i,t._$AP!==void 0&&(c=i._$AU)!==r._$AU&&t._$AP(c)}if(o!==s||n){let c=t._$AA;for(;c!==o;){let d=po(c).nextSibling;po(a).insertBefore(c,s),c=d}}}return t},Ze=(i,e,t=i)=>(i._$AI(e,t),i),Fn={},It=(i,e=Fn)=>i._$AH=e,is=i=>i._$AH,as=i=>{i._$AR(),i._$AA.remove()},So=i=>{i._$AR()};var Me=i=>(...e)=>({_$litDirective$:i,values:e}),qe=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,a){this.nt=e,this._$AM=t,this.ct=a}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var Ot=(i,e)=>{let t=i._$AN;if(t===void 0)return!1;for(let a of t)a._$AO?.(e,!1),Ot(a,e);return!0},ha=i=>{let e,t;do{if((e=i._$AM)===void 0)break;t=e._$AN,t.delete(i),i=e}while(t?.size===0)},Do=i=>{for(let e;e=i._$AM;i=e){let t=e._$AN;if(t===void 0)e._$AN=t=new Set;else if(t.has(i))break;t.add(i),Nn(e)}};function In(i){this._$AN!==void 0?(ha(this),this._$AM=i,Do(this)):this._$AM=i}function Rn(i,e=!1,t=0){let a=this._$AH,s=this._$AN;if(s!==void 0&&s.size!==0)if(e)if(Array.isArray(a))for(let o=t;o<a.length;o++)Ot(a[o],!1),ha(a[o]);else a!=null&&(Ot(a,!1),ha(a));else Ot(this,i)}var Nn=i=>{i.type==2&&(i._$AP??=Rn,i._$AQ??=In)},Rt=class extends qe{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,a){super._$AT(e,t,a),Do(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(Ot(this,e),ha(this))}setValue(e){if(Ao(this.nt))this.nt._$AI(e,this);else{let t=[...this.nt._$AH];t[this.ct]=e,this.nt._$AI(t,this,0)}}disconnected(){}reconnected(){}};var ua=class{constructor(e){this.lt=e}disconnect(){this.lt=void 0}reconnect(e){this.lt=e}deref(){return this.lt}},ma=class{constructor(){this.ut=void 0,this.dt=void 0}get(){return this.ut}pause(){this.ut??=new Promise(e=>this.dt=e)}resume(){this.dt?.(),this.ut=this.dt=void 0}};var fa=class extends Rt{constructor(){super(...arguments),this.ft=new ua(this),this.vt=new ma}render(e,t){return ve}update(e,[t,a]){if(this.isConnected||this.disconnected(),t===this.yt)return ve;this.yt=t;let s=0,{ft:o,vt:r}=this;return(async(n,c)=>{for await(let d of n)if(await c(d)===!1)return})(t,async n=>{for(;r.get();)await r.get();let c=o.deref();if(c!==void 0){if(c.yt!==t)return!1;a!==void 0&&(n=a(n,s)),c.commitValue(n,s),s++}return!0}),ve}commitValue(e,t){this.setValue(e)}disconnected(){this.ft.disconnect(),this.vt.pause()}reconnected(){this.ft.reconnect(this),this.vt.resume()}},Uc=Me(fa),Yc=Me(class extends fa{constructor(i){if(super(i),i.type!==2)throw Error("asyncAppend can only be used in child expressions")}update(i,e){return this.rt=i,super.update(i,e)}commitValue(i,e){e===0&&So(this.rt);let t=et(this.rt);Ze(t,i)}}),mo=i=>Pn(i)?i._$litType$.h:i.strings,Wc=Me(class extends qe{constructor(i){super(i),this.bt=new WeakMap}render(i){return[i]}update(i,[e]){let t=ho(this.gt)?mo(this.gt):null,a=ho(e)?mo(e):null;if(t!==null&&(a===null||t!==a)){let s=is(i).pop(),o=this.bt.get(t);if(o===void 0){let r=document.createDocumentFragment();o=xa(m,r),o.setConnected(!1),this.bt.set(t,o)}It(o,[s]),et(o,void 0,s)}if(a!==null){if(t===null||t!==a){let s=this.bt.get(a);if(s!==void 0){let o=is(s).pop();So(i),et(i,void 0,o),It(i,[o])}}this.gt=e}else this.gt=void 0;return this.render(e)}});var Qc=Me(class extends qe{constructor(i){if(super(i),i.type!==1||i.name!=="class"||i.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(i){return" "+Object.keys(i).filter(e=>i[e]).join(" ")+" "}update(i,[e]){if(this.wt===void 0){this.wt=new Set,i.strings!==void 0&&(this._t=new Set(i.strings.join(" ").split(/\s/).filter(a=>a!=="")));for(let a in e)e[a]&&!this._t?.has(a)&&this.wt.add(a);return this.render(e)}let t=i.element.classList;for(let a of this.wt)a in e||(t.remove(a),this.wt.delete(a));for(let a in e){let s=!!e[a];s===this.wt.has(a)||this._t?.has(a)||(s?(t.add(a),this.wt.add(a)):(t.remove(a),this.wt.delete(a)))}return ve}}),Ln={},Kc=Me(class extends qe{constructor(){super(...arguments),this.St=Ln}render(i,e){return e()}update(i,[e,t]){if(Array.isArray(e)){if(Array.isArray(this.St)&&this.St.length===e.length&&e.every((a,s)=>a===this.St[s]))return ve}else if(this.St===e)return ve;return this.St=Array.isArray(e)?Array.from(e):e,this.render(e,t)}});var Jc=Me(class extends qe{constructor(){super(...arguments),this.key=m}render(i,e){return this.key=i,e}update(i,[e,t]){return e!==this.key&&(It(i),this.key=e),t}}),ba=Me(class extends qe{constructor(i){if(super(i),i.type!==3&&i.type!==1&&i.type!==4)throw Error("The `live` directive is not allowed on child or event bindings");if(!Ao(i))throw Error("`live` bindings can only contain a single expression")}render(i){return i}update(i,[e]){if(e===ve||e===m)return e;let t=i.element,a=i.name;if(i.type===3){if(e===t[a])return ve}else if(i.type===4){if(!!e===t.hasAttribute(a))return ve}else if(i.type===1&&t.getAttribute(a)===e+"")return ve;return It(i),e}});var ss=new WeakMap,Gc=Me(class extends Rt{render(i){return m}update(i,[e]){let t=e!==this.lt;return t&&this.$t(void 0),(t||this.Tt!==this.xt)&&(this.lt=e,this.Et=i.options?.host,this.$t(this.xt=i.element)),m}$t(i){if(this.lt!==void 0)if(this.isConnected||(i=void 0),typeof this.lt=="function"){let e=this.Et??globalThis,t=ss.get(e);t===void 0&&(t=new WeakMap,ss.set(e,t)),t.get(this.lt)!==void 0&&this.lt.call(this.Et,void 0),t.set(this.lt,i),i!==void 0&&this.lt.call(this.Et,i)}else this.lt.value=i}get Tt(){return typeof this.lt=="function"?ss.get(this.Et??globalThis)?.get(this.lt):this.lt?.value}disconnected(){this.Tt===this.xt&&this.$t(void 0)}reconnected(){this.$t(this.xt)}}),fo=(i,e,t)=>{let a=new Map;for(let s=e;s<=t;s++)a.set(i[s],s);return a},oe=Me(class extends qe{constructor(i){if(super(i),i.type!==2)throw Error("repeat() can only be used in text expressions")}Ct(i,e,t){let a;t===void 0?t=e:e!==void 0&&(a=e);let s=[],o=[],r=0;for(let n of i)s[r]=a?a(n,r):r,o[r]=t(n,r),r++;return{values:o,keys:s}}render(i,e,t){return this.Ct(i,e,t).values}update(i,[e,t,a]){let s=is(i),{values:o,keys:r}=this.Ct(e,t,a);if(!Array.isArray(s))return this.Pt=r,o;let n=this.Pt??=[],c=[],d,p,h=0,u=s.length-1,f=0,v=o.length-1;for(;h<=u&&f<=v;)if(s[h]===null)h++;else if(s[u]===null)u--;else if(n[h]===r[f])c[f]=Ze(s[h],o[f]),h++,f++;else if(n[u]===r[v])c[v]=Ze(s[u],o[v]),u--,v--;else if(n[h]===r[v])c[v]=Ze(s[h],o[v]),et(i,c[v+1],s[h]),h++,v--;else if(n[u]===r[f])c[f]=Ze(s[u],o[f]),et(i,s[h],s[u]),u--,f++;else if(d===void 0&&(d=fo(r,f,v),p=fo(n,h,u)),d.has(n[h]))if(d.has(n[u])){let x=p.get(r[f]),$=x!==void 0?s[x]:null;if($===null){let k=et(i,s[h]);Ze(k,o[f]),c[f]=k}else c[f]=Ze($,o[f]),et(i,s[h],$),s[x]=null;f++}else as(s[u]),u--;else as(s[h]),h++;for(;f<=v;){let x=et(i,c[v+1]);Ze(x,o[f]),c[f++]=x}for(;h<=u;){let x=s[h++];x!==null&&as(x)}return this.Pt=r,It(i,c),ve}}),Mo="important",jn=" !"+Mo,Zc=Me(class extends qe{constructor(i){if(super(i),i.type!==1||i.name!=="style"||i.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(i){return Object.keys(i).reduce((e,t)=>{let a=i[t];return a==null?e:e+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${a};`},"")}update(i,[e]){let{style:t}=i.element;if(this.Mt===void 0)return this.Mt=new Set(Object.keys(e)),this.render(e);for(let a of this.Mt)e[a]==null&&(this.Mt.delete(a),a.includes("-")?t.removeProperty(a):t[a]=null);for(let a in e){let s=e[a];if(s!=null){this.Mt.add(a);let o=typeof s=="string"&&s.endsWith(jn);a.includes("-")||o?t.setProperty(a,o?s.slice(0,-11):s,o?Mo:""):t[a]=s}}return ve}}),Xc=Me(class extends qe{constructor(i){if(super(i),i.type!==2)throw Error("templateContent can only be used in child bindings")}render(i){return this.At===i?ve:(this.At=i,document.importNode(i.content,!0))}}),bt=class extends qe{constructor(e){if(super(e),this.gt=m,e.type!==2)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(e){if(e===m||e==null)return this.kt=void 0,this.gt=e;if(e===ve)return e;if(typeof e!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(e===this.gt)return this.kt;this.gt=e;let t=[e];return t.raw=t,this.kt={_$litType$:this.constructor.resultType,strings:t,values:[]}}};bt.directiveName="unsafeHTML",bt.resultType=1;var ed=Me(bt);var Nt=class extends bt{};Nt.directiveName="unsafeSVG",Nt.resultType=2;var re=Me(Nt),go=i=>!qn(i)&&typeof i.then=="function",vo=1073741823;var rs=class extends Rt{constructor(){super(...arguments),this.Ot=vo,this.Ut=[],this.ft=new ua(this),this.vt=new ma}render(...e){return e.find(t=>!go(t))??ve}update(e,t){let a=this.Ut,s=a.length;this.Ut=t;let o=this.ft,r=this.vt;this.isConnected||this.disconnected();for(let n=0;n<t.length&&!(n>this.Ot);n++){let c=t[n];if(!go(c))return this.Ot=n,c;n<s&&c===a[n]||(this.Ot=vo,s=0,Promise.resolve(c).then(async d=>{for(;r.get();)await r.get();let p=o.deref();if(p!==void 0){let h=p.Ut.indexOf(c);h>-1&&h<p.Ot&&(p.Ot=h,p.setValue(d))}}))}return ve}disconnected(){this.ft.disconnect(),this.vt.pause()}reconnected(){this.ft.reconnect(this),this.vt.resume()}},td=Me(rs);var Hn=Symbol.for(""),Bn=i=>{if(i?.r===Hn)return i?._$litStatic$};var xo=new Map,Co=i=>(e,...t)=>{let a=t.length,s,o,r=[],n=[],c,d=0,p=!1;for(;d<a;){for(c=e[d];d<a&&(o=t[d],(s=Bn(o))!==void 0);)c+=s+e[++d],p=!0;d!==a&&n.push(o),r.push(c),d++}if(d===a&&r.push(e[a]),p){let h=r.join("$$lit$$");(e=xo.get(h))===void 0&&(r.raw=r,xo.set(h,e=r)),t=n}return i(e,...t)},ad=Co(l),sd=Co(wt);window.litDisableBundleWarning||console.warn("Lit has been loaded from a bundle that combines all core features into a single file. To reduce transfer size and parsing cost, consider using the `lit` npm package directly in your project.");var K={clapperboard:'<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2Z"/>',activity:'<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',calendar:'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',"calendar-days":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',"calendar-plus":'<path d="M16 18h6"/><path d="M16 2v3"/><path d="M19 15v6"/><path d="M21 11.5V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h8.3"/><path d="M3 9h18"/><path d="M8 2v3"/>',"calendar-clock":'<path d="M16 14v2.2l1.6 1"/><path d="M16 2v3"/><path d="M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338"/><path d="M3 9h5.859"/><path d="M8 2v3"/><circle cx="16" cy="16" r="6"/>',"calendar-range":'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M16 2v3"/><path d="M3 9h18"/><path d="M8 2v3"/><path d="M17 13h-6"/><path d="M13 17H7"/><path d="M7 13h.01"/><path d="M17 17h.01"/>',"calendar-check":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="m9 15 2 2 4-4"/>',"calendar-sync":'<path d="M11 10v4h4"/><path d="m11 14 1.535-1.605a5 5 0 018 1.5"/><path d="M16 2v3"/><path d="m21 18-1.535 1.605a5 5 0 01-8-1.5"/><path d="M21 22v-4h-4"/><path d="M21 8.517V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h3.517"/><path d="M3 9h4"/><path d="M8 2v3"/>',"calendar-x":'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="m14 13-4 4"/><path d="m10 13 4 4"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',maximize:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',minimize:'<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',"clock-3":'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',"map-pin":'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',"chevron-left":'<path d="m15 18-6-6 6-6"/>',"chevron-right":'<path d="m9 18 6-6-6-6"/>',"chevron-down":'<path d="m6 9 6 6 6-6"/>',"chevron-up":'<path d="m18 15-6-6-6 6"/>',"grip-vertical":'<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',paperclip:'<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',check:'<path d="M20 6 9 17l-5-5"/>',search:'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',"sliders-horizontal":'<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',list:'<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>',"layout-grid":'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',"columns-3":'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',moon:'<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',"sun-moon":'<path d="M12 2v2"/><path d="M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715"/><path d="M16 12a4 4 0 0 0-4-4"/><path d="m19 5-1.256 1.256"/><path d="M20 12h2"/>',"message-circle":'<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',send:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',sparkles:'<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',"clipboard-paste":'<path d="M11 14h10"/><path d="M16 4h2a2 2 0 0 1 2 2v1.344"/><path d="m17 18 4-4-4-4"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113"/><rect x="8" y="2" width="8" height="4" rx="1"/>',images:'<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>',camera:'<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',"mic-off":'<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',"scan-text":'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8h8"/><path d="M7 12h10"/><path d="M7 16h6"/>',"message-square-text":'<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M7 11h10"/><path d="M7 15h6"/><path d="M7 7h8"/>',"loader-circle":'<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',zap:'<path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"/>',"wifi-off":'<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',"external-link":'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',trash:'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',"eye-off":'<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',palette:'<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',upload:'<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',download:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',"file-text":'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',"circle-alert":'<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',"rotate-ccw":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',package:'<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',"skip-forward":'<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',"door-open":'<path d="M11 20H2"/><path d="M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"/><path d="M11 4H8a2 2 0 0 0-2 2v14"/><path d="M14 12h.01"/><path d="M22 20h-3"/>',house:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',briefcase:'<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',"party-popper":'<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>',server:'<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',cake:'<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',gift:'<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>',pill:'<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',dumbbell:'<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',stethoscope:'<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',"book-open":'<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',"circle-pause":'<circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/>',plane:'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',heart:'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',"graduation-cap":'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',baby:'<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>',dog:'<path d="M11.25 16.25h1.5L12 17z"/><path d="M16 14v.5"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309"/><path d="M8 14v.5"/><path d="M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/>',bell:'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',"arrow-right":'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',sunrise:'<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',sunset:'<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',"list-checks":'<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',library:'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',"trending-up":'<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',receipt:'<path d="M12 17V7"/><path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>',wallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',"spray-can":'<path d="M3 3h.01"/><path d="M7 5h.01"/><path d="M11 7h.01"/><path d="M3 7h.01"/><path d="M7 9h.01"/><path d="M3 11h.01"/><rect width="4" height="4" x="15" y="5"/><path d="m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2"/><path d="m13 14 8-2"/><path d="m13 19 8-2"/>',wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',"circle-check":'<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',smartphone:'<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',"user-round":'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',"undo-2":'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',"bell-ring":'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',"triangle-alert":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',syringe:'<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>',"paw-print":'<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',hourglass:'<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',trophy:'<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>',crown:'<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',award:'<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',minus:'<path d="M5 12h14"/>',handshake:'<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',archive:'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',"archive-restore":'<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h2"/><path d="M20 8v11a2 2 0 0 1-2 2h-2"/><path d="m9 15 3-3 3 3"/><path d="M12 12v9"/>',sheet:'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="3" x2="21" y1="15" y2="15"/><line x1="9" x2="9" y1="9" y2="21"/><line x1="15" x2="15" y1="9" y2="21"/>',braces:'<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',blocks:'<path d="M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2"/><rect x="14" y="2" width="8" height="8" rx="1"/>',database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',"thumbs-down":'<path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/><path d="M17 14V2"/>',"chart-column":'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',contrast:'<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',"toggle-right":'<circle cx="15" cy="12" r="3"/><rect width="20" height="14" x="2" y="5" rx="7"/>',ellipsis:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',"notebook-pen":'<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',"cloud-sun":'<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',"cloud-rain":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',"cloud-lightning":'<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>',"cloud-snow":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/>',"cloud-fog":'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 17H7"/><path d="M17 21H9"/>',wind:'<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',droplet:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',thermometer:'<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',snowflake:'<path d="M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',lightbulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',battery:'<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2M6 11v2"/>',tv:'<rect width="20" height="15" x="2" y="7" rx="2"/><path d="m17 2-5 5-5-5"/>',fuel:'<path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',"gamepad-2":'<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="2"/>',"shopping-cart":'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',"trending-down":'<path d="M22 17l-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',"arrow-up":'<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',"arrow-down":'<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'};var Qe=[{id:"vermelho",label:"Vermelho",fill:"#FF5A4F",ink:"#C42A1F"},{id:"coral",label:"Coral",fill:"#FF8A65",ink:"#C2410C"},{id:"laranja",label:"Laranja",fill:"#FFA23E",ink:"#B45309"},{id:"ouro",label:"Ouro",fill:"#F2C14E",ink:"#8A6100"},{id:"verde",label:"Verde",fill:"#8BD45F",ink:"#3F7A17"},{id:"menta",label:"Menta",fill:"#4ED3A6",ink:"#0E7A57"},{id:"turquesa",label:"Turquesa",fill:"#3CCBDA",ink:"#0B7285"},{id:"azul",label:"Azul",fill:"#62B5FF",ink:"#0B67A8"},{id:"indigo",label:"\xCDndigo",fill:"#8F9BFF",ink:"#3D4BC2"},{id:"lilas",label:"Lil\xE1s",fill:"#B99BFF",ink:"#6D3FD6"},{id:"rosa",label:"Rosa",fill:"#FF77A9",ink:"#BE185D"},{id:"grafite",label:"Grafite",fill:"#B5B9C2",ink:"#4E5560"}],Eo=["turquesa","lilas","laranja","verde","rosa","azul","ouro","coral","menta","indigo","vermelho","grafite"],me=i=>Qe.find(e=>e.id===i);function Lt(i){if(!i||typeof i!="string")return null;let e=i.trim().toLowerCase(),t=me(e)||Qe.find(p=>p.label.toLowerCase()===e||p.id===e.normalize("NFD").replace(/[\u0300-\u036f]/g,""));if(t)return t;let a=/^#?([0-9a-f]{6})$/i.exec(e);if(!a)return null;let s=p=>[0,2,4].map(h=>parseInt(p.slice(h,h+2),16)),[o,r,n]=s(a[1]),c=null,d=1/0;for(let p of Qe){let[h,u,f]=s(p.fill.slice(1)),v=2*(o-h)**2+4*(r-u)**2+3*(n-f)**2;v<d&&(d=v,c=p)}return c}var To=i=>me(Eo[i%Eo.length]);function jt(i,e){let t=i.replace("#",""),a=parseInt(t.length===3?t.replace(/./g,s=>s+s):t,16);return`rgba(${a>>16&255}, ${a>>8&255}, ${a&255}, ${e})`}function Q(i,e,t="c"){return`--${t}:${i.fill};--${t}i:${e?i.fill:i.ink};--${t}s:${jt(i.fill,e?.18:.15)};`}var fs=i=>(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();var j=(i,e,t)=>`${i} ${i===1?e:t}`,H=(i,e=38)=>i&&i.length>e?i.slice(0,e-1).trimEnd()+"\u2026":i||"",ce=i=>i&&i.charAt(0).toUpperCase()+i.slice(1);function wa(i){let e=[],t=/https?:\/\/[^\s<>"')]+/g,a=0,s;for(;s=t.exec(i||"");)s.index>a&&e.push({text:i.slice(a,s.index)}),e.push({url:s[0]}),a=s.index+s[0].length;return a<(i||"").length&&e.push({text:i.slice(a)}),e}var $a=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],Ce=["dom","seg","ter","qua","qui","sex","s\xE1b"],He=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],_a=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],$t=i=>String(i).padStart(2,"0"),L=i=>`${i.getFullYear()}-${$t(i.getMonth()+1)}-${$t(i.getDate())}`,U=i=>`${$t(i.getHours())}:${$t(i.getMinutes())}`,I=i=>{let[e,t,a]=i.split("-").map(Number);return new Date(e,t-1,a)},W=i=>new Date(i.getFullYear(),i.getMonth(),i.getDate()),F=(i,e)=>{let t=new Date(i.getFullYear(),i.getMonth(),i.getDate(),i.getHours(),i.getMinutes(),i.getSeconds());return t.setDate(t.getDate()+e),t},Ke=(i,e)=>new Date(i.getFullYear(),i.getMonth()+e,1),xe=(i,e)=>i.getFullYear()===e.getFullYear()&&i.getMonth()===e.getMonth()&&i.getDate()===e.getDate(),ae=(i,e)=>Math.round((W(i)-W(e))/864e5),tt=(i,e=0)=>F(W(i),-((i.getDay()-e+7)%7)),gs=i=>/^\d{4}-\d{2}-\d{2}$/.test(i)?I(i):new Date(i);function Ee(i){let e=-i.getTimezoneOffset(),t=e>=0?"+":"-";return`${L(i)}T${U(i)}:00${t}${$t(Math.floor(Math.abs(e)/60))}:${$t(Math.abs(e)%60)}`}function ne(i,e=new Date,{long:t=!0,cap:a=!0}={}){let s=ae(i,e),o;return s===0?o="hoje":s===1?o="amanh\xE3":s===-1?o="ontem":(o=`${$a[i.getDay()]}, ${i.getDate()} de ${t?He[i.getMonth()]:_a[i.getMonth()]}`,i.getFullYear()!==e.getFullYear()&&(o+=` de ${i.getFullYear()}`)),a?ce(o):o}var vs=i=>`${$a[i.getDay()]}, ${i.getDate()} de ${He[i.getMonth()]}`,de=(i,e=new Date)=>`${i.getDate()} ${_a[i.getMonth()]}${i.getFullYear()!==e.getFullYear()?` ${i.getFullYear()}`:""}`;function ut(i){let e=Math.round(i/6e4);if(e<1)return"agora";if(e<60)return`em ${e} min`;let t=Math.floor(e/60),a=e%60;if(t<24)return a&&t<4?`em ${t} h ${a} min`:`em ${t} h`;let s=Math.round(t/24);return`em ${j(s,"dia","dias")}`}function Ht(i){let e=Math.round(i/6e4);if(e<60)return`${e} min`;let t=Math.floor(e/60),a=e%60;return a?`${t} h ${a} min`:`${t} h`}var _t=[{id:"",label:"N\xE3o repete",short:"N\xE3o"},{id:"DAILY",label:"Todo dia",short:"Di\xE1rio"},{id:"WEEKLY",label:"Toda semana",short:"Semanal"},{id:"MONTHLY",label:"Todo m\xEAs",short:"Mensal"},{id:"YEARLY",label:"Todo ano",short:"Anual"}];function Ne(i){if(!i)return"";let e=Object.fromEntries(i.replace(/^RRULE:/,"").split(";").map(o=>o.split("="))),t=Number(e.INTERVAL||1),a={DAILY:["Todo dia","dias"],WEEKLY:["Toda semana","semanas"],MONTHLY:["Todo m\xEAs","meses"],YEARLY:["Todo ano","anos"]}[e.FREQ];if(!a)return"Repete";let s=t>1?`A cada ${t} ${a[1]}`:a[0];if(e.BYDAY&&e.FREQ==="WEEKLY"){let o={SU:"dom",MO:"seg",TU:"ter",WE:"qua",TH:"qui",FR:"sex",SA:"s\xE1b"};s+=` (${e.BYDAY.split(",").map(r=>o[r]||r).join(", ")})`}if(e.COUNT)s+=`, ${j(Number(e.COUNT),"vez","vezes")}`;else if(e.UNTIL){let o=/^(\d{4})(\d{2})(\d{2})/.exec(e.UNTIL);o&&(s+=` at\xE9 ${Number(o[3])}/${Number(o[2])}/${o[1]}`)}return s}var zo=["SU","MO","TU","WE","TH","FR","SA"];function xs(i,e){let t=/(?:^|;)BYDAY=([A-Z,0-9+-]+)/.exec(String(i||"").replace(/^RRULE:/,"")),a=t?t[1].split(",").map(o=>zo.indexOf(o.replace(/^[+-]?\d+/,""))).filter(o=>o>=0):[];if(a.length)return[...new Set(a)].sort((o,r)=>o-r);let s=/^\d{4}-\d{2}-\d{2}$/.test(e||"")?new Date(Number(e.slice(0,4)),Number(e.slice(5,7))-1,Number(e.slice(8,10))):null;return s?[s.getDay()]:[]}function bs(i,e){let t=String(i||"FREQ=WEEKLY").replace(/^RRULE:/,"").split(";").filter(s=>s&&!/^BYDAY=/.test(s)&&!/^FREQ=/.test(s)),a=[...new Set(e)].filter(s=>s>=0&&s<7).sort((s,o)=>s-o);return["FREQ=WEEKLY",...t,...a.length?[`BYDAY=${a.map(s=>zo[s]).join(",")}`]:[]].join(";")}function Oo(i,e){if(!e.length||!/^\d{4}-\d{2}-\d{2}$/.test(i||""))return i;let t=new Date(Number(i.slice(0,4)),Number(i.slice(5,7))-1,Number(i.slice(8,10)));for(let a=0;a<7&&!e.includes(t.getDay());a++)t.setDate(t.getDate()+1);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`}var yt=i=>{let e=/FREQ=(\w+)/.exec(i||"");return e?e[1]:""};async function ws(i,e=1800){let t=a=>new Promise((s,o)=>{let r=new FileReader;r.onload=()=>s(String(r.result).split(",")[1]||""),r.onerror=()=>o(r.error),r.readAsDataURL(a)});try{let a=await createImageBitmap(i,{imageOrientation:"from-image"}),s=Math.min(1,e/Math.max(a.width,a.height)),o=document.createElement("canvas");o.width=Math.round(a.width*s),o.height=Math.round(a.height*s),o.getContext("2d").drawImage(a,0,0,o.width,o.height),a.close&&a.close();let r=await new Promise(n=>o.toBlob(n,"image/jpeg",.86));return{mime:"image/jpeg",data:await t(r),url:URL.createObjectURL(r)}}catch{return{mime:i.type||"image/jpeg",data:await t(i),url:URL.createObjectURL(i)}}}function qo(i){let e=new Map(i.map(a=>[a.id,String(a.name||"").split(/\s+/).filter(Boolean)])),t=new Map;for(let a of i){let s=e.get(a.id),o=0;for(let r of i){if(r.id===a.id)continue;let n=e.get(r.id),c=0;for(;c<s.length-1&&c<n.length-1&&s[c].toLowerCase()===n[c].toLowerCase();)c++;c>=2&&c>o&&(o=c)}t.set(a.id,o?{short:s.slice(o).join(" "),group:s.slice(0,o).join(" ")}:{short:a.name,group:""})}return t}var kt=i=>l`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,at=i=>String(i).padStart(2,"0"),$s=/^\d{4}-\d{2}-\d{2}$/;function Po(i){let e=/^(\d{1,2}):(\d{2})/.exec(String(i||""));if(!e)return"";let t=Number(e[1]),a=Number(e[2]);return t<24&&a<60?`${at(t)}:${at(a)}`:""}function _s(i,e=new Date){if(!$s.test(i||""))return"";let t=I(i);return`${ce(Ce[t.getDay()])}, ${de(t,e)}`}function Vn(i,e=1){let t=tt(i,e),a=F(t,35).getMonth()===i.getMonth()?6:5;return Array.from({length:a*7},(s,o)=>F(t,o))}function Pe(i,e,{label:t="Hor\xE1rio",cls:a=""}={}){let s=Po(i);return l`<button type="button" class="pickf t ${a}" data-value=${s} aria-label=${`${t}: ${s||"sem hor\xE1rio"}`} @click=${o=>Kn(o.currentTarget,{value:s,title:t}).then(r=>r&&e(r))}>
    <span class="pf-v">${s||"--:--"}</span>${kt("clock")}
  </button>`}function Fo(i,e,{label:t="Data",cls:a="",min:s="",max:o="",weekStart:r=1}={}){let n=_s(i);return l`<button type="button" class="pickf d ${a}" data-value=${i||""} aria-label=${`${t}: ${n||"sem data"}`} @click=${c=>Jn(c.currentTarget,{value:i,title:t,min:s,max:o,weekStart:r}).then(d=>d&&e(d))}>
    <span class="pf-v">${n||"Escolher"}</span>${kt("calendar")}
  </button>`}var Un=`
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
@media (hover:hover){.wp-cell:not(.on):hover{background:var(--ss-soft)}.wp-nav:not(:disabled):hover,.wp-day:not(.on):not(:disabled):hover{background:var(--ss-soft2)}}
`,Se=null;function Yn(){if(typeof window>"u"||typeof window.addEventListener!="function"||typeof history>"u"||window.__whenPick)return;window.__whenPick={isOpen:()=>!!Se,close:()=>mt(null)};let i=()=>{if(document.getElementById("wp-css"))return;let e=document.createElement("style");e.id="wp-css",e.textContent=Un,(document.head||document.documentElement).appendChild(e)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",i):i(),window.addEventListener("popstate",e=>{if(Se){if(e.stopImmediatePropagation(),Se.closing)return Se.finish&&Se.finish();Se.byBack=!0,mt(null)}})}Yn();var Io=i=>{let e=String(i||"").trim();if(/^#[0-9a-f]{6}$/i.test(e))return{r:parseInt(e.slice(1,3),16),g:parseInt(e.slice(3,5),16),b:parseInt(e.slice(5,7),16)};let t=/rgba?\(([^)]+)\)/.exec(e);if(!t)return null;let a=t[1].split(/[ ,/]+/).filter(Boolean).map(Number);return{r:a[0],g:a[1],b:a[2]}},Wn=(i,e)=>{let t=Io(i)||{r:100,g:160,b:240};return`rgba(${t.r},${t.g},${t.b},${e})`};function Qn(i){let e=getComputedStyle(i),t=(r,n="")=>e.getPropertyValue(r).trim()||n,a=Io(t("--rv-bg")),s=a?(.2126*a.r+.7152*a.g+.0722*a.b)/255<.45:!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches),o=t("--rv-accent","#64b5f6");return{"--ss-bg":t("--rv-surface",s?"#1b2229":"#ffffff"),"--ss-fg":t("--rv-text",s?"#e8edf3":"#141a22"),"--ss-mut":t("--rv-muted",s?"#9aa6b4":"#5b6573"),"--ss-line2":s?"rgba(255,255,255,.18)":"rgba(0,0,0,.14)","--ss-a":o,"--ss-soft":Wn(o,s?.22:.16),"--ss-soft2":s?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)","--ss-scrim":t("--rv-scrim","rgba(0,0,0,.45)"),"--ss-font":e.fontFamily||"system-ui, sans-serif","--wp-on-a":t("--rv-on-accent","#ffffff"),"--wp-ink":t("--rv-accent-ink",o),"--wp-display":t("--rv-display",e.fontFamily||"system-ui, sans-serif")}}function Ro(i,e,t,a,s){return Se||typeof document>"u"?Promise.resolve(null):new Promise(o=>{let r=document.createElement("div");if(r.className="ss-wrap wp",i)for(let[p,h]of Object.entries(Qn(i)))r.style.setProperty(p,h);let n=document.createElement("div");n.className="ss-back";let c=document.createElement("div");c.className="ss-sheet",c.setAttribute("role","dialog"),c.setAttribute("aria-modal","true"),e&&c.setAttribute("aria-label",e),r.append(n,c),document.body.appendChild(r);let d=()=>xa(l`<div class="ss-grab"></div>
          <div class="ss-head"><b>${e}</b><button type="button" class="ss-x" tabindex="-1" aria-label="Fechar" @click=${()=>mt(null)}>${kt("x")}</button></div>
          ${a(t,d)}`,c);d(),Se={wrap:r,anchor:i,resolve:o,pending:null,closing:!1,byBack:!1},n.addEventListener("click",()=>mt(null)),r.addEventListener("keydown",p=>{p.key==="Escape"&&(p.preventDefault(),p.stopPropagation(),mt(null))});try{history.pushState(history.state,"")}catch{}requestAnimationFrame(()=>{r.classList.add("in");let p=c.querySelector(s)||c.querySelector(".ss-x");p&&(p.scrollIntoView({block:"nearest"}),p.focus({preventScroll:!0}))})})}function mt(i){if(!Se||Se.closing)return;Se.closing=!0,Se.pending=i;let e=Se,t=()=>{if(Se===e){Se=null,e.wrap.classList.remove("in"),e.wrap.classList.add("out"),setTimeout(()=>e.wrap.remove(),220);try{e.anchor.focus({preventScroll:!0})}catch{}e.resolve(e.pending)}};if(e.finish=t,e.byBack)return t();history.back(),setTimeout(t,400)}function Kn(i,{value:e="",title:t="Hor\xE1rio"}={}){let a=Po(e)||"09:00",s={h:Number(a.slice(0,2)),m:Number(a.slice(3,5))},o=()=>mt(`${at(s.h)}:${at(s.m)}`);return Ro(i,t,s,(n,c)=>l`<div class="wp-now" aria-live="polite">${at(n.h)}:${at(n.m)}</div>
    <div class="wp-body">
      <div class="wp-lab" id="wp-h">Hora</div>
      <div class="wp-grid wp-h" role="group" aria-labelledby="wp-h">
        ${Array.from({length:24},(d,p)=>l`<button type="button" class="wp-cell ${p===n.h?"on":""}" aria-pressed=${p===n.h?"true":"false"} @click=${()=>(n.h=p,c())}>${at(p)}</button>`)}
      </div>
      <div class="wp-lab" id="wp-m">Minutos</div>
      <div class="wp-grid wp-m" role="group" aria-labelledby="wp-m">
        ${Array.from({length:12},(d,p)=>p*5).map(d=>l`<button type="button" class="wp-cell ${d===n.m?"on":""}" aria-pressed=${d===n.m?"true":"false"} @click=${()=>(n.m=d,o())}>${at(d)}</button>`)}
      </div>
    </div>
    <div class="wp-foot"><button type="button" class="wp-ok" @click=${o}>${kt("check")}Pronto</button></div>`,".wp-h .wp-cell.on")}function Jn(i,{value:e="",title:t="Data",min:a="",max:s="",weekStart:o=1}={}){let r=new Date,n=$s.test(e||"")?e:"",c=n?I(n):a&&$s.test(a)&&a>L(r)?I(a):r,d={month:new Date(c.getFullYear(),c.getMonth(),1)},p=u=>(!a||u>=a)&&(!s||u<=s);return Ro(i,t,d,(u,f)=>{let v=u.month,x=L(F(v,-1)),$=L(new Date(v.getFullYear(),v.getMonth()+1,1)),k=g=>{u.month=new Date(v.getFullYear(),v.getMonth()+g,1),f()};return l`<div class="wp-body">
      <div class="wp-mhead" data-month=${L(v).slice(0,7)}>
        <button type="button" class="wp-nav" aria-label="Mês anterior" ?disabled=${!!a&&x<a} @click=${()=>k(-1)}>${kt("chevron-left")}</button>
        <b aria-live="polite">${ce(He[v.getMonth()])} de ${v.getFullYear()}</b>
        <button type="button" class="wp-nav" aria-label="Próximo mês" ?disabled=${!!s&&$>s} @click=${()=>k(1)}>${kt("chevron-right")}</button>
      </div>
      <div class="wp-days">
        ${[0,1,2,3,4,5,6].map(g=>l`<span class="wp-wd" aria-hidden="true">${Ce[(g+o)%7].slice(0,1).toUpperCase()}</span>`)}
        ${Vn(v,o).map(g=>{let y=L(g);return l`<button type="button" class="wp-day ${g.getMonth()!==v.getMonth()?"out":""} ${xe(g,r)?"today":""} ${y===n?"on":""}" data-d=${y} aria-label=${ne(g,r)} aria-pressed=${y===n?"true":"false"} ?disabled=${!p(y)} @click=${()=>mt(y)}>${g.getDate()}</button>`})}
      </div>
    </div>`},".wp-day.on, .wp-day.today, .wp-day:not(.out):not(:disabled)")}(function(){if(typeof window>"u"||window.tecladoComputador)return;let i='a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]',e={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:-1/0,End:1/0},t=".btn.primary, .btn.pri, .sair-salvar, [data-principal]",a="rgb(30, 142, 62)",s="form, section, .panel, .card, .sec, [role=dialog]";function o(){let h=document.activeElement;for(;h&&h.shadowRoot&&h.shadowRoot.activeElement;)h=h.shadowRoot.activeElement;return h}let r=h=>!!h&&h.getClientRects().length>0&&getComputedStyle(h).visibility!=="hidden";function n(h){return[...h.querySelectorAll(i)].filter(u=>u.tabIndex>=0&&!u.hasAttribute("data-sem-tab")&&!u.closest("[inert]")&&r(u))}function c(h,u){if(!h||!u)return null;let f=[...h.querySelectorAll(u)].filter(r);return f.length?f[f.length-1]:null}let d=(h,u)=>{for(let f=u;f;f=f.parentNode||f.host)if(f===h)return!0;return!1},p=()=>!!document.querySelector(".ss-wrap");window.tecladoComputador=function(h){let u=Object.assign({raiz:()=>document,janelas:"",grupos:".chip-row, .seg, [role=radiogroup], [role=group]",adicionar:"",principal:t,resultados:"[data-resultados]"},h||{}),f=w=>!!w&&!!w.matches&&w.matches('input[type="search"], input[data-busca], [data-busca] input'),v=w=>u.janelas&&w.closest&&w.closest(u.janelas)||u.raiz(),x=w=>{let S=v(w);return S&&[...S.querySelectorAll(u.resultados)].find(M=>w.compareDocumentPosition(M)&Node.DOCUMENT_POSITION_FOLLOWING&&y(M).length)||null},$=w=>{let S=v(w),M=S?[...S.querySelectorAll('input[type="search"], input[data-busca], [data-busca] input')].filter(q=>r(q)&&q.compareDocumentPosition(w)&Node.DOCUMENT_POSITION_FOLLOWING):[];return M.length?M[M.length-1]:null},k="li, [role=listitem], [role=option], tr, [data-resultado]",g=w=>[...w.querySelectorAll(i)].filter(S=>!!S.closest(k)&&d(w,S.closest(k))&&!S.matches("input, select, textarea")),y=w=>{let S=new Set;return g(w).filter(M=>{if(M.disabled||!r(M)||M.tabIndex<0&&!M.hasAttribute("data-res"))return!1;let q=M.closest(k);return S.has(q)?!1:(S.add(q),!0)})},_=()=>{let w=u.raiz();if(w)for(let S of w.querySelectorAll(u.resultados))for(let M of g(S))M.tabIndex>=0&&(M.tabIndex=-1,M.setAttribute("data-res",""))},C=()=>{if(!u.adicionar||typeof u.adicionar!="string")return null;let w=u.raiz(),S=w?[...w.querySelectorAll(u.adicionar)].filter(M=>!M.disabled):[];return S.find(r)||S[0]||null},E=()=>{let w=u.raiz(),S=c(w,u.janelas);if(!S){let N=o();if(S=N&&N.closest&&N!==document.body?N.closest(s):null,!S||!d(w,S))return null}let M=[...S.querySelectorAll(u.principal)].filter(N=>!N.disabled&&N.getAttribute("aria-disabled")!=="true"&&!N.closest("[inert]")&&r(N)),q=M.filter(N=>getComputedStyle(N).backgroundColor===a);return q[q.length-1]||(S.matches(u.janelas||":not(*)")?M[M.length-1]:null)||null},b=(w,S)=>{let M=(w.getAttribute("aria-label")||w.textContent||"").replace(/\s+/g," ").trim(),q=M?`${M} (${S})`:S;w.title!==q&&(w.title=q)};window.addEventListener("pointerover",w=>{if(w.pointerType&&w.pointerType!=="mouse")return;let S=w.composedPath().find(M=>M instanceof Element&&M.matches("button, a[href], [role=button]"));S&&(S===C()?b(S,"F2"):S===E()&&b(S,"F4"))},!0),window.addEventListener("keydown",w=>{if(w.defaultPrevented||w.ctrlKey||w.metaKey||w.altKey||p())return;let S=u.raiz(),M=c(S,u.janelas),q=o();if(w.key==="F2"||w.key==="F4"){if(w.shiftKey||w.repeat)return;if(w.key==="F2"){if(M||!u.adicionar)return;if(w.preventDefault(),typeof u.adicionar=="function")u.adicionar();else{let G=C();G&&G.click()}return}let P=E();if(!P)return;w.preventDefault(),w.stopPropagation(),q&&q!==P&&q.matches&&q.matches("input, textarea, select, [contenteditable]")&&q.blur(),setTimeout(()=>{let G=E()||P;G.isConnected&&G.click()},0);return}let N=P=>P&&P.closest&&P.matches("button, [role=radio]")?P.closest(u.grupos):null,le=(P,G=!0,Z=q)=>{let _e=new Set,B=[];for(let ue of n(M)){let D=N(ue);if(!D){B.push(ue);continue}if(_e.has(D))continue;_e.add(D);let V=n(D).filter(R=>N(R)===D);B.push(V.find(R=>R.classList.contains("on")||R.getAttribute("aria-checked")==="true"||R.getAttribute("aria-pressed")==="true")||V[0]||ue)}if(!B.length)return null;let O=d(M,Z)?N(Z):null,te=O?B.findIndex(ue=>N(ue)===O):B.indexOf(Z);return te<0&&!d(M,Z)&&(te=P?0:-1),!G&&(P?te<=0:te>=B.length-1)?null:P?B[(te<=0?B.length:te)-1]:B[(te+1)%B.length]},he=q&&q.closest&&q.closest(k)?q.closest(u.resultados):null;if(w.key==="Tab"){if(_(),he){let G=$(he);if(w.shiftKey&&G){w.preventDefault(),G.focus();return}if(!M)return;let Z=le(!1,!0,G||q);if(!Z)return;w.preventDefault(),Z.focus();return}if(!M)return;let P=le(w.shiftKey);if(!P)return;w.preventDefault(),P.focus();return}if(!(w.key in e)||!q||!q.closest)return;if(w.key==="ArrowDown"&&f(q)){let P=x(q),G=P?y(P):[];if(!G.length)return;_(),w.preventDefault(),w.stopPropagation(),G[0].focus();return}if(he&&(w.key==="ArrowUp"||w.key==="ArrowDown"||w.key==="Home"||w.key==="End")){let P=y(he),G=P.findIndex(Z=>Z===q||Z.contains(q));if(G<0)return;if(w.preventDefault(),w.stopPropagation(),w.key==="Home")P[0].focus();else if(w.key==="End")P[P.length-1].focus();else if(w.key==="ArrowDown")P[Math.min(P.length-1,G+1)].focus();else if(G>0)P[G-1].focus();else{let Z=$(he);Z&&Z.focus()}return}if(q.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable]'))return;let pe=q.closest(u.grupos);if(!pe||M&&!d(M,pe))return;let J=[...pe.querySelectorAll("button:not([disabled]), [role=radio], [role=tab]")].filter(P=>r(P)&&P.closest(u.grupos)===pe),ee=J.indexOf(q);if(ee<0||J.length<2)return;if(w.key==="ArrowUp"||w.key==="ArrowDown"){let P=w.key==="ArrowDown",G=q.getBoundingClientRect(),Z=G.top+G.height/2,_e=G.left+G.width/2,B=ue=>{let D=ue.getBoundingClientRect();return[D.left+D.width/2,D.top+D.height/2]},O=J.filter(ue=>ue!==q).map(ue=>[ue,...B(ue)]).filter(([,,ue])=>P?ue>Z+G.height/2:ue<Z-G.height/2);if(O.length){let ue=P?Math.min(...O.map(V=>V[2])):Math.max(...O.map(V=>V[2])),D=O.filter(V=>Math.abs(V[2]-ue)<G.height/2);D.sort((V,R)=>Math.abs(V[1]-_e)-Math.abs(R[1]-_e)),w.preventDefault(),w.stopPropagation(),D[0][0].focus();return}if(!M)return;let te=le(!P,!1);w.preventDefault(),w.stopPropagation(),te&&te.focus();return}w.preventDefault(),w.stopPropagation();let $e=e[w.key],Oe=$e===-1/0?0:$e===1/0?J.length-1:Math.max(0,Math.min(J.length-1,ee+$e));J[Oe].focus()},!0)}})();(function(){if(typeof window>"u"||window.abaNova)return;let i=/^\/(?:(?:app|hassio\/ingress)\/[^/]+|[a-z0-9]+_[a-z0-9_.-]+(?=\/|$))/,e=/^\/api\/hassio_ingress\//;function t(){let n=[];try{window.parent&&window.parent!==window&&n.push(window.parent)}catch{}try{window.top&&window.top!==window&&window.top!==window.parent&&n.push(window.top)}catch{}for(let c of n){let d;try{d=String(c.location.pathname)}catch{continue}if(e.test(d))return null;let p=i.exec(d);if(p)return c.location.origin+p[0]}return null}function a(n){let c=t();if(!c)return null;let d=String(n||"").trim();return!d||d==="/"?c:c+(d[0]==="/"?d:"/"+d)}function s(n){let c=n.composedPath?n.composedPath():[];for(let d of c)if(d&&d.nodeType===1&&d.hasAttribute("data-caminho"))return d;return null}function o(n){let c=a(n.getAttribute("data-caminho"));return c?(window.open(c,"_blank","noopener"),!0):!1}function r(n){n=n||document,!n.__abaNova&&(n.__abaNova=!0,n.addEventListener("mousedown",c=>{c.button===1&&s(c)&&t()&&c.preventDefault()},!0),n.addEventListener("auxclick",c=>{if(c.button!==1)return;let d=s(c);d&&o(d)&&(c.preventDefault(),c.stopPropagation())},!0),n.addEventListener("click",c=>{if(c.button!==0||!(c.ctrlKey||c.metaKey))return;let d=s(c);d&&o(d)&&(c.preventDefault(),c.stopImmediatePropagation())},!0))}window.abaNova={ligar:r,endereco:a}})();(function(){if(typeof window>"u"||window.dobrarTudo)return;let i=v=>`<svg class="dt-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v}</svg>`,e=i('<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>'),t=i('<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'),a=v=>v.getClientRects().length>0,s=v=>v.getAttribute("aria-expanded")!=="false",o=v=>v.getRootNode();function r(v,x=o(v),$=null){let k=v.getAttribute("data-escopo"),g=k&&k[0]==="^"?$||v.closest(k.slice(1)):k&&x.querySelector&&x.querySelector(k)||x;return!g||!g.querySelectorAll?[]:[...g.querySelectorAll(v.getAttribute("data-cabecas")||"[aria-expanded]")].filter(y=>y!==v&&y.hasAttribute("aria-expanded")&&a(y))}function n(v){for(let x of c.get(v)||[])for(let $ of v.querySelectorAll(x.janela)){if($.hasAttribute("data-sem-dobrar"))continue;let k=$.querySelector(".dobrar-linha > .dobrar-tudo");if(k&&!k.parentElement.classList.contains("dt-janela"))continue;let g=x.cabeca?$.querySelector(x.cabeca):null;if(k){let C=k.parentElement;if(g?C.previousElementSibling===g:C.parentElement===$)continue;C.remove()}let y=document.createElement("div");y.className="dobrar-linha dt-janela";let _=document.createElement("button");_.type="button",_.className="dobrar-tudo",_.tabIndex=-1,_.hidden=!0,_.setAttribute("data-cabecas",x.cabecas),_.setAttribute("data-escopo","^"+x.janela),y.appendChild(_),g?g.after(y):$.prepend(y)}}let c=new WeakMap;function d(v){if(!(!v||!v.querySelectorAll)){n(v);for(let x of v.querySelectorAll(".dobrar-tudo")){let $=r(x,v),k=$.some(s),g=k?"Fechar tudo":"Abrir tudo",y=$.length<(Number(x.getAttribute("data-min"))||2);x.hidden!==y&&(x.hidden=y),x.getAttribute("tabindex")!=="-1"&&x.setAttribute("tabindex","-1"),x.getAttribute("data-estado")!==(k?"fechar":"abrir")&&(x.setAttribute("data-estado",k?"fechar":"abrir"),x.innerHTML=`${k?e:t}<span class="dt-l">${g}</span>`),x.title!==g&&(x.title=g)}}}async function p(v){let x=o(v),$=v.getAttribute("data-escopo")||"",k=$[0]==="^"?$.slice(1):"",g=k?[...x.querySelectorAll(k)].indexOf(v.closest(k)):-1,y=()=>k?v.isConnected?v.closest(k):x.querySelectorAll(k)[g]||null:null,_=r(v,x).some(s),C=v.hasAttribute("data-todas");C&&await h(x,!0);let E=new Set;for(let b=0;b<400;b++){let w=y();if(k&&!w)break;let S=r(v,x,w).find(M=>s(M)===_&&!E.has(M));if(!S)break;E.add(S),S.click()}C&&await h(x,!1),d(x),setTimeout(()=>d(x),80)}async function h(v,x){let $=new CustomEvent("dobrartudo-todas",{detail:{liga:x,espera:null}});v.dispatchEvent($),$.detail.espera&&await $.detail.espera}let u=new WeakSet;function f(v,x={}){if(!v)return;if(x.janelas&&c.set(v,[...c.get(v)||[],...x.janelas]),u.has(v))return d(v);u.add(v);let $=!1,k=()=>{$||($=!0,requestAnimationFrame(()=>{$=!1,d(v)}))};new MutationObserver(k).observe(v,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["aria-expanded","hidden"]}),v.addEventListener("click",g=>{let y=g.target&&g.target.closest&&g.target.closest(".dobrar-tudo");y&&(g.preventDefault(),p(y))}),k()}window.dobrarTudo={observar:f,rotular:d,alternar:p}})();var No=["dom","seg","ter","qua","qui","sex","s\xE1b"],Lo={mensagem:"Mensagens",fotos:"Fotos",sugestao:"Sugest\xF5es",conversa:"Conversa"},jo={erro:"erro",cota:"sem cota",formato:"resposta fora do formato"},st=i=>String(i).padStart(2,"0"),ys=i=>`${i.getFullYear()}-${st(i.getMonth()+1)}-${st(i.getDate())}`,ya=i=>{let[e,t,a]=i.split("-").map(Number);return new Date(e,t-1,a)},Vo=i=>String(Math.round(i*10)/10).replace(".",","),Ho=i=>i>=1e3?`${Vo(i/1e3)} mil`:String(Math.round(i||0)),Bo=i=>`${i} ${i===1?"chamada":"chamadas"}`,Gn=(i,e={})=>e[i]||(i||"").replace(/^ai_task\./,"").replace(/_/g," ")||"padr\xE3o do Home Assistant",Zn=(i,e)=>{let t=new Date(i);if(!Number.isFinite(t.getTime()))return"";let a=`${st(t.getHours())}:${st(t.getMinutes())}`;return ys(t)===ys(e)?`hoje ${a}`:`${st(t.getDate())}/${st(t.getMonth()+1)} ${a}`},ka=(i,e)=>l`<a href=${i} target="_blank" rel="noopener">${e}</a>`,Xn=[[/google|gemini/,()=>l`Gemini: consumo e cota no ${ka("https://aistudio.google.com/","Google AI Studio")}, em Dashboard › Usage; o saldo dos créditos, em Billing.`],[/openai|chatgpt|gpt/,()=>l`OpenAI: consumo e custo em ${ka("https://platform.openai.com/usage","platform.openai.com/usage")}.`],[/anthropic|claude/,()=>l`Claude: consumo e custo no ${ka("https://platform.claude.com/usage","Claude Console")}; o saldo dos créditos, em ${ka("https://platform.claude.com/settings/billing","Billing")}.`]];function el(i,e={}){let t=i.map(s=>`${s} ${e[s]||""}`).join(" ").toLowerCase(),a=Xn.filter(([s])=>s.test(t));return a.length?a.map(([,s])=>l`<p class="uso-note">${s()}</p>`):l`<p class="uso-note">O consumo exato fica no painel do provedor da IA.</p>`}function Uo({u:i,day:e,onDay:t,head:a,app:s,using:o="",names:r={}}){if(!i||!i.hoje)return l`<div class="panel uso-panel" id="uso-ia">${a}<p class="panel-lead">Carregando…</p></div>`;let n=new Date,c=ys(n),d=g=>g.cota?l`<span class="s alert">${g.cota} ${g.cota>1?"vezes":"vez"} sem cota</span>`:g.erros?l`<span class="s alert">${g.erros} com erro</span>`:l`<span class="s">≈ ${Ho(g.tokens)} tokens</span>`,p=(g,y)=>l`<div class="uso-tile"><span class="k">${g}</span><span class="v">${y.chamadas||0}</span>${d(y)}</div>`,h=i.dias||[],u=Math.max(1,...h.map(g=>g.chamadas||0)),f=h.find(g=>g.dia===e)||h.find(g=>g.dia===c)||{dia:c,chamadas:0,erros:0,cota:0},v=g=>g.dia===c?"hoje":No[ya(g.dia).getDay()],x=i.semana&&i.semana.tipos||{},$=[...Object.keys(i.mes&&i.mes.ias||{}),...Object.keys(i.semana&&i.semana.ias||{}),...[].concat(o)].filter(Boolean),k=i.ultimas||[];return l`<div class="panel uso-panel" id="uso-ia">
    ${a}
    <div class="uso-tiles">${p("Hoje",i.hoje)}${p("7 dias",i.semana)}${p("Este m\xEAs",i.mes)}</div>
    <div class="uso-chart" role="group" aria-label="Chamadas de IA nos últimos 7 dias">
      ${h.map(g=>{let y=g.chamadas?Math.max(4,Math.round(g.chamadas/u*100)):0;return l`<button type="button" class="uso-bar ${g.dia===c?"today":""}" aria-pressed=${g.dia===f.dia?"true":"false"} aria-label="${v(g)}: ${Bo(g.chamadas)}" @click=${()=>t(g.dia)}><i style="height:${y}%"></i></button>`})}
    </div>
    <div class="uso-days" aria-hidden="true">${h.map(g=>l`<span>${v(g)}</span>`)}</div>
    <p class="uso-cap" aria-live="polite">${f.dia===c?"Hoje":`${No[ya(f.dia).getDay()]}, ${st(ya(f.dia).getDate())}/${st(ya(f.dia).getMonth()+1)}`}: <b>${Bo(f.chamadas)}</b>${f.erros?`, ${f.erros} com erro`:""}${f.cota?`, ${f.cota} sem cota`:""}.</p>
    ${Object.keys(x).length?l`<ul class="uso-kinds">${Object.keys(x).sort((g,y)=>x[y]-x[g]).map(g=>l`<li>${Lo[g]||g} <b>${x[g]}</b></li>`)}</ul>`:m}
    <details class="uso-last">
      <summary><svg class="uso-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg><span>Últimas chamadas${k.length?` (${k.length})`:""}</span><svg class="uso-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <ul>
        ${k.length?k.map(g=>l`<li><b>${Lo[g.tipo]||g.tipo}</b><span>${Gn(g.ia,r)}</span>${jo[g.resultado]?l`<span class="r-err">${jo[g.resultado]}</span>`:m}
                <span class="t">${Vo(g.segundos)} s · ≈ ${Ho(g.tokens)} tokens${g.imagens?` \xB7 ${g.imagens} ${g.imagens>1?"imagens":"imagem"}`:""} · ${Zn(g.quando,n)}</span></li>`):l`<li>Nenhuma chamada ainda.</li>`}
      </ul>
    </details>
    ${el($,r)}
  </div>`}var Yo=`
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
`;var tl=/[̀-ͯ]/g,Wo=i=>i.normalize("NFD").replace(tl,"").toLowerCase()||i.toLowerCase(),Aa=i=>[...String(i||"")].map(Wo).join("");function al(i,{room:e=null,query:t=""}={}){let a=Aa(t).split(/\s+/).filter(Boolean),s=c=>Aa(`${c.nome} ${c.zona||""} ${c.roomName||""}`),o=c=>a.every(d=>s(c).includes(d)),r=c=>{if(!a.length)return 0;let d=Aa(c.nome);return d.startsWith(a[0])?0:d.includes(a[0])?1:2},n=i.filter(o).sort((c,d)=>r(c)-r(d)||c.nome.localeCompare(d.nome,"pt-BR"));return e?{inRoom:n.filter(c=>c.roomId===e),others:a.length?n.filter(c=>c.roomId!==e):[]}:{inRoom:[],others:a.length?n:[]}}function sl(i,e,t){let a=Aa(t).split(/\s+/).filter(Boolean)[0];if(!a)return e;let s=[...e],o=s.map(Wo),r=-1,n=-1;for(let c=0;c<s.length&&r<0;c++){let d="";for(let p=c;p<s.length;p++){if(d+=o[p],d===a){r=c,n=p+1;break}if(!a.startsWith(d))break}}return r<0?e:i`${s.slice(0,r).join("")}<mark>${s.slice(r,n).join("")}</mark>${s.slice(n).join("")}`}function Qo({lit:i,icon:e,items:t,room:a=null,roomName:s="",value:o=null,query:r="",more:n=!1,onQuery:c,onPick:d,onMore:p,onRemove:h,onAdd:u,adding:f=!1,autofocus:v=!1,bens:x=!1}){let{html:$,nothing:k}=i,g=(C,E)=>$`<div class="eq-sel">
      <span class="eq-ic">${e("package")}</span>
      <span class="eq-tx"><b>${C.nome}</b><small>${[C.zona,C.roomName].filter(Boolean).join(" \xB7 ")||"Sem c\xF4modo"}</small></span>
      <button type="button" class="icon-btn mini" aria-label="Tirar ${C.nome}" @click=${E}>${e("x")}</button>
    </div>`;if(Array.isArray(o)){let C=o.map(w=>t.find(S=>S.id===w)).filter(Boolean),E=C.map(w=>g(w,()=>h(w.id)));if(C.length&&!f)return $`<div class="eq-pick">${E}<button type="button" class="eq-more eq-add" @click=${()=>u()}>${e("plus")}${x?"Outro bem":"Outro equipamento"}</button></div>`;let b=t.filter(w=>!o.includes(w.id));return $`<div class="eq-pick">${E}${_(b,C.length>0||v)}</div>`}let y=o?t.find(C=>C.id===o):null;if(y)return g(y,()=>d(null));return _(t,v);function _(C,E){let{inRoom:b,others:w}=al(C,{room:a,query:r}),S=1/0,M=(he,pe)=>$`<button type="button" class="eq-row" data-resultado @click=${()=>d(he.id)}>
    <span class="eq-ic">${e("package")}</span>
    <span class="eq-tx"><b>${sl($,he.nome,r)}</b>${[he.zona,pe?he.roomName:""].filter(Boolean).length?$`<small>${[he.zona,pe?he.roomName:""].filter(Boolean).join(" \xB7 ")}</small>`:k}</span>
  </button>`,q=b.slice(0,S),N=w.slice(0,Math.max(0,S-q.length)),le=k;return!r&&!a?le=$`<p class="eq-hint">Escolha o cômodo ou busque entre ${C.length} ${C.length===1?"equipamento":"equipamentos"}.</p>`:!r&&a&&!b.length?le=$`<p class="eq-hint">${x?"Nenhum bem no InventarIA.":`Nenhum equipamento em ${s}. Busque nos outros c\xF4modos.`}</p>`:r&&!b.length&&!w.length&&(le=$`<p class="eq-hint">Nada com “${r}”.</p>`),$`<div class="eq-pick">
    <label class="eq-search">${e("search")}<input type="search" .value=${r} placeholder="Procurar" aria-label=${a?`Procurar em ${s}`:"Procurar equipamento"} ?autofocus=${E} @input=${he=>c(he.target.value)} /></label>
    <div class="eq-res" data-resultados>
    ${q.length?$`<div class="eq-list">${q.map(he=>M(he,!1))}</div>`:k}
    ${N.length?$`${a?$`<div class="eq-head">Em outros cômodos</div>`:k}<div class="eq-list">${N.map(he=>M(he,!0))}</div>`:k}
    </div>
    ${le}
  </div>`}}var Ko=`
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
`;var ks="M8 0h20a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8L0 13V7z",ol="M9.7 10a2.7 2.7 0 1 0-5.4 0a2.7 2.7 0 1 0 5.4 0z";function Jo(i,e=new Date){let t=i.filter(s=>s.id!=="grafite"),a=Math.floor(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())/864e5);return t[(a%t.length+t.length)%t.length]}function Go({theme:i,onTheme:e,icon:t}){return l`<div class="seg themes" role="radiogroup" aria-label="Tema">
    ${[["auto","Sistema","smartphone"],["light","Claro","sun"],["dark","Escuro","moon"]].map(([a,s,o])=>l`<button type="button" class=${i===a?"on":""} role="radio" aria-checked=${i===a?"true":"false"} @click=${()=>e(a)}>${t(o)}<span>${s}</span></button>`)}
  </div>`}function Zo({palette:i,value:e,onPick:t}){return l`<div class="tag-swatches" role="radiogroup" aria-label="Cor do app">
    ${i.map(a=>l`<button type="button" class="tsw ${e===a.id?"on":""}" role="radio" aria-checked=${e===a.id?"true":"false"} style="--a:${a.fill}" @click=${()=>t(a.id)}>
        <svg viewBox="-5 -5 40 30" aria-hidden="true"><path class="sw-ring" d=${ks}></path><path class="sw-gap" d=${ks}></path><path class="sw-fill" d=${ks+ol}></path><path class="sw-check" d="m14.6 10.3 3.2 3.2 6.5-6.9"></path></svg>
        <span>${a.label}</span>
      </button>`)}
  </div>`}var Xo=`
  .seg.themes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; margin: 2px 0 18px; }
  .seg.themes { min-height: 50px; }
  .seg.themes button { display: flex; flex-direction: row; align-items: center; justify-content: center; gap: 7px; height: auto; min-height: 0; padding: 0 6px; font-size: 15px; }
  .seg.themes button .i { width: 18px; height: 18px; margin: 0; flex: none; }
  @media (max-width: 380px) { .seg.themes button .i { display: none; } }
  .seg.themes button.on .i { color: var(--rv-accent-ink); }
  .tag-swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; margin: 0 -6px 14px; } /* 4 por linha: as 12 em 3 linhas cheias (o PADROES.md) */
  .tsw { --sw-bg: var(--rv-surface); position: relative; display: grid; justify-items: center; gap: 4px; padding: 8px 2px 7px; border-radius: 10px; background: var(--sw-bg); cursor: pointer; -webkit-tap-highlight-color: transparent; min-width: 0; }
  @media (hover: hover) { .tsw:hover { --sw-bg: var(--rv-surface-2); } }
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
`;var ti=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],ei=["D","S","T","Q","Q","S","S"],il=["domingo","segunda","ter\xE7a","quarta","quinta","sexta","s\xE1bado"],rl=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],ft=i=>String(i).padStart(2,"0"),Ds=(i,e,t)=>`${i}-${ft(e)}-${ft(t)}`,Je=i=>Ds(i.getFullYear(),i.getMonth()+1,i.getDate()),At=(i,e)=>new Date(i.getFullYear(),i.getMonth(),i.getDate()+e);function ai(i="futuro",e=new Date){let t=new Date(e.getFullYear(),e.getMonth(),e.getDate());if(i==="passado")return[{label:"Hoje",date:Je(t)},{label:"Ontem",date:Je(At(t,-1))}];if(i==="livre")return[{label:"Hoje",date:Je(t)},{label:"Ontem",date:Je(At(t,-1))},{label:"Amanh\xE3",date:Je(At(t,1))}];let a=t.getDay(),s=(6-a+7)%7||7,o=(1-a+7)%7||7,r=[{label:"Hoje",date:Je(t)},{label:"Amanh\xE3",date:Je(At(t,1))}];return s>1&&r.push({label:"S\xE1bado",date:Je(At(t,s))}),o>1&&r.push({label:"Pr\xF3x. semana",date:Je(At(t,o))}),r}function si(i,e=new Date){return/^\d{4}-\d{2}/.test(i||"")?i.slice(0,7):`${e.getFullYear()}-${ft(e.getMonth()+1)}`}function As(i,e){let[t,a]=i.split("-").map(Number),s=new Date(t,a-1+e,1);return`${s.getFullYear()}-${ft(s.getMonth()+1)}`}function Ss(i){let[e,t]=i.split("-").map(Number),a=ti[t-1];return`${a.charAt(0).toUpperCase()}${a.slice(1)} de ${e}`}function nl(i){let[e,t,a]=i.split("-").map(Number);return`${il[new Date(e,t-1,a).getDay()]}, ${a} de ${ti[t-1]} de ${e}`}function ll(i,e=0){let[t,a]=i.split("-").map(Number),s=(new Date(t,a-1,1).getDay()-e+7)%7,o=new Date(t,a,0).getDate(),r=Array.from({length:s},()=>null);for(let n=1;n<=o;n++)r.push(Ds(t,a,n));for(;r.length%7;)r.push(null);return r}function oi({icon:i,month:e,value:t,today:a,onPick:s,onMonth:o,min:r="",max:n="",weekStart:c=0,months:d=!1,onMonths:p=null}){let[h]=e.split("-").map(Number),u=k=>(!r||k>=r)&&(!n||k<=n),f=(k,g,y)=>l`<button type="button" class="icon-btn cal-nav" aria-label=${g} ?disabled=${!y} @click=${()=>o(As(e,k))}>${i(k<0?"chevron-left":"chevron-right")}</button>`;if(d&&p){let k=g=>(!n||`${h}-${ft(g+1)}-01`<=n)&&(!r||Ds(h,g+1,new Date(h,g+1,0).getDate())>=r);return l`<div class="cal" role="group" aria-label="Escolher o mês">
      <div class="cal-head">
        ${f(-12,"Ano anterior",!r||Number(r.slice(0,4))<h)}
        <button type="button" class="cal-title" aria-label="Voltar aos dias" @click=${()=>p(!1)}>${h}</button>
        ${f(12,"Pr\xF3ximo ano",!n||Number(n.slice(0,4))>h)}
      </div>
      <div class="cal-months">
        ${rl.map((g,y)=>{let _=`${h}-${ft(y+1)}`,C=!!t&&t.slice(0,7)===_;return l`<button type="button" class="cal-month ${C?"on":""} ${a&&a.slice(0,7)===_?"today":""}" aria-pressed=${C?"true":"false"} ?disabled=${!k(y)} @click=${()=>(o(_),p(!1))}>${g}</button>`})}
      </div>
    </div>`}let v=As(e,-1),x=`${v}-${ft(new Date(Number(v.slice(0,4)),Number(v.slice(5,7)),0).getDate())}`,$=`${As(e,1)}-01`;return l`<div class="cal" role="group" aria-label="Escolher a data">
    <div class="cal-head" data-month=${e}>
      ${f(-1,"M\xEAs anterior",!r||x>=r)}
      ${p?l`<button type="button" class="cal-title" aria-live="polite" aria-label=${`${Ss(e)}: escolher o m\xEAs`} @click=${()=>p(!0)}>${Ss(e)}</button>`:l`<b class="cal-title" aria-live="polite">${Ss(e)}</b>`}
      ${f(1,"Pr\xF3ximo m\xEAs",!n||$<=n)}
    </div>
    <div class="cal-grid">
      ${ei.map((k,g)=>l`<span class="cal-wd" aria-hidden="true">${ei[(g+c)%7]}</span>`)}
      ${ll(e,c).map(k=>k?l`<button type="button" class="cal-day ${k===t?"on":""} ${k===a?"today":""}" data-d=${k} aria-pressed=${k===t?"true":"false"} aria-current=${k===a?"date":m} aria-label=${nl(k)} ?disabled=${!u(k)} @click=${()=>s(k)}>${Number(k.slice(8))}</button>`:l`<span class="cal-gap"></span>`)}
    </div>
  </div>`}var ii=`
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
  button.cal-title:hover {
    background: color-mix(in srgb, var(--rv-text) 7%, transparent);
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
  .cal-month:hover:not(:disabled):not(.on) {
    background: color-mix(in srgb, var(--rv-text) 7%, transparent);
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
  .cal-day:hover:not(:disabled) {
    background: color-mix(in srgb, var(--rv-text) 7%, transparent);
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
`;var cl=(i,e=new Date)=>ce(ne(I(i),e,{long:!1})),ri=i=>l`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,ni=/^\d{4}-\d{2}-\d{2}$/,Ms=class extends je{static properties={value:{},kind:{},min:{},max:{},weekStart:{type:Number},bid:{},none:{},label:{},_month:{state:!0},_months:{state:!0}};constructor(){super(),this.value="",this.kind="futuro",this.min="",this.max="",this.weekStart=1,this.bid="",this.none="",this.label="Data",this._month=null,this._months=!1}createRenderRoot(){return this}_pick(e){this._month=null,this._months=!1,this.dispatchEvent(new CustomEvent("pick",{detail:{value:e}}))}_toggle(){let e=L(new Date);this._months=!1,this._month=this._month?null:si(ni.test(this.value||"")?this.value:this.min&&this.min>e?this.min:this.max&&this.max<e?this.max:""),this._month&&this.updateComplete&&this.updateComplete.then(()=>{let t=this.querySelector(".cal");t&&t.scrollIntoView&&t.scrollIntoView({block:"nearest",behavior:"smooth"})})}render(){let e=ni.test(this.value||"")?this.value:"",t=o=>(!this.min||o>=this.min)&&(!this.max||o<=this.max),a=this.kind==="nenhum"?[]:ai(this.kind).filter(o=>t(o.date)),s=!!e&&!a.some(o=>o.date===e);return l`<div class="chip-row grid dp-row" role="group" aria-label=${this.label}>
        ${this.none?l`<button type="button" class="pick ${e?"":"on"}" aria-pressed=${e?"false":"true"} @click=${()=>this._pick("")}>${this.none}</button>`:m}
        ${a.map(o=>l`<button type="button" class="pick ${o.date===e?"on":""}" aria-pressed=${o.date===e?"true":"false"} data-d=${o.date} @click=${()=>this._pick(o.date)}>${o.label}</button>`)}
        <button type="button" id=${this.bid||m} class="pick dp-other ${s?"on":""}" data-value=${e} aria-pressed=${s?"true":"false"} aria-expanded=${this._month?"true":"false"} @click=${()=>this._toggle()}>
          ${ri("calendar")}<span>${s?cl(e):"Outra data"}</span>
        </button>
      </div>
      ${this._month?oi({icon:ri,month:this._month,value:e||null,today:L(new Date),min:this.min||"",max:this.max||"",weekStart:this.weekStart,months:this._months,onPick:o=>this._pick(o),onMonth:o=>this._month=o,onMonths:o=>this._months=o}):m}`}};typeof customElements<"u"&&customElements.define&&!customElements.get("date-pick")&&customElements.define("date-pick",Ms);function Bt(i,e,t,{kind:a="futuro",min:s="",max:o="",weekStart:r=1,bid:n="",none:c=""}={}){return l`<div class="field dp-field">
    <span class="flabel">${i}</span>
    <date-pick .value=${e||""} .kind=${a} .min=${s||""} .max=${o||""} .weekStart=${r} .bid=${n} .none=${c} .label=${i} @pick=${d=>t(d.detail.value)}></date-pick>
  </div>`}var Cs=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.star||"")}</svg>`,dl=3e4,pl="Uma mem\xF3ria s\xF3, da casa, compartilhada por todos os apps: o que voc\xEA escreve aqui a IA lembra em toda conversa, em qualquer um deles.";function hl(i){let e=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(i&&i.em||"");return[e?`${e[3]}/${e[2]}/${e[1]} ${e[4]}:${e[5]}`:"",i&&i.app,i&&i.quem].filter(Boolean).join(" \xB7 ")}var li=`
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
`,ci=i=>class extends i{_memoriaIaLoad(e=Date.now()){this._memIaAt&&e-this._memIaAt<dl||(this._memIaAt=e,this._memIa===void 0&&(this._memIa=null),this._memoriaIaDo("get"))}async _memoriaIaDo(e,t={}){try{let a=await this._memoriaIaCall(e,t);this._memIa={lista:Array.isArray(a&&a.lista)?a.lista:[],max:a&&a.max||60}}catch(a){return e!=="get"&&this._showToast(a&&a.message||"N\xE3o consegui salvar"),!1}return this.requestUpdate(),!0}async _memoriaIaAdd(){let e=this.renderRoot&&this.renderRoot.querySelector("#mem-ia-texto");e&&await this._memoriaIaDo("add",{texto:e.value})&&(e.value="",this._showToast("A IA vai lembrar"))}async _memoriaIaDel(e){await this._memoriaIaDo("del",{frase:e})&&this._showToast("Apagado da mem\xF3ria")}_renderMemoriaIa(){this._memoriaIaLoad();let e=this._memIa&&this._memIa.lista||[],t=this._casa?e.filter(a=>this._casa("mem",a.texto,a.app||"",a.quem||"")):e;return l`<div class="panel mem-ia" id="memoria-ia">
        ${this._secHead("sparkles","Mem\xF3ria da IA",pl)}
        <div class="mem-campo">
          <label class="label" for="mem-ia-texto">${Cs("star","lbl-ic")}O que lembrar</label>
          <textarea id="mem-ia-texto" rows="1" maxlength="240" placeholder="O café é sempre o da marca azul" aria-label="O que lembrar"></textarea>
        </div>
        <div class="ai-actions"><button class="btn nova" id="mem-ia-salvar" @click=${()=>this._memoriaIaAdd()}>${Cs("plus")}Adicionar na memória</button></div>
        ${e.length>1&&this._buscaCampo?this._buscaCampo("mem","Procurar na mem\xF3ria",!t.length,"Nenhuma frase com isso."):m}
        ${t.length?l`<ul class="mem-lista">${t.map(a=>l`<li><span><b>${a.texto}</b><small>${hl(a)}</small></span><button class="mem-del" tabindex="-1" aria-label="Apagar" @click=${()=>this._memoriaIaDel(a.id)}>${Cs("trash")}</button></li>`)}</ul>`:m}
      </div>`}};var di=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.star||"")}</svg>`,Vt=i=>String(i??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(),pi=`
  .busca-rapida { display: flex; align-items: center; position: relative; margin: 0 0 14px; }
  .busca-rapida > .i { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--rv-muted); pointer-events: none; }
  .busca-rapida input { flex: 1; min-width: 0; box-sizing: border-box; height: 50px; padding: 0 46px 0 42px; border-radius: 12px;
    border: 1px solid var(--rv-line-strong); background: var(--rv-surface-2); color: var(--rv-text); font: inherit; font-size: 16px; }
  .busca-rapida input:focus { outline: none; border-color: var(--rv-accent); }
  .busca-rapida input::-webkit-search-cancel-button { display: none; }
  .busca-rapida .busca-x { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; padding: 0;
    display: grid; place-items: center; border: 0; border-radius: 50%; background: none; color: var(--rv-muted); cursor: pointer;
    -webkit-tap-highlight-color: transparent; }
  .busca-rapida .busca-x .i { width: 18px; height: 18px; }
  .busca-nada { color: var(--rv-muted); margin: 0 0 14px; }
  .busca-linha { display: flex; align-items: center; gap: 12px; margin: 0 0 14px; }
  .busca-linha > .busca-rapida { flex: 1; min-width: 0; margin: 0; }
  .busca-linha > .dobrar-tudo { flex: none; }
  .busca-linha input { text-overflow: ellipsis; }
  [data-busca-fora] { display: none !important; }
`,hi=i=>class extends i{_buscando(e){return!!this._busca&&!!Vt(this._busca[e])}_casa(e,...t){return this._buscando(e)?Vt(t.join(" ")).includes(Vt(this._busca[e])):!0}_buscaCampo(e,t,a=!1,s="Nada encontrado.",o=m){let r=this._busca&&this._busca[e]||"",n=l`<div class="busca-rapida">${di("search")}<input id=${`busca-${e}`} type="search" autocomplete="off" enterkeyhint="search" placeholder="Procurar" aria-label=${t}
          .value=${r} @input=${c=>this._busca={...this._busca||{},[e]:c.target.value}}
          @keydown=${c=>{c.key==="Escape"&&r&&(c.stopPropagation(),this._buscaLimpar(e))}} />
        ${r?l`<button type="button" class="busca-x" aria-label="Limpar a busca" @click=${()=>this._buscaLimpar(e)}>${di("x")}</button>`:m}</div>`;return l`${o===m?n:l`<div class="busca-linha">${n}${o}</div>`}
        ${a&&this._buscando(e)?l`<p class="busca-nada" role="status">${s}</p>`:m}`}_buscaLimpar(e){let t={...this._busca||{}};delete t[e],this._busca=t}_buscaSaiu(){this._busca&&Object.keys(this._busca).length&&(this._busca={})}_buscaCartoes(e,t){let a=[...e.querySelectorAll(".panel")].filter(r=>!r.parentElement.closest(".panel")),s=!1,o=this._buscando(t)?Vt(this._busca[t]):"";for(let r of a)!o||Vt(r.textContent).includes(o)?(r.removeAttribute("data-busca-fora"),s=!0):r.setAttribute("data-busca-fora","");return s}};var Es=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.star||"")}</svg>`,ul=/(Q|More|Adding|Busy|Open|Shut)$|^(busy|err|erro|step|rec|shut|aberto|loading)$/,mi=`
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
  .sair-caixa .sair-salvar { background: var(--acao, #1e8e3e); border: 0; color: #fff; }
`,ui=(i,e)=>JSON.stringify(e.map(t=>i?i[t]:void 0)),fi=i=>class extends i{_guardaAbriu(){let e=this._form;if(!this._sheet||!e||!this._guardaSalvar(this._sheet)){this._guarda=null;return}let t=Object.keys(e).filter(a=>!ul.test(a));this._guarda={sheet:this._sheet,chaves:t,sinal:ui(e,t)},this._sair=!1}_mudou(){let e=this._guarda;return!!(e&&this._sheet===e.sheet&&this._form&&ui(this._form,e.chaves)!==e.sinal)}_fechar(){if(this._mudou()){this._sair=!0,this.requestUpdate();return}this._closeSheet()}_guardaPop(){return this._guardaPula?(this._guardaPula=!1,this.requestUpdate(),!0):this._mudou()?this._sair?(this._sair=!1,this._guarda=null,!1):(this._guardaPula=!0,this._sair=!0,history.forward(),setTimeout(()=>{this._guardaPula&&(this._guardaPula=!1,this.requestUpdate())},800),!0):!1}_sairDescartar(){this._sair=!1,this._guarda=null,this._closeSheet()}async _sairSalvar(){this._sair=!1;let e=this._guardaSalvar(this._sheet);this.requestUpdate(),e&&typeof this[e]=="function"&&await this[e]()}_renderSair(){return!this._sair||!this._mudou()?m:l`<div class="sair-fundo" @click=${e=>{e.target===e.currentTarget&&(this._sair=!1,this.requestUpdate())}}>
        <div class="sair-caixa" role="alertdialog" aria-modal="true" aria-labelledby="sair-t">
          <div class="sair-cab"><span class="ic">${Es("circle-alert")}</span><h2 id="sair-t">Salvar as mudanças?</h2></div>
          <p>Você mudou e ainda não salvou.</p>
          <div class="sair-bts">
            <button class="sair-descartar" @click=${()=>this._sairDescartar()}>${Es("x")}Descartar</button>
            <button class="sair-salvar" @click=${()=>this._sairSalvar()}>${Es("check")}Salvar</button>
          </div>
        </div>
      </div>`}};var gi="./fonts/barlow-400.woff2";var vi="./fonts/barlow-500.woff2";var xi="./fonts/barlow-600.woff2";var bi="./fonts/barlow-condensed-500.woff2";var wi="./fonts/barlow-condensed-600.woff2";var $i="./fonts/barlow-condensed-700.woff2";var _i="./fonts/caveat-var.woff2";var yi='system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',ki=`"CR Barlow", ${yi}`,Ai=`"CR Barlow Condensed", ${yi}`;function Si(){if(document.getElementById("cronologia-fonts"))return;let i=(t,a,s)=>`@font-face{font-family:"${t}";src:url(${JSON.stringify(a)}) format("woff2");font-weight:${s};font-style:normal;font-display:swap}`,e=document.createElement("style");e.id="cronologia-fonts",e.textContent=[i("CR Barlow",gi,400),i("CR Barlow",vi,500),i("CR Barlow",xi,"600 900"),i("CR Barlow Condensed",bi,500),i("CR Barlow Condensed",wi,600),i("CR Barlow Condensed",$i,"700 900"),i("CR Caveat",_i,"400 700")].join(`
`),document.head.appendChild(e)}var Sa=()=>l`<svg class="app-ic" viewBox="0 0 32 32" aria-hidden="true">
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
</svg>`;var $l="(min-width: 1000px)";function Di(i,e=""){if(!i.touches||i.touches.length!==1||window.matchMedia&&window.matchMedia($l).matches)return null;let t=i.touches[0];if(t.clientX<24||t.clientX>window.innerWidth-24)return null;let a=`input, textarea, select, [contenteditable], .grip, [data-noswipe]${e?`, ${e}`:""}`;for(let s of i.composedPath()){if(s===i.currentTarget)break;if(!(s instanceof Element))continue;if(s.matches(a))return null;let o=getComputedStyle(s);if((o.overflowX==="auto"||o.overflowX==="scroll")&&s.scrollWidth>s.clientWidth+2)return null}return{x:t.clientX,y:t.clientY,at:Date.now()}}function Mi(i,e){if(!e||!i.changedTouches||!i.changedTouches.length)return 0;let t=i.changedTouches[0],a=t.clientX-e.x,s=t.clientY-e.y;return Math.abs(a)<70||Math.abs(a)<Math.abs(s)*2||Date.now()-e.at>800?0:a<0?1:-1}async function Ts(i,e,t){for(let s=0;s<30&&i._view().name!==e;s++)await new Promise(o=>setTimeout(o,16));await i.updateComplete;let a=i.renderRoot.querySelector("main > .page, main > section");!a||!a.animate||window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches||a.animate([{opacity:0,transform:`translateX(${t>0?40:-40}px)`},{opacity:1,transform:"none"}],{duration:280,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)"})}var Ci=Re`
  :host {
    --rv-body: ${ye(ki)};
    --rv-display: ${ye(Ai)};
    /* the background and the cards are the ones of the Home Assistant theme (hatema.js, the same in all the apps); the
       grays come from them and the text, so every app of the family has the same background */
    --rv-bg: var(--ha-bg-light, #fafafa);
    --rv-surface: var(--ha-card-light, #ffffff);
    --rv-surface-2: color-mix(in srgb, var(--rv-surface) 95%, var(--rv-text));
    --rv-line: color-mix(in srgb, var(--rv-surface) 91%, var(--rv-text));
    --rv-line-strong: color-mix(in srgb, var(--rv-surface) 81%, var(--rv-text));
    --rv-text: #142026;
    --rv-text-2: #374850;
    --rv-muted: #627780;
    --rv-faint: #9aadb4;
    --rv-nav: var(--rv-surface);
    --rv-scrim: rgba(10, 26, 32, 0.42);
    --rv-shadow: 0 18px 50px rgba(15, 60, 75, 0.18);
    --rv-on-accent: #0c1a1f;
    --rv-late: #d92d20;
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
    color: var(--rv-late);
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
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 9.5em), 1fr));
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
  .seg {
    display: flex;
    background: var(--rv-surface-2);
    border-radius: 14px;
    padding: 4px;
    gap: 4px;
  }
  .seg button {
    flex: 1;
    padding: 9px 6px;
    border-radius: 10px;
    font-weight: 500;
    font-size: 14px;
    color: var(--rv-muted);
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
    background: var(--rv-surface);
    color: var(--rv-text);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    font-weight: 600;
  }
  :host([dark]) .seg button.on {
    background: var(--rv-line-strong);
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
    color: var(--rv-faint);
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
    background: var(--acao, #1e8e3e);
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
     temos em nossos temas"): o Nova <coisa> e o Adicionar <coisa> das telas em laranja, #d9480f, fora da paleta */
  .btn.nova {
    background: var(--nova, #d9480f);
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
  .menu-row {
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
  .menu-row:first-of-type {
    border-top: 0;
  }
  .menu-row .i {
    color: var(--rv-muted);
  }
  .menu-row.danger,
  .menu-row.danger .i {
    color: var(--rv-late);
  }
  .menu-row .sub {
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
    font-size: clamp(34px, 8vw, 46px);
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
`,Ei=Re`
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
  .side-add {
    flex: none;
    width: 100%;
    height: 46px;
    margin: 0 0 14px;
  }
  .side-nav,
  .side-lists {
    display: grid;
    gap: 2px;
  }
  .side-link,
  .side-list,
  .side-cal {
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
  .side-link:hover,
  .side-list:hover,
  .side-cal:hover {
    background: var(--rv-surface-2);
  }
  .side-link[aria-current="page"],
  .side-list[aria-current="page"] {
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
  .side-h {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 22px 10px 8px;
  }
  .side-h span {
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
    color: var(--rv-text);
  }
  .side-h small {
    font-size: 13px;
    color: var(--rv-muted);
  }
  .side-list,
  .side-cal {
    min-height: 38px;
    padding: 5px 10px;
    font-weight: 400;
  }
  .side-tile {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    display: grid;
    place-items: center;
    flex: none;
    background: var(--cs);
    color: var(--ci);
  }
  .side-tile .i {
    width: 15px;
    height: 15px;
  }
  .sl-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sl-num {
    font-family: var(--rv-display);
    font-size: 15px;
    font-weight: 500;
    color: var(--rv-muted);
    font-variant-numeric: tabular-nums;
  }
  .side-foot {
    margin-top: auto;
    padding: 18px 10px 0;
    font-size: 13px;
    color: var(--rv-faint);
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
    font-family: var(--rv-display);
    font-size: 17px;
    font-weight: 600;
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
  .sm-day:hover {
    background: var(--rv-surface-2);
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
  .sc-box {
    width: 18px;
    height: 18px;
    border-radius: 5px;
    display: grid;
    place-items: center;
    flex: none;
    background: var(--c);
    color: #fff;
    box-shadow: inset 0 0 0 2px var(--c);
  }
  .sc-box .i {
    width: 13px;
    height: 13px;
    stroke-width: 3;
  }
  .side-cal.off .sc-box {
    background: transparent;
  }
  .side-cal.off .sl-name {
    color: var(--rv-muted);
  }
  @media (min-width: 1000px) {
    .page.cal-page {
      max-width: 1240px;
    }
  }
  /*
   * Computador, like the InventarIA: wider, the actions at the top right, sections on the page instead
   * of cards (a big title with its icon, lines between the rows) and Agora in two columns.
   * The calendar keeps its cards (the grid needs them).
   */
  @media (min-width: 1000px) {
    .page {
      max-width: 1040px;
      padding: 28px 40px 72px;
    }
    .head-row {
      min-height: 44px;
    }
    .page > .brand-head {
      margin-bottom: 22px;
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
    .cal-title {
      flex: 1;
    }
    .cal-page .head-row {
      min-height: 56px;
    }
    .now-cols {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      gap: 0 48px;
      align-items: start;
    }
    .now-main,
    .now-side {
      min-width: 0;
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
      max-width: 1400px;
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
`;var Ti=Re`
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
  .panel.agenda > .day-head:first-child {
    margin-top: 0;
    border-top: 0;
    padding-top: 10px;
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
  @media (hover: hover) {
    .tk-row:hover {
      background: var(--cs);
    }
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
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
    margin: 2px 0 12px 2px;
  }
  .cal-title {
    min-width: 0;
  }
  .cal-title .page-title {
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
      gap: 2px;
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
    --rv-warn: #c77c02;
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
  .person-add .seg button {
    gap: 6px;
  }
  .person-add .seg .i {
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
  /* 1.59.0: whoever has no dose left today, one name each (the doses folded under Tomados (n)) */
  .meds-ready {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 16px 4px;
  }
  .ready-who {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 36px;
    padding: 3px 12px 3px 4px;
    border-radius: 999px;
    background: var(--rv-surface-2);
    font-size: 14px;
    color: var(--rv-muted);
  }
  .ready-who b {
    color: var(--rv-text);
    font-weight: 600;
  }
  .ready-who .avatar {
    width: 26px;
    height: 26px;
    font-size: 13px;
  }
  .ready-who > .i {
    width: 17px;
    height: 17px;
    stroke-width: 2.6;
    color: var(--rv-ok);
  }
  .ready-who.skipped > .i {
    color: var(--rv-warn);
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
    color: var(--rv-late);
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
  .dose-btn.agora {
    background: var(--rv-accent);
    border-color: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  .dose-btn.atrasado {
    background: var(--rv-late);
    border-color: var(--rv-late);
    color: #fff;
  }
  :host([dark]) .dose-btn.atrasado {
    color: #1a0806;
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
  .part-opt {
    min-height: 36px;
    border-radius: 999px;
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
    background: var(--rv-accent-soft);
    border-color: var(--rv-accent);
    color: var(--rv-accent-ink);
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
  .wdp-row {
    display: flex;
    gap: 6px;
    margin-top: 10px;
  }
  .wdp {
    width: 40px;
    height: 40px;
    border-radius: 50%;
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
  .person-add {
    display: grid;
    gap: 10px;
    padding: 12px 0 4px;
    border-top: 1px solid var(--rv-line);
  }
  .person-add .field-sub {
    display: grid;
    gap: 6px;
    font-size: 13px;
    color: var(--rv-muted);
  }
  .person-add .select.sm {
    width: 100%;
    max-width: 100%;
  }
  .person-add-acts {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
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

  .panel.prize {
    padding: 14px 16px 6px;
  }
  .prize-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .prize-ic {
    width: 44px;
    height: 44px;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 14px;
    background: rgba(242, 193, 78, 0.22);
    color: #b58200;
  }
  :host([dark]) .prize-ic {
    color: #f2c14e;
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
  .panel.prize.set .prize-ic {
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
    margin-top: 12px;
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
    margin-top: 12px;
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
  @media (min-width: 1000px) {
    .score-actions .btn {
      flex: none;
      width: 250px;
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
  .extrato .ext-day {
    padding: 10px 16px 2px;
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--rv-muted);
  }
  .extrato .ext-day:first-of-type {
    padding-top: 0;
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
  .hist-open:hover {
    background: var(--rv-surface-2);
  }
  .plog-result {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0 12px;
    margin-bottom: 4px;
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
  .bring-row:hover {
    background: var(--rv-surface-2);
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
      gap: 1px;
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
  .chip-row.quem,
  .chip-row.care-pick {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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
  .dm-who {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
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
  .demerit.dm-edit > .i {
    flex: none;
    color: var(--rv-muted);
  }
  /* Recompensas › Para pontuar hoje › Próximas rotinas */
  .future-note {
    margin: 0;
    padding: 2px 16px 6px;
    font-size: 13px;
    line-height: 1.45;
    color: var(--rv-muted);
  }
  @media (min-width: 1000px) {
    .page:not(.cal-page) .future-note {
      padding-left: 0;
      padding-right: 0;
    }
  }
  /* Mais › Placar › Deméritos: the card has no padding of its own (the rows go edge to edge),
     so the heading and the text get the same 16 px as the rows */
  .panel.demerits-set > .mais-head,
  .panel.demerits-set > .panel-lead {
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
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 9.5em), 1fr));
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
  .shortcut .field {
    margin-bottom: 0;
  }
  .copy-row {
    display: grid;
    gap: 8px;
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
    background: linear-gradient(to right, transparent, var(--rv-surface-2) 62%);
  }
  .tabs-fim.esq {
    left: 1px;
    padding-left: 6px;
    border-radius: 12px 0 0 12px;
    background: linear-gradient(to left, transparent, var(--rv-surface-2) 62%);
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
    padding-right: 30px;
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
    right: 0;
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
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 7em), 1fr));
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
`;var zs=class{constructor(e,t){this.url=e,this.onStatus=t,this.nextId=1,this.pending=new Map,this.subs=new Set,this.byId=new Map,this.queue=[],this.open=!1,this.everOpened=!1,this.backoff=1e3,this.reconnectHandlers=[],this._connect()}_connect(){let e=new WebSocket(this.url);this.ws=e,e.onopen=()=>{this.open=!0,this.backoff=1e3;let t=this.everOpened;this.everOpened=!0;for(let a of this.subs)this._startSub(a);for(let a of this.queue.splice(0))e.send(a);if(this.onStatus&&this.onStatus(!0),t)for(let a of this.reconnectHandlers)a()},e.onmessage=t=>{let a;try{a=JSON.parse(t.data)}catch{return}if(a.type==="result"){let s=this.pending.get(a.id);if(!s)return;if(this.pending.delete(a.id),a.success)s.resolve(a.result);else{let o=new Error(a.error&&a.error.message||"Falhou");o.code=a.error&&a.error.code,a.error&&a.error.page&&(o.page=a.error.page),s.reject(o)}}else if(a.type==="event"){let s=this.byId.get(a.id);s&&s.cb(a.event)}},e.onclose=()=>{let t=this.open;this.open=!1,this.byId.clear();for(let[,a]of this.pending){let s=new Error("Sem conex\xE3o com o CronologIA");s.code="disconnected",a.reject(s)}this.pending.clear(),t&&this.onStatus&&this.onStatus(!1),setTimeout(()=>this._connect(),this.backoff),this.backoff=Math.min(this.backoff*2,15e3)}}onReconnect(e){this.reconnectHandlers.push(e)}_send(e){let t=JSON.stringify(e);this.open?this.ws.send(t):this.queue.push(t)}sendMessagePromise(e){let t=this.nextId++;return new Promise((a,s)=>{this.pending.set(t,{resolve:a,reject:s}),this._send({...e,id:t})})}subscribeMessage(e,t){let a={cb:e,msg:t,id:null,first:null};this.subs.add(a);let s=new Promise((o,r)=>{a.first={resolve:o,reject:r}});return this.open&&this._startSub(a),s.then(()=>async()=>{this.subs.delete(a),a.id!=null&&(this.byId.delete(a.id),this.open&&this.sendMessagePromise({type:"unsubscribe_events",subscription:a.id}).catch(()=>{}))})}_startSub(e){let t=this.nextId++;e.id=t,this.byId.set(t,e),this.pending.set(t,{resolve:()=>{e.first&&e.first.resolve(),e.first=null},reject:a=>{a.code!=="disconnected"&&(this.byId.delete(t),this.subs.delete(e),e.first&&e.first.reject(a),e.first=null)}}),this.ws.send(JSON.stringify({...e.msg,id:t}))}};function Ut(){for(let i of[window.parent,window.top])try{if(!i||i===window)continue;let e=i.document.querySelector("home-assistant");if(e&&e.hass)return e.hass}catch{}return null}var zi=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;function qi(){let i=Ut();return i&&i.themes&&typeof i.themes.darkMode=="boolean"?i.themes.darkMode:!!(zi&&zi.matches)}function Oi(){for(let i of[window.parent,window.top])try{if(i&&i!==window&&i.document.querySelector("home-assistant"))return i}catch{}return window.parent}function Pi(){return{topbar:!(window.parent!==window),haptic(e){try{let t=Oi();t!==window&&t.dispatchEvent(new t.CustomEvent("haptic",{detail:e}))}catch{}},openInHA(e){try{let t=Oi();if(t!==window&&t.document){t.history.pushState(null,"",e),t.dispatchEvent(new t.CustomEvent("location-changed",{detail:{replace:!1}}));return}}catch{}window.open(e,"_top")}}}var Da=class{constructor(){let e=new URL("ws",location.href);e.protocol=location.protocol==="https:"?"wss:":"ws:",this.statusHandlers=[],this.conn=new zs(e.href,t=>this.statusHandlers.forEach(a=>a(t)))}onStatus(e){this.statusHandlers.push(e)}onReconnect(e){this.conn.onReconnect(e)}call(e,t={}){return this.conn.sendMessagePromise({type:e,...t})}bootstrap(){return this.call("cronologia/bootstrap")}registry(){return this.call("cronologia/registry")}subscribeCalendars(e){return this.conn.subscribeMessage(e,{type:"cronologia/subscribe_calendars"})}subscribePrefs(e){return this.conn.subscribeMessage(e,{type:"cronologia/prefs/subscribe"})}subscribeEvents(e,t,a,s){return this.conn.subscribeMessage(s,{type:"calendar/event/subscribe",entity_id:e,start:t,end:a})}listEvents(e,t,a){return this.call("cronologia/events/list",{entity_id:e,start:t,end:a})}createEvent(e,t){return this.call("calendar/event/create",{entity_id:e,event:t})}updateEvent(e,t,a,{recurrenceId:s,range:o}={}){let r={entity_id:e,uid:t,event:a};return s&&(r.recurrence_id=s),o&&(r.recurrence_range=o),this.call("calendar/event/update",r)}deleteEvent(e,t,{recurrenceId:a,range:s}={}){let o={entity_id:e,uid:t};return a&&(o.recurrence_id=a),s&&(o.recurrence_range=s),this.call("calendar/event/delete",o)}setCalendarPrefs(e,t){return this.call("cronologia/prefs/set_calendar",{entity_id:e,prefs:t})}setAppPrefs(e){return this.call("cronologia/prefs/set_app",{prefs:e})}aiStatus(){return this.call("cronologia/ai/status")}subscribeHome(e){return this.conn.subscribeMessage(e,{type:"cronologia/home/subscribe"})}skipCheck(e){return this.call("cronologia/check/set",{key:e,done:!0,kind:"rotina",skip:!0})}setCheck(e,t,a,s,o){return this.call("cronologia/check/set",{key:e,done:t,kind:a,...s?{who:s}:{},...o?{frac:o}:{}})}checkPart(e,t,a){return this.call("cronologia/check/part",{key:e,frac:t,...a?{who:a}:{}})}maintDone(e,t,a){return this.call("cronologia/maint/done",{entity_id:e,uid:t,...a?{who:a}:{}})}catalogBulk(e,t){return this.call("cronologia/catalog/bulk",{acao:e,itens:t})}toTomorrow(e,t,a=!1){return this.call("cronologia/event/tomorrow",{entity_id:e,uid:t,...a?{para:"hoje"}:{}})}maintSkip(e,t){return this.call("cronologia/maint/skip",{entity_id:e,uid:t})}scoreReassign(e,t){return this.call("cronologia/score/reassign",{key:e,who:t})}scoreExtra(e,t,a){return this.call("cronologia/score/extra",{who:e,points:t,title:a})}scoreDemerit(e,t){return this.call("cronologia/score/demerit",{demerit:e,who:t})}scoreRemove(e){return this.call("cronologia/score/remove",{key:e})}scoreLog(e,t,a,s){return this.call("cronologia/score/log",{before:e,limit:t,...a?{from:a,to:s}:{}})}scoreRestore(e){return this.call("cronologia/score/restore",{key:e})}scorePrizes(e,t,a){return this.call("cronologia/score/prizes",{period:e,shared:t,per:a})}scoreReward(e,t){return this.call("cronologia/score/reward",{period:e,text:t})}scoreDelivered(e,t){return this.call("cronologia/score/delivered",{period:e,delivered:t})}maintUndo(e,t){return this.call("cronologia/maint/undo",{entity_id:e,uid:t})}payBill(e,t){return this.call("cronologia/contas/pagar",{conta:e,...t?{valor:t}:{}})}unpayBill(e){return this.call("cronologia/contas/desfazer",{conta:e})}newBill(e){return this.call("cronologia/contas/nova",{conta:e})}dataUrl(e){return new URL(`api/export/${e}`,location.href).href}async importData(e){let t=await fetch(new URL("api/import",location.href),{method:"POST",headers:{"content-type":"application/octet-stream","x-file-name":encodeURIComponent(e.name||"")},body:e}),a=await t.json().catch(()=>({}));if(!t.ok)throw new Error(a.error||`Erro ${t.status}`);return a}versions(){return this.call("cronologia/versions/list")}restoreVersion(e){return this.call("cronologia/versions/restore",{name:e})}backups(){return this.call("cronologia/backups/list")}createBackup(){return this.call("cronologia/backups/create")}restoreBackup(e){return this.call("cronologia/backups/restore",{name:e})}resetData(){return this.call("cronologia/data/reset")}addTodo(e,t){return this.call("cronologia/todo/add",{entity_id:e,task:t})}memoriaNow(e=!1,t=new Date,a=!1){let s=o=>String(o).padStart(2,"0");return this.call("cronologia/memoria/agora",{fresh:e,...a?{casa:!0}:{},hora:`${s(t.getHours())}:${s(t.getMinutes())}`,dia:`${t.getFullYear()}-${s(t.getMonth()+1)}-${s(t.getDate())}`})}memoriaIa(e,t={}){return this.call(`cronologia/memoria_ia/${e}`,t)}aiUsage(){return this.call("cronologia/ai/usage")}bringPreview(e){return this.call("cronologia/todo/bring_preview",{entity_id:e})}bring(e,t,a,s=!0){return this.call("cronologia/todo/bring",{entity_id:e,calendar:t,uids:a,remove:s})}setTodo(e,t,a,s=""){return this.call("cronologia/todo/set",{entity_id:e,uid:t,done:a,who:s})}testAlert(e){return this.call("cronologia/notify/test",{person:e})}testScoreReminder(){return this.call("cronologia/score/remind_test",{})}exportUrl({calendars:e,start:t,end:a}){let s=new URL("api/export/ics",location.href);return s.searchParams.set("calendars",e.join(",")),s.searchParams.set("start",t),s.searchParams.set("end",a),s.href}voiceStatus(e=!1){return this.call("cronologia/voice/status",e?{fresh:!0}:{})}async voiceText(e){let t=await fetch(new URL("api/voice",location.href),{method:"POST",headers:{"content-type":"application/octet-stream"},body:e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength)}),a=await t.json().catch(()=>({}));if(!t.ok){let s=new Error(a.error||`Erro ${t.status}`);throw s.code=a.code,s}return a}async chat(e){let t=await fetch(new URL("api/chat",location.href),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(e)}),a=await t.json().catch(()=>({}));if(!t.ok){let s=new Error(a.error||`Erro ${t.status}`);throw s.code=a.code,s}return a}async extract(e){let t=await fetch(new URL("api/extract",location.href),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(e)}),a=await t.json().catch(()=>({}));if(!t.ok){let s=new Error(a.error||`Erro ${t.status}`);throw s.code=a.code,s}return a}};var qs={remedio:{tag:"#rem\xE9dio",label:"Rem\xE9dio",fields:{dose:"Dose",who:"Quem toma",alert:"Aviso no celular"}},conta:{tag:"#conta",label:"Conta a pagar",fields:{value:"Valor"}},rotina:{tag:"#rotina",label:"Rotina da casa",fields:{who:"Quem faz",points:"Pontos",period:"Per\xEDodo",after:"Volta",history:"Feito em",room:"C\xF4modo",equip:"Equipamento"}},manutencao:{tag:"#manuten\xE7\xE3o",label:"Manuten\xE7\xE3o",fields:{who:"Quem faz",every:"A cada",warn:"Avisar",history:"Feito em",points:"Pontos",room:"C\xF4modo",equip:"Equipamento"}}},_l={remedio:"remedio",conta:"conta",rotina:"rotina",manutencao:"manutencao"},vt={dias:[1,"dia","dias"],semanas:[7,"semana","semanas"],meses:[30,"m\xEAs","meses"],anos:[365,"ano","anos"]},z=i=>String(i||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim(),Ca=i=>String(i).padStart(2,"0"),yl=i=>`${i.getFullYear()}-${Ca(i.getMonth()+1)}-${Ca(i.getDate())}`;var Hi=(i,e)=>`${i}|${e.uid||e.summary}|${e.recurrence_id||e.start}`;function Ta(i){let e=String(i||"").replace(/[^\d.,-]/g,"");if(!e)return null;e.includes(",")?e=e.replace(/\./g,"").replace(",","."):/\.\d{3}$/.test(e)&&!/\.\d{1,2}$/.test(e)&&(e=e.replace(/\./g,""));let t=Number(e);return Number.isFinite(t)&&t>0?Math.round(t*100)/100:null}var ot=(i,e=!0)=>i==null?"":i.toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:e?2:0,maximumFractionDigits:e?2:0});function Fi(i){let e=/(\d+)\s*([a-zçê]+)/i.exec(z(i));if(!e)return null;let t=Math.max(1,Math.min(999,Number(e[1]))),a=e[2],s=a.startsWith("dia")?"dias":a.startsWith("sem")?"semanas":a.startsWith("mes")?"meses":a.startsWith("ano")?"anos":null;return s?{n:t,unit:s}:null}var gt=["away","search","meds","bills","gavisos","now","day","memoria","home","todos"],Os={now:"day"};function Bi(i){let e=(Array.isArray(i)?i:[]).filter((t,a,s)=>gt.includes(t)&&s.indexOf(t)===a);for(let t of gt){if(e.includes(t))continue;if(Os[t]&&e.includes(Os[t])){e.splice(e.indexOf(Os[t]),0,t);continue}let a=gt.slice(0,gt.indexOf(t)).reverse().find(s=>e.includes(s));e.splice(a?e.indexOf(a)+1:0,0,t)}return e}var Fe=[{id:"manha",label:"Manh\xE3",when:"de manh\xE3",icon:"sunrise",from:5,at:"09:00",span:["08:00","12:00"]},{id:"tarde",label:"Tarde",when:"\xE0 tarde",icon:"sun",from:12,at:"14:00",span:["13:00","17:00"]},{id:"noite",label:"Noite",when:"\xE0 noite",icon:"moon",from:18,at:"20:00",span:["18:00","22:00"]}],ke=i=>Fe.find(e=>e.id===i)||null,kl=i=>{let e=z(i);return e.startsWith("manh")?"manha":e.startsWith("tard")?"tarde":e.startsWith("noit")?"noite":""},Be=i=>i>=18||i<5?"noite":i>=12?"tarde":"manha";function Ea(i,e=new Date){if(!i)return 2;let t=e.getHours(),a=Be(t);if(i===a)return 0;let s=o=>Fe.findIndex(r=>r.id===o);return t>=5&&s(i)<s(a)?1+s(i)/10:3+s(i)}var za=(i,e=new Date)=>Ea(i,e)>0&&Ea(i,e)<2,be=i=>i?`${i.n} ${i.n===1?vt[i.unit][1]:vt[i.unit][2]}`:"";function Oa(i,e,t=1){let a=new Date(i.getFullYear(),i.getMonth(),i.getDate()),s=e.n*t;if(e.unit==="dias")a.setDate(a.getDate()+s);else if(e.unit==="semanas")a.setDate(a.getDate()+7*s);else{let o=e.unit==="anos"?12*s:s,r=a.getDate();a.setDate(1),a.setMonth(a.getMonth()+o);let n=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();a.setDate(Math.min(r,n))}return a}var Al=/(\d{1,2})\/(\d{1,2})\/(\d{4})/g;function Ii(i){let e=[];for(let t of String(i||"").matchAll(Al))e.push(`${t[3]}-${Ca(+t[2])}-${Ca(+t[1])}`);return e}var Ri=i=>i.map(e=>`${e.slice(8,10)}/${e.slice(5,7)}/${e.slice(0,4)}`).join(", "),Ni=i=>{let e=/(\d+)/.exec(String(i||""));return e?Math.min(1e3,Number(e[1])):0};function Vi(i){let e=String(i||"").replace(/\r/g,"").split(`
`),t=0;for(;t<e.length&&!e[t].trim();)t++;let a=/^#\s*([a-z]+)\b/.exec(z(e[t])),s=a&&_l[a[1]];if(!s)return null;let o=Object.entries(qs[s].fields).map(([c,d])=>[c,z(d)]),r={};for(t++;t<e.length;t++){let c=/^([^:]{2,24}):\s*(.*)$/.exec(e[t]);if(!c)break;let d=z(c[1]),p=o.find(([,h])=>h===d||`${h}s`===d||h.startsWith("aviso")&&d.startsWith("aviso"));if(!p)break;r[p[0]]=c[2].trim()}let n={kind:s,notes:e.slice(t).join(`
`).trim()};if(s==="remedio")n.dose=r.dose||"",n.who=r.who||"",n.alert=!/^(nao|desligado|off)/.test(z(r.alert));else if(s==="conta")n.value=Ta(r.value);else if(s==="rotina")n.who=r.who||"",n.points=Ni(r.points),n.period=kl(r.period),n.after=r.after?Fi(r.after):null,n.after&&(n.history=Ii(r.history)),n.rooms=Ma(r.room,Li),n.equips=Ma(r.equip),n.room=n.rooms[0]||"",n.equip=n.equips[0]||"";else{n.who=r.who||"",n.every=Fi(r.every)||{n:6,unit:"meses"};let c=/(\d+)/.exec(r.warn||"");n.warn=c?Math.min(365,Number(c[1])):7,n.history=Ii(r.history),n.points=Ni(r.points),n.rooms=Ma(r.room,Li),n.equips=Ma(r.equip),n.room=n.rooms[0]||"",n.equip=n.equips[0]||""}return n}var Li=40;function Ma(i,e=10){let t=[];for(let a of String(i||"").split(";")){let s=a.trim();s&&!t.some(o=>z(o)===z(s))&&t.push(s)}return t.slice(0,e)}function we(i,e){let t=Array.isArray(i)?i.map(a=>String(a||"").trim()).filter(Boolean):[];return t.length?t:e&&String(e).trim()?[String(e).trim()]:[]}function ji(i,e,t){let a=we(t.rooms,t.room).map(o=>o.replace(/;/g,",")),s=we(t.equips,t.equip).map(o=>o.replace(/;/g,","));i(a.length>1?`${e.room}s`:e.room,a.join("; ")),i(s.length>1?`${e.equip}s`:e.equip,s.join("; "))}function Ui(i){let e=[qs[i.kind].tag],t=(o,r)=>{r!=null&&String(r).trim()&&e.push(`${o}: ${String(r).replace(/\s*\n\s*/g," ").trim()}`)},a=qs[i.kind].fields;i.kind==="remedio"?(t(a.dose,i.dose),t(a.who,i.who),i.alert===!1&&t(a.alert,"n\xE3o")):i.kind==="conta"?t(a.value,i.value!=null?ot(i.value):""):i.kind==="rotina"?(t(a.who,i.who),i.points>0&&t(a.points,i.points),ke(i.period)&&t(a.period,ke(i.period).label),i.after&&i.after.n>0&&(t(a.after,`${be(i.after)} depois de feita`),t(a.history,Ri((i.history||[]).slice(0,8)))),ji(t,a,i)):(t(a.who,i.who),t(a.every,be(i.every)),t(a.warn,`${i.warn??7} ${(i.warn??7)===1?"dia":"dias"} antes`),t(a.history,Ri((i.history||[]).slice(0,8))),i.points>0&&t(a.points,i.points),ji(t,a,i));let s=String(i.notes||"").trim();return s?`${e.join(`
`)}
${s}`:e.join(`
`)}var Sl=/^todo\.[a-z0-9_]+$/;function Yi(i){let e=t=>Sl.test(t||"")?t:null;return!i||typeof i!="object"?{maint_list:null,routine_list:null}:"maint_list"in i||"routine_list"in i?{maint_list:e(i.maint_list),routine_list:e(i.routine_list)}:{maint_list:i.maint?e(i.list):null,routine_list:i.routine?e(i.list):null}}function Wi(i,e){if(!e||e.kind!=="rotina"||!e.after||i.rrule)return"";let t=(e.history||[])[0]||"",a=/^\d{4}-\d{2}-\d{2}$/.test(i.start||"")?i.start:yl(new Date(i.start));return t&&t>=a?t:""}function qa(i,e,t){let a=t||[],s=Object.keys(e||{}).find(p=>z(p)===z(i)),o=s&&e[s]||{};if(o.cal===!1)return null;if(typeof o.cal=="string"&&o.cal){let p=a.find(h=>h.id===o.cal);if(p)return{id:p.id,auto:!1}}let r=z(i).split(/\s+/)[0].replace(/[^a-z0-9]/g,"");if(r.length<2)return null;let n=new RegExp(`(^|[^a-z0-9])${r}([^a-z0-9]|$)`),c=a.filter(p=>n.test(z(p.name))),d=c.find(p=>/pessoa|agenda|particular/.test(z(p.name)))||c[0];return d?{id:d.id,auto:!0}:null}var Qi=4,Dl=300*1e3,Ki=62,Ml=1e4;function Pa(i,e){let t=gs(e.start),a=gs(e.end),s=e.all_day!=null?!!e.all_day:/^\d{4}-\d{2}-\d{2}$/.test(e.start);return{key:Hi(i,e),kind:Vi(e.description),cal:i,uid:e.uid||null,rid:e.recurrence_id||null,rrule:e.rrule||null,summary:e.summary||"(sem t\xEDtulo)",description:e.description||"",location:e.location||"",allDay:s,start:t,end:a>t?a:F(t,s?1:0),raw:e}}var Fa=class{constructor(e,t){this.api=e,this.onChange=t,this.windows=[],this.calendars=[],this.noSubscribe=!1,this.version=0}setCalendars(e){let t=[...new Set(e)].sort();if(t.join()!==this.calendars.join()){this.calendars=t;for(let a of this.windows)this._syncWindow(a)}}ensure(e,t){let a=this._covering(F(W(e),-Ki),t);if(a)return a.used=Date.now(),a.cals.size>0&&[...a.cals.values()].every(o=>o.loaded);let s={start:F(W(e),-Ki),end:F(W(t),8),cals:new Map,used:Date.now()};return this.windows.push(s),this._syncWindow(s),this._gc(),!1}query(e,t,a=this.calendars){let s=this._covering(e,t),o=[];if(!s)return o;for(let r of a){let n=s.cals.get(r);if(n)for(let c of n.events)c.start<t&&c.end>e&&o.push(c)}return o.sort((r,n)=>r.start-n.start||Number(n.allDay)-Number(r.allDay)||r.summary.localeCompare(n.summary,"pt-BR"))}loading(e,t){let a=this._covering(e,t);return!a||[...a.cals.values()].some(s=>!s.loaded)}errors(){let e=new Map;for(let t of this.windows)for(let[a,s]of t.cals)s.error&&e.set(a,s.error);return e}refresh(e){for(let t of this.windows){let a=t.cals.get(e);a&&a.poll&&this._fetch(t,e,a)}}reloadAll(){for(let e of this.windows)for(let[t,a]of e.cals)a.poll&&this._fetch(e,t,a)}dispose(){for(let e of this.windows)for(let[t]of e.cals)this._drop(e,t);this.windows=[]}_covering(e,t){let a=null;for(let s of this.windows)s.start<=e&&s.end>=t&&(!a||s.end-s.start<a.end-a.start)&&(a=s);return a}_changed(){this.version++,this.onChange()}_syncWindow(e){for(let t of this.calendars)e.cals.has(t)||this._add(e,t);for(let t of[...e.cals.keys()])this.calendars.includes(t)||this._drop(e,t)}_add(e,t){let a={events:[],loaded:!1,error:null,unsub:null,poll:null};e.cals.set(t,a);let s=Ee(e.start),o=Ee(e.end);if(this.noSubscribe)return this._startPolling(e,t,a);a.unsub=this.api.subscribeEvents(t,s,o,r=>{e.cals.has(t)&&(r&&Array.isArray(r.events)?(a.events=r.events.map(n=>Pa(t,n)),a.error=null):a.error="N\xE3o deu para ler os eventos agora",a.loaded=!0,this._changed())}).catch(r=>r&&r.code==="unknown_command"?(this.noSubscribe=!0,this._startPolling(e,t,a)):(a.loaded=!0,a.error=r&&r.message||"N\xE3o deu para ler este calend\xE1rio",this._changed(),null))}_startPolling(e,t,a){return this._fetch(e,t,a),a.poll=setInterval(()=>this._fetch(e,t,a),Dl),null}async _fetch(e,t,a){try{let s=await this.api.listEvents(t,Ee(e.start),Ee(e.end));if(!e.cals.has(t))return;a.events=(s.events||[]).map(o=>Pa(t,o)),a.error=null}catch(s){a.error=s.message}a.loaded=!0,this._changed()}_drop(e,t){let a=e.cals.get(t);a&&(e.cals.delete(t),a.poll&&clearInterval(a.poll),a.unsub&&Promise.resolve(a.unsub).then(s=>typeof s=="function"&&s()).catch(()=>{}))}_gc(){if(this.windows.length<=Qi)return;let e=Date.now();this.windows.sort((s,o)=>o.used-s.used);let t=[],a=[];for(let s of this.windows)(t.length<Qi||e-s.used<Ml?t:a).push(s);this.windows=t;for(let s of a)for(let[o]of s.cals)this._drop(s,o)}};function Ge(i,e){let t=W(e),a=F(t,1);return i.filter(s=>s.start<a&&s.end>t).map(s=>Ra(s,t))}function Ia(i,e=t=>t.start){let t=i&&i[0];if(!t)return[];let a=s=>Math.floor(+e(s)/6e4);return i.filter(s=>a(s)===a(t))}function Cl(i){return i.kind||i.todo||i.gerencia||i.movedDone?!1:(i.allDay?F(W(i.end),-1):W(new Date(i.end.getTime()-1)))>W(i.start)&&(i.allDay||i.end-i.start>=864e5)}function Ra(i,e){if(!Cl(i))return i;let t=L(e);return{...i,key:`${i.key}|${t}`,day:t}}function Ji(i,e){let t=W(e).getTime(),a=t+864e5,s=i.filter(d=>!d.allDay).map(d=>({e:d,s:Math.max(d.start.getTime(),t),t:Math.min(Math.max(d.end.getTime(),d.start.getTime()+30*6e4),a)})).sort((d,p)=>d.s-p.s||p.t-d.t),o=[],r=[],n=-1,c=()=>{let d=[];for(let p of r){let h=d.findIndex(u=>u<=p.s);h<0?(h=d.length,d.push(p.t)):d[h]=p.t,p.lane=h}for(let p of r)o.push({...p,lanes:d.length});r=[]};for(let d of s)r.length&&d.s>=n&&c(),r.push(d),n=Math.max(n,d.t);return r.length&&c(),o.map(d=>({event:d.e,top:(d.s-t)/36e5,height:(d.t-d.s)/36e5,lane:d.lane,lanes:d.lanes}))}var Ps=i=>i.replace(/\\([nN,;\\])/g,(e,t)=>t==="n"||t==="N"?`
`:t);function El(i){return i.replace(/\r\n/g,`
`).replace(/\n[ \t]/g,"").split(`
`)}function Tl(i){let e=-1,t=!1;for(let c=0;c<i.length;c++)if(i[c]==='"')t=!t;else if(i[c]===":"&&!t){e=c;break}if(e<0)return null;let a=i.slice(0,e),s=i.slice(e+1),[o,...r]=a.split(";"),n={};for(let c of r){let[d,p]=c.split("=");d&&(n[d.toUpperCase()]=(p||"").replace(/^"|"$/g,""))}return{name:o.toUpperCase(),params:n,value:s}}function Gi(i,e){try{let t=new Intl.DateTimeFormat("en-US",{timeZone:i,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}),a=Object.fromEntries(t.formatToParts(new Date(e)).map(o=>[o.type,o.value]));return Date.UTC(+a.year,+a.month-1,+a.day,+a.hour%24,+a.minute,+a.second)-e}catch{return null}}function Zi(i){let e=i.value.trim(),t=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(e);if(!t)return null;let[,a,s,o,r,n,c,d]=t;if(r==null||i.params.VALUE==="DATE")return{allDay:!0,date:new Date(+a,+s-1,+o)};if(d)return{allDay:!1,date:new Date(Date.UTC(+a,+s-1,+o,+r,+n,+(c||0)))};let p=i.params.TZID;if(p){let h=Date.UTC(+a,+s-1,+o,+r,+n,+(c||0)),u=Gi(p,h);if(u!=null){let f=h-u,v=Gi(p,f);return{allDay:!1,date:new Date(h-(v??u))}}}return{allDay:!1,date:new Date(+a,+s-1,+o,+r,+n,+(c||0))}}function zl(i){let e=/^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(i.trim());if(!e)return null;let[,t,a,s,o,r,n]=e,c=((+a||0)*7*86400+(+s||0)*86400+(+o||0)*3600+(+r||0)*60+(+n||0))*1e3;return t==="-"?-c:c}function Xi(i){let e=[],t=null,a=0;for(let o of El(i)){if(/^BEGIN:VEVENT/i.test(o)){t={},a=0;continue}if(!t)continue;if(/^BEGIN:/i.test(o)){a++;continue}if(/^END:VEVENT/i.test(o)){e.push(t),t=null;continue}if(/^END:/i.test(o)){a--;continue}if(a>0)continue;let r=Tl(o);r&&(r.name==="SUMMARY"?t.summary=Ps(r.value):r.name==="DESCRIPTION"?t.description=Ps(r.value):r.name==="LOCATION"?t.location=Ps(r.value):r.name==="DTSTART"?t.dtstart=Zi(r):r.name==="DTEND"?t.dtend=Zi(r):r.name==="DURATION"?t.duration=zl(r.value):r.name==="RRULE"?t.rrule=r.value.trim():r.name==="STATUS"?t.status=r.value.trim().toUpperCase():r.name==="RECURRENCE-ID"&&(t.recurrence=!0))}let s=[];for(let o of e){if(!o.dtstart||o.status==="CANCELLED"||o.recurrence)continue;let r=o.dtstart.date,n=o.dtend?o.dtend.date:o.duration!=null?new Date(r.getTime()+o.duration):null,c=o.dtstart.allDay,d={title:(o.summary||"").trim()||"Evento",date:L(r),start:c?"":U(r),end:"",end_date:"",location:(o.location||"").trim(),notes:(o.description||"").trim().slice(0,4e3),repeat:"",rrule:o.rrule&&/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/.test(o.rrule)?o.rrule:""};if(c){if(n){let p=new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);p>r&&(d.end_date=L(p))}}else n&&n>r&&(d.end=U(n),L(n)!==L(r)&&(d.end_date=L(n)));s.push(d)}return s}var St=class{constructor(e){this.onLevel=e,this.chunks=[],this.length=0,this.rate=16e3}async start(){let e=navigator.mediaDevices;if(!e||!e.getUserMedia)throw Object.assign(new Error("no_api"),{name:"NoApi"});this.stream=await e.getUserMedia({audio:{channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0}});let t=window.AudioContext||window.webkitAudioContext;try{this.ctx=new t({sampleRate:16e3})}catch{this.ctx=new t}this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.rate=this.ctx.sampleRate,this.src=this.ctx.createMediaStreamSource(this.stream),this.node=this.ctx.createScriptProcessor(4096,1,1),this.node.onaudioprocess=a=>{let s=a.inputBuffer.getChannelData(0);this.chunks.push(new Float32Array(s)),this.length+=s.length;let o=0;for(let r=0;r<s.length;r+=4)o+=s[r]*s[r];this.onLevel&&this.onLevel(Math.min(1,Math.sqrt(o/(s.length/4))*5))},this.src.connect(this.node),this.node.connect(this.ctx.destination)}seconds(){return this.length/this.rate}stop(){this._close();let e=new Float32Array(this.length),t=0;for(let r of this.chunks)e.set(r,t),t+=r.length;this.chunks=[];let a=this.rate/16e3,s=Math.floor(e.length/a),o=new Int16Array(s);for(let r=0;r<s;r++){let n=Math.floor(r*a),c=Math.max(n+1,Math.min(e.length,Math.floor((r+1)*a))),d=0;for(let h=n;h<c;h++)d+=e[h];let p=Math.max(-1,Math.min(1,d/(c-n)));o[r]=p<0?p*32768:p*32767}return o}cancel(){this._close(),this.chunks=[],this.length=0}_close(){try{this.node&&(this.node.onaudioprocess=null),this.src&&this.src.disconnect(),this.node&&this.node.disconnect()}catch{}if(this.stream)for(let e of this.stream.getTracks())e.stop();this.ctx&&this.ctx.state!=="closed"&&this.ctx.close().catch(()=>{}),this.stream=null,this.node=null,this.src=null}};function Na(i){let e=i&&i.name||"";return e==="NotAllowedError"||e==="SecurityError"?"O microfone est\xE1 bloqueado. Permita o microfone para o Home Assistant (no navegador, no cadeado ao lado do endere\xE7o; no app do celular, nas permiss\xF5es do app Home Assistant) e tente de novo.":e==="NotFoundError"||e==="OverconstrainedError"?"N\xE3o achei um microfone neste aparelho.":e==="NotReadableError"?"O microfone est\xE1 sendo usado por outro app. Feche o outro e tente de novo.":e==="NoApi"?window.isSecureContext===!1?"Aqui, o microfone s\xF3 funciona num endere\xE7o seguro (https), como o do Home Assistant Cloud ou o seu endere\xE7o externo. Neste endere\xE7o (http), o celular e o navegador n\xE3o deixam usar o microfone, nem no app do Home Assistant.":"Este navegador n\xE3o deixa usar o microfone aqui.":`N\xE3o consegui abrir o microfone (${i&&i.message||e||"erro"}).`}var Ol=i=>l`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.package)}</svg>`,er="Todos os c\xF4modos",ql="V\xE1rios c\xF4modos",Pl="V\xE1rios equipamentos";function tr(i=[],e=[]){let t=new Set((i||[]).filter(Boolean));return(e||[]).length>1&&e.every(a=>t.has(a))}var Yt=(i=[],e=[])=>tr(i,e)?[er]:(i||[]).filter(Boolean);function Dt(i=[],e=[],t=[]){let a=(i||[]).filter(Boolean),s=(e||[]).filter(Boolean);if(!a.length&&!s.length)return m;let o=(n,c,d=c)=>l`<span class="tag room" title=${d}>${Ol(n)}<span class="tt">${c}</span></span>`;if(s.length>1)return l`<span class="place-tags">${o("package",Pl,s.join(", "))}</span>`;let r=tr(a,t)?o("house",er,a.join(", ")):a.length>1?o("door-open",ql,a.join(", ")):a.length?o("door-open",a[0]):m;return l`<span class="place-tags">${r}${s.length?o("package",s[0]):m}</span>`}var Fl=i=>l`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`;function it(i,e,t,a,s){if(!a)return m;let o=!!(i._folds&&i._folds[e]);return l`<button class="add-line done-fold off-fold" data-fold=${e} aria-expanded=${o?"true":"false"} @click=${()=>{i._folds={...i._folds||{},[e]:!o},i.requestUpdate()}}>${Fl(o?"chevron-down":"chevron-right")}<span>${t} (${a})</span></button>
    ${o?s():m}`}var ar="cronologia-rotinas-agrupar",sr="cronologia-rotinas-agrupar-fechado",T=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,Le={"":{label:"Evento",icon:"calendar"},evento:{label:"Evento",icon:"calendar",verb:"Feito",done:"feito"},tarefa:{label:"Tarefa",icon:"list-checks",verb:"Concluir",done:"conclu\xEDda"},remedio:{label:"Rem\xE9dio",icon:"pill",verb:"Tomei",done:"tomado"},conta:{label:"Conta",icon:"receipt",verb:"Paguei",done:"paga"},rotina:{label:"Rotina",icon:"spray-can",verb:"Feito",done:"feito"},manutencao:{label:"Manuten\xE7\xE3o",icon:"wrench",verb:"Feito",done:"feita"}},or={remedio:"rem\xE9dios",conta:"contas",rotina:"rotinas",manutencao:"manuten\xE7\xF5es"},lr=["SU","MO","TU","WE","TH","FR","SA"],Il=["D","S","T","Q","Q","S","S"],Rl=[["1x ao dia",["08:00"]],["2x",["08:00","20:00"]],["3x",["08:00","14:00","20:00"]],["De 8 em 8 h",["06:00","14:00","22:00"]]],Nl=[{n:1,unit:"meses"},{n:3,unit:"meses"},{n:6,unit:"meses"},{n:1,unit:"anos"}],Ll=i=>i.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),Wt=i=>(i||"?").trim().charAt(0).toUpperCase(),ir=i=>i<60?`${i} min`:`${Math.floor(i/60)} h${i%60?` ${i%60} min`:""}`;function rr(i,e,t){let a=ae(I(i),e);return t?"paga":a<-1?`venceu h\xE1 ${a*-1} dias`:a===-1?"venceu ontem":a===0?"vence hoje":a===1?"vence amanh\xE3":`vence em ${a} dias`}function jl(i,e,t=!1){return i&&e&&z(i)===z(e)?"Tomei":t&&i?`${i} tomou`:"Tomado"}function cr(i){let e=we(i.equips,i.equip);return e.length?e.join(", "):we(i.rooms,i.room).join(", ")}function Hl(i,e){return i.days<-1?`venceu h\xE1 ${-i.days} dias`:i.days===-1?"venceu ontem":i.days===0?"\xE9 hoje":i.days===1?"amanh\xE3":i.days<=60?`em ${i.days} dias`:`em ${de(I(i.due),e)}`}function Bl(i,e){if(i.done&&i.done.part)return pr(i);if(i.done)return`${i.done.skipped?"pulada":`feito${i.done.frac?` ${Math.round(i.done.frac*100)}%`:""} por ${i.done.by||"algu\xE9m"}`} \xB7 volta ${i.next?ne(I(i.next),e,{long:!1,cap:!1}):`em ${be(i.after)}`}`;let t=ke(i.period);return[i.late>0?i.late===1?"venceu ontem":`atrasada h\xE1 ${i.late} dias`:i.time||(t?t.when:"hoje"),i.part?dr(i):"",i.who,`volta ${be(i.after)} depois`].filter(Boolean).join(" \xB7 ")}var Te=i=>Math.max(0,(i.points||0)-(i.part&&i.part.points||0)),Vl=i=>i.done&&i.done.part?Math.round((i.points||0)*i.done.part.frac):i.done&&i.done.frac?Math.round((i.points||0)*i.done.frac):i.done&&i.done.parts?Math.max(0,(i.points||0)-i.done.parts.list.reduce((e,t)=>e+t.points,0)):i.points||0,dr=i=>`falta ${Math.round((1-i.part.done)*100)}%`;function pr(i){return`${Math.round((i.part&&i.part.done||i.done.part.frac)*100)}% feito${i.done.by?` por ${i.done.by}`:""} \xB7 o resto amanh\xE3`}function Qt(i,e){if(i.after)return Bl(i,e);if(i.done&&i.done.part)return pr(i);let t=ke(i.period);return[i.yesterday?"ficou de ontem":i.time||(t&&!i.done?t.when:""),!i.done&&i.part?dr(i):"",i.done?i.done.skipped?"pulada":`feito${i.done.frac?` ${Math.round(i.done.frac*100)}%`:""}${i.done.by?` por ${i.done.by}`:""}`:i.who].filter(Boolean).join(" \xB7 ")||"hoje"}var Ul=i=>i.period||(i.time?Be(Number(String(i.time).slice(0,2))):""),Fs=(i,e)=>!i.done&&(i.late>0||!!i.period&&za(i.period,e)),Kt=(i,e,t=Ul)=>i.map((a,s)=>[Ea(t(a),e),s,a]).sort((a,s)=>a[0]-s[0]||a[1]-s[1]).map(a=>a[2]);function nr(i,e){let t=Object.fromEntries(String(i||"").replace(/^RRULE:/,"").split(";").filter(Boolean).map(r=>r.split("="))),a={freq:"uma",byday:[e.getDay()],interval:3,dur:"sempre",until:L(F(e,30)),days:7},s=Number(t.INTERVAL||1);t.FREQ==="DAILY"?Object.assign(a,s===1?{freq:"diario"}:s===2?{freq:"alternado"}:{freq:"intervalo",interval:s}):t.FREQ==="WEEKLY"?Object.assign(a,{freq:"semana",byday:t.BYDAY?t.BYDAY.split(",").map(r=>lr.indexOf(r.slice(-2))).filter(r=>r>=0):[e.getDay()]}):t.FREQ==="MONTHLY"?a.freq="mensal":t.FREQ==="YEARLY"&&(a.freq="anual");let o=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(t.UNTIL||"");if(o){let r=o[7]?new Date(Date.UTC(+o[1],+o[2]-1,+o[3],+o[4],+o[5],+o[6])):new Date(+o[1],+o[2]-1,+o[3]);Object.assign(a,{dur:"ate",until:L(r)})}return a}var hr=i=>class extends i{_ix(){return this._home||{meds:[],routines:[],bills:[],maint:[],checks:{},people:[],caregivers:[],gerencia:{ligado:!1,contas:[]}}}_afterDoneOn(e){return e&&e.kind&&e.raw&&e.raw.start?Wi(e.raw,e.kind):""}_afterDone(e){let t=this._afterDoneOn(e);if(!t)return null;let a=this._ix().routines||[],s=a.find(o=>o.cal===e.cal&&o.uid===e.uid&&o.done)||a.find(o=>o.cal===e.cal&&o.summary===e.summary&&o.done);return s?{chk:s.done,key:s.key}:{chk:{at:null,by:"",day:t},key:null}}_partOfEvent(e){let t=e&&e.kind;if(!t||t.kind!=="rotina")return null;if(e.movedDone)return e.movedDone.item&&e.movedDone.item.part||null;let a=this._ix().routines||[],s=a.find(o=>o.key===e.key)||(t.after&&!e.rrule?a.find(o=>o.after&&o.cal===e.cal&&o.summary===e.summary):null);return s&&s.part||null}_checkOf(e){if(e.afterDue){let s=(this._ix().routines||[]).find(o=>o.after&&o.cal===e.cal&&o.summary===e.summary);return s&&s.done||null}if(e.gerencia)return e.gerencia.pago?{at:null,by:""}:null;if(e.todo)return e.todo.done?{at:null,by:""}:null;let t=this._ix().checks[e.key];if(t)return t;let a=this._afterDone(e);return a?a.chk:null}_careOn(){let e=this._ix().people||[];return((this._app("alerts",null)||{}).caregivers||[]).some(a=>e.some(s=>s.phone&&z(s.name)===z(a)))}_phoneOwner(e){let t=(this._ix().people||[]).find(a=>z(a.name)===z(e));return t&&t.reach?t.phone?t.name:t.care:""}_gerenciaEvents(e,t){let a=this._home&&this._home.gerencia;return!a||!a.ligado||this._app("gerencia_hidden",!1)?[]:((!this._gEvCache||this._gEvCache.g!==a)&&(this._gEvCache={g:a,list:(a.contas||[]).map(s=>{let o=I(s.vencimento);return{key:`gerencia|${s.id}`,cal:"gerencia",uid:null,rid:null,rrule:null,summary:s.descricao,description:"",location:"",allDay:!0,start:o,end:F(o,1),raw:{},kind:{kind:"conta",value:s.valor},gerencia:s}})}),this._gEvCache.list.filter(s=>s.start<t&&s.end>e))}_movedDoneEvents(e,t){let a=this._ix(),s=L(new Date(this._now)),o=[];for(let[r,n]of Object.entries(a.checks||{})){let c=n&&n.moved;if(!c||!c.day)continue;let d=n.skipped&&c.start?/T/.test(c.start)?L(new Date(c.start)):String(c.start).slice(0,10):c.day,p=I(d);if(!(p<t&&F(p,1)>e))continue;let h=c.day===s?(a.routines||[]).find($=>$.key===r):null,u=h&&h.summary||c.summary;if(!u)continue;let f=p,v=F(p,1),x=!0;if(/T/.test(c.start||"")){let $=new Date(c.start),k=new Date(c.end||c.start);f=new Date(p.getFullYear(),p.getMonth(),p.getDate(),$.getHours(),$.getMinutes()),v=new Date(f.getTime()+Math.max(15*6e4,k-$||0)),x=!1}o.push({key:r,cal:c.cal,uid:null,rid:null,rrule:null,summary:u,description:"",location:"",allDay:x,start:f,end:v,raw:{},kind:{kind:"rotina",points:h&&h.points||0,who:h&&h.who||""},movedDone:{item:h,by:n.by||"",day:d}})}return o}_afterDueEvents(e,t,a){let s=[];for(let o of a(F(e,-62),t)){let r=o.kind,n=this._afterDoneOn(o);if(!n||!r||!r.after)continue;let c=W(Oa(I(n),r.after));if(!(c<t&&F(c,1)>e)||L(c)===L(o.start))continue;let d=o.allDay?c:new Date(c.getFullYear(),c.getMonth(),c.getDate(),o.start.getHours(),o.start.getMinutes());s.push({...o,start:d,end:o.allDay?F(c,1):new Date(d.getTime()+Math.max(0,o.end-o.start)),afterDue:!0})}return s}_billsList(){let e=this._ix(),t=W(new Date(this._now)),a=L(t),s=L(F(t,8)),o=L(F(t,-1)),r=[];for(let n of e.gerencia&&e.gerencia.contas||[]){let c=!n.pago,d=this._paidNow&&this._paidNow.has(n.id);(c?!(n.atrasada||n.vencimento<=s):!d&&!(n.vencimento>=o&&n.vencimento<=s))||r.push({id:n.id,source:"gerencia",title:n.descricao,value:n.valor,due:n.vencimento,paid:!!n.pago,overdue:c&&(n.atrasada||n.vencimento<a),sub:n.tipo==="fatura"?j(n.itens||0,"compra","compras"):n.categoria||"",c:n})}for(let n of e.bills||[]){let c=this._cal(n.cal);r.push({id:n.key,source:"cal",title:n.summary,value:n.value,due:n.due,paid:!!n.paid,overdue:n.overdue,sub:c?c.name:"",item:n})}return r.sort((n,c)=>Number(n.paid)-Number(c.paid)||n.due.localeCompare(c.due)||n.title.localeCompare(c.title,"pt-BR"))}_eventOfItem(e){return Pa(e.cal,{start:e.start,end:e.end,summary:e.summary,description:e.description,location:e.location,uid:e.uid,recurrence_id:e.rid,rrule:e.rrule})}_openIndexItem(e){this._openEvent(this._eventOfItem(e))}async _check(e,t){t==="remedio"&&(this._medsHold=!0);try{await this.api.setCheck(e.key,!0,t),this._haptic("success");let a=Le[t];this._showToast(`${H(e.summary,26)}: ${a.done}`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,t).catch(s=>this._showToast(s.message))})}catch(a){this._showToast(`N\xE3o consegui marcar: ${a.message}`)}}async _skip(e,t="rotina"){try{let a=await this.api.skipCheck(e.key);this._haptic("light");let s=a&&a.next?ne(I(a.next),new Date(this._now),{long:!1,cap:!1}):"";this._showToast(`${H(e.summary,24)}: ${t==="remedio"?"pulado":"pulada"}${s?`, volta ${s}`:""}`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,t).catch(()=>{})})}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}async _toTomorrow(e,t=!1){this._sheet&&await this._closeSheet();try{let a=await(t?this.api.toTomorrow(e.cal,e.uid,!0):this.api.toTomorrow(e.cal,e.uid));this._haptic("light"),this._showToast(`${H(e.summary,24)}: fica para ${t?"hoje":"amanh\xE3"}`,a&&a.undo?{label:"Desfazer",run:()=>this.api.maintUndo(e.cal,e.uid).catch(s=>this._showToast(s.message))}:null)}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}async _undoCheck(e,t){try{await this.api.setCheck(e.key,!1,t),this._haptic("light"),this._showToast(`${H(e.summary,26)}: desmarcado`,{label:"Refazer",run:()=>this.api.setCheck(e.key,!0,t).catch(()=>{})})}catch(a){this._showToast(`N\xE3o consegui: ${a.message}`)}}async _pay(e){if(e.source==="cal")return this._check(e.item,"conta");try{e.busy=!0,this.requestUpdate(),await this.api.payBill(e.id),(this._paidNow||(this._paidNow=new Set)).add(e.id),this._haptic("success"),this._showToast(`${H(e.title,26)}: paga no GerencIA`,{label:"Desfazer",run:()=>this.api.unpayBill(e.id).catch(t=>this._showToast(t.message))})}catch(t){this._showToast(`O GerencIA n\xE3o deu baixa: ${t.message}`)}}async _unpay(e){if(e.source==="cal")return this._undoCheck(e.item,"conta");try{await this.api.unpayBill(e.id),this._showToast(`${H(e.title,26)}: volta para a pagar`)}catch(t){this._showToast(`N\xE3o consegui: ${t.message}`)}}async _testAlert(e,t=!1){try{await this.api.testAlert(e),this._showToast(`Aviso de teste enviado para ${t?"o seu celular":`o celular de ${this._phoneOwner(e)||e}`}. Toque em Tomei nele para conferir o bot\xE3o.`)}catch(a){this._showToast(`N\xE3o foi: ${a.message}`)}}_goAlerts(){this._go("/mais/avisos").then(()=>this.updateComplete.then(()=>{let e=this.renderRoot.querySelector("#avisos");e&&e.scrollIntoView({block:"start"})}))}_ring(e,t,a=null,s=null){let r=2*Math.PI*15,n=Math.max(0,Math.min(1,e||0));return l`<span class="ring2 ${t}">
        <svg class="rg" viewBox="0 0 36 36" aria-hidden="true">
          <circle class="r-bg" cx="18" cy="18" r=${15}></circle>
          ${n>0?wt`<circle class="r-fg" cx="18" cy="18" r=${15} stroke-dasharray=${`${(n*r).toFixed(2)} ${r.toFixed(2)}`}></circle>`:m}
        </svg>
        ${a!=null?l`<b>${a}</b>`:s||m}
      </span>`}_kindIcon(e){let t=Le[e.kind?e.kind.kind:""]||Le[""];return l`<span class="kind-ic">${T(t.icon)}</span>`}_renderMedsPanel(){let e=this._ix().meds||[];if(!e.length)return m;let t=e.filter($=>$.state!=="pulado"),a=t.filter($=>$.taken).length,s=e.filter($=>$.state==="atrasado"),o=[];for(let $ of e){let k=$.who||"",g=o.find(y=>z(y.who)===z(k));g||o.push(g={who:k,list:[],phone:!1}),g.list.push($),$.alert&&$.phone&&(g.phone=!0)}let r=a===t.length,n=e.filter($=>$.taken).length;!n&&this._medsDoneN&&(this._medsDoneOpen=!1),this._medsDoneN=n;let c=!!(this._fullOn&&this._fullOn()),d=$=>!c||$.allDay||$.state!=="depois"||new Date($.start).getTime()-this._now<=36e5,p=!c&&!!this._medsDoneOpen,h=$=>$.list.filter(k=>!k.taken),u=$=>h($).filter(d),f=c?[]:o.filter($=>!h($).length),v=$=>(this._ix().people||[]).some(k=>k.pet&&z(k.name)===z($)),x=p?o:o.filter($=>u($).length);return c&&!x.length?m:l`<div class="panel meds ${s.length?"alert":""} ${r?"all":""}" id="remedios-hoje">
        <div class="meds-head">
          <span class="meds-ic">${T("pill")}</span>
          <div class="meds-tt"><div class="overline">Remédios de hoje</div><b>${r?a?"Tudo tomado":"Doses puladas":`${a} de ${t.length} ${t.length===1?"tomado":"tomados"}`}</b></div>
          ${this._ring(t.length?a/t.length:1,s.length?"bad":r?"ok":"acc",`${a}/${t.length}`)}
        </div>
        ${s.length?l`<div class="meds-alert" role="alert">${T("triangle-alert")}<span>${s.length===1?l`<b>${s[0].summary}</b>${s[0].who?` de ${s[0].who}`:""} está atrasado ${ir(s[0].late_min)}`:l`<b>${s.length} doses atrasadas</b>: ${s.map($=>$.summary).join(", ")}`}</span></div>`:m}
        ${x.map($=>l`${o.length>1||$.who?l`<div class="meds-who"><span class="avatar">${v($.who)?T("paw-print"):Wt($.who)}</span><b>${$.who||"Sem pessoa"}</b>${$.list.some(k=>k.state!=="pulado")?l`<small>${$.list.filter(k=>k.state==="tomado").length} de ${$.list.filter(k=>k.state!=="pulado").length}</small>`:m}${$.phone?l`<span class="who-bell" title="Aviso no celular de ${this._phoneOwner($.who)}">${T("bell-ring")}</span>`:m}</div>`:m}
            ${oe(p?$.list:u($),k=>k.key,k=>this._renderDose(k))}`)}
        ${f.length&&!p?l`<div class="meds-ready">${f.map($=>{let k=$.list.some(_=>_.state==="pulado"),g=$.list.some(_=>_.state==="tomado"),y=g&&!k?`${$.who?"tomou":"Tomados"} todos`:g?"em dia":"pulou";return l`<span class="ready-who ${g&&!k?"":"skipped"}">${$.who?l`<span class="avatar">${v($.who)?T("paw-print"):Wt($.who)}</span><b>${$.who}</b>`:m}<span>${y}</span>${T(g&&!k?"check":"skip-forward")}</span>`})}</div>`:m}
        ${n&&!c?l`<button class="add-line done-fold" aria-expanded=${p?"true":"false"} @click=${()=>(this._medsDoneOpen=!p,this.requestUpdate())}>
              ${T(p?"chevron-down":"chevron-right")}<span>Tomados (${n})</span>
            </button>`:m}
        ${c?m:this._alertsHint(e)}
      </div>`}_doseVerb(e,t=!1){return jl(e,this._me?this._me():"",t)}_renderDose(e){let t=e.state,a=[e.dose?`Dose: ${e.dose}`:"",t==="tomado"?`tomou \xE0s ${U(new Date(e.taken.at))}${e.taken.by&&z(e.taken.by)!==z(e.who)?` \xB7 ${e.taken.by}`:""}`:t==="pulado"?"pulado":t==="atrasado"?`atrasado ${ir(e.late_min)}`:t==="agora"?"hora de tomar":""].filter(Boolean).join(" \xB7 ");return l`<div class="dose ${t}">
        <button class="dose-main" @click=${()=>this._openIndexItem(e)}>
          <span class="dose-time">${e.time||"dia"}</span>
          <span class="dose-tx"><b>${e.summary}</b>${a?l`<small>${a}</small>`:m}</span>
        </button>
        ${t==="tomado"||t==="pulado"?l`<button class="dose-done ${t==="pulado"?"skipped":""}" @click=${()=>this._undoCheck(e,"remedio")} aria-label="Desmarcar ${e.summary}">${T(t==="pulado"?"skip-forward":"check")}</button>`:l`<button class="dose-btn ${t}" aria-label="${this._doseVerb(e.who,!0)}: ${e.summary}" @click=${()=>this._check(e,"remedio")}>${T("check")}${this._doseVerb(e.who)}</button>`}
      </div>`}_alertsHint(e){if((this._app("alerts",null)||{}).meds===!1||!e.some(c=>c.alert))return m;let a=[...new Set(e.filter(c=>c.alert&&!c.phone&&c.who).map(c=>c.who))],s=this._careOn(),o=[...new Set(e.filter(c=>c.alert&&c.phone).map(c=>this._phoneOwner(c.who)||c.who))];if(!(!s&&(a.length>0||!o.length)))return m;let n=a.length?`Sem celular para ${a.join(", ")}: escolha quem cuida`:"Escolha quem cuida";return l`<button class="panel-foot warn" @click=${()=>this._goAlerts()}>${T("bell-ring")}<span>${n}</span>${T("chevron-right")}</button>`}_renderBillsPanel(){let e=this._billsList();if(!e.length)return m;let t=new Date(this._now),a=e.filter(c=>!c.paid),s=a.filter(c=>c.overdue),o=a.reduce((c,d)=>c+(d.value||0),0),r=e,n=this._ix().gerencia||{};return l`<div class="panel bills ${s.length?"alert":""}" id="contas">
        <div class="bills-head">
          <span class="sec-ic ${s.length?"late":"gold"}">${T("receipt")}</span>
          <span class="overline">Contas a pagar</span>
          ${a.length?l`<span class="bills-sum"><b>${ot(o,!1)}</b><small>${s.length?`${j(s.length,"atrasada","atrasadas")}`:"pr\xF3ximos 8 dias"}</small></span>`:l`<span class="bills-sum"><small>tudo pago</small></span>`}
        </div>
        ${oe(r,c=>c.id,c=>{let d=I(c.due),p=ae(d,t)===0;return l`<div class="bill ${c.paid?"paid":c.overdue?"late":p?"today":""}">
            <button class="bill-main" @click=${()=>c.source==="gerencia"?this._openSheet("bill",{b:c}):this._openIndexItem(c.item)}>
              <span class="bill-due"><b>${d.getDate()}</b><small>${_a[d.getMonth()]}</small></span>
              <span class="bill-tx"><b>${c.title}</b><small>${c.value!=null?l`<span class="bill-val">${ot(c.value)}</span> · `:m}${[rr(c.due,t,c.paid),c.sub].filter(Boolean).join(" \xB7 ")}</small></span>
            </button>
            ${c.paid?l`<button class="dose-done" @click=${()=>this._unpay(c)} aria-label="Desfazer pagamento de ${c.title}">${T("check")}</button>`:l`<button class="dose-btn ${c.overdue?"atrasado":p?"agora":""}" ?disabled=${c.busy} @click=${()=>this._pay(c)}>${T("check")}Paguei</button>`}
          </div>`})}
        ${n.ligado?l`<div class="panel-foot plain">${T("wallet")}<span>${n.erro?`GerencIA: ${n.erro}`:"Contas do GerencIA: o Paguei daqui d\xE1 baixa l\xE1"}</span></div>`:m}
      </div>`}_renderGerenciaAvisos(){let e=this._ix().gerencia||{},t=e.ligado&&!e.erro&&Array.isArray(e.avisos)?e.avisos:[];if(!t.length)return m;let a={email:"mail",whatsapp:"message-circle",senha:"lock",erro:"circle-alert",venceu:"triangle-alert",vence:"calendar",valores:"clock",indices:"trending-up",beneficio:"gift",beneficio_para:"triangle-alert"},s=["erro","venceu","beneficio_para"],o=r=>{let n=r.valor!=null?l`<span class="gav-n">${ot(r.valor,!1)}</span>`:r.dias!=null?l`<span class="gav-n late">${r.dias}<small>${r.dias===1?"dia":"dias"}</small></span>`:r.n?l`<span class="gav-n">${r.n}</span>`:m,c=l`<span class="bill-due gav-ic">${T(a[r.tipo]||"info")}</span><span class="bill-tx"><b>${r.titulo}</b><small>${r.texto}</small></span>${n}${e.painel?T("chevron-right","gav-chev"):m}`,d=`bill gav ${s.includes(r.tipo)?"alerta":""}`;return e.painel?l`<a class=${d} href=${e.painel+(r.caminho||"")} target="_top">${c}</a>`:l`<div class=${d}>${c}</div>`};return l`<div class="panel gavisos" id="gerencia-avisos">
        ${this._panelHead("triangle-alert","gold","Avisos do GerencIA",String(t.length))}
        ${oe(t,r=>r.id,o)}
      </div>`}_renderHomePanel(){if(this._awayNow&&this._awayNow())return m;let e=this._ix(),t=e.routines||[],a=t.length&&t.every(h=>h.done)&&!this._choresHold?[]:t,s=(e.maint||[]).filter(h=>h.state!=="ok"),o=(e.maint||[]).length;if(!a.length&&!s.length)return m;let r=a.filter(h=>h.done).length,n=new Date(this._now),c=Kt(a.filter(h=>!h.done),n),d=a.filter(h=>h.done),p=h=>this._choreRow(h,n);return l`<div class="panel chores" id="casa">
        ${a.length?l`${this._panelHead("spray-can","ok","Rotina da casa",`${r} de ${a.length}`)}
              ${c.length?this._renderPartPick():m}
              ${oe(c,h=>h.key,p)}
              ${c.length?m:l`<p class="empty-line all-done">${T("circle-check")}Tudo feito hoje.</p>`}
              ${d.length?l`<button class="add-line done-fold" aria-expanded=${this._choresDoneOpen?"true":"false"} @click=${()=>(this._choresDoneOpen=!this._choresDoneOpen,this.requestUpdate())}>
                      ${T(this._choresDoneOpen?"chevron-down":"chevron-right")}<span>Concluídas (${d.length})</span>
                    </button>
                    ${this._choresDoneOpen?oe(d,h=>h.key,p):m}`:m}`:m}
        ${s.length?l`${this._panelHead("wrench","gold","Manuten\xE7\xE3o da casa","",{cls:a.length?"sub":""})}
              ${oe(s,h=>h.key,h=>this._renderMaintRow(h))}`:m}
        ${o?l`<button class="add-line" @click=${()=>this._openSheet("maint",{})}>${T("wrench")}Todas as manutenções (${o})</button>`:m}
      </div>`}_choreRow(e,t){return l`<div class="chore ${e.done?"done":""} ${e.done&&e.done.skipped?"skipped":""}">
        ${this._renderChk(e)}
        <button class="chore-tx" @click=${()=>this._openIndexItem(e)}><b>${e.summary}</b><small class=${Fs(e,t)?"late":""}>${!e.done&&this._pickWho()&&e.points>0?l`<span class="pts-inline">+${Te(e)}</span> · `:m}${Qt(e,t)}</small></button>
        ${!e.done&&this._pickWho()?this._renderQuickWho(e.summary,Te(e),a=>this._markDone(e,"rotina",a)):e.points>0&&this._scoreOn()?e.done?this._renderWon(this._pointsWho(e.done.part?e.done.part.entry:e.key,e.done.by),Vl(e)):l`<span class="pts">+${Te(e)}</span>`:m}
      </div>`}_renderMaintRow(e){let t=new Date(this._now),a=e.state==="vencida"?"bad":e.state==="perto"?"warn":"ok";return l`<div class="maint ${e.state}">
        <button class="maint-main" @click=${()=>this._openIndexItem(e)}>
          ${this._ring(e.progress,a,null,T("wrench"))}
          <span class="maint-tx"><b>${e.summary}</b><small>${Hl(e,t)} · a cada ${be(e.every)}${e.who?` \xB7 ${e.who}`:""}${e.points>0&&this._scoreOn()?` \xB7 +${e.points}`:""}</small>${Dt(we(e.rooms,e.room),we(e.equips,e.equip))}</span>
        </button>
        ${e.canMove?this._pickWho()?this._renderQuickWho(e.summary,e.points||0,s=>this._maintDone(e,s)):l`<button class="dose-btn ${e.state==="vencida"?"atrasado":e.state==="perto"?"agora":"later"}" @click=${()=>this._maintDone(e)}>${T("check")}Feito</button>`:m}
      </div>`}_renderMaintSheet(){let e=this._ix().maint||[];return l`${this._sheetHead("Manuten\xE7\xE3o da casa")}
                <div class="maint-list">${e.length?oe(e,t=>t.key,t=>this._renderMaintRow(t)):l`<p class="empty-line">Nenhuma manutenção ainda.</p>`}</div>
        <div class="sheet-actions"><button class="btn nova" @click=${()=>this._openKindForm({kind:"manutencao"})}>${T("plus")}Nova manutenção</button></div>`}_catalogCount(){let e=new Set;for(let t of this._ix().catalog||[])e.add(t.kind==="remedio"?`${t.cal}|${z(t.summary)}|${z(t.who)}|${z(t.dose)}`:`${t.key}`);return e.size}_renderCatalog(){let e=new Date(this._now),t=this._ix().catalog||[],a=this._roomNamesAll(),s=(this._catQ||"").trim(),o=z(s),r=o?t.filter(D=>z(`${D.summary} ${D.who} ${D.dose} ${D.location} ${we(D.rooms,D.room).join(" ")} ${we(D.equips,D.equip).join(" ")}`).includes(o)):t,n=D=>D?D.charAt(0).toLowerCase()+D.slice(1):"",c=D=>/FREQ=DAILY/.test(D.rrule||"")&&!/INTERVAL=([2-9]|\d\d)/.test(D.rrule||""),d=D=>D.kind==="manutencao"?`a cada ${be(D.every)}`:D.after?`volta ${be(D.after)} depois de feita`:D.rrule?n(Ne(D.rrule)):"uma vez",p=this._awayNow()?this._away():null,h=D=>!!p&&(D.kind==="rotina"||D.kind==="manutencao")&&(D.late||D.next<=p.to),u=D=>{let V=ae(I(D.next),e);if(h(D))return null;if(D.late||V<0){let ie=D.kind==="rotina"?"atrasada":"venceu";return{text:V===-1?`${ie} ontem`:`${ie} h\xE1 ${-V} dias`,late:!0}}return c(D)&&V<=1?null:{text:`${D.kind==="conta"?"vence":(D.kind==="manutencao","pr\xF3xima")} ${ne(I(D.next),e,{long:!1,cap:!1})}`}},f=D=>D.points>0&&this._scoreOn()?l`<span class="pts-inline">+${D.points}</span>`:"",v=[];for(let D of r.filter(V=>V.kind==="remedio")){let V=`${D.cal}|${z(D.summary)}|${z(D.who)}|${z(D.dose)}`,R=v.find(ie=>ie.id===V);R?(D.time&&!R.times.includes(D.time)&&R.times.push(D.time),(D.next<R.first.next||D.next===R.first.next&&D.time<R.first.time)&&(R.first=D),R.keys.push(D.key)):v.push({id:V,first:D,times:D.time?[D.time]:[],keys:[D.key]})}let x=this._cselOn(),$=new Map,k=(D,V,R=null,ie=m,se=D.key,ge=[D.key])=>{$.set(se,{kind:D.kind,keys:ge,c:D});let Ye=x&&this._csel.ids.has(se),aa=x&&!!this._csel.kind&&this._csel.kind!==D.kind;return l`<button class="row cat-row ${Ye?"sel-on":""} ${aa?"fora":""}" style=${Q(this._colorOfEvent(D),this._dark)} ?disabled=${aa} aria-pressed=${x?Ye?"true":"false":m}
          @click=${()=>x?this._cselToggle(D.kind,se):this._openIndexItem(D)}
          @contextmenu=${sa=>{x||(sa.preventDefault(),this._cselStart(D.kind,se))}}>
        <span class="tile" aria-hidden="true">${T(Le[D.kind].icon)}</span>
        <span class="grow"><div class="label">${D.summary}</div><div class="hint">${V}${R?l`${V?" \xB7 ":""}<span class=${R.late?"late":""}>${R.text}</span>`:m}</div>${ie}</span>
        ${x?l`<span class="cat-mark" aria-hidden="true">${T("check")}</span>`:T("chevron-right")}
      </button>`},g=(D,V,R=m)=>{let ie=V.filter(Boolean);return k(D,ie.length?ie.map((se,ge)=>l`${ge?" \xB7 ":""}${se}`):"",u(D),R)},y=[{kind:"rotina",ic:"spray-can",tone:"ok",title:"Rotina da casa",add:"Nova rotina",none:"Nenhuma rotina cadastrada."},{kind:"remedio",ic:"pill",tone:"accent",title:"Rem\xE9dios",add:"Novo rem\xE9dio",none:"Nenhum rem\xE9dio cadastrado."},{kind:"manutencao",ic:"wrench",tone:"gold",title:"Manuten\xE7\xE3o da casa",add:"Nova manuten\xE7\xE3o",none:"Nenhuma manuten\xE7\xE3o cadastrada."},{kind:"conta",ic:"receipt",tone:"violet",title:"Contas a pagar",add:"Nova conta",none:"Nenhuma conta cadastrada aqui."}],_=this._ix().gerencia||{},C=(D,V)=>D.kind==="remedio"?v.filter(({first:R})=>V.includes(R)).map(({id:R,first:ie,times:se,keys:ge})=>{let Ye=[...se].sort();return k(ie,[ie.dose,ie.who,Ye.length?Ye.join(", "):"",d(ie),ie.alert===!1?"sem aviso":""].filter(Boolean).join(" \xB7 "),null,m,R,ge)}):D.kind==="rotina"?V.map(R=>g(R,[R.who,d(R),R.time||(ke(R.period)||{}).when,f(R)],Dt(we(R.rooms,R.room),we(R.equips,R.equip),a))):D.kind==="manutencao"?V.map(R=>g(R,[d(R),R.who,f(R)],Dt(we(R.rooms,R.room),we(R.equips,R.equip),a))):V.map(R=>g(R,[R.value!=null?ot(R.value):"",d(R)])),E=y.map(D=>{let V=r.filter(ie=>ie.kind===D.kind),R=V.filter(h);return{sec:D,list:V,off:R,rows:C(D,V.filter(ie=>!h(ie)))}}),b=[...new Set([...a,...t.flatMap(D=>we(D.rooms,D.room))])],w=[["tipo","Tipo","layers"],["quem","Quem faz","user-round"],...b.length?[["comodo","C\xF4modo","door-open"]]:[],["freq","Frequ\xEAncia","repeat"]],S=(()=>{try{return JSON.parse(localStorage.getItem(ar)||'"tipo"')}catch{return"tipo"}})(),M=w.some(([D])=>D===S)?S:"tipo",q=(()=>{try{return localStorage.getItem(sr)==="true"}catch{return!1}})(),N=(D,V)=>{try{localStorage.setItem(D,JSON.stringify(V))}catch{}this.requestUpdate()},le=D=>{let V=/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/.exec(D.rrule||""),R=+((/INTERVAL=(\d+)/.exec(D.rrule||"")||[])[1]||1);if(V)return{DAILY:1,WEEKLY:7,MONTHLY:30,YEARLY:365}[V[1]]*R;let ie=D.kind==="manutencao"?D.every:D.after;return ie&&vt[ie.unit]?vt[ie.unit][0]*ie.n:0},he=[["dia","Todo dia","sunrise"],["semana","At\xE9 uma semana","calendar-days"],["mes","At\xE9 um m\xEAs","calendar-range"],["mais","Mais de um m\xEAs","calendar-clock"],["uma","Uma vez","calendar-check"]],pe=D=>{let V=le(D);return V?V<=1?"dia":V<=7?"semana":V<=31?"mes":"mais":"uma"},J=()=>{let D=r.filter(se=>!h(se)),V,R;M==="quem"?(V=[...[...new Set(D.map(ge=>(ge.who||"").trim()).filter(Boolean))].sort((ge,Ye)=>ge.localeCompare(Ye,"pt-BR")).map(ge=>[ge,ge,"user-round"]),["","Sem quem faz","users"]],R=ge=>[(ge.who||"").trim()]):M==="comodo"?(V=[...b.map(se=>[se,se,"door-open"]),["","Sem c\xF4modo","house"]],R=se=>{let ge=we(se.rooms,se.room);return ge.length?ge:[""]}):(V=he,R=se=>[pe(se)]);let ie=new Map(V.map(([se])=>[se,[]]));for(let se of D)for(let ge of R(se))ie.has(ge)&&ie.get(ge).push(se);return V.map(([se,ge,Ye])=>{let aa=ie.get(se);return{k:se,nome:ge,ic:Ye,rows:y.flatMap(sa=>C(sa,aa.filter(bn=>bn.kind===sa.kind)))}}).filter(se=>se.rows.length)},ee=r.filter(h),$e=(w.find(([D])=>D===M)||w[0])[1],Oe=x?m:l`<div class="panel alto-lista"><div class="agrupar ${q?"fechado":""}">
            <button type="button" class="agrupar-l" id="cat-agrupar" tabindex="-1" aria-expanded=${q?"false":"true"} @click=${()=>N(sr,!q)}>${T("layers","lbl-ic")}<span>Agrupar por</span>${q?l`<span class="agrupar-val">· ${$e}</span>`:m}${T("chevron-down","seta")}</button>
            ${q?m:l`<div class="seg agrupar-seg" role="radiogroup" aria-labelledby="cat-agrupar" style="--n:${w.length}">
              ${w.map(([D,V,R])=>l`<button type="button" class=${M===D?"on":""} role="radio" aria-checked=${M===D?"true":"false"} @click=${()=>N(ar,D)}>${T(R)}<span>${V}</span></button>`)}
            </div>`}
          </div></div>`;this._cselRows=$;let P=this._catalogCount(),Z=(x?[...this._csel.ids].filter(D=>$.has(D)):[]).length,_e=x&&this._csel.kind?[...$].filter(([,D])=>D.kind===this._csel.kind).map(([D])=>D):[],B=_e.length>0&&_e.every(D=>this._csel.ids.has(D)),O=r.filter(D=>D.kind!=="remedio").length+v.length,te=x?l`<div class="res-head sel-head">
            <button class="icon-btn" @click=${()=>this._cselEnd()} aria-label="Cancelar seleção">${T("x")}</button>
            <b class="res-n">${Z?`${Z} ${Z===1?"selecionado":"selecionados"}`:"Toque nos cadastros"}</b>
            ${this._csel.kind?l`<button class="text-btn" @click=${()=>this._cselAll(B?[]:_e)}>${T(B?"x":"list-checks")}${B?"Nenhum":"Todos"}</button>`:m}
          </div>`:P&&r.length?l`<div class="res-head"><span class="res-n">${j(O,"cadastro","cadastros")}</span><button class="text-btn sel-start" @click=${()=>this._cselStart()}>${T("list-checks")}Selecionar</button></div>`:m,ue=x?this._csel.kind:"";return l`
        <label class="search-box cat-search">
          ${T("search")}
          <input type="search" placeholder="Procurar" .value=${s} @input=${D=>(this._catQ=D.target.value,this.requestUpdate())} enterkeyhint="search" aria-label="Procurar nas rotinas, remédios e manutenções" />
          ${s?l`<button class="icon-btn" style="width:40px;height:40px" @click=${()=>(this._catQ="",this.requestUpdate())} aria-label="Limpar">${T("x")}</button>`:m}
        </label>
        ${o&&!r.length?l`<div class="panel"><div class="empty"><div class="em-icon">${T("search")}</div><h3>Nada encontrado</h3><p>Nenhum cadastro com “${H(s,30)}”.</p></div></div>`:m}
        ${P&&r.length?Oe:m}
        ${te}
        ${M!=="tipo"?l`${J().map(D=>l`<div class="panel cat-sec cat-grp" data-card="agrupar-${M}-${D.k||"sem"}">
                ${this._panelHead(D.ic,"accent",D.nome,String(D.rows.length))}
                ${D.rows}
              </div>`)}
              ${ee.length?l`<div class="panel cat-sec cat-grp">${it(this,"cat-pausadas","Pausadas",ee.length,()=>y.flatMap(D=>C(D,ee.filter(V=>V.kind===D.kind))))}</div>`:m}
`:m}
        ${M!=="tipo"?m:E.map(({sec:D,list:V,off:R,rows:ie})=>{let se=ie.length+R.length;return o&&!se?m:l`<div class="panel cat-sec" id="cat-${D.kind}">
            ${this._panelHead(D.ic,D.tone,D.title,se?String(se):"")}
            ${ie.length?ie:R.length?m:l`<p class="empty-line">${D.none}</p>`}
            ${it(this,`cat-${D.kind}`,"Pausadas",R.length,()=>C(D,R))}
            ${D.kind==="conta"&&_.ligado?l`<p class="cat-note">${T("info")}As contas do GerencIA ficam no GerencIA.</p>`:m}
            ${o||x||D.kind==="rotina"&&se?m:l`<div class="cat-nova"><button class="btn nova" @click=${()=>this._openKindForm({kind:D.kind})}>${T("plus")}${D.add}</button></div>`}
          </div>`})}
        ${x?l`<div class="sel-bar ${ue&&ue!=="conta"?"two":""}">
              <button class="btn outline danger sel-apagar" ?disabled=${!Z} @click=${()=>this._cselDelete()}>${T("trash")}Apagar</button>
              ${ue&&ue!=="conta"?l`<button class="btn primary sel-alterar" ?disabled=${!Z} @click=${()=>this._cselAlter()}>${T("pencil")}${Z?`Alterar ${Z}`:"Alterar"}</button>`:m}
            </div>`:m}
      `}_cselOn(){return!!(this._csel&&this._csel.path===this._path)}_cselStart(e="",t=""){this._csel={path:this._path,kind:e,ids:new Set(t?[t]:[])},this._haptic("light");try{history.state&&history.state.rvSel||history.pushState({...history.state||{},rvSel:!0},"")}catch{}this.requestUpdate()}_cselToggle(e,t){let a=new Set(this._csel.ids);a.has(t)?a.delete(t):a.add(t),this._csel={...this._csel,ids:a,kind:a.size?this._csel.kind||e:""},this.requestUpdate()}_cselAll(e){this._csel={...this._csel,ids:new Set(e),kind:e.length?this._csel.kind:""},this.requestUpdate()}_cselEnd(){return this._csel=null,this.requestUpdate(),this._popEntry("rvSel")}_cselPicked(){if(!this._cselOn())return[];let e=this._cselRows||new Map;return[...this._csel.ids].map(t=>e.get(t)).filter(Boolean)}_cselAlter(){let e=this._cselPicked();e.length&&this._openSheet("catbulk",{kind:e[0].kind,quem:void 0,pontos:void 0,comodos:void 0,saving:!1})}_renderCatBulkSheet(){let e=this._form,a=this._cselPicked().length;if(!e||!a)return m;let s=Le[e.kind],o=e.kind==="rotina"||e.kind==="manutencao",n=(this._ix().people||[]).filter(x=>e.kind==="remedio"||!x.pet),c=(x,$)=>l`<button class="pick keep ${x?"on":""}" aria-pressed=${x?"true":"false"} @click=${$}>${T("lock")}<span>Manter</span></button>`,d=this._roomNamesAll(),p=e.comodos||[],h=d.length>1&&d.every(x=>p.some($=>z($)===z(x))),u=x=>this._setForm({comodos:p.some($=>z($)===z(x))?p.filter($=>z($)!==z(x)):[...p,x]}),f=e.quem!==void 0||e.pontos!==void 0||e.comodos!==void 0,v=`${a} ${a===1?s.label.toLowerCase():or[e.kind]}`;return l`${this._sheetHead(`Alterar ${v}`,null,"pencil")}
        <div class="field" data-f="quem">
          <span class="flabel">${T("user-round","lbl-ic")}${e.kind==="remedio"?"Quem toma":"Quem faz"}</span>
          <div class="chip-row">
            ${c(e.quem===void 0,()=>this._setForm({quem:void 0}))}
            ${o?l`<button class="pick ${e.quem===""?"on":""}" @click=${()=>this._setForm({quem:""})}>${T("x")}<span>Ninguém</span></button>`:m}
            ${n.map(x=>l`<button class="pick person ${e.quem===x.name?"on":""}" @click=${()=>this._setForm({quem:x.name})}><span class="avatar sm">${x.pet?T("paw-print"):Wt(x.name)}</span><span>${x.name}</span></button>`)}
          </div>
        </div>
        ${o&&this._scoreOn()?l`<div class="field" data-f="pontos">
              <span class="flabel">${T("trophy","lbl-ic")}Pontos para quem fizer</span>
              <div class="chip-row c4 pts-row">
                ${c(e.pontos===void 0,()=>this._setForm({pontos:void 0}))}
                ${[0,5,10,20,30,50].map(x=>l`<button class="pick ${e.pontos===x?"on":""}" @click=${()=>this._setForm({pontos:x})}>${T(x?"trophy":"x")}<span>${x?`+${x}`:"Sem pontos"}</span></button>`)}
              </div>
            </div>`:m}
        ${o&&d.length?l`<div class="field" data-f="comodos">
              <span class="flabel">${T("door-open","lbl-ic")}Cômodos</span>
              <div class="chip-row">
                ${c(e.comodos===void 0,()=>this._setForm({comodos:void 0}))}
                <button class="pick ${e.comodos!==void 0&&!p.length?"on":""}" @click=${()=>this._setForm({comodos:[]})}>${T("x")}<span>Nenhum</span></button>
                ${d.length>1?l`<button class="pick ${h?"on":""}" @click=${()=>this._setForm({comodos:h?[]:[...d]})}>${T("house")}<span>Todos</span></button>`:m}
                ${d.map(x=>{let $=e.comodos!==void 0&&p.some(k=>z(k)===z(x));return l`<button class="pick ${$?"on":""}" aria-pressed=${$?"true":"false"} @click=${()=>u(x)}>${T("door-open")}<span>${H(x,22)}</span></button>`})}
              </div>
            </div>`:m}
        <div class="sheet-actions two">
          <button class="btn outline" @click=${()=>this._fechar()}>${T("x")}Cancelar</button>
          <button class="btn primary" ?disabled=${!f||e.saving} @click=${()=>this._cselSave()}>${T("check")}${e.saving?"Salvando\u2026":"Salvar"}</button>
        </div>`}async _cselSave(){let e=this._form,t=this._cselPicked(),a={};e.quem!==void 0&&(a.quem=e.quem),e.pontos!==void 0&&(a.pontos=e.pontos),e.comodos!==void 0&&(a.comodos=e.comodos);let s=t.flatMap(o=>o.keys.map(r=>({id:r,campos:a})));if(!(!s.length||!Object.keys(a).length)){this._setForm({saving:!0});try{let o=await this.api.catalogBulk("alterar",s);await this._closeSheet(),await this._cselEnd(),this._haptic("success");for(let r of new Set(t.map(n=>n.c.cal)))this._store.refresh(r);this._cselToast(o,`${j(t.length,"cadastro alterado","cadastros alterados")}`,o.desfazer&&o.desfazer.length?{label:"Desfazer",run:()=>this.api.catalogBulk("alterar",o.desfazer).then(r=>this._showToast(r.falhas.length?`N\xE3o deu para desfazer: ${r.falhas[0].erro}`:"Desfeito")).catch(r=>this._showToast(r.message))}:null)}catch(o){this._sheet==="catbulk"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui: ${o.message}`)}}}_cselDelete(){let e=this._cselPicked();if(!e.length)return;let t=e.length;this._openSheet("confirm",{title:t===1?`Apagar \u201C${H(e[0].c.summary,28)}\u201D?`:`Apagar ${t} ${or[e[0].kind]}?`,text:"Saem da agenda deste em diante; o que j\xE1 passou fica no calend\xE1rio.",label:"Apagar",danger:!0,run:async()=>{try{let a=await this.api.catalogBulk("apagar",e.flatMap(s=>s.keys));await this._closeSheet(),await this._cselEnd(),this._haptic("medium");for(let s of new Set(e.map(o=>o.c.cal)))this._store.refresh(s);this._cselToast(a,j(t,"cadastro apagado","cadastros apagados"))}catch(a){this._showToast(`N\xE3o consegui apagar: ${a.message}`)}}})}_cselToast(e,t,a=null){let s=e&&e.falhas||[];if(!s.length)return this._showToast(ce(t),a);let o=s.length===1?H(s[0].nome,28):j(s.length,"cadastro","cadastros");this._showToast(`${e.feitos?`${ce(t)}. `:""}N\xE3o deu em ${o}: ${s[0].erro}`,e.feitos?a:null)}_renderKindFacts(e){let t=e.kind,a=new Date(this._now),s=this._checkOf(e),o=null;if(t.kind==="rotina"&&t.after&&!e.rrule&&!this._ix().checks[e.key]){let y=this._afterDone(e),_=y?null:(this._ix().routines||[]).find(C=>C.cal===e.cal&&C.uid===e.uid&&C.done);y?(s=y.chk,o=y.key):_&&(s=_.done,o=_.key)}let r=[];if(t.kind==="remedio"){t.dose&&r.push(["pill",`Dose: ${t.dose}`]),t.who&&r.push(["user-round",`Quem toma: ${t.who}`]);let y=this._phoneOwner(t.who),_=(this._app("alerts",null)||{}).meds!==!1;r.push(["bell-ring",t.alert?_?y?`Aviso no celular de ${y}`:this._careOn()?"Aviso no celular de quem cuida":"Sem celular: escolha quem cuida em Mais \u203A Avisos":"Avisos no celular desligados":"Sem aviso no celular"])}else if(t.kind==="conta")t.value!=null&&r.push(["receipt",ot(t.value)]);else if(t.kind==="rotina")t.who&&r.push(["user-round",`Quem faz: ${t.who}`]),we(t.rooms,t.room).length&&r.push(["door-open",Yt(we(t.rooms,t.room),this._roomNamesAll()).join(", ")]),t.points>0&&this._scoreOn()&&r.push(["award",`${t.points} pontos para quem fizer`]),ke(t.period)&&r.push([ke(t.period).icon,ce(ke(t.period).when)]),t.after&&!e.rrule&&(r.push(["repeat",`Volta ${be(t.after)} depois de feita (na agenda, s\xF3 a pr\xF3xima vez)`]),t.history&&t.history.length&&r.push(["check",`Feito em ${t.history.slice(0,4).map(y=>de(I(y),a)).join(", ")}`]));else if(t.kind==="manutencao"){t.points>0&&this._scoreOn()&&r.push(["award",`${t.points} pontos para quem fizer`]),r.push(["repeat",`A cada ${be(t.every)}, contando da \xFAltima vez`]),t.who&&r.push(["user-round",`Quem faz: ${t.who}`]);let y=we(t.rooms,t.room);y.length&&r.push(["door-open",Yt(y,this._roomNamesAll()).join(", ")]);for(let _ of we(t.equips,t.equip))r.push(["package",_]);r.push(["bell-ring",`Aparece na tela inicial ${j(t.warn,"dia","dias")} antes`]),t.history&&t.history.length&&r.push(["check",`Feito em ${t.history.slice(0,4).map(_=>de(I(_),a)).join(", ")}`])}let n=Le[t.kind],c=t.kind==="rotina"?this._partOfEvent(e):null,d=s&&s.part?c&&c.done||s.part.frac:!s&&c?c.done:0,p=Math.round(d*100),h=l`<span class="ev-done part kind-pie" style="--f:${p}%" aria-hidden="true"></span>`,u=s&&s.part&&s.at&&ae(new Date(s.at),a)===0,f=d&&t.points?Te({points:t.points,part:c||{done:d,points:Math.round(t.points*d)}}):t.points||0;d&&!s&&r.push(["",l`${p}% feito${c.by&&c.by.length?` por ${c.by.join(" e ")}`:""} · falta ${100-p}%`,h]);let v=(t.kind==="rotina"||t.kind==="manutencao")&&!e.rrule&&e.start<F(W(a),1)?l`<button class="btn outline kind-tomorrow" @click=${()=>this._toTomorrow(e)}>${T("sunrise")}Amanhã</button>`:m,x=t.kind==="manutencao"?(this._ix().maint||[]).find(y=>y.cal===e.cal&&y.uid===e.uid):null,$=v!==m&&(x?x.days<0:e.start<W(a))?l`<button class="btn outline kind-today" @click=${()=>this._toTomorrow(e,!0)}>${T("calendar-check")}Hoje</button>`:m,k=y=>{let _=[y,$,v].filter(C=>C!==m);return _.length?_.length===1&&_[0]===y?y:l`<div class="kind-later ${["","","two","three"][_.length]}">${_}</div>`:m},g=m;if(t.kind==="manutencao"){let y=(this._ix().maint||[]).find(C=>C.cal===e.cal&&C.uid===e.uid),_=k(l`<button class="btn outline kind-skip" @click=${()=>this._maintSkip(y)}>${T("skip-forward")}Pular</button>`);y&&y.canMove&&(g=this._pickWho()?l`${this._renderWhoButtons(this._scoreOn()&&y.points||0,C=>this._maintDone(y,C))}${_}`:l`<button class="btn primary kind-act" @click=${()=>this._maintDone(y)}>${T("check")}Feito hoje</button>${_}`)}else if(e.start<F(W(a),2)||t.kind==="rotina"&&t.after&&!e.rrule){let y={key:o||e.key,summary:e.summary},_=k(t.kind==="rotina"||t.kind==="remedio"?l`<button class="btn outline kind-skip" @click=${()=>this._closeSheet().then(()=>this._skip(y,t.kind))}>${T("skip-forward")}Pular</button>`:m);g=s&&s.skipped?l`<div class="kind-state skipped">${T("skip-forward")}<span>${t.kind==="remedio"?"Pulado":"Pulada"}${s.at?` ${ae(new Date(s.at),a)===0?"hoje":de(new Date(s.at),a)} \xE0s ${U(new Date(s.at))}`:""}</span><button class="text-btn" @click=${()=>this._undoCheck(y,t.kind)}>${T("undo-2")}Desfazer</button></div>`:s&&s.part?l`<div class="kind-state part">${h}<span>${p}% feito${s.at?` ${ae(new Date(s.at),a)===0?"hoje":de(new Date(s.at),a)} \xE0s ${U(new Date(s.at))}`:""}${s.by?` \xB7 ${s.by}`:""} · ${u?"o resto amanh\xE3":`falta ${100-p}%`}</span><button class="text-btn" @click=${()=>this._undoCheck(y,t.kind)}>${T("undo-2")}Desfazer</button></div>
              ${u?m:this._pickWho()?this._renderWhoButtons(f,C=>this._closeSheet().then(()=>this._markDone({...y,points:t.points||0,part:c},t.kind,C))):l`<button class="btn primary kind-act" @click=${()=>this._closeSheet().then(()=>this._markDone({...y,points:t.points||0,part:c},t.kind))}>${T("check")}${n.verb}${f>0&&this._scoreOn()?` \xB7 +${f}`:""}</button>`}`:s?l`<div class="kind-state">${T("circle-check")}<span>${ce(n.done)}${s.at?` ${ae(new Date(s.at),a)===0?"hoje":de(new Date(s.at),a)} \xE0s ${U(new Date(s.at))}`:s.day?` ${ae(I(s.day),a)===0?"hoje":`em ${de(I(s.day),a)}`}`:""}${s.by?` \xB7 ${s.by}`:""}</span>${s.day?m:l`<button class="text-btn" @click=${()=>this._undoCheck(y,t.kind)}>${T("undo-2")}Desfazer</button>`}</div>`:(t.kind==="rotina"||t.kind==="manutencao")&&this._pickWho()?l`${this._renderWhoButtons(f,C=>this._closeSheet().then(()=>this._markDone({...y,points:t.points||0,part:c},t.kind,C)))}${_}`:t.kind==="rotina"||t.kind==="manutencao"?l`<button class="btn primary kind-act" @click=${()=>this._closeSheet().then(()=>this._markDone({...y,points:t.points||0,part:c},t.kind))}>${T("check")}${n.verb}${f>0&&this._scoreOn()?` \xB7 +${f}`:""}</button>${_}`:l`<button class="btn primary kind-act" @click=${()=>this._check(y,t.kind).then(()=>this._closeSheet())}>${T("check")}${t.kind==="remedio"?this._doseVerb(t.who,!0):n.verb}</button>${_}`}return l`${r.map(([y,_,C])=>l`<div class="fact">${C||T(y)}<span>${_}</span></div>`)}
        ${t.notes?l`<div class="fact notes">${T("file-text")}<span>${t.notes}</span></div>`:m}
        ${g}`}_renderBillSheet(){let e=this._form.b,t=((this._ix().gerencia||{}).contas||[]).find(o=>o.id===e.id)||e.c,a=new Date(this._now),s=I(t.vencimento);return l`
        <div class="ev-head">
          <span class="ev-swatch"></span>
          <div class="ev-head-text"><h3 class="display">${t.descricao}</h3><p class="ev-cal">GerencIA · <b>${rr(t.vencimento,a,t.pago)}</b></p></div>
          <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${T("x")}</button>
        </div>
        <div class="ev-facts">
          <div class="fact">${T("receipt")}<span><b>${ot(t.valor)}</b>${t.tipo==="fatura"?` \xB7 ${j(t.itens||0,"compra","compras")} na fatura`:t.tipo==="fixo"?" \xB7 fixo do m\xEAs":""}</span></div>
          <div class="fact">${T("calendar")}<span>${ae(s,a)<0?"Venceu":"Vence"} ${ne(s,a,{cap:!1})}</span></div>
          ${t.categoria?l`<div class="fact">${T("layers")}<span>${t.categoria}</span></div>`:m}
          ${t.conta?l`<div class="fact">${T("wallet")}<span>${t.conta}</span></div>`:m}
        </div>
        <p class="sheet-note">${T("info")} ${t.pago?"J\xE1 est\xE1 paga no GerencIA.":t.tipo==="fatura"?"Paguei marca todas as compras desta fatura como pagas no GerencIA.":"Paguei d\xE1 baixa no GerencIA, como o Paguei de l\xE1."}</p>
        <div class="sheet-actions">
          ${t.pago?l`<button class="btn outline" @click=${()=>this._unpay({...e,id:t.id,title:t.descricao,source:"gerencia"}).then(()=>this._closeSheet())}>${T("undo-2")}Desfazer pagamento</button>`:l`<button class="btn primary" @click=${()=>this._pay({...e,id:t.id,title:t.descricao,source:"gerencia"}).then(()=>this._closeSheet())}>${T("check")}Paguei</button>`}
        </div>`}_kindCal(e){let t=this._writable(),a={remedio:/rem[eé]dio|medica|sa[uú]de/i,conta:/conta|finan|pagar|boleto/i,rotina:/casa|lar|rotina|tarefa/i,manutencao:/manuten|casa|lar/i}[e];return(a&&t.find(o=>a.test(o.name)&&o.canUpdate)||t.find(o=>o.id===this._defaultCal())||t[0]||{}).id||null}_openKindForm({kind:e="remedio",ev:t=null,copy:a=!1,date:s=null}={}){let o=this._writable(),r=this._ix().gerencia||{};if(!o.length&&!(e==="conta"&&r.ligado)&&!(t&&!a)){this._openSheet("nocal",{});return}let n=W(new Date),c=s?W(s):n,d={mode:"add",kind:e,cal:this._kindCal(e),title:"",date:L(c),times:e==="rotina"?["19:00"]:["08:00"],allDay:e!=="remedio",...nr(e==="conta"?"":"FREQ=DAILY",c),dose:"",who:"",alert:!0,value:"",repeat:"mensal",dest:r.ligado?"gerencia":"cal",categoria:"",every:{n:6,unit:"meses"},afterN:2,period:"",last:L(n),warn:7,history:[],points:this._scoreOn()&&(e==="rotina"||e==="manutencao")?e==="rotina"?10:30:0,notes:"",location:""};if(t){let p=t.kind,h=nr(t.rrule,t.start);if(d={...d,...h,mode:a?"add":"edit",kind:p.kind,cal:a?this._cal(t.cal)&&this._cal(t.cal).canCreate?t.cal:this._kindCal(p.kind):t.cal,origCal:t.cal,uid:t.uid,rid:a?null:t.rid,title:t.summary,date:L(t.start),times:t.allDay?["09:00"]:[U(t.start)],allDay:t.allDay,dose:p.dose||"",who:p.who||"",alert:p.alert!==!1,value:p.value!=null?String(p.value.toFixed(2)).replace(".",","):"",repeat:h.freq==="mensal"?"mensal":h.freq==="anual"?"anual":"nao",dest:"cal",every:p.every||d.every,warn:p.warn??7,history:p.history||[],last:p.history&&p.history[0]||d.last,points:p.points||0,period:t.allDay&&p.period||"",notes:p.notes||"",location:t.location||"",roomNames:we(p.rooms,p.room),equipNames:we(p.equips,p.equip),equips:[]},(p.kind==="manutencao"||p.kind==="rotina")&&(d.roomNames.length||d.equipNames.length)){let{rooms:u,items:f}=this._invLists(),v=x=>{let $=f.filter(k=>z(k.nome)===z(x));return $.find(k=>z(k.roomName)===z(d.roomNames[0]||""))||$.find(k=>d.roomNames.some(g=>z(k.roomName)===z(g)))||$[0]};d.equips=[...new Set(d.equipNames.map(x=>(v(x)||{}).id).filter(Boolean))],d.rooms=d.roomNames.map(x=>(u.find($=>z($.nome)===z(x))||{}).id).filter(Boolean),d.room=d.rooms[0]||null}if(p.kind==="rotina"&&p.after&&!t.rrule&&Object.assign(d,{freq:"depois",afterN:Math.max(1,Math.round(p.after.n*vt[p.after.unit][0]))}),d.wasAfter=d.freq==="depois",d.mode==="edit")try{d.before=this._kindEvents(d)[0]}catch{d.before=null}}this._openSheet("form",d),d.mode==="add"&&this.updateComplete.then(()=>{let p=this.renderRoot.querySelector(".sheet .ev-title-input");p&&p.focus()})}_kindRrule(e,t,a){let s;if(e.freq==="diario")s="FREQ=DAILY";else if(e.freq==="alternado")s="FREQ=DAILY;INTERVAL=2";else if(e.freq==="intervalo")s=`FREQ=DAILY;INTERVAL=${Math.max(2,Math.min(365,Number(e.interval)||3))}`;else if(e.freq==="semana")s=`FREQ=WEEKLY;BYDAY=${[...e.byday].sort().map(o=>lr[o]).join(",")}`;else if(e.freq==="mensal")s="FREQ=MONTHLY";else return null;if(e.dur!=="sempre"){let o=e.dur==="ate"?I(e.until):F(a,Math.max(1,Number(e.days)||1)-1);if(o<a)throw new Error("A data final \xE9 antes do come\xE7o");s+=t?`;UNTIL=${L(o).replace(/-/g,"")}`:`;UNTIL=${Ll(new Date(o.getFullYear(),o.getMonth(),o.getDate(),23,59,59))}`}return s}_kindEvents(e,{keepRrule:t=!0}={}){let a=(e.title||"").trim();if(!a)throw Object.assign(new Error(e.kind==="remedio"?"Qual \xE9 o rem\xE9dio?":"D\xEA um nome"),{campo:"title"});let s={kind:e.kind,notes:e.notes};if(e.kind==="remedio")Object.assign(s,{dose:e.dose,who:e.who,alert:e.alert});else if(e.kind==="rotina"){Object.assign(s,{who:e.who,points:Math.max(0,Math.round(Number(e.points)||0)),period:e.allDay&&e.period||""}),e.freq==="depois"&&Object.assign(s,{after:{n:Math.max(1,Math.min(365,Math.round(Number(e.afterN)||2))),unit:"dias"},history:e.mode==="edit"?e.history||[]:[]});let{rooms:v}=this._invLists(),x=(e.rooms||(e.room?[e.room]:[])).map($=>v.find(k=>k.id===$)).filter(Boolean);s.rooms=x.length?x.map($=>$.nome):v.length?[]:e.roomNames||[],s.equips=e.equipNames||[]}else if(e.kind==="conta"){if(s.value=Ta(e.value),!s.value)throw Object.assign(new Error("Coloque o valor"),{campo:"value"})}else{if(!(e.every&&e.every.n>0))throw new Error("Escolha de quanto em quanto tempo");Object.assign(s,{who:e.who,every:e.every,warn:e.warn,history:e.mode==="edit"?e.history:e.last?[e.last]:[],points:Math.max(0,Math.round(Number(e.points)||0))});let{rooms:v,items:x}=this._invLists(),$=(e.equips||[]).map(g=>x.find(y=>y.id===g)).filter(Boolean),k=(e.rooms||(e.room?[e.room]:[])).map(g=>v.find(y=>y.id===g)).filter(Boolean);s.equips=x.length?$.map(g=>g.nome):e.equipNames||[],s.rooms=$.length?[...new Set($.map(g=>g.roomName).filter(Boolean))]:k.length?k.map(g=>g.nome):v.length?[]:e.roomNames||[]}let o={summary:a,description:Ui(s)};if((e.location||"").trim()&&(o.location=e.location.trim()),e.kind==="manutencao"){let v=e.mode==="edit"?I(e.date):Oa(I(e.last||L(new Date)),e.every);return[{...o,start:L(v),end:L(F(v,1))}]}if(e.kind==="conta"){let v=I(e.date),x={...o,start:L(v),end:L(F(v,1))};return t&&e.repeat!=="nao"&&(x.rrule=e.repeat==="anual"?"FREQ=YEARLY":"FREQ=MONTHLY"),[x]}let r=I(e.date);if(e.freq==="semana"){if(!e.byday.length)throw new Error("Escolha os dias da semana");if(e.mode==="add")for(let v=0;v<7&&!e.byday.includes(r.getDay());v++)r=F(r,1)}let n=e.kind==="rotina"&&e.allDay,c=t?this._kindRrule(e,n,r):null,d=c?{rrule:c}:{};if(n)return[{...o,start:L(r),end:L(F(r,1)),...d}];let p=[...new Set((e.times||[]).filter(v=>/^\d{2}:\d{2}$/.test(v)))].sort();if(!p.length)throw new Error("Escolha o hor\xE1rio");let h=e.kind==="remedio"?15:30,u=v=>{if(e.freq==="alternado")return F(v,2);if(e.freq==="intervalo")return F(v,Math.max(2,Number(e.interval)||3));if(e.freq==="mensal")return new Date(v.getFullYear(),v.getMonth()+1,v.getDate());if(e.freq==="semana"){let x=F(v,1);for(let $=0;$<7&&!e.byday.includes(x.getDay());$++)x=F(x,1);return x}return F(v,1)},f=new Date;return p.map(v=>{let[x,$]=v.split(":").map(Number),k=r;e.mode==="add"&&e.freq!=="uma"&&e.freq!=="depois"&&new Date(k.getFullYear(),k.getMonth(),k.getDate(),x,$)<f&&(k=u(k));let g=new Date(k.getFullYear(),k.getMonth(),k.getDate(),x,$);return{...o,start:Ee(g),end:Ee(new Date(g.getTime()+h*6e4)),...d}})}async _saveKindForm(){let e=this._form;if(e.kind==="tarefa")return this._saveTodoForm();if(e.kind==="conta"&&e.dest==="gerencia"&&e.mode==="add"){let n=Ta(e.value);if(!(e.title||"").trim())return this._showToast("D\xEA um nome \xE0 conta"),this._recusar("title");if(!n)return this._showToast("Coloque o valor"),this._recusar("value");this._setForm({saving:!0});try{await this.api.newBill({descricao:e.title.trim(),valor:n,vencimento:e.date,repete:e.repeat,categoria:e.categoria||""}),this._haptic("success"),this._closeSheet(),this._showToast("Conta criada no GerencIA")}catch(c){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`O GerencIA n\xE3o criou: ${c.message}`)}return}let t;try{t=this._kindEvents(e)}catch(n){this._showToast(n.message),this._recusar(n.campo);return}let a=this._cal(e.cal);if(!a)return this._showToast("Escolha o calend\xE1rio");let s=t[0];if(e.mode==="edit"&&e.rid&&a.canUpdate){this._openSheet("scope",{action:"edit",...e,event:s});return}this._setForm({saving:!0});let o=Le[e.kind].label,r=["rotina","manutencao","conta"].includes(e.kind)?"a":"o";try{if(e.mode==="add"){for(let n of t)await this.api.createEvent(e.cal,n);this._done(t.length>1?`${o} criad${r}: ${t.length} hor\xE1rios em ${H(a.name,20)}`:`${o} criad${r} em ${H(a.name,24)}`,e.cal,s.start)}else e.cal!==e.origCal?(await this.api.createEvent(e.cal,s),await this.api.deleteEvent(e.origCal,e.uid),this._store.refresh(e.origCal),this._done(`${o} movid${r} para ${H(a.name,24)}`,e.cal,s.start)):(await this._saveInPlace(e,s),this._done(`${o} salv${r}${e.rid&&!a.canUpdate?" \xB7 a s\xE9rie recome\xE7a neste dia":""}`,e.cal,s.start))}catch(n){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui salvar: ${n.message}`)}}_renderModelChips(e){let t=this._form;return l`<div class="field model-field"><span class="flabel">Tipo<span class="fl-val">· ${(Le[e]||Le[""]).label}</span></span><div class="model-strip" role="radiogroup" aria-label="Modelo">
        ${Object.entries(Le).filter(([a])=>a!=="evento"&&(a!=="tarefa"||this._todoLists().length)).map(([a,s])=>l`<button class="model ${e===a?"on":""}" role="radio" aria-checked=${e===a?"true":"false"} @click=${()=>{if(e===a)return;let o=t.date?I(t.date):null;a==="tarefa"?this._openTodoForm({date:o}):a?this._openKindForm({kind:a,date:o}):this._openForm({date:o})}}>${T(s.icon)}<span>${s.label}</span></button>`)}
      </div></div>`}_dateField(e,t,a,s,{kind:o="futuro"}={}){return Bt(e,t,r=>r&&a(r),{kind:o,max:o==="passado"?L(new Date):"",weekStart:this._app("week_start",1),bid:s})}_whoField(e,{pets:t=!1}={}){let a=this._form,s=this._ix().people||[],o=n=>s.some(c=>c.pet&&z(c.name)===z(n)),r=[...new Set([...s.filter(n=>t||!n.pet).map(n=>n.name),...a.who?[a.who]:[]])];return l`<div class="field">
        <span class="flabel">${e}</span>
        <div class="chip-row">
          ${r.map(n=>l`<button class="pick person ${a.who===n?"on":""}" @click=${()=>this._setForm({who:a.who===n?"":n})}><span class="avatar sm">${o(n)?T("paw-print"):Wt(n)}</span><span>${n}</span></button>`)}
        </div>
        <span class="field-hint">${T("info")}<span>${t?"Outra pessoa ou um pet":"Outra pessoa"}: adicione em Mais › Avisos.</span></span>
      </div>`}_freqField(e){let t=this._form,a=[["diario","Todo dia"],["alternado","Dia sim, dia n\xE3o"],["semana","Dias da semana"],["intervalo","A cada\u2026"],...t.kind==="rotina"?[["mensal","Todo m\xEAs"],["depois","Depois de feita"]]:[],["uma","S\xF3 uma vez"]],s=t.mode!=="edit"||t.kind!=="rotina"?a:t.wasAfter?a.filter(([o])=>o==="depois"):t.rid||t.freq!=="uma"?a.filter(([o])=>o!=="depois"):a;return l`<div class="field">
        <span class="flabel">${e}</span>
        ${(()=>{let o=s.length,r=o<=4?o:o<=6?3:4,n=o%r?r-o%r+1:1;return l`<div class="seg seg-grid" role="radiogroup" aria-label=${e} style="grid-template-columns:repeat(${r},1fr)">${s.map(([c,d],p)=>l`<button class=${t.freq===c?"on":""} role="radio" aria-checked=${t.freq===c?"true":"false"} style=${p===o-1&&n>1?`grid-column:span ${n}`:""} @click=${()=>this._setForm({freq:c})}>${d}</button>`)}</div>`})()}
        ${t.freq==="semana"?l`<div class="wdp-row" role="group" aria-label="Dias da semana">
              ${[0,1,2,3,4,5,6].map(o=>{let r=t.byday.includes(o);return l`<button class="wdp ${r?"on":""}" aria-pressed=${r?"true":"false"} aria-label=${Ce[o]} @click=${()=>this._setForm({byday:r?t.byday.filter(n=>n!==o):[...t.byday,o]})}>${Il[o]}</button>`})}
            </div>`:m}
        ${t.freq==="intervalo"?l`<div class="time-row"><span class="tl">A cada</span><input type="number" class="num-input" min="2" max="365" .value=${String(t.interval)} @input=${o=>this._setForm({interval:o.target.value})} /><span class="tl">dias</span></div>`:m}
        ${t.freq==="depois"?l`<div class="time-row"><span class="tl">Volta</span><input type="number" class="num-input" min="1" max="365" aria-label="Dias depois de feita" .value=${String(t.afterN)} @input=${o=>this._setForm({afterN:o.target.value})} /><span class="tl">${Number(t.afterN)===1?"dia":"dias"} depois de feita</span></div>
              <span class="field-hint">${T("rotate-ccw")}<span>Feita hoje, volta ${Number(t.afterN)===1?"amanh\xE3":`daqui a ${Math.max(1,Number(t.afterN)||2)} dias`}.</span></span>`:m}
      </div>`}_pointsField(){let e=this._form,t=Number(e.points)||0;return l`<div class="field">
        <span class="flabel">Pontos para quem fizer</span>
        <div class="chip-row c4 pts-row">
          ${[0,5,10,20,30,50].map(a=>l`<button class="pick ${t===a?"on":""}" @click=${()=>this._setForm({points:a})}>${T(a?"trophy":"x")}<span>${a?`+${a}`:"Sem pontos"}</span></button>`)}
          <input type="number" class="num-input" min="0" max="1000" .value=${String(t)} aria-label="Outro valor de pontos" @input=${a=>this._setForm({points:a.target.value})} />
        </div>
        ${t>0&&!this._scoreOn()?l`<span class="field-hint">${T("trophy")}<span>O placar está desligado (aba <b>Recompensas</b>).</span></span>`:m}
      </div>`}_durField(e){let t=this._form;if(t.freq==="uma")return m;let a=t.kind==="remedio"?[["sempre","Uso cont\xEDnuo"],["dias","Por alguns dias"],["ate","At\xE9 uma data"]]:[["sempre","Sem data para acabar"],["ate","At\xE9 uma data"]];return l`<div class="field">
        <span class="flabel">${e}</span>
        <div class="chip-row">${a.map(([s,o])=>l`<button class="pick ${t.dur===s?"on":""}" @click=${()=>this._setForm({dur:s})}>${o}</button>`)}</div>
        ${t.dur==="dias"?l`<div class="time-row"><span class="tl">Por</span><input type="number" class="num-input" min="1" max="365" .value=${String(t.days)} @input=${s=>this._setForm({days:s.target.value})} /><span class="tl">dias</span></div>`:m}
        ${t.dur==="ate"?l`<date-pick class="dp-until" .value=${t.until||""} kind="nenhum" .min=${t.date} .weekStart=${this._app("week_start",1)} .bid=${"kf-until"} .label=${"At\xE9"} @pick=${s=>s.detail.value&&this._setForm({until:s.detail.value})}></date-pick>`:m}
      </div>`}_calField(){let e=this._form,t=this._writable(),a=e.mode==="edit"?e.rid?t.filter(s=>s.id===e.cal):t.filter(s=>s.id===e.origCal||this._cal(e.origCal)&&this._cal(e.origCal).canDelete):t;return a.length<=1?m:l`<div class="field">
        <span class="flabel">${e.mode==="edit"?"Calend\xE1rio (mover)":"Calend\xE1rio"}</span>
        <div class="chip-row">${a.map(s=>l`<button class="pick list ${e.cal===s.id?"on":""}" style=${Q(s.color,this._dark)} @click=${()=>this._setForm({cal:s.id})}><span class="dot"></span><span>${H(s.name,24)}</span></button>`)}</div>
      </div>`}_renderKindForm(){let e=this._form;if(e.kind==="tarefa")return this._renderTodoForm();let t=e.kind,a=Le[t],s=new Date,o=this._ix().gerencia||{},r=t==="conta"&&e.dest==="gerencia"&&e.mode==="add",n={remedio:["Rem\xE9dio","Ex.: Sertralina 50 mg"],conta:["Conta","Ex.: Conta de luz, Internet"],rotina:["Tarefa","Ex.: Regar as plantas, Tirar o lixo"],manutencao:["O que fazer","Ex.: Trocar o filtro de \xE1gua"]}[t],c=l`<div class="field fold-txt"><span class="flabel">Observações${(e.notes||"").trim()?l`<span class="fl-val">· ${H(e.notes.trim().split(`
`)[0],40)}</span>`:m}</span><textarea rows="2" aria-label="Observações" .value=${e.notes} placeholder=${t==="remedio"?"Ex.: tomar em jejum, depois do almo\xE7o":"Detalhes"} @input=${p=>this._setForm({notes:p.target.value})}></textarea></div>`,d;if(t==="remedio"){let p=e.mode==="add";d=l`
          <label class="field"><span class="flabel">Dose</span><input type="text" .value=${e.dose} placeholder="Ex.: 1 comprimido, 10 gotas, 1 caneta" @input=${h=>this._setForm({dose:h.target.value})} /></label>
          ${this._whoField("Quem toma",{pets:!0})}
          <div class="field">
            <span class="flabel">${p?"Hor\xE1rios":"Hor\xE1rio"}</span>
            ${p?l`<div class="chip-row" style="margin-bottom:10px">${Rl.map(([h,u])=>l`<button class="pick ${e.times.join()===u.join()?"on":""}" @click=${()=>this._setForm({times:[...u]})}>${h}</button>`)}</div>`:m}
            <div class="times">
              ${e.times.map((h,u)=>l`<span class="time-pill">${Pe(h,f=>this._setForm({times:e.times.map((v,x)=>x===u?f:v)}),{label:`Hor\xE1rio ${u+1}`})}${e.times.length>1?l`<button class="icon-btn mini" aria-label="Tirar horário" @click=${()=>this._setForm({times:e.times.filter((f,v)=>v!==u)})}>${T("x")}</button>`:m}</span>`)}
              ${p&&e.times.length<8?l`<button class="pick ghost" @click=${()=>this._setForm({times:[...e.times,"12:00"]})}>${T("plus")}<span>Horário</span></button>`:m}
            </div>
          </div>
          ${this._freqField("Frequ\xEAncia")}
          ${this._dateField(e.mode==="add"?"Come\xE7a":"Data",e.date,h=>this._setForm({date:h}),"kf-date")}
          ${this._durField("Por quanto tempo")}
          ${this._calField()}
          ${""}
          ${c}`}else if(t==="conta")d=l`
          <label class="field"><span class="flabel">Valor</span><span class="money"><span>R$</span><input type="text" inputmode="decimal" data-obrigatorio="value" aria-required="true" aria-invalid=${this._falta==="value"?"true":"false"} .value=${e.value} placeholder="0,00" @input=${p=>this._setForm({value:p.target.value})} /></span></label>
          ${this._dateField(e.repeat==="nao"?"Vence":"Primeiro vencimento",e.date,p=>this._setForm({date:p}),"kf-date")}
          <div class="field"><span class="flabel">Repete</span><div class="chip-row c3">${[["nao","N\xE3o"],["mensal","Todo m\xEAs"],["anual","Todo ano"]].map(([p,h])=>l`<button class="pick ${e.repeat===p?"on":""}" @click=${()=>this._setForm({repeat:p})}>${p!=="nao"?T("repeat"):m}<span>${h}</span></button>`)}</div></div>
          ${""}
          ${r&&(o.categorias||[]).length?l`<div class="field"><span class="flabel">Categoria</span><div class="chip-row cat-pick">
                <button class="pick ${e.categoria?"":"on"}" @click=${()=>this._setForm({categoria:""})}>${T("x")}<span>Sem categoria</span></button>
                ${""}
                ${o.categorias.map(p=>l`<button class="pick list ${e.categoria===p.id?"on":""}" style=${Q(Lt(p.cor)||me("grafite"),this._dark)} title=${p.nome} @click=${()=>this._setForm({categoria:p.id})}><span class="cat-dot" aria-hidden="true"></span><span>${H(p.nome,24)}</span></button>`)}
              </div></div>`:m}
          ${r?m:l`${this._calField()}${c}`}`;else if(t==="rotina")d=l`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(e,{equips:!1,multiRoom:!0})}
          <div class="field"><span class="flabel">Horário</span>
            <div class="chip-row">
              <button class="pick ${e.allDay&&!e.period?"on":""}" @click=${()=>this._setForm({allDay:!0,period:""})}>${T("clock")}<span>Qualquer hora</span></button>
              <button class="pick ${e.allDay?"":"on"}" @click=${()=>this._setForm({allDay:!1,period:""})}>${T("clock")}<span>Num horário</span></button>
              ${e.allDay?m:Pe(e.times[0]||"19:00",p=>this._setForm({times:[p]}),{label:"Hor\xE1rio",cls:"inline-time"})}
            </div>
            <div class="chip-row c3 per-row" role="group" aria-label="Período do dia">
              ${Fe.map(p=>l`<button class="pick ${e.allDay&&e.period===p.id?"on":""}" @click=${()=>this._setForm({allDay:!0,period:p.id})}>${T(p.icon)}<span>${p.label}</span></button>`)}
            </div>
          </div>
          ${this._pointsField()}
          ${this._freqField("Repete")}
          ${this._dateField(e.freq==="depois"?e.mode==="add"?"Primeira vez":"Pr\xF3xima vez":e.mode==="add"?"Come\xE7a":"Data",e.date,p=>this._setForm({date:p}),"kf-date")}
          ${e.freq==="depois"?m:this._durField("At\xE9 quando")}
          ${this._calField()}
          ${c}`;else{let p=e.mode==="edit"?I(e.date):Oa(I(e.last||L(s)),e.every);d=l`
          ${this._whoField("Quem faz")}
          ${this._renderRoomEquipFields(e,{multiRoom:!0})}
          <div class="field"><span class="flabel">A cada<span class="fl-val">· ${be(e.every)}</span></span>
            <div class="chip-row c4" style="margin-bottom:10px">${Nl.map(h=>l`<button class="pick ${e.every.n===h.n&&e.every.unit===h.unit?"on":""}" @click=${()=>this._setForm({every:{...h}})}>${T("repeat")}<span>${be(h)}</span></button>`)}</div>
            <div class="time-row">
              <input type="number" class="num-input" min="1" max="999" .value=${String(e.every.n)} @input=${h=>this._setForm({every:{...e.every,n:Math.max(1,Number(h.target.value)||1)}})} aria-label="Quantidade" />
              <div class="seg compact">${Object.keys(vt).map(h=>l`<button class=${e.every.unit===h?"on":""} @click=${()=>this._setForm({every:{...e.every,unit:h}})}>${h}</button>`)}</div>
            </div>
            <span class="field-hint">${T("repeat")}<span>Feito hoje, volta em ${be(e.every)}.</span></span>
          </div>
          ${e.mode==="add"?this._dateField("Feito pela \xFAltima vez",e.last,h=>this._setForm({last:h}),"kf-last",{kind:"passado"}):this._dateField("Pr\xF3xima vez",e.date,h=>this._setForm({date:h}),"kf-date")}
          <p class="next-line com-prev">${T("calendar-check")}<span>Próxima: <b>${ce(ne(p,s,{long:!1}))}</b>${ae(p,s)>1?` \xB7 em ${j(ae(p,s),"dia","dias")}`:""}</span></p>
          ${this._pointsField()}
          <div class="field"><span class="flabel">Mostrar na tela inicial, antes da data</span><div class="seg seg-grid" role="radiogroup" aria-label="Mostrar na tela inicial" style="grid-template-columns:repeat(5,1fr)">${[1,3,7,15,30].map(h=>l`<button class=${e.warn===h?"on":""} role="radio" aria-checked=${e.warn===h?"true":"false"} @click=${()=>this._setForm({warn:h})}>${h===1?"1 dia":`${h} dias`}</button>`)}</div></div>
          ${this._calField()}
          ${c}`}return l`
        ${this._sheetHead(e.mode==="add"?"Adicionar":`Editar ${a.label.toLowerCase()}`)}
        ${e.mode==="add"?this._renderModelChips(t):m}
        <label class="field">
          <span class="flabel">${n[0]}</span>
          <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder=${n[1]} @input=${p=>this._setForm({title:p.target.value})}></textarea>
        </label>
        ${d}
        ${e.rid?l`<div class="field-hint">${T("repeat")}<span>Este item se repete.</span></div>`:m}
        <div class="sheet-actions">
          <button class="btn outline" @click=${()=>this._fechar()}>${T("x")}Cancelar</button>
          <button class="btn primary" ?disabled=${e.saving||!(e.title||"").trim()} @click=${()=>this._saveKindForm()}>${T(e.mode==="add"?"plus":"check")}${e.saving?"Salvando\u2026":e.mode==="add"?r?"Criar no GerencIA":`Criar ${a.label.toLowerCase()}`:"Salvar"}</button>
        </div>`}_renderAlertsPanel(){let e=this._ix(),t=this._app("alerts",null)||{},a=t.meds!==!1,s=t.late==null?30:t.late,o=t.caregivers||[],r=e.people||[],n=r.filter(b=>b.phone),c=this._app("people",null)||{},d=b=>this._saveAppPrefs({alerts:{meds:a,late:s,caregivers:o,...b}}),p=(b,w)=>{let S={...c[b]||{}};return w?S.care=w:delete S.care,this._saveAppPrefs({people:{...c,[b]:S}})},h=(b,w)=>{let S={...c[b]||{}};w?S.pet=!0:delete S.pet;let M=this._score&&this._score();return w&&M&&(M.participants||[]).some(q=>z(q)===z(b))&&this._scorePrefs({participants:M.participants.filter(q=>z(q)!==z(b))}),this._saveAppPrefs({people:{...c,[b]:S}})},u=this._writable?this._writable():[],f=(b,w)=>{let S={...c[b]||{}};return S.cal=w===""?!1:w,this._saveAppPrefs({people:{...c,[b]:S}})},v=b=>{let w=qa(b.name,c,u.map(M=>({id:M.id,name:M.name}))),S=w?w.id:"";return l`<select class="select sm p-cal" aria-label="Calendário de ${b.name}" @change=${M=>f(b.name,M.target.value)}>
          <option value="" ?selected=${!S}>Sem calendário</option>
          ${u.map(M=>l`<option value=${M.id} ?selected=${S===M.id}>Calendário: ${M.name}</option>`)}
        </select>`},x=b=>{let w={...c};delete w[b],this._saveAppPrefs({people:Object.keys(w).length?w:null})},$=this._newPerson,k=()=>{let b=($.name||"").trim().replace(/\s+/g," ").slice(0,40);if(b){if(r.some(w=>z(w.name)===z(b))){this._showToast(`${b} j\xE1 est\xE1 na lista`);return}this._newPerson=null,this._saveAppPrefs({people:{...c,[b]:$.pet?{pet:!0}:{}}})}},g=b=>{let w=n.filter(M=>z(M.name)!==z(b.name)),S=b.care&&!w.some(M=>z(M.name)===z(b.care));return l`<select class="select sm" aria-label="Quem recebe os avisos de ${b.name}" @change=${M=>p(b.name,M.target.value)}>
          <option value="" ?selected=${!b.care}>No celular de quem cuida</option>
          ${w.map(M=>l`<option value=${M.name} ?selected=${!!b.care&&z(b.care)===z(M.name)}>No celular de ${M.name}</option>`)}
          ${S?l`<option value=${b.care} selected>${b.care} (sem celular)</option>`:m}
        </select>`},y=b=>b.person?a&&!b.phone?"Pessoa do Home Assistant, sem celular":"Pessoa do Home Assistant":b.pet?"Pet":"S\xF3 no CronologIA",_=this._me?this._me():"",C=r.find(b=>_&&z(b.name)===z(_)),E=l`<button class="btn outline aviso-test" ?disabled=${!(C&&C.phone)} title=${C&&C.phone?"":"Sem celular ligado a voc\xEA no Home Assistant"} @click=${()=>this._testAlert(C.name,!0)}>${T("send")}Testar no meu celular</button>`;return l`<div class="panel" id="avisos">
        ${this._secHead("bell-ring","Avisos de rem\xE9dio no celular",l`Na hora da dose, com <b>Tomei</b> e <b>Adiar 15 min</b>.`)}
        <div class="row switch-row">
          <div class="grow"><div class="label">Avisar no celular</div><div class="hint">Dá para desligar em cada remédio.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${a} @change=${b=>d({meds:b.target.checked})} aria-label="Avisar no celular" /><span class="track"></span></label>
        </div>
        ${a?l`<div class="sub-op"><div class="sub-box"><div class="field">
                <span class="flabel">Avisar de novo se não tomar</span>
                <div class="chip-row">${[[0,"N\xE3o"],[15,"15 min depois"],[30,"30 min"],[60,"1 hora"]].map(([b,w])=>l`<button class="pick ${s===b?"on":""}" @click=${()=>d({late:b})}>${T(b?"hourglass":"x")}<span>${w}</span></button>`)}</div>
              </div>
              ${n.length?l`<div class="field">
                    <span class="flabel">Quem cuida</span>
                    <div class="chip-row care-pick">${n.map(b=>{let w=o.some(S=>z(S)===z(b.name));return l`<button class="pick quem-p ${w?"on":""}" aria-pressed=${w?"true":"false"} @click=${()=>d({caregivers:w?o.filter(S=>z(S)!==z(b.name)):[...o,b.name]})}>${T("user-round")}<b>${b.name}</b></button>`})}</div>
                    <span class="field-hint">${T("info")}<span>${s>0?"Recebe os atrasos de todos.":"Recebe os avisos de quem est\xE1 sem celular."}</span></span>
                  </div>`:m}
              ${E}</div></div>`:m}
        <div class="field people-field">
          <span class="flabel">Pessoas e pets</span>
          ${r.length?r.map(b=>{let w=!b.person&&!!c[b.name];return l`<div class="person-row ${b.pet?"is-pet":""}">
                  <span class="avatar">${b.pet?T("paw-print"):Wt(b.name)}</span>
                  <span class="grow"><b>${b.name}</b><small>${y(b)}</small></span>
                  ${a&&!b.phone&&n.length?g(b):m}
                  ${!b.pet&&u.length?v(b):m}
                  <span class="p-acts">
                    ${b.person?m:l`<button class="icon-btn pet-btn ${b.pet?"on":""}" aria-pressed=${b.pet?"true":"false"} aria-label="${b.name} é um pet" title=${b.pet?"Pet":"Marcar como pet"} @click=${()=>h(b.name,!b.pet)}>${T("paw-print")}</button>`}
                    ${a&&b.reach?l`<button class="icon-btn" aria-label="Testar aviso para ${b.name}" @click=${()=>this._testAlert(b.name)}>${T("bell-ring")}</button>`:m}
                    ${w?l`<button class="icon-btn mini" aria-label="Tirar ${b.name}" @click=${()=>x(b.name)}>${T("x")}</button>`:m}
                  </span>
                </div>`}):l`<p class="hint">As pessoas do Home Assistant aparecem aqui.</p>`}
          ${$?l`<div class="person-add">
                <input type="text" class="input" .value=${$.name||""} placeholder="Nome (pessoa ou pet)" aria-label="Nome da pessoa ou pet" maxlength="40"
                  @input=${b=>(this._newPerson={...this._newPerson,name:b.target.value},this.requestUpdate())}
                  @keydown=${b=>b.key==="Enter"&&k()} />
                <div class="seg" role="group" aria-label="Pessoa ou pet">
                  <button class=${$.pet?"":"on"} @click=${()=>(this._newPerson={...this._newPerson,pet:!1},this.requestUpdate())}>${T("user-round")}Pessoa</button>
                  <button class=${$.pet?"on":""} @click=${()=>(this._newPerson={...this._newPerson,pet:!0},this.requestUpdate())}>${T("paw-print")}Pet</button>
                </div>
                <div class="person-add-acts">
                  <button class="btn outline sm" @click=${()=>(this._newPerson=null,this.requestUpdate())}>${T("x")}Cancelar</button>
                  <button class="btn primary sm" ?disabled=${!($.name||"").trim()} @click=${k}>${T("plus")}Adicionar</button>
                </div>
              </div>`:l`<button class="btn nova" @click=${()=>{this._newPerson={name:"",pet:!1},this.requestUpdate(),this.updateComplete.then(()=>{let b=this.renderRoot.querySelector(".person-add input");b&&b.focus()})}}>${T("plus")}Adicionar pessoa ou pet</button>`}
          ${a?l`<span class="field-hint">${T("info")}<span>${n.length?"Vai para o celular ligado a cada pessoa no Home Assistant. Sem celular (pet ou crian\xE7a): para quem voc\xEA escolher.":"Ningu\xE9m tem celular ligado no Home Assistant (Configura\xE7\xF5es \u203A Pessoas)."}</span></span>`:m}
        </div>

      </div>`}_renderCorreriaPanel(){let e=this._app("correria_on",!1)===!0,t=e?(this._ix().correria||{}).ultimo:null,a="";if(t&&Number.isFinite(Date.parse(t.em))){let s=new Date(t.em),o=ae(new Date(this._now||Date.now()),s);a=`${t.cliente} usou ${o===0?"hoje":o===1?"ontem":`em ${de(s,new Date(this._now||Date.now()))}`} \xE0s ${U(s)}.`}return l`<div class="panel" id="correria">
        ${this._secHead("zap","CorrerIA","O CorrerIA junta os apps da casa no WhatsApp e em qualquer IA com MCP.")}
        <div class="row switch-row integ-switch">
          <div class="grow"><div class="label">Usar com o CorrerIA</div><div class="hint" style="white-space:normal">Pelo WhatsApp ou por uma IA com MCP, a IA lê e muda a agenda.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${s=>this._saveAppPrefs({correria_on:s.target.checked?!0:null})} aria-label="Usar com o CorrerIA" /><span class="track"></span></label>
        </div>
        ${e?l`<div class="sub-op"><div class="sub-box"><div class="ai-state ${a?"ok":"off"}"><span class="dot"></span><div>${a?l`<b>${a}</b>`:l`<b>Nenhum uso ainda</b><span>Conecte no app CorrerIA.</span>`}</div></div></div></div>`:m}
      </div>`}_renderGerenciaPanel(){let e=this._app("gerencia_on",!1)===!0,t=l`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Usar a integração</div><div class="hint" style="white-space:normal">As contas a pagar do GerencIA na agenda.</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${r=>this._saveAppPrefs({gerencia_on:r.target.checked?!0:null})} aria-label="Usar a integração com o GerencIA" /><span class="track"></span></label>
      </div>`;if(!e)return l`<div class="panel" id="gerencia">
          ${this._secHead("wallet","Contas do GerencIA")}
          ${t}
        </div>`;let a=this._ix().gerencia||{},s=(a.contas||[]).filter(r=>!r.pago).length,o=a.ligado?a.erro?"warn":"ok":"off";return l`<div class="panel" id="gerencia">
        ${this._secHead("wallet","Contas do GerencIA")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="ai-state ${o}"><span class="dot"></span><div>
          <b>${a.ligado?a.erro?"N\xE3o consegui falar com o GerencIA":`Conectado ao GerencIA ${a.versao||""}`:"GerencIA n\xE3o encontrado"}</b>
          <span>${a.ligado?a.erro||`${j(s,"conta a pagar","contas a pagar")} entre os \xFAltimos 2 meses e os pr\xF3ximos 4. O Paguei daqui d\xE1 baixa l\xE1.`:"Com o GerencIA (o app de finan\xE7as) instalado, as contas a pagar, os fixos e as faturas aparecem aqui sozinhos. Nada a configurar."}</span>
        </div></div>
        ${a.ligado?l`<div class="row switch-row">
              <div class="grow"><div class="label">Mostrar no calendário</div><div class="hint">No dia do vencimento.</div></div>
              <label class="switch"><input type="checkbox" role="switch" .checked=${!this._app("gerencia_hidden",!1)} @change=${r=>this._saveAppPrefs({gerencia_hidden:r.target.checked?null:!0})} aria-label="Mostrar contas no calendário" /><span class="track"></span></label>
            </div>`:m}
        </div></div>
      </div>`}};var Ae={quick:!1,editing:null,menu:!1},La=()=>Object.assign(Ae,{quick:!1,editing:null,menu:!1}),gr=()=>!!(Ae.quick||Ae.editing||Ae.menu),ur=()=>typeof matchMedia=="function"&&matchMedia("(hover: none) and (pointer: coarse)").matches,mr=4;async function ja(i,e=[]){let t=e.slice(),a=o=>new Promise((r,n)=>{let c=new FileReader;c.onload=()=>r(String(c.result).split(",")[1]||""),c.onerror=()=>n(c.error),c.readAsDataURL(o)}),s=[];for(let o of Array.from(i||[])){if(o.type==="application/pdf"||/\.pdf$/i.test(o.name||"")){if(o.size>15*1024*1024){s.push("Arquivo grande demais (at\xE9 15 MB).");continue}t=[{nome:o.name||"arquivo.pdf",pdf:!0,mime:"application/pdf",data:await a(o),url:""}];continue}if(o.type&&!/^image\//.test(o.type)){s.push("Escolha uma foto ou um PDF.");continue}if(t.length>=mr||t.some(n=>n.pdf))if(t.some(n=>n.pdf))t=[];else{s.push(`At\xE9 ${mr} arquivos por mensagem.`);break}try{let n=await createImageBitmap(o,{imageOrientation:"from-image"}),c=Math.min(1,1600/Math.max(n.width,n.height)),d=document.createElement("canvas");d.width=Math.max(1,Math.round(n.width*c)),d.height=Math.max(1,Math.round(n.height*c));let p=d.getContext("2d");p.fillStyle="#fff",p.fillRect(0,0,d.width,d.height),p.drawImage(n,0,0,d.width,d.height),n.close&&n.close();let h=await new Promise(u=>d.toBlob(u,"image/jpeg",.86));t.push({nome:o.name||`Foto ${t.length+1}.jpg`,pdf:!1,mime:"image/jpeg",data:await a(h),url:URL.createObjectURL(h)})}catch{s.push("N\xE3o deu para abrir esta foto. Use JPG ou PNG.")}}return{files:t,error:s[0]||""}}function Yl(i,e=[]){try{let t=JSON.parse(localStorage.getItem(`${i}-perguntas`)||"null");if(Array.isArray(t))return t.filter(a=>typeof a=="string"&&a.trim())}catch{}return e}function fr(i,e){try{e==null?localStorage.removeItem(`${i}-perguntas`):localStorage.setItem(`${i}-perguntas`,JSON.stringify(e))}catch{}}function vr(i){try{let e=JSON.parse(localStorage.getItem(`${i}-perguntas-fechadas`)||"[]");return new Set(Array.isArray(e)?e:[])}catch{return new Set}}function Wl(i,e){let t=vr(i);t.has(e)?t.delete(e):t.add(e);try{localStorage.setItem(`${i}-perguntas-fechadas`,JSON.stringify([...t]))}catch{}}function xr({lit:i,icon:e,app:t="",messages:a=[],draft:s="",busy:o=!1,error:r="",voice:n=null,examples:c=[],models:d=[],files:p=[],onDraft:h,onSend:u,onMic:f,onMicCancel:v,onAction:x,onAll:$,onClear:k,onClose:g,onAttach:y=null,onFileRemove:_=()=>{},onRedraw:C=()=>{}}){let{html:E,nothing:b}=i,w=()=>{let P=(s||"").trim();(P||p.length)&&!o&&u(P)},S=t?Yl(t,c):c,M=P=>(Object.assign(Ae,P),C()),q=P=>{M({quick:!1}),u(P)},N=()=>{let P=Ae.editing;if(P){let G=B=>{let O=(P.draft||"").trim(),te=B&&B.closest(".chat-ed-new")&&B.closest(".chat-ed-new").querySelector("input");te&&(te.value=""),O&&M({editing:{list:[...P.list,O],draft:""}})},Z=vr(t),_e=(B,O,te,ue="")=>E`<button type="button" class="chat-ed-h chat-ed-dobra ${ue}" data-dobra=${B} aria-expanded=${Z.has(B)?"false":"true"} @click=${()=>(Wl(t,B),M({}))}>${e(O)}<span>${te}</span><span class="chat-ed-seta">${e("chevron-down")}</span></button>`;return E`<div class="chat-ed">
        ${_e("prontas","pencil",`Perguntas prontas (${P.list.length})`)}
        ${Z.has("prontas")?b:E`${P.list.map((B,O)=>E`<div class="chat-ed-row">
            <textarea class="chat-ed-txt" rows=${Math.min(4,Math.max(1,Math.ceil(B.length/32)))} maxlength="120" data-size="off" enterkeyhint="done" aria-label=${`Mudar \u201C${B}\u201D`} .value=${B}
              @input=${te=>P.list[O]=te.target.value} @keydown=${te=>{te.key==="Enter"&&(te.preventDefault(),te.target.blur())}}></textarea>
            <button type="button" class="icon-btn" aria-label=${`Tirar \u201C${B}\u201D`} @click=${()=>M({editing:{...P,list:P.list.filter((te,ue)=>ue!==O)}})}>${e("x")}</button></div>`)}
        <div class="chat-ed-new">
          <input type="text" maxlength="120" .value=${P.draft||""} placeholder="Nova pergunta" aria-label="Nova pergunta" enterkeyhint="done"
            @input=${B=>P.draft=B.target.value} @keydown=${B=>{B.key==="Enter"&&(B.preventDefault(),G(B.target))}} />
          <button type="button" class="btn nova sm" @click=${B=>G(B.currentTarget)}>${e("plus")}Adicionar</button>
        </div>`}
        ${(B=>B.length?E`${_e("mais","sparkles",`Mais perguntas (${B.length})`,"chat-ed-mais")}
          ${Z.has("mais")?b:B.map(O=>E`<button type="button" class="chat-ed-row chat-ed-modelo" aria-label=${`P\xF4r \u201C${O}\u201D`} @click=${()=>M({editing:{...P,list:[...P.list,O]}})}><span>${O}</span><span class="chat-ed-mais-ic">${e("plus")}</span></button>`)}`:b)(d.filter((B,O)=>d.indexOf(B)===O&&!P.list.includes(B)))}
        <div class="chat-ed-acts">
          <button type="button" class="btn outline sm" @click=${()=>(fr(t,null),M({editing:{list:c.slice(),draft:""}}))}>${e("rotate-ccw")}Padrão</button>
          <button type="button" class="btn primary sm" @click=${()=>{let B=P.list.map(O=>String(O||"").trim()).filter(Boolean).concat((P.draft||"").trim()?[(P.draft||"").trim()]:[]);fr(t,B.join(`
`)===c.join(`
`)?null:B),M({editing:null})}}>${e("check")}Pronto</button>
        </div>
      </div>`}return E`<div class="chat-ex">${S.map(G=>E`<button type="button" class="pick" @click=${()=>q(G)}>${e("sparkles")}<span>${G}</span></button>`)}</div>
      ${t?E`<button type="button" class="text-btn chat-ed-open" @click=${()=>M({editing:{list:S.slice(),draft:""}})}>${e("pencil")}Editar perguntas</button>`:b}`},le=(P,G,Z,_e)=>E`<div class="chat-act ${Z.state||"todo"}">
    <span class="chat-act-ic">${e(Z.state==="done"?"check":Z.state==="failed"?"circle-alert":Z.icon||"sparkles")}</span>
    <span class="chat-act-tx">${Z.label}${Z.note?E`<small>${Z.note}</small>`:b}</span>
    ${Z.state==="done"?E`<span class="chat-act-ok">Feito</span>`:Z.state==="doing"?E`<span class="chat-act-ok">…</span>`:E`<button type="button" class="btn primary sm" @click=${()=>x(G,_e)}>${e(Z.state==="failed"?"rotate-ccw":"check")}${Z.state==="failed"?"Tentar de novo":"Fazer"}</button>`}
  </div>`,he=(P,G)=>{let Z=(P.actions||[]).filter(B=>B.state!=="done"&&B.state!=="doing").length,_e=P.role==="user"&&Array.isArray(P.anexos)?P.anexos:[];return E`<div class="chat-msg ${P.role==="user"?"me":"ia"}">
      ${P.text||_e.length?E`<div class="chat-bubble">${_e.map(B=>E`<span class="chat-arq">${e("paperclip")}${B}</span>`)}${P.text||""}</div>`:b}
      ${(P.actions||[]).length?E`<div class="chat-acts">
            ${P.actions.map((B,O)=>le(P,G,B,O))}
            ${Z>1?E`<button type="button" class="btn outline sm chat-all" @click=${()=>$(G)}>${e("check")}Fazer todas (${Z})</button>`:b}
          </div>`:b}
    </div>`},pe=n&&n.on,J=!!y&&!pe,ee=J&&Ae.menu,$e=P=>(M({menu:!1}),y(P)),Oe=!!(n&&n.ready)&&(pe||!(s||"").trim()&&!p.length);return E`<div class="chat">
    <div class="chat-head">
      <span class="chat-title">${e("message-circle")}Conversa</span>
      ${a.length?E`<button type="button" class="text-btn chat-nova" aria-label="Nova conversa" @click=${()=>k()}>${e("plus")}<span>Nova conversa</span></button>`:b}
      <button type="button" class="icon-btn" tabindex="-1" aria-label="Fechar" @click=${()=>g()}>${e("x")}</button>
    </div>
    <div class="chat-log">
      ${a.length?a.map(he):S.length||t?E`<div class="chat-empty">${N()}</div>`:b}
      ${o?E`<div class="chat-msg ia"><div class="chat-bubble typing"><i></i><i></i><i></i></div></div>`:b}
      ${r?E`<div class="chat-error">${e("circle-alert")}<span>${r}</span></div>`:b}
    </div>
    ${a.length&&(Ae.quick||Ae.editing)?E`<div class="chat-quick">${N()}</div>`:b}
    ${ee?E`<div class="chat-menu" role="menu">
          <button type="button" class="chat-op" role="menuitem" @click=${()=>$e("camera")}>${e("camera")}Tirar foto</button>
          <button type="button" class="chat-op" role="menuitem" @click=${()=>$e("fotos")}>${e("images")}Escolher fotos</button>
          <button type="button" class="chat-op" role="menuitem" @click=${()=>$e("arquivo")}>${e("file-text")}Escolher arquivo</button>
        </div>`:b}
    ${p.length?E`<div class="chat-files">${p.map((P,G)=>E`<div class="chat-file">${P.pdf?E`<span class="chat-pdf">${e("file-text")}</span>`:E`<img src=${P.url} alt="" />`}<span class="chat-file-n">${P.nome}</span><button type="button" class="icon-btn" aria-label=${`Tirar ${P.nome}`} @click=${()=>_(G)}>${e("x")}</button></div>`)}</div>`:b}
    <form class="chat-input" @submit=${P=>(P.preventDefault(),w())}>
      ${J?E`<button type="button" class="icon-btn chat-clip ${ee?"on":""}" aria-label="Anexar" title="Anexar" aria-expanded=${ee?"true":"false"} ?disabled=${o} @click=${()=>M({menu:!Ae.menu,quick:!1,editing:null})}>${e("paperclip")}<span class="cb-n">Anexar</span></button>`:b}
      ${pe&&v?E`<button type="button" class="icon-btn chat-cancel" aria-label="Cancelar: não enviar o que falei" title="Cancelar" @click=${()=>v()}>${e("x")}<span class="cb-n">Cancelar</span></button>`:b}
      <textarea rows="1" data-size="off" .value=${s} placeholder=${pe?"Ouvindo\u2026":"Pergunte o que quiser"} aria-label="Mensagem para a IA" ?disabled=${pe}
        enterkeyhint=${ur()?"enter":"send"}
        @input=${P=>h(P.target.value)}
        @keydown=${P=>{P.key==="Enter"&&!P.shiftKey&&!P.isComposing&&!ur()&&(P.preventDefault(),w())}}></textarea>
      ${a.length&&(S.length||t)&&!pe?E`<button type="button" class="icon-btn chat-qbtn ${Ae.quick||Ae.editing?"on":""}" aria-label="Perguntas prontas" aria-expanded=${Ae.quick||Ae.editing?"true":"false"} title="Perguntas prontas" @click=${()=>M({quick:!(Ae.quick||Ae.editing),editing:null,menu:!1})}>${e("sparkles")}<span class="cb-n">Perguntas prontas</span></button>`:b}
      ${Oe?E`<button type="button" class="icon-btn chat-mic ${pe?"on":""}" aria-label=${pe?"Pronto: enviar o que falei":"Falar"} ?disabled=${o||n.starting} @click=${()=>f()}>${e(pe?"check":"mic")}<span class="cb-n">${pe?"Pronto":"Falar"}</span></button>`:E`<button type="submit" class="icon-btn chat-send" aria-label="Enviar" ?disabled=${o||pe||!((s||"").trim()||p.length)}>${e("send")}<span class="cb-n">Enviar</span></button>`}
    </form>
  </div>`}var br=`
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
`;var Ba=[["calendarios","/mais/calendarios","Calend\xE1rios","layers","Nome, cor e quais aparecem na agenda."],["rotinas","/mais/rotinas","Rotinas","repeat","Rotinas, rem\xE9dios, manuten\xE7\xF5es e contas cadastrados."],["recompensas","/mais/recompensas","Recompensas","trophy","Placar, pr\xEAmio, dem\xE9ritos e lembrete."],["avisos","/mais/avisos","Avisos","bell-ring","Avisos de rem\xE9dio no celular, pessoas e pets."],["ferias","/mais/ferias","F\xE9rias","plane","Rotinas, tarefas e manuten\xE7\xE3o pausadas; rem\xE9dios continuam."],["config","/config","Configura\xE7\xF5es","sliders-horizontal","Integra\xE7\xF5es, dados, apar\xEAncia e op\xE7\xF5es."],["sobre","/mais/sobre","Sobre","info","CorrerIA Code, os apps e o GitHub."]],Jt=[["integracoes","Integra\xE7\xF5es","blocks"],["dados","Dados","archive"],["aparencia","Apar\xEAncia","palette"],["opcoes","Op\xE7\xF5es","toggle-right"]],Ql=Ba.filter(([i])=>i!=="config").map(([i])=>i),Ha=Jt.map(([i])=>i);function Va(i){let e=(i||"").replace(/\/+$/,"");if(e==="/calendario")return{name:"calendar"};if(e==="/recompensas")return{name:"rewards"};if(e==="/rotinas")return{name:"routines"};if(e==="/agendas")return{name:"more",tab:"calendarios"};if(e==="/config")return{name:"more",tab:Ha[0],config:!0};let t=/^\/(mais|config)\/([a-z]+)$/.exec(e);return t&&t[2]==="placar"?{name:"more",tab:"recompensas"}:t&&Ha.includes(t[2])?{name:"more",tab:t[2],config:!0}:t&&t[1]==="config"?{name:"more",tab:Ha[0],config:!0}:t&&Ql.includes(t[2])?{name:"more",tab:t[2]}:e==="/mais"||t&&t[1]==="mais"?{name:"more",tab:"menu"}:{name:"now"}}function Rs(i){return i.name==="calendar"?"/calendario":i.name==="rewards"?"/recompensas":i.name==="routines"?"/rotinas":i.name!=="more"?"":i.config?i.tab===Ha[0]?"/config":`/config/${i.tab}`:i.tab==="menu"?"/mais":`/mais/${i.tab}`}var Gt=i=>Rs(Va(i)),Ua=i=>i.name==="more"&&i.tab!=="menu";function Ns(i){if(i.config)return"Configura\xE7\xF5es";let e=Ba.find(([t])=>t===i.tab);return e?e[2]:"Mais"}function wr(i){return i.tab==="menu"?"Mais (o menu)":i.config?`Mais \u203A Configura\xE7\xF5es \u203A ${Jt.find(([e])=>e===i.tab)[1]}`:`Mais \u203A ${Ns(i)}`}var Is="";function $r(){let i=Is;return Is="",i}function _r(i=typeof window>"u"?null:window){let e={recompensas:"/recompensas",calendario:"/calendario",agora:"/",rotinas:"/mais/rotinas"},t=a=>{let s=new URL(a.location.href),o=e[s.searchParams.get("aba")];return o?(Is=o==="/mais/rotinas"?String(s.searchParams.get("comodo")||"").trim().slice(0,80):"",s.searchParams.delete("aba"),s.searchParams.delete("comodo"),a.history.replaceState(a.history.state,"",s.href),o):null};if(!i)return null;try{let a=t(i);if(a)return a;if(i.parent&&i.parent!==i)return t(i.parent)}catch{}return null}function yr(i,e=typeof window>"u"?null:window){if(!e||!e.parent||e.parent===e)return()=>{};let t=null,a=s=>{if(s.source!==e.parent||!s.data||s.data.type!=="home-assistant/properties")return;let o=String(s.data.route&&s.data.route.path||"").replace(/\/+$/,"");o!==t&&(t=o,o&&i(o))};e.addEventListener("message",a);try{e.parent.postMessage({type:"home-assistant/subscribe-properties"},"*")}catch{}return()=>e.removeEventListener("message",a)}function kr(i){let e=/^\/mais\/rotinas(?:\/comodo\/(.+))?$/.exec(i||"");if(e){let t=e[1]||"";try{t=decodeURIComponent(t)}catch{}return{path:"/mais/rotinas",room:t.trim().slice(0,80)}}return["/calendario","/recompensas"].includes(i)?{path:i,room:""}:null}var Ar=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,Sr="cronologia-conversa",Dr=i=>`${i.slice(8,10)}/${i.slice(5,7)}`,Kl=i=>{let[e,t]=i.split(":").map(Number),a=Math.min(1439,e*60+t+60);return`${String(Math.floor(a/60)).padStart(2,"0")}:${String(a%60).padStart(2,"0")}`},Mr=i=>class extends i{_chatState(){if(!this._chat){let e=[];try{e=JSON.parse(sessionStorage.getItem(Sr)||"[]")}catch{}this._chat={messages:Array.isArray(e)?e:[],draft:"",busy:!1,error:"",rec:null,files:[]}}return this._chat}_setChat(e){if(this._chat={...this._chatState(),...e},"messages"in e)try{sessionStorage.setItem(Sr,JSON.stringify(this._chat.messages.slice(-30)))}catch{}this.requestUpdate()}_renderChatBtn(){return!this._aiOn()||!(this._ai&&this._ai.ready)?m:l`<button class="mic-top chat-top" aria-label="Conversar com a IA" title="Conversar com a IA" @click=${()=>this._openChat()}>${Ar("message-circle")}<span class="top-lbl">Conversar</span></button>`}_openChat(){La(),this._openSheet("chat",{}),this._chatScroll=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(".chat-input textarea");e&&window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches&&e.focus()})}_renderChatSheet(){let e=this._chatState(),t=this._voice||{};return xr({lit:{html:l,nothing:m},icon:Ar,app:"cronologia",onRedraw:()=>this.requestUpdate(),messages:e.messages,draft:e.draft,busy:e.busy,error:e.error,voice:{ready:!!t.ready&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),on:e.rec==="on",starting:e.rec==="starting"},examples:this._chatExamples(),models:this._chatModels(),onDraft:a=>this._setChat({draft:a}),onSend:a=>this._chatSend(a),onMic:()=>this._chatMic(),onMicCancel:()=>this._chatMicCancel(),onAction:(a,s)=>this._chatDo(a,s),onAll:a=>this._chatDoAll(a),onClear:()=>this._setChat({messages:[],error:""}),onClose:()=>this._closeSheet(),files:e.files||[],onAttach:a=>this._chatAttach(a),onFileRemove:a=>this._setChat({files:(e.files||[]).filter((s,o)=>o!==a)})})}_chatAttach(e){if(e==="camera")return this._openCamera({chat:!0});let t=document.createElement("input");t.type="file",t.accept=e==="fotos"?"image/*":"image/*,application/pdf",t.multiple=e==="fotos"&&!this._isHaAndroid(),t.style.display="none",t.addEventListener("change",()=>{let a=Array.from(t.files||[]);t.remove(),a.length&&this._chatAddFiles(a)}),document.body.appendChild(t),t.click()}async _chatAddFiles(e){let{files:t,error:a}=await ja(e,this._chatState().files||[]);this._setChat({files:t,error:a}),this._chatScroll=!0}_chatAddShots(e){let t=(this._chatState().files||[]).filter(s=>!s.pdf),a=[...t,...e.map((s,o)=>({nome:`Foto ${t.length+o+1}.jpg`,pdf:!1,mime:s.mime||"image/jpeg",data:s.data,url:s.url}))].slice(0,4);this._setChat({files:a,error:""}),this._sheet!=="chat"&&this._openChat()}_chatPool(){let e=!!(this._scoreOn&&this._scoreOn()),t=!!(this._resolviaOn&&this._resolviaOn()),a=(s,o=!0)=>o?[s]:[];return[...a("O que tenho hoje?"),...a("O que tenho amanh\xE3?"),...a("Quais rem\xE9dios faltam hoje?"),...a("Quais rotinas est\xE3o atrasadas?"),...a("Tem conta para pagar esta semana?"),...a("Estou livre amanh\xE3 \xE0 tarde?"),...a("O que tenho esta semana?"),...a("Resume o meu dia"),...a("Quando \xE9 o meu pr\xF3ximo compromisso?"),...a("Quais compromissos tenho no fim de semana?"),...a("O que tenho na pr\xF3xima semana?"),...a("Quem est\xE1 ganhando o placar?",e),...a("Quantos pontos eu tenho?",e),...a("O que ainda d\xE1 pontos hoje?",e),...a("Qual \xE9 o pr\xEAmio deste per\xEDodo?",e),...a("Qual \xE9 a pr\xF3xima manuten\xE7\xE3o da casa?"),...a("Tem manuten\xE7\xE3o vencida?"),...a("Quais rem\xE9dios eu tomo de manh\xE3?"),...a("J\xE1 tomei todos os rem\xE9dios de hoje?"),...a("Quais contas vencem este m\xEAs?"),...a("Tem alguma conta atrasada?"),...a("Quais rotinas s\xE3o minhas hoje?"),...a("Quem faz o qu\xEA hoje em casa?"),...a("Quais tarefas do ResolvIA vencem hoje?",t),...a("O que ficou para amanh\xE3?"),...a("Quais compromissos se repetem toda semana?"),...a("Qual \xE9 o pr\xF3ximo rem\xE9dio?"),...a("Qual dia da semana est\xE1 mais cheio?"),...a("Quais compromissos tenho este m\xEAs?"),...a("Quais rotinas da manh\xE3 ainda faltam?"),...a("Quais compromissos s\xE3o da casa toda?")]}_chatExamples(){let e=this._shownView?this._shownView():this._view(),t=e.name==="calendar"?["O que tenho esta semana?","Estou livre amanh\xE3 \xE0 tarde?"]:e.name==="rewards"&&this._scoreOn&&this._scoreOn()?["Quem est\xE1 ganhando o placar?","O que ainda d\xE1 pontos hoje?"]:[];return[...new Set([...t,...this._chatPool()])].slice(0,6)}_chatModels(){let e=this._chatExamples();return this._chatPool().filter(t=>!e.includes(t)).slice(0,20)}_chatScreen(){let e=this._shownView?this._shownView():this._view();if(e.name==="calendar"){let t=this._cursor?L(this._cursor):"";return`Calend\xE1rio${t?`, no dia ${Dr(t)}`:""}`}return e.name==="rewards"?"Recompensas (placar, pr\xEAmios e extrato)":e.name==="routines"?"Rotinas (rotinas, rem\xE9dios, manuten\xE7\xF5es e contas cadastrados)":e.name==="more"?wr(e):"Agora (o dia de hoje: agenda, rem\xE9dios, rotinas e contas)"}_chatContext(){let e=new Date(this._now||Date.now()),t=W(e),a=this._view().name==="calendar"&&this._cursor&&this._cursor>t?W(this._cursor):t,s=this._ix(),o=u=>(this._cal(u)||{}).name||"",r=new Map((this._peopleCals&&this._peopleCals()||[]).map(u=>[u.cal,u.name])),n=(this._events(a,F(a,31))||[]).filter(u=>!u.kind&&!u.todo&&!u.gerencia),c=n.sort((u,f)=>u.start-f.start).slice(0,150).map(u=>({titulo:u.summary||"",data:L(u.start),inicio:u.allDay?null:U(u.start),fim:u.allDay?null:U(u.end),calendario:o(u.cal),de:r.get(u.cal)||"",local:H(u.location||"",120),notas:H(String(u.description||"").replace(/\s+/g," ").trim(),200)})),d=this._score?this._score():null,p=this._todos?this._todos():{items:[]},h=this._away&&this._away();return{tela:`${this._chatScreen()}${h&&this._awayNow()?`; a fam\xEDlia est\xE1 de f\xE9rias at\xE9 ${h.to} (rotinas, tarefas e manuten\xE7\xE3o pausadas)`:""}`,criar:!!this._defaultCal(),agenda:c,rotinas:(s.routines||[]).map(u=>({id:u.key,nome:u.summary,feito:!!u.done,pulada:!!(u.done&&u.done.skipped),periodo:(ke(u.period)||{}).label||"",hora:u.time||null,quem:u.who||"",pontos:u.points||0,atrasada:!u.done&&(u.late>0||!!u.yesterday)})),remedios:(s.meds||[]).map(u=>({id:u.key,nome:u.summary,hora:u.time||null,quem:u.who||"",dose:u.dose||"",estado:u.state||""})),contas:(this._billsList?this._billsList():[]).filter(u=>!u.paid).map(u=>({nome:u.title,valor:u.value==null?null:Number(u.value),vence:u.due,atrasada:!!u.overdue})),manutencao:(s.maint||[]).map(u=>({nome:u.summary,vence:u.due,estado:u.state})),placar:d&&this._scoreOn&&this._scoreOn()?(d.rows||[]).map(u=>({pessoa:u.name,pontos:u.points})):[],recompensas:d&&this._scoreOn&&this._scoreOn()?{periodo:d.current&&d.current.label||"",premio:d.current&&(d.current.reward||Object.entries(d.current.prizes||{}).map(([u,f])=>`${u}: ${f}`).join(" \xB7 "))||"",extrato:(d.log||[]).slice(0,15).map(u=>({quando:String(u.at||"").slice(0,16).replace("T"," "),pessoa:u.who||"",pontos:Number(u.points)||0,o_que:u.title||""})),demeritos:(this._demerits&&this._demerits()||[]).map(u=>({nome:u.title,pontos:u.points}))}:null,cadastros:(s.catalog||[]).slice(0,200).map(u=>({tipo:u.kind||"",nome:u.summary||"",quem:u.who||"",quando:u.time||(ke(u.period)||{}).label||"",repete:u.kind==="manutencao"?`a cada ${be(u.every)}`:u.after?`volta ${be(u.after)} depois de feita`:u.rrule?Ne(u.rrule):"uma vez",proxima:u.next||null,dose:u.dose||"",valor:u.value==null?null:Number(u.value),atrasada:!!u.late})),cadastros_total:(s.catalog||[]).length,pessoas:(s.people||[]).map(u=>({nome:u.name,pet:!!u.pet,calendario:o([...r].find(([,f])=>f===u.name)?.[0])})),eu:this._user&&(this._user.person||this._user.name)||"",tarefas:(p&&p.items||[]).filter(u=>!u.done).slice(0,60).map(u=>({nome:u.summary,lista:u.listName||"",prazo:u.undated||!u.due?null:String(u.due).slice(0,10),atrasada:!!u.overdue})),agenda_total:n.length,tarefas_total:(p&&p.items||[]).filter(u=>!u.done).length}}async _chatSend(e){let t=this._chatState();if(t.busy)return;let a=t.files||[],s=a.length?{role:"user",text:e,anexos:a.map(r=>r.nome)}:{role:"user",text:e},o=[...t.messages,s];this._setChat({messages:o,draft:"",busy:!0,error:"",files:[]}),this._chatScroll=!0;try{let r={messages:o.map(d=>({role:d.role,text:d.text||(d.actions||[]).map(p=>p.label).join("; "),...d.anexos?{anexos:d.anexos}:{}})),context:this._chatContext()},n=a.length?await this.api.chat({...r,files:a.map(d=>({data:d.data,mime:d.mime,nome:d.nome}))}):await this.api.call("cronologia/ai/chat",r);for(let d of a)d.url&&URL.revokeObjectURL(d.url);let c=(n.actions||[]).map(d=>({...d,label:this._chatLabel(d),icon:d.tipo==="evento"?"calendar-plus":d.tipo==="tomei"?"pill":"check",state:"todo"}));this._setChat({messages:[...this._chatState().messages,{role:"ia",text:n.reply||"",actions:c}],busy:!1})}catch(r){this._setChat({busy:!1,error:r.message||"A IA n\xE3o respondeu. Tente de novo.",...a.length?{files:a,messages:this._chatState().messages.filter(n=>n!==s)}:{}})}this._chatScroll=!0}_chatLabel(e){return e.tipo==="evento"?`Marcar "${H(e.titulo,60)}" \xB7 ${Dr(e.data)}${e.inicio?` \xE0s ${e.inicio}`:""}`:e.tipo==="tomei"?`Tomei "${H(e.nome,60)}"${e.hora?` (${e.hora})`:""}`:`"${H(e.nome,60)}" feita`}_setAction(e,t,a){let s=this._chatState().messages.map((o,r)=>r===e?{...o,actions:o.actions.map((n,c)=>c===t?{...n,...a}:n)}:o);this._setChat({messages:s})}async _chatDo(e,t){let a=((this._chatState().messages[e]||{}).actions||[])[t];if(!a||a.state==="done"||a.state==="doing")return;this._setAction(e,t,{state:"doing",note:""});let s="";try{if(a.tipo==="evento"){let o=this._defaultCal();if(!o)throw new Error("Nenhum calend\xE1rio para criar eventos.");let r=this._eventFromForm({title:a.titulo,date:a.data,endDate:"",allDay:!a.inicio,start:a.inicio||"",end:a.inicio?a.fim||Kl(a.inicio):"",repeat:"",rrule:"",location:"",notes:""});await this.api.createEvent(o,r),s=H((this._cal(o)||{}).name||"",30)}else await this.api.setCheck(a.id,!0,a.tipo==="tomei"?"remedio":"rotina");this._haptic&&this._haptic("success"),this._setAction(e,t,{state:"done",note:s})}catch(o){this._setAction(e,t,{state:"failed",note:o.message||"N\xE3o deu certo."})}}async _chatDoAll(e){let t=(this._chatState().messages[e]||{}).actions||[];for(let a=0;a<t.length;a++)t[a].state!=="done"&&await this._chatDo(e,a)}async _chatMic(){let e=this._chatState();if(e.rec==="on"){let a=this._chatRec;if(this._chatRec=null,clearTimeout(this._chatRecTimer),!a)return this._setChat({rec:null});let s=a.stop();if(this._setChat({rec:null}),s.length<16e3*.4)return this._setChat({error:"N\xE3o ouvi nada. Toque no microfone e fale."});this._setChat({busy:!0,error:""});try{let o=await this.api.voiceText(s);this._setChat({busy:!1}),o&&o.text&&this._chatSend(o.text)}catch(o){this._setChat({busy:!1,error:o.message||"N\xE3o consegui transcrever."})}return}if(e.rec)return;let t=new St(()=>{});this._chatRec=t,this._setChat({rec:"starting",error:""});try{await t.start()}catch(a){return t.cancel(),this._chatRec=null,this._setChat({rec:null,error:Na(a)})}if(this._chatRec!==t)return t.cancel();this._setChat({rec:"on"}),this._chatRecTimer=setTimeout(()=>this._chatState().rec==="on"&&this._chatMic(),120*1e3)}_chatMicCancel(){clearTimeout(this._chatRecTimer),this._chatRec&&this._chatRec.cancel(),this._chatRec=null,this._setChat({rec:null,error:""})}_chatStop(){clearTimeout(this._chatRecTimer),this._chatRec&&this._chatRec.cancel(),this._chatRec=null,this._chat&&this._chat.rec&&(this._chat={...this._chat,rec:null})}_chatAfterRender(){if(!this._chatScroll||this._sheet!=="chat")return;this._chatScroll=!1;let e=this.renderRoot.querySelector(".chat-log");e&&(e.scrollTop=e.scrollHeight)}};var Er={semana:{label:"Semanal",noun:"semana"},quinzena:{label:"Quinzenal",noun:"quinzena"},mes:{label:"Mensal",noun:"m\xEAs"}};var Hs=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],Jl=["janeiro","fevereiro","mar\xE7o","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];var Cr=i=>{let[e,t,a]=String(i).slice(0,10).split("-").map(Number);return new Date(e,t-1,a)};function Mt(i,e,t){let a=typeof i=="string"?Cr(i):i,s=typeof e=="string"?Cr(e):e,o=new Date(s.getFullYear(),s.getMonth(),s.getDate()-1);return t==="mes"?`${Jl[a.getMonth()].replace(/^./,r=>r.toUpperCase())}${a.getFullYear()!==new Date().getFullYear()?` de ${a.getFullYear()}`:""}`:a.getMonth()===o.getMonth()?`${a.getDate()} a ${o.getDate()} de ${Hs[o.getMonth()]}`:`${a.getDate()} ${Hs[a.getMonth()]} a ${o.getDate()} ${Hs[o.getMonth()]}`}var Y=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,Ya=i=>i.key==="Enter"&&!i.shiftKey&&i.preventDefault(),Zt=["turquesa","rosa","laranja","lilas","verde","azul","ouro","coral","menta","indigo"],ze=i=>(i||"?").trim().charAt(0).toUpperCase(),Ve="*",Tr=i=>i===Ve?"todos":i,Gl={semana:"semana",quinzena:"quinzena",mes:"m\xEAs"},Bs={semana:"desta semana",quinzena:"desta quinzena",mes:"deste m\xEAs"},Wa={semana:"da pr\xF3xima semana",quinzena:"da pr\xF3xima quinzena",mes:"do pr\xF3ximo m\xEAs"},Zl={semana:"Semana passada",quinzena:"Quinzena passada",mes:"M\xEAs passado"},Xl=[["Toalha molhada na cama",5],["Lou\xE7a suja na pia",5],["Roupa no ch\xE3o",3],["Luz acesa sem ningu\xE9m",2]],zr=[2,3,5,10,20],Qa={semana:"nesta semana",quinzena:"nesta quinzena",mes:"neste m\xEAs"},Or=()=>Math.random().toString(36).slice(2,10).padEnd(8,"0"),qr=i=>class extends i{_score(){return this._ix().score||null}_scoreOn(){let e=this._score();return!!(e&&e.enabled&&e.participants.length)}_scorePoints(e){if(!this._scoreOn())return 0;let t=e.kind;return t&&t.points>0?t.points:e.todo&&e.todo.points>0?e.todo.points:0}_participant(e){let t=this._score();if(!t||!e)return"";let a=z(e);return t.participants.find(s=>z(s)===a||z(s).split(" ")[0]===a.split(" ")[0])||""}_pColor(e){let t=z(e||""),a=this._pColors();if(a.has(t))return a.get(t);let s=this._personCal(e);return s?s.color:me(Zt[0])}_pColors(){let e=this._score(),t=e&&e.participants||[],a=this._cals?this._cals():[],s=this._pColorCache;if(s&&s.cals===a&&s.parts===t.join("|"))return s.map;let o=new Map,r=new Set;for(let c of t){let d=this._personCal(c);d&&(o.set(z(c),d.color),r.add(d.color.id))}let n=0;for(let c of t){if(o.has(z(c)))continue;for(;n<Zt.length-1&&r.has(Zt[n]);)n++;let d=Zt[n%Zt.length];o.set(z(c),me(d)),r.add(d)}return this._pColorCache={cals:a,parts:t.join("|"),map:o},o}_personCal(e){let t=z(e||"").split(" ")[0];if(!t||!this._cals)return null;let a=this._cals().filter(s=>!s.hidden&&z(s.name).split(/[^a-z0-9]+/).includes(t));return a.length===1?a[0]:null}_me(){return this._user&&this._user.person||""}_pickWho(){return this._scoreOn()&&this._app("who_pick",!1)===!0}_pointsWho(e,t=""){let a=this._score();if(a&&(a.entries||[]).some(o=>o.key.startsWith(`${e}|+`)))return Ve;let s=a&&(a.entries||[]).find(o=>o.key===e);return s&&s.who||this._participant(t||"")||""}_renderWon(e,t){return e?e===Ve?l`<span class="won todos" title="Todos ganharam ${t}" aria-label="Todos ganharam ${t} ${t===1?"ponto":"pontos"}"><span class="won-who">${Y("users")}</span>+${t}</span>`:l`<span class="won" style=${Q(this._pColor(e),this._dark)} title="${e} ganhou ${t}" aria-label="${e} ganhou ${t} ${t===1?"ponto":"pontos"}"><span class="won-who">${ze(e)}</span>+${t}</span>`:l`<span class="pts got">+${t}</span>`}_panelHead(e,t,a,s="",{cls:o="",smallCls:r="",extra:n=m}={}){return l`<div class="chores-head sec-head ${o}"><span class="sec-ic ${t}">${Y(e)}</span><span class="overline">${a}</span>${s?l`<small class=${r}>${s}</small>`:m}${n}</div>`}_renderChk(e){let t=e.part?e.part.done:null,a=!!e.done&&!e.done.part;return l`<button class="chk ${a?"on":""} ${t!=null?"part":""}" style=${t!=null?`--f:${Math.round(t*100)}%`:""} @click=${()=>e.done?this._undoCheck(e,"rotina"):this._markDone(e,"rotina")} aria-label="${e.done?"Desmarcar":"Marcar"} ${e.summary}">${a?Y(e.done.skipped?"skip-forward":"check"):m}</button>`}_renderQuickWho(e,t,a){let s=this._score()||{participants:[]},o=s.participants.slice(0,4);return l`<div class="qwho" role="group" aria-label="Quem fez ${e}">
        ${o.map(r=>l`<button class="qw-btn" style=${Q(this._pColor(r),this._dark)} aria-label="${r} fez ${e}${t>0?` (+${t})`:""}" title="${r} fez${t>0?` (+${t})`:""}" @click=${()=>a(r)}>${ze(r)}</button>`)}
        ${s.participants.length>1?l`<button class="qw-btn todos" aria-label="Todos fizeram ${e}${t>0?` (+${t} cada)`:""}" title="Todos fizeram${t>0?` (+${t} cada)`:""}" @click=${()=>a(Ve)}>${Y("users")}</button>`:m}
      </div>`}_withWho(e,t,a,s=null){if(s)return a(s);if(!this._scoreOn()||!(e>0))return a("");let o=this._participant(this._me());return o?a(o):this._openSheet("who",{points:e,title:t,run:a})}_doneToast(e,t,a,{reassignKey:s,undo:o}){let r=this._scoreOn()&&t&&t!==Ve&&a>0?this._score().participants.filter(c=>z(c)!==z(t)):[],n=t===Ve&&a>0?`Feito por todos \xB7 +${a} cada`:t&&a>0?`Feito por ${t} \xB7 +${a}`:`${H(e.summary,26)}: feito`;if(r.length===1&&s){let c=r[0];this._showToast(n,{label:`Foi ${c}`,run:()=>this.api.scoreReassign(s,c).then(()=>this._showToast(`Pontos para ${c}`)).catch(d=>this._showToast(d.message))})}else r.length>1&&s?this._showToast(n,{label:"Trocar",run:()=>this._openSheet("who",{points:a,title:e.summary,run:c=>this.api.scoreReassign(s,c).then(()=>this._closeSheet())})}):this._showToast(n,o?{label:"Desfazer",run:o}:null)}_partFrac(){return this._part||1}_renderPartPick(){let e=this._partFrac(),t=(a,s)=>l`<button class="part-opt ${e===a?"on":""}" aria-pressed=${e===a?"true":"false"} @click=${()=>(this._part=a,this.requestUpdate())}><span class="pie" style="--f:${a*100}%" aria-hidden="true"></span><span>${s}</span></button>`;return l`<div class="part-pick" role="group" aria-label="Quanto foi feito">${t(.25,"25%")}${t(.5,"50%")}${t(.75,"75%")}${t(1,"Tudo")}</div>`}_markPart(e,t,a=null){if(this._part=1,this._view().name==="now"&&(this._choresHold=!0),(e.part&&e.part.done||0)+t>.99)return this._markDone(e,"rotina",a);let s=e.points>0?Math.round(e.points*t):0;return this._withWho(s,e.summary,async o=>{this._sheet==="who"&&await this._closeSheet();try{let r=await this.api.checkPart(e.key,t,o);this._haptic("success");let n=r&&r.points>0&&o?` por ${Tr(o)} \xB7 +${r.points}${o===Ve?" cada":""}`:"";this._showToast(`${H(e.summary,30)}: ${Math.round(t*100)}%${n} \xB7 o resto amanh\xE3`,{label:"Desfazer",run:()=>this.api.setCheck(e.key,!1,"rotina").catch(c=>this._showToast(c.message))})}catch(r){this._showToast(`N\xE3o consegui marcar: ${r.message}`)}},a)}_renderPartSheet(){let{it:e,frac:t,by:a}=this._form,s=Math.round(t*100),o=e.points>0&&this._scoreOn()?Math.round(e.points*t):0,r=n=>Promise.resolve(this._closeSheet()).then(n);return l`${this._sheetHead("Feito em parte")}
        <p class="sheet-note top">${H(e.summary,40)} · <b>${s}%</b>${a?` por ${Tr(a)}`:""}${o?l` · <b>+${o}${a===Ve?" cada":""}</b>`:m}</p>
        <div class="sheet-actions part-ask">
          <button class="btn outline" @click=${()=>r(()=>this._markPart(e,t,a))}>${Y("calendar-clock")}O resto amanhã</button>
          <button class="btn primary" @click=${()=>r(()=>this._finishPart(e,t,a))}>${Y("circle-check")}Concluir com ${s}%</button>
        </div>`}_finishPart(e,t,a=null){this._part=1,this._view().name==="now"&&(this._choresHold=!0);let s=e.points>0?Math.round(e.points*t):0;return this._withWho(s,e.summary,async o=>{this._sheet==="who"&&await this._closeSheet();try{await this.api.setCheck(e.key,!0,"rotina",o,t),this._haptic("success"),this._doneToast(e,o,s,{reassignKey:e.key,undo:()=>this.api.setCheck(e.key,!1,"rotina").catch(r=>this._showToast(r.message))})}catch(r){this._showToast(`N\xE3o consegui marcar: ${r.message}`)}},a)}_markDone(e,t,a=null){if(t==="rotina"&&this._partFrac()<1){let s=this._partFrac();return(e.part&&e.part.done||0)+s>.99?this._markPart(e,s,a):this._openSheet("parte",{it:e,frac:s,by:a})}return t==="rotina"&&this._view().name==="now"&&(this._choresHold=!0),this._withWho(e.points||0,e.summary,async s=>{this._sheet==="who"&&await this._closeSheet();try{await this.api.setCheck(e.key,!0,t,s),this._haptic("success"),this._doneToast(e,s,e.points||0,{reassignKey:e.key,undo:()=>this.api.setCheck(e.key,!1,t).catch(o=>this._showToast(o.message))})}catch(o){this._showToast(`N\xE3o consegui marcar: ${o.message}`)}},a)}_maintDone(e,t=null,a=!1){return this._withWho(e.points||0,e.summary,async s=>{this._sheet&&(!a||this._sheet==="who")&&await this._closeSheet();try{let o=await this.api.maintDone(e.cal,e.uid,s);this._haptic("success");let r=o&&o.next?`Pr\xF3xima em ${de(I(o.next),new Date(this._now))}`:"";o&&o.key?this._doneToast(e,s,e.points,{reassignKey:o.key}):this._showToast(r?`Feito. ${r}`:"Feito",o&&o.undo?{label:"Desfazer",run:()=>this.api.maintUndo(e.cal,e.uid).catch(n=>this._showToast(n.message))}:null)}catch(o){this._showToast(`N\xE3o consegui: ${o.message}`)}},t)}async _maintSkip(e){this._sheet&&await this._closeSheet();try{let t=await this.api.maintSkip(e.cal,e.uid);this._haptic("light");let a=t&&t.next?`, pr\xF3xima em ${de(I(t.next),new Date(this._now))}`:"",s=t&&t.undo?()=>this.api.maintUndo(e.cal,e.uid):t&&t.key?()=>this.api.setCheck(t.key,!1,"manutencao"):null;this._showToast(`${H(e.summary,24)}: pulada${a}`,s?{label:"Desfazer",run:()=>s().catch(o=>this._showToast(o.message))}:null)}catch(t){this._showToast(`N\xE3o consegui: ${t.message}`)}}_renderWhoButtons(e,t){let a=this._score()||{participants:[]};return l`<div class="field who-act">
        <span class="flabel">Quem fez?${e>0?l` <b>+${e}</b>`:m}</span>
        <div class="who-grid inline">
          ${a.participants.map(s=>l`<button class="who-btn" style=${Q(this._pColor(s),this._dark)} @click=${()=>t(s)}><span class="avatar">${ze(s)}</span><b>${s}</b></button>`)}
          ${a.participants.length>1?l`<button class="who-btn todos" @click=${()=>t(Ve)} aria-label="Todos fizeram${e>0?`: +${e} para cada um`:""}"><span class="avatar">${Y("users")}</span><b>Todos</b></button>`:m}
        </div>
      </div>`}_renderWhoSheet(){let e=this._form,t=this._score()||{participants:[]};return l`${this._sheetHead("Quem fez?")}
        <p class="sheet-note top">${H(e.title||"",40)}${e.points?l` · <b>+${e.points} pontos</b>`:m}</p>
        <div class="who-grid">
          ${t.participants.map(a=>l`<button class="who-btn" style=${Q(this._pColor(a),this._dark)} @click=${()=>e.run(a)}>
              <span class="avatar xl">${ze(a)}</span><b>${a}</b>
            </button>`)}
          ${t.participants.length>1?l`<button class="who-btn todos" @click=${()=>e.run(Ve)} aria-label="Todos fizeram${e.points?`: +${e.points} para cada um`:""}"><span class="avatar xl">${Y("users")}</span><b>Todos</b></button>`:m}
        </div>
        <button class="btn outline" style="width:100%" @click=${()=>e.run("")}>${Y("x")}Ninguém do placar (sem pontos)</button>`}_renderRewards(){let e=this._score();if(!e||!e.enabled||!e.participants.length)return this._renderRoutinesTab();let t=new Date(this._now),a=e.current,s=ae(I(a.end),t),o=s<=1?"fecha hoje \xE0 meia-noite":`fecha em ${j(s,"dia","dias")}`,r=e.leader,n=e.rows.reduce((c,d)=>c+d.points,0);return l`<section class="page rewards">
        ${this._renderHead("Recompensas",{text:`${ce(Gl[e.period])} de ${a.label} \xB7 ${o}`})}
        ${this._renderLastResult(e)}
        <div class="panel board">
          ${e.rows.length===2?this._renderDuel(e,n):this._renderRanking(e)}
          ${this._boardFoot(e,n)}
        </div>
        ${this._renderPrize(e)}
        ${e.manual?this._renderToScore():m}
        ${this._renderDemerits(e)}
        ${this._renderExtrato(e)}
        ${this._renderHistory(e)}
      </section>`}_boardFoot(e,t){let a=e.leader;return l`<div class="board-foot">${a?l`${Y("crown")}<span><b>${a}</b> na frente${e.rows[1]?` por ${j(e.rows[0].points-e.rows[1].points,"ponto","pontos")}`:""}</span>`:l`<span>${t?"Empatados":"Ningu\xE9m pontuou ainda"}</span>`}</div>`}_placarFullOn(){return this._app("placar_cheia",!0)!==!1}_renderPlacarNow(e=m,t=!1){if(!this._placarAqui())return m;let a=this._score(),s=a.rows.reduce((o,r)=>o+r.points,0);return l`<div class="panel board now-board ${t?"compacto":""}" id="placar-agora">
        ${this._panelHead("trophy","gold","Placar",e===m?a.current.label:"",{extra:e})}
        ${t?this._renderRanking(a):a.rows.length===2?this._renderDuel(a,s):this._renderRanking(a)}
        ${t?m:this._boardFoot(a,s)}
      </div>`}_fixosTem(){return{aseguir:!0,depois:!0,tarefasdia:!0,folha:!!this._memoTem,placar:this._placarAqui()}}_placarAqui(){try{return!!(this._fullOn&&this._fullOn())&&this._scoreOn()&&this._placarFullOn()}catch{return!1}}_renderDuel(e,t){let[a,s]=e.participants.map(d=>e.rows.find(p=>p.name===d)||{name:d,points:0,count:0,demerits:0}),o=Math.min(0,a.points,s.points),r=a.points-o+(s.points-o),n=r?(a.points-o)/r:.5,c=(d,p)=>l`<div class="duel-side ${p?"right":""} ${e.leader===d.name?"lead":""}" style=${Q(this._pColor(d.name),this._dark)}>
        <span class="avatar xl">${ze(d.name)}${e.leader===d.name?l`<span class="crown">${Y("crown")}</span>`:m}</span>
        <b class="duel-name">${d.name}</b>
        <span class="duel-pts">${d.points}</span>
        <small>${j(d.count,"tarefa","tarefas")}${d.demerits?l` · <span class="neg-text">${j(d.demerits,"dem\xE9rito","dem\xE9ritos")}</span>`:m}</small>
      </div>`;return l`<div class="duel">
          ${c(a,!1)}
          <span class="duel-x">×</span>
          ${c(s,!0)}
        </div>
        <div class="tug" style="--a:${this._pColor(a.name).fill};--b:${this._pColor(s.name).fill}" role="img" aria-label="${a.name} ${a.points} pontos, ${s.name} ${s.points} pontos">
          <span style="width:${(n*100).toFixed(1)}%"></span>
        </div>`}_renderRanking(e){let t=Math.max(1,...e.rows.map(s=>s.points)),a=s=>Math.max(0,s.points/t*100).toFixed(1);return l`<div class="ranking">
        ${e.rows.map((s,o)=>l`<div class="rank-row ${e.leader===s.name?"lead":""}" style=${Q(this._pColor(s.name),this._dark)}>
            <span class="rank-n">${o+1}</span><span class="avatar">${ze(s.name)}</span>
            <span class="rank-main"><b>${s.name}</b><span class="rank-bar"><i style="width:${a(s)}%"></i></span></span>
            <span class="rank-pts">${s.points}</span>
          </div>`)}
      </div>`}_renderLastResult(e){let t=e.history&&e.history[0];if(!t||t.delivered)return m;let a=new Date(this._now);if(ae(a,I(t.end))>14)return m;let s=Object.values(t.totals||{}).join(" \xD7 ");return l`<div class="result-card ${t.winner?"":"tie"}" style=${t.winner?Q(this._pColor(t.winner),this._dark):""}>
        <span class="result-ic">${Y("trophy")}</span>
        <div class="result-tx">
          <span class="overline">${Zl[e.period]} · ${Mt(t.start,t.end,e.period)}</span>
          <b>${t.winner?`${t.winner} venceu`:"Empate"} <span class="result-score">${s}</span></b>
          ${t.reward?l`<small>${t.winner?"Pr\xEAmio":"Pr\xEAmio em jogo"}: ${t.reward}</small>`:m}
        </div>
        ${t.winner&&t.reward?l`<button class="dose-btn agora" @click=${()=>this._setDelivered(t.key,!0)}>${Y("check")}Entregue</button>`:l`<button class="icon-btn" aria-label="Fechar" @click=${()=>this._setDelivered(t.key,!0)}>${Y("x")}</button>`}
      </div>`}_renderPrize(e){let t=e.current,a=e.next,s=c=>Object.keys(c.prizes||{}).length>0,o=(c,d)=>c.prizes&&c.prizes[d]||c.reward||"",r=s(t)||!!t.reward,n=s(a)||!!a.reward;return l`<div class="panel prize ${r?"set":""}">
        <div class="prize-head">
          <span class="prize-ic">${Y("trophy")}</span>
          <div class="prize-tx">
            <span class="overline">${s(t)?"Pr\xEAmios":"Pr\xEAmio"} ${Bs[e.period]}</span>
            ${s(t)?m:t.reward?l`<b>${t.reward}</b>`:l`<span class="prize-empty">Ainda sem prêmio. Pode ser um para todos ou um para cada pessoa.</span>`}
          </div>
          <button class="text-btn" @click=${()=>this._openPrize("current")}>${Y(r?"pencil":"plus")}${r?"Mudar":"Definir"}</button>
        </div>
        ${s(t)?l`<div class="prize-people">
              ${e.participants.map(c=>{let d=o(t,c);return l`<div class="prize-person ${e.leader===c?"lead":""}" style=${Q(this._pColor(c),this._dark)}>
                  <span class="avatar sm2">${ze(c)}</span>
                  <span class="pp-tx"><small>Se ${c} vencer</small>${d?l`<b>${d}</b>`:l`<i>ainda livre</i>`}</span>
                  ${e.leader===c?l`<span class="pp-lead">${Y("crown")}</span>`:m}
                </div>`})}
            </div>`:m}
        <div class="prize-next">
          <span>${Y("gift")}<span>${s(a)?l`${ce(Wa[e.period].replace(/^d[ao] /,""))}: <b>${e.participants.map(c=>`${c}: ${o(a,c)||"livre"}`).join(" \xB7 ")}</b>`:a.reward?l`Prêmio ${Wa[e.period]}: <b>${a.reward}</b>`:`Pr\xEAmio ${Wa[e.period]} ainda livre`}</span></span>
          <button class="text-btn" @click=${()=>this._openPrize("next")}>${Y(n?"pencil":"plus")}${n?"Mudar":"Definir"}</button>
        </div>
      </div>`}_openPrize(e){let t=this._score(),a=e==="next"?t.next:t.current,s=a.prizes||{},o=Object.keys(s).length>0;this._openSheet("prize",{which:e,key:a.key,label:a.label,mode:o?"cada":"todos",shared:a.reward||"",per:Object.fromEntries(t.participants.map(r=>[r,s[r]||(o?"":a.reward||"")]))})}async _savePrize(){let e=this._form,t=e.mode==="todos"?(e.shared||"").trim():"",a=e.mode==="cada"?Object.fromEntries(Object.entries(e.per||{}).map(([s,o])=>[s,(o||"").trim()]).filter(([,s])=>s)):{};await this._closeSheet();try{await this.api.scorePrizes(e.key,t,a),this._haptic("success"),this._showToast(t||Object.keys(a).length?Object.keys(a).length?"Pr\xEAmios salvos":"Pr\xEAmio salvo":"Pr\xEAmio tirado")}catch(s){this._showToast(`N\xE3o consegui salvar: ${s.message}`)}}_renderPrizeSheet(){let e=this._form,t=this._score(),a=["Ex.: jantar fora","Ex.: massagem","Ex.: escolher o filme","Ex.: folga da lou\xE7a"];return l`${this._sheetHead(`Pr\xEAmio ${e.which==="next"?Wa[t.period]:Bs[t.period]}`)}
        <p class="sheet-note top">${ce(e.label||"")}</p>
        <div class="seg" role="radiogroup" aria-label="Tipo de prêmio">
          ${[["todos","O mesmo para todos"],["cada","Um para cada pessoa"]].map(([s,o])=>l`<button class=${e.mode===s?"on":""} role="radio" aria-checked=${e.mode===s?"true":"false"} @click=${()=>this._setForm({mode:s})}>${o}</button>`)}
        </div>
        ${e.mode==="todos"?l`<label class="field" style="margin-top:14px">
              <span class="flabel">Quem fizer mais pontos ganha</span>
              <textarea class="grow" rows="1" .value=${e.shared||""} placeholder="Ex.: escolher o restaurante de domingo" maxlength="200" @keydown=${Ya} @input=${s=>this._setForm({shared:s.target.value})}></textarea>
            </label>`:l`${t.participants.map((s,o)=>l`<label class="field" style=${o?"":"margin-top:14px"}>
                  <span class="flabel">Se ${s} vencer</span>
                  <textarea class="grow" rows="1" .value=${e.per&&e.per[s]||""} placeholder=${a[o%a.length]} maxlength="200" @keydown=${Ya} @input=${r=>this._setForm({per:{...this._form.per,[s]:r.target.value}})}></textarea>
                </label>`)}
              <span class="field-hint">${Y("info")}<span>Quem vencer ganha o seu prêmio. Empate: ninguém leva.</span></span>`}
        <div class="sheet-actions">
          <button class="btn outline" @click=${()=>this._fechar()}>${Y("x")}Cancelar</button>
          <button class="btn primary" @click=${()=>this._savePrize()}>${Y("check")}Salvar</button>
        </div>`}async _setDelivered(e,t){try{await this.api.scoreDelivered(e,t),t&&this._haptic("success")}catch(a){this._showToast(a.message)}}_renderScoreDone(e,t,a){let s=e.length+t.length;if(!s)return m;let o=!!this._scoreDoneOpen;return l`<button class="add-line done-fold score-done-fold" aria-expanded=${o?"true":"false"} @click=${()=>(this._scoreDoneOpen=!o,this.requestUpdate())}>
          ${Y(o?"chevron-down":"chevron-right")}<span>Concluídas (${s})</span>
        </button>
        ${o?l`${oe(e,r=>r.key,r=>this._choreRow(r,a))}
            ${oe(t,r=>r.key,r=>l`<div class="chore todo done">
                <button class="chk sq on" @click=${()=>this._todoDone(r,!1)} aria-label="Reabrir ${r.summary}">${Y("check")}</button>
                <button class="chore-tx" @click=${()=>this._openSheet("todo",{key:r.key})}><b>${r.summary}</b><small>concluída · ${r.listName} · ResolvIA</small></button>
                <span class="pts got">+${r.points}</span>
              </div>`)}`:m}`}_renderFutureScore(e,t,a){let s=this._ix(),o=L(t),r=new Set(e.map(d=>`${d.cal}|${d.uid}`)),n=(s.catalog||[]).filter(d=>d.kind==="rotina"&&d.points>0&&!d.late&&d.next>o&&!r.has(`${d.cal}|${d.uid}`)&&!this._checkOf(d)).sort((d,p)=>d.next.localeCompare(p.next)||d.summary.localeCompare(p.summary,"pt-BR"));if(!n.length)return m;let c=!!this._futureOpen;return l`<button class="add-line done-fold future-fold" aria-expanded=${c?"true":"false"} @click=${()=>(this._futureOpen=!c,this.requestUpdate())}>
          ${Y(c?"chevron-down":"chevron-right")}<span>Próximas rotinas (${n.length})</span>
        </button>
        ${c?l`<p class="future-note">Fez antes do dia? Marque aqui.</p>
              ${oe(n,d=>d.key,d=>{let p={key:d.key,summary:d.summary,points:d.points},h=ne(I(d.next),t,{long:!1,cap:!1});return l`<div class="chore future">
                  <button class="chk" @click=${()=>this._markDone(p,"rotina")} aria-label="Marcar ${d.summary} como feita hoje"></button>
                  <button class="chore-tx" @click=${()=>this._openIndexItem(d)}><b>${d.summary}</b><small>${a?l`<span class="pts-inline">+${d.points}</span> · `:m}${[h,d.after?`volta ${be(d.after)} depois`:"",d.who].filter(Boolean).join(" \xB7 ")}</small></button>
                  ${a?this._renderQuickWho(d.summary,d.points,u=>this._markDone(p,"rotina",u)):l`<span class="pts">+${d.points}</span>`}
                </div>`})}`:m}`}_renderToScore(){let e=this._ix(),t=new Date(this._now),a=(e.routines||[]).filter(u=>u.points>0),s=this._awayNow&&this._awayNow()?this._away():null,o=s?[]:(e.maint||[]).filter(u=>u.points>0&&u.state!=="ok"),r=s?[]:this._todos().items.filter(u=>u.points>0&&(u.undated||(u.done?u.days===0:u.overdue||u.days===0))),n=a.filter(u=>u.done).length+r.filter(u=>u.done).length,c=a.length+r.length,d=this._pickWho(),p=Kt(a.filter(u=>!u.done),t),h=r.filter(u=>!u.done);return l`<div class="panel chores score-today">
        ${this._panelHead("star","ok","Para pontuar hoje",c?`${n} de ${c}`:"")}
        ${p.length?this._renderPartPick():m}
        ${oe(p,u=>u.key,u=>l`<div class="chore">
            ${this._renderChk(u)}
            <button class="chore-tx" @click=${()=>this._openIndexItem(u)}><b>${u.summary}</b><small class=${Fs(u,t)?"late":""}>${d?l`<span class="pts-inline">+${Te(u)}</span> · `:m}${Qt(u,t)}</small></button>
            ${d?this._renderQuickWho(u.summary,Te(u),f=>this._markDone(u,"rotina",f)):l`<span class="pts">+${Te(u)}</span>`}
          </div>`)}
        ${oe(h,u=>u.key,u=>l`<div class="chore">
            <button class="chk sq" @click=${()=>this._todoDone(u,!0)} aria-label="Concluir ${u.summary}"></button>
            <button class="chore-tx" @click=${()=>this._openSheet("todo",{key:u.key})}><b>${u.summary}</b><small>${d?l`<span class="pts-inline">+${u.points}</span> · `:m}${u.undated?"sem prazo":u.overdue?"atrasada":"hoje"} · ${u.listName} · ResolvIA</small></button>
            ${d?this._renderQuickWho(u.summary,u.points,f=>this._todoDone(u,!0,f)):l`<span class="pts">+${u.points}</span>`}
          </div>`)}
        ${oe(o,u=>u.key,u=>l`<div class="chore maint-score">
            <span class="chk wrench ${u.state}">${Y("wrench")}</span>
            <button class="chore-tx" @click=${()=>this._openIndexItem(u)}><b>${u.summary}</b><small>${d?l`<span class="pts-inline">+${u.points}</span> · `:m}${u.days<0?`venceu h\xE1 ${j(-u.days,"dia","dias")}`:u.days===0?"\xE9 hoje":`em ${j(u.days,"dia","dias")}`} · manutenção</small></button>
            ${d?this._renderQuickWho(u.summary,u.points,f=>this._maintDone(u,f)):l`<button class="pts btn-pts" @click=${()=>this._maintDone(u)}>+${u.points}</button>`}
          </div>`)}
        ${c&&!p.length&&!h.length&&!o.length?l`<p class="empty-line all-done">${Y("circle-check")}Tudo pontuado hoje.</p>`:m}
        ${this._renderScoreDone(a.filter(u=>u.done),r.filter(u=>u.done),t)}
        ${s?l`<p class="empty-line away-line">${Y("plane")}<span><b>De férias até ${ne(I(s.to),t,{long:!1,cap:!1})}</b>: rotinas, tarefas e manutenção pausadas.</span></p>`:l`${this._renderFutureScore(a,t,d)}
            ${!a.length&&!o.length&&!r.length?l`<p class="empty-line">Nenhuma tarefa com pontos hoje. Dê pontos às tarefas em <b>Adicionar › Rotina</b> ou <b>Manutenção</b>${this._resolviaOn()?", ou a uma tarefa no ResolvIA":""}.</p>`:m}`}
        ${s?m:l`<div class="score-actions">
              <button class="btn outline sm" @click=${()=>this._openKindForm({kind:"rotina"})}>${Y("plus")}Tarefa com pontos</button>
              <button class="btn outline sm" @click=${()=>this._openSheet("extra",{who:this._participant(this._me())||"",points:10,title:""})}>${Y("award")}Pontos avulsos</button>
            </div>`}
      </div>`}_demerits(){return this._app("demerits",null)||[]}async _saveDemerits(e){await this._saveAppPrefs({demerits:e.length?e:null})}async _addDemerit(e,t){await this._saveDemerits([...this._demerits(),{id:Or(),title:e,points:t}]),this._haptic("light"),this._showToast(`Dem\xE9rito criado: ${H(e,28)} \xB7 \u2212${t}`)}async _markDemerit(e,t){try{let a=await this.api.scoreDemerit(e.id,t);this._haptic("warning"),this._showToast(`\u2212${e.points} para ${t}: ${H(e.title,24)}`,{label:"Desfazer",run:()=>this.api.scoreRemove(a.key).catch(s=>this._showToast(s.message))})}catch(a){this._showToast(a.message)}}_openDemeritForm(e=null){this._openSheet("demerit",e?{id:e.id,title:e.title,points:e.points,mode:"edit"}:{id:null,title:"",points:5,mode:"add"})}async _saveDemeritForm(){let e=this._form,t=(e.title||"").trim(),a=Math.round(Math.abs(Number(e.points)||0));if(!t||a<1)return;let s=this._demerits(),o=e.id?s.map(r=>r.id===e.id?{...r,title:t,points:a}:r):[...s,{id:Or(),title:t,points:a}];await this._closeSheet(),await this._saveDemerits(o),this._showToast(e.id?"Dem\xE9rito salvo":`Dem\xE9rito criado: ${H(t,28)} \xB7 \u2212${a}`)}_deleteDemerit(){let e=this._form;this._openSheet("confirm",{title:"Apagar este dem\xE9rito?",text:`\u201C${H(e.title||"",40)}\u201D sai da lista. Os pontos j\xE1 descontados continuam no placar (d\xE1 para tirar cada um no hist\xF3rico de pontos).`,label:"Apagar",danger:!0,run:async()=>{await this._closeSheet(),await this._saveDemerits(this._demerits().filter(t=>t.id!==e.id)),this._showToast("Dem\xE9rito apagado")}})}_renderDemerits(e){let t=this._demerits();if(!t.length)return m;let a=o=>{let r={};for(let n of e.entries)n.kind==="demerito"&&String(n.key).startsWith(`demerito|${o.id}|`)&&(r[n.who]=(r[n.who]||0)+1);return Object.entries(r).map(([n,c])=>`${n} ${c}\xD7`).join(" \xB7 ")},s=e.entries.filter(o=>o.kind==="demerito").length;return this._awayNow&&this._awayNow()?l`<div class="panel chores demerits paused" id="demeritos">
          ${this._panelHead("thumbs-down","late","Dem\xE9ritos",s?`${j(s,"vez","vezes")} ${Qa[e.period]}`:"tiram pontos")}
          <p class="dm-lead dm-away">${Y("plane")}<span>Pausados nas férias.</span></p>
        </div>`:l`<div class="panel chores demerits" id="demeritos">
        ${this._panelHead("thumbs-down","late","Dem\xE9ritos",s?`${j(s,"vez","vezes")} ${Qa[e.period]}`:"tiram pontos")}
        <p class="dm-lead">Toque em quem foi para descontar.</p>
        ${oe(t,o=>o.id,o=>{let r=a(o);return l`<div class="demerit">
              <div class="dm-top">
                <div class="dm-tx"><b>${o.title}</b>${r?l`<small>${r} ${Qa[e.period]}</small>`:m}</div>
                <span class="pts neg">−${o.points}</span>
              </div>
              <div class="dm-who">
                ${e.participants.map(n=>l`<button class="dm-btn" style=${Q(this._pColor(n),this._dark)} aria-label="${o.title}: descontar de ${n}" @click=${()=>this._markDemerit(o,n)}>
                    <span class="avatar sm2">${ze(n)}</span><span>${n}</span>
                  </button>`)}
              </div>
            </div>`})}
      </div>`}_renderDemeritsSettings(){let e=this._demerits();return l`<div class="panel chores demerits-set" id="demeritos-ajustes">
        ${this._secHead("thumbs-down","Dem\xE9ritos","O que tira pontos de quem fizer.")}
        ${e.length?oe(e,t=>t.id,t=>l`<button class="demerit dm-edit" @click=${()=>this._openDemeritForm(t)}>
                <span class="dm-tx"><b>${t.title}</b></span>
                <span class="pts neg">−${t.points}</span>
                ${Y("chevron-right")}
              </button>`):l`<div class="chip-row dm-ideas">${Xl.map(([t,a])=>l`<button class="pick" @click=${()=>this._addDemerit(t,a)}>${Y("plus")}<span>${t} −${a}</span></button>`)}</div>`}
        <div class="score-actions">
          <button class="btn nova sm" @click=${()=>this._openDemeritForm()}>${Y("plus")}Novo demérito</button>
        </div>
      </div>`}_renderDemeritSheet(){let e=this._form,t=Number(e.points)||0,a=e.custom||t>0&&!zr.includes(t);return l`${this._sheetHead(e.mode==="edit"?"Editar dem\xE9rito":"Novo dem\xE9rito")}
        <label class="field">
          <span class="flabel">O que foi</span>
          <textarea class="grow" rows="1" aria-required="true" .value=${e.title||""} placeholder="Ex.: Toalha molhada na cama" maxlength="80" @keydown=${Ya} @input=${s=>this._setForm({title:s.target.value})}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Quantos pontos tira</span>
          <div class="chip-row c4">
            ${zr.map(s=>l`<button class="pick ${t===s&&!a?"on":""}" @click=${()=>this._setForm({points:s,custom:!1})}>−${s}</button>`)}
            <button class="pick ${a?"on":""}" @click=${()=>this._setForm({custom:!0})}>${Y("pencil")}<span>Outro</span></button>
          </div>
          ${a?l`<div class="time-row"><input type="number" inputmode="numeric" min="1" max="1000" class="num" .value=${String(t||"")} @input=${s=>this._setForm({points:Math.max(0,Math.min(1e3,parseInt(s.target.value,10)||0))})} /><span class="tl">pontos</span></div>`:m}
        </div>
        <div class="sheet-actions">
          ${e.mode==="edit"?l`<button class="btn outline danger" @click=${()=>this._deleteDemerit()}>${Y("trash")}Apagar</button>`:l`<button class="btn outline" @click=${()=>this._fechar()}>${Y("x")}Cancelar</button>`}
          <button class="btn primary" ?disabled=${!(e.title||"").trim()||!(t>0)} @click=${()=>this._saveDemeritForm()}>${Y(e.mode==="edit"?"check":"plus")}${e.mode==="edit"?"Salvar":"Criar"}</button>
        </div>`}async _removePoints(e){try{await this.api.scoreRemove(e.key);let t=()=>this.api.scoreRestore(e.key).catch(a=>this._showToast(a.message));this._showToast(e.points<0?`${H(e.title,26)}: dem\xE9rito tirado`:`${H(e.title,26)}: pontos de ${e.who.split(" ")[0]} tirados`,{label:"Desfazer",run:t})}catch(t){this._showToast(t.message)}}_renderExtraSheet(){let e=this._form,t=this._score()||{participants:[]};return l`${this._sheetHead("Pontos avulsos")}
        <p class="sheet-note top">Para o que não está na agenda.</p>
        <label class="field"><span class="flabel">O que foi feito</span><textarea class="grow" rows="1" id="ex-title" aria-required="true" .value=${e.title} placeholder="Ex.: Lavou o carro" maxlength="120" @keydown=${Ya} @input=${a=>this._setForm({title:a.target.value})}></textarea></label>
        <div class="field"><span class="flabel">Quem fez</span>
          <div class="chip-row">${t.participants.map(a=>l`<button class="pick person ${e.who===a?"on":""}" @click=${()=>this._setForm({who:a})}><span class="avatar sm">${ze(a)}</span><span>${a}</span></button>`)}</div>
        </div>
        <div class="field"><span class="flabel">Pontos</span>
          <div class="chip-row c3">
            ${[5,10,20,30,50].map(a=>l`<button class="pick ${Number(e.points)===a?"on":""}" @click=${()=>this._setForm({points:a})}>+${a}</button>`)}
            <input type="number" class="num-input" min="-100" max="1000" .value=${String(e.points)} aria-label="Outro valor" @input=${a=>this._setForm({points:a.target.value})} />
          </div>
        </div>
        <div class="sheet-actions">
          <button class="btn outline" @click=${()=>this._fechar()}>${Y("x")}Cancelar</button>
          <button class="btn primary" ?disabled=${!e.who||!(e.title||"").trim()||!Number(e.points)} @click=${()=>this._saveExtra()}>${Y("trophy")}Dar ${Number(e.points)||0} pontos</button>
        </div>`}async _saveExtra(){let e=this._form;try{await this.api.scoreExtra(e.who,Number(e.points),e.title.trim()),this._haptic("success"),await this._closeSheet(),this._showToast(`+${e.points} para ${e.who}`)}catch(t){this._showToast(t.message)}}_renderHistory(e){let t=e.history||[];if(!t.length)return m;let a=t.slice(0,10),s={};for(let o of t)o.winner&&(s[o.winner]=(s[o.winner]||0)+1);return l`<div class="panel history">
        ${this._panelHead("archive","muted","Hist\xF3rico",Object.entries(s).map(([o,r])=>`${o} ${r}`).join(" \xB7 "))}
        ${oe(a,o=>o.key,o=>l`<div class="hist-row">
            <button class="hist-open" aria-label="Extrato de ${Mt(o.start,o.end,e.period)}" @click=${()=>this._openPeriodLog(o)}>
              <span class="hist-ic ${o.winner?"":"tie"}" style=${o.winner?Q(this._pColor(o.winner),this._dark):""}>${o.winner?ze(o.winner):"="}</span>
              <span class="hist-tx"><b>${o.winner?`${o.winner} venceu`:"Empate"} · ${Object.values(o.totals||{}).join(" \xD7 ")}</b><small>${Mt(o.start,o.end,e.period)}${o.reward?` \xB7 ${o.reward}`:""}</small></span>
              ${Y("chevron-right")}
            </button>
            ${""}
            ${o.winner?l`<button class="hist-gift ${o.delivered?"on":""}" aria-pressed=${o.delivered?"true":"false"} aria-label="${o.delivered?"Pr\xEAmio entregue":"Marcar pr\xEAmio como entregue"}" @click=${()=>this._setDelivered(o.key,!o.delivered)}>${Y(o.delivered?"check":"gift")}</button>`:l`<span class="hist-gift tie" role="img" aria-label="Empate: ninguém leva">${Y("handshake")}</span>`}
          </div>`)}
      </div>`}_renderExtrato(e){this._extFor!==e.current.key&&(this._extFor=e.current.key,this._extMore=[],this._extEnd=!1);let t=e.log||[],a=t.length?Math.min(...t.map(r=>r.id)):1/0,s=[...t,...(this._extMore||[]).filter(r=>r.id<a)],o=Math.max(e.log_count||0,s.length);if(t.length&&!this._extEnd&&!this._extBusy&&s.length<o){let r=Math.min(...s.map(n=>n.id));Promise.resolve().then(()=>this._loadExtrato(r,e.current))}return l`<div class="panel extrato">
        ${this._panelHead("file-text","accent",`Extrato ${Bs[e.period]}`,s.length?j(o,"mudan\xE7a","mudan\xE7as"):"")}
        ${s.length?this._extRows(s,e,new Map((e.entries||[]).map(r=>[r.key,r]))):l`<p class="empty-line">Nada mexeu nos pontos ${Qa[e.period]} ainda.</p>`}
        ${this._extBusy?l`<p class="empty-line">Carregando…</p>`:m}
      </div>`}_extRows(e,t,a=null){let s=new Date(this._now),o=d=>{let p=new Date(d),h=ae(p,s);return h===0?"Hoje":h===-1?"Ontem":`${ce($a[p.getDay()])}, ${de(p,s)}`},r=new Set,n=[],c="";for(let d of e){let p=o(d.at);p!==c&&n.push(l`<div class="ext-day">${p}</div>`),c=p;let h=a&&d.key&&!r.has(d.key)&&["ganhou","perdeu","trocou","voltou","ajuste"].includes(d.type)?a.get(d.key):null;d.key&&r.add(d.key),n.push(this._renderExtLine(d,t,h,!!a))}return n}async _loadExtrato(e,t){this._extBusy=!0,this.requestUpdate();try{let a=await this.api.scoreLog(e,40,t.start,t.end)||[],s=new Set((this._extMore||[]).map(o=>o.id));this._extMore=[...this._extMore||[],...a.filter(o=>!s.has(o.id))],(a.length<40||!a.some(o=>o.id<e))&&(this._extEnd=!0)}catch(a){this._showToast(a.message)}this._extBusy=!1,this.requestUpdate()}async _openPeriodLog(e){await this._openSheet("periodlog",{period:e,lines:null,end:!1,busy:!0}),this._morePeriodLog()}async _morePeriodLog(){let e=this._form;if(!e||!e.period)return;let t=e.period;this._setForm({busy:!0});try{let a=e.lines&&e.lines.length?Math.min(...e.lines.map(r=>r.id)):0,s=await this.api.scoreLog(a,60,t.start,t.end)||[];if(!this._form||this._form.period!==t)return;let o=s.length<60;this._setForm({lines:[...this._form.lines||[],...s],end:o,busy:!1}),!o&&s.length&&this._morePeriodLog()}catch(a){this._form&&this._form.period===t&&this._setForm({busy:!1,lines:this._form.lines||[],end:!0}),this._showToast(a.message)}}_renderPeriodLogSheet(){let e=this._form,t=this._score()||{},a=e.period,s=Object.entries(a.totals||{});return l`${this._sheetHead(`Extrato \xB7 ${Mt(a.start,a.end,t.period)}`)}
        <div class="plog-result">
          <span class="hist-ic ${a.winner?"":"tie"}" style=${a.winner?Q(this._pColor(a.winner),this._dark):""}>${a.winner?ze(a.winner):"="}</span>
          <span class="hist-tx"><b>${a.winner?`${a.winner} venceu`:"Empate"}</b><small>${s.map(([o,r])=>`${o} ${r}`).join(" \xD7 ")}${a.reward?` \xB7 ${a.reward}`:""}</small></span>
        </div>
        <div class="extrato plog">
          ${e.lines==null?l`<p class="empty-line">Carregando…</p>`:e.lines.length?this._extRows(e.lines,t):l`<p class="empty-line">Nada registrado nesse período.</p>`}
          ${e.lines&&e.lines.length&&!e.end?l`<p class="empty-line">Carregando…</p>`:m}
        </div>`}_extText(e){let t=(h,u)=>z(h||"").split(" ")[0]===z(u||"").split(" ")[0],a=e.who||"",s=e.by&&!t(e.by,a)?e.by:"",o=!!e.by&&!s,r=Math.abs(e.points||0),n=j(r,"ponto","pontos"),c=e.via==="ResolvIA"?" no ResolvIA":e.via==="Automa\xE7\xE3o"?" por automa\xE7\xE3o":["Claude","Gemini","WhatsApp","CorrerIA"].includes(e.via)?` pelo ${e.via}`:"",d=e.title||"",p=e.kind==="extra"?"Avulso: ":e.kind==="demerito"?"Dem\xE9rito: ":e.kind==="manutencao"?"Manuten\xE7\xE3o: ":e.kind==="tarefa"?"Tarefa do ResolvIA: ":"";switch(e.type){case"ganhou":return[`${a} ganhou ${n}${s?`, marcado por ${s}`:""}${c}`,`${p}${d}`];case"perdeu":return[s?`${s} tirou ${n} de ${a}${c}`:`${a} perdeu ${n}${c}`,`${p}${d}`];case"tirou":return e.points>0?[s?`${s} devolveu ${n} para ${a}`:`${a} recebeu ${n} de volta`,`Dem\xE9rito cancelado: ${d}`]:[s?`${s} tirou ${n} de ${a}`:o?`${a} tirou os pr\xF3prios ${n}`:`${a} perdeu ${n}`,`Pontos cancelados: ${d}`];case"desmarcou":return[`${a} ${e.points>0?"recebeu de volta":"perdeu"} ${n}${s?`, desmarcado por ${s}`:o?" ao desmarcar":c?`, reaberto${c}`:""}`,`Desmarcado: ${d}`];case"trocou":return[`${n} passaram de ${e.from||"?"} para ${a}${s?`, por ${s}`:""}${c}`,d];case"voltou":return[e.points<0?`${a} perdeu ${n} de novo${s?`, ${s} desfez`:""}`:s?`${s} desfez: ${n} voltaram para ${a}`:`${n} voltaram para ${a}`,`Desfeito: ${d}`];case"ajuste":return[`${a} ${e.points>0?"ganhou mais":"perdeu"} ${n}${s?`, por ${s}`:""}`,`Pontos mudaram: ${d}`];default:return[`${a} ${e.points<0?"perdeu":"ganhou"} ${n}`,d]}}_renderExtLine(e,t,a,s=!0){let o=U(new Date(e.at));if(e.type==="fechou"){let d=Object.values(e.totals||{}).join(" \xD7 ");return l`<div class="ext-row closed">
          <span class="hist-ic" style=${e.winner?Q(this._pColor(e.winner),this._dark):""}>${Y("trophy")}</span>
          <span class="feed-tx"><b>${e.winner?`${e.winner} venceu`:"Empate"}${d?` \xB7 ${d}`:""}</b><small>Fechou: ${e.period?Mt(e.period.start,e.period.end,t.period):""}${e.reward&&e.winner?` \xB7 ${e.reward}`:""} · ${o}</small></span>
        </div>`}let[r,n]=this._extText(e),c=Math.abs(e.points||0);return l`<div class="ext-row" style=${Q(this._pColor(e.who),this._dark)}>
        <span class="avatar sm2">${ze(e.who)}</span>
        <span class="feed-tx"><b>${r}</b><small>${n?`${n} \xB7 `:""}${o}</small></span>
        ${e.type==="trocou"?l`<span class="pts swap" title="Passaram de ${e.from} para ${e.who}">${Y("repeat")}${c}</span>`:l`<span class="pts ${e.points<0?"neg":"got"}">${e.points>0?"+":e.points<0?"\u2212":""}${c}</span>`}
        ${a?l`<button class="icon-btn mini" aria-label="${a.points<0?"Cancelar o dem\xE9rito":"Tirar os pontos"}: ${a.title}" title=${a.points<0?"Cancelar o dem\xE9rito":"Tirar os pontos"} @click=${()=>this._removePoints(a)}>${Y("x")}</button>`:s?l`<span class="ext-x-gap"></span>`:m}
      </div>`}_scorePrefs(e){let t=this._score()||{},a={enabled:!!t.enabled,participants:t.participants||[],period:t.period||"semana",anchor:t.anchor||L(new Date),notify:t.notify!==!1,manual:!!t.manual,remind:t.remind||null,remind_to:Array.isArray(t.remind_to)?t.remind_to:null};return this._saveAppPrefs({score:{...a,...e}})}_renderScoreSettings(){let e=this._score(),t=!!(e&&e.enabled&&e.participants.length),a=e&&e.participants&&e.participants.length?e.participants:(this._ix().people||[]).filter(o=>o.person&&!o.pet).map(o=>o.name),s=l`<div class="row switch-row">
        <div class="grow"><div class="label">Usar recompensas</div><div class="hint">${t||a.length?"Placar da casa, pr\xEAmio e dem\xE9ritos.":"Sem pessoas no Home Assistant."}</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${t} ?disabled=${!t&&!a.length} @change=${o=>this._scorePrefs(o.target.checked?{enabled:!0,participants:a,anchor:L(new Date)}:{enabled:!1})} aria-label="Usar recompensas" /><span class="track"></span></label>
      </div>`;return t?l`${this._renderScoreSettingsPanel(e,s)} ${this._renderDemeritsSettings()}`:l`<div class="panel score-set" id="placar">${this._secHead("trophy","Placar")}${s}</div>`}_renderScoreSettingsPanel(e,t){let a=(this._ix().people||[]).filter(o=>!o.pet).map(o=>o.name),s=[...new Set([...e.participants,...a])];return l`<div class="panel score-set" id="placar">
        ${this._secHead("trophy","Placar")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="field"><span class="flabel">Quem participa</span>
          <div class="chip-row">${s.map(o=>{let r=e.participants.includes(o);return l`<button class="pick person ${r?"on":""}" aria-pressed=${r?"true":"false"} @click=${()=>this._scorePrefs({participants:r?e.participants.filter(n=>n!==o):[...e.participants,o]})}><span class="avatar sm">${ze(o)}</span><span>${o}</span></button>`})}</div>
        </div>
        <div class="field"><span class="flabel">O placar fecha</span>
          <div class="seg">${Object.entries(Er).map(([o,r])=>l`<button class=${e.period===o?"on":""} @click=${()=>this._scorePrefs({period:o,anchor:L(new Date)})}>${Y({semana:"calendar-days",quinzena:"calendar-range",mes:"calendar"}[o]||"calendar")}<span>${r.label}</span></button>`)}</div>
          <span class="field-hint">${Y("info")}<span>${e.period==="mes"?"No primeiro dia de cada m\xEAs.":`A semana come\xE7a ${this._app("week_start",1)===1?"na segunda":"no domingo"}.`}</span></span>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar pontos em Recompensas</div><div class="hint">O card <b>Para pontuar hoje</b>.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${!!e.manual} @change=${o=>this._scorePrefs({manual:o.target.checked})} aria-label="Marcar pontos em Recompensas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Marcar por outras pessoas</div><div class="hint" style="white-space:normal">As iniciais de cada pessoa ao lado das tarefas.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${this._app("who_pick",!1)===!0} @change=${o=>this._saveAppPrefs({who_pick:o.target.checked?!0:null})} aria-label="Marcar por outras pessoas" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Resultado no celular</div><div class="hint">Quem venceu, quando o período fecha.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${e.notify!==!1} @change=${o=>this._scorePrefs({notify:o.target.checked})} aria-label="Resultado no celular" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Na tela cheia da Agora</div><div class="hint">Os pontos e quem está ganhando.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${this._placarFullOn()} @change=${o=>this._saveAppPrefs({placar_cheia:o.target.checked?null:!1})} aria-label="Placar na tela cheia da Agora" /><span class="track"></span></label>
        </div>
        <div class="row switch-row">
          <div class="grow"><div class="label">Lembrete diário</div><div class="hint">Os pontos e quem está ganhando, no celular.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${!!e.remind} @change=${o=>this._scorePrefs({remind:o.target.checked?"20:00":null})} aria-label="Lembrete diário" /><span class="track"></span></label>
        </div>
        ${e.remind?l`<div class="sub-op"><div class="sub-box">${this._renderScoreRemind(e)}</div></div>`:m}
        </div></div>
      </div>`}_renderScoreRemind(e){let t=Object.fromEntries(Fe.map(h=>[h.id,h.at])),a=Be(Number(e.remind.slice(0,2))),s=this._ix().people||[],o=h=>!!(s.find(u=>z(u.name)===z(h))||{}).reach,r=Array.isArray(e.remind_to)?e.participants.filter(h=>e.remind_to.includes(h)):e.participants,n=r.filter(h=>!o(h)),c=h=>h.length>1?`${h.slice(0,-1).join(", ")} e ${h.at(-1)}`:h[0],d=o(this._me?this._me():""),p=h=>{let u=r.includes(h)?r.filter(f=>f!==h):e.participants.filter(f=>f===h||r.includes(f));this._scorePrefs({remind_to:u.length===e.participants.length?null:u})};return l`<div class="field remind-field">
        <span class="flabel">Quando</span>
        <div class="seg remind-seg">${Fe.map(h=>l`<button class=${a===h.id?"on":""} @click=${()=>this._scorePrefs({remind:t[h.id]})}>${Y(h.icon)}${h.label}</button>`)}</div>
        <div class="remind-row">
          ${Pe(e.remind,h=>this._scorePrefs({remind:h}),{label:"Hor\xE1rio do lembrete",cls:"remind-time"})}
        </div>
        <span class="flabel quem-l">Quem recebe</span>
        <div class="chip-row quem" role="group" aria-label="Quem recebe o lembrete">${e.participants.map(h=>{let u=r.includes(h);return l`<button class="pick quem-p ${u?"on":""} ${o(h)?"":"sem"}" aria-pressed=${u?"true":"false"} @click=${()=>p(h)}>${Y("user-round")}<b>${h}</b>${o(h)?m:l`<small>sem celular</small>`}</button>`})}</div>
        ${r.length?n.length?l`<span class="field-hint">${Y("info")}<span>Sem celular para ${c(n)}: ligue o celular à pessoa no Home Assistant.</span></span>`:m:l`<span class="field-hint">${Y("info")}<span>Escolha quem recebe.</span></span>`}
        <button class="btn outline remind-test" ?disabled=${!d} title=${d?"":"Sem celular ligado a voc\xEA no Home Assistant"} @click=${()=>this._testScoreReminder()}>${Y("send")}Testar no meu celular</button>
      </div>`}async _testScoreReminder(){try{await this.api.testScoreReminder(),this._showToast("Lembrete enviado para o seu celular. Toque nele para abrir Recompensas.")}catch(e){this._showToast(`N\xE3o foi: ${e.message}`)}}};var Ie={CREATE:1,UPDATE:4,DUE_DATE:16,DUE_DATETIME:32,DESCRIPTION:64},Pr="cronologia.todo_list",X=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,rt="laranja",ec=i=>(i||"?").trim().charAt(0).toUpperCase(),Ka=i=>i.allDay?I(i.due):new Date(i.due);function Vs(i,e){if(i.undated)return"sem prazo";let t=Ka(i),a=ae(t,e),s=i.allDay?"":` \xE0s ${U(t)}`;return i.done?"conclu\xEDda":i.overdue?a===0?`venceu hoje${s}`:a===-1?`venceu ontem${s}`:`venceu h\xE1 ${-a} dias`:a===0?i.allDay?"vence hoje":`hoje${s}`:a===1?`amanh\xE3${s}`:`${ne(t,e,{long:!1,cap:!1})}${s}`}function tc(i,e){return i.done||i.undated?"":i.overdue?"late":ae(Ka(i),e)===0?"today":""}var Fr=i=>i?i===1?"todo dia":i===7?"toda semana":i===14?"a cada 2 semanas":i===30?"todo m\xEAs":`a cada ${i} dias`:"",Ir=i=>class extends i{_todosAll(){return this._ix().todos||{lists:[],items:[]}}_todos(){let e=this._todosAll(),t=this._listOwners(),a=this._me(),s=a&&(this._ix().people||[]).some(d=>d.person&&z(d.name)===z(a));if(!Object.keys(t).length||!s)return e;let o=this._todosView,r=JSON.stringify(t);if(o&&o.src===e&&o.me===a&&o.key===r)return o.view;let n=d=>!t[d]||z(t[d])===z(a),c={...e,lists:e.lists.filter(d=>n(d.id)),items:e.items.filter(d=>n(d.list))};return this._todosView={src:e,me:a,key:r,view:c},c}_listOwners(){let e=this._todosAll().app;return e&&e.donos||this._app("todo_owner",null)||{}}_ownersFromResolvia(){let e=this._todosAll().app;return!!(e&&e.donos)}_todoOwners(){let e=(this._ix().people||[]).filter(a=>a.person).map(a=>a.name),t=this._score&&this._score();return[...new Set([...e,...t&&t.participants||[]])]}_todoEvents(e,t){if(this._app("todo_off_calendar",!1))return[];let a=this._todos();return(!this._tEvCache||this._tEvCache.t!==a)&&(this._tEvCache={t:a,list:a.items.filter(s=>!s.undated).map(s=>{let o=Ka(s);return{key:s.key,cal:"todo",uid:null,rid:null,rrule:null,summary:s.summary,description:s.description,location:"",allDay:s.allDay,start:o,end:s.allDay?F(o,1):new Date(o.getTime()+30*6e4),raw:{},kind:null,todo:s}})}),this._tEvCache.list.filter(s=>s.start<t&&s.end>e&&!(this._awayDay&&this._awayDay(s.start)))}async _todoDone(e,t,a=null){let s=async o=>{this._sheet==="who"&&await this._closeSheet();try{let r=await this.api.setTodo(e.list,e.uid,t,o);this._haptic(t?"success":"light"),t&&r&&r.points?this._doneToast(e,r.who,r.points,{reassignKey:r.key}):this._showToast(`${H(e.summary,28)}: ${t?"conclu\xEDda":"reaberta"}`,{label:"Desfazer",run:()=>this.api.setTodo(e.list,e.uid,!t).catch(n=>this._showToast(n.message))})}catch(r){this._showToast(`N\xE3o consegui: ${r.message}`)}};return t&&e.points>0?a?s(a):this._withWho(e.points,e.summary,s):s("")}_renderTodosPanel(){if(this._awayNow&&this._awayNow())return m;let e=new Date(this._now),t=this._todos().items,a=!!(this._fullOn&&this._fullOn()),s=t.filter(p=>p.undated?!a:p.done?p.days===0:p.overdue||p.days<=1);if(!s.length)return m;let o=s.filter(p=>p.overdue),r=s.filter(p=>!p.done),n=this._todosOpen||a?s:s.slice(0,6),c=this._scoreOn()?(this._score()||{}).participants||[]:[],d=p=>{let h=p.points>0&&!p.done&&c.length&&c.length<=3,u=p.equips&&p.equips.length?p.equips:p.equip?[p.equip]:[],f=p.rooms&&p.rooms.length?p.rooms:p.room?[p.room]:[],v=tc(p,e),x=[Fr(p.every),p.listName].filter(Boolean).join(" \xB7 "),$=v?l`<span class="due-tag ${v}">${X(v==="late"?"circle-alert":"clock")}${Vs(p,e)}</span>${x?` \xB7 ${x}`:""}`:[p.undated?"":Vs(p,e),x].filter(Boolean).join(" \xB7 ");return l`<div class="chore todo ${p.done?"done":""} ${p.overdue?"late":""}">
          <button class="chk sq ${p.done?"on":""}" @click=${()=>this._todoDone(p,!p.done)} aria-label="${p.done?"Reabrir":"Concluir"} ${p.summary}">${p.done?X("check"):m}</button>
          <button class="chore-tx" @click=${()=>this._openSheet("todo",{key:p.key})}><b>${p.summary}</b><small>${h?l`<span class="pts-inline">+${p.points}</span> · ${$}`:$}</small>${Dt(f.map(k=>k.nome),u.map(k=>k.nome),this._roomNamesAll())}</button>
          ${h?l`<div class="qwho" role="group" aria-label="Quem fez ${p.summary}">
                ${c.map(k=>l`<button class="qw-btn" style=${Q(this._pColor(k),this._dark)} aria-label="${k} fez ${p.summary} (+${p.points})" title="${k} fez (+${p.points})" @click=${()=>this._todoDone(p,!0,k)}>${ec(k)}</button>`)}
              </div>`:p.points>0&&this._scoreOn()?l`<span class="pts ${p.done?"got":""}">+${p.points}</span>`:m}
        </div>`};return l`<div class="panel todos ${o.length?"alert":""}" id="tarefas">
        ${this._panelHead("list-checks","violet",s.some(p=>p.undated)?"Tarefas":"Tarefas com prazo",o.length?j(o.length,"atrasada","atrasadas"):r.length?`${r.length} para fazer`:"tudo feito",{smallCls:o.length?"late":""})}
        ${oe(n.filter(p=>!p.undated),p=>p.key,p=>d(p))}
        ${n.some(p=>p.undated)?l`${n.some(p=>!p.undated)?l`<div class="chores-head sub"><span class="overline">Sem prazo</span></div>`:m}
              ${oe(n.filter(p=>p.undated),p=>p.key,p=>d(p))}`:m}
        ${s.length>6&&!a?l`<button class="add-line" @click=${()=>(this._todosOpen=!this._todosOpen,this.requestUpdate())}>${X(this._todosOpen?"chevron-up":"chevron-down")}${this._todosOpen?"Mostrar menos":`Mais ${s.length-6}`}</button>`:m}
        ${a?m:l`<div class="panel-foot plain">${X("list-checks")}<span>Das listas do ResolvIA. Escolha quais aparecem em Mais › Configurações › Integrações.</span></div>`}
      </div>`}_renderTodoSheet(){let e=new Date(this._now),t=this._todos().items.find(s=>s.key===this._form.key);if(!t)return l`${this._sheetHead("Tarefa")}<p class="sheet-note top">Essa tarefa não está mais na lista.</p>`;let a=t.undated?null:Ka(t);return l`
        <div class="ev-head">
          <span class="ev-swatch"></span>
          <div class="ev-head-text"><h3 class="display">${t.summary}</h3><p class="ev-cal">${t.listName} · <b>${Vs(t,e)}</b></p></div>
          <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${X("x")}</button>
        </div>
        <div class="ev-facts">
          <div class="fact">${X("calendar-clock")}<span>${a?l`Prazo: ${ce(ne(a,e))}${t.allDay?"":` \xE0s ${U(a)}`}`:"Sem prazo"}</span></div>
          <div class="fact">${X("list-checks")}<span>Lista ${t.listName} (ResolvIA)</span></div>
          ${(t.rooms&&t.rooms.length?t.rooms:t.room?[t.room]:[]).length?l`<div class="fact">${X("door-open")}<span>${Yt((t.rooms&&t.rooms.length?t.rooms:[t.room]).map(s=>s.nome),this._roomNamesAll()).join(", ")}</span></div>`:m}
          ${(t.equips&&t.equips.length?t.equips:t.equip?[t.equip]:[]).map(s=>l`<div class="fact">${X("package")}<span>${s.nome}${s.comodo&&!t.room?` (${s.comodo})`:""}</span></div>`)}
          ${t.every?l`<div class="fact">${X("repeat")}<span>Volta ${Fr(t.every)} depois de concluída</span></div>`:m}
          ${t.points>0&&this._scoreOn()?l`<div class="fact">${X("award")}<span>${t.points} pontos para quem concluir</span></div>`:m}
          ${t.description?l`<div class="fact notes">${X("file-text")}<span>${wa(t.description).map(s=>s.url?l`<a href=${s.url} target="_blank" rel="noopener noreferrer">${s.url}</a>`:s.text)}</span></div>`:m}
        </div>
        <p class="sheet-note">${X("info")} O prazo, as notas e a repetição se mudam no ResolvIA.</p>
        <div class="sheet-actions">
          ${t.done?l`<button class="btn outline" @click=${()=>this._closeSheet().then(()=>this._todoDone(t,!1))}>${X("undo-2")}Reabrir</button>`:l`<button class="btn primary" @click=${()=>this._closeSheet().then(()=>this._todoDone(t,!0))}>${X("check")}Concluir${t.points>0&&this._scoreOn()?` \xB7 +${t.points}`:""}</button>`}
        </div>`}_todoLists(){return(this._app("todo_create_any",!1)===!0?this._todosAll():this._todos()).lists.filter(t=>!t.unavailable&&t.features&Ie.CREATE)}_otherOwner(e){let t=this._listOwners()[e],a=this._me();return t&&!(a&&z(t)===z(a))?t:null}_openTodoForm({date:e=null}={}){let t=this._todoLists(),a="";try{a=JSON.parse(localStorage.getItem(Pr)||'""')}catch{}let s=t.find(o=>o.id===a)||t.find(o=>!o.hidden&&o.features&Ie.DUE_DATE&&!this._otherOwner(o.id))||t.find(o=>!this._otherOwner(o.id))||t[0];this._openSheet("form",{mode:"add",kind:"tarefa",title:"",list:s?s.id:"",date:L(e?W(e):W(new Date)),noDue:!1,timed:!1,time:"09:00",notes:""}),this.updateComplete.then(()=>{let o=this.renderRoot.querySelector(".sheet .ev-title-input");o&&o.focus()})}_todoDueOk(){return(this._todosAll().app||{}).prazos!==!1}_invLists(){let e=this._todosAll().app||{},t=e.comodos||[],a=(e.equipamentos||[]).map(s=>{let o=t.find(r=>r.nome===s.comodo);return{id:s.id,nome:s.nome,zona:"",roomId:o?o.id:null,roomName:s.comodo||""}});return{rooms:t,items:a}}_roomNamesAll(){return this._invLists().rooms.map(e=>e.nome)}_renderRoomEquipFields(e,{equips:t=!0,multiRoom:a=!1}={}){let{rooms:s,items:o}=this._invLists(),r=t?o:[];return!s.length&&!r.length?m:this._renderRoomEquipMulti(e,s,r,{multiRoom:a})}_renderRoomEquipMulti(e,t,a,{multiRoom:s=!1}={}){let o=e.equips||[],r=o.length>0,n=w=>[...new Set(w.map(S=>(a.find(M=>M.id===S)||{}).roomId).filter(S=>S&&t.some(M=>M.id===S)))],c=(t.find(w=>w.tipo==="bens")||{}).id||null,d=s?(e.rooms||(e.room?[e.room]:[])).filter(w=>t.some(S=>S.id===w)):e.room?[e.room]:[],p=r?n(o):d,h=c?e.where||(p.includes(c)?"bens":p.length||r?"casa":"nenhum"):"casa",u=h==="bens",f=h==="casa"?t.filter(w=>w.id!==c):[],v=h==="nenhum"?[]:c?a.filter(w=>w.roomId===c===u):a,x=d.filter(w=>w!==c),$=r?n(o):x,k=w=>{if(w===h)return;let S=w==="nenhum"?[]:o.filter(M=>(a.find(q=>q.id===M)||{}).roomId===c==(w==="bens"));this._setForm({where:w,equips:S,equipQ:"",equipMore:!1,equipAdding:!1,...w==="bens"?{room:c,rooms:[c]}:{room:null,rooms:[]}})},g=(w,S,M)=>l`<button class=${h===w?"on":""} aria-pressed=${h===w?"true":"false"} @click=${()=>k(w)}>${X(S)}<span>${M}</span></button>`,y=c?l`<div class="field where-field">
            <span class="flabel">Onde</span>
            <div class="seg where" role="group" aria-label="Nenhum, Casa ou Bens">${g("nenhum","x","Nenhum")}${g("casa","house","Casa")}${g("bens","car","Bens")}</div>
          </div>`:m,_=w=>{if(!s)return this._setForm({room:e.room===w?null:w});let S=x.includes(w)?x.filter(M=>M!==w):[...x,w];this._setForm({rooms:S,room:S[0]||null})},C=f.map(w=>w.id),E=s&&!r&&f.length>1&&C.every(w=>$.includes(w)),b=u?c:r?$[0]||null:E?null:e.room||null;return l`${y}${f.length?l`<div class="field">
              <span class="flabel">${$.length>1?"C\xF4modos":"C\xF4modo"}</span>
              <div class="chip-row ${r?"locked":""}">
                <button class="pick ${$.length?"":"on"}" ?disabled=${r} @click=${()=>this._setForm({room:null,rooms:[]})}>${X("x")}<span>Nenhum</span></button>
                ${s&&f.length>1?l`<button class="pick all-rooms ${E?"on":""}" aria-pressed=${E?"true":"false"} ?disabled=${r} @click=${()=>this._setForm(E?{room:null,rooms:[]}:{rooms:C,room:C[0]})}>${X("house")}<span>Todos</span></button>`:m}
                ${f.map(w=>l`<button class="pick ${$.includes(w.id)?"on":""}" aria-pressed=${$.includes(w.id)?"true":"false"} ?disabled=${r} @click=${()=>_(w.id)}>${X("door-open")}<span>${H(w.nome,22)}</span></button>`)}
              </div>
              ${r?l`<span class="field-hint">${X("lock")}<span>Vem ${o.length>1?"dos equipamentos":"do equipamento"}.</span></span>`:m}
            </div>`:m}
        ${v.length?l`<div class="field" data-varios=${u?"V\xE1rios bens":"V\xE1rios equipamentos"}>
              <span class="flabel">${u?o.length>1?"Bens":"Bem":o.length>1?"Equipamentos":"Equipamento"}</span>
              ${Qo({lit:{html:l,nothing:m},icon:X,items:v,bens:u,room:b,roomName:b&&(t.find(w=>w.id===b)||{}).nome||"",value:o,query:e.equipQ||"",more:!!e.equipMore,adding:!!e.equipAdding,autofocus:!!e.equipAdding,onQuery:w=>this._setForm({equipQ:w,equipMore:!1}),onMore:()=>this._setForm({equipMore:!0}),onAdd:()=>this._setForm({equipAdding:!0,equipQ:"",equipMore:!1}),onPick:w=>this._setForm({equips:[...o,w],equipQ:"",equipMore:!1,equipAdding:!1}),onRemove:w=>{let S=o.filter(M=>M!==w);this._setForm({equips:S,...u?{where:"bens"}:{},...S.length?{}:{room:n(o)[0]||e.room||null,...s?{rooms:n(o)}:{}}})}})}
            </div>`:m}`}_renderTodoForm(){let e=this._form,t=this._todoLists(),a=t.find(p=>p.id===e.list),s=qo(t),o=a?a.features:0,r=this._todoDueOk(),n=r&&!!(o&Ie.DUE_DATE),c=r&&!!(o&Ie.DUE_DATETIME),d=!!(o&Ie.DESCRIPTION);return l`
        ${this._sheetHead("Adicionar")}
        ${this._renderModelChips("tarefa")}
        <label class="field">
          <span class="flabel">Tarefa</span>
          <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder="Ex.: Levar o carro na revisão" @input=${p=>this._setForm({title:p.target.value})} @keydown=${p=>p.key==="Enter"&&!p.shiftKey&&(p.preventDefault(),this._saveTodoForm())}></textarea>
        </label>
        <div class="field">
          <span class="flabel">Lista do ResolvIA</span>
          <div class="chip-row">${t.map(p=>l`<button class="pick list ${e.list===p.id?"on":""}" style=${Q(me(rt),this._dark)} title=${p.name} @click=${()=>this._setForm({list:p.id})}>${X(this._otherOwner(p.id)?"user-round":"list-checks")}<span>${H(s.get(p.id).short,30)}</span></button>`)}</div>
          ${a&&s.get(a.id).short!==a.name?l`<div class="field-hint">${X("list-checks")}<span>No Home Assistant: <b>${a.name}</b></span></div>`:m}
          ${a&&this._otherOwner(a.id)?l`<div class="field-hint">${X("user-round")}<span>Lista de <b>${this._otherOwner(a.id)}</b>: a tarefa aparece no CronologIA de ${this._otherOwner(a.id)}.</span></div>`:m}
        </div>
        ${n||c?l`${e.noDue?m:this._dateField("Prazo",e.date,p=>this._setForm({date:p}),"td-date")}
              ${a&&a.appDue&&!e.noDue?l`<p class="field-hint app-due com-prev" style="margin:-8px 0 12px">${X("info")}<span>Guardado no ResolvIA: a lista não aceita data.</span></p>`:m}
              <div class="chip-row com-prev" style="margin:-8px 0 18px">
                <button class="pick ${e.noDue?"on":""}" @click=${()=>this._setForm({noDue:!e.noDue})}>${X("x")}<span>Sem prazo</span></button>
                ${c&&!e.noDue?l`<button class="pick ${e.timed?"on":""}" @click=${()=>this._setForm({timed:!e.timed})}>${X("clock")}<span>Com horário</span></button>
                      ${e.timed?Pe(e.time,p=>this._setForm({time:p}),{label:"Hor\xE1rio",cls:"inline-time"}):m}`:m}
              </div>`:l`<p class="field-hint" style="margin:-6px 0 18px">${X("info")}<span>${r?"Essa lista n\xE3o aceita prazo.":"Os prazos est\xE3o desligados no ResolvIA."}</span></p>`}
        ${this._renderRoomEquipFields(e,{multiRoom:!0})}
        ${d&&this._app("event_details",!1)===!0?l`<div class="field fold-txt"><span class="flabel">Notas${(e.notes||"").trim()?l`<span class="fl-val">· ${H(e.notes.trim().split(`
`)[0],40)}</span>`:m}</span><textarea rows="2" aria-label="Notas" .value=${e.notes} placeholder="Detalhes, links" @input=${p=>this._setForm({notes:p.target.value})}></textarea></div>`:m}
        <div class="sheet-actions">
          <button class="btn outline" @click=${()=>this._fechar()}>${X("x")}Cancelar</button>
          <button class="btn primary" ?disabled=${e.saving||!(e.title||"").trim()||!a} @click=${()=>this._saveTodoForm()}>${X("plus")}${e.saving?"Salvando\u2026":"Criar tarefa"}</button>
        </div>`}async _saveTodoForm(){let e=this._form,t=this._todoLists().find(r=>r.id===e.list);if(!t)return this._showToast("Escolha a lista");if(!(e.title||"").trim())return this._showToast("D\xEA um nome \xE0 tarefa"),this._recusar("title");let a=this._todoDueOk()&&!e.noDue&&t.features&(Ie.DUE_DATE|Ie.DUE_DATETIME),s=a&&e.timed&&t.features&Ie.DUE_DATETIME,o={summary:e.title.trim(),date:a?e.date:"",time:s?e.time:"",description:e.notes||"",...(e.equips||[]).length?{equips:e.equips}:(e.rooms||[]).length>1?{rooms:e.rooms}:e.room?{room:e.room}:{}};a&&!s&&!(t.features&Ie.DUE_DATE)&&(o.time="09:00"),this._setForm({saving:!0});try{await this.api.addTodo(t.id,o);let r=this._otherOwner(t.id);if(!r)try{localStorage.setItem(Pr,JSON.stringify(t.id))}catch{}this._haptic("success"),await this._closeSheet(),this._showToast(`Tarefa criada em ${H(t.name,24)}${r?` (lista de ${r})`:t.hidden?" (lista oculta aqui)":""}`)}catch(r){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui criar: ${r.message}`)}}_renderMirrorSettings(e){let t=Yi(this._app("mirror",null)),a=this._ix().mirror||{},s=e.filter(d=>d.features&Ie.CREATE&&d.features&Ie.UPDATE&&!d.unavailable),o=d=>this._saveAppPrefs({mirror:{...t,...d}}),r=(d,p)=>l`<label class="field mirror-pick">
          <span class="flabel">${p}</span>
          <select class="select" aria-label=${`Lista: ${p}`} @change=${h=>o({[d]:h.target.value||null})}>
            <option value="" ?selected=${!t[d]}>Nenhuma (não levar)</option>
            ${s.map(h=>l`<option value=${h.id} ?selected=${t[d]===h.id}>${h.name}${h.features&Ie.DUE_DATE?"":" (sem prazo)"}</option>`)}
            ${t[d]&&!s.some(h=>h.id===t[d])?l`<option value=${t[d]} selected>${t[d]} (não encontrada)</option>`:m}
          </select>
        </label>`,n=t.maint_list||t.routine_list,c=this._scoreOn();return l`<div class="sub-overline" id="levar">Levar para o ResolvIA</div>
        <p class="sub-lead">Cada manutenção e cada rotina da casa vira uma tarefa numa lista do ResolvIA, com a próxima data${c?" e os pontos":""}. Concluir lá vale como feito aqui${c?" (os pontos v\xE3o para quem concluiu)":""} e a tarefa volta com a data seguinte.</p>
        ${r("maint_list","Manuten\xE7\xF5es")} ${r("routine_list","Rotina da casa")}
        ${a.problem?l`<p class="data-note">${a.problem}</p>`:n?l`<p class="sub-lead with-icon">${X("circle-check")}<span>${j(a.count||0,"tarefa","tarefas")} ${t.maint_list&&t.routine_list&&t.maint_list!==t.routine_list?"nas listas":"na lista"}. Elas não se repetem no card de Tarefas daqui.</span></p>`:m}`}_resolviaOn(){return this._app("resolvia_on",!1)===!0}_renderTodosSettings(){let e=this._resolviaOn(),t=l`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Usar a integração</div><div class="hint" style="white-space:normal">As tarefas das listas do ResolvIA na agenda.</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${g=>this._saveAppPrefs({resolvia_on:g.target.checked?!0:null})} aria-label="Usar a integração com o ResolvIA" /><span class="track"></span></label>
      </div>`;if(!e)return l`<div class="panel" id="resolvia">
          ${this._secHead("list-checks","Tarefas do ResolvIA")}
          ${t}
        </div>`;let{lists:a,app:s}=this._todosAll(),o=this._listOwners(),r=this._ownersFromResolvia(),n=this._todoOwners(),c=(g,y)=>{let _={...o};y?_[g]=y:delete _[g],this._saveAppPrefs({todo_owner:Object.keys(_).length?_:null})},d=this._app("todo_hidden",null)||[],p=(g,y)=>this._saveAppPrefs({todo_hidden:y?d.filter(_=>_!==g):[...d,g]}),h=a.filter(g=>!g.hidden),u=h.reduce((g,y)=>g+y.due,0),f=h.reduce((g,y)=>g+y.overdue,0),v=this._todoDueOk(),x=v?`${j(a.length,"lista","listas")} \xB7 ${j(u,"tarefa com prazo","tarefas com prazo")}${f?`, ${j(f,"atrasada","atrasadas")}`:""}.`:`${j(a.length,"lista","listas")} \xB7 prazos desligados no ResolvIA.`,$=a.length?s?{tone:"ok",title:`Conectado ao ResolvIA ${s.versao||""}`.trim(),text:`${x} Concluir aqui conclui l\xE1, e a repeti\xE7\xE3o do ResolvIA continua valendo.`}:{tone:"ok",title:"Lendo as listas de tarefas do Home Assistant",text:`${x} Concluir aqui conclui l\xE1.`}:{tone:"off",title:"Nenhuma lista de tarefas encontrada",text:"Com o ResolvIA (ou qualquer lista de tarefas do Home Assistant), as tarefas com prazo aparecem aqui sozinhas. Nada a configurar."},k=g=>l`<div class="row switch-row ${g.hidden?"off":""}">
            <span class="tile" style=${Q(me(rt),this._dark)}>${X("list-checks")}</span>
            <div class="grow"><div class="label">${g.name}</div><div class="hint">${g.info==="integracao"?"n\xE3o aceita prazo (as datas s\xE3o da integra\xE7\xE3o)":g.info==="resolvia"?"prazos desligados no ResolvIA":g.due?`${j(g.due,"tarefa com prazo","tarefas com prazo")}${g.overdue?` \xB7 ${j(g.overdue,"atrasada","atrasadas")}`:""}`:"nenhuma com prazo"}</div>
              ${r?o[g.id]&&!g.hidden?l`<div class="owner-of">${X("user-round")}<span>De ${o[g.id]}</span></div>`:m:n.length&&!g.hidden?l`<div class="owner-pick" role="radiogroup" aria-label="De quem é ${g.name}">
                    <span class="op-l">De quem é</span>
                    ${["",...n].map(y=>{let _=y?z(o[g.id]||"")===z(y):!o[g.id];return l`<button class=${_?"on":""} role="radio" aria-checked=${_?"true":"false"} @click=${()=>c(g.id,y)}>${X(y?"user-round":"users")}<span>${y||"Todos"}</span></button>`})}
                  </div>`:m}
            </div>
            <label class="switch"><input type="checkbox" role="switch" .checked=${ba(!g.hidden)} @change=${y=>p(g.id,y.target.checked)} aria-label="Mostrar ${g.name}" /><span class="track"></span></label>
          </div>`;return l`<div class="panel" id="resolvia">
        ${this._secHead("list-checks","Tarefas do ResolvIA")}
        ${t}
        <div class="sub-op"><div class="sub-box">
        <div class="ai-state ${$.tone}"><span class="dot"></span><div><b>${$.title}</b><span>${$.text}</span></div></div>
        ${a.length?l`${v?l`<div class="row switch-row">
                    <div class="grow"><div class="label">Mostrar no calendário</div><div class="hint">No dia do prazo.</div></div>
                    <label class="switch"><input type="checkbox" role="switch" .checked=${!this._app("todo_off_calendar",!1)} @change=${g=>this._saveAppPrefs({todo_off_calendar:g.target.checked?null:!0})} aria-label="Tarefas no calendário" /><span class="track"></span></label>
                  </div>`:m}
              <div class="row switch-row">
                <div class="grow"><div class="label">${v?"Tarefas sem prazo na Agora":"Tarefas na Agora"}</div>${v?l`<div class="hint">Depois das que têm prazo.</div>`:m}</div>
                <label class="switch"><input type="checkbox" role="switch" .checked=${!!this._app("todo_undated",!1)} @change=${g=>this._saveAppPrefs({todo_undated:g.target.checked?!0:null})} aria-label=${v?"Tarefas sem prazo na Agora":"Tarefas na Agora"} /><span class="track"></span></label>
              </div>
              ${this._todoOwners().length?l`<div class="row switch-row">
                    <div class="grow"><div class="label">Criar tarefas nas listas dos outros</div><div class="hint" style="white-space:normal">Para pedir algo a outra pessoa da casa.</div></div>
                    <label class="switch"><input type="checkbox" role="switch" .checked=${this._app("todo_create_any",!1)===!0} @change=${g=>this._saveAppPrefs({todo_create_any:g.target.checked?!0:null})} aria-label="Criar tarefas nas listas dos outros" /><span class="track"></span></label>
                  </div>`:m}
              <div class="sub-overline">Listas</div>
              ${r?l`<p class="sub-lead">Escolha quais listas entram. De quem é cada uma se escolhe no ResolvIA (⋯ › Personalizar): a lista de uma pessoa só aparece no CronologIA dela.</p>`:this._todoOwners().length?l`<p class="sub-lead">Escolha quais listas entram e, se quiser, de quem é cada uma: a lista de uma pessoa só aparece no CronologIA dela (na Agora, no calendário e no Adicionar › Tarefa). Num aparelho sem pessoa da casa, aparece tudo.</p>`:m}`:m}
        ${oe(h,g=>g.id,k)}
        ${it(this,"todo-lists","Ocultas",a.length-h.length,()=>oe(a.filter(g=>g.hidden),g=>g.id,k))}
        ${a.length?this._renderMirrorSettings(a):m}
        ${a.length&&this._writable().length?l`<button class="row" @click=${()=>this._openBring()}>
              <span class="tile" style=${Q(this._accent(),this._dark)}>${X("download")}</span>
              <span class="grow"><div class="label">Trazer uma lista para o CronologIA</div><div class="hint" style="white-space:normal">Cada tarefa vira uma Rotina da casa.</div></span>
              ${X("chevron-right")}
            </button>`:m}
        </div></div>
      </div>`}_openBring(){this._openSheet("bring",{step:"pick",listId:null,preview:null,chosen:[],cal:this._kindCal("rotina"),error:null,busy:!1})}async _bringLoad(e){this._setForm({listId:e,step:"loading",error:null});try{let t=await this.api.bringPreview(e);if(this._sheet!=="bring")return;this._setForm({step:"review",preview:t,chosen:t.items.filter(a=>!a.exists).map(a=>a.uid)})}catch(t){this._setForm({step:"pick",error:t.message})}}async _bringRun(){let e=this._form;if(!(!e.chosen.length||e.busy)){this._setForm({busy:!0,error:null});try{let t=await this.api.bring(e.listId,e.cal,e.chosen,!0),a=this._cal(t.calendar);await this._closeSheet(),this._haptic("success"),this._showToast(`${j(t.created,"rotina criada","rotinas criadas")}${a?` em ${H(a.name,18)}`:""}${t.removed?" \xB7 tiradas do ResolvIA":""}`)}catch(t){this._sheet==="bring"&&this._setForm({busy:!1,error:t.message})}}}_renderBringSheet(){let e=this._form,t=new Date(this._now),a=(r,n)=>l`<div class="sheet-head">
        ${n?l`<button class="icon-btn back" @click=${n} aria-label="Voltar">${X("chevron-left")}</button>`:m}
        <h3 class="display">${r}</h3>
        <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${X("x")}</button>
      </div>`,s=e.error?l`<div class="imp-error">${X("circle-alert")}<span>${e.error}</span></div>`:m;if(e.step==="loading")return l`${a("Trazer do ResolvIA")}<div class="imp-loading"><span class="spin">${X("loader-circle")}</span><span>Lendo a lista…</span></div>`;if(e.step==="review"&&e.preview){let r=e.preview,n=new Set(e.chosen),c=h=>this._setForm({chosen:n.has(h)?e.chosen.filter(u=>u!==h):[...e.chosen,h]}),d=this._writable(),p=h=>{let u=I(h.date),f=ae(u,t)===0?"hoje":ne(u,t,{long:!1,cap:!1});return`${h.every?`a partir de ${f}`:f}${h.time?` \xE0s ${h.time}`:""}`};return l`
          ${a(r.name,()=>this._setForm({step:"pick",preview:null,error:null}))}
          <p class="sheet-note top">Cada tarefa marcada vira uma <b>Rotina da casa</b>.${r.canDelete?" Depois, ela sai do ResolvIA.":""}</p>
          ${r.items.length?l`<div class="bring-list">
                ${r.items.map(h=>l`<button class="bring-row ${n.has(h.uid)?"":"off"}" role="checkbox" aria-checked=${n.has(h.uid)?"true":"false"} @click=${()=>c(h.uid)}>
                    <span class="chk sq ${n.has(h.uid)?"on":""}">${n.has(h.uid)?X("check"):m}</span>
                    <span class="bring-tx"><b>${h.summary}</b><small>${[h.points>0?`+${h.points}`:"",h.every?`volta ${j(h.every,"dia","dias")} depois de feita`:"s\xF3 uma vez",p(h),h.exists?"j\xE1 existe uma rotina com esse nome":""].filter(Boolean).join(" \xB7 ")}</small></span>
                  </button>`)}
              </div>`:l`<p class="empty-line">Nenhuma tarefa para trazer nessa lista.</p>`}
          ${r.items.length>1?l`<div class="bring-all"><button class="text-btn" @click=${()=>this._setForm({chosen:e.chosen.length===r.items.length?[]:r.items.map(h=>h.uid)})}>${e.chosen.length===r.items.length?"Desmarcar todas":"Marcar todas"}</button></div>`:m}
          ${d.length>1?l`<div class="field"><span class="flabel">Calendário das rotinas</span>
                <div class="chip-row">${d.map(h=>l`<button class="pick list ${e.cal===h.id?"on":""}" style=${Q(h.color,this._dark)} @click=${()=>this._setForm({cal:h.id})}><span class="dot"></span><span>${H(h.name,22)}</span></button>`)}</div>
              </div>`:m}
          ${s}
          <div class="sheet-actions">
            <button class="btn primary" ?disabled=${!e.chosen.length||e.busy} @click=${()=>this._bringRun()}>${X("download")}${e.busy?"Trazendo\u2026":e.chosen.length?`Trazer ${j(e.chosen.length,"tarefa","tarefas")}`:"Nenhuma marcada"}</button>
          </div>`}let o=this._todosAll().lists.filter(r=>!r.unavailable);return l`
        ${a("Trazer do ResolvIA")}
        <p class="sheet-note top">Escolha a lista.</p>
        <div class="bring-lists">
          ${o.map(r=>l`<button class="row" @click=${()=>this._bringLoad(r.id)}>
              <span class="tile" style=${Q(me(rt),this._dark)}>${X("list-checks")}</span>
              <span class="grow"><div class="label">${r.name}</div><div class="hint">${j(r.open,"tarefa pendente","tarefas pendentes")}</div></span>
              ${X("chevron-right")}
            </button>`)}
        </div>
        ${s}`}};var Rr='"CR Caveat", "Segoe Print", "Bradley Hand", cursive',Ue=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,ac={framboesa:{id:"framboesa",fill:"#E8508A",ink:"#A3124F"}},Nr=/^\s*(☐|☑|\[ \]|\[[xX]\])/,sc=/^\s*(☑|\[[xX]\])/,oc=6,ic=180*1e3,Lr=[1,3,5,10],Us=i=>`${i.bloco_id}|${i.inicio}|${i.amanha?1:0}`,rc=["vermelho","laranja","verde","azul","lilas"],nc=()=>new RegExp(`\\*\\*(?=\\S)([^\\n]*?\\S)\\*\\*|\\+\\+(?=\\S)([^\\n]*?\\S)\\+\\+|\\{(${rc.join("|")}):([^{}\\n]+)\\}`,"g"),lc=Array.from({length:7},()=>l`<i></i>`);function Ja(i,e={}){let t=String(i||""),a=[],s=nc(),o=0,r,n=c=>c>o&&a.push({text:t.slice(o,c),bold:!!e.bold,big:!!e.big,color:e.color||""});for(;r=s.exec(t);)n(r.index),r[1]!=null?a.push(...Ja(r[1],{...e,bold:!0})):r[2]!=null?a.push(...Ja(r[2],{...e,big:!0})):a.push(...Ja(r[4],{...e,color:r[3]})),o=r.index+r[0].length;return n(t.length),a}var jr=i=>Ja(i).map(e=>e.bold||e.big||e.color?l`<span class="fmt ${e.bold?"b":""} ${e.big?"big":""} ${e.color?`c-${e.color}`:""}">${e.text}</span>`:e.text),cc=i=>String(i||"").split(`
`).reduce((e,t)=>e+Math.max(1,Math.ceil(t.length/36)),0)>oc;function dc(i,e=new Date){let t=(n,c)=>{let[d,p]=n.split(":").map(Number),h=new Date(e.getFullYear(),e.getMonth(),e.getDate(),d,p);return(c||h.getTime()<=e.getTime())&&h.setDate(h.getDate()+1),h.getTime()},a=i||[],s=a.find(n=>!n.agora),o=a.find(n=>n.agora),r=[...s?[t(s.inicio,s.amanha)]:[],...o&&o.fim?[t(o.fim,!1)]:[]];return r.length?Math.min(...r):1/0}var Hr=i=>class extends i{_memoriaOn(){return this._app("memoria_on",!1)===!0}_memoColor(e){return me(e)||ac[e]||this._accent()}async _loadMemoria(e=!1){if(!this.api||!this.api.memoriaNow)return;this._memoBusy=!0,this._memoAt=Date.now();let t=!!this._full;try{this._memo=await this.api.memoriaNow(e,new Date,t),this._memoCasa=t}catch(a){this._memo={ligado:!0,encontrado:!0,erro:a.message||String(a),trechos:[]}}this._memoBusy=!1,this._memoUntil=dc(this._memo.trechos),this.requestUpdate()}_memoBackMs(){let e=Number(this._app?this._app("memo_back",null):null);return Lr.includes(e)?e*6e4:ic}_memoStep(e){let t=this._memo,a=t&&t.trechos||[];if(!a.length||!a[0].agora&&!this._memoForce)return!1;let s=this._memoPick?Math.max(0,a.findIndex(r=>Us(r)===this._memoPick)):0,o=Math.max(0,Math.min(a.length-1,s+e));return o===s?!1:(this._memoPick=o?Us(a[o]):null,clearTimeout(this._memoBack),o&&(this._memoBack=setTimeout(()=>(this._memoPick=null,this._memoTop()),this._memoBackMs())),this._memoArmar(),this._memoTop(),!0)}_memoAbrir(e=!this._memoForce){clearTimeout(this._memoForceT),clearTimeout(this._memoBack),this._memoForce=!!e,this._memoPick=null,this._memoArmar(),this._memoTop()}_memoArmar(){clearTimeout(this._memoForceT),this._memoForce&&(this._memoForceT=setTimeout(()=>{this._memoForce=!1,this._memoPick=null,this._memoTop()},this._memoBackMs()))}_memoTem(){let e=this._memo;return!!(this._memoriaOn()&&e&&e.ligado&&!e.erro&&(e.trechos||[]).length)}_renderMemoBtn(e=!1,t=null){if(!this._memoTem())return m;let a=!!this._memo.trechos[0].agora,s=(a||!!this._memoForce)&&!e;return l`<button class="full-btn memo-btn ${s?"on":""}" aria-pressed=${s?"true":"false"} @click=${()=>{if(e&&t){t(),a||this._memoAbrir(!0);return}s&&this._memoForce?this._memoAbrir(!1):s?(clearTimeout(this._memoBack),this._memoPick=null,this._memoTop()):this._memoAbrir(!0)}} aria-label="Anotações do MemorIA" title="Anotações do MemorIA">${Ue("notebook-pen")}<span class="top-lbl">Anotações</span></button>`}_memoTop(){this.requestUpdate(),Promise.resolve(this.updateComplete).then(()=>{let e=this.renderRoot&&this.renderRoot.querySelector&&this.renderRoot.querySelector(".memo-full .memo-ink");e&&(e.scrollTop=0)})}_memoriaTick(){if(!this._ready||!this._memoriaOn()||this._memoBusy||this._view().name!=="now")return;let e=Date.now();!!this._memoCasa==!!this._full&&this._memoAt&&e-this._memoAt<6e4&&e<(this._memoUntil||1/0)||this._loadMemoria()}_renderMemoriaPanel(e=!1){let t=this._memo;if(!this._memoriaOn()||!t||!t.ligado||t.erro||!(t.trechos||[]).length)return m;let a=t.trechos[0].agora?t.trechos[0]:null,s=e&&!!this._memoForce;if(!a&&!s)return m;let o=e?t.trechos:[a],r=e&&this._memoPick?Math.max(0,o.findIndex(_=>Us(_)===this._memoPick)):0,n=o[r],c=r>0||!n.agora,d=n.texto||"",p=n.texto_formatado||d,h=!e&&cc(d),u=e||!!this._memoOpen&&h,f=p.split(`
`),v=`desde ${n.ontem?"ontem \xE0s ":""}${n.inicio}${n.fim?` at\xE9 ${n.fim}`:""}`,x=l`<span class="memo-cover"></span><span class="memo-stack"></span>
        <span class="memo-leaf ${n.papel||"pautado"}">
          <span class="memo-top"><span class="memo-name">${n.bloco}${n.outros?l` <small>+${n.outros}</small>`:m}</span>${e?l`<span class="memo-nav">
                <button class="memo-step" ?hidden=${r===0} aria-label="Horário anterior" title="Horário anterior" @click=${()=>this._memoStep(-1)}>${Ue("chevron-left")}</button>
                <span class="memo-pin ${c?"next":""}">${Ue("clock")}${n.amanha?"amanh\xE3 ":""}${n.inicio}</span>
                <button class="memo-step" ?hidden=${r>=o.length-1} aria-label="Próximo horário" title="Próximo horário" @click=${()=>this._memoStep(1)}>${Ue("chevron-right")}</button>
              </span>`:l`<span class="memo-pin">${Ue("clock")}${n.inicio}</span>`}</span>
          ${d.trim()?l`<span class="memo-ink ${n.letra==="normal"?"normal":""} ${u?"open":""}">${f.map((_,C)=>{let E=Nr.test(_),b=E?_.replace(Nr,"").trimStart():_;return l`${E?l`<span class="ck ${sc.test(_)?"done":""}"><span class="box">${Ue("check")}</span><span>${jr(b)}</span></span>`:l`<span>${jr(b)}</span>`}${C<f.length-1?`
`:""}`})}</span>`:l`<span class="memo-ink empty">Folha em branco.</span>`}
        </span>
        <span class="memo-spiral" aria-hidden="true">${lc}</span>`,$=c?`${n.bloco}: a folha de ${n.amanha?"amanh\xE3 \xE0s ":""}${n.inicio}`:`${n.bloco}: a folha de agora, ${v}`,k=t.painel&&!e?l`<a class="memo-pad" href=${t.painel} target="_top" aria-label=${$}>${x}</a>`:l`<div class="memo-pad" role="group" aria-label=${$}>${x}</div>`,g=Q(this._memoColor(n.cor),this._dark),y=()=>this._memoArmar();return e?l`<div class="panel memo memo-full${c?" memo-ahead":""}${s&&!a?" memo-aberta":""}" id="memoria" style=${g} @pointerdown=${y} @wheel=${y} @touchmove=${y} @keydown=${y}>${k}</div>`:l`<div class="panel memo" id="memoria" style=${g}>
        <div class="chores-head sec-head"><span class="sec-ic memo-ic">${Ue("notebook-pen")}</span><span class="overline">MemorIA</span><small>${v}</small></div>
        ${k}
        ${h?l`<button class="text-btn memo-more" aria-expanded=${u?"true":"false"} @click=${()=>(this._memoOpen=!u,this.requestUpdate())}>${Ue(u?"chevron-up":"chevron-down")}${u?"Ver menos":"Ver mais"}</button>`:m}
      </div>`}_renderMemoriaSettings(){let e=this._memoriaOn(),t=this._memo,a=l`<div class="row switch-row integ-switch">
        <div class="grow"><div class="label">Trechos no Agora</div><div class="hint" style="white-space:normal">A folha de agora do MemorIA, de cada pessoa.</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${n=>this._saveMemoria(n.target.checked)} aria-label="Trechos do MemorIA no Agora" /><span class="track"></span></label>
      </div>`,s=m;if(e&&t&&t.ligado){let n=t.encontrado?t.erro?"warn":"ok":"off",c=(t.trechos||[]).length;s=l`<div class="sub-op"><div class="sub-box"><div class="ai-state ${n}" id="memoria-estado"><span class="dot"></span><div>
          <b>${t.encontrado?t.erro?"N\xE3o consegui falar com o MemorIA":`Conectado ao MemorIA ${t.versao||""}`:"MemorIA n\xE3o encontrado"}</b>
          <span>${t.encontrado?t.erro?t.erro:c&&t.trechos[0].agora?`Agora: ${t.trechos[0].bloco}, desde ${t.trechos[0].inicio}.`:"Nada agora.":"Instale o MemorIA 1.13.0 ou mais novo no mesmo Home Assistant."}</span>
        </div></div></div></div>`}let o=Number(this._app("memo_back",null))||3,r=e?l`<div class="sub-op"><div class="sub-box"><div class="field" id="memoria-volta">
            <span class="flabel">Voltar para a folha de agora</span>
            <div class="chip-row">${Lr.map(n=>l`<button class="pick ${o===n?"on":""}" aria-pressed=${o===n?"true":"false"} @click=${()=>this._saveAppPrefs({memo_back:n===3?null:n})}>${Ue("hourglass")}<span>${n} min</span></button>`)}</div>
            <span class="field-hint">${Ue("info")}<span>Na tela cheia, depois de ver os próximos horários.</span></span>
          </div></div></div>`:m;return l`<div class="panel" id="memoria-config">
        ${this._secHead("notebook-pen","MemorIA")}
        ${a}
        ${s}
        ${r}
      </div>`}async _saveMemoria(e){await this._saveAppPrefs({memoria_on:e?!0:null}),this._memo=null,this._memoAt=0,e?await this._loadMemoria(!0):this.requestUpdate()}},Br=Re`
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
    font-family: ${ye(Rr)};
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
  .memo-step[hidden] {
    display: grid;
    visibility: hidden;
  }
  .memo-step:hover {
    background: color-mix(in srgb, var(--ink-soft) 22%, transparent);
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
    font-family: ${ye(Rr)};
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
  .memo-more {
    margin: -8px 14px 4px;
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
    .page:not(.cal-page) .panel.memo .memo-more {
      margin-left: -4px;
    }
    a.memo-pad:hover .memo-name {
      text-decoration: underline;
    }
  }
`;var fe=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,pc=i=>(i||"?").trim().charAt(0).toUpperCase(),hc=12*36e5,Vr={evento:"calendar",remedio:"pill",rotina:"spray-can",tarefa:"list-checks",manutencao:"wrench",conta:"receipt"},Kr="cronologia-painel-tamanhos",Ur=i=>i==="meio"?"quadro-meio":i==="esquerda"?"quadro":`quadro-${i}`;function Jr(){try{let i=JSON.parse(localStorage.getItem(Kr)||"{}");return i&&typeof i=="object"&&!Array.isArray(i)?i:{}}catch{return{}}}function Xt(i,e){let t=Jr();(Array.isArray(e)?e.length&&e.every(s=>Number.isFinite(s)&&s>0):Number.isFinite(e)&&e>0)?t[i]=e:delete t[i];try{localStorage.setItem(Kr,JSON.stringify(t))}catch{}return t}var uc=12;function mc(i,e,t=uc){let a=z(String(e||"")).trim();if(a.length<2)return null;let s=[],o=new Map;for(let r of i&&i.catalog||[]){if(!z(r.summary).includes(a))continue;let n={kind:r.kind,ref:r,when:r.next||"",time:r.time||"",late:!!r.late};if(r.kind==="remedio"){let c=`${r.cal}|${z(r.summary)}|${z(r.who)}|${z(r.dose)}`,d=o.get(c);if(d&&(d.when<n.when||d.when===n.when&&d.time<=n.time))continue;d&&s.splice(s.indexOf(d),1),o.set(c,n)}s.push(n)}for(let r of i&&i.todos&&i.todos.items||[])r.done||!z(r.summary).includes(a)||s.push({kind:"tarefa",ref:r,when:r.undated||!r.due?"":String(r.due).slice(0,10),time:r.allDay||!r.due?"":U(new Date(r.due)),late:!!r.overdue});return s.sort((r,n)=>(r.when||"9999").localeCompare(n.when||"9999")||r.time.localeCompare(n.time)||r.ref.summary.localeCompare(n.ref.summary,"pt-BR")),{lista:s.slice(0,t),total:s.length}}function fc(i,e){if(!i.when)return"sem data";let t=ae(I(i.when),e),a=i.time?` \xE0s ${i.time}`:"";if(i.late||t<0)return t===-1?"venceu ontem":t<0?`venceu h\xE1 ${-t} dias`:`venceu${a||" hoje"}`;if(t===0)return`hoje${a}`;if(t===1)return`amanh\xE3${a}`;let s=I(i.when);return`${Ce[s.getDay()]}, ${de(s,e)}${a}`}var gc={evento:["compromisso","compromissos"],remedio:["rem\xE9dio","rem\xE9dios"],rotina:["rotina","rotinas"],tarefa:["tarefa","tarefas"],manutencao:["manuten\xE7\xE3o","manuten\xE7\xF5es"]},vc={manha:12,tarde:18,noite:24},Yr=(i,e)=>{let[t,a]=String(e).split(":").map(Number),s=new Date(i);return s.setHours(t,a||0,0,0),s};function xc({events:i=[],meds:e=[],routines:t=[],maint:a=[],todos:s=[],bills:o=[],now:r=new Date,isDone:n=()=>!1}={}){let c=W(r),d=F(c,1),p=Yr(d,"12:00"),h=[],u=[],f=[],v=[],x=[],$={manha:[],tarde:[],noite:[],dia:[]};for(let _ of i)_.kind||_.todo||n(_)||(_.allDay||_.end-_.start>=hc?_.start<d&&_.end>c&&x.push(_):_.start>=d?_.start<p&&f.push({kind:"evento",at:_.start,ref:_}):_.end>r&&(_.start<=r?h:u).push({kind:"evento",at:_.start,ref:_}));for(let _ of e)if(!(_.taken||_.state==="tomado"||_.state==="pulado"))if(_.state==="atrasado")v.push({kind:"remedio",at:_.allDay?null:new Date(_.start),ref:_});else if(_.allDay||!_.time)$.dia.push({kind:"remedio",at:null,ref:_});else{let C=new Date(_.start);(C<=r?h:u).push({kind:"remedio",at:C,ref:_})}for(let _ of t){if(_.done)continue;let C=_.period||(_.time?Be(Number(String(_.time).slice(0,2))):"");if(_.late>0||_.yesterday||C&&za(C,r)){v.push({kind:"rotina",at:null,ref:_});continue}let E=_.time?Yr(c,_.time):null;E&&E>r?u.push({kind:"rotina",at:E,ref:_}):$[C||"dia"].push({kind:"rotina",at:null,ref:_})}for(let _ of s){if(_.done||_.undated)continue;let C=_.allDay?null:new Date(_.due);_.overdue?v.push({kind:"tarefa",at:C,ref:_}):_.days===0?C?(C>r?u:v).push({kind:"tarefa",at:C,ref:_}):$.dia.push({kind:"tarefa",at:null,ref:_}):_.days===1&&C&&C<p&&f.push({kind:"tarefa",at:C,ref:_})}for(let _ of a)_.days<0||_.state==="vencida"?v.push({kind:"manutencao",at:null,ref:_}):_.days===0&&$.dia.push({kind:"manutencao",at:null,ref:_});let k=(_,C)=>_.at-C.at;u.sort(k),h.sort(k),f.sort(k),v.sort((_,C)=>(_.at?0:1)-(C.at?0:1)||(_.at&&C.at?_.at-C.at:0));let g=Ia(u,_=>_.at),y=o.filter(_=>!_.paid&&(_.overdue||ae(I(_.due),c)<=3));return{current:h,next:g,later:u.slice(g.length),soon:f.slice(0,3),late:v,groups:$,contas:y,allDay:x}}function bc(i=new Date){let e=i.getHours(),t=Be(e),a=Fe.map(o=>o.id);return(e<5?["noite"]:a.slice(a.indexOf(t))).map(o=>{let r=ke(o),n=e<5?5:vc[o],c=new Date(i);c.setHours(n,0,0,0);let d=p=>`${String(p).padStart(2,"0")}:00`;return{id:o,label:r.label,icon:r.icon,now:o===t,end:d(n),left:o===t?c-i:0,span:`${d(r.from)} \xE0s ${d(n)}`}})}function Wr(i){let e=[...new Set(i.map(t=>t.kind))];if(e.length===1){let[t,a]=gc[e[0]];return j(i.length,t,a)}return j(i.length,"item","itens")}var Gr={temperatura:"thermometer",umidade:"droplet"},ea={frio:"snowflake",calor:"sun",seco:"droplet",vento:"wind",auto:"repeat",ligado:"wind",temperatura:"thermometer",umidade:"droplet",luz:"lightbulb",porta:"door-open",trava:"lock",bateria:"battery",tocando:"tv",sem_sinal:"wifi-off",atualizar:"repeat",combustivel:"fuel",dinheiro:"wallet",entrada:"trending-up",saida:"trending-down",energia:"zap",sensor:"activity",remedio:"pill",rotina:"spray-can",conta:"receipt",manutencao:"wrench",evento:"calendar",tarefa:"list-checks",lista:"list-checks",compras:"shopping-cart",repor:"repeat",consumivel:"package",garantia:"shield",fatura:"mail",aviso:"triangle-alert",beneficio:"gift",oportunidade:"trending-up",saldo:"wallet",bloco:"notebook-pen",serie:"tv",filme:"clapperboard",jogo:"gamepad-2",livro:"book-open"};function ta(i){if(!i||typeof i!="object")return null;let e=(c,d)=>String(c??"").replace(/\s+/g," ").trim().slice(0,d),t=e(i.titulo,40),a=Number.isInteger(i.de)&&i.de>0&&i.de<=20?i.de:1,s=Number.isInteger(i.n)&&i.n>0&&i.n<=a?i.n:1;if(i.placar===!0)return{placar:!0,titulo:t||"Placar",n:s,de:a,...i.tamanho==="compacto"?{compacto:!0}:{}};if(_c.includes(i.fixo))return{fixo:i.fixo,titulo:t||i.fixo,n:s,de:a};if(!Array.isArray(i.linhas))return null;let o=$c(i.tempo),r=i.linhas.filter(c=>c&&typeof c=="object").slice(0,8).map(c=>({nome:e(c.nome,60),valor:e(c.valor,40),destaque:c.destaque===!0,...(d=>d.length?{partes:d}:{})((Array.isArray(c.partes)?c.partes:[]).filter(d=>d&&typeof d=="object"&&Gr[d.ic]&&e(d.texto,20)).slice(0,3).map(d=>({ic:d.ic,texto:e(d.texto,20)}))),...typeof c.n=="number"&&Number.isFinite(c.n)&&c.n>=0&&c.destaque!==!0?{n:c.n}:{},...c.tom==="atrasado"||c.tom==="hoje"?{tom:c.tom}:{},...(d=>d?{cartao:d}:{})(wc(c.cartao,e))})).filter(c=>c.nome||c.valor);if(!t||!r.length)return null;let n={...i.estilo==="cartoes"?{estilo:"cartoes",...ea[i.ic]?{ic:i.ic}:{}}:{},...Number.isInteger(i.colunas)&&i.colunas>=1&&i.colunas<=3?{colunas:i.colunas}:{}};return{titulo:t,linhas:r,n:s,de:a,...o?{tempo:o}:{},...n}}function wc(i,e){if(!i||typeof i!="object")return null;let t={...ea[i.ic]?{ic:i.ic}:{},...e(i.titulo,24)?{titulo:e(i.titulo,24)}:{},...e(i.grande,16)?{grande:e(i.grande,16)}:{},...e(i.pequeno,30)?{pequeno:e(i.pequeno,30)}:{}};return Object.keys(t).length?t:null}var Ct={sunny:"sun","clear-night":"moon",partlycloudy:"cloud-sun",cloudy:"cloud",fog:"cloud-fog",rainy:"cloud-rain",pouring:"cloud-rain","lightning-rainy":"cloud-lightning",lightning:"cloud-lightning",snowy:"cloud-snow","snowy-rainy":"cloud-snow",hail:"cloud-snow",windy:"wind","windy-variant":"wind",exceptional:"triangle-alert"};function $c(i){if(!i||typeof i!="object"||!i.agora||typeof i.agora!="object")return null;let e=(r,n)=>String(r??"").replace(/\s+/g," ").trim().slice(0,n),t=r=>typeof r=="number"&&Number.isFinite(r)&&Math.abs(r)<1e3?Math.round(r):null,a=r=>typeof r=="string"&&Object.prototype.hasOwnProperty.call(Ct,r)?r:"",s={cond:a(i.agora.cond),texto:e(i.agora.texto,40),temp:t(i.agora.temp)},o=(Array.isArray(i.dias)?i.dias:[]).filter(r=>r&&typeof r=="object").slice(0,5).map(r=>({curto:e(r.curto,8),cond:a(r.cond),texto:e(r.texto,40),max:t(r.max),min:t(r.min),chuva:t(r.chuva)}));return!s.texto&&s.temp==null?null:{un:e(i.un,4)||"\xB0C",agora:s,dias:o}}function Zr(i){return!i||typeof i!="object"?null:Qr.some(e=>e in i)?{nove:!0,...Object.fromEntries(Qr.map(e=>[e,ta(i[e])]))}:{esquerda:ta(i.esquerda),meio:ta(i.meio)}}var Qr=["esq_cima","esq_meio","esq_baixo","meio_cima","meio_meio","meio_baixo","dir_cima","dir_meio","dir_baixo"],_c=["aseguir","depois","tarefasdia","folha"];function Xr(i){if(!i||typeof i!="object")return null;let e=(a,s)=>String(a??"").slice(0,s),t=e(i.resposta,600).replace(/\*\*?([^*]+)\*\*?/g,"$1").replace(/^\s*[-•]\s+/gm,"\xB7 ").replace(/\n{3,}/g,`

`).trim();return{enviando:i.enviando===!0,texto:e(i.texto,300),resposta:t,confirmar:i.confirmar===!0&&!i.enviando,erro:e(i.erro,200).trim()}}var en=i=>class extends i{_painelPlan(e){let t=this._ix(),a=this._awayNow&&this._awayNow();return xc({events:e,meds:t.meds||[],routines:a?[]:t.routines||[],maint:a?[]:t.maint||[],todos:a?[]:this._todos().items||[],bills:this._billsList(),now:new Date(this._now),isDone:s=>!!this._checkOf(s)})}_renderPainel({head:e,events:t,memo:a,top:s=m,placar:o=m}){let r=new Date(this._now),n=this._painelPlan(t),c=!!(this._embedChat&&this._conv&&this._conv.aberta),d=a!==m||c,p=d?"three":"two",h=Jr(),u=Array.isArray(h[p])&&h[p].length===(d?3:2)?h[p]:null,f=k=>h[k]>0?`--pn-alto:${Math.round(h[k])}px`:"",v=k=>k!==m&&k!==""&&k!=null;if(this._embedChat&&this._blocos&&this._blocos.nove)return this._renderPainel9({head:e,p:n,now:r,memo:a,top:s,chat:c,tam:h,alto:f,tem:v});let x=this._pnBloco("esquerda",o),$=this._pnBloco("meio",o);return l`<section class="page now-page full-page painel">
        ${e}
        <div class="full-cols pn-cols ${p}" style=${u?u.map((k,g)=>`--pn-c${g+1}:${k}fr`).join(";"):""}>
          <div class="pn-col pn-time ${h.esquerda>0?"alto":""}" data-col="esquerda" style=${f("esquerda")}>${s}${this._pnNow(n,r)}${this._pnHero(n,r)}${this._pnLater(n,r)}${v(x)?this._pnSplitH("esquerda"):m}${x}</div>
          ${this._pnSplitV(0,p)}
          <div class="pn-col pn-day ${h.meio>0?"alto":""}" data-col="meio" style=${f("meio")}>${this._pnTasks(n,r)}${v($)?this._pnSplitH("meio"):m}${$}</div>
          ${d?this._pnSplitV(1,p):m}
          ${c?l`<div class="pn-chat-slot" id="lugar-conversa" aria-hidden="true"></div>`:d?l`<div class="full-memo">${a}</div>`:m}
        </div>
      </section>`}_renderPainel9({head:e,p:t,now:a,memo:s,top:o,chat:r,tam:n,alto:c,tem:d}){let p=this._blocos,h=_=>this._pnSlot(_,p[_],t,a,s),u=_=>["cima","meio","baixo"].map(C=>h(`${_}_${C}`)),f=u("esq"),v=u("meio"),x=u("dir");r&&(x[0]=l`<div class="pn-chat-slot" id="lugar-conversa" aria-hidden="true"></div>`);let $=r||x.some(d),k=$?"three":"two",g=Array.isArray(n[k])&&n[k].length===($?3:2)?n[k]:null,y=(_,C,[E,b,w],S=m)=>l`<div class="pn-col nove ${C} ${n[_]>0?"alto":""}" data-col=${_} style=${c(_)}>${S}${E}${b}${d(w)&&(d(E)||d(b))?this._pnSplitH(_):m}${w}</div>`;return l`<section class="page now-page full-page painel">
        ${e}
        <div class="full-cols pn-cols ${k}" style=${g?g.map((_,C)=>`--pn-c${C+1}:${_}fr`).join(";"):""}>
          ${y("esquerda","pn-time",f,o)}
          ${this._pnSplitV(0,k)}
          ${y("meio","pn-day",v)}
          ${$?l`${this._pnSplitV(1,k)}${y("direita","pn-dir",x)}`:m}
        </div>
      </section>`}_pnSlot(e,t,a,s,o){return t?t.fixo==="aseguir"?l`${this._pnNow(a,s)}${this._pnHero(a,s)}`:t.fixo==="depois"?this._pnLater(a,s):t.fixo==="tarefasdia"?this._pnTasks(a,s):t.fixo==="folha"?o===m?m:l`<div class="full-memo">${o}</div>`:t.placar?this._renderPlacarNow(this._pnNav(e,t),!!t.compacto):this._pnLista(t,e):m}_pnSplitV(e,t){let a=n=>Xt(t,n.map(c=>Math.round(c))),s=n=>[...n.children].filter(c=>!c.classList.contains("pn-split")).map(c=>c.getBoundingClientRect().width),o=(n,c)=>c.forEach((d,p)=>n.style.setProperty(`--pn-c${p+1}`,`${d}fr`)),r=(n,c,d)=>{let h=Math.max(220,Math.min(c[e]+c[e+1]-220,c[e]+d)),u=c.slice();return u[e+1]=c[e]+c[e+1]-h,u[e]=h,o(n,u),this._tellChatSlot&&this._tellChatSlot(),u};return l`<div class="pn-split pn-split-v" role="separator" aria-orientation="vertical" aria-label="Mudar a largura das colunas" title="Arraste para mudar a largura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${n=>{if(n.button!==0)return;n.preventDefault();let c=n.currentTarget,d=c.parentElement,p=s(d),h=p;c.setPointerCapture(n.pointerId),c.classList.add("on");let u=v=>h=r(d,p,v.clientX-n.clientX),f=()=>{c.removeEventListener("pointermove",u),c.classList.remove("on"),a(h),this.requestUpdate()};c.addEventListener("pointermove",u),c.addEventListener("pointerup",f,{once:!0}),c.addEventListener("pointercancel",f,{once:!0})}}
        @keydown=${n=>{if(n.key!=="ArrowLeft"&&n.key!=="ArrowRight")return;n.preventDefault();let c=n.currentTarget.parentElement;a(r(c,s(c),n.key==="ArrowLeft"?-24:24)),this.requestUpdate()}}
        @dblclick=${()=>{Xt(t,null);let n=this.renderRoot.querySelector(".pn-cols");n&&[1,2,3].forEach(c=>n.style.removeProperty(`--pn-c${c}`)),this.requestUpdate()}}><span aria-hidden="true"></span></div>`}_pnSplitH(e){let t=s=>{let o=s.nextElementSibling,r=s.previousElementSibling,n=o?o.getBoundingClientRect().height:0,c=s.getBoundingClientRect().top,d=r?r.getBoundingClientRect().top+Math.min(120,r.getBoundingClientRect().height)+16:s.parentElement.getBoundingClientRect().top;return{h:n,max:Math.max(100,n+(c-d))}},a=(s,o,r,n)=>{let c=Math.round(Math.max(100,Math.min(r,o-n))),d=s.parentElement;return d.classList.add("alto"),d.style.setProperty("--pn-alto",`${c}px`),c};return l`<div class="pn-split pn-split-h" role="separator" aria-orientation="horizontal" aria-label="Mudar a altura" title="Arraste para mudar a altura. Dois cliques voltam ao tamanho de sempre." tabindex="0"
        @pointerdown=${s=>{if(s.button!==0)return;s.preventDefault();let o=s.currentTarget,{h:r,max:n}=t(o),c=r;o.setPointerCapture(s.pointerId),o.classList.add("on");let d=h=>c=a(o,r,n,h.clientY-s.clientY),p=()=>{o.removeEventListener("pointermove",d),o.classList.remove("on"),Xt(e,c),this.requestUpdate()};o.addEventListener("pointermove",d),o.addEventListener("pointerup",p,{once:!0}),o.addEventListener("pointercancel",p,{once:!0})}}
        @keydown=${s=>{if(s.key!=="ArrowUp"&&s.key!=="ArrowDown")return;s.preventDefault();let o=s.currentTarget,{h:r,max:n}=t(o);Xt(e,a(o,r,n,s.key==="ArrowUp"?-24:24)),this.requestUpdate()}}
        @dblclick=${s=>{Xt(e,null);let o=s.currentTarget.parentElement;o.classList.remove("alto"),o.style.removeProperty("--pn-alto"),this.requestUpdate()}}><span aria-hidden="true"></span></div>`}_pnQuadro(){return this._pnBloco("esquerda",m)}_pnBloco(e,t){let a=e==="meio";if(!this._embedChat||this._blocos===void 0)return a?t:this._embedChat?this._pnLista(this._quadro,"esquerda"):m;if(this._blocos===null)return a?t:m;let s=this._blocos[e];return s?s.placar?this._renderPlacarNow(this._pnNav(e,s)):this._pnLista(s,e):m}_pnNav(e,t){if(!t||t.de<2)return m;let a=s=>o=>{o.stopPropagation();try{window.parent.postMessage({painel:"quadro",bloco:e,passo:s},location.origin)}catch{}};return l`<span class="pn-nav"><small>${t.n} de ${t.de}</small>
        <button class="pn-nav-bt" aria-label="Lista anterior" title="Lista anterior" @click=${a(-1)}>${fe("chevron-left")}</button>
        <button class="pn-nav-bt" aria-label="Próxima lista" title="Próxima lista" @click=${a(1)}>${fe("chevron-right")}</button></span>`}_pnTempo(e,t){let a=e.tempo,s=r=>r==null?"":`${r}\xB0`,o=a.dias[0]&&a.dias[0].curto==="Hoje"?a.dias[0]:null;return l`<div class="panel pn-quadro pn-tempo" id=${Ur(t)} role="group" aria-label=${e.titulo}>
        ${this._panelHead(Ct[a.agora.cond]||"sun","accent",e.titulo,"",{extra:this._pnNav(t,e)})}
        <div class="pn-tp-agora">
          <span class="pn-tp-ic" aria-hidden="true">${fe(Ct[a.agora.cond]||"cloud")}</span>
          <div class="pn-tp-num"><b>${a.agora.temp!=null?l`${a.agora.temp}<small>${a.un}</small>`:"\u2013"}</b><span>${a.agora.texto}</span></div>
          ${o&&(o.max!=null||o.min!=null)?l`<div class="pn-tp-hoje"><span aria-label="Máxima">${fe("arrow-up")}${s(o.max)}</span><span class="mn" aria-label="Mínima">${fe("arrow-down")}${s(o.min)}</span>${o.chuva?l`<span class="ch">${fe("droplet")}${o.chuva}%</span>`:m}</div>`:m}
        </div>
        ${a.dias.length>1?l`<ul class="pn-tp-dias" style="--n:${a.dias.length}">${a.dias.map(r=>l`<li class=${r.chuva>=50?"chove":""}><span class="d">${r.curto}</span><span class="i" title=${r.texto}>${fe(Ct[r.cond]||"cloud")}</span><b>${s(r.max)}</b><span class="mn">${s(r.min)}</span><span class="ch">${r.chuva?l`${fe("droplet")}${r.chuva}%`:m}</span></li>`)}</ul>`:m}
      </div>`}_pnLista(e,t){if(!e||e.placar)return m;if(e.tempo)return this._pnTempo(e,t);let a=e.linhas.filter(u=>typeof u.n=="number"),s=a.length?Math.max(...a.map(u=>u.n)):0,o=a.length>=1&&s>0,r=0,n=["turquesa","laranja","indigo","coral","azul","verde","rosa","ouro"].map(u=>Qe.find(f=>f.id===u).fill),c=u=>u.partes?u.partes.map(f=>l`<span class="pn-qd-p">${fe(Gr[f.ic],"pn-qd-ic")}${f.texto}</span>`):u.valor,d=u=>{if(u.destaque||!o||typeof u.n!="number")return l`<div class=${u.destaque?"big":""}><dt>${u.nome}</dt><dd>${c(u)}</dd></div>`;let f=n[r++%n.length];return l`<div class="pn-qd-bar"><dt>${u.nome}</dt><span class="pn-qd-t" aria-hidden="true"><span style="width:${Math.max(2,Math.round(u.n/s*100))}%;background:${f}"></span></span><dd>${u.valor}</dd></div>`},p=e.colunas||(e.estilo==="cartoes"?2:1),h=e.estilo==="cartoes"?this._pnCartoes(e,p):l`<dl class=${["pn-qd",o&&"barras",p>1&&"cols"].filter(Boolean).join(" ")} style=${p>1?`--c:${p}`:""}>${e.linhas.map(d)}</dl>`;return l`<div class="panel pn-quadro" id=${Ur(t)} role="group" aria-label=${e.titulo}>
        ${this._panelHead(e.estilo==="cartoes"&&e.ic?ea[e.ic]:"activity","accent",e.titulo,"",{extra:this._pnNav(t,e)})}
        ${h}
      </div>`}_pnCartoes(e,t){let a=e.linhas.filter(o=>o.destaque),s=o=>{let r=o.cartao||{},n=ea[r.ic]?r.ic:e.ic||"sensor",c=String(o.valor||"").length<=10,d=r.grande||(c?o.valor:""),p=r.pequeno||(c?"":o.valor);return l`<div class="pn-card ic-${n} ${o.tom||""}">
          <span class="pn-card-ic" aria-hidden="true">${fe(ea[n]||"activity")}</span>
          <span class="pn-card-n">${o.nome}</span>
          ${d?l`<b class="pn-card-g">${d}</b>`:m}
          ${r.titulo?l`<span class="pn-card-t">${r.titulo}</span>`:m}
          ${p?l`<span class="pn-card-p">${p}</span>`:m}
        </div>`};return l`${a.map(o=>l`<p class="pn-card-resumo"><span>${o.nome}</span><b>${o.valor}</b></p>`)}
        <div class="pn-cards" style=${`--c:${t}`}>${e.linhas.filter(o=>!o.destaque).map(s)}</div>`}_tellChatSlot(){if(!this._embedChat)return;let e=this.renderRoot&&this.renderRoot.querySelector("#lugar-conversa"),t=e?e.getBoundingClientRect():null,a=t?{x:Math.round(t.left),y:Math.round(t.top),w:Math.round(t.width),h:Math.round(t.height)}:null,s=JSON.stringify(a);if(s!==this._slotSent){this._slotSent=s;try{window.parent.postMessage({painel:"lugar",...a||{w:0,h:0,x:0,y:0}},location.origin)}catch{}}}_pnAllDay(e,t){if(!e.length)return m;let a=4,s=e.length>a?e.slice(0,a-1):e;return l`<div class="pn-sep"><span>O dia todo</span></div><div class="pn-allday" role="list" aria-label="O dia todo">
        ${s.map(o=>{let r=F(new Date(o.end),o.allDay?-1:0),n=o.end-o.start>864e5&&ae(r,t)>=1?` \xB7 at\xE9 ${de(r,t)}`:"";return l`<button class="pn-chip" role="listitem" style=${Q(this._colorOfEvent(o),this._dark)} @click=${()=>this._openEvent(o)}>${fe("calendar")}<span>${o.summary}${n}</span></button>`})}
        ${s.length<e.length?l`<span class="pn-chip more" role="listitem">+${e.length-s.length}</span>`:m}
      </div>`}_pnNow(e,t){return e.current.length?l`<div class="pn-now" role="group" aria-label="Acontecendo agora" style=${Q(this._pnColor(e.current[0]),this._dark)}>
        <span class="pn-now-badge" aria-hidden="true">${fe("activity")}</span>
        <div class="pn-now-body">
          <div class="pn-now-head"><span class="overline">Acontecendo agora</span></div>
          ${oe(e.current,a=>this._pnKey(a),a=>this._pnLine(a,t,{live:!0}))}
        </div>
      </div>`:m}_pnHero(e,t){let a=m;if(!e.next.length){let r=!e.current.length;return l`${a}<div class="hero-ev ticket empty pn-hero">
          <span class="tk-main">
            <span class="tk-clock">${this._clock(null,t)}</span>
            <span class="tk-info"><span class="tk-top"><span class="overline">A seguir</span></span><span class="hero-title">${r?"Nada mais com hor\xE1rio hoje":"Nada depois disso hoje"}</span></span>
          </span>
        </div>`}let s=e.next[0],o=ut(s.at-t);if(e.next.length===1&&s.kind==="evento"){let r=s.ref,n=this._cal(r.cal);return l`${a}${this._ticket(r,{label:"A seguir",pill:o,when:l`<b>${U(r.start)}</b> – ${U(r.end)} · hoje`,stub:l`<span class="dot"></span><span>${[n&&n.name,r.location].filter(Boolean).join(" \xB7 ")}</span>`,now:t})}`}return l`${a}<div class="hero-ev ticket many pn-hero" role="group" aria-label="A seguir: ${Wr(e.next)} às ${U(s.at)}" style=${Q(this._pnColor(s),this._dark)}>
        <span class="tk-main">
          <span class="tk-clock">${this._clock(s.kind==="evento"?s.ref:null,s.kind==="evento"?t:s.at)}</span>
          <span class="tk-info">
            <span class="tk-top"><span class="overline">A seguir</span><span class="tk-pill">${fe("clock","sm")}${o}</span></span>
            <span class="pn-big"><b>${U(s.at)}</b><small>${Wr(e.next)}</small></span>
          </span>
        </span>
        <span class="tk-cut" aria-hidden="true"></span>
        <span class="tk-list">${oe(e.next,r=>this._pnKey(r),r=>this._pnLine(r,t,{hero:!0}))}</span>
      </div>`}_pnLater(e,t){return!e.later.length&&!e.soon.length&&!e.allDay.length?m:l`<div class="panel pn-later" id="depois">
        ${this._panelHead("calendar-clock","accent","Depois",e.later.length?`${e.later.length} at\xE9 o fim do dia`:"nada mais hoje")}
        <div class="pn-tl">
          ${oe(e.later,a=>this._pnKey(a),a=>this._pnLine(a,t,{time:!0}))}
          ${e.soon.length?l`<div class="pn-sep"><span>Amanhã cedo</span></div>
                ${oe(e.soon,a=>this._pnKey(a),a=>this._pnLine(a,t,{time:!0,soon:!0}))}`:m}
          ${this._pnAllDay(e.allDay,t)}
        </div>
      </div>`}_pnTasks(e,t){let a=bc(t).filter(d=>e.groups[d.id].length),s=e.late.length+a.reduce((d,p)=>d+e.groups[p.id].length,0)+e.groups.dia.length+e.contas.length,o=[e.late,e.groups.manha,e.groups.tarde,e.groups.noite,e.groups.dia].some(d=>d.some(p=>p.kind==="rotina")),r=(d,p,h="",u="")=>l`<div class="pn-grp ${u}">${fe(d)}<span>${p}</span>${h?l`<small>${h}</small>`:m}</div>`,n=(d,p=!1)=>oe(d,h=>this._pnKey(h),h=>this._pnLine(h,t,{late:p})),c=!!String(this._pnBusca||"").trim();return l`<div class="panel pn-tasks ${e.late.length&&!c?"alert":""}" id="tarefas-do-dia">
        ${this._panelHead("list-checks","ok","Tarefas do dia",s?`${s} para fazer`:"tudo feito")}
        ${this._pnBuscaCampo()}
        ${c?this._pnBuscaCorpo(t):this._pnTasksBody(e,t,a,s,o,r,n)}
      </div>`}_pnBuscaCampo(){let e=String(this._pnBusca||"");return l`<form class="pn-busca" role="search" @submit=${t=>t.preventDefault()}>
          ${fe("search")}
          <input id="pn-busca-q" type="search" .value=${e} placeholder="Procurar" autocomplete="off" enterkeyhint="search" aria-label="Procurar tarefa, rotina ou remédio"
            @input=${t=>this._pnBusca=t.target.value}
            @keydown=${t=>{t.key!=="Escape"||!e||(t.preventDefault(),t.stopPropagation(),this._pnBusca="")}} />
          ${e?l`<button type="button" class="pn-busca-x" aria-label="Limpar a busca" @click=${()=>this._pnBusca=""}>${fe("x")}</button>`:m}
        </form>`}_pnBuscaCorpo(e){let t=mc({catalog:this._ix().catalog,todos:this._todos()},this._pnBusca),a=s=>{let o=s.ref,r=[fc(s,e),s.kind==="tarefa"?o.listName:o.who,s.kind==="tarefa"?"ResolvIA":""].filter(Boolean).join(" \xB7 "),n=()=>s.kind==="tarefa"?this._openSheet("todo",{key:o.key}):this._openIndexItem(o);return l`<div class="pn-line ${s.kind} ${s.late?"late":""}" style=${Q(this._pnColor(s),this._dark)}>
          <span class="pn-ic" aria-hidden="true">${fe(Vr[s.kind]||"calendar")}</span>
          <button class="pn-tx" @click=${n}><b>${o.summary}</b><small>${r}</small></button>
          ${fe("chevron-right")}
        </div>`};return l`${t?t.lista.length?l`${oe(t.lista,s=>s.ref.key||`${s.ref.cal}|${s.ref.uid}`,a)}${t.total>t.lista.length?l`<p class="empty-line">e mais ${t.total-t.lista.length}: escreva mais do nome.</p>`:m}`:l`<p class="empty-line">Nada com «${this._pnBusca.trim()}».</p>`:l`<p class="empty-line pn-busca-dica">Digite parte do nome: acha também as de outros dias.</p>`}`}_pnTasksBody(e,t,a,s,o,r,n){return l`
        ${o?this._renderPartPick():m}
        ${e.late.length?l`${r("triangle-alert","Atrasadas",String(e.late.length),"late")}${n(e.late,!0)}`:m}
        ${a.map(c=>l`${r(c.icon,c.label,c.now?`at\xE9 ${c.end} \xB7 ${Math.round(c.left/6e4)===1?"falta":"faltam"} ${Ht(c.left)}`:c.span,c.now?"cur":"")}${n(e.groups[c.id])}`)}
        ${e.groups.dia.length?l`${r("sun","Qualquer hora","hoje")}${n(e.groups.dia)}`:m}
        ${e.contas.length?l`${r("receipt","Contas a pagar")}${oe(e.contas,c=>c.id,c=>this._pnBill(c,t))}`:m}
        ${s?m:l`<p class="empty-line all-done">${fe("circle-check")}Tudo feito hoje.</p>`}`}_pnKey(e){return`${e.kind}|${e.ref.key||`${e.ref.cal}|${e.ref.uid}|${+e.ref.start}`}`}_pnColor(e){return e.kind==="tarefa"?me(rt):this._colorOfEvent(e.ref)}_pnWho(e){if(!e)return m;let t=(this._ix().people||[]).some(a=>a.pet&&z(a.name)===z(e));return l`<span class="pn-av ${t?"pet":""}" style=${Q(this._pColor(e),this._dark)} title=${e}>${t?fe("paw-print"):pc(e)}</span>`}_pnLine(e,t,{time:a=!1,hero:s=!1,soon:o=!1,late:r=!1,live:n=!1}={}){let c=e.ref,d=c.summary,p=[],h=m,u="",f=()=>this._openIndexItem(c),v=y=>y>0&&this._scoreOn()?l`<span class="pts">+${y}</span>`:m,x=(y,_)=>this._pickWho()?this._renderQuickWho(c.summary,y,_):null;if(e.kind==="evento"){let y=this._cal(c.cal);p=[a||s?`${s?`${U(c.start)} \u2013 `:"at\xE9 "}${U(c.end)}`:`at\xE9 ${U(c.end)}`,y&&y.name,c.location],f=()=>this._openEvent(c)}else if(e.kind==="remedio")u=c.who,p=[c.dose?`Dose: ${c.dose}`:"",c.state==="atrasado"?`atrasado${c.late_min?` ${c.late_min<60?`${c.late_min} min`:`${Math.floor(c.late_min/60)} h`}`:""}`:c.state==="agora"?"hora de tomar":""],o||(h=l`<button class="dose-btn ${c.state}" aria-label="${this._doseVerb(c.who,!0)}: ${c.summary}" @click=${()=>this._check(c,"remedio")}>${fe("check")}${this._doseVerb(c.who)}</button>`);else if(e.kind==="rotina"){let y=Te(c);p=[r||!e.at?Qt(c,t):c.who];let _=x(y,C=>this._markDone(c,"rotina",C));h=_?l`${v(y)}${_}`:l`${v(y)}${this._renderChk(c)}`,_||(u=c.who)}else if(e.kind==="tarefa"){let y=this._scoreOn()?(this._score()||{}).participants||[]:[],_=c.allDay?"":U(new Date(c.due));p=[c.overdue?c.days<0?c.days===-1?"venceu ontem":`venceu h\xE1 ${-c.days} dias`:`venceu${_?` \xE0s ${_}`:" hoje"}`:o?"":_&&!a?`at\xE9 ${_}`:"",c.listName,"ResolvIA"],f=()=>this._openSheet("todo",{key:c.key}),o||(h=c.points>0&&y.length&&y.length<=3?l`${v(c.points)}${this._renderQuickWho(c.summary,c.points,C=>this._todoDone(c,!0,C))}`:l`${v(c.points)}<button class="chk sq" @click=${()=>this._todoDone(c,!0)} aria-label="Concluir ${c.summary}"></button>`)}else if(e.kind==="manutencao"){p=[c.days<-1?`venceu h\xE1 ${-c.days} dias`:c.days===-1?"venceu ontem":"\xE9 hoje",cr(c)];let y=c.canMove?x(c.points||0,_=>this._maintDone(c,_)):null;h=c.canMove?y?l`${v(c.points)}${y}`:l`${v(c.points)}<button class="dose-btn ${c.days<0?"atrasado":"agora"}" @click=${()=>this._maintDone(c)}>${fe("check")}Feito</button>`:m,y||(u=c.who)}let $=p.filter(Boolean).join(" \xB7 "),k=n&&e.kind==="evento"?c.end-c.start:0,g=k>0?Math.min(100,Math.max(0,Math.round((t-c.start)/k*100))):-1;return l`<div class="pn-line ${e.kind} ${r?"late":""} ${o?"soon":""} ${s||n?"big":""}" style=${Q(this._pnColor(e),this._dark)}>
        ${a?l`<span class="pn-t">${U(e.at)}</span><span class="pn-dot" aria-hidden="true"></span>`:m}
        <span class="pn-ic" aria-hidden="true">${fe(Vr[e.kind])}</span>
        <button class="pn-tx" @click=${f}><b>${d}</b>${$?l`<small>${$}</small>`:m}${g>=0?l`<span class="pn-went" aria-hidden="true"><i style="width:${g}%"></i></span>`:m}</button>
        ${u?this._pnWho(u):m}
        ${h}
      </div>`}_pnBill(e,t){let a=I(e.due),s=ae(a,t),o=e.overdue?s===-1?"venceu ontem":s<0?`venceu h\xE1 ${-s} dias`:"venceu":s===0?"vence hoje":s===1?"vence amanh\xE3":`vence em ${s} dias`,r=e.value!=null?new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(e.value):"";return l`<div class="pn-line conta ${e.overdue?"late":""}" style=${Q(me("ouro"),this._dark)}>
        <span class="pn-ic pn-due ${s<=0?"today":""}" aria-hidden="true"><b>${a.getDate()}</b></span>
        <button class="pn-tx" @click=${()=>e.source==="gerencia"?this._openSheet("bill",{b:e}):this._openIndexItem(e.item)}><b>${e.title}${r?` \xB7 ${r}`:""}</b><small>${[o,e.source==="gerencia"?"GerencIA":e.sub].filter(Boolean).join(" \xB7 ")}</small></button>
        <button class="dose-btn ${e.overdue?"atrasado":s===0?"agora":""}" ?disabled=${e.busy} @click=${()=>this._pay(e)}>${fe("check")}Paguei</button>
      </div>`}},tn=Re`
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
    min-width: 240px;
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
  .pn-resp {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    z-index: 20;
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
    flex: 1;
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
  .pn-busca {
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    height: 50px;
    margin: 4px 0 8px;
    padding: 0 6px 0 14px;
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
    :host([full]) .page.painel {
      max-width: 1880px;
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
    .painel .pn-col > .panel.pn-quadro {
      margin-top: auto;
      flex: none; /* 1.124.0: whole, also in the middle column (the Tarefas do dia give the room) */
    }
    .painel .pn-col > .panel:last-child,
    .painel .pn-col > .hero-ev:last-child {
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
    .pn-split:hover > span,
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
  /* 1.140.0: as Anotações do MemorIA, como o Conversar (aberta: cheio na cor do app) */
  .painel > .brand-head .full-btn.memo-btn {
    background: var(--rv-accent-soft);
    color: var(--rv-accent-ink);
  }
  .painel > .brand-head .full-btn.memo-btn.on {
    background: var(--rv-accent);
    color: var(--rv-on-accent);
  }
  @media (max-width: 1099px) {
    .painel > .brand-head .full-btn {
      width: 44px;
      padding: 0;
      justify-content: center;
    }
    .painel > .brand-head .full-btn .top-lbl {
      display: none;
    }
  }
`;var De=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,yc=i=>i>1048576?`${(i/1048576).toFixed(1).replace(".",",")} MB`:`${Math.max(1,Math.round(i/1024))} KB`,kc={"antes-de-importar":"antes de importar","antes-de-restaurar":"antes de restaurar","antes-de-zerar":"antes de come\xE7ar do zero"},an=i=>class extends i{_dateTime(e){let t=new Date(e),a=s=>String(s).padStart(2,"0");return`${a(t.getDate())}/${a(t.getMonth()+1)}/${t.getFullYear()} \xE0s ${a(t.getHours())}:${a(t.getMinutes())}`}async _loadBackups(){if(this.api.backups){try{this._backups=await this.api.backups()}catch(e){this._backups={available:!1,error:e.message,backups:[]}}this.requestUpdate()}}async _createBackup(){this._busy="backup",this.requestUpdate();try{let e=await this.api.createBackup();this._showToast(`Backup salvo em ${e.folder}/${e.name}`),this._haptic("success"),await this._loadBackups()}catch(e){this._showToast(`N\xE3o consegui criar o backup. ${e.message}`)}this._busy=null,this.requestUpdate()}_exportData(e,t){!this.api.dataUrl||!this.api.dataUrl(e)?(t.preventDefault(),this._showToast("Na pr\xE9via os arquivos n\xE3o s\xE3o baixados.")):e!=="json"&&this._showToast("Juntando os eventos de todos os calend\xE1rios\u2026")}_pickDataImport(){let e=this.renderRoot.querySelector("#cr-data-import");e&&(e.value="",e.click())}_onDataImport(e){let t=e.target.files&&e.target.files[0];e.target.value="",t&&this._openSheet("confirm",{title:"Importar arquivo?",text:`Os dados do app (nomes e cores das agendas, pessoas e avisos, placar e marca\xE7\xF5es) passam a ser os de \u201C${H(t.name,40)}\u201D. Os eventos dos calend\xE1rios n\xE3o mudam. Antes, o app guarda uma c\xF3pia do que existe hoje em Vers\xF5es anteriores.`,label:"Importar",run:async()=>{this._closeSheet();try{let a=await this.api.importData(t);this._haptic("success"),this._showToast(`Importado: ${j(a.calendars,"agenda","agendas")} e ${j(a.points,"ponto registrado","pontos registrados")}`)}catch(a){this._showToast(`N\xE3o consegui importar. ${a.message}`)}}})}async _openBackups(){this._openSheet("backups",{}),await this._loadBackups(),this._sheet==="backups"&&this.requestUpdate()}_renderBackups(){let e=this._backups;return l`
        ${this._sheetHead("Backups")}
        ${e?e.available===!1?l`<div class="imp-error">${De("circle-alert")}<span>A pasta share não está disponível para o app.</span></div>`:!e.backups||!e.backups.length?l`<p class="sheet-note top">Ainda não há backups.</p>`:l`<div class="data-list">
                  ${e.backups.slice(0,10).map(t=>l`<div class="data-item"><div><b>${this._dateTime(t.date)}</b><span title=${t.name}>${yc(t.size)} · ${t.name}</span></div>
                      <button class="btn outline sm" @click=${()=>this._confirmRestoreBackup(t)}>${De("archive-restore")}Restaurar</button></div>`)}
                </div>`:l`<div class="imp-loading"><span class="spin">${De("loader-circle")}</span><span>Carregando…</span></div>`}
      `}_confirmRestoreBackup(e){this._openSheet("confirm",{title:"Restaurar este backup?",text:`Os dados do app passam a ser os do backup de ${this._dateTime(e.date)}. Os eventos dos calend\xE1rios n\xE3o mudam (est\xE3o no .zip, para importar se precisar). Antes, o app guarda uma c\xF3pia do que existe hoje.`,label:"Restaurar",run:async()=>{this._closeSheet();try{await this.api.restoreBackup(e.name),this._showToast("Backup restaurado")}catch(t){this._showToast(t.message)}}})}_confirmReset(){this._openSheet("confirm",{title:"Come\xE7ar do zero?",text:"Apaga tudo, menos as configura\xE7\xF5es: os compromissos, rotinas, rem\xE9dios e contas dos calend\xE1rios ligados aqui, as marca\xE7\xF5es e o placar. Antes, o app guarda uma c\xF3pia em Vers\xF5es anteriores; restaurar traz os eventos de volta.",label:"Apagar tudo",danger:!0,run:async()=>{this._closeSheet();try{await this.api.resetData(),this._haptic("success"),this._showToast("Pronto: come\xE7ou do zero")}catch(e){this._showToast(`N\xE3o consegui apagar. ${e.message}`)}}})}async _openVersions(){this._openSheet("versions",{list:null,error:null});try{let e=await this.api.versions();this._sheet==="versions"&&this._setForm({list:e})}catch(e){this._sheet==="versions"&&this._setForm({error:e.message})}}_confirmRestoreVersion(e){this._openSheet("confirm",{title:"Restaurar esta vers\xE3o?",text:`Os dados do app voltam a ser os de ${this._dateTime(e.when)}.${e.events?` ${j(e.events,"evento volta","eventos voltam")} aos calend\xE1rios.`:""} Antes, o app guarda uma c\xF3pia do que existe hoje.`,label:"Restaurar",run:async()=>{this._closeSheet();try{await this.api.restoreVersion(e.name),this._showToast("Vers\xE3o restaurada")}catch(t){this._showToast(t.message)}}})}_renderVersions(){let e=this._form;return l`
        ${this._sheetHead("Vers\xF5es anteriores")}
        ${e.error?l`<div class="imp-error">${De("circle-alert")}<span>${e.error}</span></div>`:e.list==null?l`<div class="imp-loading"><span class="spin">${De("loader-circle")}</span><span>Carregando…</span></div>`:e.list.length?l`<div class="data-list">
                  ${e.list.map(t=>l`<div class="data-item"><div><b>${this._dateTime(t.when)}</b><span>${j(t.calendars,"agenda","agendas")} · ${j(t.points,"ponto","pontos")}${t.events?l` · ${j(t.events,"evento","eventos")}`:m} · ${kc[t.reason]||"autom\xE1tica"}</span></div>
                      <button class="btn outline sm" @click=${()=>this._confirmRestoreVersion(t)}>${De("archive-restore")}Restaurar</button></div>`)}
                </div>`:l`<p class="sheet-note top">Ainda não há versões anteriores. Elas aparecem depois das primeiras alterações.</p>`}
      `}_renderDataPanel(){let e=this._backups,t=this._writable(),a=(o,r,n,c)=>l`<li><div class="ot"><b>${De(c,"lbl-ic")}${o}</b><span>${r}</span></div>${n}</li>`,s=(o,r)=>l`<a class="btn outline sm" href=${this.api.dataUrl&&this.api.dataUrl(o)||"#"} download @click=${n=>this._exportData(o,n)}>${De("download")}${r}</a>`;return l`<div id="dados">
        <div class="panel">
          ${this._secHead("download","Exportar")}
          <ul class="opts">
            ${a("Eventos (CSV)","Abre no Excel e no Google Planilhas, com um evento por linha.",s("csv","Baixar CSV"),"sheet")}
            ${a("Agenda (.ics)","Os eventos dos calend\xE1rios que voc\xEA escolher, para abrir no Google Agenda, no Outlook ou no iPhone.",l`<button class="btn outline sm" @click=${()=>this._openExport()}>${De("calendar")}Escolher</button>`,"calendar")}
            ${a("Dados completos (JSON)","Os ajustes, modelos, marca\xE7\xF5es e pontos do app, para backup ou para outro sistema.",s("json","Baixar JSON"),"braces")}
            ${a("Tudo (ZIP)","Os dados do app, os eventos de cada calend\xE1rio em .ics e as planilhas de eventos e pontos num arquivo s\xF3.",s("zip","Baixar ZIP"),"archive")}
          </ul>
        </div>
        <div class="panel">
          ${this._secHead("archive","Backup na pasta share",l`Cópia completa em <code>share/cronologia</code>. Os backups do Home Assistant também incluem o CronologIA.`)}
          <div class="btn-row sec-actions two">
            <button class="btn primary sm" ?disabled=${this._busy==="backup"||e&&e.available===!1} @click=${()=>this._createBackup()}>${De("archive")}${this._busy==="backup"?"Criando\u2026":"Criar backup"}</button>
            <button class="btn outline sm" @click=${()=>this._openBackups()}>${De("archive-restore")}Ver backups</button>
          </div>
          ${e&&e.available===!1?l`<p class="data-note">A pasta share não está disponível para o app.</p>`:m}
        </div>
        <div class="panel" id="importar">
          ${this._secHead("upload","Importar","Um .zip ou .json exportado pelo CronologIA, ou os eventos de um .ics (um convite, outra agenda).")}
          <div class="btn-row sec-actions">
            <button class="btn outline sm" @click=${()=>this._pickDataImport()}>${De("upload")}Escolher arquivo</button>
            <button class="btn outline sm" ?disabled=${!t.length} @click=${()=>this._openImport("ics")}>${De("calendar-plus")}Escolher .ics</button>
          </div>
        </div>
        <div class="panel">
          ${this._secHead("archive-restore","Vers\xF5es anteriores","Uma c\xF3pia a cada 10 minutos de uso e antes de importar, restaurar ou come\xE7ar do zero. Ficam as 3 mais recentes.")}
          <div class="btn-row sec-actions"><button class="btn outline sm" @click=${()=>this._openVersions()}>${De("archive-restore")}Ver versões</button></div>
        </div>
        <div class="panel">
          ${this._secHead("database","Onde ficam os dados",l`Os eventos ficam nos calendários; os ajustes do app, em <code>/data/cronologia.json</code>, no backup do Home Assistant.`)}
        </div>
        <div class="panel" id="zerar">
          ${this._secHead("trash","Come\xE7ar do zero","Apaga tudo, menos as configura\xE7\xF5es: os eventos dos calend\xE1rios ligados aqui, as marca\xE7\xF5es e o placar. Uma c\xF3pia fica em Vers\xF5es anteriores, e restaurar traz os eventos de volta.")}
          <div class="btn-row sec-actions"><button class="btn danger sm" @click=${()=>this._confirmReset()}>${De("trash")}Apagar tudo</button></div>
        </div>
        <input id="cr-data-import" class="sr" type="file" accept=".zip,.json,application/zip,application/json" tabindex="-1" aria-hidden="true" @change=${o=>this._onDataImport(o)} />
      </div>`}};var sn="https://github.com/diegozapella63",Ac=[["CronologIA","cronologia-ha","calendar-days","Agenda da fam\xEDlia, rem\xE9dios, rotinas e placar."],["ResolvIA","resolvia-ha","list-checks","Listas de tarefas com prazos, pontos e repeti\xE7\xE3o."],["GerencIA","gerencia-ha","wallet","Finan\xE7as da casa: caixa, cart\xF5es e investimentos."],["InventarIA","inventario-ha","package","Invent\xE1rio da casa: c\xF4modos, itens e valores."],["EconomIA","economia-ha","receipt","Lista de compras com o melhor pre\xE7o perto de casa."],["MemorIA","memoria-ha","book-open","Cadernos de anota\xE7\xE3o que abrem na hora certa."],["OdisseIA","odisseia","clapperboard","Filmes, s\xE9ries e jogos: o que ver, jogar e onde."],["CorrerIA","correria-ha","message-circle","Pergunte e pe\xE7a a qualquer app, no chat ou no WhatsApp."]],Et=i=>l`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.info)}</svg>`,Sc=i=>l`<span class="ab-wm">${i.slice(0,-2)}<span>${i.slice(-2)}</span></span>`,on=(i,e,t)=>l`<a class=${t} href=${i} target="_blank" rel="noopener">${e}</a>`;function rn({app:i,version:e}){return l`<div class="about">
    <div class="about-hero">
      <span class="ab-mark" aria-hidden="true">${Et("zap")}</span>
      <h2 class="ab-name">Correr<span>IA</span> Code</h2>
      <p class="ab-what">desenvolvimento de softwares</p>
      <p class="ab-tag">Feito na correria, rodado pela IA.</p>
    </div>

    <div class="panel about-why">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${Et("hourglass")}</span><h2>Por que CorrerIA?</h2></div>
      <p>Porque eu sou um programador sem tempo: vivo na correria. Então eu uso a IA para rodar tudo isso aqui. Ela escreve, testa e publica; eu dou as ideias e reclamo dos botões tortos.</p>
    </div>

    <div class="panel">
      <div class="mais-head"><span class="mais-ic" aria-hidden="true">${Et("layers")}</span><h2>Os apps</h2></div>
      <ul class="about-apps" aria-label="Os apps">
        ${Ac.map(([t,a,s,o])=>l`<li>
            ${on(`${sn}/${a}`,l`<span class="mais-ic" aria-hidden="true">${Et(s)}</span>
                <span class="mb"><b class="ab-app">${Sc(t)}${t===i?l`<em class="ab-here">Este app · v${e}</em>`:""}</b><span>${o}</span></span>
                ${Et("external-link")}`,`ab-row${t===i?" here":""}`)}
          </li>`)}
      </ul>
    </div>

    ${on(sn,l`${Et("external-link")}Meu GitHub`,"btn primary ab-github")}
  </div>`}var nn=Re`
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
  @media (hover: hover) {
    .ab-row:hover b {
      color: var(--rv-accent-ink);
    }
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
`;var Dc=":scope > .flabel, :scope > .flabel-row > .flabel";var Za=i=>(i||"").replace(/\s+/g," ").trim(),Mc="small, .pick-sub, .sub, .imp-sub, .badge, .count",Ga=i=>Za([...i.childNodes].filter(e=>e.nodeType===3||e.nodeType===1&&!e.matches(Mc)).map(e=>e.textContent).join(" "));function Cc(i){let e=n=>n.closest(".field")===i&&!n.closest(".flabel, .flabel-row"),t=[...i.querySelectorAll(".eq-sel .eq-tx > b")].filter(e).map(Ga).filter(Boolean);if(t.length)return t.length===1?t[0]:i.getAttribute("data-varios")||"V\xE1rios equipamentos";let a=[...i.querySelectorAll("input[type='checkbox']")].filter(n=>e(n)&&n.checked).map(n=>n.getAttribute("aria-label")||Ga(n.closest(".row, li, label")||n)),s=[...i.querySelectorAll(".on, .sel, [aria-pressed='true'], [aria-checked='true'], [aria-selected='true']")].filter(n=>e(n)&&n.matches("button, [role='radio'], [role='checkbox'], [role='option'], .pick, .pk, .chip, .swatch, .sw")).map(n=>Ga(n)||n.getAttribute("title")||n.getAttribute("aria-label")||"").concat([...i.querySelectorAll(".time-chip")].filter(e).map(Ga)).concat(a).filter(Boolean);if(s.length)return[...new Set(s)].join(", ");let o=[...i.querySelectorAll("textarea, input:not([type='checkbox']):not([type='radio']):not([type='file']):not([type='hidden']):not([type='range']), select")].filter(e).map(n=>n.tagName==="SELECT"?(n.selectedOptions[0]||{}).textContent:(n.value||"").split(`
`)[0]).map(Za).filter(Boolean);return o.length?o.join(" "):[...i.querySelectorAll(".pickf .pf-v")].filter(e).map(n=>Za(n.textContent)).filter(n=>n&&!/^--/.test(n)).join(" at\xE9 ")||i.getAttribute("data-vazio")||""}var Ec=/^(notas?|observaç|lista|cor\b|fotos?|descriç|data|hora|dose|frequência|zona|duraç|pessoa|repetiç|categoria|opç)/i;function Tc(i){let e=Za(i);return/^categoria/i.test(e)?"Sem categoria":/^quem\b/i.test(e)?"Ningu\xE9m":Ec.test(e)?"Nenhuma":"Nenhum"}function ln(i){if(!(!i||!i.querySelectorAll))for(let e of i.querySelectorAll(".sheet .field.dobravel")){let t=e.querySelector(Dc);if(!t)continue;let a=t.querySelector(".fl-val")?"":Cc(e)||Tc(t.textContent),s=a.length>48?a.slice(0,47)+"\u2026":a;s?t.getAttribute("data-val")!==s&&t.setAttribute("data-val",s):t.hasAttribute("data-val")&&t.removeAttribute("data-val")}}var cn="cronologia.theme",dn="cronologia.mode",Ys={CREATE:1,DELETE:2,UPDATE:4},Ws=(i,e)=>(Number(i)&e)===e,nt=48,zc=1100,es=(()=>{try{return typeof location<"u"&&new URLSearchParams(location.search).has("painel")}catch{return!1}})(),xt=(()=>{try{return es&&new URLSearchParams(location.search).has("conversa")}catch{return!1}})(),Oc={local_calendar:{label:"Calend\xE1rio local",icon:"calendar"},google:{label:"Google Agenda",icon:"calendar-days"},caldav:{label:"CalDAV",icon:"server"},ms365_calendar:{label:"Outlook (Microsoft 365)",icon:"briefcase"},o365:{label:"Outlook (Office 365)",icon:"briefcase"},remote_calendar:{label:"Calend\xE1rio remoto (.ics)",icon:"link"},ics_calendar:{label:"Calend\xE1rio .ics",icon:"link"},holiday:{label:"Feriados",icon:"party-popper"},workday:{label:"Dias \xFAteis",icon:"briefcase"},todo:{label:"Tarefas",icon:"list-checks"}},qc=i=>Oc[i]||{label:i?ce(i.replace(/_/g," ")):"Outros",icon:"calendar"},A=(i,e="")=>l`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${re(K[i]||K.calendar)}</svg>`,pn={Hoje:"clock-3",Agora:"clock-3",Recompensas:"trophy",Rotinas:"repeat",Mais:"ellipsis",Calend\u00E1rios:"layers",Avisos:"bell-ring",F\u00E9rias:"plane",Configura\u00E7\u00F5es:"sliders-horizontal",Sobre:"info"},Pc=(i="")=>/^Apagar/.test(i)?"trash":/^Mudar|^Editar/.test(i)?"pencil":/^Adicionar|^Novo|^Nova/.test(i)?"plus":/^Prêmio/.test(i)?"gift":/^Extrato|^Pontos/.test(i)?"trophy":/^Versões/.test(i)?"archive-restore":/^Backups/.test(i)?"archive":/^Trazer|^Revisar/.test(i)?"list-checks":/^Quem fez/.test(i)?"users":/^Feito em parte/.test(i)?"circle-pause":/^Qualquer hora/.test(i)?"clock":/^Personalizar/.test(i)?"sliders-horizontal":/Outlook|^Exportar/.test(i)?"external-link":/^Ordem/.test(i)?"layers":/calendário/i.test(i)?"calendar-days":/^Manutenção/.test(i)?"wrench":/^Lendo/.test(i)?"scan-text":/^Falar|disse/.test(i)?"mic":/^Colar/.test(i)?"clipboard-paste":/^Tarefa/.test(i)?"list-checks":/^Conversa/.test(i)?"message-circle":"calendar",Fc=[[/^Tipo/,"layout-grid"],[/^Cor do dia/,"calendar"],[/^Cor/,"palette"],[/^Usar IA|^IA usada|Trazer de mensagem/,"sparkles"],[/CorrerIA/,"zap"],[/sensores/i,"activity"],[/Trechos no Agora/,"notebook-pen"],[/^Fala/,"mic"],[/^Usar a integração/,"blocks"],[/^Mostrar n[oa] (calendário|agenda)/,"calendar-check"],[/^Mostrar na tela inicial/,"smartphone"],[/Tarefas|^Lista|^Tarefa/,"list-checks"],[/^Local e notas|^Local|^Onde$/,"map-pin"],[/^De férias/,"plane"],[/recompensas|^Marcar|pontos|^Pontos|placar|ganha|^Quantos pontos/i,"trophy"],[/^Se .* vencer/,"crown"],[/^Resultado|^Lembrete|^Avisar|^Aviso/,"bell"],[/^Pessoas|^Quem|^De quem|participa/,"users"],[/^Para conversar/,"message-circle"],[/^Para ler fotos/,"scan-text"],[/^Voltar para a folha/,"hourglass"],[/^Calendário|^Adicionar em|^Onde guardar/,"calendar-days"],[/^Notas|^Observações|^O que foi feito/,"notebook-pen"],[/^Título|^Nome|^O que foi/,"pencil"],[/^Quando/,"calendar-clock"],[/^Horário/,"clock"],[/^Até|^Período/,"calendar-range"],[/^Repet|^A cada/,"repeat"],[/^Dose/,"pill"],[/^Valor/,"wallet"],[/^Categoria/,"layers"],[/^Caminho/,"smartphone"],[/^Mensagem/,"message-square-text"],[/^Cômodo/,"door-open"],[/^Equipamento|^Bem/,"package"],[/^Calendários/,"layers"]],Ic=i=>(Fc.find(([e])=>e.test(i))||[0,"circle-check"])[1],Rc=(i,e)=>{let t=document.createElement("template");return t.innerHTML=`<svg class="i ${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${K[i]||K.calendar}</svg>`,t.content.firstChild},hn="cronologia-fechadas",un="cronologia-campos",xn=".mais-head, .meds-head, .bills-head, .chores-head, .prize-head, .sec-head",mn=i=>{if(!i)return"";let e=i.firstElementChild&&i.firstElementChild.matches(xn)?i.firstElementChild:null,t=e&&(e.querySelector("h2, .overline")||e);return i.id||i.dataset&&i.dataset.card||(t?t.textContent.trim():"")},fn=i=>{let e=i&&i.querySelector(":scope > .flabel, :scope > .flabel-row > .flabel");return e?e.textContent.trim().replace(/\s*[(·].*$/,"").replace(/s$/,""):""},gn=i=>{try{return new Set(JSON.parse(localStorage.getItem(i)||"[]"))}catch{return new Set}},Nc=(i,e)=>{try{localStorage.setItem(i,JSON.stringify([...e]))}catch{}},Xa={get(i,e){try{let t=localStorage.getItem(i);return t==null?e:JSON.parse(t)}catch{return e}},set(i,e){try{localStorage.setItem(i,JSON.stringify(e))}catch{}}},Qs=(i,e,t,a,s)=>wt`<line class=${s} x1=${i} y1=${e} x2=${t} y2=${a}></line>`,vn=(i,e)=>wt`<path class=${e} d=${i}></path>`,Lc=i=>i.allDay?"Dia todo":`${U(i.start)} \u2013 ${U(i.end)}`,jc=i=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i)}`,Ks=class extends fi(hi(ci(en(Mr(an(Hr(Ir(qr(hr(je)))))))))){static properties={_busca:{state:!0},_sair:{state:!0},_csel:{state:!0},_desk:{state:!0},_wide:{state:!0},_full:{state:!0},_conv:{state:!0},_quadro:{state:!0},_blocos:{state:!0},_pedido:{state:!0},_pnBusca:{state:!0},api:{attribute:!1},env:{attribute:!1},_ready:{state:!0},_bootError:{state:!0},_online:{state:!0},_path:{state:!0},_sheet:{state:!0},_form:{state:!0},_falta:{state:!0},_toast:{state:!0},_theme:{state:!0},_dark:{state:!0},_now:{state:!0},_cursor:{state:!0},_mode:{state:!0},_query:{state:!0},_cam:{state:!0},_ver:{state:!0},_home:{state:!0}};static styles=[Ci,Ei,Ti,nn,ye(Yo),ye(Xo),ye(ii),ye(Ko),ye(br),Br,tn,ye(li),ye(pi),ye(mi)];constructor(){super(),this._busca={},this.api=null,this.env=null,this._ready=!1,this._bootError=null,this._online=!0,this._path=Gt(history.state&&history.state.rvPath||""),history.state&&history.state.rvPath!=null&&history.state.rvPath!==this._path&&history.replaceState({...history.state,rvPath:this._path},"");let e=_r();if(e){this._path=e,history.replaceState({...history.state||{},rvDepth:0,rvPath:e},"");let t=$r();t&&(this._catQ=t)}this._sheet=null,this._form=null,this._toast=null,this._theme=Xa.get(cn,"auto"),this._dark=!1,this._now=Date.now(),this._cursor=W(new Date),this._mode=Xa.get(dn,"mes"),this._query="",this._cam=null,this._ver=0,this._home=null,this._states={},this._entities={},this._devices={},this._prefs={calendars:{},app:{}},this._ai={ready:!1,images:!1,entities:[]},this._aiAt=0,this._user={name:""},this._version="",this._showAllDay=!1,this._scrollWeek=!0,this._onPopState=this._onPopState.bind(this),this._onVisible=this._onVisible.bind(this),this._mql=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null,this._onScheme=()=>this._syncDark(),this._deskMq=window.matchMedia?window.matchMedia("(min-width: 1000px)"):null,this._desk=!!(this._deskMq&&this._deskMq.matches),this._onDesk=()=>this._desk=!!this._deskMq.matches,this._embed=es,this._conv=null,this._embedChat=xt,this._quadro=null,this._blocos=void 0,this._placarDito=void 0,this._pedido=null,this._pedidoFim=0,this._onSlotResize=()=>this._tellChatSlot&&this._tellChatSlot(),this._onParentMsg=t=>{if(!xt||t.origin!==location.origin||t.source!==window.parent)return;t.data&&typeof t.data=="object"&&"quadro"in t.data&&(this._quadro=ta(t.data.quadro)),t.data&&typeof t.data=="object"&&"blocos"in t.data&&!("painel"in t.data)&&(this._blocos=Zr(t.data.blocos)),t.data&&typeof t.data=="object"&&"pedido"in t.data&&!("painel"in t.data)&&this._setPedido(Xr(t.data.pedido));let a=t.data&&t.data.conversa;if(!a||typeof a!="object")return;let s={aberta:!!a.aberta,novidade:!!a.novidade,pedir:!!a.pedir};(!this._conv||this._conv.aberta!==s.aberta||this._conv.novidade!==s.novidade||this._conv.pedir!==s.pedir)&&(this._conv=s)},this._full=es,this._wideMq=window.matchMedia?window.matchMedia(`(min-width: ${zc}px)`):null,this._wide=!!(this._wideMq&&this._wideMq.matches),this._onWide=()=>{this._wide=!!this._wideMq.matches,!this._wide&&this._full&&!this._embed&&this._setFull(!1)},this._onFsChange=()=>{let t=this._fsDoc;t&&t.fullscreenElement?this._fsOn=!0:this._fsOn&&(this._fsOn=!1,this._full&&this._setFull(!1))}}connectedCallback(){super.connectedCallback(),Si(),window.addEventListener("popstate",this._onPopState),window.addEventListener("keydown",this._onKey),window.addEventListener("message",this._onParentMsg),window.addEventListener("resize",this._onSlotResize),xt&&this._tellParent("pronto",{blocos:9,placar:this._placarAqui(),tem:this._fixosTem()}),es||(this._stopHaPath=yr(e=>{if(e==="/buscar")return this._toSearch();let t=kr(e)||{path:Gt(e),room:""};t.room&&(this._catQ=t.room),t.path!==this._path?this._go(t.path):this.requestUpdate()})),document.addEventListener("visibilitychange",this._onVisible),this._mql&&this._mql.addEventListener&&this._mql.addEventListener("change",this._onScheme),this._deskMq&&this._deskMq.addEventListener&&this._deskMq.addEventListener("change",this._onDesk),this._wideMq&&this._wideMq.addEventListener&&this._wideMq.addEventListener("change",this._onWide),this._tick=setInterval(()=>this._now=Date.now(),3e4),this._themeTimer=setInterval(()=>this._syncDark(),3e3),this._syncDark(),this.api&&!this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stopHaPath&&this._stopHaPath(),window.removeEventListener("popstate",this._onPopState),window.removeEventListener("keydown",this._onKey),window.removeEventListener("message",this._onParentMsg),window.removeEventListener("resize",this._onSlotResize),document.removeEventListener("visibilitychange",this._onVisible),this._mql&&this._mql.removeEventListener&&this._mql.removeEventListener("change",this._onScheme),this._deskMq&&this._deskMq.removeEventListener&&this._deskMq.removeEventListener("change",this._onDesk),this._wideMq&&this._wideMq.removeEventListener&&this._wideMq.removeEventListener("change",this._onWide),this._fsDoc&&this._fsDoc.removeEventListener("fullscreenchange",this._onFsChange),clearInterval(this._tick),clearInterval(this._themeTimer),clearTimeout(this._toastTimer),clearTimeout(this._memoBack),this._stopStream(),this._store&&this._store.dispose()}willUpdate(e){e.has("api")&&this.api&&!this._started&&this.isConnected&&this._start()}_tellParent(e,t={}){try{window.parent.postMessage({painel:e,...t},location.origin)}catch{}}_toggleChatKey(){return xt?(this._tellParent("conversa"),!0):this._sheet==="chat"?(this._closeSheet(),!0):this._sheet||!this._aiOn()||!(this._ai&&this._ai.ready)?!1:(this._openChat(),!0)}_onKey=e=>{if(e.ctrlKey&&!e.altKey&&!e.metaKey&&(e.code==="Space"||e.key===" ")){this._toggleChatKey()&&e.preventDefault();return}if(e.key==="Escape"&&this._full&&!this._embed&&!this._sheet&&!this._cam){let a=e.composedPath&&e.composedPath()[0]||e.target;a&&a.closest&&a.closest(".sheet")||this._setFull(!1);return}if((e.key==="ArrowRight"||e.key==="ArrowLeft")&&this._fullOn()&&!this._sheet&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){let a=e.composedPath&&e.composedPath()[0]||e.target;if(a&&a.closest&&a.closest("input, textarea, select, [contenteditable]"))return;this._memoStep(e.key==="ArrowRight"?1:-1)&&e.preventDefault();return}if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||this._sheet||this._fullOn())return;let t=e.composedPath&&e.composedPath()[0]||e.target;t&&t.closest&&t.closest("input, textarea, select, [contenteditable]")||(e.preventDefault(),this._toSearch())};_toSearch(e=null){e!=null&&(this._query=e),this._focusSearch=!0,this._mode="lista",this._view().name!=="calendar"?this._go("/calendario"):this.requestUpdate()}_markTabs(){let e=this.renderRoot&&this.renderRoot.querySelector(".tabs-wrap > .more-tabs");if(e&&(e.parentElement.classList.toggle("tem-esq",e.scrollLeft>2),e.parentElement.classList.toggle("tem-dir",e.scrollLeft+e.clientWidth<e.scrollWidth-2),window.ResizeObserver&&(!this._tabsRo||this._tabsRo.t!==e))){this._tabsRo&&this._tabsRo.ro.disconnect();let t=new ResizeObserver(()=>this._markTabs());t.observe(e),e.querySelectorAll("button").forEach(a=>t.observe(a)),this._tabsRo={t:e,ro:t}}}_labelIcons(){let e=this.renderRoot;if(!(!e||!e.querySelectorAll))for(let t of e.querySelectorAll(".flabel, .row .grow > .label")){if(t.querySelector(":scope > svg")||t.closest(".row:has(> .tile), .now-cards"))continue;let a=t.textContent.trim();a&&t.prepend(Rc(Ic(a),"lbl-ic"))}}_applyFolds(){let e=this.renderRoot;if(!(!e||!e.querySelectorAll)){this._fechadas=this._fechadas||gn(hn),this._camposFechados=this._camposFechados||gn(un);for(let t of e.querySelectorAll(".panel")){let a=t.firstElementChild;if(!a||!a.matches(xn)||a.matches(".chores-head.sub"))continue;a.classList.add("fold-head");let s=mn(t);if(!s)continue;let o=this._fechadas.has(s);t.classList.add("dobra"),t.classList.toggle("fechada",o),a.setAttribute("role","button"),a.setAttribute("tabindex","-1"),a.setAttribute("aria-expanded",o?"false":"true")}for(let t of e.querySelectorAll(".sheet .field")){let a=t.querySelector(":scope > .flabel-row"),s=a||t.querySelector(":scope > .flabel");if(!s||a&&!a.querySelector(":scope > .flabel")||t.parentElement&&t.parentElement.closest(".field")||t.querySelector(":scope > .ev-title-input"))continue;let o=fn(t);if(!o)continue;let r=this._camposFechados.has(o);t.classList.add("dobravel"),t.classList.toggle("shut",r),s.setAttribute("role","button"),s.setAttribute("tabindex","-1"),s.setAttribute("aria-expanded",r?"false":"true")}this._fieldVals()}}_fieldVals(){ln(this.renderRoot)}_toggleFold(e,t){let a=t?fn(e.parentElement):mn(e.parentElement);if(!a)return;let s=t?this._camposFechados:this._fechadas;s.has(a)?s.delete(a):s.add(a),Nc(t?un:hn,s),this._applyFolds()}firstUpdated(){window.tecladoComputador({raiz:()=>this.renderRoot,janelas:".sheet, .sair-caixa",adicionar:".tab.fab"}),window.dobrarTudo.observar(this.renderRoot,{janelas:[{janela:".sheet",cabeca:".sheet-head",cabecas:".field.dobravel > [aria-expanded]"}]}),this.renderRoot.addEventListener("dobrartudo-todas",t=>{this._cfgTodas=!!t.detail.liga,this.requestUpdate(),t.detail.espera=this.updateComplete}),window.abaNova.ligar(this.renderRoot);let e=t=>{if(!t.target.closest)return null;let a=t.target.closest("button, a, input, select, textarea, label:not(.flabel):not(.field)"),s=t.target.closest(".panel.dobra > .fold-head");if(s)return a?null:[s,!1];let o=t.target.closest(".sheet .field.dobravel > .flabel, .sheet .field.dobravel > .flabel-row");return o&&!(a&&o.contains(a))?[o,!0]:null};this.renderRoot.addEventListener("click",t=>{let a=e(t);a&&(a[1]&&t.preventDefault(),this._toggleFold(a[0],a[1]))}),this.renderRoot.addEventListener("keydown",t=>{if(t.key!=="Enter"&&t.key!==" ")return;let a=e(t);a&&(t.preventDefault(),this._toggleFold(a[0],a[1]))})}updated(e){if(this.toggleAttribute("dark",this._dark),this._buscaConfig(),this._overSync(),this.toggleAttribute("full",this._fullOn()),this._embedChat&&requestAnimationFrame(()=>this._tellChatSlot()),this._embedChat&&this._started){let t=this._placarAqui();t!==this._placarDito&&(this._placarDito=t,this._tellParent("placar",{tem:t}));let a=JSON.stringify(this._fixosTem());a!==this._fixosDito&&(this._fixosDito=a,this._tellParent("fixos",{tem:this._fixosTem()}))}if(this._full&&!this._embed&&this._ready&&this._shownView().name!=="now"&&this._setFull(!1,!0),this._markTabs(),this._labelIcons(),this._applyFolds(),requestAnimationFrame(()=>this._fieldVals()),this._chatAfterRender(),this._memoriaTick(),this._focusSearch){let t=this.renderRoot.querySelector("input[data-q='buscar']");if(t){this._focusSearch=!1,t.focus({preventScroll:!0});try{t.setSelectionRange(t.value.length,t.value.length)}catch{}}}if(this._scrollWeek){let t=this.renderRoot.querySelector(".tgrid-scroll");if(t){this._scrollWeek=!1;let a=new Date,s=this._view().name==="calendar"&&xe(this._cursor,a)?Math.max(0,a.getHours()-1):7;t.scrollTop=s*nt}}if(e.has("_path")&&this._view().name==="more"){let t=this.renderRoot.querySelector(".more-tabs"),a=t&&t.querySelector("button.on");if(a){let o=a.offsetLeft,r=o+a.offsetWidth;o<t.scrollLeft?t.scrollLeft=o-8:r>t.scrollLeft+t.clientWidth&&(t.scrollLeft=r-t.clientWidth+8)}let s=this._view().tab;s==="integracoes"&&(this._refreshAi(!1),this._loadUsage(),this._memoriaOn()&&this._loadMemoria(!0)),s==="dados"&&this._loadBackups()}}_onVisible(){document.visibilityState==="visible"&&(this._now=Date.now(),this._syncDark())}_syncDark(){let e=this._theme==="dark"?!0:this._theme==="light"?!1:qi();e!==this._dark&&(this._dark=e)}_setTheme(e){this._theme=e,Xa.set(cn,e),this._syncDark()}async _start(){this._started=!0,this._store=new Fa(this.api,()=>this._ver++),this.api.onStatus(e=>this._online=e),this.api.onReconnect(()=>this._boot(!0)),await this._boot(!1),this.api.subscribeCalendars(e=>this._onCalendar(e)).catch(()=>{}),this.api.subscribePrefs(e=>this._setPrefs(e)).catch(()=>{}),this.api.subscribeHome&&this.api.subscribeHome(e=>{let t=e&&e.test;t&&this._home&&t.at!==this._testSeen&&Date.now()-t.at<12e4&&(this._haptic("success"),this._showToast(`${t.person?`${t.person}: o`:"O"} bot\xE3o ${t.action==="tomei"?"Tomei":"Adiar"} chegou ao app`)),this._testSeen=t&&t.at,this._home=e}).catch(()=>{})}async _boot(e){try{let t=await this.api.bootstrap();this._version=t.version||"",this._atalho=t.atalho||null,this._user=t.user||{name:""},this._ai=t.ai||this._ai,this._aiAt=Date.now(),this._loadVoice(),this._states=t.states||{},this._entities=t.entities||{},this._devices=t.devices||{},this._prefs=t.prefs||{calendars:{},app:{}},this._ready=!0,this._bootError=null,this._syncStore(),e&&this._store.reloadAll()}catch(t){this._ready||(this._bootError=t.message||String(t)),e||setTimeout(()=>this._boot(!1),3e3)}}_onCalendar(e){let t={...this._states},a=e.entity_id in t;e.new_state?t[e.entity_id]=e.new_state:delete t[e.entity_id],this._states=t,(!a||!e.new_state)&&this.api.registry().then(s=>{this._entities=s.entities||{},this._devices=s.devices||{},this.requestUpdate()}).catch(()=>{}),this._syncStore(),this.requestUpdate()}_setPrefs(e){e&&(this._prefs={calendars:e.calendars||{},app:e.app||{}},this._syncStore(),this.requestUpdate())}_syncStore(){this._store&&this._store.setCalendars(this._cals().filter(e=>!e.hidden).map(e=>e.id))}_app(e,t){let a=this._prefs.app?this._prefs.app[e]:void 0;return a===void 0?t:a}_accentDaily(){return this._app("accent_daily",!0)!==!1}_accent(){return this._accentDaily()?Jo(Qe,new Date(this._now||Date.now())):Lt(this._app("accent","turquesa"))||me("turquesa")}_cals(){if(this._calsCache&&this._calsCache.states===this._states&&this._calsCache.prefs===this._prefs&&this._calsCache.entities===this._entities)return this._calsCache.list;let e=Object.keys(this._states).map(a=>{let s=this._states[a],o=this._entities[a]||{},r=o.device_id?this._devices[o.device_id]:null,n=qc(o.platform),c=s.attributes&&s.attributes.friendly_name||a;return{id:a,st:s,reg:o,dev:r,plat:n,orig:c}});e.sort((a,s)=>a.plat.label.localeCompare(s.plat.label,"pt-BR")||a.orig.localeCompare(s.orig,"pt-BR"));let t=e.map(({id:a,st:s,reg:o,dev:r,plat:n,orig:c},d)=>{let p=(this._prefs.calendars||{})[a]||{},h=Number(s.attributes&&s.attributes.supported_features)||0;return{id:a,name:p.name||c,origName:c,group:n.label,icon:n.icon,device:r?r.name_by_user||r.name:null,color:Lt(p.color)||To(d),colorId:p.color||null,hidden:!!p.hidden,features:h,canCreate:Ws(h,Ys.CREATE),canUpdate:Ws(h,Ys.UPDATE),canDelete:Ws(h,Ys.DELETE),unavailable:s.state==="unavailable"}});return this._calsCache={states:this._states,prefs:this._prefs,entities:this._entities,list:t},t}_cal(e){return this._cals().find(t=>t.id===e)}_visible(){return this._cals().filter(e=>!e.hidden)}_writable(){return this._cals().filter(e=>e.canCreate&&!e.unavailable)}_peopleCals(e=this._writable()){let t=this._app("people",null)||{},a=e.map(o=>({id:o.id,name:o.name})),s=[];for(let o of this._ix&&this._ix().people||[]){if(o.pet)continue;let r=qa(o.name,t,a);r&&!s.some(n=>n.cal===r.id)&&s.push({name:o.name,cal:r.id,auto:r.auto})}return s}_defaultCal(){let e=this._writable(),t=this._app("default_calendar",null),a=e.filter(o=>!o.hidden),s=a.find(o=>o.canUpdate&&o.canDelete)||a.find(o=>o.canDelete)||a[0];return(e.find(o=>o.id===t)||s||e[0]||{}).id||null}_events(e,t){this._store.ensure(e,t);let a=this._store.query(e,t),s=this._away();s&&(a=[...a.filter(d=>!(d.kind&&(d.kind.kind==="rotina"||d.kind.kind==="manutencao")&&this._awayDay(d.start))),...this._awayBack(s,e,t)]);let o=new Set(a.filter(d=>this._afterDoneOn(d)===L(d.start)).map(d=>`${d.cal}|${d.summary}|${L(d.start)}`)),r=this._movedDoneEvents(e,t).filter(d=>!o.has(`${d.cal}|${d.summary}|${L(d.start)}`)),n=this._afterDueEvents(e,t,(d,p)=>this._store.query(d,p)),c=[...this._gerenciaEvents(e,t),...this._todoEvents(e,t),...r,...n];return c.length?[...a,...c].sort((d,p)=>d.start-p.start||Number(p.allDay)-Number(d.allDay)||d.summary.localeCompare(p.summary,"pt-BR")):a}_awayBack(e,t,a){let s=F(I(e.to),1);if(!(s<a&&F(s,1)>t))return[];let o=I(e.from);this._store.ensure(o,s);let r=n=>n.kind&&!n.rrule&&(n.kind.kind==="rotina"&&n.kind.after||n.kind.kind==="manutencao");return this._store.query(o,s).filter(n=>r(n)&&this._awayDay(n.start)).map(n=>{let c=n.allDay?s:new Date(s.getFullYear(),s.getMonth(),s.getDate(),n.start.getHours(),n.start.getMinutes());return{...n,start:c,end:n.allDay?F(s,1):new Date(c.getTime()+Math.max(0,n.end-n.start)),awayBack:!0}})}_away(){let e=this._app("away",null);return e&&e.from&&e.to?e:null}_awayDay(e){let t=this._away(),a=L(e);return!!(t&&a>=t.from&&a<=t.to)}_awayNow(){return this._awayDay(new Date(this._now))}_renderAwayBanner(){let e=this._away(),t=new Date(this._now);if(!e||e.to<L(t))return m;let a=this._awayNow(),s=I(e.from),o=I(e.to),r=ae(o,s)+1,n=ae(W(t),s)+1,c=p=>ne(p,t,{long:!1,cap:!1}),d=a?n>=r?"\xDAltimo dia":`Dia ${n} de ${r}`:`${j(r,"dia","dias")}, at\xE9 ${c(o)}`;return l`<div class="away-card ${a?"on":"ahead"}" role="status">
      <div class="aw-top">
        <span class="aw-ic" aria-hidden="true">${A("plane")}</span>
        <span class="aw-tx">
          <span class="aw-over">${a?"De f\xE9rias":"F\xE9rias marcadas"}</span>
          <b class="aw-title">${a?`at\xE9 ${c(o)}`:`a partir de ${c(s)}`}</b>
          <small>${d}</small>
        </span>
      </div>
      ${a?l`<div class="aw-bar" role="progressbar" aria-valuemin="1" aria-valuemax=${r} aria-valuenow=${Math.min(n,r)} aria-label="Dia ${Math.min(n,r)} de ${r}"><span style="width:${Math.round(Math.min(n,r)/r*100)}%"></span></div>`:m}
      <div class="aw-chips">
        <span class="aw-chip">${A("circle-pause")}Rotinas, tarefas e manutenção pausadas</span>
      </div>
      <button class="text-btn aw-end" @click=${()=>this._saveAppPrefs({away:null})}>${A("x")}${a?"Encerrar f\xE9rias":"Cancelar f\xE9rias"}</button>
    </div>`}async _saveCalPrefs(e,t){try{this._setPrefs(await this.api.setCalendarPrefs(e,t))}catch(a){this._showToast(`N\xE3o consegui salvar: ${a.message}`)}}async _saveAppPrefs(e){try{this._setPrefs(await this.api.setAppPrefs(e))}catch(t){this._showToast(`N\xE3o consegui salvar: ${t.message}`)}}_view(){return Va(this._path)}async _go(e,t=!1){e=Gt(e),this._part=1,this._sheet&&this._closeSheet(),this._buscaSaiu(),this._popping&&await this._popping,history.state&&history.state.rvSel?await this._leaveSel():this._csel=null;let a=history.state||{},o={rvDepth:(a.rvDepth||0)+(t?0:1),rvPath:e},r=this._view();Ua(Va(e))&&(t?a.rvUp:r.name==="more"&&r.tab==="menu")&&(o.rvUp=!0),t?history.replaceState(o,""):history.pushState(o,""),this._path=e,e==="/calendario"&&(this._scrollWeek=!0);let n=this.renderRoot&&this.renderRoot.querySelector("main");n&&n.scrollTo({top:0,behavior:"instant"})}async _goMenu(){this._sheet&&await this._closeSheet(),history.state&&history.state.rvSel?await this._leaveSel():this._csel=null,history.state&&history.state.rvUp?await this._popEntry("rvUp"):await this._go("/mais",!0);let e=this.renderRoot&&this.renderRoot.querySelector("main");e&&e.scrollTo({top:0,behavior:"instant"})}_onSwipeStart(e){this._sw=this._sheet||this._cam||this._fullOn()?null:Di(e,".month")}_onSwipeEnd(e){let t=Mi(e,this._sw);if(this._sw=null,!t||this._sheet)return;if(Ua(this._view())){if(t>0)return;this._haptic("light"),this._goMenu().then(()=>Ts(this,"more",t));return}let a=[["now",""],["calendar","/calendario"],this._fourthTab(),["more","/mais"]],s=a.findIndex(([r])=>r===this._shownView().name),o=s+t;s<0||o<0||o>=a.length||(this._haptic("light"),this._goTab(a[o][1]),Ts(this,a[o][0],t))}async _goTab(e){let t=this._view();if(e==="/mais"&&t.name==="more"){if(Ua(t))return this._goMenu();let s=this.renderRoot.querySelector("main");s&&s.scrollTo({top:0});return}e!==""&&this._sheet&&await this._closeSheet(),e!==""&&history.state&&history.state.rvSel?await this._leaveSel():e!==""&&(this._csel=null),e!==""&&history.state&&history.state.rvUp&&await this._popEntry("rvUp");let a=this._view().name;if(e===""){if(a==="now"){let o=this.renderRoot.querySelector("main");o&&o.scrollTo({top:0});return}let s=history.state&&history.state.rvDepth||0;s>0?history.go(-s):this._go("",!0);return}if(e==="/calendario"&&a==="calendar"){this._cursor=W(new Date),this._scrollWeek=!0;return}this._go(e,a!=="now")}_openDay(e,t){this._cursor=W(e),t&&this._setMode(t),this._view().name!=="calendar"&&this._go("/calendario")}_setMode(e){this._mode=e,Xa.set(dn,e),this._scrollWeek=!0}_leaveSel(){return this._csel=null,this._popEntry("rvSel")}_popEntry(e,t=1){if(!(history.state&&history.state[e]))return Promise.resolve();let a=new Promise(s=>{let o=()=>{clearTimeout(r),this._popWaiters=(this._popWaiters||[]).filter(n=>n!==o),this._popping===a&&(this._popping=null),s()},r=setTimeout(o,600);this._popWaiters=[...this._popWaiters||[],o]});return this._popping=a,history.go(-t),a}_overWant(){return!!(this._sheet&&(this._rec||this._chatRec||this._sheet==="chat"&&gr()))}_overSync(){if(!this._sheet||this._cam)return;let e=!!(history.state&&history.state.rvOver),t=this._overWant();if(t&&!e)try{history.pushState({...history.state||{},rvOver:!0},"")}catch{}else!t&&e&&!this._overPop&&(this._overPop=!0,history.back())}_onPopState(){if(this._sobra=!1,this._overPop){this._overPop=!1;for(let a of[...this._popWaiters||[]])a();return}if(this._passo&&!(history.state&&history.state.rvStep)&&(this._passo=!1,this._sheet==="import"&&history.state&&history.state.rvSheet&&!this._cam)){this._stopVoice(),this._importToken=0,this._setForm({step:"pick",error:null,note:null});for(let a of[...this._popWaiters||[]])a();return}if(this._parentSheet&&!(history.state&&history.state.rvSub)&&!this._cam){let a=this._parentSheet;if(this._parentSheet=null,this._sheet&&history.state&&history.state.rvSheet){this._releaseImages(),this._stopVoice(),this._sheet=a.sheet,this._form=a.form,this._guarda=a.guarda,this._sair=!1;for(let s of[...this._popWaiters||[]])s();return}}if(this._sheet&&history.state&&history.state.rvSheet&&!history.state.rvOver&&!this._cam&&this._overWant()){let a=!!this._rec;a&&this._stopVoice(),this._chatRec&&this._chatMicCancel(),La(),a&&this._form&&this._form.step==="voice"&&this._setForm({rec:"off"}),this.requestUpdate();for(let s of[...this._popWaiters||[]])s();return}if(this._sheet&&(this._guardaPula||!(history.state&&history.state.rvSheet))&&!this._cam&&this._guardaPop()){for(let a of[...this._popWaiters||[]])a();return}this._cam&&!(history.state&&history.state.rvCam)&&this._closeCamera(!0),this._full&&!this._embed&&!this._sheet&&!(history.state&&history.state.rvFull)&&this._setFull(!1,!0),this._csel&&!this._sheet&&!(history.state&&history.state.rvSel)&&(this._csel=null),this._sheet&&!(history.state&&history.state.rvSheet)&&(this._releaseImages(),this._stopVoice(),this._chatStop(),this._sheet=null,this._form=null);let e=history.state&&history.state.rvPath||"",t=Gt(e);t!==e&&history.replaceState({...history.state,rvPath:t},""),t!==this._path&&(this._path=t);for(let a of[...this._popWaiters||[]])a()}async _openSheet(e,t=null){let a=!!this._sheet;if(!a&&this._popping&&await this._popping,this._sheet=e,this._form=t,this._falta="",this._guardaAbriu(),!a&&matchMedia("(hover: hover) and (pointer: fine)").matches&&this.updateComplete.then(()=>{let s=this.renderRoot&&this.renderRoot.querySelector(".sheet");s&&!s.contains(this.renderRoot.activeElement)&&s.focus({preventScroll:!0})}),!a)try{history.pushState({...history.state||{},rvSheet:!0},"")}catch{}}_closeSheet(){if(!this._sheet)return Promise.resolve();this._releaseImages(),this._stopVoice(),this._chatStop();let e=history.state||{},t=!!(this._parentSheet&&e.rvSub),a=1+(t?1:0)+(e.rvStep||this._sobra&&!t?1:0)+(e.rvOver?1:0);return this._sobra=!1,this._parentSheet=null,this._passo=!1,this._sheet=null,this._form=null,this._popEntry("rvSheet",a)}_openSubSheet(e,t,a=!1){if(!this._sheet)return this._openSheet(e,t);this._parentSheet={sheet:this._sheet,form:this._form,guarda:this._guarda},this._sheet=e,this._form=t,this._falta="",this._guardaAbriu();let s={...history.state||{},rvSheet:!0,rvSub:!0,rvOver:!1,rvCam:!1};try{a||this._sobra?history.replaceState(s,""):history.pushState(s,"")}catch{}return this._sobra=!1,Promise.resolve()}_importDaqui(e=!1){let t=this._form;return this._sheet==="form"&&t&&t.mode==="add"?this._openImport("pick",{},!0,e):this._openImport("pick")}_fechar(){if(this._parentSheet&&history.state&&history.state.rvSub&&!this._mudou()){let e=this._parentSheet,t=!!history.state.rvOver;this._releaseImages(),this._stopVoice(),this._chatStop(),this._parentSheet=null,this._sheet=e.sheet,this._form=e.form,this._guarda=e.guarda,t&&(this._overPop=!0),history.go(t?-2:-1);return}return super._fechar()}_passoEntra(e=!1){if(this._sheet!=="import"||this._parentSheet||history.state&&history.state.rvStep)return;let t={...history.state||{},rvStep:!0,rvOver:!1,rvCam:!1};try{e||this._sobra?history.replaceState(t,""):history.pushState(t,""),this._passo=!0}catch{}this._sobra=!1}_sobraSai(){this._sobra&&(this._sobra=!1,history.state&&history.state.rvSheet&&!history.state.rvStep&&!history.state.rvSub&&history.back())}_setForm(e){this._falta&&this._falta in e&&(this._falta=""),this._form={...this._form,...e}}async _recusar(e){e&&(this._falta=e,await this.updateComplete,Zs(this.renderRoot&&this.renderRoot.querySelector(`.sheet [data-obrigatorio="${e}"]`)))}_openInHA(e){this._closeSheet(),this.env&&this.env.openInHA&&this.env.openInHA(e)}_haptic(e){this.env&&this.env.haptic&&this.env.haptic(e)}_showToast(e,t=null){clearTimeout(this._toastTimer),this._toast={text:e,action:t,id:Date.now()},this._toastTimer=setTimeout(()=>this._toast=null,t?5e3:2800)}_fullClock(){let e=Ut(),t=e&&e.states?Object.values(e.states).filter(o=>o&&String(o.entity_id).startsWith("weather.")&&!["unavailable","unknown"].includes(o.state)).sort((o,r)=>o.entity_id.localeCompare(r.entity_id))[0]:null,a=t&&t.attributes?Number(t.attributes.temperature):NaN,s=Number.isFinite(a)?l`<span class="full-temp" title=${t.attributes.friendly_name||"Tempo"}>${A(Ct[t.state]||"cloud")}${Math.round(a)}°</span>`:m;return l`<span class="full-clock">${A("clock-3","fc-ic")}${U(new Date(this._now))}${s}</span>`}_userName(){let e=Ut();return(this._user&&this._user.name||e&&e.user&&e.user.name||"").trim().split(/\s+/)[0]}_isAdmin(){let e=Ut();return e&&e.user?!!e.user.is_admin:!0}_openEvent(e){if(e.movedDone)return e.movedDone.item?this._openIndexItem(e.movedDone.item):this._showToast(`${H(e.summary,30)}: feita ${ne(I(e.movedDone.day),new Date(this._now),{long:!1,cap:!1})}${e.movedDone.by?` por ${e.movedDone.by}`:""}`);if(e.gerencia){this._openSheet("bill",{b:{id:e.gerencia.id,c:e.gerencia}});return}if(e.todo){this._openSheet("todo",{key:e.todo.key});return}this._openSheet("event",{ev:e})}_money(e){return e.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}_openForm({ev:e=null,date:t=null,hour:a=null,cal:s=null,copy:o=!1}={}){if(e&&e.kind)return this._openKindForm({ev:e,copy:o});if(!this._writable().length&&!(e&&!o)){this._openSheet("nocal",{});return}let n;if(e){let c=e.allDay?F(e.end,-1):e.end;n={mode:o?"add":"edit",cal:o?this._cal(e.cal)&&this._cal(e.cal).canCreate?e.cal:this._defaultCal():e.cal,origCal:e.cal,uid:e.uid,rid:o?null:e.rid,title:e.summary,allDay:e.allDay,date:L(e.start),endDate:e.allDay?ae(c,e.start)>0?L(c):"":xe(e.start,e.end)?"":L(e.end),start:e.allDay?"09:00":U(e.start),end:e.allDay?"10:00":U(e.end),repeat:yt(e.rrule),rrule:e.rrule||"",location:e.location,notes:e.description}}else{let c=t?W(t):W(new Date),d=new Date,p=a??(xe(c,d)?Math.min(23,d.getHours()+1):9),h=u=>String(u).padStart(2,"0");n={mode:"add",cal:s&&this._cal(s)&&this._cal(s).canCreate?s:this._defaultCal(),title:"",allDay:!1,date:L(c),endDate:"",start:`${h(p)}:00`,end:`${h(Math.min(23,p+1))}:${p+1>23?"59":"00"}`,repeat:"",rrule:"",location:"",notes:""}}if(n.details=!!(String(n.location||"").trim()||String(n.notes||"").trim()),n.mode==="edit")try{n.before=this._eventFromForm(n)}catch{n.before=null}this._openSheet("form",n),n.mode==="add"&&!n.title&&this.updateComplete.then(()=>{let c=this.renderRoot.querySelector(".sheet .ev-title-input");c&&c.focus()})}_renderWeekDays(e){let t=e.rrule&&yt(e.rrule)==="WEEKLY"?e.rrule:"FREQ=WEEKLY",a=xs(t,e.date),s=o=>{let r=a.includes(o)?a.filter(n=>n!==o):[...a,o];r.length&&this._setForm({rrule:bs(t,r)})};return l`<div class="wdp-row" role="group" aria-label="Dias da semana">${[0,1,2,3,4,5,6].map(o=>l`<button type="button" class="wdp ${a.includes(o)?"on":""}" aria-pressed=${a.includes(o)?"true":"false"} aria-label=${Ce[o]} @click=${()=>s(o)}>${"DSTQQSS"[o]}</button>`)}</div>
      <div class="field-hint">${A("repeat")}<span>${Ne(t.includes("BYDAY")?t:bs(t,a))}</span></div>`}_eventFromForm(e,{keepRrule:t=!0}={}){if(e.kind)return this._kindEvents(e,{keepRrule:t})[0];let a=(e.title||"").trim();if(!a)throw Object.assign(new Error("D\xEA um nome ao evento"),{campo:"title"});if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date||""))throw new Error("Escolha a data");let s={summary:a},o=t&&e.repeat==="WEEKLY"&&/BYDAY=/.test(e.rrule||"")?xs(e.rrule,e.date):null;if(o&&!e.rid){let r=Oo(e.date,o);if(r!==e.date){let n=Math.round((I(r)-I(e.date))/864e5);e={...e,date:r,endDate:e.endDate&&e.endDate>e.date?L(F(I(e.endDate),n)):e.endDate}}}if(e.allDay){let r=e.endDate&&e.endDate>e.date?e.endDate:e.date;s.start=e.date,s.end=L(F(I(r),1))}else{let[r,n]=(e.start||"09:00").split(":").map(Number),[c,d]=(e.end||e.start||"10:00").split(":").map(Number),p=I(e.date),h=new Date(p.getFullYear(),p.getMonth(),p.getDate(),r,n),u=e.endDate&&e.endDate>e.date?I(e.endDate):p,f=new Date(u.getFullYear(),u.getMonth(),u.getDate(),c,d);f<=h&&(f=F(f,1)),f-h<6e4&&(f=new Date(h.getTime()+30*6e4)),s.start=Ee(h),s.end=Ee(f)}if((e.location||"").trim()&&(s.location=e.location.trim()),(e.notes||"").trim()&&(s.description=e.notes.trim()),t){let r=e.rrule&&yt(e.rrule)===e.repeat?e.rrule:e.repeat?`FREQ=${e.repeat}`:"";r&&(s.rrule=r)}return s}async _saveForm(){let e=this._form;if(e.kind)return this._saveKindForm();let t;try{t=this._eventFromForm(e)}catch(s){this._showToast(s.message),this._recusar(s.campo);return}let a=this._cal(e.cal);if(!a)return this._showToast("Escolha o calend\xE1rio");if(e.mode==="edit"&&e.rid&&a.canUpdate){this._openSheet("scope",{action:"edit",...e,event:t});return}this._setForm({saving:!0});try{e.mode==="add"?(await this.api.createEvent(e.cal,t),this._done(`Evento criado em ${H(a.name,24)}`,e.cal,t.start)):e.cal!==e.origCal?(await this.api.createEvent(e.cal,t),await this.api.deleteEvent(e.origCal,e.uid),this._store.refresh(e.origCal),this._done(`Evento movido para ${H(a.name,24)}`,e.cal,t.start)):(await this._saveInPlace(e,t),this._done(e.rid&&!a.canUpdate?"Evento salvo \xB7 a s\xE9rie recome\xE7a neste dia":"Evento salvo",e.cal,t.start))}catch(s){this._sheet==="form"&&this._setForm({saving:!1}),this._showToast(`N\xE3o consegui salvar: ${s.message}`)}}async _saveInPlace(e,t){let a=this._cal(e.cal);if(!a||a.canUpdate)return this.api.updateEvent(e.cal,e.uid,t);if(!(a.canCreate&&a.canDelete))throw new Error("Esse calend\xE1rio n\xE3o deixa mudar eventos");await this.api.deleteEvent(e.cal,e.uid);try{await this.api.createEvent(e.cal,t)}catch(s){throw e.before&&await this.api.createEvent(e.cal,e.before).catch(()=>{}),s}}_canEdit(e){let t=this._cal(e);return!!t&&(t.canUpdate||t.canCreate&&t.canDelete)}_done(e,t,a){this._haptic("success"),this._closeSheet(),this._store.refresh(t);let s=a?W(new Date(/^\d{4}-\d{2}-\d{2}$/.test(a)?I(a):a)):null;this._showToast(e,s&&this._view().name!=="calendar"?{label:"Ver",run:()=>this._openDay(s)}:null)}async _applyScope(e){let t=this._form,a={recurrenceId:t.rid,range:e==="future"?"THISANDFUTURE":void 0};try{if(t.action==="edit"){let s=t.event;e==="one"&&(s=this._eventFromForm(t,{keepRrule:!1})),await this.api.updateEvent(t.cal,t.uid,s,a),this._done(e==="one"?"S\xF3 este evento foi alterado":"Este e os pr\xF3ximos foram alterados",t.cal,s.start)}else await this.api.deleteEvent(t.cal,t.uid,e==="all"?{}:a),this._done(e==="all"?"A s\xE9rie toda foi apagada":e==="one"?"Evento apagado":"Este e os pr\xF3ximos foram apagados",t.cal)}catch(s){this._showToast(`N\xE3o consegui: ${s.message}`)}}_askDelete(e){if(e.rid){this._openSheet("scope",{action:"delete",cal:e.cal,uid:e.uid,rid:e.rid,title:e.summary});return}this._openSheet("confirm",{title:`Apagar \u201C${H(e.summary,28)}\u201D?`,text:`${ce(ne(e.start,new Date(this._now)))} \xB7 ${Lc(e)}. Ele sai do calend\xE1rio ${H((this._cal(e.cal)||{}).name||"",30)}.`,label:"Apagar",danger:!0,run:async()=>{try{await this.api.deleteEvent(e.cal,e.uid),this._haptic("medium"),this._closeSheet(),this._store.refresh(e.cal);let t={summary:e.summary,start:e.raw.start,end:e.raw.end};e.location&&(t.location=e.location),e.description&&(t.description=e.description),this._showToast("Evento apagado",{label:"Desfazer",run:()=>this.api.createEvent(e.cal,t).then(()=>this._store.refresh(e.cal)).catch(a=>this._showToast(a.message))})}catch(t){this._showToast(`N\xE3o consegui apagar: ${t.message}`)}}})}_openImport(e="pick",t={},a=!1,s=!1){let o=this._defaultCal();if(!o)return this._openSheet("nocal",{}),Promise.resolve();this._releaseImages(),this._importToken=0;let r=this[a?"_openSubSheet":"_openSheet"]("import",{target:o,step:e==="text"?"text":e==="voice"?"voice":"pick",rec:e==="voice"?"starting":"off",text:"",images:[],items:[],provider:null,error:null,note:null,...t},s);return e==="photos"&&this._pickFiles("photos"),e==="scan"&&this._openCamera(),e==="text"&&this._focusSheetText(),e==="ics"&&this._pickFiles("ics"),e==="voice"&&r.then(()=>this._startVoice()),r}async _loadVoice(e=!1){if(this.api.voiceStatus){try{this._voice=await this.api.voiceStatus(e)}catch(t){this._voice={ready:!1,reason:t.message}}this.requestUpdate()}}async _chooseVoice(e){await this._saveAppPrefs({voice_engine:e||null}),await this._loadVoice(!0),this._showToast("Fala para texto atualizada")}_renderVoicePanel(){let e=this._voice,t=this._app("voice_engine","")||"",a=e&&e.options||[],s=!e||this._voiceChecking,o=s?"off":e.ready&&!e.missing?"ok":e.ready?"warn":"bad",r=s?"Verificando\u2026":e.ready?"Pronto para ouvir":"Sem fala para texto",n=s?"":e.ready?`Transcreve com ${e.name}.${e.missing?" O escolhido n\xE3o foi encontrado: usando o autom\xE1tico.":""}`:e.reason||"",c=async()=>{this._voiceChecking=!0,this.requestUpdate(),await this._loadVoice(!0),this._voiceChecking=!1,this.requestUpdate()};return l`<div class="panel" id="falar">
      ${this._secHead("mic","Falar","Quem transforma a fala em texto. N\xE3o muda o assistente de voz do Home Assistant.")}
      <div class="ai-state ${o}"><span class="dot"></span><div><b>${r}</b>${n?l`<span>${n}</span>`:m}</div></div>
      ${a.length||t?l`<label class="field" style="margin:14px 0 0">
            <span class="flabel">Fala para texto</span>
            <select class="select" aria-label="Fala para texto" @change=${d=>this._chooseVoice(d.target.value)}>
              <option value="" ?selected=${!t}>Automático${e&&e.auto?`: ${e.auto.name}`:""}</option>
              ${a.map(d=>l`<option value=${d.id} ?selected=${d.id===t}>${d.name}</option>`)}
              ${t&&!a.some(d=>d.id===t)?l`<option value=${t} selected>${t} (não encontrado)</option>`:m}
            </select>
          </label>`:m}
      <div class="ai-actions"><button class="btn outline" ?disabled=${s} @click=${c}>${A("rotate-ccw")}Verificar de novo</button></div>
      ${e&&!e.ready?l`<div class="steps-box">
            <b>Como configurar</b>
            <ol class="steps">
              <li>Com o <a class="site" href="https://www.nabucasa.com/" target="_blank" rel="noopener noreferrer">Home Assistant Cloud</a>, a fala para texto já vem pronta.</li>
              <li>Sem ele, instale um motor de fala: o app Whisper (local, de graça) com a integração Wyoming, ou a fala para texto de uma IA como Google Gemini ou OpenAI.</li>
              <li>Volte aqui, toque em Verificar de novo e escolha o motor na lista.</li>
            </ol>
          </div>`:m}
    </div>`}async _startVoice(){if(this._rec||!this._form)return;this._setForm({step:"voice",rec:"starting",secs:0,level:0,error:null,heard:""});let e=new St(t=>this._voiceLevel=t);this._rec=e;try{await e.start()}catch(t){e.cancel(),this._rec===e&&(this._rec=null),this._form&&this._form.step==="voice"&&this._setForm({rec:"off",error:Na(t)});return}if(this._rec!==e||!this._form||this._form.step!=="voice")return e.cancel();this._setForm({rec:"on"}),clearInterval(this._recTimer),this._recTimer=setInterval(()=>{if(this._rec!==e)return clearInterval(this._recTimer);let t=e.seconds();this._setForm({secs:t,level:this._voiceLevel||0}),t>=120&&this._finishVoice()},120)}_stopVoice(){clearInterval(this._recTimer),this._rec&&this._rec.cancel(),this._rec=null}async _finishVoice(){let e=this._rec;if(!e)return;clearInterval(this._recTimer),this._rec=null;let t=e.stop();if(t.length<16e3*.4){this._setForm({rec:"off",error:"N\xE3o ouvi nada. Toque no microfone e fale."});return}let a=this._importToken=(this._importToken||0)+1;this._setForm({step:"loading",error:null,prevStep:"voice",loadingText:"Transcrevendo o que voc\xEA disse\u2026"});try{let s=await this.api.voiceText(t);if(this._importToken!==a||!this._form)return;this._setForm({text:s.text,heard:s.text}),this._readText()}catch(s){if(this._importToken!==a||!this._form)return;this._setForm({step:"voice",rec:"off",error:s.message||"N\xE3o consegui transcrever."})}}_renderMicBtn(){let e=this._voice;return!e||!e.ready||!this._aiOn()||!(this._ai&&this._ai.ready)?m:l`<button class="mic-top" aria-label="Falar: adicionar compromisso falando" title="Falar" @click=${()=>this._openImport("voice")}>${A("mic")}<span class="top-lbl">Falar</span></button>`}_renderVoiceStep(e){let t=this._form,a=this._voice||{},s=t.rec==="on",o=Math.floor((t.secs||0)/60),r=String(Math.floor((t.secs||0)%60)).padStart(2,"0");return l`
      ${this._sheetHead("Falar")}
      <div class="voice ${s?"on":""}">
        <button class="voice-mic" style="--lvl:${s?(t.level||0).toFixed(2):0}" aria-label=${s?"Pronto: enviar o que falei":"Come\xE7ar a falar"} @click=${()=>s?this._finishVoice():this._startVoice()}>
          <span class="voice-ring"></span>${A(s?"check":"mic")}
        </button>
        <div class="voice-state">${s?l`<b>Ouvindo…</b> <span class="voice-time">${o}:${r}</span>`:t.rec==="starting"?"Abrindo o microfone\u2026":"Toque no microfone e fale"}</div>
        <p class="voice-hint">${s?"Toque de novo quando terminar.":l`Por exemplo: <i>“Dentista quinta às 15h na Clínica Sorriso”</i> ou <i>“Aniversário da Ana sábado, o dia todo”</i>.`}</p>
      </div>
      ${t.error?l`<div class="imp-error">${A("circle-alert")}<span>${t.error}</span></div>`:m}
      <div class="sheet-actions">
        <button class="btn primary" ?disabled=${!s} @click=${()=>this._finishVoice()}>${A("sparkles")}Pronto</button>
      </div>
      ${a.ready?m:l`<p class="sheet-note">${a.reason||""}</p>`}
    `}_focusSheetText(){this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(".sheet textarea");e&&e.focus()})}_pickFiles(e){let t=this.renderRoot.querySelector(e==="scan"?"#cr-scan":e==="ics"?"#cr-ics":"#cr-photos");t&&(t.value="",t.click())}_releaseImages(){let e=this._form;if(e&&e.images)for(let t of e.images)t.url&&URL.revokeObjectURL(t.url)}_isHaAndroid(){return/Home Assistant\//.test(navigator.userAgent)&&/Android/.test(navigator.userAgent)}async _onFiles(e){let t=r=>r.type==="application/pdf"||/\.pdf$/i.test(r.name||""),a=[...e.target.files||[]].filter(r=>!r.type||r.type.startsWith("image/")||t(r)).slice(0,6);if(e.target.value="",a.some(t)&&(a=[a.find(t)]),!a.length)return this._sobraSai();this._sheet!=="import"&&await this._importDaqui();let s=this._form.step==="review";this._setForm({step:"loading",error:null,loadingText:"Preparando as fotos\u2026",prevStep:s?"review":"pick"});let o=[];for(let r of a)if(t(r)){let{files:n}=await ja([r]);n[0]&&o.push({mime:"application/pdf",data:n[0].data,url:"",pdf:!0,nome:n[0].nome})}else o.push(await ws(r));this._readImages(o,s)}async _onIcsFile(e){let t=e.target.files&&e.target.files[0];if(e.target.value="",!t)return;let a;try{a=Xi(await t.text())}catch{a=[]}if(!a.length){this._showToast("N\xE3o encontrei eventos nesse arquivo .ics");return}this._sheet!=="import"&&await this._openImport("pick"),this._setForm({step:"review",items:a.map(s=>({...s,on:!0})),provider:"ics",fileName:t.name,note:null,error:null})}_readImages(e,t){if(this._sheet!=="import"||!e.length)return;t||this._passoEntra();let a=t?[...this._form.images||[],...e]:(this._releaseImages(),e);this._setForm({step:"loading",images:a,prevStep:t?"review":"pick",loadingText:e.some(s=>s.pdf)?"Lendo o PDF com IA\u2026":e.length>1?`Lendo ${e.length} fotos com IA\u2026`:"Lendo a foto com IA\u2026"}),this._runExtract({images:e,appending:t})}async _runExtract({text:e,images:t,appending:a=!1}){let s=this._importToken=Date.now(),o=()=>s===this._importToken&&this._sheet==="import",r=a?this._form.items||[]:[];try{let n=await this.api.extract({text:e,images:t?t.map(({data:d,mime:p})=>({data:d,mime:p})):void 0});if(!o())return;let c=n.events||[];if(!c.length){let d=e?"N\xE3o encontrei eventos com data nessa mensagem.":"N\xE3o encontrei eventos com data nessa foto. Tente mais de perto e com boa luz.";a?this._setForm({step:"review",note:d}):this._setForm({step:e?"text":"pick",error:d});return}this._haptic("success"),this._setForm({step:"review",items:[...r,...c.map(d=>({...d,on:!0}))],provider:n.provider||null,note:null,error:null})}catch(n){if(!o())return;a?this._setForm({step:"review",note:n.message||"Algo deu errado"}):this._setForm({step:e?"text":"pick",error:n.message||"Algo deu errado"})}}_readText(){let e=(this._form.text||"").trim();if(!e)return this._focusSheetText();if(!this._ai.ready){this._setForm({error:"Para ler mensagens, configure uma IA no Home Assistant (veja em Mais \u203A Configura\xE7\xF5es \u203A Integra\xE7\xF5es)."});return}this._setForm({step:"loading",error:null,note:null,prevStep:"text",loadingText:"Procurando eventos com IA\u2026"}),this._runExtract({text:e})}_clipOk(){return!!(navigator.clipboard&&navigator.clipboard.readText)&&!this._clipFailed}async _pasteClipboard(){let e="";try{e=await navigator.clipboard.readText()}catch{this._clipFailed=!0,this._focusSheetText(),this._showToast("Este aparelho n\xE3o deixa o app ler o que foi copiado. Toque e segure no campo e escolha Colar."),this.requestUpdate();return}if(!e){this._focusSheetText(),this._showToast("N\xE3o h\xE1 nada copiado.");return}this._setForm({text:e,error:null})}_setItem(e,t){let a=this._form.items.slice();a[e]={...a[e],...t},this._setForm({items:a})}_itemEvent(e){let t=s=>{let[o,r]=s.split(":").map(Number),n=Math.min(1439,o*60+r+60);return`${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`},a={daily:"DAILY",weekly:"WEEKLY",monthly:"MONTHLY",yearly:"YEARLY"}[e.repeat]||"";return this._eventFromForm({title:e.title,date:e.date,endDate:e.end_date||"",allDay:!e.start,start:e.start,end:e.end||(e.start?t(e.start):""),repeat:e.rrule?yt(e.rrule):a,rrule:e.rrule||"",location:e.location,notes:e.notes})}async _importAdd(){let e=this._form,t=e.items.filter(r=>r.on&&(r.title||"").trim()),a=this._cal(e.target);if(!t.length||!a)return;this._setForm({adding:!0});let s=0,o=null;for(let r of t)try{let n=this._itemEvent(r);await this.api.createEvent(e.target,n),s++,(!o||n.start<o)&&(o=n.start)}catch(n){this._showToast(`\u201C${H(r.title,24)}\u201D: ${n.message}`)}this._sheet==="import"&&this._setForm({adding:!1}),s&&this._done(`${j(s,"evento adicionado","eventos adicionados")} em ${H(a.name,20)}`,e.target,o)}async _openCamera(e={}){let t=navigator.mediaDevices,a=!!e.chat,s=!a&&!!(this._form&&this._form.step==="review");if(!t||!t.getUserMedia){this._cam={status:"error",shots:[],chat:a,appending:s,flash:0,error:window.isSecureContext===!1?"Aqui, a c\xE2mera s\xF3 funciona num endere\xE7o seguro (https), como o do Home Assistant Cloud ou o seu endere\xE7o externo. Neste endere\xE7o (http), escolha uma foto: tire na hora pela c\xE2mera do celular e depois escolha.":"Este navegador n\xE3o deixa o app usar a c\xE2mera. Escolha uma foto: d\xE1 para tirar na hora pela c\xE2mera do celular e depois escolher."};try{history.pushState({...history.state||{},rvCam:!0},"")}catch{}return}this._cam={status:"starting",shots:[],torch:!1,torchOk:!1,appending:s,chat:a,flash:0};try{history.pushState({...history.state||{},rvCam:!0},"")}catch{}try{let o=await t.getUserMedia({audio:!1,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1440}}});if(!this._cam){o.getTracks().forEach(d=>d.stop());return}this._stream=o;let r=o.getVideoTracks()[0],n=r&&r.getCapabilities?r.getCapabilities():{};this._cam={...this._cam,status:"live",torchOk:!!n.torch},await this.updateComplete;let c=this.renderRoot.querySelector(".cam video");c&&(c.srcObject=o,c.play().catch(()=>{}))}catch(o){if(!this._cam)return;let r=o&&(o.name==="NotAllowedError"||o.name==="SecurityError");this._cam={...this._cam,status:"error",error:r?"Sem permiss\xE3o para usar a c\xE2mera. Libere a c\xE2mera para o app do Home Assistant nas configura\xE7\xF5es do celular, ou escolha uma foto.":"N\xE3o consegui abrir a c\xE2mera. Voc\xEA pode escolher uma foto da galeria."}}}_stopStream(){this._stream&&this._stream.getTracks().forEach(e=>e.stop()),this._stream=null}_closeCamera(e=!1){if(this._cam){if(this._stopStream(),!this._cam.used)for(let t of this._cam.shots||[])URL.revokeObjectURL(t.url);this._cam=null,e||this._popEntry("rvCam")}}async _toggleTorch(){let e=this._stream&&this._stream.getVideoTracks()[0];if(!e)return;let t=!this._cam.torch;try{await e.applyConstraints({advanced:[{torch:t}]}),this._cam={...this._cam,torch:t}}catch{this._cam={...this._cam,torchOk:!1}}}async _shoot(){let e=this.renderRoot.querySelector(".cam video");if(!e||!e.videoWidth||!this._cam||this._cam.shots.length>=6)return;let t=1800,a=Math.min(1,t/Math.max(e.videoWidth,e.videoHeight)),s=document.createElement("canvas");s.width=Math.round(e.videoWidth*a),s.height=Math.round(e.videoHeight*a),s.getContext("2d").drawImage(e,0,0,s.width,s.height);let o=await new Promise(n=>s.toBlob(n,"image/jpeg",.86));if(!o||!this._cam)return;let r=await ws(o,t);this._haptic("light"),this._cam={...this._cam,shots:[...this._cam.shots,r],flash:Date.now()}}async _useShots(){if(!this._cam||!this._cam.shots.length)return;let e=this._cam.shots,t=this._cam.appending,a=this._cam.chat;if(this._cam={...this._cam,used:!0},!a&&this._sheet==="form"&&this._form&&this._form.mode==="add"&&history.state&&history.state.rvCam)return this._closeCamera(!0),await this._importDaqui(!0),this._readImages(e,!1);if(!a&&!t&&this._sheet==="import"&&!this._parentSheet&&history.state&&history.state.rvCam&&!history.state.rvStep)return this._closeCamera(!0),this._passoEntra(!0),this._readImages(e,!1);if(this._closeCamera(),this._popping&&await this._popping,a)return this._chatAddShots(e);this._sheet!=="import"&&await this._openImport("pick"),this._readImages(e,t&&this._form.step==="review")}_cameraFallback(){let e=this._cam&&this._cam.appending;if(this._cam&&this._cam.chat)return this._closeCamera(),this._chatAttach("fotos");let t=this._sheet==="form"&&this._form&&this._form.mode==="add"||this._sheet==="import"&&!this._parentSheet;if(!e&&t&&history.state&&history.state.rvCam&&!history.state.rvStep){this._closeCamera(!0);try{history.replaceState({...history.state,rvCam:!1},""),this._sobra=!0}catch{}return this._pickFiles("scan")}this._closeCamera(),e&&this._form&&this._setForm({step:"review"}),this._pickFiles("scan")}async _refreshAi(e=!0){if(!(!e&&Date.now()-this._aiAt<6e4)){this._aiChecking=!0,this.requestUpdate();try{this._ai=await this.api.aiStatus()}catch(t){this._ai={...this._ai,ready:!1,images:!1,reason:t.message}}this._aiAt=Date.now(),this._aiChecking=!1,this.requestUpdate()}}async _chooseAi(e,t="ai_entity"){await this._saveAppPrefs({[t]:e||null}),await this._refreshAi(),this._showToast("IA do app atualizada")}_goAiSettings(){this._closeSheet(),this._go("/config",this._view().name!=="now").then(()=>this.updateComplete.then(()=>{let e=this.renderRoot.querySelector("#leitura-ia");e&&e.scrollIntoView({block:"start",behavior:"smooth"})}))}_openExport(){this._openSheet("export",{cals:this._visible().map(e=>e.id),range:"12m"})}_exportRange(e){let t=W(new Date);return e==="3m"?[t,Ke(t,3)]:e==="year"?[Ke(t,-12),Ke(t,12)]:[t,Ke(t,12)]}render(){if(!this._ready)return l`<div class="root"><div class="app"><main><div class="boot-msg">${this._bootError?l`${A("circle-alert")}<span>Não consegui abrir o CronologIA: ${this._bootError}. Tentando de novo…</span>`:l`<span class="spin">${A("loader-circle")}</span><span>Abrindo a agenda…</span>`}</div></main></div></div>`;let e=this._shownView(),t=this._accent(),a=this._dark,s=`--rv-accent:${t.fill};--rv-accent-ink:${a?t.fill:t.ink};--rv-accent-soft:${jt(t.fill,a?.18:.14)};--rv-accent-faint:${jt(t.fill,a?.08:.07)};--rv-accent-ink-light:${t.ink};`,o;return e.name==="calendar"?o=this._renderCalendar():e.name==="more"?o=this._renderMore():e.name==="rewards"?o=this._renderRewards():e.name==="routines"?o=this._renderRoutinesTab():o=this._renderNow(),e.name!=="now"&&(this._medsHold=this._choresHold=!1),l`
      <div class="root" style=${s}>
        <div class="app">
          ${!this.env||this.env.topbar?l`<header class="topbar"><div class="title">Cronolog<b>IA</b></div></header>`:m}
          ${this._online?m:l`<div class="offline">${A("wifi-off")}<span>Sem conexão com o CronologIA. Reconectando…</span></div>`}
          ${this._renderSide(e)}
          <main @touchstart=${r=>this._onSwipeStart(r)} @touchend=${r=>this._onSwipeEnd(r)}>${o}</main>
          ${this._renderNav(e)}
        </div>
        ${this._renderSheet()} ${this._renderToast()} ${this._renderCamera()}
        <input id="cr-photos" class="sr" type="file" accept="image/*,application/pdf" ?multiple=${!this._isHaAndroid()} tabindex="-1" aria-hidden="true" @change=${r=>this._onFiles(r)} @cancel=${()=>this._sobraSai()} />
        <input id="cr-scan" class="sr" type="file" accept="image/*" capture="environment" tabindex="-1" aria-hidden="true" @change=${r=>this._onFiles(r)} @cancel=${()=>this._sobraSai()} />
        <input id="cr-ics" class="sr" type="file" accept=".ics,text/calendar" tabindex="-1" aria-hidden="true" @change=${r=>this._onIcsFile(r)} />
      </div>
    `}_addHere(e){return this._naRotinas(e)?this._openKindForm({kind:"rotina"}):this._openForm({date:e.name==="calendar"?this._cursor:null})}_naRotinas(e){return e.name==="routines"||e.name==="more"&&e.tab==="rotinas"}_renderNav(e){let t=s=>e.name===s,a=(s,o,r,n)=>l`<button class="tab ${t(s)?"on":""}" @click=${()=>this._goTab(o)} aria-label=${r}>${A(n)}<span>${r}</span></button>`;return l`<nav>
      <div class="tabs">
        ${a("now","","Agora","clock-3")} ${a("calendar","/calendario","Calend\xE1rio","calendar-days")}
        <button class="tab fab" @click=${()=>this._addHere(e)} aria-label=${this._naRotinas(e)?"Nova rotina":"Adicionar"}>
          <span class="pill">${A("plus")}</span>
        </button>
        ${a(...this._fourthTab())} ${a("more","/mais","Mais","ellipsis")}
      </div>
    </nav>`}_fourthTab(){return this._scoreOn()?["rewards","/recompensas","Recompensas","trophy"]:["routines","/rotinas","Rotinas","repeat"]}_shownView(){let e=this._view();return e.name==="rewards"&&!this._scoreOn()?{name:"routines"}:e}_renderRoutinesTab(){let e=this._catalogCount();return l`<section class="page more-page routines-tab">
      ${this._renderHead("Rotinas",{text:e?j(e,"cadastro","cadastros"):"Nada cadastrado ainda"})}
      ${this._renderCatalog()}
    </section>`}_renderSide(e){let t=d=>e.name===d,a=(d,p,h,u)=>l`<button class="side-link" data-caminho=${p||"/"} aria-current=${t(d)?"page":"false"} @click=${()=>this._goTab(p)}>${A(u)}<span>${h}</span></button>`,s=this._sideHeld||(this._sideHeld=new Set),o=this._cals().filter(d=>!d.hidden||s.has(d.id)),r=o.filter(d=>!d.hidden).length,n=this._cals().filter(d=>d.hidden&&!s.has(d.id)),c=d=>l`<button class="side-cal ${d.hidden?"off":""}" role="switch" aria-checked=${d.hidden?"false":"true"} title=${d.hidden?"Mostrar na agenda":"Esconder da agenda"} style=${Q(d.color,this._dark)} @click=${()=>{d.hidden||s.add(d.id),this._saveCalPrefs(d.id,{hidden:d.hidden?null:!0})}}>
        <span class="sc-box">${d.hidden?m:A("check")}</span><span class="sl-name">${d.name}</span>
      </button>`;return l`<aside class="side" aria-label="Navegação">
      <div class="side-brand">${Sa()}Cronolog<span>IA</span></div>
      <div class="side-nav">
        ${a("now","","Agora","clock-3")}
        <button class="side-link" data-caminho="/buscar" @click=${()=>this._toSearch()}>${A("search")}<span>Buscar</span><kbd>/</kbd></button>
        ${a("calendar","/calendario","Calend\xE1rio","calendar-days")}
        ${a(...this._fourthTab())} ${a("more","/mais","Mais","ellipsis")}
      </div>
      ${this._renderSideMonth(e)}
      ${o.length||n.length?l`<div class="side-h"><span>Calendários</span><small>${r===o.length?o.length:`${r} de ${o.length}`}</small></div>
            <div class="side-lists">
              ${o.map(c)}
              ${it(this,"side-cals","Ocultos",n.length,()=>n.map(c))}
            </div>`:m}
      <div class="side-foot">CronologIA${this._version?` ${this._version}`:""}</div>
    </aside>`}_renderSideMonth(e){let t=new Date(this._now),a=this._sideMonth||this._cursor,s=new Date(a.getFullYear(),a.getMonth(),1),o=this._app("week_start",1),r=tt(s,o),n=F(r,35).getMonth()===s.getMonth()?6:5,c=Array.from({length:n*7},(h,u)=>F(r,u)),d=e.name==="calendar"?this._cursor:null,p=h=>{this._sideMonth=Ke(s,h),this.requestUpdate()};return l`<div class="side-month">
      <div class="sm-head">
        <b>${ce(He[s.getMonth()])}${s.getFullYear()!==t.getFullYear()?` ${s.getFullYear()}`:""}</b>
        <button class="icon-btn mini" aria-label="Mês anterior" @click=${()=>p(-1)}>${A("chevron-left")}</button>
        <button class="icon-btn mini" aria-label="Próximo mês" @click=${()=>p(1)}>${A("chevron-right")}</button>
      </div>
      <div class="sm-grid">
        ${[0,1,2,3,4,5,6].map(h=>l`<span class="sm-wd">${Ce[(h+o)%7].slice(0,1).toUpperCase()}</span>`)}
        ${c.map(h=>l`<button class="sm-day ${h.getMonth()!==s.getMonth()?"out":""} ${xe(h,t)?"today":""} ${d&&xe(h,d)?"sel":""}" aria-label=${ne(h,t)} @click=${()=>{this._sideMonth=null,this._openDay(h)}}>${h.getDate()}</button>`)}
      </div>
    </div>`}_renderHead(e,t,a=m,s=!1){let o=this._userName(),r=this._online?null:{text:"Reconectando ao CronologIA\u2026",tone:"off"};return l`<header class="brand-head">
      <div class="head-row"><p class="eyebrow"><span class="brand">${Sa()}Cronolog<span>IA</span></span>${o?l`<span class="sep"> · </span>Olá, ${o}`:""}</p>${this._renderChatBtn()}${this._renderMicBtn()}${this._renderTopActs()}</div>
      ${s?l`<button class="uplink" @click=${()=>this._goMenu()}>${A("chevron-left")}<span>Mais</span></button>`:m}
      ${this._withFullBtn(l`<h1 class="page-title">${pn[e]?l`<span class="mais-ic page-ic" aria-hidden="true">${A(pn[e])}</span>`:m}${e}</h1>`)}
      ${r?l`<p class="status"><span class="dot ${r.tone||""}" aria-hidden="true"></span><span>${r.text}</span></p>`:m}
      ${a}
    </header>`}_renderTopActs(){let e=this._aiOn()&&this._ai&&this._ai.ready,t=this._view().name==="calendar";return l`<div class="top-acts">
      ${this._renderChatBtn()}${this._renderMicBtn()}
      ${e?l`<button class="btn outline sm" @click=${()=>this._openImport("pick")}>${A("scan-text")}Ler com IA</button>`:m}
      ${""}
      <button class="btn nova sm" @click=${()=>t?this._openForm({date:this._cursor}):this._addHere(this._view())}>${A("plus")}Adicionar</button>
    </div>`}_fullOn(){return!!this._full&&(!!this._wide||!!this._embed)&&this._shownView().name==="now"}_withFullBtn(e){if(this._view().name!=="now"||!this._cals().length||!this._wide&&!this._embed)return e;let t=this._fullOn();if(this._embed){let s=d=>this._tellParent(d),o=this._conv||{},r=xt?l`<button class="full-btn conv ${o.aberta?"on":""} ${o.novidade?"novo":""}" aria-pressed=${o.aberta?"true":"false"} @click=${()=>s("conversa")} aria-label="Conversar" title="Conversar">${A("message-circle")}<span class="top-lbl">Conversar</span></button>
            <button class="full-btn" @click=${()=>s("sair")} aria-label="Sair da tela cheia" title="Sair da tela cheia">${A("minimize")}<span class="top-lbl">Sair da tela cheia</span></button>`:m,n=xt&&t&&o.pedir?this._renderPedir():m,c=t?this._renderMemoBtn(!!(xt&&o.aberta),()=>s("conversa")):m;return l`<div class="title-row">${e}${t?this._fullClock():m}${n}${c}${r}</div>`}let a=t?"Sair da tela cheia":"Tela cheia";return l`<div class="title-row">${e}${t?this._fullClock():m}${t?this._renderMemoBtn():m}<button class="full-btn" @click=${()=>this._setFull(!t)} aria-label=${a} title=${a}>${A(t?"minimize":"maximize")}${t?l`<span class="top-lbl">${a}</span>`:m}</button></div>`}_renderPedir(){let e=this._pedido,t=!!(e&&e.enviando),a=o=>{o=String(o||"").trim().slice(0,300),!(!o||t)&&(this._tellParent("pedir",{texto:o}),this._setPedido({enviando:!0,texto:o}))},s=e&&(e.enviando||e.resposta||e.erro)?l`<div class="pn-resp ${e.erro?"erro":""}" role="status" aria-live="polite">
          <p class="pn-resp-t">${e.enviando?"Pensando\u2026":e.erro||e.resposta}</p>
          ${e.enviando?m:l`<div class="pn-resp-bts">
                ${e.confirmar?l`<button type="button" class="btn outline sm" @click=${()=>a("N\xE3o")}>${A("x")}Não</button><button type="button" class="btn primary sm" @click=${()=>a("Sim")}>${A("check")}Sim</button>`:m}
                <button type="button" class="btn outline sm" @click=${()=>{this._setPedido(null),this._tellParent("conversa")}}>${A("message-circle")}Abrir na Conversa</button>
                <button type="button" class="icon-btn" aria-label="Fechar a resposta" title="Fechar" @click=${()=>this._setPedido(null)}>${A("x")}</button>
              </div>`}
        </div>`:m;return l`<form class="pn-pedir ${t?"ocupado":""}" role="search" @submit=${o=>{o.preventDefault();let r=o.currentTarget.querySelector("input");a(r.value),r.value=""}}>
      ${A("sparkles")}<input type="text" enterkeyhint="send" maxlength="300" autocomplete="off" placeholder="Pedir algo…" aria-label="Pedir algo à IA, sem abrir a Conversa" ?disabled=${t} />
      <button type="submit" class="pn-pedir-bt" aria-label="Enviar" title="Enviar" ?disabled=${t}>${A(t?"loader-circle":"send")}</button>
      ${s}
    </form>`}_setPedido(e){this._pedido=e,clearTimeout(this._pedidoFim),e&&!e.enviando&&!e.confirmar&&(this._pedidoFim=setTimeout(()=>this._pedido=null,4e4))}_setFull(e,t=!1){if(!!this._full===e)return;if(this._haptic("light"),this._full=e,e)try{history.pushState({...history.state||{},rvFull:!0},"")}catch{}else!t&&history.state&&history.state.rvFull&&history.back();let a=document.documentElement;try{window.frameElement&&(a=window.frameElement)}catch{}let s=a.ownerDocument;this._fsDoc!==s&&(this._fsDoc&&this._fsDoc.removeEventListener("fullscreenchange",this._onFsChange),this._fsDoc=s,s.addEventListener("fullscreenchange",this._onFsChange));try{e&&!s.fullscreenElement&&a.requestFullscreen&&a.requestFullscreen().catch(()=>{}),!e&&s.fullscreenElement&&s.exitFullscreen&&s.exitFullscreen().catch(()=>{})}catch{}}_colorOfEvent(e){if(e.gerencia)return me("ouro");if(e.todo)return me(rt);let t=this._cal(e.cal);return t&&t.color||this._accent()}_realEvent(e){return!e.kind&&!e.todo&&!e.gerencia}_dayState(e,t,a){let s=W(a);return W(t)>s||!e.length?"":e.every(o=>this._rowDone(o))?"all-done":W(t)<s?"left":""}_rowDone(e){return e.todo?!!e.todo.done:e.gerencia?!!this._checkOf(e):e.kind?!!(e.kind&&e.kind.kind!=="manutencao"&&this._checkOf(e)):!!this._checkOf(e)}_openAnyDay(e){this._openSheet("anyday",{day:L(e)})}_renderAnyDaySheet(){let e=new Date(this._now),t=I(this._form.day),a=Ge(this._events(t,F(t,1)),t).filter(r=>r.allDay&&!this._realEvent(r)),s=[...this._byPeriod(a.filter(r=>!this._rowDone(r)),t),...a.filter(r=>this._rowDone(r))],o=a.length-a.filter(r=>!this._rowDone(r)).length;return l`${this._sheetHead("Qualquer hora")}
      <p class="sheet-note top">${ce(ne(t,e))} · ${o} de ${j(a.length,"feita","feitas")}</p>
      <div class="any-list">
        ${this._partPickFor(s,t)}
        ${s.length?s.map(r=>this._renderAnyRow(r,t)):l`<p class="empty-line">Nada sem horário neste dia.</p>`}
      </div>`}_markerOf(e,t){let a=e.kind,s=a?a.kind:e.todo?"tarefa":"conta",o=this._rowDone(e),r=this._scorePoints(e),n=W(t)<=W(new Date(this._now)),c={key:e.key,summary:e.summary,points:a&&a.points||0,part:this._partOfEvent(e)},d=null,p=null;if(!(e.movedDone&&!e.movedDone.item)){if(s==="rotina"&&n)d=u=>this._markDone(c,"rotina",u),p=()=>this._undoCheck(c,"rotina");else if(s==="remedio"&&n)d=()=>this._check(c,"remedio"),p=()=>this._undoCheck(c,"remedio");else if(e.todo)d=u=>this._todoDone(e.todo,!0,u),p=()=>this._todoDone(e.todo,!1);else if(s==="manutencao"){let u=(this._ix().maint||[]).find(f=>f.cal===e.cal&&f.uid===e.uid&&f.canMove);u&&(d=f=>this._maintDone(u,f,!0))}}let h=!o&&!!d&&this._pickWho()&&(s==="rotina"||s==="manutencao"||!!e.todo&&r>0);return{kind:s,done:o,pts:c.part&&r?o?c.part.points:Te(c):r,mark:d,unmark:p,quick:h}}_renderAnyRow(e,t){let a=e.kind,{kind:s,done:o,pts:r,mark:n,unmark:c,quick:d}=this._markerOf(e,t),p=o&&!e.todo&&!e.gerencia&&a?this._checkOf(e):null,h=!!(p&&p.skipped),u=s==="rotina"?this._partOfEvent(e):null,f=p&&p.part?u&&u.done||p.part.frac:!o&&u?u.done:null,v=o&&f==null,x=f!=null?`--f:${Math.round(f*100)}%`:"",$=this._cal(e.cal),k=[a&&a.who,!o&&u?`falta ${Math.round((1-u.done)*100)}%`:"",e.todo?e.todo.listName:$?$.name:e.gerencia?"GerencIA":""].filter(Boolean).join(" \xB7 ");return l`<div class="chore ${o?"done":""} ${h?"skipped":""}" style=${Q(this._colorOfEvent(e),this._dark)}>
      ${n||o&&c?l`<button class="chk ${v?"on":""} ${x?"part":""}" style=${x} aria-label="${o?"Desmarcar":"Marcar"} ${e.summary}" @click=${()=>o?c&&c():n(null)}>${v?A(h?"skip-forward":"check"):m}</button>`:o||x?l`<span class="chk ${v?"on":""} ${x?"part":""}" style=${x} aria-label=${h?"Pulada":x?"Feita em parte":"Feito"}>${v?A(h?"skip-forward":"check"):m}</span>`:l`<span class="chk ro" aria-hidden="true">${A({manutencao:"wrench",conta:"receipt",remedio:"pill",rotina:"spray-can",tarefa:"list-checks"}[s]||"calendar")}</span>`}
      <button class="chore-tx" @click=${()=>this._openEvent(e)}><b>${e.summary}</b><small>${d&&r?l`<span class="pts-inline">+${r}</span> · `:m}${k||{rotina:"Rotina",manutencao:"Manuten\xE7\xE3o",remedio:"Rem\xE9dio",conta:"Conta",tarefa:"Tarefa"}[s]}</small></button>
      ${d?this._renderQuickWho(e.summary,r,g=>n(g)):r?l`<span class="pts ${o?"got":""}">+${r}</span>`:m}
    </div>`}_byPeriod(e,t){let a=new Date(this._now),s=xe(t,a)?a:new Date(t.getFullYear(),t.getMonth(),t.getDate(),6);return Kt(e,s,o=>o.kind&&o.kind.period||(o.allDay?"":Be(o.start.getHours())))}_anyTime(e){return!!e.allDay&&(!!e.todo||!!e.kind&&e.kind.kind!=="conta")}_dayHead(e,t,a){let s=new Date(this._now);return l`<button class="day-head ${xe(e,s)?"today":""}" @click=${a}>
      <span class="dh-cal" aria-hidden="true"><small>${Ce[e.getDay()].slice(0,3)}</small><b>${e.getDate()}</b></span>
      <span class="dh-label">${ne(e,s)}</span>
      <span class="dh-count">${t}</span>
    </button>`}_renderDayRows(e,t){let a=d=>(!d.kind||d.kind.kind==="remedio")&&!d.todo&&!d.gerencia,s=(d,p)=>Number(d.allDay)-Number(p.allDay)||d.start-p.start,o=e.filter(a).sort(s),r=e.filter(d=>!a(d)).sort(s),n=r.filter(d=>!this._rowDone(d));r.splice(0,r.length,...this._byPeriod(n,t),...r.filter(d=>this._rowDone(d)));let c=this._awayDay(t)?l`<div class="away-day">${A("plane")}<span>Férias: rotinas, tarefas e manutenção pausadas</span></div>`:m;return l`${c}${o.map(d=>this._renderRow(d,t))}${r.length?l`<div class="day-sep ${o.length?"":"first"}">Rotinas, tarefas e lembretes</div>${this._partPickFor(r,t)}${r.map(d=>this._renderRow(d,t))}`:m}`}_partPickFor(e,t){return e.some(s=>s.kind&&s.kind.kind==="rotina"&&!this._rowDone(s)&&this._markerOf(s,t).mark)?this._renderPartPick():m}_renderRow(e,t,{showCal:a=!0}={}){let s=this._now,o=e.end.getTime()<=s,r=this._cal(e.cal),n;if(e.allDay){let E=ae(e.end,e.start),b=E<=1&&this._anyTime(e)&&e.kind&&ke(e.kind.period);n=b?l`<b class="any">${b.label}</b><small class="per">${A(b.icon)}</small>`:E<=1&&this._anyTime(e)?l`<b class="any">Qualquer</b><small>hora</small>`:l`<b>Dia</b><small>${E>1?`${ae(t,e.start)+1}/${E}`:"todo"}</small>`}else{let E=xe(e.start,t),b=xe(e.end,t)||e.end.getHours()===0&&e.end.getMinutes()===0&&ae(e.end,t)===1;n=l`<b>${E?U(e.start):"\u2026"}</b><small>${b?U(e.end):"segue"}</small>`}let c=e.kind,d=e.todo?e.todo.done:c?c.kind!=="manutencao"&&this._checkOf(e):this._checkOf(e),p=!d&&e.start.getTime()<=s&&e.end.getTime()>s&&!e.allDay,h=!d&&c&&c.kind==="remedio"&&W(e.start)<W(new Date(s)),f=[...c?c.kind==="remedio"?[c.dose,c.who]:c.kind==="conta"&&c.value!=null?[this._money(c.value)]:[c.who]:[],e.location].filter(Boolean).join(" \xB7 "),v=a?r?r.name:e.gerencia?"GerencIA":e.todo?`${e.todo.listName} \xB7 ResolvIA`:"":"",x=(c||e.todo)&&this._pickWho()?this._markerOf(e,t):null,$=c&&c.kind==="rotina"?this._partOfEvent(e):null,k=this._scoreOn()&&!d?c&&(c.kind==="rotina"||c.kind==="manutencao")&&c.points>0?c.points:e.todo&&e.todo.points>0?e.todo.points:0:0,g=k&&$?Te({points:k,part:$}):k,y=!d&&$?`falta ${Math.round((1-$.done)*100)}%`:"",_=e.rrule?Ne(e.rrule):c&&c.kind==="rotina"&&c.after?`Volta ${be(c.after)} depois de feita`:c&&c.kind==="manutencao"&&c.every?`A cada ${be(c.every)}`:"",C=l`<button class="ev-row ${o?"past":""} ${p?"live":""} ${d?"done":""}" style=${Q(this._colorOfEvent(e),this._dark)} @click=${()=>this._openEvent(e)}>
      <span class="ev-time">${n}${this._evMark(e,d,$,h)}</span>
      <span class="ev-bar"></span>
      <span class="ev-main"><span class="ev-title">${e.todo?l`<span class="kind-ic">${A("list-checks")}</span>`:this._kindIcon(e)}${e.summary}</span>${f||g||v||y?l`<span class="ev-sub">${[g?l`<span class="pts-inline">+${g}</span>`:"",y,f,v?l`<span class="ev-cal">${v}</span>`:""].filter(E=>E!=="").map((E,b)=>b?l` · ${E}`:E)}</span>`:m}</span>
      ${_&&!(x&&x.quick)?l`<span class="ev-rep" title=${_}>${A("repeat")}</span>`:m}
    </button>`;return x&&x.quick?l`<div class="ev-line">${C}${this._renderQuickWho(e.summary,x.pts,E=>x.mark(E))}</div>`:C}_evMark(e,t,a,s){let o=e.todo?"sq":"",r=t&&t.part?a&&a.done||t.part.frac:!t&&a?a.done:null;if(r!=null){let n=Math.round(r*100),c=t?`Feita em parte (${n}%)`:`Feita em parte: falta ${100-n}%`;return l`<span class="ev-done part" style="--f:${n}%" title=${c} aria-label=${c}></span>`}if(t){let n=t.skipped?e.kind&&e.kind.kind==="remedio"?"Pulado":"Pulada":"";return l`<span class="ev-done ${o} ${t.skipped?"skipped":""}" title=${n||"Feito"} aria-label=${n||"Feito"}>${A(t.skipped?"skip-forward":"check")}</span>`}return s?l`<span class="ev-done missed" title="Não tomado" aria-label="Não tomado">${A("x")}</span>`:m}_renderNow(){let e=new Date(this._now),t=W(e),a=this._events(F(t,-1),F(t,2)).filter(O=>!O.kind&&!O.todo),s=this._store.loading(F(t,-1),F(t,2)),o=this._ix().meds.filter(O=>O.state==="atrasado"),r=Ge(a,t),n=O=>O.end-O.start>=12*36e5,c=r.filter(O=>(O.allDay||n(O))&&!this._checkOf(O)),d=r.filter(O=>!O.allDay&&!n(O)),p=d.filter(O=>O.start<=e&&O.end>e&&!this._checkOf(O)).sort((O,te)=>te.start-O.start),h=F(t,1),u=a.filter(O=>!O.allDay&&O.start>e&&O.start<h&&!n(O)&&!this._checkOf(O)).sort((O,te)=>O.start-te.start),f=u[0],v=Ia(u),x=this._visible();if(!this._cals().length)return this._renderNoCalendars();let $=r.filter(O=>!this._checkOf(O)),k=d.filter(O=>!this._checkOf(O)),g=k.filter(O=>O.end>e).length,y=this._awayNow()?"de f\xE9rias":r.length?$.length?`${j($.length,"evento","eventos")} hoje${g&&g<k.length?` \xB7 ${g} pela frente`:""}`:"tudo feito hoje":"nada hoje",_=o.length?{text:`${ce(vs(e))} \xB7 ${o.length===1?`${o[0].summary} atrasado`:`${o.length} rem\xE9dios atrasados`}`,tone:"late"}:{text:`${ce(vs(e))} \xB7 ${y}`},C,E=null;if(p.length){E=p[0];let O=p[0],te=this._cal(O.cal);C=this._ticket(O,{label:"Agora",pill:`termina ${ut(O.end-e)}`,when:l`<b>${U(O.start)}</b> – <b>${U(O.end)}</b> · ${Ht(O.end-O.start)}`,stub:f?l`<span class="tk-next">Depois <b>${U(f.start)}</b> ${v.map(ue=>ue.summary).join(", ")}</span>`:l`<span class="dot"></span><span>${[te&&te.name,O.location].filter(Boolean).join(" \xB7 ")}</span>`,now:e,live:!0})}else if(v.length>1)E=f,C=this._ticketMany(v,{label:"A seguir",pill:ut(f.start-e),now:e});else if(f){E=f;let O=this._cal(f.cal);C=this._ticket(f,{label:"A seguir",pill:ut(f.start-e),when:l`<b>${U(f.start)}</b> – ${U(f.end)} · hoje`,stub:l`<span class="dot"></span><span>${[O&&O.name,f.location].filter(Boolean).join(" \xB7 ")}</span>`,now:e})}let b=E&&d.length===1&&d[0]===E||!d.some(O=>O.end>e&&!this._checkOf(O)),w=this._showAllDay||c.length<=3?c:c.slice(0,2),S=l`<div class="now-line"><span>${U(e)}</span></div>`,M=!1,q=this._ix().meds||[],N=q.length>0&&q.every(O=>O.taken)&&!this._medsHold,le=x.length?m:l`<div class="hint-card">${A("eye-off")}<span>Todos os calendários estão ocultos.</span><button class="text-btn" @click=${()=>this._go("/mais/calendarios")}>${A("eye")}Mostrar</button></div>`,he=l`${N?m:this._renderMedsPanel()} ${this._renderBillsPanel()}`,pe=O=>{let te=F(new Date(O.end),O.allDay?-1:0);return O.end-O.start>864e5&&ae(te,t)>=1?` \xB7 at\xE9 ${de(te,e)}`:""},J=c.length?l`<div class="allday" aria-label="O dia todo">
          ${w.map(O=>l`<button class="ad-chip" style=${Q(this._colorOfEvent(O),this._dark)} @click=${()=>this._openEvent(O)}><span class="dot"></span><span>${O.summary}<small>${pe(O)}</small></span></button>`)}
          ${c.length>w.length?l`<button class="ad-chip more" @click=${()=>(this._showAllDay=!0,this.requestUpdate())}>+${c.length-w.length} o dia todo</button>`:m}
        </div>`:m,ee=!(b&&!c.length);this._nowShown={now:!!C,day:ee};let $e=l`${ee?l`<div class="panel agenda">
        ${this._panelHead("calendar-days","accent",`Hoje \xB7 ${de(e,e)}`)}
        ${J}
        ${b?C?m:l`<p class="empty-line">${s?"Carregando\u2026":d.length?"Nada mais com hor\xE1rio hoje.":"Nenhum hor\xE1rio marcado hoje."}</p>`:l`${d.length?d.map(O=>{let te=!M&&O.start>e?(M=!0,S):m;return l`${te}${this._renderRow(O,t)}`}):l`<p class="empty-line">${s?"Carregando\u2026":"Nenhum hor\xE1rio marcado hoje."}</p>`}
            ${d.length&&!M&&d[d.length-1].end<=e?S:m}`}
        <button class="add-line" @click=${()=>this._openForm({date:t})}>${A("plus")}Evento hoje</button>
      </div>`:m}`,Oe={away:this._renderAwayBanner(),search:l`${this._renderNowSearch()} ${le}`,meds:N?m:this._renderMedsPanel(),bills:this._renderBillsPanel(),gavisos:this._fullOn()?m:this._renderGerenciaAvisos(),now:C||m,day:$e,memoria:this._renderMemoriaPanel(),home:this._renderHomePanel(),todos:this._renderTodosPanel()},P=this._nowOrder(),G=O=>P.filter(te=>O.includes(te)).map(te=>Oe[te]),Z=l`<button class="add-line now-order" @click=${()=>this._openSheet("nowcards")}>${A("sliders-horizontal")}Ordem dos cards</button>`,_e=this._fullOn()?this._renderMemoriaPanel(!0):m;this._memoTem=_e!==m;let B=this._renderPlacarNow();return this._fullOn()?this._renderPainel({head:this._renderHead("Hoje",_),events:a,memo:_e,top:Oe.away,placar:B}):this._desk?l`<section class="page now-page">
        ${this._renderHead("Agora",_)}
        ${G(["away","search"])}
        <div class="now-cols">
          <div class="now-main">${G(["now","day","memoria","todos"])}</div>
          <div class="now-side">${G(["meds"])}${B}${G(["bills","gavisos","home"])}</div>
        </div>
        ${Z}
      </section>`:l`<section class="page">
      ${this._renderHead("Agora",_)}
      ${B}
      ${P.map(O=>Oe[O])}
      ${Z}
    </section>`}_nowKey(){return this._user&&(this._user.person||this._user.name)||""}_nowOrder(){return Bi((this._app("now_order",null)||{})[this._nowKey()])}_saveNowOrder(e){let t={...this._app("now_order",null)||{}};e&&e.join()!==gt.join()?t[this._nowKey()]=e:delete t[this._nowKey()],this._saveAppPrefs({now_order:Object.keys(t).length?t:null})}_moveNowCard(e,t){let a=this._nowOrder(),s=a.indexOf(e),o=s+t;s<0||o<0||o>=a.length||([a[s],a[o]]=[a[o],a[s]],this._saveNowOrder(a))}_dropNowCard(e,t){let a=this._nowOrder(),s=a.indexOf(e),o=a.indexOf(t);s<0||o<0||s===o||(a.splice(s,1),a.splice(o,0,e),this._saveNowOrder(a))}_cardDragStart(e){if(e.button>0)return;e.preventDefault();let t=e.currentTarget,a=t.closest(".nc-row"),s=[...a.parentElement.querySelectorAll(":scope > .nc-row")],o=s.indexOf(a);if(o<0||s.length<2)return;let r=s.map(h=>h.getBoundingClientRect()),n=r.map(h=>h.top+h.height/2),c={y:e.clientY,target:o};try{t.setPointerCapture(e.pointerId)}catch{}a.classList.add("dragging"),s.forEach((h,u)=>u!==o&&h.classList.add("shifting"));let d=h=>{let u=h.clientY-c.y;a.style.transform=`translateY(${u}px)`;let f=0;for(let v=0;v<s.length;v++)v!==o&&n[v]<n[o]+u&&f++;c.target=f,s.forEach((v,x)=>{if(x===o)return;let $=o<f&&x>o&&x<=f?-1:f<o&&x>=f&&x<o?1:0;v.style.transform=$?`translateY(${r[x+$].top-r[x].top}px)`:""})},p=()=>{t.removeEventListener("pointermove",d),t.removeEventListener("pointerup",p),t.removeEventListener("pointercancel",p),s.forEach(h=>{h.style.transform="",h.classList.remove("dragging","shifting")}),c.target!==o&&this._dropNowCard(a.dataset.card,s[c.target].dataset.card)};t.addEventListener("pointermove",d),t.addEventListener("pointerup",p),t.addEventListener("pointercancel",p)}_renderNowCardsSheet(){let e=this._nowOrder(),t=r=>this._app(r,!1)!==!0,a=this._nowShown||{},s={away:["plane","F\xE9rias",()=>this._renderAwayBanner()===m?"S\xF3 com f\xE9rias marcadas":""],search:["search","Busca",()=>""],meds:["pill","Rem\xE9dios de hoje",()=>this._renderMedsPanel()===m?"Sem nada agora":""],bills:["receipt","Contas do GerencIA",()=>t("gerencia_on")?"Integra\xE7\xE3o desligada":this._renderBillsPanel()===m?"Sem nada agora":""],gavisos:["triangle-alert","Avisos do GerencIA",()=>t("gerencia_on")?"Integra\xE7\xE3o desligada":this._renderGerenciaAvisos()===m?"Sem nada agora":""],now:["clock","Agora ou a seguir",()=>a.now===!1?"Sem nada agora":""],day:["calendar-days","Hoje",()=>a.day===!1?"Nada mais hoje":""],memoria:["notebook-pen","MemorIA",()=>t("memoria_on")?"Integra\xE7\xE3o desligada":this._renderMemoriaPanel()===m?"Sem nada agora":""],home:["spray-can","Rotina da casa",()=>this._renderHomePanel()===m?"Sem nada agora":""],todos:["list-checks","Tarefas do ResolvIA",()=>t("resolvia_on")?"Integra\xE7\xE3o desligada":this._renderTodosPanel()===m?"Sem nada agora":""]},o=e.join()!==gt.join();return l`${this._sheetHead("Ordem dos cards")}
      <p class="sheet-note top">A ordem da Agora, só para você.</p>
      <ol class="now-cards">
        ${e.map(r=>{let[n,c,d]=s[r],p=d();return l`<li class="row nc-row ${p?"off":""}" data-card=${r}>
            <span class="tile">${A(n)}</span>
            <div class="grow"><div class="label">${c}</div>${p?l`<div class="hint">${p}</div>`:m}</div>
            <button class="icon-btn grip" tabindex="-1" aria-label="Arrastar ${c}" title="Arrastar para mudar a ordem" @pointerdown=${h=>this._cardDragStart(h)} @click=${h=>h.preventDefault()}>${A("grip-vertical")}</button>
          </li>`})}
      </ol>
      ${o?l`<button class="add-line now-reset" @click=${()=>this._saveNowOrder(null)}>${A("rotate-ccw")}Voltar à ordem de sempre</button>`:m}`}_renderNowSearch(){return l`<form class="search-box home-search" role="search" @submit=${e=>{e.preventDefault(),this._toSearch(e.target.q.value.trim())}}>
      ${A("search")}
      <input type="search" name="q" placeholder="Procurar" aria-label="Procurar nos eventos" autocomplete="off" enterkeyhint="search" @input=${e=>{if(!e.target.value.trim())return;let t=e.target.value;e.target.value="",this._toSearch(t)}} />
      <kbd>/</kbd>
    </form>`}_ticket(e,{label:t,pill:a,when:s,stub:o,now:r,live:n=!1}){return l`<button class="hero-ev ticket ${n?"live":""}" style=${Q(this._colorOfEvent(e),this._dark)} @click=${()=>this._openEvent(e)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(e,r,n)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${t}</span><span class="tk-pill">${A("clock","sm")}${a}</span></span>
          <span class="hero-title">${e.summary}</span>
          <span class="tk-when">${s}</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-stub">${o}</span>
    </button>`}_ticketMany(e,{label:t,pill:a,now:s}){let o=e[0];return l`<div class="hero-ev ticket many" role="group" aria-label="${t}: ${j(e.length,"compromisso","compromissos")} às ${U(o.start)}" style=${Q(this._colorOfEvent(o),this._dark)}>
      <span class="tk-main">
        <span class="tk-clock">${this._clock(o,s)}</span>
        <span class="tk-info">
          <span class="tk-top"><span class="overline">${t}</span><span class="tk-pill">${A("clock","sm")}${a}</span></span>
          <span class="hero-title">${j(e.length,"compromisso","compromissos")}</span>
          <span class="tk-when"><b>${U(o.start)}</b> · hoje</span>
        </span>
      </span>
      <span class="tk-cut" aria-hidden="true"></span>
      <span class="tk-list">
        ${e.map(r=>{let n=this._cal(r.cal);return l`<button class="tk-row" style=${Q(this._colorOfEvent(r),this._dark)} @click=${()=>this._openEvent(r)}>
            ${this._kindIcon(r)}<span class="tk-row-tx"><b>${r.summary}</b><small>${[`at\xE9 ${U(r.end)}`,n&&n.name,r.location].filter(Boolean).join(" \xB7 ")}</small></span>${A("chevron-right")}
          </button>`})}
      </span>
    </div>`}_clock(e,t,a=!1){let r=y=>(y.getHours()%12*60+y.getMinutes())/720*2*Math.PI,n=(y,_)=>[40+_*Math.sin(y),40-_*Math.cos(y)],c=(y,_,C)=>{let E=_-y;for(;E<=0;)E+=2*Math.PI;if(E=Math.max(E,.42),E>=2*Math.PI-.01)return`M 40 ${40-C} A ${C} ${C} 0 1 1 ${39.99} ${40-C}`;let[b,w]=n(y,C),[S,M]=n(y+E,C);return`M ${b.toFixed(2)} ${w.toFixed(2)} A ${C} ${C} 0 ${E>Math.PI?1:0} 1 ${S.toFixed(2)} ${M.toFixed(2)}`},d=Array.from({length:12},(y,_)=>{let C=_/12*2*Math.PI,[E,b]=n(C,_%3?27:24),[w,S]=n(C,29);return Qs(E,b,w,S,_%3?"tick":"tick major")}),p="",h="",u=t;if(e){let y=e.end-e.start>=432e5;p=y?c(0,2*Math.PI,34):c(r(e.start),r(e.end),34),a&&!y&&(h=c(r(e.start),r(t),34)),u=a?t:e.start}let f=r(u),v=u.getMinutes()/60*2*Math.PI,[x,$]=n(f,15),[k,g]=n(v,23);return l`<svg viewBox="0 0 80 80" aria-hidden="true">
      <circle class="dial" cx="40" cy="40" r="30"></circle>
      ${d}
      ${p?vn(p,a?"span faint":"span"):m}
      ${h?vn(h,"span"):m}
      ${Qs(40,40,x,$,"hand hour")}
      ${Qs(40,40,k,g,"hand min")}
      <circle class="pin" cx="40" cy="40" r="3"></circle>
    </svg>`}_renderNoCalendars(){return l`<section class="page">
      ${this._renderHead("Agora",{text:"Nenhum calend\xE1rio no Home Assistant",tone:"off"})}
      <div class="panel"><div class="empty"><div class="em-icon">${A("calendar-plus")}</div><h3>Comece um calendário</h3><p>O CronologIA mostra os calendários do Home Assistant: um calendário local, o Google Agenda, o Outlook, feriados… Adicione um deles no Home Assistant e ele aparece aqui sozinho.</p></div></div>
      ${this._renderAddCalendars()}
    </section>`}_renderCalendar(){let e=new Date(this._now),t=this._cursor,a=this._mode,s=this._app("week_start",1),o,r,n;if(a==="mes"||a==="lista")o=`${ce(He[t.getMonth()])}${t.getFullYear()!==e.getFullYear()?` ${t.getFullYear()}`:""}`,r=()=>this._cursor=a==="lista"?F(t,-30):Ke(t,-1),n=()=>this._cursor=a==="lista"?F(t,30):Ke(t,1);else if(a==="semana"||a==="3dias"){let h=a==="3dias"?3:7,u=a==="3dias"?t:tt(t,s),f=F(u,h-1);o=u.getMonth()===f.getMonth()?`${u.getDate()}\u2013${f.getDate()} ${He[f.getMonth()].slice(0,3)}`:`${u.getDate()} ${He[u.getMonth()].slice(0,3)} \u2013 ${f.getDate()} ${He[f.getMonth()].slice(0,3)}`,r=()=>this._cursor=F(t,-h),n=()=>this._cursor=F(t,h)}else o=ne(t,e),r=()=>this._cursor=F(t,-1),n=()=>this._cursor=F(t,1);let c=[["mes","M\xEAs","layout-grid"],["semana","Semana","calendar-range"],["3dias","3 dias","columns-3"],["dia","Dia","calendar"],["lista","Lista","list"]],d;a==="semana"?d=this._renderTimeGrid(tt(t,s),7):a==="3dias"?d=this._renderTimeGrid(t,3):a==="dia"?d=this._renderTimeGrid(t,1):a==="lista"?d=this._renderList():d=this._renderMonth();let p=a==="mes"?t.getMonth()===e.getMonth()&&t.getFullYear()===e.getFullYear()&&xe(t,e):xe(t,e);return l`<section class="page cal-page">
      <div class="head-row"><p class="eyebrow"><span class="brand">${Sa()}Cronolog<span>IA</span></span>${this._userName()?l`<span class="sep"> · </span>Olá, ${this._userName()}`:""}</p>${this._renderChatBtn()}${this._renderMicBtn()}${this._renderTopActs()}</div>
      <div class="cal-top">
        <div class="cal-title">
          <h1 class="page-title">${o}</h1>
        </div>
        <div class="cal-nav">
          <button class="icon-btn" aria-label="Anterior" @click=${()=>{r(),this._scrollWeek=!0}}>${A("chevron-left")}</button>
          <button class="icon-btn" aria-label="Próximo" @click=${()=>{n(),this._scrollWeek=!0}}>${A("chevron-right")}</button>
        </div>
      </div>
      <div class="cal-tools">
        <div class="seg compact" role="tablist" aria-label="Modo">
          ${c.map(([h,u,f])=>l`<button class=${a===h?"on":""} role="tab" aria-selected=${a===h?"true":"false"} @click=${()=>this._setMode(h)}>${A(f)}<span>${u}</span></button>`)}
        </div>
        <button class="pick ${p?"on":""}" @click=${()=>{this._cursor=W(new Date),this._scrollWeek=!0}}>${A("sun")}<span>Hoje</span></button>
      </div>
      ${d}
    </section>`}_renderMonth(){let e=new Date(this._now),t=this._cursor,a=this._app("week_start",1),s=new Date(t.getFullYear(),t.getMonth(),1),o=tt(s,a),r=F(o,42),n=this._events(o,r),c=[];for(let u=0;u<42;u++){let f=F(o,u),v=Ge(n,f);c.push({d:f,list:v})}let d=c[35].d.getMonth()!==t.getMonth()?5:6,p=Ge(n,t),h={x:0,y:0};return l`
      <div class="month" @touchstart=${u=>(h.x=u.touches[0].clientX,h.y=u.touches[0].clientY)} @touchend=${u=>{let f=u.changedTouches[0].clientX-h.x,v=u.changedTouches[0].clientY-h.y;Math.abs(f)>60&&Math.abs(v)<50&&(this._cursor=Ke(t,f<0?1:-1))}}>
        <div class="wd">${[0,1,2,3,4,5,6].map(u=>l`<span>${Ce[(u+a)%7].slice(0,1).toUpperCase()}</span>`)}</div>
        <div class="cells">
          ${c.slice(0,d*7).map(({d:u,list:f})=>{let v=u.getMonth()!==t.getMonth(),x=[...new Set(f.map(k=>this._colorOfEvent(k).fill))].slice(0,4),$=this._dayState(f,u,e);return l`<button class="cell ${v?"out":""} ${xe(u,e)?"today":""} ${xe(u,t)?"sel":""} ${this._awayDay(u)?"away":""} ${$}" @click=${()=>this._cursor=u} aria-label="${ne(u,e)}${this._awayDay(u)?" (f\xE9rias)":""}: ${j(f.length,"evento","eventos")}${$==="all-done"?", tudo feito":$==="left"?", algo ficou para tr\xE1s":""}">
              <span class="num">${u.getDate()}</span>
              <span class="dots">${x.map(k=>l`<i style="background:${k}"></i>`)}${f.length>4?l`<b>+</b>`:m}</span>
            </button>`})}
        </div>
      </div>
      <div class="panel agenda day-panel">
        <div class="day-title ${xe(t,e)?"today":""}">
          <span class="dh-cal" aria-hidden="true"><small>${Ce[t.getDay()].slice(0,3)}</small><b>${t.getDate()}</b></span>
          <span class="dt-label">${ne(t,e)}</span>
          <button class="text-btn" @click=${()=>this._openForm({date:t})}>${A("plus")}Evento</button>
        </div>
        ${p.length?this._renderDayRows(p,t):l`<p class="empty-line">${this._store.loading(o,r)?"Carregando\u2026":"Nada marcado."}</p>`}
      </div>
    `}_renderTimeGrid(e,t){let a=new Date(this._now),s=Array.from({length:t},(g,y)=>F(e,y)),o=this._events(s[0],F(s[t-1],1)),r=Array.from({length:24},(g,y)=>y),n=this._app("week_start",1),c=g=>g.allDay&&!this._realEvent(g),d=g=>!c(g)&&(g.allDay||g.end-g.start>=12*36e5),p=s.map(g=>Ge(o,g).filter(d)),h=Math.max(0,...p.map(g=>g.length)),u=s.map(g=>Ge(o,g).filter(c)),f={fill:this._dark?"#4fd18f":"#1f9d63",ink:"#167a4b"},v=(g,y)=>{let _=y.filter(C=>this._rowDone(C)).length;return{done:_,total:y.length,all:_===y.length}},x=t>1?s:Array.from({length:7},(g,y)=>F(tt(this._cursor,n),y)),$=t>1?o:this._events(x[0],F(x[6],1)),k=g=>{let y=this._dayState(Ge($,g),g,a);return l`<button class="ws-day ${xe(g,a)?"today":""} ${xe(g,this._cursor)?"sel":""} ${y}" @click=${()=>this._cursor=g} aria-label="${ne(g,a)}${y==="all-done"?", tudo feito":y==="left"?", algo ficou para tr\xE1s":""}">
        <span>${Ce[g.getDay()]}</span><b>${g.getDate()}</b>
      </button>`};return l`
      ${t>1?l`<div class="week-strip" style="--n:${t}">${x.map(k)}</div>`:l`<div class="week-strip day-strip">${x.map(k)}</div>`}
      ${u.some(g=>g.length)?t===1?(()=>{let g=v(s[0],u[0]);return l`<button class="any-bar ${g.all?"all":""}" @click=${()=>this._openAnyDay(s[0])}>
                ${A(g.all?"circle-check":"list-checks")}<span>Qualquer hora</span><b>${g.done}/${g.total}</b>${A("chevron-right")}
              </button>`})():l`<div class="tgrid-any" style="--n:${t}">
              <span class="tg-label any-ic" title="Qualquer hora">${A("list-checks")}</span>
              ${u.map((g,y)=>{if(!g.length)return l`<span></span>`;let _=v(s[y],g);return l`<button class="tg-any ${_.all?"all":""}" aria-label="Qualquer hora, ${ne(s[y],a)}: ${_.done} de ${_.total} feitas" @click=${()=>this._openAnyDay(s[y])}>${_.done}/${_.total}</button>`})}
            </div>`:m}
      ${h?l`<div class="tgrid-allday" style="--n:${t}">
            <span class="tg-label">dia todo</span>
            ${p.map(g=>l`<div class="tg-adcol">${g.slice(0,3).map(y=>l`<button class="tg-ad ${this._checkOf(y)?"done":""}" style=${Q(this._checkOf(y)?f:this._colorOfEvent(y),this._dark)} @click=${()=>this._openEvent(y)}>${y.summary}</button>`)}${g.length>3?l`<span class="tg-admore">+${g.length-3}</span>`:m}</div>`)}
          </div>`:m}
      <div class="tgrid-scroll">
        <div class="tgrid ${t===1?"one":t===3?"three":"week"}" style="--n:${t};--hh:${nt}px">
          <div class="tg-hours">${r.map(g=>l`<span style="top:${g*nt}px">${g?`${String(g).padStart(2,"0")}h`:""}</span>`)}</div>
          ${s.map(g=>{let y=Ji(Ge(o,g).filter(E=>!d(E)),g),_=xe(g,a),C=(a.getHours()+a.getMinutes()/60)*nt;return l`<div class="tg-col ${_?"today":""}" @click=${E=>{if(E.target!==E.currentTarget)return;let b=E.offsetY;this._openForm({date:g,hour:Math.max(0,Math.min(23,Math.floor(b/nt)))})}}>
              ${y.map(({event:E,top:b,height:w,lane:S,lanes:M})=>{let q=Math.max(w*nt-2,nt/2-2),N=!!(E.kind&&E.kind.kind==="remedio"),le=!!this._checkOf(E);return l`<button class="tg-ev ${q<34?"short":""} ${N?"med":""} ${le?"done":""}" style="${Q(le?f:this._colorOfEvent(E),this._dark)}top:${b*nt}px;height:${q}px;left:calc(${S/M*100}% + 1px);width:calc(${100/M}% - 2px)" @click=${()=>this._openEvent(E)}>
                  <b>${N?A(le?"check":"pill"):le?"\u2713 ":""}${E.summary}</b>${q>=34?l`<small>${U(E.start)}${t===1&&E.location?` \xB7 ${E.location}`:""}${t===1&&N&&E.kind.dose?` \xB7 ${E.kind.dose}`:""}</small>`:m}
                </button>`})}
              ${_?l`<i class="tg-now" style="top:${C}px"></i>`:m}
            </div>`})}
        </div>
      </div>
    `}_renderList(){let e=new Date(this._now),t=this._query.trim(),a=fs(t),s,o;a?(s=F(W(e),-365),o=F(W(e),366)):(s=this._cursor,o=F(this._cursor,30));let r=this._events(s,o);a&&(r=r.filter(h=>fs(`${h.summary} ${h.location} ${h.description}`).includes(a)));let n=new Map,c=(h,u)=>{let f=L(h);n.has(f)||n.set(f,{d:h,list:[]}),n.get(f).list.push(u)};for(let h of r){let u=W(h.start<s?s:h.start);if(c(u,Ra(h,u)),a)continue;let f=h.allDay?F(W(new Date(h.end)),-1):W(new Date(h.end-1));for(let v=F(u,1);v<=f&&v<o;v=F(v,1))c(v,Ra(h,v))}let d=[...n.values()].sort((h,u)=>h.d-u.d),p=this._store.loading(s,o);return l`
      <label class="search-box">
        ${A("search")}
        <input type="search" data-q="buscar" placeholder="Procurar" .value=${this._query} @input=${h=>this._query=h.target.value} enterkeyhint="search" aria-label="Procurar em todos os eventos" />
        ${this._query?l`<button class="icon-btn" style="width:40px;height:40px" @click=${()=>this._query=""} aria-label="Limpar">${A("x")}</button>`:m}
      </label>
      ${a?l`<p class="page-sub" style="margin-top:0">${p?"Buscando\u2026":j(r.length,"evento encontrado","eventos encontrados")} · do último ano ao próximo</p>`:m}
      ${d.length?l`<div class="panel agenda">
            ${d.map(({d:h,list:u})=>l`${this._dayHead(h,u.length,()=>this._openDay(h,"dia"))}${this._renderDayRows(u,h)}`)}
          </div>`:l`<div class="panel"><div class="empty"><div class="em-icon">${A(a?"search":"calendar-check")}</div><h3>${a?"Nada encontrado":p?"Carregando\u2026":"Nada marcado"}</h3><p>${a?`Nenhum evento com \u201C${H(t,30)}\u201D.`:"Nenhum evento nos pr\xF3ximos 30 dias."}</p></div></div>`}
    `}_renderCalendarsTab(){let e=this._cals(),t=[];for(let n of e){let c=t.find(d=>d.label===n.group);c||t.push(c={label:n.group,list:[],off:[]}),(n.hidden?c.off:c.list).push(n)}let a=this._store?this._store.errors():new Map,s=this._writable(),o=this._defaultCal(),r=n=>l`<div class="row cal-row ${n.hidden?"off":""}" style=${Q(n.color,this._dark)}>
      <button class="tile" @click=${()=>this._openCalSheet(n)} aria-label="Personalizar ${n.name}">${A(n.icon)}</button>
      <button class="grow" style="text-align:left" @click=${()=>this._openCalSheet(n)}>
        <div class="label">${n.name}</div>
        <div class="hint">${[n.device,a.get(n.id)?"n\xE3o carregou":n.unavailable?"indispon\xEDvel":n.canCreate?n.canUpdate?"cria e edita":"cria eventos":"s\xF3 leitura"].filter(Boolean).join(" \xB7 ")}</div>
      </button>
      <span class="abre-sep" aria-hidden="true"></span><label class="switch"><input type="checkbox" role="switch" .checked=${ba(!n.hidden)} @change=${c=>this._saveCalPrefs(n.id,{hidden:c.target.checked?null:!0})} aria-label="Mostrar ${n.name}" /><span class="track"></span></label>
    </div>`;return l`
      ${t.map(n=>l`<div class="panel">
          ${this._secHead("calendar-days",n.label)}
          ${oe(n.list,c=>c.id,r)}
          ${n.off.length?l`<div class="cal-ocultos">${it(this,`cals:${n.label}`,"Ocultos",n.off.length,()=>oe(n.off,c=>c.id,r))}</div>`:m}
        </div>`)}
      <div class="panel" id="novos-eventos">
        ${this._secHead("calendar-plus","Novos eventos")}
        ${s.length?l`<label class="field" style="margin:4px 0 14px">
              <span class="flabel">Calendário padrão</span>
              <select class="select" @change=${n=>this._saveAppPrefs({default_calendar:n.target.value})}>
                ${s.map(n=>l`<option value=${n.id} ?selected=${n.id===o}>${n.name}</option>`)}
              </select>
            </label>`:l`<div class="row"><div class="hint" style="white-space:normal">Nenhum calendário aceita eventos novos.</div></div>`}
      </div>
      ${this._renderAddCalendars()}
    `}_renderAddCalendars(){let e=this._isAdmin(),t=(s,o,r,n)=>l`<button class="row" @click=${n}>
      <span class="tile" style=${Q(this._accent(),this._dark)}>${A(s)}</span>
      <span class="grow"><div class="label">${o}</div><div class="hint" style="white-space:normal">${r}</div></span>
      ${A("chevron-right")}
    </button>`,a=s=>()=>e?this._openInHA(`/config/integrations/dashboard/add?domain=${s}`):this._showToast("Pe\xE7a para um administrador do Home Assistant adicionar.");return l`<div class="panel">
      ${this._secHead("plus","Adicionar calend\xE1rios")}
      ${t("calendar-plus","Calend\xE1rio local","Fica no pr\xF3prio Home Assistant e aceita tudo: criar, editar, repetir.",a("local_calendar"))}
      ${t("calendar-days","Google Agenda","Integra\xE7\xE3o oficial do Home Assistant. Atualiza a cada 15 minutos.",a("google"))}
      ${t("briefcase","Outlook / Microsoft 365","Pelo MS365 Calendar (HACS) ou por um link .ics. Toque para ver como.",()=>this._openSheet("outlook",{}))}
      ${t("link","Link .ics (calend\xE1rio remoto)","Qualquer agenda publicada por link. S\xF3 leitura, atualiza uma vez por dia.",a("remote_calendar"))}
      ${t("party-popper","Feriados","Feriados nacionais e do seu estado.",a("holiday"))}
    </div>`}_openCalSheet(e){this._openSheet("calendar",{id:e.id,name:e.colorId||e.name!==e.origName?e.name:"",color:e.colorId,hidden:e.hidden})}async _saveCalSheet(){let e=this._form,t=this._cal(e.id);if(!t)return;let a=(e.name||"").trim();await this._saveCalPrefs(e.id,{name:a&&a!==t.origName?a:null,color:e.color||null,hidden:e.hidden?!0:null}),this._closeSheet(),this._showToast("Calend\xE1rio salvo")}_renderMenu(){return l`<section class="page more-menu">
      ${this._renderHead("Mais",null)}
      <ul class="panel menu-list" aria-label="Mais">
        ${Ba.filter(([e])=>e!=="rotinas"||this._scoreOn()).map(([e,t,a,s,o])=>l`<li>
            <button class="menu-row" data-k=${e} @click=${()=>this._go(t)}>
              <span class="mais-ic" aria-hidden="true">${A(s)}</span><span class="mb"><b>${a}</b><span>${o}</span></span>${A("chevron-right")}
            </button>
          </li>`)}
      </ul>
      ${this._renderFoot()}
    </section>`}_renderFoot(){return l`<p class="foot"><b>CronologIA</b><br />v${this._version} · Agenda da família, remédios, rotinas e placar.</p>`}_renderMore(){let e=this._view();if(e.tab==="menu")return this._renderMenu();let t=e.tab,a,s=null,o=e.config&&this._buscando("config"),r=()=>l`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderCorreriaPanel()} ${this._renderAiPanel()} ${this._aiOn()&&this.api.memoriaIa?this._renderMemoriaIa():m} ${this._aiOn()&&this.api.voiceStatus?this._renderVoicePanel():m} ${this._aiOn()?this._renderUsage():m} ${this._renderSensorsPanel()}`;if(o||e.config&&this._cfgTodas)a=l`${r()} ${this._renderDataPanel()} ${this._renderAppearance()} ${this._renderOptions()}`;else if(e.config)t==="integracoes"?a=l`${this._renderGerenciaPanel()} ${this._renderTodosSettings()} ${this._renderMemoriaSettings()} ${this._renderCorreriaPanel()} ${this._renderAiPanel()} ${this._aiOn()&&this.api.memoriaIa?this._renderMemoriaIa():m} ${this._aiOn()&&this.api.voiceStatus?this._renderVoicePanel():m} ${this._aiOn()?this._renderUsage():m} ${this._renderSensorsPanel()}`:t==="dados"?a=this._renderDataPanel():t==="aparencia"?a=this._renderAppearance():a=this._renderOptions();else if(t==="rotinas"){a=this._renderCatalog();let c=this._catalogCount();s={text:c?`${j(c,"cadastro","cadastros")}`:"Nada cadastrado ainda"}}else if(t==="recompensas")a=this._renderScoreSettings();else if(t==="avisos")a=this._renderAlertsPanel();else if(t==="ferias")a=this._renderAwayOptions(!1);else if(t==="sobre")a=rn({app:"CronologIA",version:this._version});else{a=this._renderCalendarsTab();let c=this._cals(),d=c.filter(p=>p.canCreate).length;s={text:c.length?`${j(c.length,"calend\xE1rio","calend\xE1rios")} \xB7 ${d?j(d,"com edi\xE7\xE3o","com edi\xE7\xE3o"):"s\xF3 leitura"}`:"Nenhum calend\xE1rio ainda"}}if(!e.config)return l`<section class="page more-page">${this._renderHead(Ns(e),s,m,!0)} ${a}</section>`;let n=c=>{c!==t&&(this._haptic("light"),this._go(Rs({name:"more",tab:c,config:!0}),!0))};return l`<section class="page more-page config-page">
      ${this._renderHead("Configura\xE7\xF5es",s,m,!0)}
      ${this._buscaCampo("config","Procurar",!1,"",l`<button type="button" class="dobrar-tudo" data-cabecas=".panel > .fold-head" data-escopo=".page" data-todas hidden></button>`)}<p class="busca-nada" id="config-nada" hidden>Nenhuma configuração com isso.</p>
      ${o?l`<div class="config-tudo">${a}</div>`:l`<div class="tabs-wrap"><div class="seg compact more-tabs" role="tablist" aria-label="Seções de Configurações" @scroll=${()=>this._markTabs()}>
        ${Jt.map(([c,d,p])=>l`<button class=${t===c?"on":""} role="tab" aria-selected=${t===c?"true":"false"} @click=${()=>n(c)}>${A(p)}<span>${d}</span></button>`)}
      </div><span class="tabs-fim esq" aria-hidden="true">${A("chevron-left")}</span><span class="tabs-fim dir" aria-hidden="true">${A("chevron-right")}</span></div>
      <div role="tabpanel" aria-label=${Jt.find(c=>c[0]===t)[1]}>${a}</div>`}
    </section>`}_buscaConfig(){let e=this.renderRoot&&this.renderRoot.querySelector(".config-page .config-tudo");if(!e)return;let t=this._buscaCartoes(e,"config"),a=this.renderRoot.querySelector("#config-nada");a&&(a.hidden=t||!this._buscando("config"))}_renderAppearance(){let e=this._accentDaily(),t=this._accent().id;return l`
      <div class="panel">
        ${this._secHead("contrast","Tema","Cada aparelho guarda a sua escolha.")}
        ${Go({theme:this._theme,onTheme:a=>this._setTheme(a),icon:A})}
      </div>
      <div class="panel">
        ${this._secHead("palette","Cor do app","Vale para todos os aparelhos.")}
        <div class="row switch-row daily-row">
          <div class="grow"><div class="label">Cor do dia</div><div class="hint">Muda a cor do app todo dia.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${a=>this._saveAppPrefs({accent_daily:a.target.checked?null:!1})} aria-label="Cor do dia" /><span class="track"></span></label>
        </div>
        ${Zo({palette:Qe,value:t,onPick:a=>this._saveAppPrefs({accent:a,accent_daily:!1})})}
      </div>
    `}_renderOptions(){let e=this._app("week_start",1),t=this._app("event_details",!1)===!0;return l`
      <div class="panel">
        ${this._secHead("calendar-plus","Adicionar")}
        <div class="row switch-row">
          <div class="grow"><div class="label">Local e notas</div><div class="hint" style="white-space:normal">Os campos Local e Notas no Adicionar.</div></div>
          <label class="switch"><input type="checkbox" role="switch" .checked=${t} @change=${a=>this._saveAppPrefs({event_details:a.target.checked?!0:null})} aria-label="Local e notas" /><span class="track"></span></label>
        </div>
      </div>
      <div class="panel">
        ${this._secHead("calendar-days","Semana","Vale para o calend\xE1rio e o placar.")}
        <div class="seg week-seg" role="radiogroup" aria-label="Início da semana">
          ${[[0,"Domingo"],[1,"Segunda"]].map(([a,s])=>l`<button class=${e===a?"on":""} role="radio" aria-checked=${e===a?"true":"false"} @click=${()=>this._saveAppPrefs({week_start:a})}>${A("calendar-days")}<span>${s}</span></button>`)}
        </div>
      </div>
      ${this._renderShortcut()}
    `}_renderShortcut(){return this._atalho?l`<div class="panel shortcut">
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
            ${A("copy")}Copiar
          </button></span
        >
      </label>
    </div>`:m}async _copyShortcut(){let e=this.renderRoot.querySelector("#cr-atalho");try{await navigator.clipboard.writeText(e.value),this._showToast("Caminho copiado")}catch{e.focus(),e.select(),this._showToast("Toque e segure no texto para copiar")}}_renderAwayOptions(e=!0){let t=this._away(),a=L(new Date(this._now)),s=(o,r)=>this._saveAppPrefs({away:{from:o,to:r<o?o:r}});return l`<div class="panel" id="ferias">
      ${e?this._secHead("plane","F\xE9rias","Rotinas, tarefas e manuten\xE7\xE3o pausadas."):m}
      <div class="row switch-row">
        <div class="grow"><div class="label">De férias</div><div class="hint">${t?`${de(I(t.from),new Date(this._now))} a ${de(I(t.to),new Date(this._now))}`:"Pausa as rotinas, tarefas e manuten\xE7\xF5es nos dias fora."}</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${!!t} @change=${o=>this._saveAppPrefs({away:o.target.checked?{from:a,to:L(F(I(a),4))}:null})} aria-label="De férias" /><span class="track"></span></label>
      </div>
      ${t?l`<div class="sub-op"><div class="sub-box"><div class="away-dates">
            ${Bt("De",t.from,o=>o&&s(o,t.to),{weekStart:this._app("week_start",1),bid:"away-from"})}
            ${Bt("At\xE9",t.to,o=>o&&s(t.from,o),{min:t.from,weekStart:this._app("week_start",1),bid:"away-to"})}
          </div>
          <span class="field-hint away-cal">${A("calendar-x")}<span>No Google, as rotinas saem desses dias e voltam em ${de(F(I(t.to),1),new Date(this._now))}.</span></span></div></div>`:m}
    </div>`}_camOk(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}_renderImportTiles(){let e=this._ai||{},t=this._camOk(),a=(s,o,r,n=!1,c="")=>l`<button type="button" class="imp-tile ${c?"no-cam":""}" ?disabled=${n} @click=${()=>s==="photos"?this._pickFiles("photos"):s==="scan"?this._openCamera():this._openImport(s,{},!0)}>${A(o)}<span>${r}</span>${c?l`<small>${c}</small>`:m}</button>`;return l`<div class="field imp-field">
        <span class="flabel">Trazer de mensagem ou foto</span>
        <div class="imp-tiles">
          ${a("text","clipboard-paste","Colar mensagem")}
          ${a("photos","images","Escolher fotos ou PDF",!e.images)}
          ${a("scan","scan-text","Digitalizar com\xA0IA",!e.images,t?"":"Precisa de https")}
        </div>
        ${e.images&&!t?l`<p class="imp-help">Em http a câmera não abre aqui: tire a foto pelo celular e use Escolher fotos ou PDF.</p>`:m}
      </div>
      ${e.ready?m:l`<div class="ai-box">${A("scan-text")}<span>Para ler mensagens e fotos, configure a IA do Home Assistant em Mais › Configurações › Integrações.</span></div>`}`}_memoriaIaCall(e,t={}){return this.api.memoriaIa(e,t)}_secHead(e,t,a=null){return l`<div class="mais-head"><span class="mais-ic" aria-hidden="true">${A(e)}</span><h2>${t}</h2></div>${a?l`<p class="panel-lead">${a}</p>`:m}`}async _loadUsage(){if(this.api.aiUsage){try{this._usage=await this.api.aiUsage()}catch{this._usage=null}this.requestUpdate()}}_renderUsage(){let e=this._ai||{};return Uo({u:this._usage,day:this._usageDay,onDay:t=>(this._usageDay=t,this.requestUpdate()),head:this._secHead("chart-column","Uso da IA","As chamadas do app para a IA. Os tokens s\xE3o estimados."),app:"CronologIA",using:[e.using&&e.using.id,e.photos&&e.photos.id],names:Object.fromEntries((e.entities||[]).map(t=>[t.id,t.name]))})}_aiOn(){return!this._app("ai_off",!1)}_renderSensorsPanel(){let e=this._app("sensors_on",!1)===!0,t=this._score&&this._score(),a=!!(t&&t.enabled&&t.participants.length),s=[["sensor.cronologia_remedios_hoje","doses a tomar hoje (com as atrasadas e a pr\xF3xima)"],["binary_sensor.cronologia_remedio_atrasado","liga quando um rem\xE9dio atrasa"],["sensor.cronologia_rotinas_pendentes","rotinas da casa que faltam hoje"],["sensor.cronologia_manutencoes_vencidas","manuten\xE7\xF5es vencidas e as pr\xF3ximas"],["sensor.cronologia_proximo","quando come\xE7a o pr\xF3ximo compromisso, com o t\xEDtulo e o local"],["binary_sensor.cronologia_ferias","liga no modo f\xE9rias"],...a?[["sensor.cronologia_placar","quem lidera o placar e os pontos"]]:[],...this._aiOn()?[["sensor.cronologia_ia_hoje","chamadas de IA hoje, com erros, cota e tokens estimados"]]:[]];return l`<div class="panel" id="sensores">
      ${this._secHead("activity","Sensores no Home Assistant","Para usar em pain\xE9is e automa\xE7\xF5es do Home Assistant.")}
      <div class="row switch-row">
        <div class="grow"><div class="label">Criar sensores</div><div class="hint" style="white-space:normal">A agenda, os remédios e o placar viram sensores no Home Assistant.</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${o=>this._saveAppPrefs({sensors_on:o.target.checked?!0:null})} aria-label="Criar sensores" /><span class="track"></span></label>
      </div>
      ${e?l`<div class="sub-op"><div class="sub-box sensor-list">${s.map(([o,r])=>l`<div class="sensor-row"><code>${o}</code><span>${r}</span></div>`)}</div></div>`:m}
      <div class="ha-events">
        <b>Eventos para automações</b>
        <span class="ha-ev-lead">Para marcar de fora do app, numa automação, numa rotina da Alexa ou numa etiqueta NFC. Funcionam com os sensores ligados ou não.</span>
        <div class="sensor-list">
          <div class="sensor-row"><code>cronologia_feito</code><span>com <code>nome: Filtro de água</code>${a?l` (e <code>quem: Davi</code>, se vale pontos)`:m}: a manutenção, a rotina ou o remédio de hoje com esse nome fica feito.</span></div>
          ${a?l`<div class="sensor-row"><code>cronologia_demerito</code><span>com <code>nome</code> e <code>quem</code>: desconta esse demérito de quem foi.</span></div>`:m}
        </div>
      </div>
    </div>`}_renderAiPanel(){let e=this._aiOn(),t=l`<div class="row switch-row">
        <div class="grow"><div class="label">Usar IA</div><div class="hint" style="white-space:normal">Leitura por IA, Conversar e Falar.</div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${e} @change=${p=>this._saveAppPrefs({ai_off:p.target.checked?null:!0})} aria-label="Usar IA" /><span class="track"></span></label>
      </div>`;if(!e)return l`<div class="panel" id="leitura-ia">
        ${this._secHead("sparkles","IA","Usa a IA configurada no Home Assistant.")}
        ${t}
      </div>`;let a=this._ai||{},s=a.entities||[],o=this._app("ai_entity",""),r=this._app("ai_photos",""),n=this._aiChecking?"off":a.ready&&a.images?"ok":a.ready?"warn":"bad",c=this._aiChecking?"Verificando\u2026":a.ready&&a.images?"Pronta para ler fotos":a.ready?"S\xF3 l\xEA mensagens":"N\xE3o configurada",d="";return a.ready&&a.using&&(d=`Usando ${a.using.name}${o?"":" (a IA padr\xE3o do Home Assistant)"}.`,a.photos&&(d+=` Para fotos, ${a.photos.name}.`)),a.reason&&(d=`${d} ${a.reason}`.trim()),l`<div class="panel" id="leitura-ia">
      ${this._secHead("sparkles","IA","Usa a IA configurada no Home Assistant.")}
      ${t}
      <div class="sub-op"><div class="sub-box">
      <div class="ai-state ${n}"><span class="dot"></span><div><b>${c}</b>${d?l`<span>${d}</span>`:m}</div></div>
      ${s.length||o||r?l`<label class="field" style="margin:14px 0 0">
              <span class="flabel">Para conversar</span>
              <select class="select" aria-label="IA para conversar" @change=${p=>this._chooseAi(p.target.value)}>
                <option value="" ?selected=${!o}>Padrão do Home Assistant</option>
                ${s.map(p=>l`<option value=${p.id} ?selected=${p.id===o}>${p.name}${p.available?"":" (indispon\xEDvel)"}</option>`)}
                ${o&&!s.some(p=>p.id===o)?l`<option value=${o} selected>${o} (não encontrada)</option>`:m}
              </select>
            </label>
            <label class="field" style="margin:14px 0 0">
              <span class="flabel">Para ler fotos e PDFs</span>
              <select class="select" aria-label="IA para ler fotos e PDFs" @change=${p=>this._chooseAi(p.target.value,"ai_photos")}>
                <option value="" ?selected=${!r}>Igual à de conversar</option>
                ${s.filter(p=>p.images||p.id===r).map(p=>l`<option value=${p.id} ?selected=${p.id===r}>${p.name}${p.available?"":" (indispon\xEDvel)"}</option>`)}
                ${r&&!s.some(p=>p.id===r)?l`<option value=${r} selected>${r} (não encontrada)</option>`:m}
              </select>
            </label>`:m}
      ${a.ready&&a.images?m:l`<div class="steps-box">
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
      <div class="ai-actions"><button class="btn outline" ?disabled=${this._aiChecking} @click=${()=>this._refreshAi()}>${A("rotate-ccw")}Verificar de novo</button></div>
    </div>`}_renderSheet(){if(!this._sheet)return m;let e=this._form||{},t=m,a=null;if(this._sheet==="event")t=this._renderEventSheet(),a=e.ev&&this._colorOfEvent(e.ev);else if(this._sheet==="form")t=this._renderFormSheet(),a=this._cal(e.cal)&&this._cal(e.cal).color;else if(this._sheet==="scope")t=this._renderScope();else if(this._sheet==="confirm")t=this._renderConfirm();else if(this._sheet==="catbulk")t=this._renderCatBulkSheet();else if(this._sheet==="import")t=this._renderImportSheet(),a=this._cal(e.target)&&this._cal(e.target).color;else if(this._sheet==="calendar"){t=this._renderCalSheet();let o=this._cal(e.id);a=me(e.color)||o&&o.color}else this._sheet==="export"?t=this._renderExportSheet():this._sheet==="outlook"?t=this._renderOutlookSheet():this._sheet==="nocal"?t=this._renderNoCalSheet():this._sheet==="maint"?t=this._renderMaintSheet():this._sheet==="anyday"?t=this._renderAnyDaySheet():this._sheet==="versions"?t=this._renderVersions():this._sheet==="backups"?t=this._renderBackups():this._sheet==="who"?t=this._renderWhoSheet():this._sheet==="parte"?t=this._renderPartSheet():this._sheet==="periodlog"?t=this._renderPeriodLogSheet():this._sheet==="todo"?(t=this._renderTodoSheet(),a=me(rt)):this._sheet==="bring"?t=this._renderBringSheet():this._sheet==="nowcards"?t=this._renderNowCardsSheet():this._sheet==="chat"?t=this._renderChatSheet():this._sheet==="extra"?t=this._renderExtraSheet():this._sheet==="demerit"?t=this._renderDemeritSheet():this._sheet==="prize"?t=this._renderPrizeSheet():this._sheet==="bill"&&(t=this._renderBillSheet(),a=me("ouro"));let s=a?`--rv-accent:${a.fill};--rv-accent-ink:${this._dark?a.fill:a.ink};--rv-accent-soft:${jt(a.fill,this._dark?.18:.14)};${Q(a,this._dark)}`:"";return l`
      <div class="scrim ${this._sheet==="chat"?"chat-scrim":""}" @click=${()=>this._fechar()}></div>
      <div class="sheet ${this._sheet==="chat"?"sheet-chat":""}" tabindex="-1" role="dialog" aria-modal="true" style=${s} @keydown=${o=>o.key==="Escape"&&this._fechar()}>
        <div class="grab"></div>
        ${t}
      </div>
      ${this._renderSair()}
    `}_guardaSalvar(e){let t=this._form||{};return e==="form"?t.kind==="tarefa"?"_saveTodoForm":t.kind?"_saveKindForm":"_saveForm":{calendar:"_saveCalSheet",prize:"_savePrize",catbulk:"_cselSave",demerit:"_saveDemeritForm",extra:"_saveExtra"}[e]||null}_sheetHead(e,t,a=""){return l`<div class="sheet-head">
      ${t?l`<button class="icon-btn back" @click=${t} aria-label="Voltar">${A("chevron-left")}</button>`:m}
      <h3 class="display">${A(a||Pc(e),"sh-ic")}${e}</h3>
      <button class="icon-btn" tabindex="-1" @click=${()=>this._fechar()} aria-label="Fechar">${A("x")}</button>
    </div>`}_renderEventSheet(){let e=this._form.ev,t=new Date(this._now),a=this._cal(e.cal),s;if(e.allDay){let r=F(e.end,-1);s=xe(r,e.start)?`${ne(e.start,t)} \xB7 ${this._anyTime(e)?"qualquer hora":"dia todo"}`:`${ce(de(e.start,t))} \u2013 ${de(r,t)} \xB7 ${j(ae(e.end,e.start),"dia","dias")}`}else xe(e.start,e.end)||e.end.getHours()===0&&e.end.getMinutes()===0&&ae(e.end,e.start)===1?s=`${ne(e.start,t)} \xB7 ${U(e.start)} \u2013 ${U(e.end)} (${Ht(e.end-e.start)})`:s=`${ce(de(e.start,t))}, ${U(e.start)} \u2013 ${de(e.end,t)}, ${U(e.end)}`;let o=e.start>t?ut(e.start-t):e.end>t?"acontecendo agora":"";return l`
      <div class="ev-head">
        <span class="ev-swatch"></span>
        <div class="ev-head-text">
          <h3 class="display">${e.summary}</h3>
          <p class="ev-cal">${a?a.name:e.cal}${o?l` · <b>${o}</b>`:m}</p>
        </div>
        <button class="icon-btn" tabindex="-1" @click=${()=>this._closeSheet()} aria-label="Fechar">${A("x")}</button>
      </div>
      <div class="ev-facts">
        <div class="fact">${A("clock")}<span>${s}</span></div>
        ${e.rrule?l`<div class="fact">${A("repeat")}<span>${Ne(e.rrule)}</span></div>`:m}
        ${e.location?l`<a class="fact link" href=${jc(e.location)} target="_blank" rel="noopener noreferrer">${A("map-pin")}<span>${e.location}</span>${A("external-link","sm")}</a>`:m}
        ${e.kind?this._renderKindFacts(e):!e.todo&&!e.gerencia?this._renderEventDone(e):m}
        ${e.description&&!e.kind?l`<div class="fact notes">${A("file-text")}<span>${wa(e.description).map(r=>r.url?l`<a href=${r.url} target="_blank" rel="noopener noreferrer">${r.url}</a>`:r.text)}</span></div>`:m}
      </div>
      ${a&&!a.canUpdate&&!a.canDelete?l`<p class="sheet-note">${A("lock")} Só leitura: este calendário não deixa editar pelo Home Assistant.</p>`:m}
      <div class="sheet-actions">
        ${a&&a.canDelete&&e.uid?l`<button class="btn danger" @click=${()=>this._askDelete(e)} aria-label="Apagar">${A("trash")}</button>`:m}
        ${this._writable().length?l`<button class="btn outline" @click=${()=>this._openForm({ev:e,copy:!0})}>${A("copy")}Duplicar</button>`:m}
        ${a&&this._canEdit(e.cal)&&e.uid?l`<button class="btn primary" @click=${()=>this._openForm({ev:e})}>${A("pencil")}Editar</button>`:m}
      </div>
    `}_renderEventDone(e){let t=new Date(this._now),a=this._checkOf(e),s={key:e.key,summary:e.summary};return a?l`<div class="kind-state">${A("circle-check")}<span>Feito${a.at?` ${ae(new Date(a.at),t)===0?"hoje":de(new Date(a.at),t)} \xE0s ${U(new Date(a.at))}`:""}${a.by?` \xB7 ${a.by}`:""}</span><button class="text-btn" @click=${()=>this._undoCheck(s,"evento")}>${A("undo-2")}Desfazer</button></div>`:(e.day?I(e.day):e.start)>=F(W(t),2)?m:l`<button class="btn outline kind-act ev-done-btn" @click=${()=>this._check(s,"evento").then(()=>this._closeSheet())}>${A("check")}Feito</button>`}_renderWhoseField(e,t){let a=this._peopleCals(t),s=new Set(a.map(n=>n.cal)),o=(n,c)=>{let d=this._cal(n);return l`<button class="pick list ${e.cal===n?"on":""}" style=${d?Q(d.color,this._dark):""} @click=${()=>this._setForm({cal:n})}><span class="dot"></span><span>${H(c,24)}</span></button>`},r=a.length?e.mode==="edit"?"De quem (mover)":"De quem":e.mode==="edit"?"Calend\xE1rio (mover)":"Calend\xE1rio";return l`<div class="field whose-field">
      <span class="flabel">${r}${this._cal(e.cal)?l`<span class="fl-val">· ${H(this._cal(e.cal).name,24)}</span>`:m}</span>
      <div class="chip-row">${a.map(n=>o(n.cal,n.name))}${t.filter(n=>!s.has(n.id)).map(n=>o(n.id,n.name))}</div>
    </div>`}_renderFormSheet(){let e=this._form;if(e.kind)return this._renderKindForm();let t=this._writable(),a=e.mode==="edit"?e.rid?t.filter(f=>f.id===e.cal):t.filter(f=>f.id===e.origCal||this._cal(e.origCal)&&this._cal(e.origCal).canDelete):t,s=new Date,o=this._app("week_start",1),r=f=>this._setForm({date:f,endDate:e.endDate&&e.endDate<f?"":e.endDate}),n=f=>{if(!f)return;let v=k=>{let[g,y]=k.split(":").map(Number);return g*60+y},x=Math.max(15,(v(e.end)-v(e.start)+1440)%1440||60),$=(v(f)+x)%1440;this._setForm({start:f,end:`${String(Math.floor($/60)).padStart(2,"0")}:${String($%60).padStart(2,"0")}`})},c=f=>{let[v,x]=e.start.split(":").map(Number),$=Math.min(1439,v*60+x+f);this._setForm({end:`${String(Math.floor($/60)).padStart(2,"0")}:${String($%60).padStart(2,"0")}`,endDate:""})},d=f=>{let[v,x]=(f||"0:0").split(":").map(Number);return v*60+x},p=(d(e.end)-d(e.start)+1440)%1440,h=e.endDate?null:Fe.find(f=>e.start===f.span[0]&&e.end===f.span[1])||null,u=!e.allDay&&!e.endDate&&d(e.end)<=d(e.start);return l`
      ${this._sheetHead(e.mode==="add"?"Adicionar":"Editar evento")}
      ${e.mode==="add"?this._renderModelChips(""):m}
      ${e.mode==="add"&&this._aiOn()?this._renderImportTiles():m}
      <label class="field">
        <span class="flabel">Título</span>
        <textarea class="ev-title-input grow" rows="1" data-obrigatorio="title" aria-required="true" aria-invalid=${this._falta==="title"?"true":"false"} .value=${e.title} placeholder="Ex.: Dentista, Reunião, Aniversário" @input=${f=>this._setForm({title:f.target.value})} @keydown=${f=>f.key==="Enter"&&!f.shiftKey&&(f.preventDefault(),this._saveForm())}></textarea>
      </label>
      ${a.length>1?this._renderWhoseField(e,a):m}
      <div class="field">
        <span class="flabel">Quando</span>
        <date-pick .value=${e.date} kind="futuro" .weekStart=${o} .bid=${"cr-date"} .label=${"Data"} @pick=${f=>f.detail.value&&r(f.detail.value)}></date-pick>
        ${e.allDay?l`<div class="field dp-field dp-ate">
              <span class="flabel">Até${e.endDate?l` <span class="tl">· ${j(ae(I(e.endDate),I(e.date))+1,"dia","dias")}</span>`:m}</span>
              <date-pick .value=${e.endDate||""} kind="nenhum" .none=${"Um dia"} .min=${e.date} .weekStart=${o} .bid=${"cr-ate"} .label=${"At\xE9"} @pick=${f=>this._setForm({endDate:f.detail.value>e.date?f.detail.value:""})}></date-pick>
            </div>`:m}
      </div>
      <div class="field ev-hours">
        <!-- 1.86.2: Quando is the day; Horário, the hours: the parts of the day and the lengths first, then from and until -->
        <div class="flabel-row"><span class="flabel">Horário<span class="fl-val">· ${e.allDay?"Dia todo":e.endDate?`${e.start} at\xE9 ${e.end}, ${_s(e.endDate)}`:h?h.label:`${e.start} at\xE9 ${e.end}`}</span></span>
          <label class="mini-switch"><span>Dia todo</span><span class="switch"><input type="checkbox" role="switch" .checked=${e.allDay} @change=${f=>this._setForm({allDay:f.target.checked})} aria-label="Dia todo" /><span class="track"></span></span></label>
        </div>
        ${e.allDay?m:l`<div class="chip-row dur c3" role="group" aria-label="Duração">
                ${Fe.map(f=>l`<button class="pick part ${h===f?"on":""}" aria-pressed=${h===f?"true":"false"} @click=${()=>this._setForm({start:f.span[0],end:f.span[1],endDate:""})}>${A(f.icon)}<span>${f.label}</span></button>`)}
                ${[[15,"15 min"],[30,"30 min"],[60,"1 h"]].map(([f,v])=>l`<button class="pick ${!h&&p===f&&!e.endDate?"on":""}" @click=${()=>c(f)}>${A("hourglass")}<span>${v}</span></button>`)}
              </div>
              <div class="time-row">
                ${Pe(e.start,n,{label:"Come\xE7a"})}
                <span class="tl">até</span>
                ${Pe(e.end,f=>this._setForm({end:f}),{label:"Termina"})}
              </div>
              ${u?l`<div class="field-hint">${A("info")}<span>Termina no dia seguinte.</span></div>`:m}`}
      </div>
      <div class="field">
        <span class="flabel">Repetir<span class="fl-val">· ${(_t.find(f=>f.id===e.repeat)||_t[0]).short}</span></span>
        <div class="seg rep-seg" role="radiogroup" aria-label="Repetir">${_t.map(f=>l`<button class=${e.repeat===f.id?"on":""} role="radio" aria-checked=${e.repeat===f.id?"true":"false"} title=${f.label} @click=${()=>this._setForm({repeat:f.id})}>${f.short}</button>`)}</div>
        ${e.repeat==="WEEKLY"?this._renderWeekDays(e):m}
        ${e.rrule&&yt(e.rrule)===e.repeat&&e.repeat!=="WEEKLY"&&Ne(e.rrule)!==(_t.find(f=>f.id===e.repeat)||{}).label?l`<div class="field-hint">${A("repeat")}<span>${Ne(e.rrule)}</span></div>`:m}
        ${e.rid?l`<div class="field-hint">${A("repeat")}<span>Este evento se repete.</span></div>`:m}
      </div>
      ${this._app("event_details",!1)===!0||e.details?l`<div class="field fold-txt">
              <span class="flabel">Local${(e.location||"").trim()?l`<span class="fl-val">· ${H(e.location.trim(),40)}</span>`:m}</span>
              <textarea class="grow" rows="1" aria-label="Local" .value=${e.location} placeholder="Endereço, sala ou link" @keydown=${f=>f.key==="Enter"&&!f.shiftKey&&f.preventDefault()} @input=${f=>this._setForm({location:f.target.value})}></textarea>
            </div>
            <div class="field fold-txt">
              <span class="flabel">Notas${(e.notes||"").trim()?l`<span class="fl-val">· ${H(e.notes.trim().split(`
`)[0],40)}</span>`:m}</span>
              <textarea rows="3" aria-label="Notas" .value=${e.notes} placeholder="Detalhes, o que levar…" @input=${f=>this._setForm({notes:f.target.value})}></textarea>
            </div>`:m}
      <div class="sheet-actions">
        <button class="btn outline" @click=${()=>this._fechar()}>${A("x")}Cancelar</button>
        <button class="btn primary" ?disabled=${e.saving||!(e.title||"").trim()} @click=${()=>this._saveForm()}>${A(e.mode==="add"?"plus":"check")}${e.saving?"Salvando\u2026":e.mode==="add"?"Criar evento":"Salvar"}</button>
      </div>
    `}_renderScope(){let e=this._form,t=e.action==="edit",a=(s,o,r,n=!1)=>l`<button class="imp-opt ${n?"danger":""}" @click=${()=>this._applyScope(s)}>
      <span class="imp-ic">${A(s==="one"?"calendar-check":s==="future"?"calendar-range":"calendar-x")}</span>
      <span class="imp-tx"><b>${o}</b><small>${r}</small></span>${A("chevron-right")}
    </button>`;return l`
      ${this._sheetHead(t?"Mudar evento que se repete":"Apagar evento que se repete")}
      <p class="sheet-note top">“${H(e.title,40)}” se repete. O que você quer ${t?"mudar":"apagar"}?</p>
      <div class="imp-options">
        ${a("one","S\xF3 este evento",t?"Os outros continuam como est\xE3o":"Os outros continuam na agenda")}
        ${a("future","Este e os pr\xF3ximos",t?"Os anteriores ficam como estavam":"Os anteriores continuam na agenda")}
        ${t?m:a("all","Toda a s\xE9rie","Apaga todas as repeti\xE7\xF5es",!0)}
      </div>
    `}_renderConfirm(){let e=this._form,t=e.icon||(/^Apagar/.test(e.label)?"trash":/^Restaurar/.test(e.label)?"archive-restore":/^Importar/.test(e.label)?"upload":/^Pular/.test(e.label)?"skip-forward":"circle-alert");return l`
      <div class="sheet-head"><h3 class="display">${A(t,"sh-ic")}${e.title}</h3></div>
      <p class="confirm-text">${e.text}</p>
      <div class="sheet-actions">
        <button class="btn outline" @click=${()=>this._fechar()}>${A("x")}Cancelar</button>
        <button class="btn ${e.danger||/^Apagar/.test(e.label)?"danger":"primary"}" @click=${()=>e.run()}>${A(t)}${e.label}</button>
      </div>
    `}_renderImportSheet(){let e=this._form,t=this._aiOn(),a=t?this._ai||{}:{},s=this._writable(),o=this._cal(e.target),r=()=>{if(this._importToken=0,this._parentSheet)return this._fechar();if(this._passo&&history.state&&history.state.rvStep)return history.go(history.state.rvOver?-2:-1);this._setForm({step:"pick",error:null,note:null})},n=e.error?l`<div class="imp-error">${A("circle-alert")}<span>${e.error}</span></div>`:m,c=e.images&&e.images.length?l`<div class="thumbs">${e.images.map(p=>p.pdf?l`<span class="thumb-pdf" title=${p.nome||"PDF"}>${A("file-text")}</span>`:l`<img src=${p.url} alt="" />`)}</div>`:m,d=l`<div class="imp-error soft">${A("sparkles")}<span>${a.reason||"Para ler mensagens e fotos, o Home Assistant precisa de uma integra\xE7\xE3o de IA com tarefa de IA."}
      <button class="text-btn inline" @click=${()=>this._goAiSettings()}>${A("sparkles")}Ver IA</button></span></div>`;if(e.step==="voice")return this._renderVoiceStep(r);if(e.step==="text")return l`
        ${this._sheetHead(e.heard?"O que voc\xEA disse":"Colar mensagem",r)}
        <label class="field">
          <span class="flabel">Mensagem</span>
          <textarea rows="7" .value=${e.text} placeholder="Cole aqui o convite, a mensagem do WhatsApp ou o e-mail…" @input=${p=>this._setForm({text:p.target.value,error:null})}></textarea>
        </label>
        ${n} ${a.ready?m:d}
        <div class="sheet-actions">
          ${this._clipOk()?l`<button class="btn outline" @click=${()=>this._pasteClipboard()}>${A("clipboard-paste")}Colar</button>`:m}
          <button class="btn primary" ?disabled=${!(e.text||"").trim()||!a.ready} @click=${()=>this._readText()}>${A("sparkles")}Encontrar eventos</button>
        </div>
        
      `;if(e.step==="loading")return l`
        ${this._sheetHead("Lendo\u2026")}
        ${c}
        <div class="imp-loading"><span class="spin">${A("loader-circle")}</span><span>${e.loadingText||"Lendo\u2026"}</span></div>
        <div class="sheet-actions"><button class="btn outline" @click=${()=>(this._importToken=0,this._setForm({step:e.prevStep||"pick"}))}>${A("x")}Cancelar</button></div>
      `;if(e.step==="review"){let p=e.items.filter(f=>f.on&&(f.title||"").trim()).length,h=e.provider==="ics"?`do arquivo ${H(e.fileName||".ics",28)}`:e.provider?`lidos por ${e.provider}`:"",u=new Date;return l`
        ${this._sheetHead("Revisar eventos",r)}
        ${c}
        ${e.heard?l`<p class="heard">${A("mic")}<span>“${e.heard}”</span></p>`:m}
        <p class="sheet-note top">${j(e.items.length,"evento encontrado","eventos encontrados")}${e.provider==="ics"&&h?` \xB7 ${h}`:""}.</p>
        ${e.note?l`<div class="imp-error soft">${A("sparkles")}<span>${e.note}</span></div>`:m}
        <div class="rv-list">
          ${e.items.map((f,v)=>l`<div class="rv-card ${f.on?"":"off"}">
              <div class="rv-top">
                <button class="check ${f.on?"on":""}" role="checkbox" aria-checked=${f.on?"true":"false"} aria-label="Incluir" @click=${()=>this._setItem(v,{on:!f.on})}>${A("check")}</button>
                <textarea class="rv-title" rows="1" data-size="off" .value=${f.title} aria-label="Título" @keydown=${x=>x.key==="Enter"&&!x.shiftKey&&x.preventDefault()} @input=${x=>this._setItem(v,{title:x.target.value})}></textarea>
                <button class="icon-btn mini" aria-label="Remover" @click=${()=>this._setForm({items:e.items.filter((x,$)=>$!==v)})}>${A("x")}</button>
              </div>
              <div class="rv-when">
                ${Fo(f.date,x=>this._setItem(v,{date:x}),{label:"Data",cls:"sm",weekStart:this._app("week_start",1)})}
                ${f.start?l`<span class="rv-times">${Pe(f.start,x=>this._setItem(v,{start:x}),{label:"Come\xE7a",cls:"sm"})}<span>–</span>${Pe(f.end,x=>this._setItem(v,{end:x}),{label:"Termina",cls:"sm"})}</span>`:l`<button class="pick ghost" @click=${()=>this._setItem(v,{start:"09:00",end:"10:00"})}>${A("clock")}<span>Dia todo</span></button>`}
              </div>
              <p class="rv-meta">${ce(ne(I(f.date),u))}${f.end_date?` at\xE9 ${de(I(f.end_date),u)}`:""}${f.location?` \xB7 ${f.location}`:""}${f.repeat||f.rrule?` \xB7 ${f.rrule?Ne(f.rrule):_t.find(x=>x.id===f.repeat.toUpperCase()).label}`:""}</p>
            </div>`)}
        </div>
        ${a.images&&e.provider!=="ics"?l`<div class="more-row">
              <button class="pick" @click=${()=>this._pickFiles("photos")}>${A("images")}<span>Mais fotos</span></button>
              <button class="pick" @click=${()=>this._openCamera()}>${A("scan-text")}<span>Digitalizar mais</span></button>
            </div>`:m}
        ${s.length>1?l`<div class="field">
              <span class="flabel">Adicionar em</span>
              <div class="chip-row">${s.map(f=>l`<button class="pick list ${e.target===f.id?"on":""}" style=${Q(f.color,this._dark)} @click=${()=>this._setForm({target:f.id})}><span class="dot"></span><span>${H(f.name,24)}</span></button>`)}</div>
            </div>`:m}
        <div class="sheet-actions">
          <button class="btn primary" ?disabled=${!p||e.adding} @click=${()=>this._importAdd()}>
            ${A("plus")}${e.adding?"Adicionando\u2026":p?`Adicionar ${j(p,"evento","eventos")}${o&&s.length<=1?` em ${H(o.name,16)}`:""}`:"Nenhum evento marcado"}
          </button>
        </div>
      `}return l`
      ${this._sheetHead("Trazer eventos")}
      <div class="imp-options">
        ${t?l`<button class="imp-opt" ?disabled=${!a.ready} @click=${()=>(this._passoEntra(),this._setForm({step:"text",error:null}),this._focusSheetText())}>
          <span class="imp-ic">${A("message-square-text")}</span><span class="imp-tx"><b>Colar mensagem</b><small>WhatsApp, e-mail, convite</small></span>${A("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!a.images} @click=${()=>this._pickFiles("photos")}>
          <span class="imp-ic">${A("images")}</span><span class="imp-tx"><b>Escolher fotos ou PDF</b><small>Prints, fotos da galeria ou um PDF</small></span>${A("chevron-right")}
        </button>
        <button class="imp-opt" ?disabled=${!a.images} @click=${()=>this._openCamera()}>
          <span class="imp-ic">${A("scan-text")}</span><span class="imp-tx"><b>Digitalizar com IA</b><small>${this._camOk()?"Fotografe um convite ou cart\xE3o de consulta":"Neste endere\xE7o (http) a c\xE2mera n\xE3o abre: precisa de https"}</small></span>${A("chevron-right")}
        </button>`:m}
        <button class="imp-opt" @click=${()=>this._pickFiles("ics")}>
          <span class="imp-ic">${A("file-text")}</span><span class="imp-tx"><b>Arquivo .ics</b><small>Convite de e-mail ou exportação de outra agenda</small></span>${A("chevron-right")}
        </button>
      </div>
      ${t&&!a.images?d:m}
      ${n}
    `}_renderCalSheet(){let e=this._form,t=this._cal(e.id);if(!t)return this._sheetHead("Calend\xE1rio");let a=me(e.color)||t.color;return l`
      ${this._sheetHead("Personalizar")}
      <div class="preview-tile" style=${Q(a,this._dark)}>
        <span class="tile">${A(t.icon)}</span>
        <span class="lc-main"><span class="lc-title">${(e.name||"").trim()||t.origName}</span><span class="lc-meta">${t.group}${t.device?` \xB7 ${t.device}`:""}</span></span>
      </div>
      <label class="field">
        <span class="flabel">Nome no app</span>
        <input type="text" maxlength="60" .value=${e.name} placeholder=${t.origName} @input=${s=>this._setForm({name:s.target.value})} />
      </label>
      <div class="field">
        <span class="flabel">Cor</span>
        <div class="swatches">${Qe.map(s=>l`<button class="sw ${a.id===s.id?"on":""}" style="--c:${s.fill}" aria-label=${s.label} @click=${()=>this._setForm({color:s.id})}>${a.id===s.id?A("check"):m}</button>`)}</div>
      </div>
      <div class="row" style="border:0;padding-top:0">
        <div class="grow"><div class="label">Mostrar na agenda</div><div class="hint">${t.canCreate?t.canUpdate?"Cria e edita eventos":"Cria eventos":"S\xF3 leitura"} · <code>${t.id}</code></div></div>
        <label class="switch"><input type="checkbox" role="switch" .checked=${!e.hidden} @change=${s=>this._setForm({hidden:!s.target.checked})} aria-label="Mostrar na agenda" /><span class="track"></span></label>
      </div>
      ${this._isAdmin()?l`<button class="menu-row" @click=${()=>this._openInHA(`/calendar?entity_id=${t.id}`)}>${A("external-link")}Abrir na tela padrão do HA</button>`:m}
      <div class="sheet-actions">
        <button class="btn outline" @click=${()=>this._setForm({name:"",color:null,hidden:!1})}>${A("rotate-ccw")}Padrão</button>
        <button class="btn primary" @click=${()=>this._saveCalSheet()}>${A("check")}Salvar</button>
      </div>
    `}_renderExportSheet(){let e=this._form,t=this._cals(),[a,s]=this._exportRange(e.range),o=e.cals.length?this.api.exportUrl({calendars:e.cals,start:Ee(a),end:Ee(s)}):null,r=n=>this._setForm({cals:e.cals.includes(n)?e.cals.filter(c=>c!==n):[...e.cals,n]});return l`
      ${this._sheetHead("Exportar agenda")}
      <div class="field">
        <span class="flabel">Calendários</span>
        <div class="chip-row">${t.map(n=>l`<button class="pick list ${e.cals.includes(n.id)?"on":""}" style=${Q(n.color,this._dark)} @click=${()=>r(n.id)}><span class="dot"></span><span>${H(n.name,24)}</span></button>`)}</div>
      </div>
      <div class="field">
        <span class="flabel">Período</span>
        <div class="chip-row">
          ${[["3m","Pr\xF3ximos 3 meses"],["12m","Pr\xF3ximos 12 meses"],["year","\xDAltimo ano e pr\xF3ximo"]].map(([n,c])=>l`<button class="pick ${e.range===n?"on":""}" @click=${()=>this._setForm({range:n})}>${A("calendar-range")}<span>${c}</span></button>`)}
        </div>
      </div>
      <p class="sheet-note">Cada repetição vira um evento no arquivo. Abre no Google Agenda, no Outlook e no iPhone.</p>
      <div class="sheet-actions">
        ${o&&this.api.exportUrl({calendars:["calendar.x"],start:"a",end:"b"})?l`<a class="btn primary" href=${o} download @click=${()=>setTimeout(()=>this._closeSheet(),300)}>${A("download")}Baixar .ics</a>`:l`<button class="btn primary" ?disabled=${!o} @click=${()=>this._showToast("Na pr\xE9via os arquivos n\xE3o s\xE3o baixados.")}>${A("download")}Baixar .ics</button>`}
      </div>
    `}_renderOutlookSheet(){let e=this._isAdmin();return l`
      ${this._sheetHead("Outlook no Home Assistant")}
      <p class="sheet-note top">O CronologIA mostra o Outlook quando ele está no Home Assistant. Há dois caminhos:</p>
      <div class="help-card">
        <b>${A("briefcase")}MS365 Calendar (HACS)</b>
        <p>Cria calendários normais no Home Assistant e, com a opção de editar ligada, deixa <b>criar, mudar e apagar</b> eventos do Outlook por aqui. Precisa de um registro de app no Microsoft Entra (Azure), que é gratuito; desde 2024 isso pede uma conta de trabalho/escola ou um diretório do Entra.</p>
        <a class="text-btn" href="https://rogerselwyn.github.io/MS365-Calendar/" target="_blank" rel="noopener noreferrer">Ver o passo a passo ${A("external-link","sm")}</a>
      </div>
      <div class="help-card">
        <b>${A("link")}Link .ics publicado</b>
        <p>No Outlook na web: Configurações › Calendário › Calendários compartilhados › Publicar um calendário, e copie o link ICS. No Home Assistant, adicione um <b>Calendário remoto</b> com esse link. É só leitura e atualiza uma vez por dia.</p>
        ${e?l`<button class="text-btn" @click=${()=>this._openInHA("/config/integrations/dashboard/add?domain=remote_calendar")}>Adicionar calendário remoto ${A("chevron-right","sm")}</button>`:m}
      </div>
      <p class="sheet-note">Dica: vinculando a mesma agenda (Google ou Outlook) no app da Alexa, o que você pedir por voz também aparece aqui.</p>
    `}_renderNoCalSheet(){return l`
      ${this._sheetHead("Nenhum calend\xE1rio aceita eventos")}
      <p class="sheet-note top">Os calendários daqui são só de leitura. Adicione um que aceite edição:</p>
      ${this._renderAddCalendars()}
    `}_renderCamera(){let e=this._cam;if(!e)return m;let t=e.shots.length;return l`
      <div class="cam" role="dialog" aria-label="Digitalizar com IA">
        <video playsinline muted autoplay></video>
        ${e.flash?l`<div class="cam-flash" .key=${e.flash}></div>`:m}
        <div class="cam-top">
          <button class="cam-btn" aria-label="Fechar" @click=${()=>this._closeCamera()}>${A("x")}</button>
          <span class="cam-title">${e.chat?"Tirar foto":"Digitalizar com IA"}</span>
          ${e.torchOk?l`<button class="cam-btn ${e.torch?"on":""}" aria-label="Lanterna" @click=${()=>this._toggleTorch()}>${A("zap")}</button>`:l`<span class="cam-btn ghost"></span>`}
        </div>
        ${e.status==="error"?l`<div class="cam-msg">${A("camera")}<p>${e.error}</p><button class="btn primary" @click=${()=>this._cameraFallback()}>${A("images")}Escolher foto</button></div>`:l`<div class="cam-frame"><i></i><i></i><i></i><i></i></div>
              <p class="cam-hint">${e.status==="starting"?"Abrindo a c\xE2mera\u2026":t?`${j(t,"foto","fotos")}. Fotografe outra ou toque em Pronto.`:"Enquadre o convite ou o cart\xE3o e toque no bot\xE3o"}</p>`}
        <div class="cam-bottom">
          <div class="cam-shots">${e.shots.slice(-3).map(a=>l`<img src=${a.url} alt="" />`)}${t>3?l`<span>+${t-3}</span>`:m}</div>
          <button class="cam-shutter" aria-label="Fotografar" ?disabled=${e.status!=="live"||t>=6} @click=${()=>this._shoot()}><span></span></button>
          <button class="cam-done" ?disabled=${!t} @click=${()=>this._useShots()}>${A("check")}Pronto${t?` (${t})`:""}</button>
        </div>
      </div>
    `}_renderToast(){if(!this._toast)return m;let e=this._toast;return l`<div class="toast ${this._sheet?"has-sheet":""}" role="status">
      <span>${e.text}</span>
      ${e.action?l`<button @click=${()=>{this._toast=null,e.action.run()}}>${A(e.action.icon||(e.action.label==="Desfazer"?"undo-2":"arrow-right"))}${e.action.label}</button>`:m}
    </div>`}};customElements.get("cronologia-app")||customElements.define("cronologia-app",Ks);Gs();var Hc=document.getElementById("app"),Js=document.createElement("cronologia-app");Js.env=Pi();Js.api=new Da;Hc.replaceChildren(Js);})();
