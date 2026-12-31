// World: 3D winter city, multiplayer, missions
let scene, camera, renderer, socket, interior, kevin, entities = [], snowParticles, worldBounds = 50;

function startWorld() {
  if (window.worldStarted) return;
  window.worldStarted = true;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a2a40);
  scene.fog = new THREE.Fog(0x1a2a40, 30, 80);

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 8, 15);

  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  // Lights
  const amb = new THREE.AmbientLight(0x88aacc, 0.6);
  scene.add(amb);
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(10, 20, 10);
  scene.add(dir);

  // Ground (snowy)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshLambertMaterial({ color: 0xe8f0f8 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Boundary walls (invisible-ish)
  const wallMat = new THREE.MeshLambertMaterial({ color: 0x334455, transparent: true, opacity: 0.3 });
  [[0,0,50,2,100], [0,0,-50,2,100], [50,0,0,100,2], [-50,0,0,100,2]].forEach(([x,y,z,w,d]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 4, d), wallMat);
    wall.position.set(x, 2, z);
    scene.add(wall);
  });

  // Center tree
  const tree = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 8), new THREE.MeshLambertMaterial({ color: 0x0a5a20 }));
  tree.position.set(0, 3, 0);
  scene.add(tree);
  const star = new THREE.Mesh(new THREE.SphereGeometry(0.3), new THREE.MeshBasicMaterial({ color: 0xffdd00 }));
  star.position.set(0, 6.2, 0);
  scene.add(star);

  // Wish wall
  const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.3), new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
  wall.position.set(-12, 2, 5);
  scene.add(wall);

  // Houses (gift distribution)
  for (let i = 0; i < 4; i++) {
    const house = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), new THREE.MeshLambertMaterial({ color: 0x6b5a4a }));
    house.position.set(15 + (i%2)*12, 1.5, -10 + Math.floor(i/2)*15);
    scene.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2, 4), new THREE.MeshLambertMaterial({ color: 0x4a3a2a }));
    roof.position.set(house.position.x, 4, house.position.z);
    scene.add(roof);
  }

  // Junior IT building
  const itBuilding = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 8), new THREE.MeshLambertMaterial({ color: 0x2a4a6a }));
  itBuilding.position.set(0, 3, -18);
  scene.add(itBuilding);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 0.2), new THREE.MeshBasicMaterial({ color: 0xff6600 }));
  sign.position.set(0, 5.5, -13.8);
  scene.add(sign);

  // Snow particles
  const snowGeo = new THREE.BufferGeometry();
  const snowCount = 2000;
  const positions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    positions[i*3] = (Math.random() - 0.5) * 100;
    positions[i*3+1] = Math.random() * 30;
    positions[i*3+2] = (Math.random() - 0.5) * 100;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  snowParticles = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.15 }));
  scene.add(snowParticles);

  // Entities
  kevin = new Entity(scene, 'kevin', 0, 8);
  entities.push(kevin);
  for (let i = 0; i < 8; i++) entities.push(new Entity(scene, 'npc-kid', (Math.random()-0.5)*40, (Math.random()-0.5)*40));
  for (let i = 0; i < 4; i++) entities.push(new Entity(scene, 'npc-elder', (Math.random()-0.5)*40, (Math.random()-0.5)*40));
  for (let i = 0; i < 6; i++) entities.push(new Entity(scene, 'car', (Math.random()-0.5)*60, (Math.random()-0.5)*60));

  interior = new Interior(scene);

  // Socket
  socket = io();
  window.socket = socket;
  socket.on('connect', () => console.log('Connected'));
  socket.on('init', (data) => { /* sync players */ });
  socket.on('playerJoined', (p) => { /* add remote */ });
  socket.on('playerMoved', (d) => { /* update remote */ });
  socket.on('playerLeft', (id) => { /* remove */ });
  socket.on('firework', (fw) => spawnFirework(fw.x, fw.z));
  socket.on('newWish', (w) => addWishToWall(w.text));

  // Controls
  const keys = {};
  window.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
  window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

  document.getElementById('enter-building').onclick = () => {
    if (interior.active) interior.exit(); else interior.enter();
  };

  function animate() {
    requestAnimationFrame(animate);
    // Move Kevin
    let dx = 0, dz = 0;
    if (keys['w'] || keys['arrowup']) dz = -0.15;
    if (keys['s'] || keys['arrowdown']) dz = 0.15;
    if (keys['a'] || keys['arrowleft']) dx = -0.15;
    if (keys['d'] || keys['arrowright']) dx = 0.15;
    kevin.mesh.position.x = Math.max(-45, Math.min(45, kevin.mesh.position.x + dx));
    kevin.mesh.position.z = Math.max(-45, Math.min(45, kevin.mesh.position.z + dz));
    if (dx || dz) {
      kevin.mesh.lookAt(kevin.mesh.position.x + dx, 0.5, kevin.mesh.position.z + dz);
      if (socket) socket.emit('move', { x: kevin.mesh.position.x, z: kevin.mesh.position.z, rot: kevin.mesh.rotation.y });
    }

    // Camera follow
    camera.position.x = kevin.mesh.position.x;
    camera.position.z = kevin.mesh.position.z + 12;
    camera.lookAt(kevin.mesh.position);

    entities.forEach(e => e.update());

    // Snow
    if (snowParticles) {
      const pos = snowParticles.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i+1] -= 0.05;
        if (pos[i+1] < 0) pos[i+1] = 30;
      }
      snowParticles.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
    updateMinimap();
  }
  animate();

  window.world = {
    setSnow: (on) => { if (snowParticles) snowParticles.visible = on; },
    useItem: (item) => {
      if (item === 'firework') {
        spawnFirework(kevin.mesh.position.x, kevin.mesh.position.z);
        if (socket) socket.emit('firework', { x: kevin.mesh.position.x, z: kevin.mesh.position.z });
      } else if (item === 'snowball') {
        // simple throw visual
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshLambertMaterial({ color: 0xffffff }));
        ball.position.copy(kevin.mesh.position);
        scene.add(ball);
        setTimeout(() => scene.remove(ball), 1500);
      } else if (item === 'gift') {
        alert('Sovg‘a tarqatildi! Missiya bajarildi.');
      }
    }
  };
}

function spawnFirework(x, z) {
  const colors = [0xff0000, 0x00ff00, 0xffff00, 0x00ffff, 0xff00ff];
  for (let i = 0; i < 20; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.08), new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
    p.position.set(x + (Math.random()-0.5)*2, 5 + Math.random()*3, z + (Math.random()-0.5)*2);
    scene.add(p);
    setTimeout(() => scene.remove(p), 800);
  }
}

function addWishToWall(text) {
  // Simple floating text would require TextGeometry; for now log + visual marker
  console.log('New wish:', text);
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.05), new THREE.MeshBasicMaterial({ color: 0xffdd88 }));
  marker.position.set(-12 + (Math.random()-0.5)*6, 2 + Math.random()*2, 5.2);
  scene.add(marker);
}

function updateMinimap() {
  const mm = document.getElementById('minimap');
  if (!mm || !kevin) return;
  mm.innerHTML = `<div style="position:relative;width:100%;height:100%;">
    <div style="position:absolute;left:${50 + kevin.mesh.position.x/1.8}%;top:${50 + kevin.mesh.position.z/1.8}%;width:8px;height:8px;background:red;border-radius:50%;transform:translate(-50%,-50%)"></div>
  </div>`;
}

window.startWorld = startWorld;
