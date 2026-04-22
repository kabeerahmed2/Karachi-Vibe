import { useEffect, useState } from 'react'

export function useControls() {
  const [controls, setControls] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
  })

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          setControls((c) => ({ ...c, forward: true }));
          break;
        case 'ArrowDown':
        case 'KeyS':
          setControls((c) => ({ ...c, backward: true }));
          break;
        case 'ArrowLeft':
        case 'KeyA':
          setControls((c) => ({ ...c, left: true }));
          break;
        case 'ArrowRight':
        case 'KeyD':
          setControls((c) => ({ ...c, right: true }));
          break;
        case 'Space':
          setControls((c) => ({ ...c, brake: true }));
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          setControls((c) => ({ ...c, forward: false }));
          break;
        case 'ArrowDown':
        case 'KeyS':
          setControls((c) => ({ ...c, backward: false }));
          break;
        case 'ArrowLeft':
        case 'KeyA':
          setControls((c) => ({ ...c, left: false }));
          break;
        case 'ArrowRight':
        case 'KeyD':
          setControls((c) => ({ ...c, right: false }));
          break;
        case 'Space':
          setControls((c) => ({ ...c, brake: false }));
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return controls;
}
