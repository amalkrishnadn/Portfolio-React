import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { createHoloCoreMaterial } from "./shaders";

function ArchitecturalPrism({ reducedMotion, scrollProgressRef, lightRef }) {
  const groupRef = useRef(null);
  const cageRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);

  const holoMaterial = useMemo(() => createHoloCoreMaterial(), []);
  const holoMatRef = useRef(null);

  useEffect(() => {
    holoMatRef.current = holoMaterial;
    return () => holoMaterial.dispose();
  }, [holoMaterial]);

  useFrame((state, delta) => {
    const scroll = scrollProgressRef?.current ?? 0;
    const mat = holoMatRef.current;
    if (mat) {
      mat.uniforms.uScroll.value = scroll;
      mat.uniforms.uPointer.value.set(state.pointer.x, state.pointer.y);
      if (!reducedMotion) {
        mat.uniforms.uTime.value = state.clock.elapsedTime;
      }
    }

    if (reducedMotion || !groupRef.current) return;

    if (lightRef?.current) {
      lightRef.current.intensity = 1.85 + Math.sin(scroll * Math.PI) * 1.15;
    }

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      state.clock.elapsedTime * 0.2 + scroll * Math.PI * 1.1 + state.pointer.x * 0.35,
      0.06
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.pointer.y * 0.25 + 0.35 + scroll * 0.4,
      0.05
    );

    const morphScale = 1 + Math.sin(scroll * Math.PI) * 0.14;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, morphScale, 0.08)
    );

    if (cageRef.current) {
      cageRef.current.rotation.y -= delta * 0.18;
      const cageExpand = 1.16 + scroll * 0.22;
      cageRef.current.scale.setScalar(
        THREE.MathUtils.lerp(cageRef.current.scale.x, cageExpand, 0.08)
      );
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.22;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.x -= delta * 0.16;
    }

    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      5.3 - scroll * 0.55,
      0.06
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      (scroll - 0.5) * 0.65,
      0.06
    );
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.4} floatIntensity={reducedMotion ? 0 : 0.42}>
      <group ref={groupRef}>
        <mesh material={holoMaterial}>
          <octahedronGeometry args={[1.25, 1]} />
        </mesh>
        <mesh ref={cageRef} scale={1.16}>
          <octahedronGeometry args={[1.25, 0]} />
          <meshBasicMaterial color="#C6FF00" wireframe transparent opacity={0.34} />
        </mesh>
        <mesh ref={ringARef} rotation={[Math.PI / 2.2, 0.2, 0]}>
          <torusGeometry args={[1.82, 0.015, 12, 80]} />
          <meshStandardMaterial
            color="#C6FF00"
            emissive="#C6FF00"
            emissiveIntensity={0.65}
          />
        </mesh>
        <mesh ref={ringBRef} rotation={[-Math.PI / 2.8, 0.5, 0.3]}>
          <torusGeometry args={[2.08, 0.01, 12, 80]} />
          <meshBasicMaterial color="#F1EDE3" transparent opacity={0.22} />
        </mesh>
      </group>
    </Float>
  );
}

const AboutScene3D = ({
  isVisible = true,
  reducedMotion = false,
  isMobile = false,
  scrollProgressRef,
}) => {
  const lightRef = useRef(null);

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0, 5.3], fov: 42 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 5, 4]} intensity={1.7} color="#F1EDE3" />
      <pointLight
        ref={lightRef}
        position={[-3, -2, 3]}
        intensity={1.9}
        color="#C6FF00"
        distance={10}
      />
      <ArchitecturalPrism
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
        lightRef={lightRef}
      />
    </Canvas>
  );
};

export default AboutScene3D;
