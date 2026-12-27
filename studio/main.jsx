import React from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'

createRoot(document.getElementById('root')).render(
  <Canvas frameloop="demand" camera={{ position: [3, 2, 5], fov: 45 }}>
    <mesh>
      <boxGeometry args={[2, 2, 2]} />
      <meshNormalMaterial />
    </mesh>
  </Canvas>,
)
