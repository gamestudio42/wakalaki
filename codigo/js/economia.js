// A vida no rio: lugares, cargas, preços, gente e caixa. Não depende de three.js nem da tela.
// Distâncias em km, tempo em minutos de jogo, dinheiro em reais do jogo.
import { DIA, ANO, nivelDe, relogio, ateAmanhecer, festaDe, semanaDe, diaDe } from './calendario.js';
import { CRESCE, FRIO, PACIENTES, ESPERA } from './progresso.js';
export const VILAS = {
  porto: { n: 'Porto Barranco', curto: 'Porto', km: 0, z: 84, fora: 29.5, terra: 1, comp: 13, fila: 1.5, max: 6, quem: 'Dona Lourdes, do barracão', oi: ['Chegou cedo. Tem gente esperando barco.', 'Encosta aí. O rancho acabou de descer do caminhão.', 'Hoje o porto está cheio, aproveita.'] },
  sitio: { n: 'Sítio do Raimundo', curto: 'Sítio', km: .1, z: 150, fora: -24, terra: -1, comp: 7, fila: .7, max: 2, quem: 'Seu Raimundo', oi: ['Entra, o café está passado.', 'Bom te ver. Aqui só se chega de canoa.', 'Cuidado com o banco de areia aí embaixo.'] },
  lago: { n: 'Lago do Puraquê', curto: 'Lago', km: .7, x: -121.5, z: 716, terra: -1, comp: 7, fila: .7, max: 3, quem: 'Dona Nazinha', oi: ['O peixe está bom hoje.', 'Se tiver gelo, a gente conversa.', 'Veio pelo igarapé? Então pegou o jeito.'] },
  boa: { n: 'Boa Espera', curto: 'Boa Espera', km: 1.1, z: 1115, fora: -20.5, terra: -1, comp: 10, fila: 1, max: 4, quem: 'Seu Jonas, da casa de farinha', oi: ['Farinha torrada hoje de manhã.', 'Passou bem pelo pedral?', 'O povo daqui precisa de barco que cumpra o que promete.'] },
  sumauma: { n: 'Vila Sumaúma', curto: 'Sumaúma', km: 1.7, z: 1748, fora: 31.5, terra: 1, comp: 10, fila: .9, max: 4, quem: 'Dona Iracy, da cooperativa', oi: ['Sente o cheiro? Hoje é dia de despolpar cupuaçu.', 'A sumaúma se vê de longe. Quem se perde, procura ela.', 'Polpa sem gelo não chega. Trouxe gelo?'] },
  barra: { n: 'Barra Grande', curto: 'Barra Grande', km: 3.1, z: 3128, fora: 33, terra: 1, comp: 13, fila: 1.1, max: 5, quem: 'Seu Edmilson, do telheiro de barcos', oi: ['Aqui a água barrenta encontra a escura.', 'Se o casco abriu, eu calafeto.', 'O peixe chega cedo. O gelo é que demora.'] },
  roca: { n: 'Roça Velha', curto: 'Roça Velha', km: 3.6, x: 91.5, z: 2868, yaw: .2, terra: -1, comp: 8, fila: .7, max: 3, quem: 'Dona Benedita, da casa de farinha', oi: ['Subiu o Garças todo? Então merece um café.', 'Na seca, só casco raso chega aqui.', 'A farinha daqui é da graúda.'] },
};
// o: onde se compra; v: onde se vende; f: quantas sacas derrubam o preço; vida: minutos até estragar
export const CARGAS = {
  rancho: { n: 'Rancho', o: { porto: 20 }, v: { sitio: 26, lago: 29, boa: 30, sumauma: 33, barra: 38, roca: 40 }, f: 60 },
  gasolina: { n: 'Galão de gasolina', o: { porto: 30 }, v: { sitio: 37, lago: 41, boa: 43, sumauma: 47, barra: 54, roca: 60 }, f: 50 },
  gelo: { n: 'Gelo', o: { porto: 6 }, v: { lago: 14, sumauma: 14, barra: 18 }, f: 25, vida: 16 },
  material: { n: 'Material de construção', o: { porto: 45 }, v: { sitio: 55, lago: 61, boa: 62, sumauma: 69, barra: 77, roca: 86 }, f: 40 },
  peixe: { n: 'Peixe', o: { lago: 30, barra: 26 }, v: { porto: 52 }, f: 70, vida: 10 },
  melancia: { n: 'Melancia', epoca: ['vazante', 'seca'], o: { lago: 9, sumauma: 8 }, v: { porto: 22 }, f: 70 },
  mandioca: { n: 'Mandioca', o: { sitio: 13 }, v: { boa: 25 }, f: 45, vida: 70 }, // colhida, tem de virar farinha em poucos dias
  farinha: { n: 'Farinha', o: { boa: 42, roca: 32 }, v: { porto: 62, lago: 52, barra: 50 }, f: 110 },
  banana: { n: 'Banana', o: { boa: 14, sumauma: 12 }, v: { porto: 27, sitio: 21, barra: 26 }, f: 80, amassa: 1 },
  polpa: { n: 'Polpa de fruta', o: { sumauma: 48 }, v: { porto: 72, barra: 60 }, f: 55, vida: 9 }, // congelada: só viaja bem com gelo
  castanha: { n: 'Castanha', epoca: ['enchente', 'cheia'], o: { boa: 60, roca: 52 }, v: { porto: 86 }, f: 70, pede: 3 },
};
// sacas, passageiros, tanque (L), consumo (L por minuto acelerando), preço, velocidade de cruzeiro (km/h)
export const BARCOS = { // valor: base da conta do conserto, quando o preço de compra é menor
  montaria: { cap: 3, gente: 1, tanque: 0, gasto: 0, preco: 0, v: 4.5 },
  rabeta: { cap: 9, gente: 3, tanque: 5, gasto: .16, preco: 300, v: 16 },
  voadeira: { cap: 5, gente: 5, tanque: 16, gasto: 1.3, preco: 1600, valor: 3200, v: 38 },
  batelao: { cap: 60, gente: 8, tanque: 20, gasto: .45, preco: 3750, valor: 7500, v: 11 },
  linha: { cap: 130, gente: 30, tanque: 45, gasto: 1.1, preco: 22000, v: 13 },
  recreio: { cap: 420, gente: 90, tanque: 140, gasto: 3.8, preco: 75000, v: 14 },
};
// a base do jogador: terreno na margem em frente ao porto, que cresce obra por obra
export const BASE = { n: 'Sua base', km: .02, z: 88, fora: -23, terra: -1, comp: 10 };
export const OBRAS = {
  terreno: { n: 'Terreno com atracadouro', preco: 150, d: 'Um flutuante só seu, com rancho de palha e rede.' },
  deposito: { n: 'Depósito', preco: 450, dias: 1, d: 'Guarda 80 sacas. Compre barato e espere o preço subir.' },
  tanque: { n: 'Tanque de combustível', preco: 700, dias: 1, d: 'Gasolina a R$ 5 o litro, mais barata que no porto.' },
  oficina: { n: 'Oficina', preco: 1200, dias: 2, d: 'Conserto pela metade do preço.' },
  trapiche: { n: 'Trapiche', preco: 1600, dias: 2, d: 'Seus barcos ficam amarrados aqui, e você troca de barco na base.' },
  casa: { n: 'Casa', preco: 2500, dias: 2, d: 'Um teto seu, com varanda, luz e galinha no terreiro.' },
};
export const GUARDA = 80;
export const FRESCO = { peixe: ['lago', 'gelo'], polpa: ['sumauma', 'camara'] }; // o que o gelo segura, e a obra que faz durar mais
// comida: v é quanta disposição dá; bom é um efeito leve por algumas horas do rio. Ninguém passa fome neste jogo
export const PRATOS = {
  frito: { n: 'Peixe frito com farinha', em: 'porto', preco: 10, v: .55, d: 'Prato feito, com arroz e feijão.' },
  tacaca: { n: 'Tacacá', em: 'porto', das: [15, 23], preco: 12, v: .4, bom: ['esperto', 8], d: 'Tucupi, goma, jambu e camarão seco, na cuia. A boca formiga.' },
  tapioca: { n: 'Tapioca com café', em: 'sitio', preco: 6, v: .4, d: 'Feita na hora, com o café passado.' },
  pirarucu: { n: 'Pirarucu seco com farinha', em: 'lago', preco: 14, v: .75, bom: ['firme', 8], d: 'Peixe de manejo, salgado e seco no varal.' },
  beiju: { n: 'Beiju com café', em: 'boa', das: [5, 11], preco: 6, v: .45, d: 'Da casa de farinha, assado agora no forno de barro.' },
  acai: { n: 'Açaí com farinha', em: 'boa', preco: 9, v: .5, d: 'Batido hoje, grosso, sem açúcar.' },
  cupuacu: { n: 'Suco de cupuaçu com tapioca', em: 'sumauma', preco: 8, v: .5, bom: ['esperto', 6], d: 'Da polpa batida agora na cooperativa.' },
  costela: { n: 'Costela de tambaqui na brasa', em: 'barra', preco: 18, v: .85, bom: ['firme', 8], d: 'Tambaqui de viveiro, com farinha e vinagrete.' },
  pemoleque: { n: 'Pé de moleque na folha', em: 'roca', preco: 7, v: .5, d: 'Bolo de massa puba com castanha, assado na folha de bananeira.' },
  pato: { n: 'Pato no tucupi', em: 'boa', pede: 8, festa: 1, preco: 24, v: 1, bom: ['firme', 12], d: 'Cozido devagar, com jambu. Comida de dia especial.' },
  caldeirada: { n: 'Caldeirada de tambaqui', festa: 1, preco: 16, v: .8, bom: ['calmo', 10], d: 'Tambaqui de viveiro, com pirão. Rende para o barco todo.' },
};
export const EFEITOS = { esperto: 'a disposição dura o dobro', firme: 'a remada rende mais', calmo: 'os passageiros balançam sorrindo' };
// quem pilota os outros barcos: v é o ritmo, gasta é o desgaste do motor, fama é a gente que ele junta, parte é o que fica com o piloto
export const PILOTOS = {
  tonho: { n: 'Tonho', t: 'novato', parte: .2, v: .78, gasta: 1.5, fama: .5, d: 'Está aprendendo. Vai devagar, força o motor e pouca gente o conhece.', cor: '#e08a1e' },
  socorro: { n: 'Dona Socorro', t: 'experiente', parte: .25, v: .9, gasta: 1, fama: 1, d: 'Muitos anos de rio e motor sempre em ordem.', cor: '#1f7a8c' },
  chagas: { n: 'Seu Chagas', t: 'prático do rio', parte: .3, v: 1, gasta: .7, fama: 1.5, d: 'Conhece cada pedra e cada morador. Poupa o motor e junta passageiro.', cor: '#7a3b8f' },
};
export const PARADAS = 4;
export const defeso = ano => ano >= .87 || ano < .21; // de 15 de novembro a 15 de março ninguém pesca para vender: o peixe vem de viveiro
export const lugar = l => l === 'base' ? BASE : VILAS[l];
export const SACA = 50, PESSOA = 70, LITRO = { base: 5, porto: 7, boa: 9, lago: 10, sumauma: 10, barra: 9, roca: 12 }, REBOQUE = 15, CARONA = 8, FRETE_MIN = 40;
const RECUPERA = 30; // minutos para o preço voltar quase todo

const NOMES = ['Dona Cida', 'Seu Antônio', 'Marlene', 'Tião', 'Professora Lúcia', 'Seu Bené', 'Rosa', 'Zé Carlos', 'Dona Fátima', 'Juliana', 'Seu Osmar', 'Neide', 'Francisco', 'Dona Raimunda', 'Paulinho', 'Ivone'];
const FALAS = {
  porto: ['Vou fazer consulta e volto amanhã.', 'Minha filha estuda na cidade, vou levar uma farinha para ela.', 'Preciso resolver um documento no porto.', 'Vou vender uns bordados na feira.'],
  sitio: ['Vou ajudar na roça do Raimundo.', 'É aqui pertinho, mas a pé não tem caminho.', 'Vou buscar uma muda de cupuaçu.'],
  lago: ['Meu irmão pesca no lago, faz tempo que não vejo.', 'Vou passar uns dias na casa da minha mãe.', 'Levo linha e anzol para o pessoal.'],
  sumauma: ['Vou colher cupuaçu com as minhas tias.', 'Quero mostrar a sumaúma para o meu menino.', 'Tem reunião da cooperativa amanhã.'],
  barra: ['Meu primo está fazendo um barco no telheiro.', 'Vou esperar o peixe na madrugada.', 'Trabalho no flutuante, vendo de tudo um pouco.'],
  roca: ['Vou arrancar mandioca com o meu avô.', 'Subir o Garças de tardinha é a coisa mais bonita.', 'Tem castanha caindo, a família toda vai.'],
  boa: ['Vou dar aula na escola, segunda já começa.', 'Tem festa na comunidade, não posso perder.', 'Nasceu minha neta, vou conhecer.', 'Vou torrar farinha com a família.'],
};
const VOLUMES = ['Remédio do posto', 'Rede de pesca', 'Cartas e documentos', 'Peça de motor', 'Caderno da escola', 'Bolo de aniversário', 'Rádio consertado'];
const GRUPOS = ['Time de futebol', 'Família grande', 'Turma da escola', 'Grupo da igreja', 'Pessoal da feira'];
const FRETES = ['Telhas e cimento', 'Sacas de um comerciante', 'Madeira serrada', 'Compra da escola'];

export const dist = (a, b) => Math.abs(VILAS[a].km - VILAS[b].km) || .1;
export const reais = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
export const NIVEIS = [[0, 'Ainda não te conhecem'], [3, 'Já te conhecem'], [8, 'Confiam em você'], [16, 'Você é de casa']];

export class Vida {
  constructor(s, R = Math.random) {
    this.R = R; this.s = { v: 1, din: 60, t: 0, barco: 'montaria', meus: ['montaria'], tanque: {}, carga: {}, gente: [], volumes: [], fretes: [], pressao: {}, conf: {}, praca: {}, visto: {}, onde: 'porto', ultimo: 'porto', viagens: 0, ganho: 0, saude: {}, base: { obras: [], guarda: {} }, sujeira: 0, disp: 1, bom: null, marmita: 0, equipe: [], vilas: {} };
    if (s?.v === 1 && BARCOS[s.barco] && isFinite(s.din)) Object.assign(this.s, s); for (const l in VILAS) this.s.conf[l] ??= 0; // quem salvou antes de o rio crescer continua de onde estava
  }
  // ---------- estado do casco e do motor, de 0 a 1 ----------
  saude(id = this.s.barco) { return this.s.saude[id] ||= { casco: 1, motor: 1 }; }
  // ---------- o dia: feira, domingo e festa mexem com preço, gente e frete ----------
  get tt() { return this.s.t + (this.agora?.desvio || 0); }
  get festa() { return festaDe(this.tt); }
  get dia() { return semanaDe(this.tt); }
  get folga() { return this.dia === 0; } // domingo: piloto descansa
  procura(l, k) { // quanto o dia puxa o preço de venda
    const f = this.festa, d = this.dia, roca = ['farinha', 'banana', 'peixe', 'melancia', 'castanha', 'polpa']; let v = 1; if (l === 'porto' && roca.includes(k)) v *= d === 6 && this.hora < 13 ? 1.2 : d === 0 ? .92 : 1;
    if (f?.lugar === l && ['rancho', 'gelo', 'peixe', 'farinha', 'banana', 'melancia', 'mandioca'].includes(k)) v *= 1.3; return v;
  }
  movimento(l) { const f = this.festa, d = this.dia; return (f ? 1.7 : 1) * (d === 0 ? 1.4 : d === 6 && l !== 'porto' ? 1.4 : 1); }
  acompanhar(dt) { // seguir a procissão até ganhar o abraço de todos: uma vez por ano
    const s = this.s, d = diaDe(this.tt); if (s.santo === d) return false; if ((this.junto = (this.junto || 0) + dt) < 45) return false; s.santo = d; this.junto = 0; for (const l in VILAS) this.confiar(l, 1); return true;
  }
  // ---------- comida ----------
  get hora() { return this.agora?.hora ?? relogio(this.s.t).hora; }
  tem(e) { return this.s.bom?.k === e && this.s.bom.ate > this.s.t; }
  get animo() { return (.72 + .28 * Math.min(1, this.s.disp / .35)) * (this.tem('firme') ? 1.08 : 1); } // só pesa no braço, e só quando a disposição está baixa
  pratos(l) { const f = this.festa?.lugar === l, h = this.hora; return Object.keys(PRATOS).filter(k => { const p = PRATOS[k]; return p.festa && f || p.em === l && this.s.conf[l] >= (p.pede || 0) && (!p.das || h >= p.das[0] && h < p.das[1]); }); }
  encher(v, bom) { const s = this.s; s.disp = Math.min(1, s.disp + v); if (bom) s.bom = { k: bom[0], ate: s.t + bom[1] }; }
  comer(k) { const s = this.s, p = PRATOS[k]; if (!p || !this.pratos(s.onde).includes(k) || s.din < p.preco || s.disp > .97 && !p.bom) return false; s.din -= p.preco; this.encher(p.v, p.bom); return true; }
  levarMarmita() { const s = this.s; if (s.marmita >= 2 || s.din < 8 || !VILAS[s.onde]) return false; s.din -= 8; s.marmita++; return true; }
  abrirMarmita() { const s = this.s; if (!s.marmita) return false; s.marmita--; this.encher(.45); return true; }
  // na base a comida é sua: fogão da casa, ou um pouco do que você guarda
  get panela() { const g = { ...this.s.base.guarda, ...this.s.carga }; return this.temObra('casa') ? 'Do seu fogão, feito em casa' : ['peixe', 'rancho', 'farinha', 'banana', 'melancia', 'polpa'].find(k => g[k]?.q) ? 'Um pouco do que você trouxe' : ''; }
  comerEmCasa() { if (this.s.onde !== 'base' || !this.temObra('terreno') || !this.panela) return false; this.encher(this.temObra('casa') ? .8 : .5); return true; }
  get forcaMotor() { return .6 + .4 * Math.min(1, this.saude().motor / .6); } // só cai abaixo de 60%
  get pesoCasco() { return 1 + .45 * (1 - Math.min(1, this.saude().casco / .6)); }
  get falha() { return this.B.tanque ? Math.max(0, 1 - this.saude().motor / .35) : 0; }
  get fumo() { return this.B.tanque ? Math.max(0, 1 - this.saude().motor / .5) : 0; } // fumaça preta e óleo
  temObra(k) { return this.s.base.obras.includes(k); }
  preparo(p, id = this.s.barco, meia = this.s.onde === 'base') { return Math.ceil(1.25 * Math.max(40, BARCOS[id].valor ?? BARCOS[id].preco) ** .72 * .4 * (1 - this.saude(id)[p]) * (meia ? .5 : 1)); }
  podeConsertar() { return this.s.onde === 'porto' || this.s.onde === 'barra' || this.s.onde === 'base' && this.temObra('oficina'); }
  consertar(p) { const s = this.s, v = this.preparo(p), h = this.saude(); if (!this.podeConsertar() || h[p] > .995) return 0; const q = Math.min(1, s.din / v); if (q <= 0) return 0; h[p] += (1 - h[p]) * q; const g = Math.min(s.din, v); s.din -= g; return g; }
  // o terreno é na hora; as obras levam dias do rio, e a noite dormida também conta
  get fazendo() { return this.s.base.fazendo ||= {}; }
  falta(k) { return this.fazendo[k] ? Math.max(0, this.fazendo[k] - this.s.t) : 0; } // em horas do rio
  get etapas() { const e = {}; for (const k in this.fazendo) e[k] = this.falta(k) > OBRAS[k].dias * DIA / 2 ? 2 : 1; return e; }
  andarObras() { const l = Object.keys(this.fazendo).filter(k => !this.falta(k)); for (const k of l) { delete this.fazendo[k]; this.s.base.obras.push(k); } return l; }
  construir(k) { const s = this.s, o = OBRAS[k]; if (!o || this.temObra(k) || this.fazendo[k] || s.din < o.preco || k !== 'terreno' && !this.temObra('terreno')) return false; s.din -= o.preco; if (o.dias) this.fazendo[k] = s.t + o.dias * DIA; else s.base.obras.push(k); return true; }
  guardado() { return Object.values(this.s.base.guarda).reduce((n, c) => n + c.q, 0); }
  mover(k, n, paraBase) { const s = this.s, de = paraBase ? s.carga : s.base.guarda, pa = paraBase ? s.base.guarda : s.carga, c = de[k], q = c && Math.min(n, c.q, paraBase ? GUARDA - this.guardado() : this.livre()); if (!q || !this.temObra('deposito')) return 0; const d = pa[k] ||= { q: 0, custo: 0, vida: 1 }; d.vida = (d.vida * d.q + c.vida * q) / (d.q + q); d.custo += c.custo * q / c.q; c.custo -= c.custo * q / c.q; d.q += q; c.q -= q; if (!c.q) delete de[k]; return q; }
  dormir() { const s = this.s, m = ateAmanhecer(s.t); s.t += m; const av = this.envelhecer(m); s.sujeira *= .5; s.disp = Math.max(s.disp, this.temObra('casa') ? .8 : .6); return av; }
  envelhecer(m) { let quente = ''; for (const o of this.s.volumes) if (o.saude === 'vacina' && o.frio > 0 && !(this.s.onde === 'base' && this.temObra('casa')) && (o.frio -= m) <= 0) quente = 'A caixa de vacinas esquentou: leve de volta ao porto'; for (const g of [this.s.carga, this.s.base.guarda]) { const gelo = (g.gelo?.q || 0) * 5 * (g.gelo?.vida || 0), frio = (g.peixe?.q || 0) + (g.polpa?.q || 0); for (const k in g) { const c = g[k], V = CARGAS[k].vida; if (V) c.vida = Math.max(0, c.vida - m / V * (FRESCO[k] ? (gelo >= frio ? .15 : 1) * (this.temNa(...FRESCO[k]) ? .6 : 1) : 1)); } if (g.gelo && g.gelo.vida <= 0) { delete g.gelo; if (g === this.s.carga) return 'O gelo derreteu todo'; } } return quente; }
  get B() { return BARCOS[this.s.barco]; }
  get litros() { return this.s.tanque[this.s.barco] ?? 0; }
  sacas() { const s = this.s; let n = 0; for (const k in s.carga) n += s.carga[k].q; for (const f of s.fretes) n += f.q; return n; }
  aBordo() { return this.s.gente.reduce((n, p) => n + p.n, 0); }
  livre() { return this.B.cap - this.sacas(); }
  peso() { return this.sacas() * SACA + this.aBordo() * PESSOA; }
  nivel(l) { let n = 0; NIVEIS.forEach(([m], i) => { if (this.s.conf[l] >= m) n = i; }); return n; }
  // cada compra ou venda empurra o preço; o tempo traz de volta
  forca(l, k) { const p = this.s.pressao[l + k]; return p ? p.q * Math.exp(-(this.s.t - p.t) / RECUPERA) : 0; }
  empurrar(l, k, n) { this.s.pressao[l + k] = { q: this.forca(l, k) + n, t: this.s.t }; }
  estado(k, vida = this.s.carga[k]?.vida ?? 1) { return .35 + .65 * vida; }
  compra(l, k, extra = 0) { const g = CARGAS[k], b = g.o[l]; return b && Math.round(b * (k === 'peixe' ? 1 + this.s.sujeira * .6 : 1) * (1 + (this.forca(l, k) + extra) / (this.folego(l, k) * 2.2)) * (1 - .02 * this.nivel(l))); }
  venda(l, k, extra = 0, vida) { const g = CARGAS[k], b = g.v[l]; return b && Math.round(b * this.procura(l, k) * Math.exp(-(this.forca(l, k) + extra) / this.folego(l, k)) * (1 + .02 * this.nivel(l)) * this.estado(k, vida)); }
  nome(k) { return k === 'peixe' && defeso(this.agora?.ano ?? relogio(this.s.t).ano) ? 'Peixe de viveiro' : CARGAS[k].n; }
  naEpoca(k) { const e = CARGAS[k].epoca; return !e || e.includes(this.fase || relogio(this.s.t).fase); }
  aberta(l, k) { return this.naEpoca(k) && this.s.conf[l] >= (CARGAS[k].pede || 0); }
  comprar(k, n = 1) {
    const s = this.s, l = s.onde; let feito = 0, gasto = 0; if (!CARGAS[k].o[l] || !this.aberta(l, k)) return 0;
    while (feito < n && this.livre() > 0) { const p = this.compra(l, k); if (p > s.din) break; const c = s.carga[k] ||= { q: 0, custo: 0, vida: 1 }; c.vida = (c.vida * c.q + 1) / (c.q + 1); c.custo += p; c.q++; s.din -= p; gasto += p; this.empurrar(l, k, 1); feito++; }
    return feito && gasto;
  }
  renda(l, k, n) { let v = 0; const q = this.s.carga[k]?.q || 0; for (let i = 0; i < Math.min(n, q); i++) { const p = this.venda(l, k, i); if (p < 1) break; v += p; } return v; }
  vender(k, n = 1) {
    const s = this.s, l = s.onde, c = s.carga[k]; let ganho = 0, q = 0; if (!c || !CARGAS[k].v[l]) return 0;
    while (q < n && c.q > 0) { const p = this.venda(l, k); if (p < 1) break; s.din += p; ganho += p; c.custo -= c.custo / c.q; c.q--; q++; this.empurrar(l, k, 1); }
    if (!c.q) delete s.carga[k]; s.ganho += ganho; this.receber(l, k, q); this.confiar(l, Math.min(1, q / this.B.cap)); return ganho;
  }
  confiar(l, v) { if (this.s.conf[l] === undefined) return false; const a = this.nivel(l); this.s.conf[l] = Math.max(0, this.s.conf[l] + v); return this.nivel(l) > a; }
  sorteia(l) { return l[Math.floor(this.R() * l.length)]; }
  // o Garças e o igarapé do lago secam antes do rio: cada barco carregado precisa deste nível para chegar à Roça Velha e ao Puraquê, agora e daqui a oito horas
  passa(l) { const n = { roca: { batelao: -.6, linha: -.2, recreio: .3 }, lago: { linha: -.6, recreio: 0 }, sitio: { recreio: .5 } }[l]?.[this.s.barco]; if (n === undefined) return true; const a = this.agora?.ano ?? relogio(this.s.t).ano; return Math.min(nivelDe(a), nivelDe(a + 8 / ANO)) >= n - .01; }
  // quem espera no lugar: a fila cresce com o tempo e com a confiança
  praca(l) {
    const s = this.s, V = VILAS[l], B = this.B, grande = Math.max(1, B.gente / 6), p = s.praca[l] ||= { t: s.t - 99, gente: [], volumes: [], fretes: [] }, dt = s.t - p.t; p.t = s.t;
    const outros = Object.keys(VILAS).filter(x => x !== l && (B.v >= 6 || dist(l, x) < 1.2) && this.passa(x)), longe = () => { const q = outros.map(x => Math.exp(-dist(l, x) / 2.2)); let r = this.R() * q.reduce((a, b) => a + b, 0); return outros.find((x, i) => (r -= q[i]) <= 0) || outros[0]; }, destino = () => { const f = this.festa; if (f && B.v >= 6) { if (f.lugar !== l && this.passa(f.lugar) && this.hora < 21 && this.R() < .7) return f.lugar; if (f.lugar === l && this.hora < 17 && this.R() < .5) return longe(); } if (B.v < 6 && (l === 'porto' && this.passa('sitio') || l === 'sitio') && this.R() < .75) return l === 'porto' ? 'sitio' : 'porto'; const r = this.R(); return l !== 'porto' && r < .6 && outros.includes('porto') ? 'porto' : longe(); };
    for (const t of ['gente', 'volumes', 'fretes']) p[t] = p[t].filter(o => this.passa(o.para)); const feitas = this.vila(l).feitas.length, max = Math.min(5, V.max + this.nivel(l) + feitas + (this.movimento(l) > 1 ? 1 : 0)), novos = Math.min(max, Math.floor(dt * V.fila * (1 + .2 * feitas) * this.movimento(l) + this.R())); this.chamadoSaude(l, p);
    if (dt > 1.5) p.gente = p.gente.filter(() => this.R() > dt / 25);
    if (B.v >= 6 && p.gente.length + p.volumes.length && dt > 1.5) p.gente = p.gente.filter(g => g.n <= B.gente);
    for (let i = 0; i < novos && p.gente.length < max; i++) { const para = destino(), g = grande > 1 && this.R() < .75, n = g ? 2 + Math.floor(this.R() * 3 * grande) : 1, usados = [...p.gente, ...s.gente].map(x => x.nome), nomes = NOMES.filter(x => !usados.includes(x)); p.gente.push({ nome: g ? this.sorteia(GRUPOS) : this.sorteia(nomes.length ? nomes : NOMES), n, de: l, para, fala: this.festa?.lugar === para ? this.sorteia(['Hoje eu não perco essa festa.', 'Estou levando o bolo do leilão.', 'Marquei com a família toda lá.']) : this.sorteia(FALAS[para]), paga: Math.round(n * (this.festa ? 1.15 : 1) * (9 + 7 * dist(l, para)) * (.9 + this.R() * .3)), humor: 1 }); }
    if (!p.volumes.length || dt > 6) { p.volumes = []; for (let i = 0, q = 1 + (this.R() < .5 + .15 * this.nivel(l)); i < q; i++) { const para = destino(), d = dist(l, para), rapido = B.v > 30; p.volumes.push({ nome: this.sorteia(VOLUMES), de: l, para, paga: Math.round((8 + 13 * d) * (rapido ? 1.7 : 1) * (.9 + this.R() * .3)), prazo: Math.ceil(d / B.v * 60 * 2 + 2.5) }); } }
    if (B.cap >= FRETE_MIN) { if (!p.fretes.length || dt > 5) { p.fretes = []; if (this.folga) return p; const para = l === 'porto' ? this.sorteia(['boa', 'boa', ...(this.passa('lago') ? ['lago'] : []), 'sumauma', 'sumauma', 'barra', 'barra', ...(B.cap < 200 && this.passa('roca') ? ['roca'] : [])]) : 'porto', q = Math.round(B.cap * (.4 + this.R() * .4)); if (l !== 'sitio') p.fretes.push({ nome: this.sorteia(FRETES), de: l, para, q, paga: Math.round(q * (7 + 3.6 * dist(l, para))) }); } } else p.fretes = [];
    return p;
  }
  // ---------- vilas que crescem ----------
  vila(l) { return this.s.vilas[l] ||= { rec: {}, feitas: [], faz: null, vacina: null, remedio: null, saude: { vacina: 0, remedio: 0 } }; }
  folego(l, k) { return CARGAS[k].f * (1 + .12 * this.vila(l).feitas.length); } // vila maior compra e vende mais antes de o preço mexer
  temNa(l, id) { return !!this.s.vilas[l]?.feitas.includes(id); }
  proxima(l) { const v = this.vila(l); return v.faz ? null : (CRESCE[l] || []).find(o => !v.feitas.includes(o.id)) || null; }
  receber(l, k, q) { const v = this.vila(l), o = this.proxima(l); if (o?.pede[k]) { v.rec[k] = Math.min(o.pede[k], (v.rec[k] || 0) + q); this.comecar(l); } }
  comecar(l) { const v = this.vila(l), o = this.proxima(l); if (!o || Object.keys(o.pede).some(k => (v.rec[k] || 0) < o.pede[k]) || ['vacina', 'remedio'].some(k => (v.saude[k] || 0) < (o[k] || 0))) return; v.faz = { id: o.id, ate: this.s.t + o.dias * DIA }; v.rec = {}; (this.novas ||= []).push({ l, o }); }
  andarVilas() { const pronto = []; for (const l in CRESCE) { const v = this.vila(l), f = v.faz; if (!f || f.ate > this.s.t) continue; v.feitas.push(f.id); v.faz = null; this.confiar(l, 2); pronto.push({ l, o: CRESCE[l].find(o => o.id === f.id) }); this.comecar(l); } return pronto; }
  // ---------- saúde: tudo é serviço público, com a passagem paga pela secretaria; ninguém vende vacina nem remédio ----------
  chamadoSaude(l, p) {
    const s = this.s; p.saude ||= []; if (l === 'porto') for (const o of p.saude) o.some ??= s.t + ESPERA; p.saude = p.saude.filter(o => (!o.ate || o.ate > s.t) && !(o.some < s.t) && this.passa(o.para)); const leva = [...s.volumes, ...s.gente, ...p.saude], ja = (k, x) => leva.some(o => o.saude === k && (o.para === x || o.de === x));
    if (l === 'porto') { // chama primeiro quem espera há mais tempo, e no começo quem está mais perto; a obra parada por falta de vacina ou remédio adianta a vez
      const falta = (x, k) => (this.vila(x).saude[k] || 0) < (this.proxima(x)?.[k] || 0), vez = x => s.t - (this.vila(x).chamou ?? dist('porto', x) * 20 - 72) + (falta(x, 'vacina') || falta(x, 'remedio') ? 36 : 0);
      for (const x of Object.keys(CRESCE).filter(x => x !== 'porto').sort((m, n) => vez(n) - vez(m))) {
        if (p.saude.length >= 3) break; if (!this.passa(x) || dist('porto', x) / this.B.v * 60 >= 18) continue;
        const v = this.vila(x), d = dist('porto', x), pede = k => !ja(k, x) && (v[k] === null || falta(x, k) || s.t - v[k] > (k === 'vacina' ? 72 : 48)), chama = o => { v.chamou = s.t; p.saude.push({ ...o, some: s.t + ESPERA }); }, k = ['vacina', 'remedio'].filter(pede).sort((m, n) => falta(x, n) - falta(x, m))[0];
        if (k === 'vacina') chama({ saude: 'vacina', nome: 'Caixa de vacinas', de: 'porto', para: x, paga: Math.round(24 + 26 * d), prazo: 24, frio: FRIO, vol: 1 });
        else if (k) chama({ saude: 'remedio', nome: 'Remédios da farmácia básica', de: 'porto', para: x, paga: Math.round(16 + 20 * d), prazo: 20, vol: 1 });
        else if (v.vacina !== null && !ja('equipe', x) && (v.equipe === undefined || s.t - v.equipe > 72)) chama({ saude: 'equipe', nome: 'Equipe de saúde', n: 2, de: 'porto', para: x, paga: Math.round(30 + 30 * d), humor: 1, fala: 'Enfermeira e dentista. A comunidade já está esperando.' });
      }
    }
    else if (this.vila(l).leva && !ja('volta', l)) p.saude.push({ saude: 'volta', nome: 'Equipe de saúde', n: 2, de: l, para: 'porto', paga: Math.round(30 + 30 * dist('porto', l)), humor: 1, fala: 'Atendemos todo mundo. Agora é voltar para casa.' });
    else if (!p.saude.length && !ja('paciente', l) && s.t > 20 && s.t - (p.pac ?? -99) > (this.temNa(l, 'posto') ? 60 : 30) && this.R() < .4) { p.pac = s.t; p.saude.push({ saude: 'paciente', nome: this.sorteia(PACIENTES), n: 1, de: l, para: 'porto', paga: Math.round(14 + 16 * dist('porto', l)), prazo: 14, humor: 1, fala: 'Vai com calma no banzeiro, por favor.' }); }
  }
  gelar(l) { let n = 0; if (l === 'base' ? this.temObra('casa') : l === 'porto' || this.temNa(l, 'posto')) for (const o of this.s.volumes) if (o.saude === 'vacina' && o.frio > 0 && o.frio < FRIO) { o.frio = FRIO; n++; } return n; } // só quem ainda está fria ganha bobina nova
  entregarSaude(p, l) { // devolve [valor, recado]
    const s = this.s, v = this.vila(l), ok = !p.ate || s.t <= p.ate, x = p.saude, conta = k => { v[k] = s.t; v.saude[k] = (v.saude[k] || 0) + 1; this.comecar(l); };
    if (x === 'vacina') { if (p.frio <= 0) { this.confiar(l, -.3); return [0, 'passou do frio: a caixa volta para a secretaria']; } conta('vacina'); this.confiar(l, 2); return [Math.round(p.paga * (ok ? 1 : .7)), 'chegou fria: hoje tem vacinação']; }
    if (x === 'remedio') { conta('remedio'); this.confiar(l, 1.5); return [Math.round(p.paga * (ok ? 1 : .6)), ok ? 'a farmácia está cheia de novo' : 'chegou atrasado, mas chegou']; }
    if (x === 'equipe') { v.equipe = s.t; v.leva = true; this.confiar(l, 2); return [p.paga, 'o atendimento começou']; }
    if (x === 'volta') { this.vila(p.de).leva = false; this.confiar(p.de, 1); return [p.paga, 'missão cumprida']; }
    this.confiar(p.de, ok ? 2 : .5); return [Math.round(p.paga * (ok ? 1 : .6)), ok ? 'foi atendido na hora' : 'esperou, mas foi atendido'];
  }
  aceitarSaude(i) {
    const s = this.s, l = s.praca[s.onde].saude, o = l[i]; if (!o) return 'Já foi'; if (o.n && this.aBordo() + o.n > this.B.gente) return 'Não cabe mais gente'; if (!o.n && s.volumes.length >= 4) return 'Já leva quatro encomendas';
    l.splice(i, 1); if (o.prazo) o.ate = s.t + o.prazo; s[o.n ? 'gente' : 'volumes'].push(o); return '';
  }
  aceitar(tipo, i) {
    const s = this.s, l = s.praca[s.onde][tipo], o = l[i]; if (!o) return 'Já foi';
    if (tipo === 'gente' && this.aBordo() + o.n > this.B.gente) return 'Não cabe mais gente'; if (tipo === 'fretes' && o.q > this.livre()) return 'Não cabe no porão'; if (tipo === 'volumes' && s.volumes.length >= 4) return 'Já leva quatro encomendas';
    l.splice(i, 1); if (tipo === 'volumes') o.ate = s.t + o.prazo; s[tipo].push(o); return '';
  }
  desistir(tipo, i) { const s = this.s, o = s[tipo][i]; if (!o || o.de !== s.onde) return; s[tipo].splice(i, 1); delete o.ate; if (o.some) o.some = s.t + ESPERA; (s.praca[s.onde][o.saude ? 'saude' : tipo] ||= []).push(o); }
  // encostar: quem chegou desce e paga
  chegar(l) {
    const s = this.s, rec = []; if (l === 'porto' && s.volumes.some(o => o.frio <= 0)) { s.volumes = s.volumes.filter(o => !(o.frio <= 0)); rec.push({ t: 'Caixa de vacinas', v: 0, obs: 'voltou quente; a secretaria prepara outra' }); } s.onde = s.ultimo = l; this.gelar(l); if (l === 'base') return rec; for (const t of ['volumes', 'gente']) { for (const p of s[t].filter(p => p.saude && p.para === l)) { const [v, obs] = this.entregarSaude(p, l); rec.push({ t: p.nome, v, obs }); } s[t] = s[t].filter(p => !(p.saude && p.para === l)); }
    for (const p of s.gente.filter(p => p.para === l)) { const v = Math.round(p.paga * (.5 + .5 * p.humor)); rec.push({ t: p.n > 1 ? `${p.nome} (${p.n})` : p.nome, v, obs: p.humor > .95 ? 'viagem tranquila' : p.humor > .6 ? 'balançou um pouco' : 'chegou assustado' }); this.confiar(l, p.humor > .6 ? .5 : -.5); this.confiar(p.de, .2); }
    for (const p of s.volumes.filter(p => p.para === l)) { const ok = s.t <= p.ate; rec.push({ t: p.nome, v: Math.round(p.paga * (ok ? 1 : .5)), obs: ok ? 'no prazo' : 'chegou atrasado' }); this.confiar(l, ok ? 1 : -.5); }
    for (const p of s.fretes.filter(p => p.para === l)) { rec.push({ t: p.nome, v: p.paga, obs: `${p.q} sacas` }); this.confiar(l, 1); }
    for (const k of ['gente', 'volumes', 'fretes']) s[k] = s[k].filter(p => p.para !== l); const v = rec.reduce((n, r) => n + r.v, 0); s.din += v; s.ganho += v; if (rec.length) s.viagens++;
    if (this.fumo > .2) { this.confiar(l, -.4); rec.push({ t: 'Motor soltando fumaça preta', v: 0, obs: 'o povo reclamou, conserte o motor' }); }
    this.praca(l); this.ver(l); return rec;
  }
  tronco(m) { const l = this.s.onde, v = Math.round((12 + m * .09) * (l === 'porto' ? 1 : .8)); this.s.din += v; this.s.ganho += v; this.confiar(l, .3); return { t: 'Tronco tirado do canal', v, obs: 'pago pela limpeza do rio; a madeira fica com a comunidade' }; }
  ver(l) { const m = this.s.visto[l] = {}; for (const k in CARGAS) { if (CARGAS[k].v[l]) m[k] = Math.round(this.venda(l, k) / this.estado(k)); } }
  melhor(k, l) { let r = null; for (const o in this.s.visto) { const p = this.s.visto[o][k]; if (o !== l && p && (!r || p > r.p)) r = { l: o, p }; } return r; }
  partir() { this.ver(this.s.onde); this.s.onde = null; }
  passo(dt, gas, { toca = 0, mato = 0 } = {}) { // dt em segundos; devolve o que merece aviso
    const s = this.s, m = dt / 60; if (s.onde) return ''; s.t += m; let av = this.envelhecer(m); const d0 = s.disp; s.disp = Math.max(0, d0 - m / 16 * (this.tem('esperto') ? .5 : 1)); if (d0 >= .3 && s.disp < .3) av = s.marmita ? 'Bateu a fome: a marmita está a bordo' : 'Bateu a fome: pare para comer quando puder'; const h = this.saude(), g = Math.abs(gas), m0 = h.motor;
    if (this.B.tanque && this.litros > 0) h.motor = Math.max(0, h.motor - m * g * (.011 + (toca > .02 ? .09 : 0) + mato * .06)); if (toca > .1 && g > .5) h.casco = Math.max(0, h.casco - m * .03); s.sujeira = Math.min(1, Math.max(0, s.sujeira + m * (this.fumo * g * .06 - .012)));
    if (m0 >= .5 && h.motor < .5) av = 'Motor cansado: começou a fumaça preta'; else if (m0 >= .3 && h.motor < .3) av = 'O motor está falhando, procure conserto';
    if (this.B.tanque) { const a = this.litros, d = a - this.B.gasto * (2 - this.forcaMotor) * m * (gas ? .15 + .85 * Math.abs(gas) : .02), T = this.B.tanque; s.tanque[s.barco] = Math.max(0, d); if (a > 0 && d <= 0) av = 'Acabou a gasolina'; else if (a > T * .2 && d <= T * .2) av = 'Tanque na reserva'; }
    return av;
  }
  bater(v) { const s = this.s; if (v < 1.2) return; const h = this.saude(); h.casco = Math.max(0, h.casco - Math.min(.12, (v - .9) * .03)); const d = Math.min(.35, (v - .9) * .12); for (const p of s.gente) p.humor = Math.max(0, p.humor - d * (this.tem('calmo') ? .5 : 1)); for (const k in s.carga) if (CARGAS[k].amassa) s.carga[k].vida = Math.max(0, s.carga[k].vida - d); }
  abastecer(l = Infinity) { const s = this.s, p = this.litro(s.onde); if (!p || !this.B.tanque) return 0; if (this.litros < .5 && s.din < 5) { s.tanque[s.barco] = Math.min(this.B.tanque, 3); return 0; } // fiado para não ficar no prego
    const q = Math.min(l, this.B.tanque - this.litros, s.din / p); if (q <= .01) return 0; s.tanque[s.barco] = this.litros + q; s.din -= q * p; return q; }
  podeTrocar(id) { const B = BARCOS[id]; return this.sacas() <= B.cap && this.aBordo() <= B.gente; }
  comprarBarco(id) { const s = this.s, B = BARCOS[id]; if (s.onde !== 'porto' || s.meus.includes(id) || s.din < B.preco || !this.podeTrocar(id)) return false; s.din -= B.preco; s.meus.push(id); s.tanque[id] = B.tanque; this.trocarFila(id); s.barco = id; this.praca('porto'); return true; }
  get patio() { return this.temObra('trapiche') ? 'base' : 'porto'; } // onde ficam os seus barcos parados
  usarBarco(id) { const s = this.s; if (s.onde !== this.patio || !s.meus.includes(id) || this.pilotoDe(id) || !this.podeTrocar(id)) return false; this.trocarFila(id); s.barco = id; if (s.onde === 'porto') this.praca('porto'); return true; }
  get custoReboque() { return Math.min(this.s.din, REBOQUE + Math.min(this.s.din * .03, 135)); }
  get paraOnde() { // motor quase morto vai para o conserto mais perto; se a última parada secou, o reboque deixa na vizinha
    const u = this.s.ultimo; if (this.B.tanque && this.saude().motor < .3 && !(u === 'base' && this.temObra('oficina'))) return u !== 'base' && dist(u, 'barra') < dist(u, 'porto') ? 'barra' : 'porto';
    return [u, ...({ lago: ['sitio'], roca: ['barra'] }[u] || [])].find(x => this.passa(x)) || 'porto';
  }
  rebocar() { const s = this.s, l = this.paraOnde, leva = Math.max(3, Math.ceil(this.B.gasto * 3.1)), v = this.custoReboque; s.din -= v; s.t += 3; if (this.B.tanque && this.litros < leva && !this.litro(l)) s.tanque[s.barco] = Math.min(this.B.tanque, leva); return v; } // onde não vendem gasolina, quem rebocou deixa um pouco

  litro(l) { return l === 'base' && !this.temObra('tanque') ? undefined : LITRO[l]; } // na base só com o tanque construído
  // canoa a remo sobe amarrada num barco que vai para o porto
  carona() { const s = this.s; if (this.B.v >= 6 || !s.onde || s.onde === 'porto') return false; const h = Math.max(.3, dist(s.onde === 'base' ? 'porto' : s.onde, 'porto')) / 11 * 60; s.din -= Math.min(s.din, CARONA); s.t += h; this.envelhecer(h); return true; }
  trocarFila(id) { const s = this.s, p = s.praca.porto; s.filas ||= {}; if (p) s.filas[s.barco] = p; const q = s.filas[id]; if (q) { q.saude = p?.saude || q.saude; s.praca.porto = q; } else { delete s.praca.porto; if (p?.saude) s.praca.porto = { t: s.t - 99, gente: [], volumes: [], fretes: [], saude: p.saude }; } } // cada barco tem a sua fila: trocar e destrocar não sorteia de novo

  // ---------- equipe: outros pilotam os seus barcos ----------
  pilotoDe(id) { return this.s.equipe.find(w => w.b === id); }
  livres(menos) { const s = this.s; return s.meus.filter(id => BARCOS[id].tanque && id !== s.barco && (!this.pilotoDe(id) || id === menos)); } // montaria só anda no braço do dono
  rotaBoa(r) { return r.length > 1 && r.length <= PARADAS && r.every((p, i) => VILAS[p.l] && p.l !== r[(i + 1) % r.length].l); }
  contratar(p, b, rota) { if (!PILOTOS[p] || this.s.equipe.some(w => w.p === p) || !this.livres().includes(b) || !this.rotaBoa(rota)) return null; const w = { p, b, rota: rota.map(x => ({ ...x })), i: 0, fase: 'parte', t: 0, onde: 'base', carga: {}, gente: 0, paga: 0, litros: 0, saldo: 0, ganho: 0, voltas: 0, visto: {}, volta: false }; this.s.equipe.push(w); return w; }
  dispensar(w) { this.s.equipe = this.s.equipe.filter(x => x !== w); }
  mudarRota(w, rota) { if (!this.rotaBoa(rota)) return false; w.rota = rota.map(x => ({ ...x })); w.i %= rota.length; for (const k in w.carga) if (!rota.some(p => CARGAS[k].v[p.l])) delete w.carga[k]; // o que ninguém compra na rota nova volta para o dono, sem custo
    return true; }
  // o motor gasta e bebe enquanto ele navega
  navegou(w, m) { const B = BARCOS[w.b], h = this.saude(w.b); w.litros += B.gasto * .85 * m; h.motor = Math.max(.05, h.motor - m * .011 * PILOTOS[w.p].gasta); for (const k in w.carga) { const V = CARGAS[k].vida; if (V) w.carga[k].vida = Math.max(0, w.carga[k].vida - m / V * (k === 'peixe' ? .3 : 1)); } } // eles sempre levam gelo
  // chegou numa parada: vende, recebe, compra o que vale a pena no caminho. A carga é fiada e se paga na venda, então o seu caixa nunca é usado
  acertar(w, l) {
    const s = this.s, P = PILOTOS[w.p], B = BARCOS[w.b]; let ent = 0, q0 = 0;
    for (const k in w.carga) { const c = w.carga[k]; if (!CARGAS[k].v[l]) continue; this.receber(l, k, c.q); while (c.q > 0) { const v = this.venda(l, k, 0, c.vida); ent += v - c.custo / c.q; c.custo -= c.custo / c.q; c.q--; q0++; this.empurrar(l, k, 1); } delete w.carga[k]; }
    ent += w.paga; const n = w.gente; q0 += w.frete || 0; w.gente = w.paga = w.frete = 0; const gas = w.litros * LITRO.porto; w.litros = 0; w.saldo += ent - gas; let obra = 0;
    if (l === 'porto' && this.saude(w.b).motor < .5) { obra = this.preparo('motor', w.b, false); w.saldo -= obra; this.saude(w.b).motor = 1; }
    let seu = 0; if (w.saldo >= 1) { seu = Math.round(w.saldo * (1 - P.parte)); w.saldo = 0; s.din += seu; s.ganho += seu; w.ganho += seu; }
    if (q0 || n) this.confiar(l, Math.min(.3, .1 + q0 / B.cap * .2)); w.ultimo = { l, seu, sacas: q0, gente: n, obra };
    return w.ultimo;
  }
  embarcarCarga(w, l) { // enche para as próximas paradas, uma saca por vez, só enquanto dá lucro
    const s = this.s, B = BARCOS[w.b], r = w.rota, i = r.findIndex((p, j) => p.l === l && (j + 1) % r.length === w.i), leva = r[i]?.leva || 'melhor', depois = []; if (w.volta) return;
    for (let j = 0; j < r.length - 1; j++) { const q = r[(w.i + j) % r.length].l; if (q === l) break; depois.push(q); }
    const onde = k => depois.find(d => CARGAS[k].v[d]); let q = 0; for (const k in w.carga) q += w.carga[k].q; if (leva !== 'gente') while (q < B.cap) {
      let m = null; for (const k in CARGAS) { if (leva !== 'melhor' && leva !== k || !CARGAS[k].o[l] || !this.aberta(l, k)) continue; const d = onde(k); if (!d) continue; const c = this.compra(l, k), g = this.venda(d, k, w.carga[k]?.q || 0, 1) - c; if (g >= 2 && (!m || g > m.g)) m = { k, c, g }; }
      if (!m) break; const c = w.carga[m.k] ||= { q: 0, custo: 0, vida: 1 }; c.vida = (c.vida * c.q + 1) / (c.q + 1); c.q++; c.custo += m.c; this.empurrar(l, m.k, 1); q++;
    }
    const p = depois[0], passou = Math.max(0, s.t - (w.visto[l] ?? s.t - 5)); if (p) { const n = Math.floor(Math.min(B.gente * .7, passou * VILAS[l].fila * .8 * this.movimento(l) * PILOTOS[w.p].fama)); w.gente = n; w.frete = B.cap >= FRETE_MIN ? Math.floor(Math.min(B.cap - q, B.cap * .12 * Math.min(1, passou / 6))) : 0; w.paga = Math.round(n * (9 + 7 * dist(l, p)) * .9 + w.frete * (7 + 3.6 * dist(l, p))); } w.visto[l] = s.t;
  }
}
