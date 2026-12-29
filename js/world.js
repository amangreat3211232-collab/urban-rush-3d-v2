window.WorldBuilder = {
  build(scene) {
    const colliders = [];
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 500),
      new THREE.MeshStandardMaterial({ color: 0x2f3e2e, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x23272f, roughness: 0.85 });
    const r1 = new THREE.Mesh(new THREE.PlaneGeometry(18, 460), roadMat);
    r1.rotation.x = -Math.PI / 2; r1.position.y = 0.03;
    const r2 = r1.clone(); r2.rotation.z = Math.PI / 2;
    scene.add(r1, r2);

    // Stunt ramp
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.2, 18),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    ramp.position.set(0, 1.8, -55);
    ramp.rotation.x = 0.24;
    ramp.castShadow = true;
    scene.add(ramp);

    // City blocks
    for (let x = -140; x <= 140; x += 48) {
      for (let z = -140; z <= 140; z += 48) {
        if (Math.abs(x) < 26 || Math.abs(z) < 26) continue;
        const h = 16 + ((Math.abs(x * 13 + z * 7) % 34));
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(20, h, 20),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
        );
        b.position.set(x, h / 2, z);
        b.castShadow = true; b.receiveShadow = true;
        scene.add(b);
        colliders.push({ x, z, half: 10.5 });
      }
    }
    return colliders;
  }
};
