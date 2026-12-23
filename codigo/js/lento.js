// Jogo lento: descobre a placa de vídeo, avisa quando faltam quadros e monta o passo a passo. A página não consegue trocar de placa sozinha.
const POUCO = 28, ESPERA = 10, SEGUIDO = 12; // quadros por segundo; segundos até começar a medir; segundos lentos até avisar
export const ENDERECO = 'chrome://flags/#force-high-performance-gpu';
const NOMES = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };

// tipo: integrada, dedicada, programa (sem placa, desenhado pelo processador), movel ou outra
export function placaDe(texto = '') {
  const t = texto.replace(/\((R|TM)\)/gi, ''), igual = /or similar/i.test(t), dentro = t.match(/^ANGLE \([^,]*, ([^,]*)/)?.[1] || t;
  const tipo = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(t) ? 'programa' : /mali|adreno|powervr|apple/i.test(t) ? 'movel' : /nvidia|geforce|quadro|\brtx\b|\bgtx\b|radeon.*\b(rx|pro)\b|intel.*\barc\b/i.test(t) ? 'dedicada' : /intel|radeon.*(graphics|\b\d{3}m\b)/i.test(t) ? 'integrada' : 'outra';
  const nome = igual ? (/nvidia/i.test(t) ? 'NVIDIA' : /radeon|amd/i.test(t) ? 'AMD' : /intel/i.test(t) ? 'Intel' : '') : dentro.replace(/\s*(\(0x|Direct3D|OpenGL|Vulkan|vs_|ps_|\/PCIe).*$/i, '').replace(/^ANGLE.*/, '').trim(); // o Firefox só conta a família
  return { nome: tipo === 'programa' ? '' : nome.slice(0, 48), tipo };
}
export function lerPlaca(gl) {
  try { const e = /firefox/i.test(navigator.userAgent) ? null : gl.getExtension('WEBGL_debug_renderer_info'); return placaDe(String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch { return { nome: '', tipo: 'outra' }; }
}
export function maquina(ua = navigator.userAgent) { return { windows: /windows nt/i.test(ua), cromo: /chrome\//i.test(ua), edge: /edg\//i.test(ua) }; }

// Conta o tempo lento. passo(fps, seg, jogando) devolve true uma vez, quando a lentidão não é só um engasgo
export class Vigia {
  constructor() { this.zerar(); }
  zerar() { this.t = 0; this.ruim = 0; }
  passo(fps, seg, jogando) {
    if (!jogando || seg > 2) return false; // aba escondida ou folha aberta não conta
    this.t += seg; if (this.t < ESPERA) return false;
    this.ruim = fps < POUCO ? this.ruim + seg : Math.max(0, this.ruim - seg * 2); return this.ruim >= SEGUIDO;
  }
}

const limpo = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export function guia({ placa, qual, maq }) {
  const { nome, tipo } = placa, end = maq.edge ? ENDERECO.replace('chrome', 'edge') : ENDERECO, trocar = maq.windows && (tipo === 'integrada' || tipo === 'outra'), menor = { alta: 'media', media: 'baixa' }[qual];
  let h = `<h2>Jogo lento?</h2><p>Agora: <b id="lento-fps">medindo</b>${nome ? `, na placa <b>${limpo(nome)}</b>` : ''}. Bom é perto de 60 fps.</p>`;
  if (tipo === 'programa') h += '<h2>Ligue a placa de vídeo</h2><p>O navegador está desenhando o jogo sem ela. Nas configurações do navegador, procure por <b>aceleração</b>, ligue a aceleração gráfica e reinicie o navegador.</p>';
  const janela = `<ol><li>No Windows, abra Configurações, Sistema, Tela, Elementos gráficos.</li><li>Escolha o seu navegador na lista, ou adicione.</li><li>Em Opções, marque a placa NVIDIA ou AMD, ou Alto desempenho, e salve.</li><li>Feche todas as janelas do navegador e abra de novo.</li></ol>`;
  if (trocar) {
    h += `<h2>Tem placa NVIDIA ou AMD?</h2><p>${tipo === 'integrada' ? 'O jogo está na placa econômica, que vem no processador. ' : ''}Se o computador também tem uma dessas, o jogo não consegue trocar sozinho, mas você consegue:</p>`;
    h += maq.cromo ? `<ol><li>Copie este endereço:<span class="end"><input id="lento-end" readonly value="${end}" aria-label="Endereço para copiar"><button data-l="copiar">Copiar</button></span></li><li>Abra uma aba nova, cole na barra de endereço e aperte Enter.</li><li>Em <b>Force High Performance GPU</b>, escolha <b>Enabled</b> (ou Ativado).</li><li>Clique em <b>Relaunch</b> (ou Reiniciar). O navegador fecha e abre sozinho.</li><li>Volte aqui e veja se o nome da placa mudou.</li></ol><p>Gasta mais bateria. Para desfazer, volte a opção para Default (ou Padrão).</p><details><summary>Não mudou?</summary>${janela}</details>` : janela;
  }
  h += `<h2>${trocar ? 'Só tem essa placa?' : 'Deixe o jogo mais leve'}</h2>`;
  h += menor ? `<p>A qualidade está em ${NOMES[qual]}. Em ${NOMES[menor]}, a imagem fica mais simples e o jogo anda melhor.</p><div class="fila"><button data-l="${menor}">Usar qualidade ${NOMES[menor]}</button></div>` : '<p>A qualidade já está em Baixa, a mais leve.</p>';
  return h + `<p>Também ajuda fechar outras abas e programas${tipo === 'movel' ? '' : ' e ligar o notebook na tomada'}.</p>`;
}
