import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  createHoloCoreMaterial,
  createParticleShaderMaterial,
  createSeededRandom,
} from "./shaders";

function ShaderParticleField({ count, reducedMotion, scrollProgressRef }) {
  const materialRef = useRef(null);
  const pointsRef = useRef(null);
  const { gl } = useThree();

  const { positions, scales, phases } = useMemo(() => {
    const rand = createSeededRandom(202604);
    const pos = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const phs = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 3.2 + rand() * 6.2;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.78;
      pos[i * 3 + 2] = radius * Math.cos(phi) - 1.6;
      scl[i] = 0.6 + rand() * 1.4;
      phs[i] = rand() * Math.PI * 2;
    }

    return { positions: pos, scales: scl, phases: phs };
  }, [count]);

  const shaderMaterial = useMemo(
    () =>
      createParticleShaderMaterial({
        color: "#C6FF00",
        pointSize: 22.0,
        opacity: 0.7,
      }),
    []
  );

  useEffect(() => {
    materialRef.current = shaderMaterial;
    return () => shaderMaterial.dispose();
  }, [shaderMaterial]);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (mat) {
      mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
      mat.uniforms.uScroll.value = scrollProgressRef?.current ?? 0;
      if (!reducedMotion) {
        mat.uniforms.uTime.value = state.clock.elapsedTime;
      }
    }
    if (!reducedMotion && pointsRef.current) {
      pointsRef.current.rotation.y += delta * (0.032 + (scrollProgressRef?.current ?? 0) * 0.28);
      pointsRef.current.rotation.x = THREE.MathUtils.lerp(
        pointsRef.current.rotation.x,
        state.pointer.y * 0.14 + (scrollProgressRef?.current ?? 0) * 0.35,
        0.05
      );
      pointsRef.current.position.z = THREE.MathUtils.lerp(
        pointsRef.current.position.z,
        (scrollProgressRef?.current ?? 0) * 2.8,
        0.07
      );
    }
  });

  return (
    <points ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}

function InstancedShards({ count, reducedMotion }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const shardData = useMemo(() => {
    const rand = createSeededRandom(88421);
    return Array.from({ length: count }, (_, i) => ({
      radius: 2.35 + rand() * 1.55,
      angle: (i / count) * Math.PI * 2 + rand() * 0.35,
      yOffset: (rand() - 0.5) * 2.4,
      speed: 0.16 + rand() * 0.24,
      scale: 0.045 + rand() * 0.055,
      tilt: rand() * Math.PI,
    }));
  }, [count]);

  useFrame((state) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    for (let i = 0; i < shardData.length; i++) {
      const d = shardData[i];
      const a = d.angle + t * d.speed;
      dummy.position.set(
        Math.cos(a) * d.radius,
        d.yOffset + Math.sin(t * 0.9 + d.angle) * 0.18,
        Math.sin(a) * d.radius
      );
      dummy.rotation.set(d.tilt + t * 0.5, a, d.tilt);
      dummy.scale.setScalar(d.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#C6FF00"
        emissive="#C6FF00"
        emissiveIntensity={0.45}
        metalness={0.8}
        roughness={0.2}
      />
    </instancedMesh>
  );
}

function InterconnectedHalo({ reducedMotion }) {
  const groupRef = useRef(null);

  const lineGeometry = useMemo(() => {
    const rand = createSeededRandom(55109);
    const pts = [];
    const nodeCount = 12;
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const theta = (i / nodeCount) * Math.PI * 2;
      const phi = (rand() - 0.5) * 1.5;
      const r = 2.65;
      nodes.push(
        new THREE.Vector3(
          r * Math.cos(theta) * Math.cos(phi),
          r * Math.sin(phi),
          r * Math.sin(theta) * Math.cos(phi)
        )
      );
    }
    for (let i = 0; i < nodeCount; i++) {
      const next = (i + 1) % nodeCount;
      const cross = (i + 4) % nodeCount;
      pts.push(nodes[i], nodes[next], nodes[i], nodes[cross]);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return geo;
  }, []);

  useEffect(() => () => lineGeometry.dispose(), [lineGeometry]);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y -= delta * 0.08;
    groupRef.current.rotation.z += delta * 0.04;
  });

  return (
    <lineSegments ref={groupRef} geometry={lineGeometry}>
      <lineBasicMaterial color="#C6FF00" transparent opacity={0.14} />
    </lineSegments>
  );
}

function KineticArtifact({ isMobile, reducedMotion, scrollProgressRef, lightRef }) {
  const groupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const coreRef = useRef(null);
  const glassShellRef = useRef(null);

  const holoMaterial = useMemo(() => createHoloCoreMaterial(), []);
  const holoMatRef = useRef(null);

  useEffect(() => {
    holoMatRef.current = holoMaterial;
    return () => holoMaterial.dispose();
  }, [holoMaterial]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const scrollProgress = scrollProgressRef?.current ?? 0;
    const mat = holoMatRef.current;

    if (mat) {
      mat.uniforms.uScroll.value = scrollProgress;
      mat.uniforms.uPointer.value.set(state.pointer.x, state.pointer.y);
      if (!reducedMotion) {
        mat.uniforms.uTime.value = state.clock.elapsedTime;
      }
    }

    if (!reducedMotion) {
      const targetRotY = state.pointer.x * 0.48 + scrollProgress * Math.PI * 2.1;
      const targetRotX = -state.pointer.y * 0.32 + scrollProgress * 0.9;

      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, 0.06);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, 0.06);

      const baseScale = isMobile ? 0.8 : 1;
      const targetScale = baseScale * (1 - scrollProgress * 0.28);
      group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, 0.08));
      group.position.z = THREE.MathUtils.lerp(group.position.z, -scrollProgress * 2.6, 0.07);
      group.position.y = 0.1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.14;

      if (lightRef?.current) {
        lightRef.current.intensity = 2.3 + scrollProgress * 1.4;
      }

      if (coreRef.current) {
        coreRef.current.rotation.y += delta * (0.24 + scrollProgress * 0.6);
        coreRef.current.rotation.z += delta * 0.11;
      }
      if (glassShellRef.current) {
        glassShellRef.current.rotation.y -= delta * 0.14;
      }
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z += delta * 0.24;
        ring1Ref.current.rotation.x += delta * 0.09;
        ring1Ref.current.scale.setScalar(1 + scrollProgress * 0.22);
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.y -= delta * 0.2;
        ring2Ref.current.rotation.z -= delta * 0.1;
        ring2Ref.current.scale.setScalar(1 + scrollProgress * 0.32);
      }

      // Forward camera flight through 3D space on scroll
      state.camera.position.z = THREE.MathUtils.lerp(
        state.camera.position.z,
        (isMobile ? 7.6 : 6.4) - scrollProgress * 2.75,
        0.08
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        scrollProgress * 0.5,
        0.08
      );
      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        state.pointer.x * 0.25 - scrollProgress * 0.45,
        0.05
      );
    }
  });

  const posX = isMobile ? 0 : 1.55;
  const scale = isMobile ? 0.8 : 1;

  return (
    <group ref={groupRef} position={[posX, 0.1, 0]} scale={scale}>
      {/* Custom GLSL Holographic Shader Core */}
      <mesh ref={coreRef} material={holoMaterial}>
        <icosahedronGeometry args={[1.12, 2]} />
      </mesh>

      {/* Lightweight reflective dark glass outer shell (no double-pass transmission FBO) */}
      {!isMobile && (
        <mesh ref={glassShellRef} scale={1.24}>
          <icosahedronGeometry args={[1.12, 1]} />
          <meshStandardMaterial
            color="#18181d"
            metalness={0.9}
            roughness={0.14}
            transparent
            opacity={0.34}
          />
        </mesh>
      )}

      {/* Precision lime wireframe cage */}
      <mesh scale={1.3}>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshBasicMaterial
          color="#C6FF00"
          wireframe
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Outer orbital ring A */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[1.95, 0.018, 16, 96]} />
        <meshStandardMaterial
          color="#C6FF00"
          emissive="#C6FF00"
          emissiveIntensity={0.75}
          roughness={0.25}
        />
      </mesh>

      {/* Outer orbital ring B */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.4, -0.5, 0.4]}>
        <torusGeometry args={[2.32, 0.012, 12, 96]} />
        <meshStandardMaterial
          color="#F1EDE3"
          metalness={0.75}
          roughness={0.25}
          transparent
          opacity={0.48}
        />
      </mesh>

      <InterconnectedHalo reducedMotion={reducedMotion} />

      <InstancedShards
        count={isMobile ? 8 : 16}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

const HeroScene3D = ({
  isVisible = true,
  reducedMotion = false,
  isMobile = false,
  scrollProgressRef,
}) => {
  const particleCount = isMobile ? 75 : 200;
  const accentLightRef = useRef(null);

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0, isMobile ? 7.6 : 6.4], fov: 44 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#F1EDE3", "#0d0d0d", 0.5]} />
      <directionalLight position={[5, 6, 5]} intensity={1.95} color="#F1EDE3" />
      <pointLight
        ref={accentLightRef}
        position={[-4, -3, 3]}
        intensity={2.4}
        color="#C6FF00"
        distance={14}
      />
      <pointLight position={[3, 2, -3]} intensity={1.2} color="#a8d900" distance={12} />

      <KineticArtifact
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
        lightRef={accentLightRef}
      />

      <ShaderParticleField
        count={particleCount}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
    </Canvas>
  );
};

export default HeroScene3D;
