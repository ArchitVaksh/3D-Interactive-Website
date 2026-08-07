(function(){
  const THREE_READY = typeof THREE !== 'undefined';
  if(!THREE_READY){
    document.body.innerHTML = '<p style="color:white;padding:40px;font-family:sans-serif">Could not load 3D engine. Please check your connection and reload.</p>';
    return;
  }

  // ---------- basic setup ----------
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07070a, 0.045);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth/window.innerHeight, 0.1, 200);

  const renderer = new THREE.WebGLRenderer({ antialias:true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.body.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------- palette ----------
  const COL_ACCENT1 = 0xffffff; // white
  const COL_ACCENT2 = 0xffffff; // white
  const COL_WALL    = 0xffffff;
  const COL_FLOOR    = 0xD1D3D4;

  // The suspended LED fixtures added below are the room's only light sources.

  // ---------- room ----------
  const ROOM_SIZE = 34; // width/depth
  const ROOM_HEIGHT = 8.5;
  const half = ROOM_SIZE/2;

  // Raw concrete floor
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xb8b8b8, roughness:1, metalness:0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE), floorMat);
  floor.rotation.x = -Math.PI/2;
  floor.receiveShadow = true;
  scene.add(floor);

  // walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xa8a8a8, roughness:1, metalness:0 });

  // The supplied concrete image is used throughout the room.
  function loadConcreteTexture(repeatX, repeatY){
    const concreteTexture = new THREE.TextureLoader().load('./assets/textures/walls.jpeg');
    concreteTexture.wrapS = THREE.RepeatWrapping;
    concreteTexture.wrapT = THREE.RepeatWrapping;
    concreteTexture.repeat.set(repeatX, repeatY);
    concreteTexture.encoding = THREE.sRGBEncoding;
    return concreteTexture;
  }
  wallMat.map = loadConcreteTexture(3, 2);
  wallMat.needsUpdate = true;
  floorMat.map = loadConcreteTexture(3, 3);
  floorMat.needsUpdate = true;
  function makeWall(w,h, x,y,z, ry){
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w,h), wallMat);
    wall.position.set(x,y,z);
    wall.rotation.y = ry;
    wall.receiveShadow = true;
    wall.castShadow = false;
    scene.add(wall);
    return wall;
  }
  function makeConcreteBlock(width, height, depth, x, y, z) {

    const block = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        wallMat
    );

    block.position.set(x, y, z);

    block.castShadow = true;
    block.receiveShadow = true;

    scene.add(block);

    return block;
}
  makeWall(ROOM_SIZE, ROOM_HEIGHT, 0, ROOM_HEIGHT/2, -half, 0);          // back
  // ---------- front entrance ----------

const entranceWidth = 14;
const sideWidth = (ROOM_SIZE - entranceWidth) / 2;

// left concrete pillar
makeWall(
    sideWidth,
    ROOM_HEIGHT,
    -(entranceWidth/2 + sideWidth/2),
    ROOM_HEIGHT/2,
    half,
    Math.PI
);

// right concrete pillar
makeWall(
    sideWidth,
    ROOM_HEIGHT,
    (entranceWidth/2 + sideWidth/2),
    ROOM_HEIGHT/2,
    half,
    Math.PI
);

// top beam above entrance
const frontBeam = new THREE.Mesh(
    new THREE.BoxGeometry(entranceWidth, 1.1, 0.45),
    wallMat
);

frontBeam.position.set(
    0,
    ROOM_HEIGHT - 0.55,
    half
);

scene.add(frontBeam);

// ===================================
// Glass Storefront
// ===================================

const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1,
    transparent: true,
    opacity: 0.18,
    roughness: 0.05,
    metalness: 0,
    ior: 1.5,
    thickness: 0.02
});

// left glass panel
const glassLeft = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, ROOM_HEIGHT - 1.1, 0.05),
    glassMat
);

glassLeft.position.set(
    -4.3,
    (ROOM_HEIGHT - 1.1) / 2,
    half - 0.02
);

scene.add(glassLeft);

// right glass panel
const glassRight = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, ROOM_HEIGHT - 1.1, 0.05),
    glassMat
);

glassRight.position.set(
    4.3,
    (ROOM_HEIGHT - 1.1) / 2,
    half - 0.02
);

scene.add(glassRight);
  makeWall(ROOM_SIZE, ROOM_HEIGHT, -half, ROOM_HEIGHT/2, 0, Math.PI/2);  // left
  makeWall(ROOM_SIZE, ROOM_HEIGHT, half, ROOM_HEIGHT/2, 0, -Math.PI/2);  // right

  // ---------- raised embroidered version of the real BEDIFF star logo ----------
  function addEmbroideredLogo(){
    const sourceLogo = new Image();
    sourceLogo.onload = () => {
      const logoCanvas = document.createElement('canvas');
      logoCanvas.width = sourceLogo.width;
      logoCanvas.height = sourceLogo.height;
      const logoContext = logoCanvas.getContext('2d');
      logoContext.drawImage(sourceLogo, 0, 0);

      // Make the black logo background transparent and turn the star into thread-white.
      const pixels = logoContext.getImageData(0, 0, logoCanvas.width, logoCanvas.height);
      for(let i = 0; i < pixels.data.length; i += 4){
        const brightness = Math.max(pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]);
        if(brightness < 42){
          pixels.data[i + 3] = 0;
        } else {
          const threadShade = 205 + Math.round((brightness / 255) * 40);
          pixels.data[i] = threadShade;
          pixels.data[i + 1] = threadShade;
          pixels.data[i + 2] = threadShade - 5;
        }
      }
      logoContext.putImageData(pixels, 0, 0);

      const logoTexture = new THREE.CanvasTexture(logoCanvas);
      logoTexture.encoding = THREE.sRGBEncoding;
      const logoGeometry = new THREE.PlaneGeometry(3.5, 3.5);

      // Layered planes create real depth, like thick embroidered thread.
      for(let layer = 0; layer < 5; layer++){
        const threadMaterial = new THREE.MeshStandardMaterial({
          map: logoTexture,
          transparent: true,
          alphaTest: 0.08,
          color: 0xffffff,
          emissive: 0xffffff,
          emissiveIntensity: layer === 4 ? 2.1 : 1.35,
          roughness: 0.48,
          metalness: 0.02
        });
        const logoLayer = new THREE.Mesh(logoGeometry, threadMaterial);
        logoLayer.position.set(0, 3.35, -half + 0.035 + layer * 0.025);
        logoLayer.castShadow = true;
        logoLayer.receiveShadow = true;
        scene.add(logoLayer);
      }
    };
    sourceLogo.src = window.BEDIFF_LOGO_DATAURI;
  }
  if(window.BEDIFF_LOGO_DATAURI) addEmbroideredLogo();

  // ceiling
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0xb5b5b5,
    map: loadConcreteTexture(3, 3),
    roughness: 1,
    metalness: 0
  });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE), ceilingMat);
  ceiling.position.set(0, ROOM_HEIGHT, 0);
  ceiling.rotation.x = Math.PI/2;
  scene.add(ceiling);

  // =============================
// Steel Ceiling Beams
// =============================

const beamMaterial = new THREE.MeshStandardMaterial({
    color: 0x1b1b1b,
    roughness: 0.8,
    metalness: 0.5
});

function createBeam(xPos) {
    const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.25, ROOM_SIZE),
        beamMaterial
    );
    beam.position.set(xPos, ROOM_HEIGHT - 0.35, 0);
    scene.add(beam);
}

createBeam(-8);
createBeam(0);
createBeam(8);

// =======================
// Industrial HVAC Duct
// =======================

const ductMat = new THREE.MeshStandardMaterial({
    color: 0x6f6f6f,
    roughness: 0.65,
    metalness: 0.7
});

const duct = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM_SIZE * 1, 0.55, 0.55),
    ductMat
);

duct.position.set(0, ROOM_HEIGHT - 0.8, -5);

scene.add(duct);

// ===============================
// Fire sprinkler pipes
// ===============================

const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3b3b,
    roughness: 0.7,
    metalness: 0.6
});

function createPipe(zPos) {

    const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, ROOM_SIZE * 0.9, 24),
        pipeMat
    );

    pipe.rotation.z = Math.PI / 2;

    pipe.position.set(
        0,
        ROOM_HEIGHT - 0.55,
        zPos
    );

    scene.add(pipe);
}

createPipe(-10);
createPipe(10);

  // ---------- suspended industrial LED lights ----------
  function addLinearLight(x, y, z, length, rotationY = 0){
    const fixture = new THREE.Group();
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.5, metalness: 0.65 });
    const diffuserMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 2,
      roughness: 0.35
    });
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x242424 });

    const housing = new THREE.Mesh(new THREE.BoxGeometry(length, 0.13, 0.22), housingMat);
    housing.castShadow = true;
    fixture.add(housing);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(length - 0.14, 0.04, 0.09), diffuserMat);
    diffuser.position.y = -0.09;
    fixture.add(diffuser);

    // Two fine suspension cables make the fixture feel mounted to the ceiling.
    [-length * 0.36, length * 0.36].forEach((offset) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ROOM_HEIGHT - y, 8), cableMat);
      cable.position.set(offset, (ROOM_HEIGHT - y) / 2, 0);
      fixture.add(cable);
    });

    fixture.position.set(x, y, z);
    fixture.rotation.y = rotationY;
    scene.add(fixture);

    const light = new THREE.PointLight(0xffffff, 3.5, 16, 2);
    light.position.set(x, y - 0.15, z);
    scene.add(light);
  }

  addLinearLight(-4.8, 5.55, -4.4, 7.4, 0);
  addLinearLight(3.8, 5.15, -3.6, 6.8, Math.PI / 2);
  addLinearLight(4.4, 5.55, 3.7, 7.4, 0);
  addLinearLight(-3.8, 5.15, 3.1, 6.8, Math.PI / 2);
  addLinearLight(0, 5.8, 0, 5.6, 0);

  // ---------- player ----------
  const player = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb88970, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x100d0d, roughness: 0.9 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x681d31, roughness: 0.88 });
  const hoodieShadeMat = new THREE.MeshStandardMaterial({ color: 0x3c0e1b, roughness: 0.92 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.94 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.64, metalness: 0.12 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x242426, roughness: 0.95 });

  function addAvatarPart(parent, geometry, material, x, y, z){
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    parent.add(part);
    return part;
  }

  // A stylised athlete in the BEDIFF burgundy hoodie, dark shorts, cap, and boots.
  const avatar = new THREE.Group();
  avatar.position.y = -0.15;
  avatar.scale.set(.75, 0.7, .65); 
  player.add(avatar);

  const torso = addAvatarPart(avatar, new THREE.CylinderGeometry(0.43, 0.5, 0.96, 16), hoodieMat, 0, 1.72, 0);
  // const leg = new THREE.BoxGeometry(0.2, 0.9, 0.2);
  const hoodieHem = addAvatarPart(avatar, new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16), hoodieShadeMat, 0, 1.27, 0);
  const zipper = addAvatarPart(avatar, new THREE.BoxGeometry(0.035, 0.78, 0.035), hoodieShadeMat, 0, 1.73, 0.44);
  const pocket = addAvatarPart(avatar, new THREE.BoxGeometry(0.64, 0.19, 0.07), hoodieShadeMat, 0, 1.43, 0.42);
  pocket.rotation.x = -0.18;

  // Hood, face, hair and cap.
  const hood = addAvatarPart(avatar, new THREE.SphereGeometry(0.42, 18, 14), hoodieMat, 0, 2.38, -0.06);
  hood.scale.set(1.06, 1.1, 0.86);
  const face = addAvatarPart(avatar, new THREE.SphereGeometry(0.255, 16, 14), skinMat, 0, 2.36, 0.25);
  face.scale.set(0.86, 1.1, 0.72);
  const hair = addAvatarPart(avatar, new THREE.SphereGeometry(0.27, 16, 12), hairMat, 0, 2.54, 0.16);
  hair.scale.set(0.96, 0.45, 0.76);
  const capTop = addAvatarPart(avatar, new THREE.SphereGeometry(0.29, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), bootMat, 0, 2.55, 0.19);
  const capBrim = addAvatarPart(avatar, new THREE.BoxGeometry(0.35, 0.045, 0.22), bootMat, 0, 2.48, 0.39);

  // Arms animate from shoulder pivots while the character walks or runs.
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.47, 2.0, 0);
  rightArm.position.set(0.47, 2.0, 0);
  avatar.add(leftArm, rightArm);
  const leftSleeve = addAvatarPart(leftArm, new THREE.CylinderGeometry(0.16, 0.19, 0.72, 12), hoodieMat, 0, -0.36, 0);
  const rightSleeve = addAvatarPart(rightArm, new THREE.CylinderGeometry(0.16, 0.19, 0.72, 12), hoodieMat, 0, -0.36, 0);
  leftSleeve.rotation.z = -0.16;
  rightSleeve.rotation.z = 0.16;
  addAvatarPart(leftArm, new THREE.SphereGeometry(0.14, 12, 10), skinMat, -0.06, -0.72, 0.05);
  addAvatarPart(rightArm, new THREE.SphereGeometry(0.14, 12, 10), skinMat, 0.06, -0.72, 0.05);

  // Wide shorts, socks and boots use hip pivots for natural walking motion.
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 1.23, 0);
  rightLeg.position.set(0.22, 1.23, 0);
  avatar.add(leftLeg, rightLeg);
  [leftLeg, rightLeg].forEach((leg) => {
    addAvatarPart(leg, new THREE.BoxGeometry(0.4, 0.48, 0.4), shortsMat, 0, -0.2, 0);
    addAvatarPart(leg, new THREE.CylinderGeometry(0.13, 0.15, 0.34, 12), hairMat, 0, -0.58, 0);
    const boot = addAvatarPart(leg, new THREE.BoxGeometry(0.34, 0.27, 0.62), bootMat, 0, -0.88, 0.11);
    boot.rotation.x = -0.04;
    addAvatarPart(leg, new THREE.BoxGeometry(0.37, 0.08, 0.66), soleMat, 0, -1.04, 0.12);
  });

  // soft contact shadow blob
  const blobMat = new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:0.35 });
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), blobMat);
  blob.rotation.x = -Math.PI/2;
  blob.position.y = 0.02;
  player.add(blob);

  player.position.set(0, 0, 5);
  scene.add(player);

  // ---------- input ----------
  const keys = {};
  let started = true;
  let verticalVelocity = 0;
  const JUMP_SPEED = 7.2;
  const GRAVITY = -20;

  window.addEventListener('keydown', (e) => {
    if(e.code === 'Space'){
      e.preventDefault();
      if(player.position.y <= 0.001) verticalVelocity = JUMP_SPEED;
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => {
    if(e.code === 'Space') e.preventDefault();
    keys[e.code] = false;
  });

  const hud = document.getElementById('hud');

  if(window.BEDIFF_LOGO_DATAURI){
    const b = document.getElementById('logoImgHud');
    if(b) b.src = window.BEDIFF_LOGO_DATAURI;
  }

  // ---------- movement + camera ----------
  const MOVE_SPEED = 3.4;
  const ROT_SPEED = 2.4;      // player turn via A/D is disabled in favor of strafing; keep rotate via Q/E for camera
  const PLAYER_TURN_SPEED = 2.6;
  let camYaw = 0;             // camera orbit angle around player, offset from player facing
  let camPitch = 0.3;         // camera orbit height angle
  const CAM_DIST = 5.2;
  const CAM_TARGET_HEIGHT = 1.35;

  // ---------- mouse camera controls ----------
  let mouseDragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;
  const MOUSE_SENSITIVITY = 0.006;

  renderer.domElement.addEventListener('mousedown', (e) => {
    if(e.button !== 0) return;
    mouseDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    renderer.domElement.style.cursor = 'grabbing';
  });

  window.addEventListener('mouseup', () => {
    mouseDragging = false;
    renderer.domElement.style.cursor = 'grab';
  });

  window.addEventListener('mousemove', (e) => {
    if(!mouseDragging) return;
    camYaw -= (e.clientX - lastMouseX) * MOUSE_SENSITIVITY;
    camPitch += (e.clientY - lastMouseY) * MOUSE_SENSITIVITY;
    camPitch = Math.max(-0.1, Math.min(0.8, camPitch));
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });

  renderer.domElement.style.cursor = 'grab';

  const clock = new THREE.Clock();
  const desiredCamPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  const boundsMargin = 0.5;
  const bound = half - boundsMargin;
  const CAMERA_MARGIN = 0.35;
  let walkPhase = 0;

  function animate(){
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if(started){
      const slow = keys['ShiftLeft'] || keys['ShiftRight'];
      const speed = MOVE_SPEED * (slow ? 0.45 : 1);

      // Jump physics: the player can only jump again after landing.
      verticalVelocity += GRAVITY * dt;
      player.position.y += verticalVelocity * dt;
      if(player.position.y <= 0){
        player.position.y = 0;
        verticalVelocity = 0;
      }

      let moveX = 0, moveZ = 0;
      const forward = (keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
      const backward = (keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
      const left = (keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0;
      const right = (keys['KeyD'] || keys['ArrowRight']) ? 1 : 0;

      // camera-relative movement: forward/back relative to camera yaw, A/D strafe
      const camDir = new THREE.Vector3(Math.sin(camYaw), 0, Math.cos(camYaw));
      const camRight = new THREE.Vector3(camDir.z, 0, -camDir.x);

      const move = new THREE.Vector3();
      move.addScaledVector(camDir, (backward - forward));
      move.addScaledVector(camRight, (right - left));
      const isMoving = move.lengthSq() > 0;

      if(isMoving){
        move.normalize();
        player.position.addScaledVector(move, speed * dt);

        // face movement direction smoothly
        const targetYaw = Math.atan2(move.x, move.z);
        let cur = player.rotation.y;
        let diff = ((targetYaw - cur + Math.PI) % (Math.PI*2)) - Math.PI;
        player.rotation.y += diff * Math.min(1, PLAYER_TURN_SPEED * dt * 2.2);
      }

      // Human walking/running motion for the hoodie avatar.
      if(isMoving) walkPhase += dt * (slow ? 5 : 10);
      const limbSwing = isMoving ? Math.sin(walkPhase) : 0;
      leftLeg.rotation.x = limbSwing * 0.45;
      rightLeg.rotation.x = -limbSwing * 0.45;
      leftArm.rotation.x = -limbSwing * 0.32;
      rightArm.rotation.x = limbSwing * 0.32;
      avatar.position.y = -0.15 + (isMoving ? Math.abs(Math.sin(walkPhase * 2)) * 0.025 : 0);

      // clamp inside room
      player.position.x = Math.max(-bound, Math.min(bound, player.position.x));
      player.position.z = Math.max(-bound, Math.min(bound, player.position.z));

      // camera rotate with Q/E
      if(keys['KeyQ']) camYaw -= ROT_SPEED * dt;
      if(keys['KeyE']) camYaw += ROT_SPEED * dt;

    }

    // camera follow (third person)
    const horizontalDistance = CAM_DIST * Math.cos(camPitch);
    desiredCamPos.set(
      player.position.x + Math.sin(camYaw) * horizontalDistance,
      player.position.y + CAM_TARGET_HEIGHT + Math.sin(camPitch) * CAM_DIST,
      player.position.z + Math.cos(camYaw) * horizontalDistance
    );

    // Keep the third-person camera inside the store so it never reveals the void outside.
    desiredCamPos.x = Math.max(-half + CAMERA_MARGIN, Math.min(half - CAMERA_MARGIN, desiredCamPos.x));
    desiredCamPos.z = Math.max(-half + CAMERA_MARGIN, Math.min(half - CAMERA_MARGIN, desiredCamPos.z));
    desiredCamPos.y = Math.max(0.45, Math.min(ROOM_HEIGHT - CAMERA_MARGIN, desiredCamPos.y));
    camera.position.lerp(desiredCamPos, started ? 1 - Math.pow(0.001, dt) : 1);

    lookTarget.set(player.position.x, player.position.y + 1.1, player.position.z);
    camera.lookAt(lookTarget);

    // compass needle
    const needle = document.getElementById('compass-needle');
    if(needle) needle.style.transform = `rotate(${(-player.rotation.y)}rad)`;

    renderer.render(scene, camera);
  }

  // put camera behind player initially
  camYaw = 0;
  camera.position.set(0, CAM_TARGET_HEIGHT + Math.sin(camPitch) * CAM_DIST, 5 + CAM_DIST * Math.cos(camPitch));
  camera.lookAt(0, 1.1, 5);

  animate();
})();