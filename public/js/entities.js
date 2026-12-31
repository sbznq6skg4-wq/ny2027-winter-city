// Entities: Kevin, NPCs, Cars
class Entity {
  constructor(scene, type, x, z) {
    this.scene = scene;
    this.type = type;
    this.mesh = this.createMesh();
    this.mesh.position.set(x, 0.5, z);
    scene.add(this.mesh);
    this.speed = 0.02 + Math.random() * 0.03;
    this.dir = Math.random() * Math.PI * 2;
  }

  createMesh() {
    const group = new THREE.Group();
    if (this.type === 'kevin') {
      // Red sweater boy (simple)
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.3), new THREE.MeshLambertMaterial({ color: 0xc41e3a }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.25), new THREE.MeshLambertMaterial({ color: 0xffdbac }));
      head.position.y = 0.75;
      group.add(body, head);
    } else if (this.type === 'npc-kid') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.25), new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2), new THREE.MeshLambertMaterial({ color: 0xffdbac }));
      head.position.y = 0.6;
      group.add(body, head);
    } else if (this.type === 'npc-elder') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.3), new THREE.MeshLambertMaterial({ color: 0x4a3728 }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22), new THREE.MeshLambertMaterial({ color: 0xd2b48c }));
      head.position.y = 0.8;
      group.add(body, head);
    } else if (this.type === 'car') {
      const colors = [0xffffff, 0xcccccc, 0x888888, 0x333333];
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.9), new THREE.MeshLambertMaterial({ color: colors[Math.floor(Math.random()*colors.length)] }));
      // Headlights
      const light1 = new THREE.Mesh(new THREE.SphereGeometry(0.08), new THREE.MeshBasicMaterial({ color: 0xffffaa }));
      const light2 = light1.clone();
      light1.position.set(0.7, 0.1, 0.35);
      light2.position.set(0.7, 0.1, -0.35);
      group.add(body, light1, light2);
    }
    return group;
  }

  update() {
    if (this.type === 'npc-kid' || this.type === 'npc-elder') {
      this.mesh.position.x += Math.sin(this.dir) * this.speed;
      this.mesh.position.z += Math.cos(this.dir) * this.speed;
      if (Math.random() < 0.01) this.dir += (Math.random() - 0.5) * 0.5;
      // Bound
      if (Math.abs(this.mesh.position.x) > 40) this.dir = Math.PI - this.dir;
      if (Math.abs(this.mesh.position.z) > 40) this.dir = -this.dir;
    }
    if (this.type === 'car') {
      this.mesh.position.x += Math.sin(this.dir) * 0.08;
      this.mesh.position.z += Math.cos(this.dir) * 0.08;
      if (Math.abs(this.mesh.position.x) > 45 || Math.abs(this.mesh.position.z) > 45) {
        this.mesh.position.set((Math.random()-0.5)*60, 0.3, (Math.random()-0.5)*60);
        this.dir = Math.random() * Math.PI * 2;
      }
    }
  }
}

window.Entity = Entity;
