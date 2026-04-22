import { useMemo, useRef } from 'react'
import { Sky } from '@react-three/drei'
import { usePlane, useBox } from '@react-three/cannon'
import { useTexture, useGLTF } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import Vehicle from './Vehicle'
import MissionZone from './MissionZone'
import { useStore } from '../store'

function Ground() {
  const [ref] = usePlane(() => ({ rotation: [-Math.PI / 2, 0, 0], position: [0, 0, 0] }))
  const texture = useTexture('/assets/road-texture.jpg')
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(10, 200)

  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={[100, 2000]} />
      <meshStandardMaterial map={texture} roughness={0.9} metalness={0.1} />
    </mesh>
  )
}

function bindTexture(scene, texture) {
  scene.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({
        map: texture,
        color: 0xffffff,
        roughness: 0.4,
        metalness: 0.2
      })
    }
  })
}

function TrafficBox({ initialPosition, isBike, bikeScene, busScene }) {
  const size = isBike ? [0.6, 1, 2] : [2.5, 3, 6];
  const mass = isBike ? 150 : 1500;
  const baseSpeed = isBike ? 15 : 10;
  const scale = isBike ? 0.8 : 2;
  const targetScene = isBike ? bikeScene : busScene;
  
  const [ref, api] = useBox(() => ({
    mass,
    position: initialPosition,
    args: size,
    type: 'Dynamic'
  }))

  const pos = useRef([0,0,0])
  const wheelRef1 = useRef()
  const wheelRef2 = useRef()
  const wheelRef3 = useRef()
  const wheelRef4 = useRef()
  
  useMemo(() => {
    api.position.subscribe(p => pos.current = p)
  }, [api])

  useFrame((state, delta) => {
    api.velocity.set(0, -9.81, -baseSpeed) 
    
    if (Math.random() < 0.005) {
      const dodgeForce = (Math.random() - 0.5) * 5000 * (isBike ? 0.3 : 1)
      api.applyImpulse([dodgeForce, 0, 0], [0, 0, 0])
    }
  })

  // We hide the collision box and render the 3D clone inside TrafficMesh.
  return (
    <group ref={ref}>
      <mesh visible={false}>
        <boxGeometry args={size} />
        <meshStandardMaterial color="blue" />
      </mesh>
      <group position={[0, -1, 0]}>
        <primitive object={targetScene.clone()} scale={[scale, scale, scale]} />
      </group>
    </group>
  )
}

function Tree({ position }) {
  const [ref] = useBox(() => ({ type: 'Static', position, args: [1, 10, 1] }))
  return (
    <group ref={ref}>
      <mesh castShadow position={[0, -2, 0]}>
        <cylinderGeometry args={[0.5, 0.8, 4]} />
        <meshStandardMaterial color="#4a3b2c" roughness={1} />
      </mesh>
      {/* Crossed Planes for Alpha foliage */}
      <mesh castShadow position={[0, 4, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#27ae60" transparent alphaTest={0.5} opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0, 4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#27ae60" transparent alphaTest={0.5} opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function ElectricityPole({ position }) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh castShadow position={[0, 8, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 16]} />
        <meshStandardMaterial color="#7f8c8d" roughness={0.8} />
      </mesh>
      {/* Crossbar */}
      <mesh castShadow position={[0, 15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 4]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
    </group>
  )
}

function TeaStall({ position }) {
  const [ref] = useBox(() => ({ type: 'Static', position, args: [4, 3, 3] }))
  return (
    <group ref={ref}>
      {/* Base Store */}
      <mesh castShadow position={[0, -0.5, 0]}>
        <boxGeometry args={[4, 2, 3]} />
        <meshStandardMaterial color="#8e44ad" roughness={0.9} />
      </mesh>
      {/* Canvas Roof */}
      <mesh castShadow position={[0, 1.5, 0]}>
        <boxGeometry args={[4.5, 0.2, 3.5]} />
        <meshStandardMaterial color="#e67e22" roughness={0.8} />
      </mesh>
      {/* Poles */}
      <mesh castShadow position={[-1.8, 0.5, 1.2]}>
        <cylinderGeometry args={[0.05, 0.05, 2]} />
        <meshStandardMaterial color="#34495e" />
      </mesh>
      <mesh castShadow position={[1.8, 0.5, 1.2]}>
        <cylinderGeometry args={[0.05, 0.05, 2]} />
        <meshStandardMaterial color="#34495e" />
      </mesh>
    </group>
  )
}

export default function Scene() {
  const missionStatus = useStore(state => state.missionStatus)
  
  const gltf2 = useGLTF('/assets/model2.glb')
  const gltf3 = useGLTF('/assets/model3.glb')
  const bikeTex = useTexture('/assets/bike-art.png')
  bikeTex.flipY = false
  const busTex = useTexture('/assets/bus-art.png')
  busTex.flipY = false
  
  const bikeScene = useMemo(() => { const s = gltf2.scene; bindTexture(s, bikeTex); return s; }, [gltf2, bikeTex])
  const busScene = useMemo(() => { const s = gltf3.scene; bindTexture(s, busTex); return s; }, [gltf3, busTex])

  const traffic = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      position: [(Math.random() - 0.5) * 20, 1, -Math.random() * 4000 - 50],
      isBike: Math.random() > 0.7
    }))
  }, [])
  
  const trees = useMemo(() => {
    return Array.from({ length: 300 }).map((_, i) => {
      const isLeft = Math.random() > 0.5;
      return { position: [isLeft ? -15 : 15, 4, -Math.random() * 4000] }
    })
  }, [])

  const infra = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => {
      const isLeft = Math.random() > 0.5;
      const type = Math.random() > 0.8 ? 'stall' : 'pole';
      return { type, position: [isLeft ? -12 : 12, 0, -Math.random() * 4000] }
    })
  }, [])

  return (
    <>
      <fog attach="fog" args={['#d2c8b8', 20, 250]} /> {/* Smog simulation */}
      <Sky sunPosition={[100, 10, 100]} turbidity={0.5} rayleigh={2} mieCoefficient={0.005} />
      <ambientLight color="#ffeecc" intensity={0.4} />
      <directionalLight 
        color="#ffccaa" // warm 3500K equivalent
        castShadow 
        position={[50, 20, 50]} 
        intensity={2} 
        shadow-mapSize={[2048, 2048]}
      />

      <Ground />
      <Vehicle />

      {traffic.map((t, i) => <TrafficBox key={i} initialPosition={t.position} isBike={t.isBike} bikeScene={bikeScene} busScene={busScene} />)}
      {trees.map((t, i) => <Tree key={i} {...t} />)}

      {infra.map((t, i) => t.type === 'pole' ? 
        <ElectricityPole key={`p-${i}`} position={t.position} /> : 
        <TeaStall key={`s-${i}`} position={t.position} />
      )}

      {missionStatus === 'pickup' && <MissionZone position={[0, 2, -100]} isDropoff={false} />}
      {missionStatus === 'dropoff' && <MissionZone position={[0, 2, -300]} isDropoff={true} />}
    </>
  )
}
