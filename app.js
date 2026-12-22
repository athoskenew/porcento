(function () {
  const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
  const fmt2 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

  const modo = document.getElementById('modo');
  const fieldGroups = document.querySelectorAll('.mode-fields');
  const panel = document.getElementById('panel-calc');
  if (!panel) return;

  const resultLabel = document.getElementById('resultLabel');
  const resultValue = document.getElementById('resultValue');
  const resultDetail = document.getElementById('resultDetail');
  const copyBtn = document.getElementById('copyBtn');

  const els = {
    pctRate: document.getElementById('pct-rate'),
    pctBase: document.getElementById('pct-base'),
    descTipo: document.getElementById('desc-tipo'),
    descValor: document.getElementById('desc-valor'),
    descRate: document.getElementById('desc-rate'),
    varInicial: document.getElementById('var-inicial'),
    varFinal: document.getElementById('var-final'),
  };

  let currentMode = 'porcentagem';
  let lastCopyText = '25';

  function parseBR(str) {
    if (!str) return NaN;
    let s = String(str).trim().replace(/\s+/g, '');
    if (s.includes(',') && s.includes('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (s.includes(',')) {
      s = s.replace(',', '.');
    }
    return Number(s);
  }

  function setMode(mode) {
    if (!['porcentagem', 'desconto', 'variacao'].includes(mode)) mode = 'porcentagem';
    currentMode = mode;
    if (modo.value !== mode) modo.value = mode;
    fieldGroups.forEach(function (g) {
      g.hidden = g.dataset.fields !== mode;
    });
    calculate();
  }

  function calculate() {
    if (currentMode === 'porcentagem') {
      const rate = parseBR(els.pctRate.value);
      const base = parseBR(els.pctBase.value);
      if (!Number.isFinite(rate) || !Number.isFinite(base)) {
        resultLabel.textContent = 'Preencha os dois campos';
        resultValue.textContent = '—';
        resultDetail.textContent = 'Digite a porcentagem e o valor para ver o resultado na hora.';
        lastCopyText = '';
        Kit.show(null);
        return;
      }
      const res = (base * rate) / 100;
      const resStr = fmt.format(res);
      resultLabel.textContent = fmt.format(rate) + '% de ' + fmt.format(base);
      resultValue.textContent = resStr;
      resultDetail.textContent = 'Fórmula: ' + fmt.format(base) + ' × ' + fmt.format(rate) + ' ÷ 100 = ' + resStr;
      lastCopyText = resStr;
      Kit.show({ mode: 'porcentagem', rate: rate, base: base, res: res });
      return;
    }

    if (currentMode === 'desconto') {
      const tipo = els.descTipo.value;
      const valor = parseBR(els.descValor.value);
      const rate = parseBR(els.descRate.value);
      if (!Number.isFinite(valor) || !Number.isFinite(rate)) {
        resultLabel.textContent = 'Preencha valor e percentual';
        resultValue.textContent = '—';
        resultDetail.textContent = 'Informe o preço inicial e o percentual de desconto ou acréscimo.';
        lastCopyText = '';
        Kit.show(null);
        return;
      }
      const delta = (valor * rate) / 100;
      const finalVal = tipo === 'acrescimo' ? valor + delta : valor - delta;
      const finalStr = fmt2.format(finalVal);
      const deltaStr = fmt2.format(delta);
      const acao = tipo === 'acrescimo' ? 'com acréscimo de' : 'com desconto de';
      const sinal = tipo === 'acrescimo' ? '+' : '−';
      resultLabel.textContent = fmt2.format(valor) + ' ' + acao + ' ' + fmt.format(rate) + '%';
      resultValue.textContent = finalStr;
      resultDetail.textContent = (tipo === 'acrescimo' ? 'Acréscimo: +' : 'Economia: −') + deltaStr + ' (' + fmt2.format(valor) + ' ' + sinal + ' ' + deltaStr + ')';
      lastCopyText = finalStr;
      Kit.show({ mode: 'desconto', tipo: tipo, valor: valor, delta: delta, final: finalVal });
      return;
    }

    const ini = parseBR(els.varInicial.value);
    const fin = parseBR(els.varFinal.value);
    if (!Number.isFinite(ini) || !Number.isFinite(fin)) {
      resultLabel.textContent = 'Preencha valor inicial e final';
      resultValue.textContent = '—';
      resultDetail.textContent = 'Informe os dois valores para comparar a variação percentual.';
      lastCopyText = '';
      Kit.show(null);
      return;
    }
    if (ini === 0) {
      resultLabel.textContent = 'Base inicial igual a zero';
      resultValue.textContent = '—';
      resultDetail.textContent = 'Não é possível calcular variação percentual dividindo por zero.';
      lastCopyText = '';
      Kit.show(null);
      return;
    }
    const diff = fin - ini;
    const pct = (diff / Math.abs(ini)) * 100;
    const sign = pct > 0 ? '+' : '';
    const pctStr = sign + fmt2.format(pct) + '%';
    const direcao = diff > 0 ? 'Aumento' : diff < 0 ? 'Redução' : 'Sem alteração';
    resultLabel.textContent = direcao + ' de ' + fmt.format(ini) + ' para ' + fmt.format(fin);
    resultValue.textContent = pctStr;
    resultDetail.textContent = 'Diferença: ' + (diff > 0 ? '+' : '') + fmt.format(diff) + ' · Fórmula: (' + fmt.format(fin) + ' − ' + fmt.format(ini) + ') ÷ ' + fmt.format(Math.abs(ini)) + ' × 100';
    lastCopyText = pctStr;
    Kit.show({ mode: 'variacao', ini: ini, fin: fin, pct: pctStr });
  }

  modo.addEventListener('change', function () { setMode(modo.value); });

  Object.values(els).forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!lastCopyText) return;
      const done = function () { Kit.toast('Resultado copiado: ' + lastCopyText); };
      const fail = function () { Kit.toast('Não foi possível copiar. Selecione o valor e copie.', 'danger'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopyText).then(done, fail);
      } else {
        fail();
      }
    });
  }

  document.querySelectorAll('.example-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const parts = (chip.dataset.example || '').split(':');
      if (parts[0] === 'porcentagem') {
        els.pctRate.value = parts[1];
        els.pctBase.value = parts[2];
        setMode('porcentagem');
      } else if (parts[0] === 'desconto') {
        els.descTipo.value = parts[1];
        els.descValor.value = parts[2];
        els.descRate.value = parts[3];
        setMode('desconto');
      } else if (parts[0] === 'variacao') {
        els.varInicial.value = parts[1];
        els.varFinal.value = parts[2];
        setMode('variacao');
      }
    });
  });

  const params = new URLSearchParams(window.location.search);
  const initialMode = (params.get('modo') || '').toLowerCase();
  if (initialMode === 'acrescimo') {
    if (els.descTipo) els.descTipo.value = 'acrescimo';
    setMode('desconto');
  } else {
    if (initialMode === 'desconto' && els.descTipo) els.descTipo.value = 'desconto';
    setMode(initialMode || 'porcentagem');
  }
})();
