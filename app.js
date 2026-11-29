import * as THREE from './vendor/three.module.min.js';

// ============================================================
// СОСТОЯНИЕ ИГРЫ
// ============================================================
const state = {
  coins: 500,
  inCar: false,
  autoDriveTarget: null,
  autoDriveName: '',
  isSleeping: false,
  nightLampOn: true,
  activePetId: null,
  equippedOutfit: null,
  ownedOutfits: new Set(),
  ownedFurniture: new Set(),
  pets: [
    {
      id: 'cat1',
      species: 'cat',
      name: 'Мурзик',
      typeLabel: 'Кошка (рыжий котёнок)',
      emoji: '🐱',
      color: 0xf97316,
      health: 75,
      adopted: false,
      homePos: { x: 40, z: -30 }
    },
    {
      id: 'cat2',
      species: 'cat',
      name: 'Снежинка',
      typeLabel: 'Кошка (белый котёнок)',
      emoji: '🐈',
      color: 0xf8fafc,
      health: 85,
      adopted: false,
      homePos: { x: 44, z: -30 }
    },
    {
      id: 'dog1',
      species: 'dog',
      name: 'Барбос',
      typeLabel: 'Собака (добрый щенок)',
      emoji: '🐶',
      color: 0xb45309,
      health: 70,
      adopted: false,
      homePos: { x: 40, z: -25 }
    },
    {
      id: 'turtle1',
      species: 'turtle',
      name: 'Тортилла',
      typeLabel: 'Черепаха (изумрудная)',
      emoji: '🐢',
      color: 0x16a34a,
      health: 80,
      adopted: false,
      homePos: { x: 44, z: -25 }
    }
  ]
};

// Товары магазина одежды для котят
const KITTEN_OUTFITS = [
  { id: 'bow', name: 'Розовый бантик', emoji: '🎀', price: 40, color: 0xec4899, desc: 'Нарядный бантик на шею или ушко котёнка' },
  { id: 'sweater', name: 'Тёплый свитерок', emoji: '🧶', price: 65, color: 0x3b82f6, desc: 'Мягкий голубой свитер для прогулок' },
  { id: 'crown', name: 'Золотая корона', emoji: '👑', price: 90, color: 0xfacc15, desc: 'Королевская корона для главного котика отеля' },
  { id: 'cape', name: 'Супер-плащик', emoji: '🦸', price: 75, color: 0xef4444, desc: 'Яркий алый плащ супер-котёнка' }
];

// Товары магазина мебели для кошек и людей
const FURNITURE_CATALOG = [
  { id: 'cat_tree', category: 'Для кошек', name: 'Когтеточка-домик', emoji: '🐾', price: 85, desc: 'Высокая когтеточка с домиком и лежанкой (появится в Отеле)' },
  { id: 'cat_bed', category: 'Для кошек', name: 'Мягкая лежанка для кошки', emoji: '🐱', price: 55, desc: 'Круглая плюшевая кроватка рядом с вашей кроватью в Отеле' },
  { id: 'human_sofa', category: 'Для людей', name: 'Уютный диван для людей', emoji: '🛋️', price: 110, desc: 'Большой велюровый диван для отдыха гостей в номере Отеля' },
  { id: 'human_table', category: 'Для людей', name: 'Стол и кресло для людей', emoji: '🪑', price: 95, desc: 'Деревянный чайный столик с удобным креслом в Отеле' }
];

// Координаты локаций и точек парковки машины
const PLACES = {
  hotel: {
    id: 'hotel',
    name: 'Отель «Уютный Хвостик»',
    center: { x: 0, z: -29 },
    door: { x: 0, z: -21 },
    driveSpot: { x: 0, z: -13 },
    color: '#f59e0b'
  },
  clothes: {
    id: 'clothes',
    name: 'Магазин одежды для котят',
    center: { x: -42, z: -28 },
    door: { x: -42, z: -20 },
    driveSpot: { x: -42, z: -12 },
    color: '#ec4899'
  },
  shelter: {
    id: 'shelter',
    name: 'Приют для животных (4 животных)',
    center: { x: 42, z: -28 },
    door: { x: 42, z: -19 },
    driveSpot: { x: 42, z: -12 },
    color: '#10b981'
  },
  furniture: {
    id: 'furniture',
    name: 'Магазин мебели (для кошек и людей)',
    center: { x: -42, z: 28 },
    door: { x: -42, z: 20 },
    driveSpot: { x: -42, z: 12 },
    color: '#8b5cf6'
  },
  hospital: {
    id: 'hospital',
    name: 'Больница для животных',
    center: { x: 42, z: 28 },
    door: { x: 42, z: 20 },
    driveSpot: { x: 42, z: 12 },
    color: '#ef4444'
  }
};

// ============================================================
// СЦЕНА, КАМЕРА, РЕНДЕРЕР
// ============================================================
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x93c5fd);
scene.fog = new THREE.Fog(0x93c5fd, 85, 195);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 300);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x4d7c0f, 0.85);
hemiLight.position.set(0, 50, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
dirLight.position.set(45, 68, 35);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.left = -85;
dirLight.shadow.camera.right = 85;
dirLight.shadow.camera.top = 85;
dirLight.shadow.camera.bottom = -85;
dirLight.shadow.camera.near = 10;
dirLight.shadow.camera.far = 180;
scene.add(dirLight);

// ============================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ 3D И ВЫВЕСОК
// ============================================================
function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.08,
    ...opts
  });
}

function makeBox(w, h, d, color, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

function makeSignSprite(title, subtitle, bgColor = '#0f172a', borderColor = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 144, 28);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 70);

  if (subtitle) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 23px sans-serif';
    ctx.fillText(subtitle, 256, 115);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(9.5, 3.0, 1);
  return sprite;
}

function makeFloatingLabel(text, bg = '#1e293b') {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 84;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, 308, 72, 20);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 160, 52);

  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(3.8, 1.0, 1);
  return s;
}

// ============================================================
// МИР: ТРАВА, ДОРОГИ, ДЕРЕВЬЯ, ФОНАРИ
// ============================================================
function buildEnvironment() {
  // Трава
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    mat(0x84cc16, { roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const roadColor = 0x334155;
  const sidewalkColor = 0xcbd5e1;

  // Главный горизонтальный проспект (z = 0, ширина 14)
  const mainRoadH = makeBox(140, 0.08, 12, roadColor, 0, 0.04, 0, false);
  scene.add(mainRoadH);

  // Главный вертикальный проспект (x = 0, от отеля до юга)
  const mainRoadV = makeBox(12, 0.08, 66, roadColor, 0, 0.04, 8, false);
  scene.add(mainRoadV);

  // Подъездные дороги к 5 зданиям
  // К Отелю
  scene.add(makeBox(10, 0.08, 18, roadColor, 0, 0.04, -12, false));
  // К Магазину одежды котят (x = -42, z = -12..0)
  scene.add(makeBox(10, 0.08, 20, roadColor, -42, 0.04, -10, false));
  // К Приюту (x = 42, z = -12..0)
  scene.add(makeBox(10, 0.08, 20, roadColor, 42, 0.04, -10, false));
  // К Магазину мебели (x = -42, z = 0..12)
  scene.add(makeBox(10, 0.08, 20, roadColor, -42, 0.04, 10, false));
  // К Больнице (x = 42, z = 0..12)
  scene.add(makeBox(10, 0.08, 20, roadColor, 42, 0.04, 10, false));

  // Разметка на главной дороге
  for (let x = -64; x <= 64; x += 6) {
    scene.add(makeBox(2.8, 0.1, 0.35, 0xfef08a, x, 0.06, 0, false));
  }

  // Тротуары перед входами
  scene.add(makeBox(18, 0.1, 4, sidewalkColor, 0, 0.05, -20, false));
  scene.add(makeBox(16, 0.1, 4, sidewalkColor, -42, 0.05, -19, false));
  scene.add(makeBox(18, 0.1, 4, sidewalkColor, 42, 0.05, -18, false));
  scene.add(makeBox(18, 0.1, 4, sidewalkColor, -42, 0.05, 19, false));
  scene.add(makeBox(18, 0.1, 4, sidewalkColor, 42, 0.05, 19, false));

  // Деревья и кусты вокруг города
  const treeCoords = [
    [-22, -26], [-22, -12], [22, -26], [22, -12],
    [-22, 14], [-22, 30], [22, 14], [22, 30],
    [-62, -25], [-62, 0], [-62, 25],
    [62, -25], [62, 0], [62, 25],
    [-14, 28], [14, 28], [0, 44], [-28, 44], [28, 44]
  ];

  for (const [tx, tz] of treeCoords) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.6, 8), mat(0x78350f));
    trunk.position.y = 1.3;
    trunk.castShadow = true;
    tree.add(trunk);

    const crown1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.4, 9), mat(0x15803d));
    crown1.position.y = 3.6;
    crown1.castShadow = true;
    tree.add(crown1);

    const crown2 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.8, 9), mat(0x16a34a));
    crown2.position.y = 5.1;
    crown2.castShadow = true;
    tree.add(crown2);

    tree.position.set(tx, 0, tz);
    scene.add(tree);
  }
}

// ============================================================
// 1. ОТЕЛЬ (с кроватью и тумбочкой + место под купленную мебель)
// ============================================================
let nightLampLight = null;
let nightLampShadeMesh = null;
const hotelFurnitureMeshes = {};

function buildHotel() {
  const g = new THREE.Group();
  g.position.set(0, 0, -29);

  // Пол отеля (тёплый паркет)
  g.add(makeBox(18, 0.25, 14, 0xd97706, 0, 0.12, 0, false));
  // Ковёр в центре комнаты
  g.add(makeBox(8, 0.28, 6, 0xfef3c7, 0, 0.15, 0.5, false));

  // Стены отеля (задняя и боковые открывают обзор спереди, чтобы видеть кровать и тумбочку в 3D!)
  g.add(makeBox(18, 6.5, 0.5, 0xfffbeb, 0, 3.25, -6.75)); // Задняя стена
  g.add(makeBox(0.5, 6.5, 14, 0xfef3c7, -8.75, 3.25, 0)); // Левая стена
  g.add(makeBox(0.5, 6.5, 14, 0xfef3c7, 8.75, 3.25, 0));  // Правая стена

  // Передние колонны и козырёк (открытый фасад с широким входом, чтобы кровать и тумбочка были отлично видны)
  g.add(makeBox(4.2, 6.5, 0.5, 0xfde68a, -6.65, 3.25, 6.75));
  g.add(makeBox(4.2, 6.5, 0.5, 0xfde68a, 6.65, 3.25, 6.75));
  g.add(makeBox(18.6, 1.1, 1.4, 0xb45309, 0, 6.4, 6.6));

  // ---------- КРОВАТЬ В ОТЕЛЕ ----------
  const bed = new THREE.Group();
  bed.position.set(-4.2, 0.25, -3.4);
  // Каркас кровати и изголовье
  bed.add(makeBox(3.4, 0.55, 4.6, 0x78350f, 0, 0.28, 0));
  bed.add(makeBox(3.5, 2.1, 0.35, 0x5c2808, 0, 1.05, -2.2)); // Изголовье
  // Белый матрас
  bed.add(makeBox(3.1, 0.45, 4.2, 0xffffff, 0, 0.72, 0.05));
  // Уютное одеяло
  bed.add(makeBox(3.15, 0.48, 2.8, 0x3b82f6, 0, 0.75, 0.72));
  // Две мягкие подушки
  bed.add(makeBox(1.2, 0.28, 0.75, 0xfef9c3, -0.75, 1.06, -1.45));
  bed.add(makeBox(1.2, 0.28, 0.75, 0xfef9c3, 0.75, 1.06, -1.45));

  const bedLabel = makeFloatingLabel('🛏️ Кровать [E — спать]', '#1d4ed8');
  bedLabel.position.set(0, 2.8, 0);
  bed.add(bedLabel);
  g.add(bed);

  // ---------- ТУМБОЧКА В ОТЕЛЕ ----------
  const nightstand = new THREE.Group();
  nightstand.position.set(-1.3, 0.25, -4.6);
  // Корпус тумбочки
  nightstand.add(makeBox(1.35, 1.25, 1.25, 0x92400e, 0, 0.62, 0));
  // Ящички тумбочки и золотые ручки
  nightstand.add(makeBox(1.15, 0.42, 0.08, 0xb45309, 0, 0.88, 0.64));
  nightstand.add(makeBox(1.15, 0.42, 0.08, 0xb45309, 0, 0.36, 0.64));
  nightstand.add(makeBox(0.22, 0.08, 0.12, 0xfacc15, 0, 0.88, 0.7));
  nightstand.add(makeBox(0.22, 0.08, 0.12, 0xfacc15, 0, 0.36, 0.7));

  // Настольная лампа на тумбочке
  const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.45, 10), mat(0xe2e8f0));
  lampStand.position.set(0, 1.45, 0);
  nightstand.add(lampStand);

  nightLampShadeMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.5, 14, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.9,
      side: THREE.DoubleSide
    })
  );
  nightLampShadeMesh.position.set(0, 1.82, 0);
  nightstand.add(nightLampShadeMesh);

  nightLampLight = new THREE.PointLight(0xfde047, 2.2, 11);
  nightLampLight.position.set(0, 2.0, 0.2);
  nightstand.add(nightLampLight);

  const standLabel = makeFloatingLabel('🗄️ Тумбочка [E — лампа]', '#b45309');
  standLabel.position.set(0, 2.65, 0);
  nightstand.add(standLabel);
  g.add(nightstand);

  // ---------- МЕСТА ДЛЯ КУПЛЕННОЙ МЕБЕЛИ В ОТЕЛЕ ----------
  // 1) Когтеточка-домик для кошек
  const catTree = createCatTreeModel();
  catTree.position.set(5.8, 0.25, -4.2);
  catTree.visible = false;
  g.add(catTree);
  hotelFurnitureMeshes.cat_tree = catTree;

  // 2) Мягкая лежанка для кошки
  const catBed = createCatBedModel();
  catBed.position.set(1.5, 0.25, -4.2);
  catBed.visible = false;
  g.add(catBed);
  hotelFurnitureMeshes.cat_bed = catBed;

  // 3) Диван для людей
  const humanSofa = createHumanSofaModel();
  humanSofa.position.set(5.2, 0.25, 0.8);
  humanSofa.rotation.y = -Math.PI / 2;
  humanSofa.visible = false;
  g.add(humanSofa);
  hotelFurnitureMeshes.human_sofa = humanSofa;

  // 4) Стол и кресло для людей
  const humanTable = createHumanTableSetModel();
  humanTable.position.set(-5.2, 0.25, 2.2);
  humanTable.visible = false;
  g.add(humanTable);
  hotelFurnitureMeshes.human_table = humanTable;

  // Вывеска Отеля
  const sign = makeSignSprite('🏨 ОТЕЛЬ', 'Кровать и тумбочка внутри', '#78350f', '#fbbf24');
  sign.position.set(0, 8.3, 6.6);
  g.add(sign);

  scene.add(g);
}

// ============================================================
// МОДЕЛИ МЕБЕЛИ (для магазина мебели и размещения в отеле)
// ============================================================
function createCatTreeModel() {
  const g = new THREE.Group();
  g.add(makeBox(1.8, 0.2, 1.8, 0xd6d3d1, 0, 0.1, 0));
  g.add(makeBox(1.1, 1.0, 1.1, 0xf472b6, 0, 0.7, 0)); // Домик кошки
  g.add(makeBox(0.55, 0.55, 0.15, 0x1e293b, 0, 0.62, 0.52)); // Вход в домик
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.1, 10), mat(0xd97706));
  post.position.set(0, 1.8, 0);
  post.castShadow = true;
  g.add(post);
  g.add(makeBox(1.3, 0.22, 1.3, 0xfbcfe8, 0, 2.9, 0)); // Верхняя полка-лежанка
  return g;
}

function createCatBedModel() {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.35, 18), mat(0xec4899));
  outer.position.y = 0.18;
  outer.castShadow = true;
  g.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.4, 18), mat(0xfdf2f8));
  inner.position.y = 0.2;
  g.add(inner);
  return g;
}

function createHumanSofaModel() {
  const g = new THREE.Group();
  g.add(makeBox(3.6, 0.6, 1.5, 0x6d28d9, 0, 0.3, 0)); // Сиденье
  g.add(makeBox(3.6, 1.35, 0.38, 0x5b21b6, 0, 0.85, -0.58)); // Спинка
  g.add(makeBox(0.4, 0.95, 1.5, 0x5b21b6, -1.65, 0.55, 0)); // Подлокотник Л
  g.add(makeBox(0.4, 0.95, 1.5, 0x5b21b6, 1.65, 0.55, 0));  // Подлокотник П
  g.add(makeBox(0.7, 0.5, 0.25, 0xfef08a, -0.9, 0.85, -0.25)); // Подушка
  g.add(makeBox(0.7, 0.5, 0.25, 0xfef08a, 0.9, 0.85, -0.25));
  return g;
}

function createHumanTableSetModel() {
  const g = new THREE.Group();
  // Круглый стол
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.14, 18), mat(0x92400e));
  top.position.y = 1.1;
  top.castShadow = true;
  g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 1.1, 10), mat(0x78350f));
  leg.position.y = 0.55;
  g.add(leg);
  // Стул для человека
  g.add(makeBox(0.85, 0.12, 0.85, 0x0284c7, 1.45, 0.65, 0));
  g.add(makeBox(0.14, 0.65, 0.85, 0x0369a1, 1.82, 1.05, 0));
  g.add(makeBox(0.12, 0.65, 0.12, 0x475569, 1.1, 0.32, -0.32));
  g.add(makeBox(0.12, 0.65, 0.12, 0x475569, 1.8, 0.32, 0.32));
  return g;
}

// ============================================================
// 2. МАГАЗИН ОДЕЖДЫ ДЛЯ КОТЯТ
// ============================================================
function buildKittenClothesShop() {
  const g = new THREE.Group();
  g.position.set(-42, 0, -28);

  // Пол бутика
  g.add(makeBox(16, 0.25, 13, 0xfdf2f8, 0, 0.12, 0, false));
  // Стены (нежно-розовые)
  g.add(makeBox(16, 6, 0.45, 0xfbcfe8, 0, 3, -6.25));
  g.add(makeBox(0.45, 6, 13, 0xf9a8d4, -7.75, 3, 0));
  g.add(makeBox(0.45, 6, 13, 0xf9a8d4, 7.75, 3, 0));
  // Козырёк бутика
  g.add(makeBox(16.8, 1.1, 1.8, 0xdb2777, 0, 5.9, 6.1));

  // Подиумы с манекенами котят в одежде
  const colors = [0xec4899, 0x3b82f6, 0xfacc15, 0xef4444];
  for (let i = 0; i < 4; i++) {
    const px = -4.8 + i * 3.2;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.8, 16), mat(0xffffff));
    stand.position.set(px, 0.65, -2.5);
    stand.castShadow = true;
    g.add(stand);

    // Манекен котёнка в наряде
    const mannequin = createCatMesh(0xfde68a);
    mannequin.position.set(px, 1.05, -2.5);
    const coat = makeBox(0.68, 0.48, 0.72, colors[i], 0, 0.42, 0);
    mannequin.add(coat);
    g.add(mannequin);
  }

  // Кассовая стойка
  g.add(makeBox(3.6, 1.1, 1.1, 0xbe185d, 0, 0.8, 2.2));

  const sign = makeSignSprite('👗 ОДЕЖДА ДЛЯ КОТЯТ', 'Бутик модных нарядов [E]', '#831843', '#f472b6');
  sign.position.set(0, 7.8, 6.2);
  g.add(sign);

  scene.add(g);
}

// ============================================================
// 3. ПРИЮТ ДЛЯ ЖИВОТНЫХ (4 животных: 2 кошки, собака, черепаха)
// ============================================================
const petMeshes = {};

function createCatMesh(color) {
  const g = new THREE.Group();
  // Тело
  g.add(makeBox(0.55, 0.42, 0.85, color, 0, 0.42, 0));
  // Голова
  g.add(makeBox(0.5, 0.45, 0.48, color, 0, 0.74, 0.38));
  // Ушки
  const earGeo = new THREE.ConeGeometry(0.11, 0.24, 4);
  const earL = new THREE.Mesh(earGeo, mat(color));
  earL.position.set(-0.16, 1.04, 0.38);
  const earR = earL.clone();
  earR.position.x = 0.16;
  g.add(earL, earR);
  // Глазки и носик
  g.add(makeBox(0.07, 0.07, 0.05, 0x0f172a, -0.12, 0.78, 0.63));
  g.add(makeBox(0.07, 0.07, 0.05, 0x0f172a, 0.12, 0.78, 0.63));
  g.add(makeBox(0.08, 0.06, 0.06, 0xf43f5e, 0, 0.7, 0.64));
  // Хвостик
  const tail = makeBox(0.12, 0.48, 0.12, color, 0, 0.68, -0.46);
  tail.rotation.x = -0.4;
  g.add(tail);
  // Лапки
  for (const [lx, lz] of [[-0.18, 0.28], [0.18, 0.28], [-0.18, -0.28], [0.18, -0.28]]) {
    g.add(makeBox(0.14, 0.25, 0.14, color, lx, 0.13, lz));
  }
  return g;
}

function createDogMesh(color) {
  const g = new THREE.Group();
  g.add(makeBox(0.68, 0.52, 1.05, color, 0, 0.52, 0));
  g.add(makeBox(0.58, 0.52, 0.56, color, 0, 0.9, 0.48));
  // Мордочка
  g.add(makeBox(0.34, 0.26, 0.32, 0xfef3c7, 0, 0.82, 0.82));
  g.add(makeBox(0.12, 0.1, 0.1, 0x1e293b, 0, 0.9, 0.98));
  // Висячие ушки
  g.add(makeBox(0.14, 0.36, 0.22, 0x78350f, -0.33, 0.86, 0.46));
  g.add(makeBox(0.14, 0.36, 0.22, 0x78350f, 0.33, 0.86, 0.46));
  // Глазки
  g.add(makeBox(0.08, 0.08, 0.05, 0x0f172a, -0.15, 0.98, 0.77));
  g.add(makeBox(0.08, 0.08, 0.05, 0x0f172a, 0.15, 0.98, 0.77));
  // Хвост
  const tail = makeBox(0.14, 0.45, 0.14, color, 0, 0.85, -0.55);
  tail.rotation.x = -0.5;
  g.add(tail);
  // Лапы
  for (const [lx, lz] of [[-0.22, 0.34], [0.22, 0.34], [-0.22, -0.34], [0.22, -0.34]]) {
    g.add(makeBox(0.17, 0.32, 0.17, color, lx, 0.16, lz));
  }
  return g;
}

function createTurtleMesh(color) {
  const g = new THREE.Group();
  // Куполообразный панцирь черепахи
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(0x15803d, { roughness: 0.45 })
  );
  shell.position.y = 0.22;
  shell.castShadow = true;
  g.add(shell);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.12, 16), mat(0xfacc15));
  rim.position.y = 0.22;
  g.add(rim);

  // Голова черепахи
  g.add(makeBox(0.28, 0.26, 0.36, 0x4ade80, 0, 0.34, 0.62));
  g.add(makeBox(0.06, 0.06, 0.05, 0x0f172a, -0.09, 0.39, 0.81));
  g.add(makeBox(0.06, 0.06, 0.05, 0x0f172a, 0.09, 0.39, 0.81));

  // 4 лапки черепахи
  for (const [lx, lz] of [[-0.42, 0.34], [0.42, 0.34], [-0.42, -0.34], [0.42, -0.34]]) {
    g.add(makeBox(0.22, 0.16, 0.22, 0x4ade80, lx, 0.1, lz));
  }
  return g;
}

function attachOutfitVisual(petGroup, species) {
  const outfitHolder = new THREE.Group();
  outfitHolder.name = 'outfitHolder';
  petGroup.add(outfitHolder);
}

function refreshPetOutfitVisual(petObj) {
  const mesh = petMeshes[petObj.id];
  if (!mesh) return;
  const holder = mesh.getObjectByName('outfitHolder');
  if (!holder) return;
  while (holder.children.length) holder.remove(holder.children[0]);

  if (!state.equippedOutfit || state.activePetId !== petObj.id) return;
  const outfit = KITTEN_OUTFITS.find(o => o.id === state.equippedOutfit);
  if (!outfit) return;

  if (outfit.id === 'crown') {
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 6), mat(0xfacc15, { metalness: 0.5 }));
    crown.position.set(0, petObj.species === 'turtle' ? 0.85 : 1.15, petObj.species === 'turtle' ? 0.55 : 0.38);
    holder.add(crown);
  } else if (outfit.id === 'bow') {
    holder.add(makeBox(0.36, 0.16, 0.12, 0xec4899, 0, petObj.species === 'turtle' ? 0.55 : 0.62, 0.58));
  } else if (outfit.id === 'sweater') {
    holder.add(makeBox(0.64, 0.46, 0.68, 0x3b82f6, 0, 0.46, 0));
  } else if (outfit.id === 'cape') {
    holder.add(makeBox(0.66, 0.08, 0.82, 0xef4444, 0, 0.72, -0.05));
  }
}

function buildAnimalShelter() {
  const g = new THREE.Group();
  g.position.set(42, 0, -28);

  // Травяная лужайка и уютный павильон приюта
  g.add(makeBox(18, 0.22, 16, 0xd9f99d, 0, 0.11, 0, false));
  g.add(makeBox(18, 5.2, 0.45, 0xdcfce7, 0, 2.6, -7.75));
  g.add(makeBox(0.45, 5.2, 16, 0x86efac, -8.75, 2.6, 0));
  g.add(makeBox(0.45, 5.2, 16, 0x86efac, 8.75, 2.6, 0));
  g.add(makeBox(18.6, 1.0, 2.0, 0x15803d, 0, 5.3, -6.9));

  // Деревянный невысокий заборчик спереди с воротами
  g.add(makeBox(6.2, 1.1, 0.25, 0x92400e, -5.6, 0.65, 7.7));
  g.add(makeBox(6.2, 1.1, 0.25, 0x92400e, 5.6, 0.65, 7.7));

  // Миски с водой и кормом в приюте
  g.add(makeBox(0.7, 0.22, 0.7, 0x38bdf8, -4.5, 0.3, -4.5));
  g.add(makeBox(0.7, 0.22, 0.7, 0xf97316, 4.5, 0.3, -4.5));

  const sign = makeSignSprite('🐾 ПРИЮТ ЖИВОТНЫХ (4)', 'Кошки, собака и черепаха [E]', '#14532d', '#4ade80');
  sign.position.set(0, 7.4, 5.5);
  g.add(sign);

  scene.add(g);

  // Создаём ровно 4 животных в приюте
  for (const pet of state.pets) {
    let mesh;
    if (pet.species === 'cat') mesh = createCatMesh(pet.color);
    else if (pet.species === 'dog') mesh = createDogMesh(pet.color);
    else mesh = createTurtleMesh(pet.color);

    attachOutfitVisual(mesh, pet.species);
    const tag = makeFloatingLabel(`${pet.emoji} ${pet.name}`, '#065f46');
    tag.position.set(0, 1.65, 0);
    mesh.add(tag);

    mesh.position.set(pet.homePos.x, 0.22, pet.homePos.z);
    scene.add(mesh);
    petMeshes[pet.id] = mesh;
  }
}

// ============================================================
// 4. МАГАЗИН МЕБЕЛИ ДЛЯ КОШЕК И ЛЮДЕЙ
// ============================================================
function buildFurnitureShop() {
  const g = new THREE.Group();
  g.position.set(-42, 0, 28);

  g.add(makeBox(18, 0.25, 14, 0xf3e8ff, 0, 0.12, 0, false));
  // Задняя стена (на юге z = +6.75, т.к. вход смотрит на дорогу z = 0)
  g.add(makeBox(18, 6.2, 0.45, 0xe9d5ff, 0, 3.1, 6.75));
  g.add(makeBox(0.45, 6.2, 14, 0xd8b4fe, -8.75, 3.1, 0));
  g.add(makeBox(0.45, 6.2, 14, 0xd8b4fe, 8.75, 3.1, 0));
  g.add(makeBox(18.6, 1.1, 1.8, 0x6d28d9, 0, 6.1, -6.2));

  // Витрина мебели для кошек (слева)
  const demoTree = createCatTreeModel();
  demoTree.position.set(-5.2, 0.25, 2.5);
  g.add(demoTree);

  const demoCatBed = createCatBedModel();
  demoCatBed.position.set(-2.2, 0.25, 2.5);
  g.add(demoCatBed);

  // Витрина мебели для людей (справа)
  const demoSofa = createHumanSofaModel();
  demoSofa.position.set(3.8, 0.25, 3.5);
  demoSofa.rotation.y = Math.PI;
  g.add(demoSofa);

  const demoTable = createHumanTableSetModel();
  demoTable.position.set(3.5, 0.25, -1.2);
  g.add(demoTable);

  const sign = makeSignSprite('🛋️ МАГАЗИН МЕБЕЛИ', 'Для кошек и для людей [E]', '#3b0764', '#c084fc');
  sign.position.set(0, 8.0, -6.2);
  g.add(sign);

  scene.add(g);
}

// ============================================================
// 5. БОЛЬНИЦА ДЛЯ ЖИВОТНЫХ
// ============================================================
function buildAnimalHospital() {
  const g = new THREE.Group();
  g.position.set(42, 0, 28);

  // Стерильный светлый пол клиники
  g.add(makeBox(18, 0.25, 14, 0xf0f9ff, 0, 0.12, 0, false));
  g.add(makeBox(18, 6.4, 0.45, 0xffffff, 0, 3.2, 6.75));
  g.add(makeBox(0.45, 6.4, 14, 0xe0f2fe, -8.75, 3.2, 0));
  g.add(makeBox(0.45, 6.4, 14, 0xe0f2fe, 8.75, 3.2, 0));
  g.add(makeBox(18.6, 1.2, 1.8, 0xdc2626, 0, 6.2, -6.2));

  // Большой красный медицинский крест на фасаде
  g.add(makeBox(2.4, 0.7, 0.3, 0xef4444, 0, 7.6, -6.2));
  g.add(makeBox(0.7, 2.4, 0.3, 0xef4444, 0, 7.6, -6.2));

  // Смотровой стол ветеринара внутри больницы
  g.add(makeBox(3.2, 1.1, 1.6, 0x0284c7, -3.2, 0.8, 2.5));
  g.add(makeBox(3.0, 0.15, 1.4, 0xffffff, -3.2, 1.42, 2.5));

  // Медицинский шкафчик с аптечкой
  g.add(makeBox(2.2, 3.2, 0.9, 0xf8fafc, 4.8, 1.85, 4.8));
  g.add(makeBox(0.8, 0.24, 0.1, 0xef4444, 4.8, 2.4, 4.3));
  g.add(makeBox(0.24, 0.8, 0.1, 0xef4444, 4.8, 2.4, 4.3));

  // Добрый доктор-ветеринар (фигурка)
  const vet = createHumanCharacter(0xffffff, 0x0ea5e9);
  vet.position.set(0.5, 0.25, 2.8);
  vet.rotation.y = Math.PI;
  const vetLabel = makeFloatingLabel('🩺 Ветеринар [E — лечить]', '#dc2626');
  vetLabel.position.set(0, 2.75, 0);
  vet.add(vetLabel);
  g.add(vet);

  const sign = makeSignSprite('🏥 БОЛЬНИЦА ДЛЯ ЖИВОТНЫХ', 'Лечение и витамины 24/7 [E]', '#7f1d1d', '#f87171');
  sign.position.set(0, 9.4, -6.2);
  g.add(sign);

  scene.add(g);
}

// ============================================================
// ИГРОК И УПРАВЛЯЕМАЯ 3D МАШИНА
// ============================================================
function createHumanCharacter(shirtColor = 0x2563eb, pantsColor = 0x1e293b) {
  const g = new THREE.Group();
  // Ноги
  const legL = makeBox(0.28, 0.75, 0.28, pantsColor, -0.18, 0.38, 0);
  const legR = makeBox(0.28, 0.75, 0.28, pantsColor, 0.18, 0.38, 0);
  legL.name = 'legL';
  legR.name = 'legR';
  g.add(legL, legR);
  // Торс
  g.add(makeBox(0.72, 0.85, 0.42, shirtColor, 0, 1.15, 0));
  // Руки
  g.add(makeBox(0.22, 0.72, 0.24, shirtColor, -0.5, 1.12, 0));
  g.add(makeBox(0.22, 0.72, 0.24, shirtColor, 0.5, 1.12, 0));
  // Голова
  g.add(makeBox(0.54, 0.54, 0.54, 0xfde68a, 0, 1.88, 0));
  // Волосы
  g.add(makeBox(0.58, 0.2, 0.58, 0x451a03, 0, 2.18, 0));
  // Глаза
  g.add(makeBox(0.08, 0.08, 0.06, 0x0f172a, -0.12, 1.9, 0.28));
  g.add(makeBox(0.08, 0.08, 0.06, 0x0f172a, 0.12, 1.9, 0.28));
  return g;
}

const player = createHumanCharacter(0xf97316, 0x1e3a8a);
player.position.set(0, 0, -16);
scene.add(player);

const car = new THREE.Group();
const carWheels = [];

function buildCar() {
  // Кузов автомобиля (яркий бирюзово-голубой кабриолет/седан с местом для питомца)
  car.add(makeBox(2.5, 0.75, 4.6, 0x0284c7, 0, 0.68, 0));
  // Кабина со стёклами
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.78, 2.3),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78, roughness: 0.2 })
  );
  cabin.position.set(0, 1.42, -0.15);
  cabin.castShadow = true;
  car.add(cabin);

  // Крыша полоской
  car.add(makeBox(2.2, 0.12, 1.9, 0x0369a1, 0, 1.84, -0.15));

  // Фары спереди и стоп-сигналы сзади
  car.add(makeBox(0.45, 0.24, 0.12, 0xfef08a, -0.78, 0.74, 2.32));
  car.add(makeBox(0.45, 0.24, 0.12, 0xfef08a, 0.78, 0.74, 2.32));
  car.add(makeBox(0.45, 0.22, 0.12, 0xef4444, -0.78, 0.74, -2.32));
  car.add(makeBox(0.45, 0.22, 0.12, 0xef4444, 0.78, 0.74, -2.32));

  // 4 колеса
  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.34, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-1.32, 1.42], [1.32, 1.42], [-1.32, -1.42], [1.32, -1.42]]) {
    const w = new THREE.Mesh(wheelGeo, mat(0x1e293b, { roughness: 0.8 }));
    w.position.set(wx, 0.46, wz);
    w.castShadow = true;
    car.add(w);
    carWheels.push(w);
  }

  const carLabel = makeFloatingLabel('🚗 Машина [F — сесть]', '#0369a1');
  carLabel.name = 'carLabel';
  carLabel.position.set(0, 2.65, 0);
  car.add(carLabel);

  car.position.set(6.5, 0, -13);
  scene.add(car);
}

// Собираем весь 3D-город
buildEnvironment();
buildHotel();
buildKittenClothesShop();
buildAnimalShelter();
buildFurnitureShop();
buildAnimalHospital();
buildCar();

// ============================================================
// УПРАВЛЕНИЕ КАМЕРОЙ И КЛАВИАТУРОЙ
// ============================================================
const keys = {};
let camYaw = 0;
let camPitch = 0.42;
let isDragging = false;
let prevPointer = { x: 0, y: 0 };

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyF') toggleCar();
  if (e.code === 'KeyE') triggerContextAction();
  if (e.code === 'Escape') closeModal();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  prevPointer = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - prevPointer.x;
  const dy = e.clientY - prevPointer.y;
  prevPointer = { x: e.clientX, y: e.clientY };
  camYaw -= dx * 0.006;
  camPitch = Math.max(0.18, Math.min(1.05, camPitch + dy * 0.005));
});

window.addEventListener('pointerup', () => {
  isDragging = false;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Поддержка сенсорного D-pad
document.querySelectorAll('.touch-btn').forEach((btn) => {
  const code = btn.dataset.key;
  const press = (e) => { e.preventDefault(); keys[code] = true; };
  const release = (e) => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
});

document.getElementById('btn-car-toggle').addEventListener('click', toggleCar);
document.getElementById('btn-interact').addEventListener('click', triggerContextAction);
document.getElementById('prompt-action-btn').addEventListener('click', triggerContextAction);

// Кнопки быстрой поездки на машине в шапке и в GPS машины
document.querySelectorAll('[data-drive]').forEach((btn) => {
  btn.addEventListener('click', () => startCarTripTo(btn.dataset.drive));
});
document.querySelectorAll('[data-gps]').forEach((btn) => {
  btn.addEventListener('click', () => startCarTripTo(btn.dataset.gps));
});

// ============================================================
// ЛОГИКА МАШИНЫ И ПОЕЗДОК ПО ГОРОДУ
// ============================================================
function toggleCar() {
  if (!isModalHidden()) return;

  if (state.inCar) {
    state.inCar = false;
    state.autoDriveTarget = null;
    player.visible = true;
    player.position.set(car.position.x - 2.6, 0, car.position.z);
    const lbl = car.getObjectByName('carLabel');
    if (lbl) lbl.visible = true;
    document.getElementById('car-hud').classList.add('hidden');
    showToast('🚶 Вы вышли из машины');
  } else {
    const dist = player.position.distanceTo(car.position);
    if (dist <= 9.5) {
      enterCar();
    } else {
      // Подгоняем машину ближе, чтобы всегда было удобно сесть
      car.position.set(player.position.x + 3.2, 0, player.position.z);
      enterCar();
    }
  }
}

function enterCar() {
  state.inCar = true;
  player.position.copy(car.position);
  player.position.y = 0.35;
  const lbl = car.getObjectByName('carLabel');
  if (lbl) lbl.visible = false;
  document.getElementById('car-hud').classList.remove('hidden');
  showToast('🚗 Вы сели за руль! Можно ехать в больницу, магазин одежды или мебели');
}

function startCarTripTo(placeKey) {
  closeModal();
  const place = PLACES[placeKey];
  if (!place) return;
  if (!state.inCar) {
    // Телепортируем машину к игроку и садимся за руль, чтобы реально поехать по дорогам!
    car.position.set(player.position.x, 0, player.position.z);
    enterCar();
  }
  // Строим маршрут по проспектам города (через главную улицу z = 0)
  const waypoints = [];
  if (Math.abs(car.position.z) > 4) {
    waypoints.push(new THREE.Vector3(car.position.x, 0, 0));
  }
  waypoints.push(new THREE.Vector3(place.driveSpot.x, 0, 0));
  waypoints.push(new THREE.Vector3(place.driveSpot.x, 0, place.driveSpot.z));

  state.autoDriveTarget = {
    placeKey,
    waypoints
  };
  showToast(`🛣️ Едем на машине: ${place.name}`);
}

// ============================================================
// КОНТЕКСТНЫЕ ДЕЙСТВИЯ В ЗДАНИЯХ (КРОВАТЬ, ТУМБОЧКА, МАГАЗИНЫ, ПРИЮТ, БОЛЬНИЦА)
// ============================================================
let currentInteract = null;

function detectNearbyInteraction() {
  const actorPos = state.inCar ? car.position : player.position;

  // Проверяем кровать в отеле (-4.2, -32.4)
  if (!state.inCar && Math.hypot(actorPos.x - (-4.2), actorPos.z - (-32.4)) < 3.6) {
    return { type: 'bed', label: '🛏️ Лечь отдохнуть на кровати в Отеле' };
  }
  // Проверяем тумбочку в отеле (-1.3, -33.6)
  if (!state.inCar && Math.hypot(actorPos.x - (-1.3), actorPos.z - (-33.6)) < 3.2) {
    return { type: 'nightstand', label: '🗄️ Тумбочка: переключить ночник / посмотреть вещи' };
  }

  // Проверяем здания
  for (const key of Object.keys(PLACES)) {
    const p = PLACES[key];
    const dDoor = Math.hypot(actorPos.x - p.door.x, actorPos.z - p.door.z);
    const dCenter = Math.hypot(actorPos.x - p.center.x, actorPos.z - p.center.z);
    if (dDoor < 8.5 || dCenter < 9.5) {
      return { type: key, label: `Открыть: ${p.name}` };
    }
  }

  // Если рядом машина и мы пешком
  if (!state.inCar && player.position.distanceTo(car.position) < 5.5) {
    return { type: 'car', label: '🚗 Сесть в машину (поехать в больницу / магазины)' };
  }

  return null;
}

function triggerContextAction() {
  if (!currentInteract) return;
  if (currentInteract.type === 'car') {
    enterCar();
    return;
  }
  if (currentInteract.type === 'bed') {
    sleepInHotelBed();
    return;
  }
  if (currentInteract.type === 'nightstand') {
    toggleNightstandLamp();
    return;
  }
  openPlaceModal(currentInteract.type);
}

function sleepInHotelBed() {
  state.coins += 25;
  const activePet = getActivePet();
  if (activePet) {
    activePet.health = Math.min(100, activePet.health + 15);
  }
  player.position.set(-4.2, 0.65, -32.4);
  updateHudStats();
  showToast('😴 Вы сладко отдохнули на кровати в отеле! (+25 🪙 бонус уюта)');
}

function toggleNightstandLamp() {
  state.nightLampOn = !state.nightLampOn;
  if (nightLampLight && nightLampShadeMesh) {
    nightLampLight.intensity = state.nightLampOn ? 2.4 : 0;
    nightLampShadeMesh.material.emissiveIntensity = state.nightLampOn ? 0.95 : 0.05;
  }
  showToast(state.nightLampOn ? '💡 Лампа на тумбочке включена' : '🌙 Лампа на тумбочке выключена');
}

// ============================================================
// МОДАЛЬНЫЕ ОКНА: ОТЕЛЬ, ОДЕЖДА КОТЯТ, ПРИЮТ, МЕБЕЛЬ, БОЛЬНИЦА
// ============================================================
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalBody = document.getElementById('modal-body');
document.getElementById('modal-close').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function isModalHidden() {
  return modalBackdrop.classList.contains('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
}

function openPlaceModal(placeKey) {
  modalBody.innerHTML = '';
  modalBackdrop.classList.remove('hidden');

  if (placeKey === 'hotel') renderHotelModal();
  else if (placeKey === 'clothes') renderClothesModal();
  else if (placeKey === 'shelter') renderShelterModal();
  else if (placeKey === 'furniture') renderFurnitureModal();
  else if (placeKey === 'hospital') renderHospitalModal();
}

function renderHotelModal() {
  modalTitle.textContent = '🏨 Отель «Уютный Хвостик»';
  modalSubtitle.textContent = 'Ваш номер с кроватью, тумбочкой и купленной мебелью для кошек и людей';

  const cards = [
    {
      emoji: '🛏️',
      badge: 'В номере',
      title: 'Мягкая кровать',
      desc: 'Отдохните после прогулки вместе с питомцем и получите бонус настроения (+25 🪙).',
      btnText: 'Отдохнуть на кровати',
      onClick: () => { sleepInHotelBed(); closeModal(); }
    },
    {
      emoji: '🗄️',
      badge: state.nightLampOn ? 'Ночник включён' : 'Ночник выключен',
      title: 'Прикроватная тумбочка',
      desc: 'Деревянная тумбочка с ящиками и тёплой настольной лампой возле кровати.',
      btnText: state.nightLampOn ? 'Выключить лампу' : 'Включить лампу',
      onClick: () => { toggleNightstandLamp(); renderHotelModal(); }
    },
    {
      emoji: '🛋️',
      badge: `Установлено мебели: ${state.ownedFurniture.size} / ${FURNITURE_CATALOG.length}`,
      title: 'Мебель номера',
      desc: state.ownedFurniture.size > 0
        ? 'Вся купленная мебель для кошек и людей уже расставлена в вашем 3D-отеле!'
        : 'Съездите на машине в Магазин мебели, чтобы обставить отель мебелью для кошек и людей.',
      btnText: 'Поехать в магазин мебели 🚗',
      secondary: true,
      onClick: () => startCarTripTo('furniture')
    }
  ];

  for (const c of cards) {
    modalBody.appendChild(makeCardElement(c));
  }
}

function renderClothesModal() {
  modalTitle.textContent = '👗 Магазин одежды для котят';
  modalSubtitle.textContent = 'Наряжайте котят и питомцев в милые костюмчики и аксессуары!';

  for (const item of KITTEN_OUTFITS) {
    const owned = state.ownedOutfits.has(item.id);
    const equipped = state.equippedOutfit === item.id;

    let btnText = `Купить за ${item.price} 🪙`;
    if (owned && equipped) btnText = 'Снять наряд ✓';
    else if (owned) btnText = 'Надеть на котёнка';

    modalBody.appendChild(makeCardElement({
      emoji: item.emoji,
      badge: owned ? 'Куплено' : `Цена: ${item.price} 🪙`,
      title: item.name,
      desc: item.desc,
      btnText,
      owned,
      onClick: () => {
        if (!owned) {
          if (state.coins < item.price) {
            showToast('🪙 Недостаточно монет! Отдохните в отеле, чтобы получить бонус.');
            return;
          }
          state.coins -= item.price;
          state.ownedOutfits.add(item.id);
          state.equippedOutfit = item.id;
          showToast(`🎀 Куплено и надето: ${item.name}!`);
        } else {
          state.equippedOutfit = equipped ? null : item.id;
          showToast(state.equippedOutfit ? `✨ Наряд надет: ${item.name}` : 'Наряд снят');
        }
        state.pets.forEach(refreshPetOutfitVisual);
        updateHudStats();
        renderClothesModal();
      }
    }));
  }
}

function renderShelterModal() {
  modalTitle.textContent = '🐾 Приют для животных (4 питомца)';
  modalSubtitle.textContent = 'В приюте живут 4 животных: кошки, собака и черепаха. Выберите друга!';

  for (const pet of state.pets) {
    const isCompanion = state.activePetId === pet.id;
    modalBody.appendChild(makeCardElement({
      emoji: pet.emoji,
      badge: `${pet.typeLabel} · 💚 ${pet.health}%`,
      title: pet.name,
      desc: isCompanion
        ? `${pet.name} сейчас гуляет и ездит в машине вместе с вами!`
        : `Возьмите ${pet.name} с собой на прогулку, в отель или свозите на машине в больницу.`,
      btnText: isCompanion ? 'Вернуть отдохнуть в приют' : `Взять с собой (${pet.name})`,
      owned: isCompanion,
      onClick: () => {
        if (isCompanion) {
          state.activePetId = null;
          petMeshes[pet.id].position.set(pet.homePos.x, 0.22, pet.homePos.z);
          showToast(`🐾 ${pet.name} отдыхает в приюте`);
        } else {
          // Если другой питомец был с нами — возвращаем его на лужайку приюта
          if (state.activePetId) {
            const prev = getActivePet();
            if (prev) petMeshes[prev.id].position.set(prev.homePos.x, 0.22, prev.homePos.z);
          }
          pet.adopted = true;
          state.activePetId = pet.id;
          showToast(`🎉 Теперь ${pet.name} (${pet.typeLabel}) следует за вами!`);
        }
        state.pets.forEach(refreshPetOutfitVisual);
        updateHudStats();
        renderShelterModal();
      }
    }));
  }
}

function renderFurnitureModal() {
  modalTitle.textContent = '🛋️ Магазин мебели для кошек и людей';
  modalSubtitle.textContent = 'Покупайте мебель — она сразу появляется в вашем 3D-Отеле!';

  for (const item of FURNITURE_CATALOG) {
    const owned = state.ownedFurniture.has(item.id);
    modalBody.appendChild(makeCardElement({
      emoji: item.emoji,
      badge: `${item.category} · ${owned ? 'Стоит в Отеле' : item.price + ' 🪙'}`,
      title: item.name,
      desc: item.desc,
      btnText: owned ? 'Установлено в Отеле ✓' : `Купить за ${item.price} 🪙`,
      owned,
      onClick: () => {
        if (owned) {
          showToast('🏨 Эта мебель уже стоит в вашем Отеле!');
          return;
        }
        if (state.coins < item.price) {
          showToast('🪙 Не хватает монеток! Поспите в отеле для бонуса +25 🪙');
          return;
        }
        state.coins -= item.price;
        state.ownedFurniture.add(item.id);
        if (hotelFurnitureMeshes[item.id]) {
          hotelFurnitureMeshes[item.id].visible = true;
        }
        updateHudStats();
        showToast(`🛋️ «${item.name}» доставлена в ваш Отель!`);
        renderFurnitureModal();
      }
    }));
  }
}

function renderHospitalModal() {
  modalTitle.textContent = '🏥 Больница для животных';
  modalSubtitle.textContent = 'Ветеринарный осмотр, витамины и полное лечение для кошек, собак и черепах';

  const activePet = getActivePet();

  modalBody.appendChild(makeCardElement({
    emoji: '🩺',
    badge: activePet ? `Пациент: ${activePet.name} (💚 ${activePet.health}%)` : 'Нужен питомец рядом',
    title: 'Полный осмотр и лечение питомца',
    desc: activePet
      ? `Вылечить ${activePet.name} до 100% здоровья и дать вкусные витамины (бесплатно по полису КотоГорода!).`
      : 'Сначала возьмите кошку, собаку или черепаху в Приюте и привезите сюда на машине!',
    btnText: activePet ? `Вылечить ${activePet.name} до 100% 💚` : 'Поехать в Приют за животным 🚗',
    owned: activePet && activePet.health === 100,
    onClick: () => {
      if (!activePet) {
        startCarTripTo('shelter');
        return;
      }
      activePet.health = 100;
      state.coins += 20;
      updateHudStats();
      showToast(`💚 ${activePet.name} полностью здоров (100%)! Бонус заботы +20 🪙`);
      renderHospitalModal();
    }
  }));

  modalBody.appendChild(makeCardElement({
    emoji: '💊',
    badge: 'Для всех 4 животных приюта',
    title: 'Витаминный комплекс для всех животных',
    desc: 'Восстановить здоровье сразу всем 4 животным (кошкам, собаке и черепахе) до 100%!',
    btnText: 'Вылечить всех животных (30 🪙)',
    onClick: () => {
      if (state.coins < 30) {
        showToast('🪙 Нужно 30 монеток!');
        return;
      }
      state.coins -= 30;
      state.pets.forEach(p => { p.health = 100; });
      updateHudStats();
      showToast('🏥 Все 4 животных полностью здоровы и счастливы!');
      renderHospitalModal();
    }
  }));
}

function makeCardElement({ emoji, badge, title, desc, btnText, owned, secondary, onClick }) {
  const div = document.createElement('div');
  div.className = 'item-card';
  div.innerHTML = `
    <div>
      <div class="item-emoji">${emoji}</div>
      <span class="item-badge">${badge}</span>
      <div class="item-title" style="margin-top:6px;">${title}</div>
      <p class="item-desc" style="margin-top:4px;">${desc}</p>
    </div>
    <button class="item-btn ${owned ? 'owned' : ''} ${secondary ? 'secondary' : ''}">${btnText}</button>
  `;
  div.querySelector('button').addEventListener('click', onClick);
  return div;
}

// ============================================================
// HUD, УВЕДОМЛЕНИЯ И МИНИ-КАРТА
// ============================================================
function getActivePet() {
  return state.pets.find(p => p.id === state.activePetId) || null;
}

function updateHudStats() {
  document.getElementById('coins-value').textContent = state.coins;
  const pet = getActivePet();
  if (pet) {
    document.getElementById('pet-icon').textContent = pet.emoji;
    document.getElementById('pet-name').textContent = pet.name;
    document.getElementById('pet-health').textContent = `${pet.health}%`;
  } else {
    document.getElementById('pet-icon').textContent = '🐾';
    document.getElementById('pet-name').textContent = 'Нет питомца (Приют)';
    document.getElementById('pet-health').textContent = '—';
  }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

const minimapCtx = document.getElementById('minimap').getContext('2d');

function drawMinimap() {
  const w = 168;
  const h = 168;
  minimapCtx.clearRect(0, 0, w, h);

  // Фон травы
  minimapCtx.fillStyle = '#bef264';
  minimapCtx.fillRect(0, 0, w, h);

  const toMap = (x, z) => ({
    mx: w / 2 + (x / 72) * (w / 2),
    mz: h / 2 + (z / 54) * (h / 2)
  });

  // Дороги
  minimapCtx.fillStyle = '#475569';
  minimapCtx.fillRect(8, h / 2 - 6, w - 16, 12);
  minimapCtx.fillRect(w / 2 - 5, h / 2 - 22, 10, 56);

  // Здания
  for (const key of Object.keys(PLACES)) {
    const p = PLACES[key];
    const { mx, mz } = toMap(p.center.x, p.center.z);
    minimapCtx.fillStyle = p.color;
    minimapCtx.beginPath();
    minimapCtx.roundRect(mx - 13, mz - 10, 26, 20, 5);
    minimapCtx.fill();
  }

  // Машина
  const cm = toMap(car.position.x, car.position.z);
  minimapCtx.fillStyle = '#0284c7';
  minimapCtx.fillRect(cm.mx - 4, cm.mz - 4, 8, 8);

  // Игрок
  const actor = state.inCar ? car.position : player.position;
  const pm = toMap(actor.x, actor.z);
  minimapCtx.fillStyle = '#ffffff';
  minimapCtx.beginPath();
  minimapCtx.arc(pm.mx, pm.mz, 5.5, 0, Math.PI * 2);
  minimapCtx.fill();
  minimapCtx.strokeStyle = '#0f172a';
  minimapCtx.lineWidth = 2;
  minimapCtx.stroke();
}

// ============================================================
// ГЛАВНЫЙ ИГРОВОЙ ЦИКЛ (ФИЗИКА ДВИЖЕНИЯ, МАШИНА, ПИТОМЦЫ)
// ============================================================
const clock = new THREE.Clock();

function clampBounds(pos) {
  pos.x = Math.max(-68, Math.min(68, pos.x));
  pos.z = Math.max(-42, Math.min(48, pos.z));
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const forwardInput = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
  const turnInput = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

  if (isModalHidden()) {
    if (state.inCar) {
      // Если игрок нажал ручное управление — отменяем автопилот
      if (forwardInput !== 0 || turnInput !== 0) {
        state.autoDriveTarget = null;
      }

      if (state.autoDriveTarget && state.autoDriveTarget.waypoints.length > 0) {
        const targetPt = state.autoDriveTarget.waypoints[0];
        const dx = targetPt.x - car.position.x;
        const dz = targetPt.z - car.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 1.2) {
          state.autoDriveTarget.waypoints.shift();
          if (state.autoDriveTarget.waypoints.length === 0) {
            const arrivedPlaceKey = state.autoDriveTarget.placeKey;
            state.autoDriveTarget = null;
            showToast(`✅ Вы приехали: ${PLACES[arrivedPlaceKey].name}!`);
            openPlaceModal(arrivedPlaceKey);
          }
        } else {
          const desiredAngle = Math.atan2(dx, dz);
          car.rotation.y = desiredAngle;
          const driveSpeed = 24;
          car.position.x += (dx / dist) * driveSpeed * dt;
          car.position.z += (dz / dist) * driveSpeed * dt;
          carWheels.forEach(w => { w.rotation.x += driveSpeed * dt * 0.8; });
        }
      } else {
        // Ручное вождение 3D машины
        const carSpeed = 20;
        if (forwardInput !== 0) {
          car.rotation.y += turnInput * 2.3 * dt * Math.sign(forwardInput);
          car.position.x += Math.sin(car.rotation.y) * forwardInput * carSpeed * dt;
          car.position.z += Math.cos(car.rotation.y) * forwardInput * carSpeed * dt;
          carWheels.forEach(w => { w.rotation.x += forwardInput * carSpeed * dt * 0.8; });
        } else if (turnInput !== 0) {
          car.rotation.y += turnInput * 1.6 * dt;
        }
      }

      clampBounds(car.position);
      player.position.set(car.position.x, 0.35, car.position.z);
      player.rotation.y = car.rotation.y;
    } else {
      // Пешее движение персонажа относительно угла камеры
      const moveX = -turnInput;
      const moveZ = -forwardInput;
      if (moveX !== 0 || moveZ !== 0) {
        const len = Math.hypot(moveX, moveZ);
        const nx = moveX / len;
        const nz = moveZ / len;

        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        const worldDX = nx * cosY + nz * sinY;
        const worldDZ = -nx * sinY + nz * cosY;

        const walkSpeed = 10.5;
        player.position.x += worldDX * walkSpeed * dt;
        player.position.z += worldDZ * walkSpeed * dt;
        player.position.y = 0;
        player.rotation.y = Math.atan2(worldDX, worldDZ);
        clampBounds(player.position);

        // Анимация шага ног
        const legL = player.getObjectByName('legL');
        const legR = player.getObjectByName('legR');
        if (legL && legR) {
          legL.rotation.x = Math.sin(elapsed * 12) * 0.55;
          legR.rotation.x = -Math.sin(elapsed * 12) * 0.55;
        }
      }
    }
  }

  // Движение питомцев (активный питомец бежит за игроком или сидит на пассажирском месте машины!)
  for (const pet of state.pets) {
    const mesh = petMeshes[pet.id];
    if (!mesh) continue;

    if (state.activePetId === pet.id) {
      if (state.inCar) {
        // Питомец едет вместе с нами в машине!
        mesh.position.set(
          car.position.x + Math.cos(car.rotation.y) * 0.45,
          1.05,
          car.position.z - Math.sin(car.rotation.y) * 0.45
        );
        mesh.rotation.y = car.rotation.y;
      } else {
        // Бежит рядом за хозяином
        const targetX = player.position.x - Math.sin(player.rotation.y) * 1.9;
        const targetZ = player.position.z - Math.cos(player.rotation.y) * 1.9;
        const dx = targetX - mesh.position.x;
        const dz = targetZ - mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.35) {
          mesh.position.x += dx * Math.min(1, 6 * dt);
          mesh.position.z += dz * Math.min(1, 6 * dt);
          mesh.rotation.y = Math.atan2(dx, dz);
          mesh.position.y = 0.22 + Math.abs(Math.sin(elapsed * 10)) * 0.14;
        } else {
          mesh.position.y = 0.22;
        }
      }
    } else {
      // Спокойное покачивание животных в приюте
      mesh.position.y = 0.22 + Math.abs(Math.sin(elapsed * 2.5 + pet.homePos.x)) * 0.05;
    }
  }

  // Плавное следование 3D-камеры за игроком или машиной
  const target = state.inCar ? car.position : player.position;
  const camDist = state.inCar ? 17.5 : 13.5;
  const desiredCamX = target.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
  const desiredCamY = target.y + Math.sin(camPitch) * camDist + 2.2;
  const desiredCamZ = target.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;

  camera.position.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), 0.14);
  camera.lookAt(target.x, target.y + 1.6, target.z);

  // Обновление подсказки взаимодействия и текущей локации
  currentInteract = detectNearbyInteraction();
  const banner = document.getElementById('prompt-banner');
  if (currentInteract && isModalHidden()) {
    banner.classList.remove('hidden');
    document.getElementById('prompt-text').textContent = currentInteract.label;
    const nearPlace = PLACES[currentInteract.type];
    document.getElementById('location-label').textContent = nearPlace
      ? nearPlace.name
      : (state.inCar ? 'В машине на улице' : 'Отель «Уютный Хвостик»');
  } else {
    banner.classList.add('hidden');
    document.getElementById('location-label').textContent = state.inCar
      ? '🚗 В поездке по городу'
      : '🌳 Прогулка по КотоГороду';
  }

  drawMinimap();
  renderer.render(scene, camera);
}

updateHudStats();
showToast('Добро пожаловать в КотоГород 3D! Рядом Отель с кроватью и тумбочкой и ваша машина 🚗');
animate();
