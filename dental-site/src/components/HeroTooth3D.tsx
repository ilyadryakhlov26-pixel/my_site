import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HeroToothStage } from './HeroToothStage';

interface HeroTooth3DProps {
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  className?: string;
}

const _tempVec = new THREE.Vector3();
const _tempNormal = new THREE.Vector3();
const _tempTangent = new THREE.Vector3();
const _tempSide = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _altVec = new THREE.Vector3(0, 0, 1);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Smooth procedural vertical enamel gradient texture (warm ivory at cervical base → pearl white at occlusal cusps) */
function createEnamelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#fbfefe'); // crisp luminous cusps
    grad.addColorStop(0.28, '#f6f9f9'); // pearl white enamel
    grad.addColorStop(0.62, '#eef3f2'); // soft cool pearl body
    grad.addColorStop(0.86, '#e5ece8'); // gentle ivory transition
    grad.addColorStop(1.0, '#dce5df'); // cervical dentin hint
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic horizontal enamel luster bands (perikymata micro-variation)
    for (let y = 0; y < 512; y += 3) {
      const wave = Math.sin(y * 0.11) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.02 + wave * 0.035})`;
      ctx.fillRect(0, y, 512, 1.5);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/** Soft radial glow texture for ground light cushion & floating spark motes */
function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
    grad.addColorStop(0.0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1.0, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Anatomically sculpted molar crown using spherical mathematical cusp & fissure deformation */
function createMolarCrownGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 54);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const angle = Math.atan2(uz, ux);
    const horizLen = Math.hypot(ux, uz);

    // Classic molar rounded-square outline: subtle bulges toward 4 diagonal cusps
    const diagSquare = 0.088 * Math.cos(4 * (angle - Math.PI / 4));
    const gentleAsym = 0.025 * Math.cos(2 * angle) + 0.012 * Math.sin(angle);
    const radialShape = 1.0 + diagSquare + gentleAsym;

    // Height profile: slightly flatter broad top, gently pinched cervical waist near bottom
    let rScale = radialShape;
    let x = ux * 1.08;
    let z = uz * 0.96;
    let y = uy * 0.78;

    if (uy > 0.12) {
      // Broaden occlusal shoulders
      const shoulder = Math.pow(1 - Math.abs(uy - 0.55) / 0.85, 2);
      rScale += Math.max(0, shoulder) * 0.09;

      // Sculpt 4 soft organic cusps + natural cross fissure groove on top face
      const topBlend = Math.pow(Math.max(0, (uy - 0.18) / 0.82), 1.45);
      const cuspFactor =
        Math.pow(Math.max(0, Math.cos(2 * (angle - Math.PI / 4)) * 0.5 + 0.5), 1.2) *
        Math.sin(Math.min(1, horizLen * 1.18) * Math.PI * 0.82);

      // Central cross-shaped occlusal valley
      const grooveX = Math.exp(-Math.pow(ux * 4.5, 2));
      const grooveZ = Math.exp(-Math.pow(uz * 4.8, 2));
      const centralFossa = Math.exp(-(ux * ux + uz * uz) * 6.5);

      const occlusalHeight =
        0.26 * cuspFactor - 0.145 * Math.max(grooveX, grooveZ) * 0.65 - 0.1 * centralFossa;
      y = uy * 0.68 + topBlend * occlusalHeight;
    } else {
      // Smooth taper into cervical collar
      const lowerT = Math.min(1, (0.12 - uy) / 1.12);
      rScale *= 1.0 - 0.24 * Math.pow(lowerT, 1.35);
      y = uy * 0.84 - lowerT * 0.08;
    }

    // Subtle soft scalloped enamel border around neck
    const scallop = uy < -0.2 ? 0.045 * Math.cos(2 * angle) * Math.min(1, (-0.2 - uy) * 1.5) : 0;
    y += scallop;

    x *= rScale;
    z *= rScale;

    pos.setXYZ(i, x, y + 0.42, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/** Custom lofted tapered curved anatomical root along a 3D spline */
function createTaperedRootGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusStart: number,
  radiusEnd: number,
  tubularSegments = 32,
  radialSegments = 20,
  flattenZ = 0.88
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    _tempTangent.copy(curve.getTangentAt(t)).normalize();

    const ref = Math.abs(_tempTangent.dot(_upVec)) > 0.9 ? _altVec : _upVec;
    _tempSide.crossVectors(_tempTangent, ref).normalize();
    _tempNormal.crossVectors(_tempSide, _tempTangent).normalize();

    // Smooth organic taper ending in a plump rounded root apex
    const tipRound = t > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.86) / 0.14, 2))) : 1.0;
    const bodyTaper = THREE.MathUtils.lerp(radiusStart, radiusEnd, Math.pow(t, 0.82));
    const radius = bodyTaper * (t > 0.86 ? Math.max(0.008, tipRound) : 1.0);

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta) * flattenZ;

      _tempVec
        .copy(center)
        .addScaledVector(_tempSide, cos * radius)
        .addScaledVector(_tempNormal, sin * radius);

      positions.push(_tempVec.x, _tempVec.y, _tempVec.z);
      uvs.push(j / radialSegments, t);
    }
  }

  const rowStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + j + 1;
      const d = i * rowStride + j + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted smooth rounded protective glass bubble-dome matching an iconic dental shield silhouette */
function createGlassDomeGeometry(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [];
  const steps = 44;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom center, 1 = top center
    const theta = t * Math.PI;
    // Super-ellipsoid dome: softly rounded square shoulders, graceful curved taper below
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const pX = 2.45;
    const pY = 2.35;
    const rx = Math.sign(sinT) * Math.pow(Math.abs(sinT), 2 / pX) * 1.96;
    const ry = -Math.sign(cosT) * Math.pow(Math.abs(cosT), 2 / pY) * 2.08;

    // Gentle widening at upper shoulders so the molar crown sits comfortably framed
    const shoulderLift = 1.0 + 0.085 * Math.sin(t * Math.PI) * Math.max(0, t - 0.3);
    profile.push(new THREE.Vector2(Math.max(0.001, Math.abs(rx) * shoulderLift), ry));
  }

  const geo = new THREE.LatheGeometry(profile, 64);
  geo.scale(1.06, 1.02, 0.94);
  geo.computeVertexNormals();
  return geo;
}

/** Curved organic botanical leaf blade for the lower-left sprig */
function createLeafGeometry(length: number, width: number, arch: number): THREE.BufferGeometry {
  const segX = 12;
  const segY = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 base -> 1 tip
    const profileWidth = Math.sin(Math.pow(v, 0.72) * Math.PI) * width;
    const bendZ = -Math.pow(v, 1.65) * arch;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0..1 across width
      const centered = u * 2 - 1;
      const x = centered * profileWidth;
      const y = v * length;
      // Subtle upward V-fold along midrib
      const z = bendZ + Math.abs(centered) * profileWidth * 0.24;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = (iy + 1) * stride + ix;
      const c = (iy + 1) * stride + ix + 1;
      const d = iy * stride + ix + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Custom smooth orbital ribbon curve */
function createOrbitRibbonGeometry(
  rx: number,
  ry: number,
  rz: number,
  tubeRadius: number,
  arcStart: number,
  arcSpan: number,
  tiltWave: number
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const count = 48;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const angle = arcStart + t * arcSpan;
    const x = Math.cos(angle) * rx;
    const y = Math.sin(angle) * ry + Math.sin(angle * 2) * tiltWave;
    const z = Math.sin(angle) * rz;
    points.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 84, tubeRadius, 12, false);
}

export function HeroTooth3D({ pointerRef, className = '' }: HeroTooth3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.15, 8.6);
    renderer.setSize(width, height, false);

    // Studio environment map (zero external files) for rich porcelain & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm/cool balanced studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf6fffd, 0x99cbc0, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.3);
    keyLight.position.set(4.5, 5.5, 6.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -3.5;
      keyLight.shadow.camera.right = 3.5;
      keyLight.shadow.camera.top = 3.5;
      keyLight.shadow.camera.bottom = -3.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7fe6d5, 1.55);
    rimLight.position.set(-5.0, 2.8, -3.5);
    scene.add(rimLight);

    const lowerBounceLight = new THREE.PointLight(0xc2efe6, 1.2, 12, 1.5);
    lowerBounceLight.position.set(0.5, -3.2, 2.2);
    scene.add(lowerBounceLight);

    // Track disposable resources
    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const enamelTexture = createEnamelTexture(maxAnisotropy);
    texturesToDispose.push(enamelTexture);

    // Root master group for smooth idle levitation + user drag rotation
    const stageGroup = new THREE.Group();
    stageGroup.position.y = 0.08;
    scene.add(stageGroup);

    // Soft radial contact shadow/glow cushion beneath the glass dome
    const shadowGlowTex = createRadialGlowTexture(
      'rgba(8, 107, 101, 0.24)',
      'rgba(8, 107, 101, 0.08)',
      'rgba(8, 107, 101, 0)'
    );
    texturesToDispose.push(shadowGlowTex);
    const contactGeo = new THREE.PlaneGeometry(5.2, 1.9);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowGlowTex,
      transparent: true,
      depthWrite: false,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -2.42;
    contactPlane.renderOrder = 0;
    scene.add(contactPlane);
    geometriesToDispose.push(contactGeo);
    materialsToDispose.push(contactMat);

    // Soft ambient aura halo behind the glass dome
    const auraTex = createRadialGlowTexture(
      'rgba(255, 255, 255, 0.72)',
      'rgba(182, 236, 226, 0.34)',
      'rgba(167, 213, 203, 0)'
    );
    texturesToDispose.push(auraTex);
    const auraGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const auraMat = new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    auraMesh.position.set(0, 0.1, -2.0);
    auraMesh.renderOrder = 0;
    scene.add(auraMesh);
    geometriesToDispose.push(auraGeo);
    materialsToDispose.push(auraMat);

    // ─── COMPOSITE ANATOMICAL MOLAR GROUP (6+ distinct sculpted parts) ───
    const toothGroup = new THREE.Group();
    toothGroup.position.set(0, 0.04, 0);
    stageGroup.add(toothGroup);

    const enamelMat = new THREE.MeshPhysicalMaterial({
      map: enamelTexture,
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      sheen: 0.35,
      sheenColor: new THREE.Color(0xd7f4ee),
      sheenRoughness: 0.45,
      envMapIntensity: 1.15,
    });
    materialsToDispose.push(enamelMat);

    // Slightly warmer, subtly more matte dentin surface for natural root material contrast
    const rootMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf0ed,
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.85,
    });
    materialsToDispose.push(rootMat);

    // Part 1: Sculpted multi-cusp molar crown
    const crownGeo = createMolarCrownGeometry();
    const crownMesh = new THREE.Mesh(crownGeo, enamelMat);
    crownMesh.castShadow = !isSoftwareGl;
    crownMesh.receiveShadow = !isSoftwareGl;
    crownMesh.renderOrder = 1;
    toothGroup.add(crownMesh);
    geometriesToDispose.push(crownGeo);

    // Part 2: Smooth cervical enamel collar / furcation bridge
    const collarGeo = new THREE.SphereGeometry(0.84, 48, 28);
    collarGeo.scale(1.06, 0.56, 0.94);
    const collarMesh = new THREE.Mesh(collarGeo, rootMat);
    collarMesh.position.set(0, -0.26, 0);
    collarMesh.castShadow = !isSoftwareGl;
    collarMesh.renderOrder = 1;
    toothGroup.add(collarMesh);
    geometriesToDispose.push(collarGeo);

    // Part 3: Mesiobuccal root (front-left curving gracefully inward at apex)
    const root1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.44, -0.18, 0.22),
      new THREE.Vector3(-0.56, -0.68, 0.28),
      new THREE.Vector3(-0.50, -1.24, 0.20),
      new THREE.Vector3(-0.34, -1.62, 0.12),
    ]);
    const root1Geo = createTaperedRootGeometry(root1Curve, 0.42, 0.11, 32, 20, 0.9);
    const root1Mesh = new THREE.Mesh(root1Geo, rootMat);
    root1Mesh.castShadow = !isSoftwareGl;
    root1Mesh.renderOrder = 1;
    toothGroup.add(root1Mesh);
    geometriesToDispose.push(root1Geo);

    // Part 4: Distobuccal root (front-right, slightly more slender)
    const root2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -0.18, 0.18),
      new THREE.Vector3(0.57, -0.66, 0.22),
      new THREE.Vector3(0.51, -1.22, 0.14),
      new THREE.Vector3(0.32, -1.56, 0.08),
    ]);
    const root2Geo = createTaperedRootGeometry(root2Curve, 0.4, 0.1, 32, 20, 0.9);
    const root2Mesh = new THREE.Mesh(root2Geo, rootMat);
    root2Mesh.castShadow = !isSoftwareGl;
    root2Mesh.renderOrder = 1;
    toothGroup.add(root2Mesh);
    geometriesToDispose.push(root2Geo);

    // Part 5: Palatal root (rear central-broad root for full 360° anatomical realism)
    const root3Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, -0.2, -0.34),
      new THREE.Vector3(0.03, -0.74, -0.44),
      new THREE.Vector3(0.01, -1.32, -0.34),
      new THREE.Vector3(-0.04, -1.68, -0.18),
    ]);
    const root3Geo = createTaperedRootGeometry(root3Curve, 0.44, 0.12, 32, 20, 0.86);
    const root3Mesh = new THREE.Mesh(root3Geo, rootMat);
    root3Mesh.castShadow = !isSoftwareGl;
    root3Mesh.renderOrder = 1;
    toothGroup.add(root3Mesh);
    geometriesToDispose.push(root3Geo);

    // ─── TRANSPARENT PROTECTIVE GLASS DOME SHIELD ───
    const domeGeo = createGlassDomeGeometry();
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4fffd,
      metalness: 0.0,
      roughness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 1.0,
      ior: 1.48,
      thickness: 0.55,
      attenuationColor: new THREE.Color(0xcff2eb),
      attenuationDistance: 4.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.35,
      depthWrite: false,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    domeMesh.position.set(0, -0.02, 0);
    domeMesh.renderOrder = 2;
    stageGroup.add(domeMesh);
    geometriesToDispose.push(domeGeo);
    materialsToDispose.push(domeMat);

    // Crisp Fresnel rim-highlight shell so the protective glass shield reads unmistakably on every GPU/SWGL
    const fresnelMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0xffffff) },
        uColorB: { value: new THREE.Color(0x9beee0) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float ndv = abs(dot(normalize(vNormalView), viewDir));
          float fresnel = pow(1.0 - ndv, 2.8);
          float rimLine = smoothstep(0.45, 0.96, fresnel);
          // Soft traveling specular glint sweeping along the dome curve
          float sweep = smoothstep(0.65, 1.0, sin(vLocalPos.y * 1.4 - vLocalPos.x * 1.1 + uTime * 1.05));
          vec3 col = mix(uColorB, uColorA, 0.62 + sweep * 0.38);
          float alpha = fresnel * 0.42 + rimLine * 0.28 + fresnel * sweep * 0.22;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const fresnelDome = new THREE.Mesh(domeGeo, fresnelMat);
    fresnelDome.scale.setScalar(1.008);
    fresnelDome.position.set(0, -0.02, 0);
    fresnelDome.renderOrder = 3;
    stageGroup.add(fresnelDome);
    materialsToDispose.push(fresnelMat);

    // ─── GLOWING ORBITING LUMINOUS RIBBONS ───
    const ribbonMaterials: THREE.ShaderMaterial[] = [];
    const orbitGroup = new THREE.Group();
    stageGroup.add(orbitGroup);

    const makeRibbonMaterial = (phase: number, speed: number, tint: number, intensity: number) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: phase },
          uSpeed: { value: speed },
          uColor: { value: new THREE.Color(tint) },
          uIntensity: { value: intensity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          uniform float uSpeed;
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec2 vUv;
          void main() {
            float edgeFade = sin(vUv.x * 3.14159265);
            edgeFade = pow(max(0.0, edgeFade), 0.72);
            float pulse = sin((vUv.x * 6.2831853) - uTime * uSpeed + uPhase) * 0.5 + 0.5;
            float brightCore = pow(pulse, 4.0);
            float alpha = edgeFade * (0.28 + 0.72 * brightCore) * uIntensity;
            vec3 finalCol = mix(uColor, vec3(1.0), brightCore * 0.65);
            gl_FragColor = vec4(finalCol, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      ribbonMaterials.push(mat);
      materialsToDispose.push(mat);
      return mat;
    };

    const ribbonConfigs = [
      { rx: 2.38, ry: 0.9, rz: 2.18, tube: 0.032, start: -0.4, span: Math.PI * 1.45, wave: 0.25, rxRot: 0.24, rzRot: -0.34, speed: 1.5, phase: 0.2, color: 0xffffff, intensity: 0.95 },
      { rx: 2.52, ry: 1.15, rz: 2.08, tube: 0.022, start: 1.9, span: Math.PI * 1.6, wave: -0.2, rxRot: -0.36, rzRot: 0.48, speed: -1.15, phase: 2.1, color: 0xa6f4e6, intensity: 0.88 },
      { rx: 2.26, ry: 1.55, rz: 2.32, tube: 0.018, start: 0.6, span: Math.PI * 1.35, wave: 0.16, rxRot: 0.62, rzRot: 0.22, speed: 1.85, phase: 4.0, color: 0xffffff, intensity: 0.82 },
      { rx: 2.66, ry: 0.42, rz: 2.52, tube: 0.014, start: -1.2, span: Math.PI * 1.75, wave: 0.12, rxRot: -0.14, rzRot: -0.26, speed: -0.95, phase: 1.2, color: 0x8ae8d7, intensity: 0.72 },
    ];

    const ribbonPivots: { group: THREE.Group; spinY: number; spinZ: number }[] = [];
    for (const cfg of ribbonConfigs) {
      const pivot = new THREE.Group();
      pivot.rotation.set(cfg.rxRot, 0, cfg.rzRot);
      const rGeo = createOrbitRibbonGeometry(
        cfg.rx,
        cfg.ry,
        cfg.rz,
        cfg.tube,
        cfg.start,
        cfg.span,
        cfg.wave
      );
      const rMat = makeRibbonMaterial(cfg.phase, cfg.speed, cfg.color, cfg.intensity);
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.renderOrder = 4;
      pivot.add(rMesh);
      orbitGroup.add(pivot);
      geometriesToDispose.push(rGeo);
      ribbonPivots.push({
        group: pivot,
        spinY: cfg.speed * 0.12,
        spinZ: cfg.speed * 0.035,
      });
    }

    // Two whisper-thin crisp satin hairline rings for precision clinical framing
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    materialsToDispose.push(ringMat);
    const ring1Geo = new THREE.TorusGeometry(2.44, 0.008, 8, 128);
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    ring1.rotation.set(Math.PI * 0.42, 0.25, -0.35);
    ring1.renderOrder = 3;
    orbitGroup.add(ring1);
    geometriesToDispose.push(ring1Geo);

    const ring2Geo = new THREE.TorusGeometry(2.62, 0.006, 8, 128);
    const ring2 = new THREE.Mesh(ring2Geo, ringMat);
    ring2.rotation.set(Math.PI * 0.62, -0.38, 0.42);
    ring2.renderOrder = 3;
    orbitGroup.add(ring2);
    geometriesToDispose.push(ring2Geo);

    // Subtle floating luminous spark motes around the dome
    const sparkCount = 42;
    const sparkPositions = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / sparkCount));
      const theta = i * 2.3999632; // golden angle distribution
      const rad = 2.18 + (i % 5) * 0.22;
      sparkPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      sparkPositions[i * 3 + 1] = Math.cos(phi) * rad * 0.92;
      sparkPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkTex = createRadialGlowTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(184, 245, 234, 0.55)',
      'rgba(184, 245, 234, 0)'
    );
    texturesToDispose.push(sparkTex);
    const sparkMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.14,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.renderOrder = 4;
    orbitGroup.add(sparkPoints);
    geometriesToDispose.push(sparkGeo);
    materialsToDispose.push(sparkMat);

    // ─── DELICATE BOTANICAL LEAF SPRIG (lower-left base accent) ───
    const sprigGroup = new THREE.Group();
    sprigGroup.position.set(-1.58, -1.85, 0.58);
    sprigGroup.rotation.set(0.18, 0.35, 0.52);
    stageGroup.add(sprigGroup);

    const leafDefs = [
      { len: 1.05, wid: 0.32, arch: 0.24, rot: [0.2, 0.1, 0.38], pos: [0, 0, 0], color: 0x5b967c },
      { len: 0.82, wid: 0.25, arch: 0.18, rot: [-0.24, 0.35, 0.95], pos: [-0.08, -0.04, 0.08], color: 0x73ae93 },
      { len: 0.68, wid: 0.21, arch: 0.14, rot: [0.3, -0.25, -0.12], pos: [0.1, 0.06, -0.08], color: 0x457d65 },
    ];
    for (const def of leafDefs) {
      const lGeo = createLeafGeometry(def.len, def.wid, def.arch);
      const lMat = new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.42,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
      const leaf = new THREE.Mesh(lGeo, lMat);
      leaf.position.set(def.pos[0], def.pos[1], def.pos[2]);
      leaf.rotation.set(def.rot[0], def.rot[1], def.rot[2]);
      leaf.renderOrder = 3;
      sprigGroup.add(leaf);
      geometriesToDispose.push(lGeo);
      materialsToDispose.push(lMat);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ─── INTERACTIVE ROTATION & POINTER PARALLAX STATE ───
    const baseRotX = 0.08;
    const baseRotY = -0.26;
    const baseRotZ = -0.09;

    let isDragging = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let lastInteractionTime = -10;

    const handlePointerDown = (event: PointerEvent) => {
      isDragging = true;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      setHasInteracted(true);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      const dx = event.clientX - lastClientX;
      const dy = event.clientY - lastClientY;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      dragYaw += dx * 0.0085;
      dragPitch = Math.max(-0.55, Math.min(0.55, dragPitch + dy * 0.0065));
      lastInteractionTime = elapsed;
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      isDragging = false;
      lastInteractionTime = elapsed;
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);

    // ─── RESPONSIVE RESIZING ───
    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      // Scale distance softly on narrower containers so the glass dome always breathes comfortably
      const aspectBoost = w / h < 1.0 ? 1.0 / Math.max(0.76, w / h) : 1.0;
      camera.position.z = 8.4 * aspectBoost;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    // ─── ANIMATION LOOP WITH SOFTWARE-WEBGL PACING ───
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!prefersReduced) {
        elapsed += dt;
      }

      // Gently damp user drag offsets back toward poised hero angle after ~1.8s idle
      if (!isDragging && elapsed - lastInteractionTime > 1.8) {
        dragYaw = THREE.MathUtils.damp(dragYaw, 0, 1.35, dt);
        dragPitch = THREE.MathUtils.damp(dragPitch, 0, 1.6, dt);
      }

      const px = pointerRef?.current.x ?? 0;
      const py = pointerRef?.current.y ?? 0;

      // Subtle poised breathing + continuous slow rotation + pointer parallax
      const idleSpin = prefersReduced ? 0 : Math.sin(elapsed * 0.48) * 0.24;
      const targetRotY = baseRotY + idleSpin + dragYaw + px * 0.22;
      const targetRotX = baseRotX + dragPitch + py * 0.14;
      const targetRotZ = baseRotZ + Math.cos(elapsed * 0.42) * 0.025;

      stageGroup.rotation.y = THREE.MathUtils.damp(stageGroup.rotation.y, targetRotY, 4.2, dt);
      stageGroup.rotation.x = THREE.MathUtils.damp(stageGroup.rotation.x, targetRotX, 4.2, dt);
      stageGroup.rotation.z = THREE.MathUtils.damp(stageGroup.rotation.z, targetRotZ, 4.0, dt);

      const floatY = prefersReduced ? 0.08 : 0.08 + Math.sin(elapsed * 1.15) * 0.095;
      stageGroup.position.y = floatY;

      // Update glowing ribbon shaders & orbital spins
      fresnelMat.uniforms.uTime.value = elapsed;
      for (const rMat of ribbonMaterials) {
        rMat.uniforms.uTime.value = elapsed;
      }
      for (let i = 0; i < ribbonPivots.length; i++) {
        const rp = ribbonPivots[i];
        rp.group.rotation.y += rp.spinY * dt * (prefersReduced ? 0 : 1);
        rp.group.rotation.z += rp.spinZ * dt * (prefersReduced ? 0 : 1);
      }

      if (!prefersReduced) {
        ring1.rotation.z += dt * 0.09;
        ring2.rotation.z -= dt * 0.07;
        sparkPoints.rotation.y += dt * 0.11;
        sparkPoints.rotation.x = Math.sin(elapsed * 0.35) * 0.08;
        sprigGroup.rotation.z = 0.52 + Math.sin(elapsed * 0.9) * 0.035;
      }

      renderer.render(scene, camera);

      if (prefersReduced) {
        // Static poised frame for reduced motion, only re-render on resize/drag
        frameId = window.setTimeout(tick, 180);
      } else if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);

      for (const geo of geometriesToDispose) geo.dispose();
      for (const mat of materialsToDispose) mat.dispose();
      for (const tex of texturesToDispose) tex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [pointerRef]);

  if (webglUnavailable) {
    return <HeroToothStage pointerRef={pointerRef} className={className} />;
  }

  return (
    <div className={`relative select-none ${className}`}>
      <div
        ref={mountRef}
        aria-label="Интерактивная 3D-модель зуба в защитном стеклянном куполе — потяните, чтобы покрутить"
        role="img"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] font-medium tracking-[0.02em] text-teal-deep/70 transition-opacity duration-500 ${
          hasInteracted ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Потяните, чтобы покрутить
      </p>
    </div>
  );
}
