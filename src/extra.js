/* "Armá tu tratamiento": necesidad + tono + miedo → sonrisa SVG, sesiones, duración, anestesia y profesional. */
const NEC = {
  pieza: { n: 'Implante de carga inmediata', ses: '1 a 2', dur: '24 h', anes: 'local o sedación', pro: 'hernan', tx: 'Perno de titanio Straumann o Neodent con cirugía guiada por computadora.' },
  arcada: { n: 'Rehabilitación de maxilar completo', ses: '2 a 3', dur: '4 a 6 semanas', anes: 'sedación consciente', pro: 'hernan', tx: 'Arcada completa sobre implantes, con corona de zirconio de alta resistencia.' },
  estetica: { n: 'Carillas de disilicato', ses: '3', dur: '3 semanas', anes: 'normalmente sin anestesia', pro: 'lucia', tx: 'Diseño de sonrisa digital, ultrafinas y sin desgaste agresivo del diente natural.' },
  miedo: { n: 'Odontología sin miedo', ses: 'según el plan', dur: 'según el plan', anes: 'sedación consciente', pro: 'tomas', tx: 'Anestesista en sala para cirugías múltiples o fobia severa al consultorio.' },
};
const TONO = { natural: ['#e9dcc0', '#d8c79e', 'Natural'], claro: ['#f4eee0', '#e4dac3', 'Claro'], muyclaro: ['#ffffff', '#f2efe6', 'Muy claro'] };
const NS = 'http://www.w3.org/2000/svg';
const SVG = `
<svg class="son-svg" viewBox="0 0 520 260" role="img" aria-labelledby="sn-t" focusable="false">
  <title id="sn-t">Sonrisa con el tono y el tratamiento elegidos</title>
  <defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop id="g1" offset="0" stop-color="#f4eee0"/><stop id="g2" offset="1" stop-color="#e4dac3"/></linearGradient></defs>
  <path d="M30 70 Q260 -10 490 70 Q490 170 260 210 Q30 170 30 70Z" fill="#7a2f3a" opacity=".85"/>
  <g id="dientes"></g>
  <text id="son-t" x="260" y="248" text-anchor="middle" class="s-v"></text>
</svg>`;

export function iniciarTratamiento({ gsap: g, turnero, irA, quieto }) {
  const raiz = document.getElementById('armar'); if (!raiz) return;
  raiz.querySelector('.armar__escena').insertAdjacentHTML('afterbegin', SVG);
  const $ = (s) => raiz.querySelector(s);
  const sel = { nec: 'pieza', tono: 'claro', miedo: 'no' };
  const gr = $('#dientes');
  function sonrisa() {
    gr.innerHTML = '';
    const n = 8, w = 46, x0 = 260 - n * w / 2;
    for (let i = 0; i < n; i++) {
      const c = i < 4 ? 3 - i : i - 4, alto = 62 + (c === 0 ? 8 : c === 1 ? 4 : 0) - c * 4;
      const x = x0 + i * w, y = 92 + Math.abs(i - 3.5) ** 2 * 3.2;
      const p = document.createElementNS(NS, 'rect'); p.setAttribute('x', x + 2); p.setAttribute('y', y); p.setAttribute('width', w - 4); p.setAttribute('height', alto); p.setAttribute('rx', 14);
      let fill = 'url(#gd)', extra = '';
      if (sel.nec === 'pieza' && i === 3) { fill = 'none'; p.setAttribute('stroke', '#3fd0c9'); p.setAttribute('stroke-width', 2.5); p.setAttribute('stroke-dasharray', '6 5'); }
      else if (sel.nec === 'arcada') { fill = 'none'; p.setAttribute('stroke', '#3fd0c9'); p.setAttribute('stroke-width', 2); p.setAttribute('stroke-dasharray', '6 5'); }
      p.setAttribute('fill', fill); gr.appendChild(p);
      if ((sel.nec === 'pieza' && i === 3) || sel.nec === 'arcada') {
        const t = document.createElementNS(NS, 'rect'); t.setAttribute('x', x + w / 2 - 3); t.setAttribute('y', y + alto + 4); t.setAttribute('width', 6); t.setAttribute('height', 18); t.setAttribute('rx', 2); t.setAttribute('fill', '#bfc7cf'); gr.appendChild(t);
      }
      if (sel.nec === 'estetica' && i > 1 && i < 6) { const s = document.createElementNS(NS, 'path'); s.setAttribute('d', `M${x + w / 2} ${y + 8} l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z`); s.setAttribute('fill', '#fff'); s.setAttribute('opacity', .9); gr.appendChild(s); }
    }
  }
  function pintar() {
    const t = NEC[sel.nec], ton = TONO[sel.tono], sed = sel.miedo === 'si';
    $('#g1').setAttribute('stop-color', ton[0]); $('#g2').setAttribute('stop-color', ton[1]);
    sonrisa(); $('#son-t').textContent = t.n;
    if (!quieto) g.fromTo('#dientes', { opacity: 0.4, y: 6 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    const anes = sed ? 'sedación consciente, con anestesista en sala' : t.anes;
    const pro = sed ? 'tomas' : t.pro;
    $('#armar-lectura').innerHTML =
      '<li><b>Tratamiento</b><span>' + t.n + '. <em>' + t.tx + '</em></span></li>' +
      '<li><b>Sesiones</b><span>' + t.ses + ' <em>duración total: ' + t.dur + '</em></span></li>' +
      '<li><b>Anestesia</b><span>' + anes + '</span></li>' +
      '<li><b>Tono</b><span>' + ton[2] + '. El plan definitivo sale del diagnóstico 3D y se entrega por escrito.</span></li>';
    const b = $('#armar-reservar'); b.dataset.pro = pro;
    b.dataset.nota = 'Armado: ' + t.n + ' · tono ' + ton[2].toLowerCase() + (sed ? ' · mucho miedo al consultorio (sedación)' : '');
  }
  raiz.querySelectorAll('input[type=radio]').forEach((i) => i.addEventListener('change', () => { sel[i.name] = i.value; pintar(); }));
  $('#armar-reservar').addEventListener('click', (e) => { turnero.preparar('diag', e.currentTarget.dataset.nota, e.currentTarget.dataset.pro); irA('#turnero'); });
  pintar();
}
