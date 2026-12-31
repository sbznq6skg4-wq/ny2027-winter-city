let scene, camera, renderer, socket, kevin, snowParticles;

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

  scene.add(new THREE.AmbientLight(0x88aacc, 0.6));
  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(10, 20, 10);
  scene.add(dir);

  // Qorli yer
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshLambertMaterial({ color: 0xe8f0f8 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Arca
  const tree = new THREE.Mesh(
    new THREE.ConeGeometry(2, 6, 8),
    new THREE.MeshLambertMaterial({ color: 0x0a5a20 })
  );
  tree.position.set(0, 3, 0);
  scene.add(tree);

  // Kevin
  kevin = new Entity(scene, 'kevin', 0, 8);

  // Qor
  const snowGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(6000);
  for (let i = 0; i < 2000; i++) {
    pos[i*3] = (Math.random()-0.5)*100;
    pos[i*3+1] = Math.random()*30;
    pos[i*3+2] = (Math.random()-0.5)*100;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snowParticles = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.15 }));
  scene.add(snowParticles);

  socket = io();
  window.socket = socket;

  const keys = {};
  window.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
  window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

  function animate() {
    requestAnimationFrame(animate);
    let dx = 0, dz = 0;
    if (keys['w'] || keys['arrowup']) dz = -0.15;
    if (keys['s'] || keys['arrowdown']) dz = 0.15;
    if (keys['a'] || keys['arrowleft']) dx = -0.15;
    if (keys['d'] || keys['arrowright']) dx = 0.15;

    kevin.mesh.position.x = Math.max(-45, Math.min(45, kevin.mesh.position.x + dx));
    kevin.mesh.position.z = Math.max(-45, Math.min(45, kevin.mesh.position.z + dz));

    if (dx || dz && socket) {
      socket.emit('move', { x: kevin.mesh.position.x, z: kevin.mesh.position.z });
    }

    camera.position.x = kevin.mesh.position.x;
    camera.position.z = kevin.mesh.position.z + 12;
    camera.lookAt(kevin.mesh.position);

    // Qor tushishi
    const arr = snowParticles.geometry.attributes.position.array;
    for (let i = 1; i < arr.length; i += 3) {
      arr[i] -= 0.05;
      if (arr[i] < 0) arr[i] = 30;
    }
    snowParticles.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();

  window.world = {
    setSnow: (on) => snowParticles.visible = on,
    useItem: (item) => {
      if (item === 'firework') {
        spawnFirework(kevin.mesh.position.x, kevin.mesh.position.z);
        socket.emit('firework', { x: kevin.mesh.position.x, z: kevin.mesh.position.z });
      }
    }
  };
}

function spawnFirework(x, z) {
  const colors = [0xff0000, 0x00ff00, 0xffff00];
  for (let i = 0; i < 15; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.08),
      new THREE.MeshBasicMaterial({ color: colors[i % 3] })
    );
    p.position.set(x + (Math.random()-0.5)*2, 4 + Math.random()*2, z + (Math.random()-0.5)*2);
    scene.add(p);
    setTimeout(() => scene.remove(p), 800);
  }
}

window.startWorld = startWorld;
