import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { createWaveHorizonMaterial } from "./shaders";

function GpuParticleHorizon({ isMobile, reducedMotion, scrollProgressRef }) {
  const matRef = useRef(null);
  const { gl } = useThree();
  const cols = isMobile ? 18 : 32;
  const rows = isMobile ? 11 : 18;

  const positions = useMemo(() => {
    const total = cols * rows;
    const pos = new Float32Array(total * 3);
    let ptr = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        pos[ptr] = (x - cols / 2) * 0.46;
        pos[ptr + 1] = -1.4;
        pos[ptr + 2] = (z - rows / 2) * 0.44;
        ptr += 3;
      }
    }
    return pos;
  }, [cols, rows]);

  const shaderMaterial = useMemo(() => createWaveHorizonMaterial(), []);

  useEffect(() => {
    matRef.current = shaderMaterial;
    return () => shaderMaterial.dispose();
  }, [shaderMaterial]);

  useFrame((state) => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
    mat.uniforms.uScroll.value = scrollProgressRef?.current ?? 0;
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points rotation={[0.28, 0, 0]} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
    </points>
  );
}

function SignalKnot({ reducedMotion, scrollProgressRef }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((state, delta) => {
    const scroll = scrollProgressRef?.current ?? 0;
    if (reducedMotion || !groupRef.current) return;

    groupRef.current.rotation.y += delta * (0.18 + scroll * 0.25);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.pointer.y * 0.28 + scroll * 0.55,
      0.05
    );
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, 0.92 + Math.sin(scroll * Math.PI) * 0.2, 0.06)
    );

    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.22;
    }

    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      0.4 + (scroll - 0.5) * 0.75,
      0.05
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      5.8 - scroll * 0.65,
      0.05
    );
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.3} floatIntensity={reducedMotion ? 0 : 0.35}>
      <group ref={groupRef} position={[2.2, 0.35, -1.2]}>
        <mesh>
          <torusKnotGeometry args={[0.9, 0.24, 96, 16]} />
          <meshBasicMaterial color="#C6FF00" wireframe transparent opacity={0.18} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[1.55, 0.014, 12, 84]} />
          <meshBasicMaterial color="#F1EDE3" transparent opacity={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

const ContactScene3D = ({
  isVisible = true,
  reducedMotion = false,
  isMobile = false,
  scrollProgressRef,
}) => {
  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0.4, 5.8], fov: 45 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.4} />
      <GpuParticleHorizon
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
      <SignalKnot
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
    </Canvas>
  );
};

export default ContactScene3D;
