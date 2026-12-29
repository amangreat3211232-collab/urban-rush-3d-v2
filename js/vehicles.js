window.VehicleFactory = {
  create(type, pos) {
    const isBike = type === 'bike';
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(isBike ? 0.7 : 2.3, isBike ? 0.8 : 0.9, isBike ? 2.3 : 4.4),
      new THREE.MeshStandardMaterial({ color: isBike ? 0xef4444 : 0xfacc15, metalness: 0.4, roughness: 0.3 })
    );
    body.position.y = isBike ? 0.8 : 0.75;
    body.castShadow = true;
    g.add(body);
    g.position.copy(pos);
    return { type, mesh: g, speed: 0, vy: 0, maxSpeed: isBike ? 52 : 40 };
  }
};
