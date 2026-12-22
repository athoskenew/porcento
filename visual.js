/* Figura viva: redesenha a cada cálculo com os números que app.js já calculou. */
(function () {
  'use strict';
  var fig = function (id, inner, box) { var el = document.getElementById(id || 'fig'); if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 180') + '">' + inner + '</svg>'; };
  var R = function (x, y, w, h, c, r, more) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="' + (r == null ? 6 : Math.min(r, w / 2, h / 2)).toFixed(1) + '" class="' + c + '"' + (more || '') + '/>'; };
  var X = function (x, y, s, c, a) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>'; };
  var nf = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 2 : d }); };
  var brl = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  function grid(rate, on) {
    // 100 quadradinhos: cada um vale 1%.
    var s = '', full = Math.max(0, Math.min(100, rate));
    for (var k = 0; k < 100; k++) {
      var x = Math.floor(k / 5) * 24, y = (k % 5) * 24, part = Math.max(0, Math.min(1, full - k));
      s += R(x, y, 20, 20, on ? 'fs' : 'fg', 5);
      if (part > 0) s += '<rect x="' + x + '" y="' + (y + 20 * (1 - part)).toFixed(1) + '" width="20" height="' + (20 * part).toFixed(1) + '" rx="' + (part > 0.5 ? 5 : 2) + '" class="f1"/>';
    }
    return s;
  }
  Kit.onCalc(function (d) {
    if (!d) return fig('fig', grid(0, false) + X(0, 146, 'Cada quadradinho vale 1%'), '476 150');
    if (d.mode === 'porcentagem') {
      var over = d.rate > 100 ? 'Passa de 100%: é mais que o valor inteiro' : d.rate < 0 ? 'Porcentagem negativa' : 'Cada quadradinho é 1%, ou ' + nf(d.base / 100, 4);
      return fig('fig', grid(d.rate, true) + X(0, 146, over), '476 150');
    }
    if (d.mode === 'desconto') {
      var up = d.tipo === 'acrescimo', m = Math.max(Math.abs(d.valor), Math.abs(d.final)) || 1, a = 480 * Math.max(0, d.valor) / m, b = 480 * Math.max(0, d.final) / m;
      return fig('fig', X(0, 14, 'Antes') + X(480, 14, nf(d.valor), 'd', 'end') + R(0, 22, 480, 34, 'fs', 9) + R(0, 22, a, 34, 'fl', 9) +
        X(0, 88, 'Depois') + X(480, 88, nf(d.final), 'd', 'end') + R(0, 96, 480, 34, 'fs', 9) + (up ? R(0, 96, b, 34, 'f2', 9) + R(0, 96, a, 34, 'f1', 9) : R(0, 96, a, 34, 'f2', 9, ' opacity=".45"') + R(0, 96, b, 34, 'f1', 9)), '480 134');
    }
    var mx = Math.max(Math.abs(d.ini), Math.abs(d.fin)) || 1, ha = 116 * Math.abs(d.ini) / mx, hb = 116 * Math.abs(d.fin) / mx, y1 = 140 - ha, y2 = 140 - hb;
    fig('fig', R(70, y1, 110, ha, 'fl', 12) + R(300, y2, 110, hb, 'f1', 12) + '<line x1="70" x2="410" y1="' + y1.toFixed(1) + '" y2="' + y1.toFixed(1) + '" class="s1" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>' +
      X(125, y1 - 9, nf(d.ini, 4), 'd', 'middle') + X(355, y2 - 9, nf(d.fin, 4), 'd', 'middle') + X(125, 160, 'antes', '', 'middle') + X(355, 160, 'depois', '', 'middle'), '480 164');
  });
})();
