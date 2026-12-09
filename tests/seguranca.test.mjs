// A CSP das páginas (lib/seguranca.js, igual nos apps em Node): só os scripts do próprio app rodam, pelo hash.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { csp, desfazer } from "../cronologia/rootfs/app/lib/seguranca.js";

const h = (t) => "'sha256-" + createHash("sha256").update(t, "utf8").digest("base64") + "'";
const scriptSrc = (pol) => /script-src ([^;]*);/.exec(pol)[1].split(" ");

test("sem script na página, só os arquivos do app", () => {
  const pol = csp('<script src="app.js"></script>');
  assert.deepEqual(scriptSrc(pol), ["'self'"]);
  for (const parte of ["default-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-ancestors 'self'", "form-action 'self'"]) assert.ok(pol.includes(parte), parte);
  assert.equal(csp(), csp(""));
  assert.ok(csp("", { connect: "ws: wss:" }).includes("connect-src 'self' blob: data: ws: wss:;"));
  assert.ok(csp("", { img: "https:" }).includes("img-src 'self' blob: data: https:;"));
});

test("o script escrito na página entra pelo hash, sem repetir e sem o de dados", () => {
  const corpo = "<script>window.a = 'Baixando…';</script>\r\n<SCRIPT type=\"module\">x()\r\n</SCRIPT>" +
    '<script type="application/json">{"a": 1}</script><script>window.a = \'Baixando…\';</script>';
  const src = scriptSrc(csp(Buffer.from(corpo, "utf8")));
  assert.deepEqual(src, ["'self'", h("window.a = 'Baixando…';"), h("x()\n")]);
  assert.ok(!src.includes("'unsafe-inline'"));
});

test("o onclick entra pelo hash do texto que o navegador lê", () => {
  const corpo = '<a onclick="if(history.length>1){history.back();return false}">v</a>' +
    "<select onchange='location.replace(&quot;?a=1&amp;b=2&quot;)'></select><b ONCLICK=\"x&#39;y&#x27;\"></b>";
  assert.deepEqual(scriptSrc(csp(corpo)), ["'self'", "'unsafe-hashes'", h("if(history.length>1){history.back();return false}"),
    h('location.replace("?a=1&b=2")'), h("x'y'")]);
  assert.equal(desfazer("&lt;&GT;&nbsp;&#0;&#x110000;&naoexiste;"), "<> &#0;&#x110000;&naoexiste;");
});

test("guarda só as últimas páginas", () => {
  for (let i = 0; i < 12; i++) assert.ok(csp(`<script>${i}</script>`).includes(h(String(i))));
});
