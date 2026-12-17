import * as THREE from "three";

/** Rectangular room size in meters. */
export const ROOM = {
  width: 12,
  depth: 8,
  height: 3.2,
} as const;

export type RoomBuild = {
  group: THREE.Group;
  lamps: THREE.Object3D[];
  lights: THREE.Light[];
};

/**
 * Builds a closed rectangular room with ceiling panel lamps.
 * Origin is at floor center; Y up.
 */
export function createRoom(): RoomBuild {
  const group = new THREE.Group();
  group.name = "Room";

  const { width: w, depth: d, height: h } = ROOM;
  const hw = w / 2;
  const hd = d / 2;

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xc8c4bc,
    roughness: 0.92,
    metalness: 0.02,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x6b655c,
    roughness: 0.85,
    metalness: 0.05,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2da,
    roughness: 0.95,
    metalness: 0.0,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3a3732,
    roughness: 0.7,
    metalness: 0.15,
  });

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = "Floor";
  group.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = h;
  ceiling.receiveShadow = true;
  ceiling.name = "Ceiling";
  group.add(ceiling);

  // Walls (inward-facing)
  const wallGeo = (length: number) => new THREE.PlaneGeometry(length, h);

  const north = new THREE.Mesh(wallGeo(w), wallMat);
  north.position.set(0, h / 2, -hd);
  north.receiveShadow = true;
  north.castShadow = true;
  north.name = "WallNorth";
  group.add(north);

  const south = new THREE.Mesh(wallGeo(w), wallMat);
  south.position.set(0, h / 2, hd);
  south.rotation.y = Math.PI;
  south.receiveShadow = true;
  south.castShadow = true;
  south.name = "WallSouth";
  group.add(south);

  const west = new THREE.Mesh(wallGeo(d), wallMat);
  west.position.set(-hw, h / 2, 0);
  west.rotation.y = Math.PI / 2;
  west.receiveShadow = true;
  west.castShadow = true;
  west.name = "WallWest";
  group.add(west);

  const east = new THREE.Mesh(wallGeo(d), wallMat);
  east.position.set(hw, h / 2, 0);
  east.rotation.y = -Math.PI / 2;
  east.receiveShadow = true;
  east.castShadow = true;
  east.name = "WallEast";
  group.add(east);

  // Baseboard trim
  const baseH = 0.08;
  const baseDepth = 0.03;
  const addBase = (len: number, x: number, z: number, rotY: number) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(len, baseH, baseDepth),
      trimMat,
    );
    mesh.position.set(x, baseH / 2, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  addBase(w, 0, -hd + baseDepth / 2, 0);
  addBase(w, 0, hd - baseDepth / 2, 0);
  addBase(d, -hw + baseDepth / 2, 0, Math.PI / 2);
  addBase(d, hw - baseDepth / 2, 0, Math.PI / 2);

  // Ceiling lamps: 2 rows × 3 panels
  const lamps: THREE.Object3D[] = [];
  const lights: THREE.Light[] = [];
  const cols = 3;
  const rows = 2;
  const marginX = 1.6;
  const marginZ = 1.4;
  const spanX = w - marginX * 2;
  const spanZ = d - marginZ * 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = -spanX / 2 + (spanX * c) / (cols - 1);
      const z = -spanZ / 2 + (spanZ * r) / (rows - 1);
      const { fixture, light } = createCeilingLamp(x, z, h);
      group.add(fixture);
      lamps.push(fixture);
      lights.push(light);
    }
  }

  // Soft fill so shadowed corners remain readable
  const ambient = new THREE.AmbientLight(0xfff4e8, 0.18);
  ambient.name = "AmbientFill";
  group.add(ambient);
  lights.push(ambient);

  const hemi = new THREE.HemisphereLight(0xfff8ef, 0x3a352c, 0.22);
  hemi.position.set(0, h, 0);
  hemi.name = "HemisphereFill";
  group.add(hemi);
  lights.push(hemi);

  return { group, lamps, lights };
}

function createCeilingLamp(
  x: number,
  z: number,
  roomHeight: number,
): { fixture: THREE.Group; light: THREE.Light } {
  const fixture = new THREE.Group();
  fixture.name = `CeilingLamp_${x.toFixed(1)}_${z.toFixed(1)}`;
  fixture.position.set(x, roomHeight, z);

  const housingMat = new THREE.MeshStandardMaterial({
    color: 0x2c2a27,
    roughness: 0.55,
    metalness: 0.35,
  });
  const diffuserMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e8,
    emissive: 0xffe9c4,
    emissiveIntensity: 1.35,
    roughness: 0.4,
    metalness: 0.0,
  });

  // Shallow rectangular panel housing
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.06, 0.55),
    housingMat,
  );
  housing.position.y = -0.03;
  housing.castShadow = true;
  fixture.add(housing);

  // Light diffuser plate
  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.02, 0.42),
    diffuserMat,
  );
  diffuser.position.y = -0.065;
  fixture.add(diffuser);

  // Short stem into ceiling
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.08, 12),
    housingMat,
  );
  stem.position.y = 0.01;
  fixture.add(stem);

  // Warm downlight
  const light = new THREE.PointLight(0xffe2b8, 18, 11, 1.6);
  light.position.set(0, -0.12, 0);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0002;
  light.shadow.normalBias = 0.02;
  light.shadow.camera.near = 0.05;
  light.shadow.camera.far = 12;
  fixture.add(light);

  return { fixture, light };
}

/** Axis-aligned room bounds for simple collision (inset from walls). */
export function getPlayerBounds(radius = 0.35) {
  const { width, depth, height } = ROOM;
  return {
    minX: -width / 2 + radius,
    maxX: width / 2 - radius,
    minZ: -depth / 2 + radius,
    maxZ: depth / 2 - radius,
    minY: 0,
    maxY: height - 0.2,
  };
}
