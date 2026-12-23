// Como as vilas crescem com o que chega de barco, e as viagens de saúde. Não depende de three.js.
// Cada vila faz uma obra por vez, na ordem. pede: sacas que chegaram; saude: entregas de vacina e de remédio
export const CRESCE = {
  porto: [
    { id: 'feira', n: 'Feira coberta', pede: { farinha: 40, banana: 25, peixe: 20 }, dias: 1, d: 'Três bancas na ponta da rua, cheias de gente.' },
    { id: 'rua', n: 'Casas da rua de trás', pede: { farinha: 80, banana: 50, peixe: 40 }, dias: 2, d: 'Duas famílias novas no porto.' },
  ],
  sitio: [
    { id: 'galinheiro', n: 'Galinheiro', pede: { rancho: 8 }, dias: 1, d: 'Milho no rancho, ovo na mesa.' },
    { id: 'filho', n: 'Casa do filho do Raimundo', pede: { material: 16, gasolina: 5 }, dias: 2, d: 'O filho volta da cidade para morar no sítio.' },
    { id: 'agua', n: 'Caixa d’água com placa solar', pede: { material: 14 }, remedio: 1, dias: 1, d: 'Água limpa na torneira.' },
  ],
  lago: [
    { id: 'gelo', n: 'Casa de gelo', pede: { gelo: 14, rancho: 10 }, dias: 1, d: 'O peixe do lago passa a durar mais na viagem.' },
    { id: 'posto', n: 'Posto de saúde', pede: { material: 22 }, vacina: 1, remedio: 1, dias: 2, d: 'Tem geladeira: aqui a caixa de vacina ganha frio de novo.' },
    { id: 'casa', n: 'Casa nova dos pescadores', pede: { material: 26, gasolina: 8 }, dias: 2, d: 'Mais uma família na beira do lago.' },
  ],
  boa: [
    { id: 'posto', n: 'Posto de saúde', pede: { material: 24 }, vacina: 1, remedio: 1, dias: 2, d: 'Tem geladeira: aqui a caixa de vacina ganha frio de novo.' },
    { id: 'escola', n: 'Escola nova', pede: { material: 40, rancho: 30 }, dias: 2, d: 'Com merenda e transporte de barco.' },
    { id: 'casas', n: 'Casas novas', pede: { material: 50, gasolina: 20 }, dias: 2, d: 'Duas famílias que voltaram para Boa Espera.' },
  ],
  sumauma: [
    { id: 'camara', n: 'Câmara fria da cooperativa', pede: { material: 24, gelo: 12 }, dias: 1, d: 'A polpa passa a durar mais na viagem.' },
    { id: 'posto', n: 'Posto de saúde', pede: { material: 26 }, vacina: 1, remedio: 1, dias: 2, d: 'Tem geladeira: aqui a caixa de vacina ganha frio de novo.' },
    { id: 'casas', n: 'Casas novas', pede: { material: 45, rancho: 30 }, dias: 2, d: 'Gente nova para trabalhar com fruta.' },
  ],
  barra: [
    { id: 'mercado', n: 'Mercado do peixe', pede: { material: 36, gelo: 16 }, dias: 2, d: 'Bancada limpa, sombra e gelo na beira.' },
    { id: 'posto', n: 'Posto de saúde', pede: { material: 30 }, vacina: 1, remedio: 1, dias: 2, d: 'Tem geladeira: aqui a caixa de vacina ganha frio de novo.' },
    { id: 'casas', n: 'Rua nova', pede: { material: 60, gasolina: 25 }, dias: 2, d: 'Três casas para as famílias do telheiro.' },
  ],
  roca: [
    { id: 'agua', n: 'Caixa d’água com placa solar', pede: { material: 16 }, remedio: 1, dias: 1, d: 'Água limpa na torneira e na casa de farinha.' },
    { id: 'escola', n: 'Escolinha da roça', pede: { material: 28, rancho: 16 }, dias: 2, d: 'As crianças não precisam mais descer o rio todo dia.' },
    { id: 'casas', n: 'Casa dos netos', pede: { material: 30, gasolina: 10 }, dias: 2, d: 'Os netos da Benedita voltaram para plantar.' },
  ],
};
export const FRIO = 14; // horas do rio que a caixa térmica segura a vacina entre 2 e 8 graus
export const ESPERA = 24; // horas que um chamado de saúde fica no porto antes de dar a vez a outra vila
export const PACIENTES = ['Seu Zeca, com o braço enfaixado', 'Dona Mocinha, para o exame', 'Lucinha, com o pré-natal', 'Seu Domingos, para a consulta de vista'];
