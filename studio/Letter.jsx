import React, { useLayoutEffect, useState } from 'react'
import { CanvasTexture, Shape, SRGBColorSpace } from 'three'

function stationery() {
  const paper = document.createElement('canvas')
  paper.width = 1024
  paper.height = 704
  const ctx = paper.getContext('2d')
  ctx.fillStyle = '#fff1cc'
  ctx.fillRect(0, 0, 1024, 704)
  ctx.fillStyle = '#412114'
  ctx.font = 'bold 164px Georgia, serif'
  ctx.fillText('vj', 70, 174)
  ctx.fillStyle = '#de4814'
  ctx.beginPath()
  ctx.arc(222, 159, 17, 0, 2 * Math.PI)
  ctx.fill()
  // The flower echoes the framed print on the desk.
  ctx.save()
  ctx.translate(853, 148)
  ctx.rotate(.12)
  ctx.strokeStyle = '#dc693e'
  ctx.lineWidth = 6
  ctx.setLineDash([11, 6])
  ctx.strokeRect(-88, -101, 176, 202)
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.beginPath()
    ctx.ellipse(37, 0, 33, 17, 0, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.restore()
  ctx.fillStyle = '#ae764c'
  ctx.font = 'bold 33px monospace'
  ctx.fillText('PUNE, INDIA', 78, 304)
  ctx.fillStyle = '#dcb48b'
  for (const [i, width] of [686, 560, 602, 340].entries()) ctx.fillRect(78, 361 + 56 * i, width, 13)
  const texture = new CanvasTexture(paper)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function Fold({ points, color, z }) {
  const [shape] = useState(() => {
    const outline = new Shape()
    outline.moveTo(...points[0])
    for (const point of points.slice(1)) outline.lineTo(...point)
    outline.closePath()
    return outline
  })
  return (
    <mesh position-z={z}>
      <extrudeGeometry args={[shape, { depth: .025, bevelSize: .018, bevelThickness: .015, bevelSegments: 2 }]} />
      <meshStandardMaterial color={color} roughness={.82} />
    </mesh>
  )
}

export default function Letter({ position, card, night }) {
  const [paper] = useState(stationery)
  useLayoutEffect(() => () => paper.dispose(), [paper])
  return (
    <group position={position} rotation={[.04, -.2, -.105]}>
      {night && <pointLight position={[-1, 1.8, 2.7]} intensity={12} color="#ffce98" distance={6} />}
      <group position-y={-.62}>
        <Fold color="#ad381a" z={-.17} points={[[-1.68,-1],[1.68,-1],[1.68,1],[0,2.24],[-1.68,1]]} />
        <group ref={card}>
          <mesh>
            <roundedBoxGeometry args={[3.04, 2.09, .064, 2, .03]} />
            <meshStandardMaterial color="#edc89a" />
          </mesh>
          <mesh position-z={.034}>
            <planeGeometry args={[3.02, 2.07]} />
            <meshStandardMaterial map={paper} />
          </mesh>
        </group>
        <Fold color="#ef6023" z={.09} points={[[-1.68,-1],[.32,-.18],[-1.68,1]]} />
        <Fold color="#e74c13" z={.14} points={[[1.68,-1],[1.68,1],[-.32,-.18]]} />
        <Fold color="#ff7633" z={.19} points={[[-1.68,-1],[1.68,-1],[0,.095]]} />
      </group>
    </group>
  )
}
