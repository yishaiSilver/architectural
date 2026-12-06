// Contact shadow, after three.js's webgl_shadow_contact example: a depth-darkness pass
// rendered from y = 0 looking up, blurred, laid on the table at y = 0.001.
import * as THREE from 'three';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';

export class ContactShadow {
  constructor({ renderer, scene, box, cutPlane, height = 0.6, opacity = 0.55, darkness = 1.2, size = 512 }) {
    this.renderer = renderer; this.scene = scene;
    const w = (box.max.x - box.min.x) * 1.4, d = (box.max.z - box.min.z) * 1.4;
    const cx = (box.max.x + box.min.x) / 2, cz = (box.max.z + box.min.z) / 2;
    this.group = new THREE.Group();
    this.group.position.set(cx, 0.001, cz);
    this.group.name = 'contact-shadow';

    const rt = () => { const t = new THREE.WebGLRenderTarget(size, size); t.texture.generateMipmaps = false; t.texture.name = 'contact-shadow-rt'; return t; };
    this.rt = rt(); this.rtBlur = rt();
    const planeGeo = new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2);
    this.planeMat = new THREE.MeshBasicMaterial({ map: this.rt.texture, opacity, transparent: true, depthWrite: false, toneMapped: false });
    this.plane = new THREE.Mesh(planeGeo, this.planeMat);
    this.plane.renderOrder = -1;
    this.plane.scale.y = -1;           // the render target is seen from below
    this.plane.name = 'contact-plane';
    this.group.add(this.plane);
    this.blurPlane = new THREE.Mesh(planeGeo);
    this.blurPlane.visible = false;
    this.group.add(this.blurPlane);

    this.camera = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 0, height);
    this.camera.rotation.x = Math.PI / 2;
    this.group.add(this.camera);

    this.depthMat = new THREE.MeshDepthMaterial({ clippingPlanes: [cutPlane] });
    this.depthMat.userData.darkness = { value: darkness };
    this.depthMat.onBeforeCompile = (shader) => {
      shader.uniforms.darkness = this.depthMat.userData.darkness;
      shader.fragmentShader = 'uniform float darkness;\n' + shader.fragmentShader.replace(
        'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
        'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );');
    };
    this.depthMat.depthTest = false; this.depthMat.depthWrite = false;
    this.hBlur = new THREE.ShaderMaterial(HorizontalBlurShader); this.hBlur.depthTest = false;
    this.vBlur = new THREE.ShaderMaterial(VerticalBlurShader); this.vBlur.depthTest = false;
    this.blur = 2.5 / size;
  }

  blurOnce(amount) {
    const r = this.renderer;
    this.blurPlane.visible = true;
    this.blurPlane.material = this.hBlur; this.hBlur.uniforms.tDiffuse.value = this.rt.texture; this.hBlur.uniforms.h.value = amount;
    r.setRenderTarget(this.rtBlur); r.render(this.blurPlane, this.camera);
    this.blurPlane.material = this.vBlur; this.vBlur.uniforms.tDiffuse.value = this.rtBlur.texture; this.vBlur.uniforms.v.value = amount;
    r.setRenderTarget(this.rt); r.render(this.blurPlane, this.camera);
    this.blurPlane.visible = false;
  }

  // hide: objects that must not darken the table (lines, caps, ground, labels)
  update(hide = []) {
    const r = this.renderer, scene = this.scene;
    const prevVis = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    this.group.visible = false;
    const bg = scene.background; scene.background = null;
    const env = scene.environment;
    scene.overrideMaterial = this.depthMat;
    const clearAlpha = r.getClearAlpha();
    const clearColor = r.getClearColor(new THREE.Color());
    const shadowAuto = r.shadowMap.autoUpdate, shadowNeeds = r.shadowMap.needsUpdate;
    r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false;
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.rt);
    r.clear();
    r.render(scene, this.camera);
    scene.overrideMaterial = null;
    this.blurOnce(this.blur);
    this.blurOnce(this.blur * 0.4);
    r.setRenderTarget(null);
    r.setClearColor(clearColor, clearAlpha);
    r.shadowMap.autoUpdate = shadowAuto; r.shadowMap.needsUpdate = shadowNeeds;
    scene.background = bg; scene.environment = env;
    this.group.visible = true;
    hide.forEach((o, i) => (o.visible = prevVis[i]));
  }
}
