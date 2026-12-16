import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createParticleShaderMaterial, createSeededRandom } from "./shaders";

function FloatingProjectFrames({ count, reducedMotion, scrollProgressRef }) {
  const instRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodes = useMemo(() => {
    const rand = createSeededRandom(314159);
    return Array.from({ length: count }, () => ({
      x: (rand() - 0.5) * 11.5,
      y: (rand() - 0.5) * 6.5,
      z: -1.2 - rand() * 3.2,
      rotSpeed: 0.14 + rand() * 0.22,
      phase: rand() * Math.PI * 2,
      scale: 0.18 + rand() * 0.24,
    }));
  }, [count]);

  useFrame((state) => {
    const inst = instRef.current;
    if (!inst) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const scroll = scrollProgressRef?.current ?? 0;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      dummy.position.set(
        n.x + (reducedMotion ? 0 : state.pointer.x * 0.35),
        n.y + Math.sin(t * 0.55 + n.phase) * 0.25 + (scroll - 0.5) * 1.4,
        n.z
      );
      dummy.rotation.set(
        n.phase + t * n.rotSpeed,
        n.phase * 1.3 + t * n.rotSpeed * 0.8 + scroll * 1.2,
        0.2
      );
      dummy.scale.set(n.scale * 1.4, n.scale, n.scale * 0.16);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;

    if (!reducedMotion) {
      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        (scroll - 0.5) * 3.8 + state.pointer.x * 0.3,
        0.05
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        (scroll - 0.5) * -0.5 + state.pointer.y * 0.18,
        0.05
      );
      state.camera.position.z = THREE.MathUtils.lerp(
        state.camera.position.z,
        5.8 - Math.sin(scroll * Math.PI) * 0.85,
        0.05
      );
    }
  });

  return (
    <instancedMesh ref={instRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#C6FF00" wireframe transparent opacity={0.14} />
    </instancedMesh>
  );
}

function DepthDust({ count, reducedMotion, scrollProgressRef }) {
  const materialRef = useRef(null);
  const { gl } = useThree();

  const { positions, scales, phases } = useMemo(() => {
    const rand = createSeededRandom(92731);
    const pos = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const phs = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 14;
      pos[i * 3 + 1] = (rand() - 0.5) * 8;
      pos[i * 3 + 2] = -0.5 - rand() * 4.5;
      scl[i] = 0.7 + rand() * 1.1;
      phs[i] = rand() * Math.PI * 2;
    }
    return { positions: pos, scales: scl, phases: phs };
  }, [count]);

  const shaderMaterial = useMemo(
    () =>
      createParticleShaderMaterial({
        color: "#C6FF00",
        pointSize: 18.0,
        opacity: 0.42,
      }),
    []
  );

  useEffect(() => {
    materialRef.current = shaderMaterial;
    return () => shaderMaterial.dispose();
  }, [shaderMaterial]);

  useFrame((state) => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
    mat.uniforms.uScroll.value = scrollProgressRef?.current ?? 0;
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}

const ProjectsScene3D = ({
  isVisible = true,
  reducedMotion = false,
  isMobile = false,
  scrollProgressRef,
}) => {
  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.4]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0, 5.8], fov: 46 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <FloatingProjectFrames
        count={isMobile ? 8 : 16}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
      <DepthDust
        count={isMobile ? 45 : 110}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
    </Canvas>
  );
};

export default ProjectsScene3D;
