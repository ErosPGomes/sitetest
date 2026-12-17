/* Prévia com tempo limitado: só abre com link assinado (?t=...). Gerado pelo arquivo local do Eros. */
(function () {
  var PUB = {"kty":"EC","crv":"P-256","x":"L0ZR0YwXfHiMX9hDSIGwPuYRjQoQXHRwL6l-HS-BqlA","y":"oWwhKiCoUGazE57h1dTm-KR9C6iH05FcfnM6ZXFlqK4"};
  var KEY = "gate:" + location.pathname;
  var WA = "https://wa.me/5541988122525?text=" + encodeURIComponent("Olá, Eros! A prévia do site da Xavantes encerrou. Pode liberar de novo?");
  var d = document.documentElement;
  d.classList.add("gate-wait");
  var css = document.createElement("style");
  css.textContent =
    "html.gate-wait body{opacity:0!important}" +
    "html.gate-lock body>*:not(#gate){display:none!important}html.gate-lock body{opacity:1!important;overflow:hidden}" +
    "#gate{position:fixed;inset:0;z-index:2147483647;background:#0d1b3f;color:#fff;display:flex;align-items:center;justify-content:center;padding:32px;font-family:'Instrument Sans',system-ui,sans-serif;text-align:center}" +
    "#gate .bx{max-width:460px}#gate img{display:block;height:44px;width:auto;margin:0 auto 34px}#gate h1{font-family:'Archivo',system-ui,sans-serif;font-size:clamp(26px,4vw,36px);line-height:1.1;margin:0 0 14px}" +
    "#gate p{color:rgba(255,255,255,.78);font-size:17px;line-height:1.5;margin:0 0 28px}#gate a{display:inline-flex;gap:10px;align-items:center;background:#d5222c;color:#fff;text-decoration:none;font-weight:600;padding:15px 26px;border-radius:999px}" +
    "#gate-badge{position:fixed;left:18px;bottom:18px;z-index:2147483646;background:rgba(13,27,63,.92);color:#fff;font:600 13px/1 'Instrument Sans',system-ui,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25);letter-spacing:.02em}" +
    "#gate-badge b{color:#ff9aa0;font-variant-numeric:tabular-nums;margin-left:6px}";
  document.head.appendChild(css);

  function b64(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function hm(ms) { return new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }

  function lock(title, text) {
    var show = function () {
      var g = document.getElementById("gate");
      if (!g) { g = document.createElement("div"); g.id = "gate"; document.body.appendChild(g); }
      g.innerHTML = '<div class="bx"><img src="img/logo-branco.png" alt="Xavantes Contabilidade"><h1>' + title + "</h1><p>" + text +
        '</p><a href="' + WA + '" target="_blank" rel="noopener">Falar com o Eros no WhatsApp</a></div>';
      var bd = document.getElementById("gate-badge"); if (bd) bd.remove();
      d.classList.add("gate-lock"); d.classList.remove("gate-wait");
    };
    document.body ? show() : document.addEventListener("DOMContentLoaded", show);
  }

  function run(end) {
    d.classList.remove("gate-wait");
    var bd = document.createElement("div"); bd.id = "gate-badge";
    var tick = function () {
      var left = end - Date.now();
      if (left <= 0) { clearInterval(iv); lock("Esta prévia foi encerrada", "O tempo de visualização terminou. Para ver a página de novo, peça um novo acesso."); return; }
      var m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
      bd.innerHTML = "Prévia<b>" + m + ":" + (s < 10 ? "0" : "") + s + "</b>";
    };
    var iv = setInterval(tick, 1000);
    var add = function () { document.body.appendChild(bd); tick(); };
    document.body ? add() : document.addEventListener("DOMContentLoaded", add);
  }

  var q = new URLSearchParams(location.search).get("t");
  if (q) { try { localStorage.setItem(KEY, q); } catch (e) {} history.replaceState(null, "", location.pathname + location.hash); }
  var tok = q; if (!tok) { try { tok = localStorage.getItem(KEY); } catch (e) {} }
  if (!tok || tok.indexOf(".") < 0 || !window.crypto || !crypto.subtle) { lock("Prévia restrita", "Esta página é uma prévia privada e só abre pelo link de acesso enviado pelo Eros."); return; }

  var parts = tok.split(".");
  crypto.subtle.importKey("jwk", PUB, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"])
    .then(function (k) { return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, b64(parts[1]), new TextEncoder().encode(parts[0])); })
    .then(function (ok) {
      if (!ok) throw 0;
      var p = JSON.parse(new TextDecoder().decode(b64(parts[0])));
      var now = Date.now();
      if (now < p.s - 60000) { lock("Esta prévia ainda não abriu", "O acesso libera às " + hm(p.s) + ". Volte neste horário pelo mesmo link."); return; }
      if (now >= p.e) { lock("Esta prévia foi encerrada", "O tempo de visualização terminou. Para ver a página de novo, peça um novo acesso."); return; }
      run(p.e);
    })
    .catch(function () { lock("Prévia restrita", "Este link de acesso não é válido. Peça um novo link ao Eros."); });
})();
