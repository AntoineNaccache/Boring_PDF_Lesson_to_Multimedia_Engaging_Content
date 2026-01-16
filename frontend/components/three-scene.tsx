"use client"

import { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, MeshDistortMaterial, Sphere, Box, Torus, OrbitControls } from "@react-three/drei"
import type * as THREE from "three"

function AnimatedSphere({
  position,
  color,
  speed = 1,
  distort = 0.4,
}: { position: [number, number, number]; color: string; speed?: number; distort?: number }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2 * speed
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 * speed
    }
  })

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={meshRef} args={[1, 64, 64]} position={position}>
        <MeshDistortMaterial color={color} roughness={0.1} metalness={0.8} distort={distort} speed={2} />
      </Sphere>
    </Float>
  )
}

function FloatingDocument({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.2
    }
  })

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <Box ref={meshRef} args={[1.5, 2, 0.05]} position={position}>
        <meshStandardMaterial color="#22d3ee" roughness={0.2} metalness={0.9} />
      </Box>
    </Float>
  )
}

function AnimatedTorus({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.4
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.2
    }
  })

  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={1.5}>
      <Torus ref={meshRef} args={[0.8, 0.25, 16, 100]} position={position}>
        <meshStandardMaterial color={color} roughness={0.1} metalness={0.9} />
      </Torus>
    </Float>
  )
}

function ParticleField() {
  const count = 500
  const particlesRef = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    return pos
  }, [])

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.02
      particlesRef.current.rotation.x = state.clock.elapsedTime * 0.01
    }
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#22d3ee" transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

export function ThreeScene({ variant = "hero" }: { variant?: "hero" | "upload" | "results" }) {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#22d3ee" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ec4899" />
        <spotLight position={[0, 10, 0]} intensity={0.5} color="#ffffff" angle={0.3} />

        <ParticleField />

        {variant === "hero" && (
          <>
            <AnimatedSphere position={[-3, 1, -2]} color="#22d3ee" distort={0.5} />
            <AnimatedSphere position={[3, -1, -3]} color="#ec4899" distort={0.3} speed={0.8} />
            <FloatingDocument position={[0, 0, 0]} />
            <AnimatedTorus position={[4, 2, -4]} color="#a855f7" />
            <AnimatedTorus position={[-4, -2, -3]} color="#22d3ee" />
          </>
        )}

        {variant === "upload" && (
          <>
            <AnimatedSphere position={[-4, 0, -3]} color="#22d3ee" distort={0.6} />
            <AnimatedSphere position={[4, 0, -3]} color="#ec4899" distort={0.4} />
            <AnimatedTorus position={[0, 3, -5]} color="#a855f7" />
          </>
        )}

        {variant === "results" && (
          <>
            <AnimatedSphere position={[-5, 2, -4]} color="#22d3ee" distort={0.3} speed={0.5} />
            <AnimatedSphere position={[5, -2, -4]} color="#ec4899" distort={0.3} speed={0.6} />
          </>
        )}

        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  )
}
