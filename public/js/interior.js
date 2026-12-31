// Interior: Junior IT building
class Interior {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);
    this.build();
  }

  build() {
    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 15), new THREE.MeshLambertMaterial({ color: 0x3a4a5a }));
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);

    // Desks & computers (simple)
    for (let i = 0; i < 6; i++) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.7, 0.8), new THREE.MeshLambertMaterial({ color: 0x8b7355 }));
      desk.position.set(-6 + i * 2.2, 0.35, -3);
      this.group.add(desk);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.05), new THREE.MeshBasicMaterial({ color: 0x2244aa }));
      screen.position.set(-6 + i * 2.2, 1.1, -2.7);
      this.group.add(screen);
    }

    // Mentors (simple standing figures with badge style)
    for (let i = 0; i < 3; i++) {
      const mentor = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.3), new THREE.MeshLambertMaterial({ color: 0x2a5a8a }));
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22), new THREE.MeshLambertMaterial({ color: 0xffdbac }));
      head.position.y = 0.85;
      // Badge
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.02), new THREE.MeshBasicMaterial({ color: 0xffd700 }));
      badge.position.set(0.15, 0.4, 0.16);
      mentor.add(body, head, badge);
      mentor.position.set(-4 + i * 4, 0.6, 3);
      this.group.add(mentor);
    }
  }

  enter() {
    this.group.visible = true;
    this.active = true;
  }

  exit() {
    this.group.visible = false;
    this.active = false;
  }
}

window.Interior = Interior;
