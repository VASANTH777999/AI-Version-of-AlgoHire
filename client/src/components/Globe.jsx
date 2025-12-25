import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere } from '@react-three/drei'
import * as THREE from 'three'

function EarthSphere() {
  const meshRef = useRef()
  
  // Create earth texture
  const textureLoader = new THREE.TextureLoader()
  
  // Using a simple color for now - you can replace with actual earth texture
  const earthMaterial = new THREE.MeshStandardMaterial({
    map: null, // Will be replaced with texture
    color: '#2563eb',
    roughness: 0.7,
    metalness: 0.2,
  })

  // Auto-rotate the globe
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1
    }
  })

  return (
    <Sphere ref={meshRef} args={[2.5, 64, 64]} material={earthMaterial}>
      <meshStandardMaterial
        color="#1e40af"
        roughness={0.8}
        metalness={0.1}
        wireframe={false}
      />
      {/* Grid overlay for world map effect */}
      <Sphere args={[2.51, 32, 32]}>
        <meshBasicMaterial
          color="#60a5fa"
          wireframe={true}
          transparent={true}
          opacity={0.3}
        />
      </Sphere>
    </Sphere>
  )
}

export default function Globe() {
  return (
    <div className="globe-container">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        style={{ 
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#60a5fa" />
        
        {/* Earth */}
        <EarthSphere />
        
        {/* Stars background */}
        <mesh>
          <sphereGeometry args={[50, 32, 32]} />
          <meshBasicMaterial
            color="#000000"
            side={THREE.BackSide}
            transparent={true}
            opacity={0.8}
          />
        </mesh>
      </Canvas>
    </div>
  )
}
