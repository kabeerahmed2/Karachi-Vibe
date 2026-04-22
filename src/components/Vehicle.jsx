import React, { useRef, useEffect, useState, useMemo, forwardRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useBox, useRaycastVehicle, useCylinder } from '@react-three/cannon'
import { useTexture, useGLTF } from '@react-three/drei'
import { Vector3, Group, MeshStandardMaterial, CylinderGeometry } from 'three'
import { useControls } from '../hooks/useControls'
import { useStore } from '../store'

// Physics Wheel
const Wheel = forwardRef(({ radius = 0.4, ...props }, ref) => {
  const [wheelRef] = useCylinder(() => ({
    mass: 20,
    type: 'Kinematic',
    collisionFilterGroup: 0,
    args: [radius, radius, 0.3, 16],
    rotation: [0, 0, Math.PI / 2],
    ...props
  }), ref)
  return (
    <mesh ref={wheelRef} visible={false}>
      <cylinderGeometry args={[radius, radius, 0.3, 16]} />
      <meshStandardMaterial />
    </mesh>
  )
})

function bindTexture(scene, texture) {
  scene.traverse((child) => {
    if (child.isMesh) {
      child.material = new MeshStandardMaterial({
        map: texture,
        color: 0xffffff,
        roughness: 0.4,
        metalness: 0.2
      })
    }
  })
}

export default function Vehicle() {
  const { forward, backward, left, right, brake } = useControls()
  const vehicleLevel = useStore((state) => state.vehicleLevel)
  const isPaused = useStore((state) => state.isPaused)
  const addDistance = useStore((state) => state.addDistance)
  
  // Textures
  const rickshawTex = useTexture('/assets/rickshaw-art.png')
  rickshawTex.flipY = false
  const bikeTex = useTexture('/assets/bike-art.png')
  bikeTex.flipY = false
  const busTex = useTexture('/assets/bus-art.png')
  busTex.flipY = false

  const chassisArgs = vehicleLevel === 3 ? [2.5, 3, 6] : vehicleLevel === 2 ? [0.6, 1, 2] : [1.5, 2, 3]
  const mass = vehicleLevel === 3 ? 3000 : vehicleLevel === 2 ? 150 : 500
  const maxForce = vehicleLevel === 3 ? 3000 : vehicleLevel === 2 ? 800 : 1000
  const maxBrake = vehicleLevel === 3 ? 100 : 30
  const steerValue = vehicleLevel === 3 ? 0.3 : vehicleLevel === 2 ? 0.8 : 0.6
  
  const gltf1 = useGLTF('/assets/model1.glb')
  const gltf2 = useGLTF('/assets/model2.glb')
  const gltf3 = useGLTF('/assets/model3.glb')
  
  const rickshawScene = useMemo(() => { const s = gltf1.scene.clone(); bindTexture(s, rickshawTex); return s; }, [gltf1, rickshawTex])
  const bikeScene = useMemo(() => { const s = gltf2.scene.clone(); bindTexture(s, bikeTex); return s; }, [gltf2, bikeTex])
  const busScene = useMemo(() => { const s = gltf3.scene.clone(); bindTexture(s, busTex); return s; }, [gltf3, busTex])

  const texture = vehicleLevel === 3 ? busTex : vehicleLevel === 2 ? bikeTex : rickshawTex

  const [chassisRef, chassisApi] = useBox(() => ({
    mass,
    args: chassisArgs,
    position: [0, 2, 0],
    angularDamping: 0.95,
  }))

  const wheelParams = {
    radius: vehicleLevel === 3 ? 0.6 : 0.4,
    directionLocal: [0, -1, 0],
    suspensionStiffness: 30,
    suspensionRestLength: 0.3,
    frictionSlip: 5,
    dampingRelaxation: 2.3,
    dampingCompression: 4.4,
    maxSuspensionForce: 100000,
    rollInfluence: 0.01,
    axleLocal: [-1, 0, 0],
    chassisConnectionPointLocal: [1, 0, 1],
    maxSuspensionTravel: 0.3,
    customSlidingRotationalSpeed: -30,
    useCustomSlidingRotationalSpeed: true
  }

  // Generate 3 wheels for Rickshaw/Bike, 4 for Bus
  const wheelInfos = []
  if (vehicleLevel === 1 || vehicleLevel === 2) {
    // 3 wheels
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [0, -chassisArgs[1]/2, chassisArgs[2]/2], isFrontWheel: true }) // Front Center
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [-chassisArgs[0]/2, -chassisArgs[1]/2, -chassisArgs[2]/2], isFrontWheel: false }) // Rear Left
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [chassisArgs[0]/2, -chassisArgs[1]/2, -chassisArgs[2]/2], isFrontWheel: false }) // Rear Right
  } else {
    // 4 wheels
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [-chassisArgs[0]/2, -chassisArgs[1]/2, chassisArgs[2]/2], isFrontWheel: true })
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [chassisArgs[0]/2, -chassisArgs[1]/2, chassisArgs[2]/2], isFrontWheel: true })
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [-chassisArgs[0]/2, -chassisArgs[1]/2, -chassisArgs[2]/2], isFrontWheel: false })
    wheelInfos.push({ ...wheelParams, chassisConnectionPointLocal: [chassisArgs[0]/2, -chassisArgs[1]/2, -chassisArgs[2]/2], isFrontWheel: false })
  }

  const wheelRefs = useMemo(() => wheelInfos.map(() => React.createRef()), [vehicleLevel])

  const [vehicleRef, vehicleApi] = useRaycastVehicle(() => ({
    chassisBody: chassisRef,
    wheels: wheelRefs,
    wheelInfos,
    indexForwardAxis: 2,
    indexRightAxis: 0,
    indexUpAxis: 1,
  }))

  const velocity = useRef([0, 0, 0])
  const position = useRef([0, 0, 0])
  const rotation = useRef([0, 0, 0])

  useEffect(() => {
    const unsubVel = chassisApi.velocity.subscribe((v) => (velocity.current = v))
    const unsubPos = chassisApi.position.subscribe((p) => (position.current = p))
    const unsubRot = chassisApi.rotation.subscribe((r) => (rotation.current = r))
    return () => {
      unsubVel()
      unsubPos()
      unsubRot()
    }
  }, [chassisApi])

  const { camera } = useThree()
  const prevPosition = useRef(new Vector3())

  const frontWheelRef = useRef()
  const rearLeftRef = useRef()
  const rearRightRef = useRef()
  const frameCount = useRef(0)
  const setCurrentSpeed = useStore((state) => state.setCurrentSpeed)

  useFrame((state, delta) => {
    if (isPaused) return
    const currentSpeed = new Vector3(...velocity.current).length()
    
    // Throttle UI Updates (every 10 frames)
    frameCount.current++
    if (frameCount.current % 10 === 0) {
      setCurrentSpeed(Math.floor(currentSpeed * 3)) // *3 to simulate km/h relative to threejs units
    }

    const dir = velocity.current[2] < 0 ? 1 : -1
    const rotSpeed = currentSpeed * delta * dir
    
    // Rotate visual wheels
    if (frontWheelRef.current && rearLeftRef.current && rearRightRef.current) {
      frontWheelRef.current.rotation.x += rotSpeed
      rearLeftRef.current.rotation.x += rotSpeed
      rearRightRef.current.rotation.x += rotSpeed
      
      // Steering visual
      frontWheelRef.current.rotation.y = left ? 0.5 : right ? -0.5 : 0
    }
  // [Rest of physics updates remain unchanged in useFrame from below]

    // Engine Force
    let engine = 0
    if (forward) engine = -maxForce
    if (backward) engine = maxForce / 2 // Brake/Reverse
    
    if (vehicleLevel === 3) {
      vehicleApi.applyEngineForce(engine, 2)
      vehicleApi.applyEngineForce(engine, 3)
    } else {
      vehicleApi.applyEngineForce(engine, 1)
      vehicleApi.applyEngineForce(engine, 2)
    }

    // Steering Force (index 0 is front wheel)
    let steering = 0
    if (left) steering = steerValue
    if (right) steering = -steerValue
    vehicleApi.setSteeringValue(steering, 0)
    if (vehicleLevel === 3) vehicleApi.setSteeringValue(steering, 1) // Bus has 4 wheels steering

    // Apply Brakes
    let br = brake ? maxBrake : 0
    vehicleApi.setBrake(br, 2)
    vehicleApi.setBrake(br, 3)

    // Camera follow
    const idealOffset = new Vector3(0, 3, 7)
    idealOffset.applyAxisAngle(new Vector3(0, 1, 0), rotation.current[1])
    idealOffset.add(new Vector3(...position.current))

    const idealLookAt = new Vector3(0, 1, -5)
    idealLookAt.applyAxisAngle(new Vector3(0, 1, 0), rotation.current[1])
    idealLookAt.add(new Vector3(...position.current))

    camera.position.lerp(idealOffset, 0.1)
    camera.lookAt(idealLookAt)

    // Distance tracking
    const currentPosVec = new Vector3(...position.current)
    const distDelta = currentPosVec.distanceTo(prevPosition.current)
    if (distDelta > 0.1 && distDelta < 5) {
      addDistance(distDelta)
    }
    prevPosition.current.copy(currentPosVec)
  })

  // 3D Model logic based on Vehicle level
  const renderMesh = () => {
    let currentScene;
    let scale = 1;
    if (vehicleLevel === 1) { currentScene = rickshawScene; scale = 1.3; }
    else if (vehicleLevel === 2) { currentScene = bikeScene; scale = 0.8; }
    else { currentScene = busScene; scale = 2; }
    
    return (
      <group position={[0, -1, 0]}>
         {/* Center the models relative to chassis Box */}
         <primitive object={currentScene} scale={[scale, scale, scale]} />
      </group>
    )
  }

  return (
    <group ref={vehicleRef}>
      <mesh ref={chassisRef} visible={false}>
        <boxGeometry args={chassisArgs} />
        <meshStandardMaterial color="red" wireframe />
      </mesh>
      {wheelInfos.map((info, idx) => (
        <Wheel key={idx} ref={wheelRefs[idx]} radius={info.radius} />
      ))}
      {renderMesh()}
    </group>
  )
}
