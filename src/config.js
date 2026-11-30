import { crearTiempo } from './motor/tiempo.js';
import { crearTurnero } from './motor/turnero.js';

export const T = crearTiempo({
  paso: 60, abre: 510, cierra: 1140, abierto: (d) => d >= 1 && d <= 5,
  textoAbierto: 'Atendiendo ahora', verbo: 'cerramos',
  servicios: [
    { id: 'diag', n: 'Diagnóstico y tomografía 3D', p: 0, m: 60, d: '60 min' },
    { id: 'estetica', n: 'Consulta de diseño de sonrisa', p: 0, m: 45, d: '45 min' },
    { id: 'control', n: 'Control de tratamiento', p: 0, m: 30, d: '30 min' },
  ],
  equipo: [
    { id: 'hernan', n: 'Dr. Hernán Rossi', corto: 'Dr. Rossi', rol: 'Implantología', esp: 'Implantes de carga inmediata y maxilar completo.', libres: [3], desde: 510, tono: '#3FD0C9' },
    { id: 'lucia', n: 'Dra. Lucía Benítez', corto: 'Dra. Benítez', rol: 'Estética y diseño de sonrisa', esp: 'Carillas de disilicato y diseño de sonrisa digital.', libres: [5], desde: 540, tono: '#E8C27A' },
    { id: 'tomas', n: 'Dr. Tomás Aguirre', corto: 'Dr. Aguirre', rol: 'Cirugía y sedación', esp: 'Cirugías múltiples y odontología sin miedo.', libres: [2], desde: 600, tono: '#9AA9E0' },
  ],
});
export const turnero = crearTurnero({
  T, WA: '5491187654321', negocio: 'Instituto Rossi', lugar: 'Av. Cabildo 2000\\, piso 3\\, Belgrano\\, CABA',
  equipo: { rotulo: 'Especialista', titulo: 'Elegí con quién atenderte', recomendado: 'Sugerido para tu tratamiento', sin: 'El primer horario con lugar, con quien esté.' },
  tituloServicio: 'Elegí qué necesitás', prefijoNota: 'Armado',
  campos: [{ id: 'tel', label: 'Teléfono (WhatsApp)', tipo: 'tel', auto: 'tel', req: true, err: 'Dejanos un teléfono para confirmarte el turno.' }],
  etiquetaNota: '¿Algo que debamos saber?', placeholderNota: 'Alergias, medicación, dolor actual o miedo al consultorio.',
  mensaje: (est, c) => 'Hola, soy ' + est.nombre + '. Quiero reservar «' + c.servicio.n + '»' + (c.pro ? ' con ' + c.pro.corto : '') + ' el ' + c.cuando + '. Mi teléfono: ' + (est.campos.tel || '-') + '.' + (est.nota ? ' ' + est.nota : ''),
  notaDemo: 'Demo: el turno no queda registrado hasta que lo confirme el instituto. El plan y el presupuesto se entregan por escrito tras el diagnóstico.',
});
