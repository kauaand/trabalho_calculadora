

// A unidade de referência é sempre a primeira de cada lista (fator 1).
// Cada fator diz quantas unidades existem para 1 unidade de referência.
const unidades = {
  'Força': [['tf',1],['kgf',1000],['gf',1000000],['N',9806.65],['kN',9.80665],['Lbf',2204.62],['oz',35273.83095],['kip',2.20461499]],
  'Comprimento': [['m',1],['km',0.001],['ft',3.2808],['in',39.37],['cm',100],['mm',1000],['yd',1.09361],['mi',0.000621371]],
  'Angulos': [['Graus',1],['rad',0.0174533]],
  'Area': [['m²',1],['km²',0.000001],['ft²',10.7639],['in²',1550],['cm²',10000],['mm²',1000000],['dcm²',100],['yd²',1.196]],
  'Energia': [['J',1],['ft.lb',0.737562]],
  'Momento': [['N.m',1],['lb.ft',0.737562],['lb.in',8.85075]],
  'Tempo': [['h',1],['min',60],['s',3600]],
  'Massa': [['Kg',1],['g',1000],['mg',1000000],['ton',0.001],['slug',0.0685218]],
  'Volume': [['m³',1],['dm³',1000],['cm³',1000000],['mm³',1000000000],['pol³',61023.7],['pe³',35.3147],['yd³',1.30795],['gal',264.172],['qt',1056.69]],
  'Aceleracao': [['m/s²',1],['pes/s²',3.28084],['km/h²',12960]]
};

// Grandezas simples usam uma lista; compostas usam duas (num = numerador / den = denominador).
const grandezas = [
  { nome: 'Comprimento', icone: '📏', num: 'Comprimento' },
  { nome: 'Aceleração',  icone: '🚀', num: 'Aceleracao' },
  { nome: 'Ângulos',     icone: '📐', num: 'Angulos' },
  { nome: 'Área',        icone: '⬛', num: 'Area' },
  { nome: 'Energia',     icone: '⚡', num: 'Energia' },
  { nome: 'Força',       icone: '💪', num: 'Força' },
  { nome: 'Momento',     icone: '🔩', num: 'Momento' },
  { nome: 'Pressão',     icone: '🎈', num: 'Força', den: 'Area' },
  { nome: 'Tempo',       icone: '⏱️', num: 'Tempo' },
  { nome: 'Velocidade',  icone: '🏎️', num: 'Comprimento', den: 'Tempo' },
  { nome: 'Massa',       icone: '⚖️', num: 'Massa' },
  { nome: 'Volume',      icone: '🧊', num: 'Volume' }
];

//atalho guardar a grnadeza selecionada e permite mudar o valor depois com let atual = null;

const $ = id => document.getElementById(id);
let atual = null;

// Preenche um select com as opções de uma lista de unidades

function preencher(select, lista) {
  select.innerHTML = lista.map(([nome]) => `<option>${nome}</option>`).join('');
}

// Retorna o fator de conversão de uma unidade para a unidade de referência da grandeza

function fator(grandeza, nome) {
  return unidades[grandeza].find(u => u[0] === nome)[1];
}

// Escolhe uma grandeza, atualiza o layout e os selects de unidades

function escolher(g, botao) {
  atual = g;
  document.querySelectorAll('#botoes button').forEach(b => b.setAttribute('aria-pressed', b === botao)); // acessibilidade: indica qual botão está ativo
  $('nomeGrandeza').textContent = g.nome; // atualiza o título da grandeza no painel
  $('aviso').classList.add('oculto'); // esconde o aviso de escolha de grandeza
  $('controles').classList.remove('oculto');// mostra os controles de conversão

  preencher($('de1'), unidades[g.num]);
  preencher($('para1'), unidades[g.num]); // preenche o select "para" com as unidades da grandeza
  const composta = Boolean(g.den); // verifica se a grandeza é composta (tem denominador) 
  ['de2', 'para2'].forEach(id => {
    $(id).classList.toggle('oculto', !composta);
    if (composta) preencher($(id), unidades[g.den]);
  }); //esconder se for simples e mostrar se for composta, e preencher os selects de denominador se for composta


  // Layout: "De [num] [den]" ; as colunas ficam alinhadas com 2 selects
  document.querySelectorAll('.linha').forEach(l => {
    l.style.gridTemplateColumns = composta ? '38px 1fr 1fr' : '38px 1fr';  
  }); // ajusta o layout conforme a natureza da grandeza
  $('numero').value = '';
  $('resultado').className = '';
  $('resultado').textContent = '000000';
}

// Calcula a conversão e atualiza o resultado

function calcular() {
  const g = atual;
  const saida = $('resultado');
  const n = parseFloat($('numero').value.trim().replace(',', '.'));
  // Verifica se o valor digitado é um número válido
  if (Number.isNaN(n)) {
    saida.className = 'erro';
    saida.textContent = 'Digite um número válido.';
    return;
  }

  // Converte o numerador: valor / fator(de) * fator(para)
  let r = n / fator(g.num, $('de1').value) * fator(g.num, $('para1').value);
  // Converte o denominador (velocidade, pressão): multiplica por fator(de) / fator(para)
  if (g.den) r *= fator(g.den, $('de2').value) / fator(g.den, $('para2').value);

// Atualiza o resultado com arredondamento e substituição de ponto por vírgula

  saida.className = '';
  const arredondado = Math.round(r * 10000) / 10000;
  saida.textContent = (arredondado === 0 && r !== 0 ? r.toPrecision(4) : arredondado).toString().replace('.', ',');
} // fim da função calcular

// Cria os botões de grandeza dinamicamente e adiciona eventos de clique
grandezas.forEach(g => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<span class="ico">${g.icone}</span><span>${g.nome}</span>`;
  b.addEventListener('click', () => escolher(g, b));
  $('botoes').appendChild(b);
});
$('calcular').addEventListener('click', calcular);
$('numero').addEventListener('keydown', e => { if (e.key === 'Enter') calcular(); });