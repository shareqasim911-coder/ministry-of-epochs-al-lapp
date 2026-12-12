import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countries50m from 'world-atlas/countries-50m.json';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Layers,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Route,
  Sparkles,
} from 'lucide-react';
import { CountryRecord } from '../types/platform';

interface ThreeGlobeScreenProps {
  countries: CountryRecord[];
  selectedCountry: CountryRecord | null;
  onSelectCountry: (country: CountryRecord) => void;
  onOpenOnAtlas: (country: CountryRecord) => void;
  onAskAIWithCountry: (country: CountryRecord) => void;
}

interface GeoFeatureProps {
  name?: string;
}

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, GeoFeatureProps> & {
  id?: string | number;
};

interface RouteCorridor {
  id: string;
  name: string;
  era: string;
  color: number;
  points: [number, number][]; // [lat, lng]
  summary: string;
}

const GLOBE_RADIUS = 1.45;
const GLOBE_CENTER_Y = 2.05;
const AXIAL_TILT_RAD = THREE.MathUtils.degToRad(23.4);

const FEATURED_PIN_CODES = new Set([
  'EGY',
  'PSE',
  'PAK',
  'IND',
  'CHN',
  'JPN',
  'GBR',
  'FRA',
  'BRA',
  'USA',
  'TUR',
  'OMN',
  'PER',
  'ETH',
  'GRC',
  'MAR',
  'SGP',
  'IDN',
  'MEX',
  'ZAF',
  'IRQ',
  'ESP',
]);

const HISTORICAL_CORRIDORS: RouteCorridor[] = [
  {
    id: 'silk-road',
    name: 'Trans-Eurasian Silk Road',
    era: '130 BCE – 1453 CE',
    color: 0xe7c86e,
    points: [
      [34.26, 108.94], // Xi'an
      [39.65, 66.96], // Samarkand
      [33.31, 44.36], // Baghdad
      [41.01, 28.97], // Istanbul
    ],
    summary: 'Overland caravans connecting Chang’an, Central Asian oases, Mesopotamia, and Mediterranean ports.',
  },
  {
    id: 'spice-route',
    name: 'Indo-Pacific Maritime Spice Route',
    era: 'Classical – Early Modern',
    color: 0x38bdf8,
    points: [
      [23.13, 113.26], // Guangzhou
      [2.19, 102.25], // Malacca
      [11.25, 75.78], // Calicut
      [12.78, 45.03], // Aden
      [30.04, 31.23], // Cairo
    ],
    summary: 'Monsoon-guided oceanic trade linking the South China Sea, Strait of Malacca, Indian Ocean, and Red Sea.',
  },
  {
    id: 'sahara-gold',
    name: 'Trans-Saharan Caravan Network',
    era: '8th – 16th Century CE',
    color: 0xfb923c,
    points: [
      [16.77, -3.01], // Timbuktu
      [22.68, -3.98], // Taoudenni
      [34.03, -5.0], // Fez
      [32.89, 13.19], // Tripoli
    ],
    summary: 'Salt, gold, and scholarly manuscript corridors bridging West African empires and Mediterranean North Africa.',
  },
  {
    id: 'nile-corridor',
    name: 'Nile River Valley Axis',
    era: 'Antiquity – Present',
    color: 0x4ade80,
    points: [
      [0.43, 33.2], // Lake Victoria / Jinja
      [15.5, 32.56], // Khartoum
      [25.69, 32.64], // Luxor
      [31.2, 29.92], // Alexandria
    ],
    summary: 'World’s longest perennial river basin shaping ancient Egyptian civilization and East African hydrology.',
  },
];

const CAMERA_FOCUS_PRESETS: { id: string; label: string; lat: number; lng: number; dist: number }[] = [
  { id: 'world', label: 'Global View', lat: 20, lng: 25, dist: 5.1 },
  { id: 'med', label: 'Mediterranean & Nile', lat: 29, lng: 30, dist: 3.4 },
  { id: 'silk', label: 'Silk Road Heartlands', lat: 36, lng: 68, dist: 3.6 },
  { id: 'indian', label: 'Indian Ocean Rim', lat: 8, lng: 84, dist: 3.7 },
  { id: 'americas', label: 'Americas', lat: 10, lng: -72, dist: 4.1 },
];

function isExcludedFeature(feat: CountryFeature): boolean {
  const idStr = feat.id !== undefined && feat.id !== null ? String(feat.id).trim() : '';
  const nameStr = (feat.properties?.name || '').trim().toLowerCase();
  return idStr === '376' || nameStr === 'israel';
}

function isExcludedCountry(c: CountryRecord): boolean {
  return (
    c.cca3 === 'ISR' ||
    c.ccn3 === '376' ||
    c.cca2 === 'IL' ||
    /^israel$/i.test(c.name.trim())
  );
}

// Pre-allocated scratch vectors to keep animation loop allocation-free
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();

function latLngToSphereVector(lat: number, lng: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function buildEarthTextureCanvas(features: CountryFeature[]): HTMLCanvasElement {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0c2345');
  oceanGrad.addColorStop(0.5, '#091b38');
  oceanGrad.addColorStop(1, '#07142b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  const projection = d3
    .geoEquirectangular()
    .translate([width / 2, height / 2])
    .scale(width / (2 * Math.PI));

  const path = d3.geoPath(projection, ctx);

  // Subtle bathymetry graticule
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  path(d3.geoGraticule10());
  ctx.stroke();
  ctx.restore();

  // Continents & sovereign land masses (strictly excluding Israel 376)
  for (let i = 0; i < features.length; i++) {
    const feat = features[i];
    if (isExcludedFeature(feat)) continue;

    ctx.beginPath();
    path(feat);
    ctx.fillStyle = i % 2 === 0 ? '#1b3d6e' : '#1f4478';
    ctx.fill();
    ctx.strokeStyle = 'rgba(231, 200, 110, 0.42)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  // Equator gold hairline
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();

  return canvas;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(2, 6, 16, 0.72)');
    grad.addColorStop(0.55, 'rgba(2, 6, 16, 0.28)');
    grad.addColorStop(1, 'rgba(2, 6, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ThreeGlobeScreen: React.FC<ThreeGlobeScreenProps> = ({
  countries,
  selectedCountry,
  onSelectCountry,
  onOpenOnAtlas,
  onAskAIWithCountry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [webglSupported, setWebglSupported] = useState(true);
  const [use2DFallback, setUse2DFallback] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [hoveredPin, setHoveredPin] = useState<CountryRecord | null>(null);
  const [activeRoute, setActiveRoute] = useState<RouteCorridor | null>(null);
  const [presetTarget, setPresetTarget] = useState<{ lat: number; lng: number; dist: number; seq: number } | null>(null);

  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;
  const showRoutesRef = useRef(showRoutes);
  showRoutesRef.current = showRoutes;
  const showPinsRef = useRef(showPins);
  showPinsRef.current = showPins;
  const presetTargetRef = useRef(presetTarget);
  presetTargetRef.current = presetTarget;

  const onSelectCountryRef = useRef(onSelectCountry);
  onSelectCountryRef.current = onSelectCountry;

  // Clean filtered countries (zero Israel)
  const cleanCountries = useMemo(
    () => countries.filter((c) => !isExcludedCountry(c)),
    [countries]
  );

  // Featured pins + selected country
  const pinCountries = useMemo(() => {
    const map = new Map<string, CountryRecord>();
    for (const c of cleanCountries) {
      if (FEATURED_PIN_CODES.has(c.cca3)) map.set(c.cca3, c);
    }
    if (selectedCountry && !isExcludedCountry(selectedCountry)) {
      map.set(selectedCountry.cca3, selectedCountry);
    }
    return Array.from(map.values()).filter((c) => Array.isArray(c.latlng) && c.latlng.length === 2);
  }, [cleanCountries, selectedCountry]);

  const worldFeatures = useMemo(() => {
    const topo = countries50m as unknown as Topology<{
      countries: GeometryCollection<GeoFeatureProps>;
    }>;
    const geo = feature(topo, topo.objects.countries) as GeoJSON.FeatureCollection<
      GeoJSON.Geometry,
      GeoFeatureProps
    >;
    return (geo.features as CountryFeature[]).filter((f) => !isExcludedFeature(f));
  }, []);

  // Build 2D fallback SVG path string when needed
  const fallbackProjection = useMemo(
    () => d3.geoOrthographic().scale(220).translate([280, 240]).rotate([-25, -18]),
    []
  );
  const fallbackPath = useMemo(() => d3.geoPath().projection(fallbackProjection), [fallbackProjection]);

  // Mutable Three.js object refs
  const routesGroupRef = useRef<THREE.Group | null>(null);
  const pinsGroupRef = useRef<THREE.Group | null>(null);
  const earthTiltGroupRef = useRef<THREE.Group | null>(null);
  const earthMeshRef = useRef<THREE.Mesh | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const focusCountryOnGlobe = useCallback((c: CountryRecord, seq = Date.now()) => {
    if (!c.latlng || c.latlng.length < 2) return;
    setPresetTarget({ lat: c.latlng[0], lng: c.latlng[1], dist: 3.45, seq });
  }, []);

  // Rebuild marker pins whenever pinCountries or selectedCountry updates
  useEffect(() => {
    const pinsGroup = pinsGroupRef.current;
    if (!pinsGroup) return;

    while (pinsGroup.children.length > 0) {
      const child = pinsGroup.children[0];
      pinsGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    const pinGeo = new THREE.SphereGeometry(0.032, 16, 16);
    const stemGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.08, 8);

    for (const country of pinCountries) {
      const isSelected = selectedCountry?.cca3 === country.cca3;
      const [lat, lng] = country.latlng;
      latLngToSphereVector(lat, lng, GLOBE_RADIUS + 0.04, _vec3A);

      const pinMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xfacc15 : country.cca3 === 'PSE' ? 0x4ade80 : 0xd4af37,
        emissive: isSelected ? 0xb45309 : 0x422006,
        emissiveIntensity: isSelected ? 0.9 : 0.45,
        metalness: 0.35,
        roughness: 0.3,
      });

      const marker = new THREE.Mesh(pinGeo.clone(), pinMat);
      marker.position.copy(_vec3A);
      marker.scale.setScalar(isSelected ? 1.45 : 1);
      marker.userData = { country };
      marker.layers.set(0);

      // Pin stem perpendicular to sphere normal
      const stemMat = new THREE.MeshStandardMaterial({
        color: 0xe7c86e,
        metalness: 0.8,
        roughness: 0.25,
      });
      const stem = new THREE.Mesh(stemGeo.clone(), stemMat);
      latLngToSphereVector(lat, lng, GLOBE_RADIUS + 0.015, _vec3B);
      stem.position.copy(_vec3B);
      stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _vec3B.clone().normalize());
      stem.userData = { country };

      pinsGroup.add(stem, marker);
    }

    pinGeo.dispose();
    stemGeo.dispose();
  }, [pinCountries, selectedCountry]);

  useEffect(() => {
    if (routesGroupRef.current) routesGroupRef.current.visible = showRoutes;
  }, [showRoutes]);

  useEffect(() => {
    if (pinsGroupRef.current) pinsGroupRef.current.visible = showPins;
  }, [showPins]);

  // Main Three.js WebGL2 mount lifecycle
  useEffect(() => {
    if (use2DFallback) return;
    const container = mountRef.current;
    if (!container) return;

    // WebGL2 & Software Renderer check
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) {
      setWebglSupported(false);
      setUse2DFallback(true);
      return;
    }

    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(rendererName);
    } catch {
      isSoftwareGl = false;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050e1f);
    scene.fog = new THREE.FogExp2(0x050e1f, 0.045);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0.4, 2.75, 5.1);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, GLOBE_CENTER_Y, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.7;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.update();
    controlsRef.current = controls;

    // Lighting rig: warm key directional light + cool sky/ground fill
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.set(4.5, 6.2, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.8;
    keyLight.shadow.camera.right = 2.8;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.8;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x7ca2d6, 0x0b1629, 0.9);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x4b7bc7, 0.95);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    // 7+ Part Composite Armillary Orrery & Pedestal Group
    const orreryRoot = new THREE.Group();
    scene.add(orreryRoot);

    const brassMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.24,
    });
    const darkWalnutMaterial = new THREE.MeshStandardMaterial({
      color: 0x162238,
      metalness: 0.2,
      roughness: 0.45,
    });

    // Part 1: Grounded contact shadow disc at y = 0.002
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.002;
    orreryRoot.add(shadowPlane);

    // Part 2: Turned mahogany/midnight pedestal base (LatheGeometry grounded at y = 0)
    const lathePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.88, 0.0),
      new THREE.Vector2(0.86, 0.09),
      new THREE.Vector2(0.72, 0.14),
      new THREE.Vector2(0.42, 0.22),
      new THREE.Vector2(0.24, 0.34),
      new THREE.Vector2(0.18, 0.48),
      new THREE.Vector2(0.28, 0.54),
      new THREE.Vector2(0.0, 0.56),
    ];
    const pedestal = new THREE.Mesh(new THREE.LatheGeometry(lathePoints, 48), darkWalnutMaterial);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    orreryRoot.add(pedestal);

    // Part 3: Brass collar & vertical stanchion connecting base to outer meridian ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 16, 48), brassMaterial);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.54;
    orreryRoot.add(collar);

    const cradleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.34, 24), brassMaterial);
    cradleStem.position.y = 0.36;
    orreryRoot.add(cradleStem);

    // Part 4: Horizontal equatorial brass calibrated horizon ring
    const horizonRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.025, 20, 128), brassMaterial);
    horizonRing.rotation.x = Math.PI / 2;
    horizonRing.position.y = GLOBE_CENTER_Y;
    horizonRing.castShadow = true;
    orreryRoot.add(horizonRing);

    // Four cardinal brass brackets anchoring horizon ring to meridian support
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 12), brassMaterial);
      post.position.set(Math.cos(angle) * 1.78, GLOBE_CENTER_Y - 0.06, Math.sin(angle) * 1.78);
      orreryRoot.add(post);
    }

    // Tilted Axial Mount (23.4 deg obliquity)
    const tiltGroup = new THREE.Group();
    tiltGroup.position.y = GLOBE_CENTER_Y;
    tiltGroup.rotation.z = -AXIAL_TILT_RAD;
    orreryRoot.add(tiltGroup);
    earthTiltGroupRef.current = tiltGroup;

    // Part 5: Outer Brass Meridian Ring
    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.026, 24, 128), brassMaterial);
    meridianRing.castShadow = true;
    tiltGroup.add(meridianRing);

    // Part 6: North & South Polar Brass Finials & Spindle Caps
    const northPin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.24, 20), brassMaterial);
    northPin.position.y = GLOBE_RADIUS + 0.1;
    tiltGroup.add(northPin);
    const southPin = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.024, 0.24, 20), brassMaterial);
    southPin.position.y = -(GLOBE_RADIUS + 0.1);
    tiltGroup.add(southPin);

    // Spinning inner planetary assembly (Earth + Atmosphere + Trade Corridors + Pins)
    const spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);

    // Part 7: Earth Sphere with procedural Natural Earth canvas texture (Israel 376 omitted)
    const earthCanvas = buildEarthTextureCanvas(worldFeatures);
    const earthTex = new THREE.CanvasTexture(earthCanvas);
    earthTex.colorSpace = THREE.SRGBColorSpace;
    earthTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.62,
        metalness: 0.08,
      })
    );
    earthMesh.castShadow = true;
    earthMesh.receiveShadow = true;
    spinGroup.add(earthMesh);
    earthMeshRef.current = earthMesh;

    // Part 8: Translucent Atmosphere Rim Shell
    const atmosphereMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS * 1.028, 48, 48),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
        side: THREE.BackSide,
      })
    );
    spinGroup.add(atmosphereMesh);

    // Historical Trade & Empire Route Arcs (TubeGeometry)
    const routesGroup = new THREE.Group();
    routesGroup.visible = showRoutesRef.current;
    spinGroup.add(routesGroup);
    routesGroupRef.current = routesGroup;

    for (const corridor of HISTORICAL_CORRIDORS) {
      const arcPoints: THREE.Vector3[] = [];
      for (let i = 0; i < corridor.points.length - 1; i++) {
        const [latA, lngA] = corridor.points[i];
        const [latB, lngB] = corridor.points[i + 1];
        const pA = latLngToSphereVector(latA, lngA, GLOBE_RADIUS + 0.015, new THREE.Vector3());
        const pB = latLngToSphereVector(latB, lngB, GLOBE_RADIUS + 0.015, new THREE.Vector3());
        const steps = 16;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const pt = new THREE.Vector3().lerpVectors(pA, pB, t).normalize();
          const lift = Math.sin(t * Math.PI) * 0.075;
          pt.multiplyScalar(GLOBE_RADIUS + 0.016 + lift);
          arcPoints.push(pt);
        }
      }
      const curve = new THREE.CatmullRomCurve3(arcPoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.009, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: corridor.color,
        transparent: true,
        opacity: 0.88,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.userData = { corridor };
      routesGroup.add(tube);
    }

    // Marker Pins Group
    const pinsGroup = new THREE.Group();
    pinsGroup.visible = showPinsRef.current;
    spinGroup.add(pinsGroup);
    pinsGroupRef.current = pinsGroup;

    // Subtle deep-space background star points
    const starPositions = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      const r = 14 + (i % 7) * 2.1;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 420);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 2;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfef3c7,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Raycasting pointer interactions (with drag threshold so orbit drag != click)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitObject = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets: THREE.Object3D[] = [];
      if (pinsGroup.visible) targets.push(...pinsGroup.children);
      if (routesGroup.visible) targets.push(...routesGroup.children);
      return raycaster.intersectObjects(targets, false)[0] || null;
    };

    const handlePointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const hit = getHitObject(ev.clientX, ev.clientY);
      if (hit?.object.userData?.country) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredPin(hit.object.userData.country as CountryRecord);
      } else if (hit?.object.userData?.corridor) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredPin(null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredPin(null);
      }
    };

    const handlePointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const hit = getHitObject(ev.clientX, ev.clientY);
      if (hit?.object.userData?.country) {
        const chosen = hit.object.userData.country as CountryRecord;
        setActiveRoute(null);
        onSelectCountryRef.current(chosen);
      } else if (hit?.object.userData?.corridor) {
        setActiveRoute(hit.object.userData.corridor as RouteCorridor);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // ResizeObserver for crisp responsive viewport resize
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(300, entry.contentRect.width);
      const h = Math.max(320, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop (strictly zero allocations per frame)
    let animId = 0;
    let lastTime = performance.now();
    let lastPresetSeq = -1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoSpinRef.current) {
        spinGroup.rotation.y += dt * 0.14;
      }

      const target = presetTargetRef.current;
      if (target && target.seq !== lastPresetSeq) {
        // Compute desired world-space camera location aligned with spinGroup's current yaw
        latLngToSphereVector(target.lat, target.lng, target.dist, _vec3A);
        _vec3A.applyAxisAngle(_vec3B.set(0, 1, 0), spinGroup.rotation.y);
        _vec3A.applyAxisAngle(_vec3C.set(0, 0, 1), -AXIAL_TILT_RAD);
        _vec3A.y += GLOBE_CENTER_Y;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _vec3A.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _vec3A.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _vec3A.z, 5.5, dt);

        if (camera.position.distanceTo(_vec3A) < 0.04) {
          lastPresetSeq = target.seq;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl && typeof (window as unknown as { afterDraw?: (fn: (t: number) => void) => void }).afterDraw === 'function') {
        (window as unknown as { afterDraw: (fn: (t: number) => void) => void }).afterDraw(tick);
      } else {
        animId = requestAnimationFrame(tick);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      earthTex.dispose();
      shadowTex.dispose();
      starGeo.dispose();
      starMat.dispose();
      brassMaterial.dispose();
      darkWalnutMaterial.dispose();
      renderer.dispose();
    };
  }, [use2DFallback, worldFeatures]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-700/60 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#C99A2E]">
            3D Interactive Historical Orrery · Natural Earth Cartography
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
            3D World Globe & Trade Corridors
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Rotate the brass armillary globe, inspect overland Silk Road and maritime Spice Route corridors, and click markers to profile any nation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUse2DFallback((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B36] px-3.5 py-2 min-h-[40px] text-xs font-semibold hover:border-[#D4AF37]"
          >
            <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{use2DFallback ? 'Switch to 3D WebGL Globe' : '2D Orthographic Fallback'}</span>
          </button>
        </div>
      </section>

      {!webglSupported && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          WebGL2 is unavailable in this browser environment. Displaying the interactive 2D Orthographic Globe fallback automatically.
        </div>
      )}

      {/* Main Stage + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 relative rounded-3xl overflow-hidden border border-[#D4AF37]/30 bg-[#050E1F] shadow-xl">
          {!use2DFallback ? (
            <div ref={mountRef} className="w-full h-[460px] sm:h-[540px] touch-none select-none" />
          ) : (
            <div className="w-full h-[460px] sm:h-[540px] flex flex-col items-center justify-center p-4 bg-[#050E1F]">
              <svg viewBox="0 0 560 480" className="w-full max-w-[520px] h-full">
                <path
                  d={fallbackPath({ type: 'Sphere' }) || ''}
                  fill="#0B1F3F"
                  stroke="#D4AF37"
                  strokeWidth={1.6}
                />
                <path
                  d={fallbackPath(d3.geoGraticule10()) || ''}
                  fill="none"
                  stroke="rgba(212,175,55,0.18)"
                  strokeWidth={0.7}
                />
                {worldFeatures.map((feat, idx) => (
                  <path
                    key={`${feat.id ?? 'f'}-${idx}`}
                    d={fallbackPath(feat) || ''}
                    fill="#1D4073"
                    stroke="rgba(231,200,110,0.45)"
                    strokeWidth={0.6}
                  />
                ))}
                {pinCountries.map((c) => {
                  const pt = fallbackProjection([c.latlng[1], c.latlng[0]]);
                  if (!pt) return null;
                  const active = selectedCountry?.cca3 === c.cca3;
                  return (
                    <circle
                      key={c.cca3}
                      cx={pt[0]}
                      cy={pt[1]}
                      r={active ? 6 : 4}
                      fill={active ? '#FACC15' : '#D4AF37'}
                      stroke="#050E1F"
                      strokeWidth={1.2}
                      className="cursor-pointer"
                      onClick={() => onSelectCountry(c)}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Hover Badge (solid surface — no backdrop-filter over WebGL canvas) */}
          {hoveredPin && (
            <div className="pointer-events-none absolute top-4 left-4 rounded-xl border border-[#D4AF37]/50 bg-[#07142B] px-3 py-2 text-xs text-white shadow-lg">
              <p className="font-semibold text-[#E7C86E]">{hoveredPin.name}</p>
              <p className="text-[11px] text-slate-300">
                {hoveredPin.capital?.[0] || hoveredPin.region} · Click to inspect
              </p>
            </div>
          )}

          {/* Region Quick Focus Chips */}
          {!use2DFallback && (
            <div className="absolute top-4 right-4 flex flex-wrap justify-end gap-1.5 max-w-[72%]">
              {CAMERA_FOCUS_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetTarget({ lat: p.lat, lng: p.lng, dist: p.dist, seq: Date.now() })}
                  className="rounded-lg border border-[#D4AF37]/35 bg-[#07142B]/92 px-2.5 py-1.5 text-[11px] font-semibold text-slate-100 hover:border-[#D4AF37] hover:text-[#E7C86E] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Collapsible Bottom Control Dock (solid dark bar, zero backdrop-filter) */}
          <div className="border-t border-[#D4AF37]/25 bg-[#07142B] px-4 py-2.5 text-xs text-slate-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#11274C] px-3 py-1.5 min-h-[36px] font-semibold text-white hover:border-[#D4AF37]"
                >
                  {autoSpin ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Pause Spin</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Rotate Globe</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRoutes((r) => !r)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 min-h-[36px] font-semibold transition-colors ${
                    showRoutes
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E7C86E]'
                      : 'border-white/15 bg-[#11274C] text-slate-300'
                  }`}
                >
                  <Route className="w-3.5 h-3.5" />
                  <span>Historical Routes</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPins((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 min-h-[36px] font-semibold transition-colors ${
                    showPins
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E7C86E]'
                      : 'border-white/15 bg-[#11274C] text-slate-300'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Country Markers ({pinCountries.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPresetTarget({ lat: 20, lng: 25, dist: 5.1, seq: Date.now() })}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#11274C] px-2.5 py-1.5 min-h-[36px] text-slate-200 hover:border-[#D4AF37]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setControlsOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white min-h-[36px]"
              >
                <span>Corridors</span>
                {controlsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>

            {controlsOpen && (
              <div className="mt-2.5 pt-2.5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {HISTORICAL_CORRIDORS.map((corridor) => {
                  const selected = activeRoute?.id === corridor.id;
                  return (
                    <button
                      key={corridor.id}
                      type="button"
                      onClick={() => {
                        setActiveRoute(corridor);
                        setPresetTarget({
                          lat: corridor.points[1][0],
                          lng: corridor.points[1][1],
                          dist: 3.7,
                          seq: Date.now(),
                        });
                      }}
                      className={`text-left rounded-lg border p-2 transition-colors ${
                        selected
                          ? 'border-[#D4AF37] bg-[#16315C]'
                          : 'border-white/10 bg-[#0A1935] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <p className="text-[11px] font-bold text-[#E7C86E] truncate">{corridor.name}</p>
                      <p className="text-[10px] text-slate-400">{corridor.era}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side Inspector: Selected Country OR Active Trade Corridor OR Quick Directory */}
        <aside className="xl:col-span-4 space-y-4">
          {activeRoute && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#0B1B36] p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#C99A2E] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Historical Trade Corridor</span>
                </p>
                <span className="text-[11px] text-slate-400">{activeRoute.era}</span>
              </div>
              <h2 className="font-serif-editorial text-2xl font-bold">{activeRoute.name}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeRoute.summary}
              </p>
            </div>
          )}

          {selectedCountry && !isExcludedCountry(selectedCountry) ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0B1B36] p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                {selectedCountry.flagPng && (
                  <img
                    src={selectedCountry.flagPng}
                    alt={`${selectedCountry.name} flag`}
                    className="h-10 w-14 rounded-md object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
                <div>
                  <p className="text-xs font-semibold text-[#C99A2E]">{selectedCountry.region}</p>
                  <h2 className="font-serif-editorial text-2xl font-bold leading-tight">
                    {selectedCountry.name}
                  </h2>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 dark:border-slate-700/60 py-3">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Capital</dt>
                  <dd className="font-semibold mt-0.5">{selectedCountry.capital?.[0] || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Subregion</dt>
                  <dd className="font-semibold mt-0.5">{selectedCountry.subregion || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Population</dt>
                  <dd className="font-semibold tabular-nums mt-0.5">
                    {selectedCountry.population ? selectedCountry.population.toLocaleString() : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Area</dt>
                  <dd className="font-semibold tabular-nums mt-0.5">
                    {selectedCountry.area ? `${selectedCountry.area.toLocaleString()} km²` : '—'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col sm:flex-row xl:flex-col gap-2">
                <button
                  type="button"
                  onClick={() => focusCountryOnGlobe(selectedCountry)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold hover:bg-[#D4AF37]/10"
                >
                  <Compass className="w-4 h-4 text-[#D4AF37]" />
                  <span>Center Globe on {selectedCountry.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenOnAtlas(selectedCountry)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#07142B] dark:bg-[#D4AF37] px-3.5 py-2.5 min-h-[42px] text-xs font-semibold text-white dark:text-[#07142B]"
                >
                  <Globe className="w-4 h-4" />
                  <span>Inspect Full D3 Atlas Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAskAIWithCountry(selectedCountry)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold hover:border-[#D4AF37]"
                >
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>Ask Epochs AI About {selectedCountry.name}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0B1B36] p-5 shadow-xs space-y-2">
              <h2 className="font-serif-editorial text-2xl font-bold">Select a Nation on the Globe</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Click any gold marker on the 3D sphere or pick from featured historical crossroads below.
              </p>
            </div>
          )}

          {/* Quick Jump Featured Pins */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0B1B36] p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C99A2E]">
              Featured Crossroads
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {pinCountries.slice(0, 14).map((c) => {
                const active = selectedCountry?.cca3 === c.cca3;
                return (
                  <button
                    key={c.cca3}
                    type="button"
                    onClick={() => {
                      onSelectCountry(c);
                      focusCountryOnGlobe(c);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#07142B] font-semibold'
                        : 'border-slate-200 dark:border-slate-700 hover:border-[#D4AF37]'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
