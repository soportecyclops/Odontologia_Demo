import { gsap } from 'gsap';
import './motor/motor.css';
import './tema.css';
import { iniciar } from './motor/motor.js';
import { crearSonido } from './motor/sonido.js';
import { T, turnero } from './config.js';
import { iniciarTratamiento } from './extra.js';

const PRE = {
  hero:  { camZ: 16, camY: 1.2, orbita: 0.4, lookY: 0.6, offX: -0.22, offY: 0, tilt: 0.08, scan: 0, malla: 0, implante: 0, guia: 0, brillo: 0.3, gira: 0, bloom: 1 },
  t1:    { camZ: 13, camY: 0.8, orbita: -0.2, lookY: 0.4, offX: -0.22, offY: 0, tilt: 0.04, scan: 0.99, malla: 1, implante: 0, guia: 0, brillo: 0.2, gira: 0.6, bloom: 1 },
  t2:    { camZ: 15, camY: 0.4, orbita: 0.5, lookY: 0, offX: -0.22, offY: 0, tilt: 0, scan: 0, malla: 0.6, implante: 1, guia: 0, brillo: 0.2, gira: 1.1, bloom: 1 },
  t3:    { camZ: 14, camY: 2.5, orbita: 0.2, lookY: 0.5, offX: -0.22, offY: 0, tilt: 0.03, scan: 0, malla: 0, implante: 1, guia: 1, brillo: 0.4, gira: 1.6, bloom: 1.05 },
  t4:    { camZ: 15.5, camY: 1.2, orbita: 0.6, lookY: 0.6, offX: -0.23, offY: 0, tilt: 0.05, scan: 0, malla: 0, implante: 1, guia: 0, brillo: 1.1, gira: 2.2, bloom: 1.15 },
  fuera: { camZ: 22, camY: 1, orbita: 0.8, lookY: 0.4, offX: -0.3, offY: 0, tilt: 0.05, scan: 0, malla: 0, implante: 1, guia: 0, brillo: 0.5, gira: 2.4, bloom: 0.8 },
};
const sonido = crearSonido({});
iniciar({
  clave: 'rossi', T, turnero, PRE, sonido,
  escena: () => import('./scene.js'),
  camEntrada: 30, volverA: 't4', apagarEn: '#oficio',
  fases: [['Tomografía', '3D'], ['Plan', 'por escrito'], ['Cirugía', 'guiada'], ['Prótesis', '24 h']],
  duraciones: [2.4, 1.8, 1.8, 2.2],
  encender(escena, g, quieto) {
    const S = escena.S;
    if (quieto) { S.ignite = 1; escena.dibujar(0); return g.timeline(); }
    return g.timeline().to(S, { ignite: 1, duration: 1.6, ease: 'power2.inOut' });
  },
  intro: {
    colores: ['#3FD0C9', '#E8C27A'],
    html: `<div class="intro__caja">
      <svg class="intro__dibujo" viewBox="0 0 320 120" aria-hidden="true" focusable="false">
        <path class="d" d="M20 100H300"/>
        <path class="d s r" d="M110 30Q130 14 160 30Q190 14 210 30Q220 60 200 70Q190 106 175 104Q165 80 160 80Q155 80 145 104Q130 106 120 70Q100 60 110 30Z"/>
      </svg>
      <p class="intro__marca">Instituto Rossi<small>Odontología de precisión</small></p>
      <p class="intro__cuenta"><span id="intro-n">0</span>%</p>
      <button type="button" class="golpe intro__entrar" disabled>Entrar al instituto</button>
    </div>`,
  },
  modulos: [iniciarTratamiento],
});
