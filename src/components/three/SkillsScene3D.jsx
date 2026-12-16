import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";
import { createHoloCoreMaterial } from "./shaders";

const CLUSTER_POSITIONS = [
  [1.75, 0.85, 0.25],   // 0: Frontend
  [-1.75, 0.78, -0.25], // 1: Backend
  [1.6, -0.95, -0.3],   // 2: Database
  [-1.55, -0.9, 0.3],   // 3: Tools
];

function TechNodeSymbol({ index, isHighlighted, reducedMotion }) {
  const symbolRef = useRef(null);

  useFrame((_, delta) => {
    if (reducedMotion || !symbolRef.current) return;
    symbolRef.current.rotation.y += delta * (isHighlighted ? 1.1 : 0.45);
    symbolRef.current.rotation.x += delta * 0.2;
  });

  const color = isHighlighted ? "#C6FF00" : "#25252b";
  const emissive = isHighlighted ? "#C6FF00" : "#121a00";
  const emissiveIntensity = isHighlighted ? 0.7 : 0.25;

  return (
    <group ref={symbolRef} scale={isHighlighted ? 1.32 : 1}>
      {index === 0 && (
        /* Frontend: Layered UI planes */
        <>
          <mesh position={[0, 0.08, 0.06]}>
            <boxGeometry args={[0.42, 0.26, 0.04]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              metalness={0.7}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[-0.06, -0.07, -0.06]}>
            <boxGeometry args={[0.38, 0.24, 0.04]} />
            <meshBasicMaterial
              color="#C6FF00"
              wireframe
              transparent
              opacity={isHighlighted ? 0.95 : 0.42}
            />
          </mesh>
        </>
      )}

      {index === 1 && (
        /* Backend: Hexagonal server stack */
        <>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.08, 6]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              metalness={0.75}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.08, 6]} />
            <meshBasicMaterial
              color="#C6FF00"
              wireframe
              transparent
              opacity={isHighlighted ? 0.95 : 0.42}
            />
          </mesh>
        </>
      )}

      {index === 2 && (
        /* Database: Cylindrical data disks */
        <>
          {[-0.1, 0, 0.1].map((y, i) => (
            <mesh key={i} position={[0, y, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 0.06, 18]} />
              <meshStandardMaterial
                color={i === 1 ? color : "#1b1b20"}
                emissive={emissive}
                emissiveIntensity={i === 1 ? emissiveIntensity : 0.15}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          ))}
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.28, 12]} />
            <meshBasicMaterial
              color="#C6FF00"
              wireframe
              transparent
              opacity={isHighlighted ? 0.85 : 0.3}
            />
          </mesh>
        </>
      )}

      {index === 3 && (
        /* Tools: Interlocking torus knot */
        <>
          <mesh>
            <torusKnotGeometry args={[0.16, 0.048, 48, 10]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
          <mesh scale={1.16}>
            <torusKnotGeometry args={[0.16, 0.048, 36, 8]} />
            <meshBasicMaterial
              color="#C6FF00"
              wireframe
              transparent
              opacity={isHighlighted ? 0.85 : 0.3}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

function TechConstellation({ activeIndex, reducedMotion, scrollProgressRef }) {
  const rootRef = useRef(null);
  const coreRef = useRef(null);
  const pulseRingRef = useRef(null);
  const nodeGroupRefs = useRef([]);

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

    if (!rootRef.current || reducedMotion) return;

    const speed = activeIndex !== null ? 0.42 : 0.2;
    rootRef.current.rotation.y += delta * speed;
    rootRef.current.rotation.y += scroll * 0.008;
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      state.pointer.y * 0.24 + (scroll - 0.5) * 0.5,
      0.05
    );

    // Radial scroll-linked expansion of the 4 tech emblems
    const spread = 1 + Math.sin(scroll * Math.PI) * 0.16;
    nodeGroupRefs.current.forEach((nodeGroup, idx) => {
      if (!nodeGroup) return;
      const basePos = CLUSTER_POSITIONS[idx];
      nodeGroup.position.set(
        THREE.MathUtils.lerp(nodeGroup.position.x, basePos[0] * spread, 0.08),
        THREE.MathUtils.lerp(nodeGroup.position.y, basePos[1] * spread, 0.08),
        THREE.MathUtils.lerp(nodeGroup.position.z, basePos[2] * spread, 0.08)
      );
    });

    if (coreRef.current) {
      coreRef.current.rotation.z -= delta * 0.25;
    }

    if (pulseRingRef.current) {
      pulseRingRef.current.rotation.z += delta * 0.32;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.03 + Math.sin(scroll * Math.PI) * 0.08;
      pulseRingRef.current.scale.setScalar(pulse);
    }

    // Subtle camera focus when hovering a discipline node or scrolling
    const targetCamZ = (activeIndex !== null ? 5.15 : 5.6) - Math.sin(scroll * Math.PI) * 0.35;
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      0.06
    );
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.5} floatIntensity={reducedMotion ? 0 : 0.35}>
      <group ref={rootRef}>
        {/* Central Holographic Dodecahedron Core */}
        <mesh ref={coreRef} material={holoMaterial}>
          <dodecahedronGeometry args={[0.92, 1]} />
        </mesh>
        <mesh scale={1.14}>
          <dodecahedronGeometry args={[0.92, 0]} />
          <meshBasicMaterial color="#C6FF00" wireframe transparent opacity={0.34} />
        </mesh>

        {/* Pulsing Orbital Ring */}
        <mesh ref={pulseRingRef} rotation={[Math.PI / 2.6, 0.3, 0]}>
          <torusGeometry args={[2.08, 0.014, 12, 88]} />
          <meshBasicMaterial color="#C6FF00" transparent opacity={0.28} />
        </mesh>

        {/* Animated Connection Beams & 4 Discipline Nodes */}
        {CLUSTER_POSITIONS.map((pos, idx) => {
          const isHighlighted = activeIndex === idx;
          return (
            <group key={idx}>
              <Line
                points={[
                  [0, 0, 0],
                  pos,
                ]}
                color={isHighlighted ? "#C6FF00" : "#5a6b19"}
                lineWidth={isHighlighted ? 2.2 : 1}
                transparent
                opacity={isHighlighted ? 0.88 : 0.32}
              />
              <group
                position={pos}
                ref={(el) => {
                  nodeGroupRefs.current[idx] = el;
                }}
              >
                <TechNodeSymbol
                  index={idx}
                  isHighlighted={isHighlighted}
                  reducedMotion={reducedMotion}
                />
              </group>
            </group>
          );
        })}
      </group>
    </Float>
  );
}

const SkillsScene3D = ({
  isVisible = true,
  reducedMotion = false,
  isMobile = false,
  activeIndex = null,
  scrollProgressRef,
}) => {
  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.5]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{ position: [0, 0, 5.6], fov: 44 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 5]} intensity={1.75} color="#F1EDE3" />
      <pointLight position={[-3, -2, 3]} intensity={2.1} color="#C6FF00" distance={12} />
      <TechConstellation
        activeIndex={activeIndex}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />
    </Canvas>
  );
};

export default SkillsScene3D;
