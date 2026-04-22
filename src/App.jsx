import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/cannon'
import Scene from './components/Scene'
import UI from './components/UI'

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
        <Suspense fallback={null}>
          <Physics broadphase="sap" gravity={[0, -9.81, 0]}>
            <Scene />
          </Physics>
        </Suspense>
      </Canvas>
      <UI />
    </div>
  )
}

export default App
