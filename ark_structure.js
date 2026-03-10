import * as THREE from 'three';

// --- SHADERS ---
const etherealVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    vUv = uv;
    vPosition = position;
    
    // Add subtle waving motion
    vec3 pos = position;
    pos.y += sin(pos.x * 2.0 + uTime) * 0.1;
    pos.x += cos(pos.y * 2.0 + uTime) * 0.1;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const etherealFragmentShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;
  uniform vec3 uColorBase;
  uniform vec3 uColorGlow;
  uniform float uGlitchIntensity;

  // Simple noise function
  float rand(vec2 co) {
    return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
  }

  void main() {
    // Base ethereal glow
    float pulse = sin(uTime * 2.0) * 0.5 + 0.5;
    vec3 finalColor = mix(uColorBase, uColorGlow, pulse + vUv.y);
    
    // Glitch effect
    float glitch = rand(vUv * uTime) * uGlitchIntensity;
    finalColor += vec3(glitch, glitch * 0.5, glitch * 0.8);
    
    // Scanlines
    float scanline = sin(vUv.y * 100.0 - uTime * 10.0) * 0.04;
    finalColor -= scanline;

    gl_FragColor = vec4(finalColor, 0.8 - glitch);
  }
`;

export class ArkScene {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.init();
    this.createArkMegastructure();
    this.defineSections();
    this.bindEvents();
    this.animate();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050510, 0.02);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 20;
    this.camera.position.y = 5;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.clock = new THREE.Clock();
    this.currentSection = 'Navigation';
    this.isTransitioning = false;
    
    // Global uniforms
    this.uniforms = {
      uTime: { value: 0 },
      uGlitchIntensity: { value: 0.0 }
    };
  }

  createArkMegastructure() {
    this.arkGroup = new THREE.Group();

    // The Core (Central Sphere)
    const coreGeo = new THREE.IcosahedronGeometry(4, 2);
    this.coreMat = new THREE.ShaderMaterial({
      vertexShader: etherealVertexShader,
      fragmentShader: etherealFragmentShader,
      uniforms: {
        ...this.uniforms,
        uColorBase: { value: new THREE.Color(0x1a237e) },
        uColorGlow: { value: new THREE.Color(0x00d4ff) }
      },
      transparent: true,
      wireframe: true
    });
    this.core = new THREE.Mesh(coreGeo, this.coreMat);
    this.arkGroup.add(this.core);

    // Orbiting Rings
    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.TorusGeometry(8 + i * 3, 0.1, 16, 100);
      const ringMat = new THREE.MeshBasicMaterial({ 
        color: 0x00d4ff, 
        transparent: true, 
        opacity: 0.3 - i*0.05 
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 + (i * 0.2);
      ring.userData = { speed: (i + 1) * 0.2 };
      this.arkGroup.add(ring);
    }

    this.scene.add(this.arkGroup);
    
    // Add subtle ambient particles
    this.createParticles();
  }
  
  createParticles() {
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 1000;
    const posArray = new Float32Array(particleCount * 3);
    
    for(let i = 0; i < particleCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 50;
    }
    
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.05,
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    
    this.particles = new THREE.Points(particleGeo, particleMat);
    this.scene.add(this.particles);
  }

  defineSections() {
    // Define camera positions and target colors for each section
    this.sections = {
      'Navigation': {
        camPos: new THREE.Vector3(0, 5, 20),
        colorBase: new THREE.Color(0x1a237e),
        colorGlow: new THREE.Color(0x00d4ff)
      },
      'Dream Vault': {
        camPos: new THREE.Vector3(15, -5, 10),
        colorBase: new THREE.Color(0x4a148c),
        colorGlow: new THREE.Color(0xe040fb)
      },
      'Portal': {
        camPos: new THREE.Vector3(-15, 10, 5),
        colorBase: new THREE.Color(0x004d40),
        colorGlow: new THREE.Color(0x1de9b6)
      },
      'Citizens Hub': {
        camPos: new THREE.Vector3(0, 15, 0),
        colorBase: new THREE.Color(0xe65100),
        colorGlow: new THREE.Color(0xffab40)
      }
    };
  }

  async transitionToSection(sectionName) {
    if (this.isTransitioning || this.currentSection === sectionName || !this.sections[sectionName]) return;
    
    this.isTransitioning = true;
    this.currentSection = sectionName;
    const target = this.sections[sectionName];

    // 1. Spike the glitch effect
    this.uniforms.uGlitchIntensity.value = 0.8;
    
    // 2. Animate Camera and Colors (Simulated via simple lerp in render loop, but initialized here)
    this.targetCamPos = target.camPos;
    this.targetColorBase = target.colorBase;
    this.targetColorGlow = target.colorGlow;

    // 3. Fade out glitch
    setTimeout(() => {
      this.isTransitioning = false;
    }, 1500);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const elapsedTime = this.clock.getElapsedTime();
    this.uniforms.uTime.value = elapsedTime;

    // Rotate core and rings
    this.arkGroup.rotation.y = elapsedTime * 0.1;
    this.core.rotation.x = elapsedTime * 0.2;
    this.core.rotation.y = elapsedTime * 0.3;

    this.arkGroup.children.forEach(child => {
      if(child.type === 'Mesh' && child.userData.speed) {
        child.rotation.z = elapsedTime * child.userData.speed;
      }
    });
    
    // Rotate particles
    this.particles.rotation.y = elapsedTime * 0.05;

    // Handle Transitions (Lerp values)
    if (this.targetCamPos) {
      this.camera.position.lerp(this.targetCamPos, 0.05);
      this.camera.lookAt(0, 0, 0);
    } else {
      this.camera.lookAt(0, 0, 0);
    }

    if (this.targetColorBase) {
      this.coreMat.uniforms.uColorBase.value.lerp(this.targetColorBase, 0.05);
      this.coreMat.uniforms.uColorGlow.value.lerp(this.targetColorGlow, 0.05);
    }
    
    // Smoothly reduce glitch intensity
    if (!this.isTransitioning && this.uniforms.uGlitchIntensity.value > 0) {
      this.uniforms.uGlitchIntensity.value = Math.max(0, this.uniforms.uGlitchIntensity.value - 0.02);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Usage example:
// const ark = new ArkScene(document.getElementById('webgl-canvas'));
// ark.transitionToSection('Dream Vault');
