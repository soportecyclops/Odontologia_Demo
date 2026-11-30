/* Instituto Rossi: un molar de porcelana procedural. Se escanea (anillo + malla), se planifica el implante
   de titanio, la cirugía guiada baja por un haz de luz y la corona se ilumina al final. */
import { EscenaBase, THREE, brillo, particulas, rnd } from './motor/base3d.js';

function coronaGeo() {
  const P = [[0, 1.0], [0.55, 0.98], [1.0, 0.86], [1.28, 0.55], [1.38, 0.1], [1.32, -0.35], [1.1, -0.8], [0.8, -1.05], [0, -1.1]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(P, 96), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    const cuspide = Math.max(0, y - 0.3) * (0.22 * Math.cos(2 * a + 0.5) + 0.09 * Math.cos(4 * a)) * (r / 1.3);
    const surco = -0.12 * Math.exp(-r * r * 2.2) * Math.max(0, y) * 2;
    pos.setY(i, y + cuspide + surco);
    const k = 1 + 0.045 * Math.cos(3 * a + 1);
    pos.setX(i, x * k); pos.setZ(i, z * k * 0.92);
  }
  g.computeVertexNormals(); return g;
}
function raiz(r1, r2, h) { const g = new THREE.CylinderGeometry(r1, r2, h, 32, 12, true); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 1.4) * 0.08); } g.computeVertexNormals(); return g; }

export class Escena extends EscenaBase {
  constructor(canvas, o = {}) {
    super(canvas, { ...o, fondo: 0x061214, bloomBase: 0.35, exposicion: 0.9, fov: 30, envInt: 0.9, extraS: { scan: 0, malla: 0, implante: 0, guia: 0, brillo: 0.3, gira: 0 } });
  }
  construir(scene, grupo) {
    scene.fog = new THREE.FogExp2(0x061214, 0.02);
    const porcel = new THREE.MeshPhysicalMaterial({ color: 0xcfc8b8, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.6, sheenColor: new THREE.Color(0xfff2d6), envMapIntensity: 0.7, emissive: 0x0a0a0a });
    this.porcel = porcel;
    const diente = (this.diente = new THREE.Group()); grupo.add(diente);
    this.cg = coronaGeo();
    const corona = new THREE.Mesh(this.cg, porcel); corona.position.y = 1.6; diente.add(corona); this.corona = corona;
    const dent = new THREE.MeshPhysicalMaterial({ color: 0xe6d3a8, roughness: 0.4, clearcoat: 0.4, envMapIntensity: 0.9, transparent: true, side: THREE.DoubleSide });
    this.dent = dent;
    this.raices = [[-0.55, 0.12], [0.55, -0.12]].map(([x, rz]) => {
      const m = new THREE.Mesh(raiz(0.5, 0.1, 2.5), dent); m.position.set(x, 0.05, 0); m.rotation.z = rz; diente.add(m); return m;
    });
    // malla del escaneo
    const malla = new THREE.Mesh(this.cg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), wireframe: true, transparent: true, opacity: 0 }));
    malla.position.y = 1.6; malla.scale.setScalar(1.03); diente.add(malla); this.malla = malla;
    this.mallaR = this.raices.map((r) => { const m = new THREE.Mesh(r.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), wireframe: true, transparent: true })); m.position.copy(r.position); m.rotation.copy(r.rotation); m.scale.setScalar(1.04); diente.add(m); return m; });
    // anillo de tomografía
    this.anillo = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.02, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), transparent: true }));
    this.anillo.rotation.x = Math.PI / 2; grupo.add(this.anillo);
    this.disco = new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    this.disco.rotation.x = Math.PI / 2; grupo.add(this.disco);
    // implante de titanio
    const imp = (this.implante = new THREE.Group()); grupo.add(imp);
    const ti = new THREE.MeshStandardMaterial({ color: 0xbfc7cf, metalness: 1, roughness: 0.25, envMapIntensity: 1.6 });
    const nucleo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 2.2, 32), ti); nucleo.position.y = -1.2; imp.add(nucleo);
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.33 - i * 0.012, 0.045, 8, 32), ti); t.rotation.x = Math.PI / 2; t.position.y = -0.3 - i * 0.17; imp.add(t); }
    const pilar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 24), new THREE.MeshStandardMaterial({ color: 0xd9a05b, metalness: 1, roughness: 0.3, envMapIntensity: 1.5 })); pilar.position.y = 0.2; imp.add(pilar);
    imp.position.y = -6; imp.visible = false;
    // haz de cirugía guiada
    this.haz = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), transparent: true, opacity: 0, depthWrite: false }));
    this.haz.position.y = 4.5; grupo.add(this.haz);
    // encía (base)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.35, 72), new THREE.MeshStandardMaterial({ color: 0x0f2a2c, roughness: 0.4, metalness: 0.3, envMapIntensity: 0.8 })); base.position.y = -2.55; grupo.add(base);
    // luces
    scene.add(new THREE.AmbientLight(0x6aa6a3, 0.3));
    this.key = new THREE.SpotLight(0xfff4e0, 26, 40, 0.55, 0.6, 1.4); this.key.position.set(-5, 9, 8); this.key.target.position.set(0, 0.5, 0); scene.add(this.key, this.key.target);
    this.rim = new THREE.PointLight(0x3fd0c9, 40, 20, 1.6); this.rim.position.set(6, 2, -4); scene.add(this.rim);
    this.halo = brillo(scene, '63,208,201', 0, 1, -6, 20, 0);
    this.polvo = particulas({ n: this.movil ? 50 : 140, caja: [14, 10, 10], color: [0.5, 0.95, 0.9], alfa: 0.35, sube: 0.08, tam: [1.2, 2.4], px: this.renderer.getPixelRatio() });
    this.polvo.position.y = 1; scene.add(this.polvo);
  }
  puntosPx() { return [this.polvo]; }
  actualizar(u, dt, S) {
    const ig = S.ignite, tl = (k) => k * 2.4 * ig;
    this.diente.rotation.y = S.gira + u * 0.08;
    this.key.intensity = 26 * ig; this.rim.intensity = 40 * ig * (0.5 + S.brillo);
    this.halo.opacity = (0.05 + S.brillo * 0.1) * ig;
    this.porcel.emissive.setRGB(0.5 * S.brillo * 0.06, 0.48 * S.brillo * 0.06, 0.42 * S.brillo * 0.06);
    // escaneo
    const y = -2.2 + S.scan * 5.4, vis = S.scan > 0.001 && S.scan < 0.999 ? 1 : 0;
    this.anillo.position.y = y; this.disco.position.y = y;
    this.anillo.material.opacity = vis; this.anillo.material.color.setRGB(0.25 * 2.6 * ig, 0.82 * 2.6 * ig, 0.8 * 2.6 * ig);
    this.disco.material.opacity = 0.1 * vis; this.disco.material.color.setRGB(0.25 * 2 * ig, 0.82 * 2 * ig, 0.8 * 2 * ig);
    for (const m of [this.malla, ...this.mallaR]) { m.material.opacity = S.malla * 0.55; m.material.color.setRGB(0.25 * 2 * ig, 0.82 * 2 * ig, 0.8 * 2 * ig); }
    // implante: sube desde abajo y las raíces se vuelven fantasmas
    this.implante.visible = S.implante > 0.01;
    this.implante.position.y = -6 + S.implante * 5.9 - (S.implante >= 1 ? 0 : 0);
    this.dent.opacity = 1 - S.implante * 0.8; this.raices.forEach((r) => (r.material.transparent = true));
    this.haz.material.opacity = S.guia * 0.45 * (0.7 + 0.3 * Math.sin(u * 8)); this.haz.material.color.setRGB(0.25 * 2.4 * ig, 0.82 * 2.4 * ig, 0.8 * 2.4 * ig);
    this.polvo.material.uniforms.uT.value = u;
  }
}
