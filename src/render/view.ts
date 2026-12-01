/** Renderer, desk-lamp lighting and the page-turn transition (a curled paper sheet in a shader). */
import * as THREE from 'three';
import { tw } from '../core/tween';
import { game, effectiveQuality } from '../core/state';

export class View {
  readonly renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 200);
  private rt: THREE.WebGLRenderTarget;
  private overlay = new THREE.Scene();
  private ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  private pageMat: THREE.ShaderMaterial;
  private page: THREE.Mesh;
  private shakeT = 0;
  private shakeAmp = 0;
  private sizeKey = '';
  reduceShake = false;

  /** Render resolution for a quality level (shadows are decided once, at start-up). */
  setQuality(q: 'alta' | 'leve'): void {
    const dpr = window.devicePixelRatio || 1;
    this.renderer.setPixelRatio(q === 'leve' ? Math.min(1.5, dpr) : Math.min(2, dpr));
    window.dispatchEvent(new Event('resize'));
  }

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    // 'leve' (phones): native-ish resolution and no shadow maps; changing it later only updates the resolution live
    const q = effectiveQuality(game.options.quality);
    this.setQuality(q);
    this.renderer.shadowMap.enabled = q === 'alta';
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.rt = new THREE.WebGLRenderTarget(16, 16, { colorSpace: THREE.SRGBColorSpace });
    this.pageMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: this.rt.texture }, progress: { value: 0 }, aspect: { value: 16 / 9 }, back: { value: new THREE.Color('#e9dcc0') } },
      vertexShader: /* glsl */`
        uniform float progress; uniform float aspect;
        varying vec2 vUv; varying float vShade; varying float vBack;
        void main(){
          vUv = uv;
          vec3 p = position;
          // fold line sweeps from the right edge to past the left, slanted like a hand-turned page
          float slant = (p.y + 1.0) * 0.18;
          float fx = mix(1.25, -1.6, progress) + slant;
          float r = 0.22;
          vShade = 1.0; vBack = 0.0;
          if (p.x > fx) {
            float d = p.x - fx;
            float ang = d / r;
            if (ang < 3.14159) {
              p.x = fx + sin(ang) * r;
              p.z = (1.0 - cos(ang)) * r;
              vShade = 0.75 + 0.25 * cos(ang);
              vBack = step(1.5708, ang);
            } else {
              p.x = fx - (d - 3.14159 * r);
              p.z = 2.0 * r;
              vBack = 1.0; vShade = 0.9;
            }
          }
          gl_Position = vec4(p.x, p.y, -p.z * 0.1, 1.0);
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D map; uniform vec3 back;
        varying vec2 vUv; varying float vShade; varying float vBack;
        void main(){
          vec4 c = texture2D(map, vUv);
          vec3 col = mix(c.rgb, back * (0.92 + 0.08 * fract(sin(dot(vUv * 400.0, vec2(12.9898,78.233))) * 43758.5453)), vBack);
          gl_FragColor = vec4(col * vShade, 1.0);
        }`,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 64, 8), this.pageMat);
    this.page.frustumCulled = false;
    this.page.visible = false;
    this.overlay.add(this.page);
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
  }

  /**
   * Match the drawing buffer and camera to the canvas' real on-screen size. Also checked every frame: phones
   * (iOS Safari above all) fire 'resize' on rotation before the layout has its new size, which left the scene
   * squashed and blurry.
   */
  resize(): void {
    const c = this.renderer.domElement;
    const w = c.clientWidth || c.parentElement?.clientWidth || window.innerWidth, h = c.clientHeight || c.parentElement?.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.sizeKey = `${w}x${h}@${this.renderer.getPixelRatio()}`;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const pr = this.renderer.getPixelRatio();
    this.rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
    this.pageMat.uniforms.aspect.value = w / h;
  }

  /** Warm desk-lamp key light with soft shadows plus a cool fill from the "window". */
  static light(scene: THREE.Scene, opts: { warm?: string; ambient?: number; key?: number; dark?: boolean; size?: number } = {}): THREE.DirectionalLight {
    const hemi = new THREE.HemisphereLight(opts.dark ? '#c9b48f' : '#fff2da', opts.dark ? '#3a2a1e' : '#8a7a62', opts.ambient ?? 1.15);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(opts.warm ?? '#ffe2b0', opts.key ?? 2.1);
    key.position.set(-6, 14, 9);
    key.castShadow = true;
    const s = opts.size ?? 18;
    key.shadow.camera.left = -s; key.shadow.camera.right = s; key.shadow.camera.top = s; key.shadow.camera.bottom = -s;
    key.shadow.camera.near = 1; key.shadow.camera.far = 60;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.02;
    scene.add(key);
    scene.add(key.target);
    return key;
  }

  shake(amp = 0.12, dur = 0.3): void {
    if (this.reduceShake) amp *= 0.25;
    this.shakeAmp = amp; this.shakeT = dur;
  }

  render(dt: number): void {
    const c = this.renderer.domElement;
    if (`${c.clientWidth}x${c.clientHeight}@${this.renderer.getPixelRatio()}` !== this.sizeKey) this.resize();
    let ox = 0, oy = 0;
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const a = this.shakeAmp * Math.max(0, this.shakeT) * 3;
      ox = (Math.random() - 0.5) * a; oy = (Math.random() - 0.5) * a;
      this.camera.position.x += ox; this.camera.position.y += oy;
    }
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
    if (this.page.visible) {
      this.renderer.autoClear = false;
      this.renderer.clearDepth();
      this.renderer.render(this.overlay, this.ortho);
      this.renderer.autoClear = true;
    }
    this.camera.position.x -= ox; this.camera.position.y -= oy;
  }

  /**
   * Page turn: snapshot the current frame onto a sheet, run `swap` (which sets up the next scene),
   * then curl the sheet away revealing it.
   */
  async pageTurn(swap: () => void | Promise<void>, dur = 0.85): Promise<void> {
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.pageMat.uniforms.progress.value = 0;
    this.page.visible = true;
    await swap();
    await tw.run(dur, (k) => { this.pageMat.uniforms.progress.value = k; }, 'inOutCubic', 'ui');
    this.page.visible = false;
  }
}
