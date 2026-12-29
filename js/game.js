(() => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x60a5fa);
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.003);

  const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 800);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.95));
  const sun = new THREE.DirectionalLight(0xfff7ed, 1.2);
  sun.position.set(70, 120, 60);
  sun.castShadow = true;
  scene.add(sun);

  const colliders = WorldBuilder.build(scene);

  const player = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.8, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })
  );
  player.position.set(0, 0.9, 12);
  player.castShadow = true;
  scene.add(player);

  const vehicles = [];
  let activeVehicle = null;
  let cash = 24500;
  const keys = {};
  let yaw = 0, pVy = 0;

  function spawnVehicle(type) {
    const base = activeVehicle ? activeVehicle.mesh.position : player.position;
    const v = VehicleFactory.create(type, new THREE.Vector3(base.x + 3, 0, base.z - 4));
    scene.add(v.mesh);
    vehicles.push(v);
  }

  spawnVehicle('bike');
  spawnVehicle('car');

  function resetPlayer() {
    player.position.set(0, 0.9, 12);
    pVy = 0;
    activeVehicle = null;
    player.visible = true;
    document.getElementById('mode').textContent = 'Foot';
  }

  function toggleEnter() {
    if (activeVehicle) {
      player.position.set(activeVehicle.mesh.position.x + 2.5, 0.9, activeVehicle.mesh.position.z);
      player.visible = true;
      activeVehicle = null;
      document.getElementById('mode').textContent = 'Foot';
      return;
    }
    const near = vehicles.find(v => v.mesh.position.distanceTo(player.position) < 6);
    if (near) {
      activeVehicle = near;
      player.visible = false;
      document.getElementById('mode').textContent = near.type.toUpperCase();
    }
  }

  document.querySelectorAll('#cheats button').forEach(btn => {
    btn.onclick = () => {
      const c = btn.dataset.code;
      if (c === '1000') spawnVehicle('bike');
      if (c === '2000') spawnVehicle('car');
      if (c === 'reset') resetPlayer();
    };
  });

  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'f') toggleEnter();
    if (k === 'r') resetPlayer();
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  addEventListener('mousemove', e => {
    if (document.pointerLockElement === renderer.domElement) yaw -= e.movementX * 0.0025;
  });
  renderer.domElement.onclick = () => renderer.domElement.requestPointerLock?.();

  function hitBuilding(x, z) {
    return colliders.some(c => Math.abs(x - c.x) < c.half && Math.abs(z - c.z) < c.half);
  }

  const clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (!activeVehicle) {
      const spd = keys['shift'] ? 16 : 8;
      const dx = (-Math.sin(yaw) * ((keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0)) + Math.cos(yaw) * ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0)));
      const dz = (-Math.cos(yaw) * ((keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0)) - Math.sin(yaw) * ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0)));
      const len = Math.hypot(dx, dz) || 1;
      const nx = player.position.x + (dx / len) * spd * dt;
      const nz = player.position.z + (dz / len) * spd * dt;
      if (!hitBuilding(nx, player.position.z)) player.position.x = nx;
      if (!hitBuilding(player.position.x, nz)) player.position.z = nz;
      if (keys[' '] && player.position.y <= 0.92) pVy = 9;
      pVy -= 24 * dt;
      player.position.y = Math.max(0.9, player.position.y + pVy * dt);
      document.getElementById('spd').textContent = (dx || dz) ? Math.round(spd * 3) : 0;

      camera.position.set(player.position.x + Math.sin(yaw) * 8, player.position.y + 3.5, player.position.z + Math.cos(yaw) * 8);
      camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);
    } else {
      const v = activeVehicle;
      const accel = (keys['shift'] ? 42 : 26) * (v.type === 'bike' ? 1.2 : 1);
      if (keys['w']) v.speed = Math.min(v.maxSpeed, v.speed + accel * dt);
      else if (keys['s']) v.speed = Math.max(-14, v.speed - 30 * dt);
      else v.speed *= Math.pow(0.25, dt);

      if (Math.abs(v.speed) > 0.5) {
        const dir = v.speed > 0 ? 1 : -1;
        if (keys['a']) v.mesh.rotation.y += 2.2 * dir * dt;
        if (keys['d']) v.mesh.rotation.y -= 2.2 * dir * dt;
      }
      if (keys[' '] && v.mesh.position.y <= 0.05) v.vy = v.type === 'bike' ? 7.5 : 4.5;
      v.vy -= 22 * dt;
      v.mesh.position.y = Math.max(0, v.mesh.position.y + v.vy * dt);

      const nx = v.mesh.position.x + Math.sin(v.mesh.rotation.y) * v.speed * dt;
      const nz = v.mesh.position.z + Math.cos(v.mesh.rotation.y) * v.speed * dt;
      if (!hitBuilding(nx, nz)) {
        v.mesh.position.x = nx;
        v.mesh.position.z = nz;
      } else {
        v.speed *= -0.35;
      }

      document.getElementById('spd').textContent = Math.round(Math.abs(v.speed) * 3.2);
      camera.position.set(v.mesh.position.x - Math.sin(v.mesh.rotation.y) * 9, v.mesh.position.y + 4, v.mesh.position.z - Math.cos(v.mesh.rotation.y) * 9);
      camera.lookAt(v.mesh.position.x, v.mesh.position.y + 1.2, v.mesh.position.z);
    }

    document.getElementById('cash').textContent = `₹${cash.toLocaleString('en-IN')}`;
    renderer.render(scene, camera);
  }
  loop();
})();
