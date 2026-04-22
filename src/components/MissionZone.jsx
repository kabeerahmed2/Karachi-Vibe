import { useBox } from '@react-three/cannon'
import { useStore } from '../store'

// Fallback audio URL
const CHACHING_URL = 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3?filename=cash-register-kaching-9551.mp3'

function triggerUrduGreeting() {
  try {
    // Basic Mock of Vapi.ai using browser's built in SpeechSynthesis if Vapi is not natively configured.
    const greetings = [
      "Assalamu Alaikum, Saddar le chalein?",
      "Bhai jaan, jaldi chalo!",
      "Clifton chalna hai, kitne logay?",
      "Defense mod se left le lijiye ga!"
    ]
    const chosen = greetings[Math.floor(Math.random() * greetings.length)]
    
    const msg = new SpeechSynthesisUtterance(chosen)
    msg.lang = 'ur-PK'
    msg.rate = 1.1
    // Fallback to Hindi voice if Urdu isn't installed locally (often sound identical for romanized text)
    const voices = window.speechSynthesis.getVoices()
    const voice = voices.find(v => v.lang.includes('ur') || v.lang.includes('hi')) || voices[0]
    msg.voice = voice

    window.speechSynthesis.speak(msg)
  } catch(e) {
    console.warn("Speech synthesis error", e)
  }
}

export default function MissionZone({ position, isDropoff }) {
  const setMissionStatus = useStore((state) => state.setMissionStatus)
  const addBalance = useStore((state) => state.addBalance)
  const completeRide = useStore((state) => state.completeRide)

  const [ref, api] = useBox(() => ({
    type: 'Static',
    isTrigger: true,
    position,
    args: [6, 6, 6],
    onCollide: (e) => {
      // Basic overlap check
      if (isDropoff) {
        addBalance(Math.floor(Math.random() * 500) + 500); // Earn 500-1000 Rs
        completeRide();
        
        // Play Chaching sound!
        const audio = new Audio(CHACHING_URL); 
        audio.play().catch(e => console.log('Audio play prevented', e));
        
        // Relocate next pickup randomly far away ahead of player Z
        api.position.set(
           (Math.random() - 0.5) * 20, 
           2, 
           position[2] - 500 - Math.random() * 500
        )
      } else {
        triggerUrduGreeting();
        setMissionStatus('dropoff');
      }
    }
  }))

  const color = isDropoff ? '#e74c3c' : '#2ecc71'

  return (
    <mesh ref={ref}>
      <cylinderGeometry args={[3, 3, 4, 32]} />
      <meshStandardMaterial color={color} transparent opacity={0.6} />
      {/* Heavy point light for Post-Processing Bloom to catch */}
      <pointLight color={color} intensity={5} distance={20} />
    </mesh>
  )
}
