import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useStore } from '../store'

export default function UI() {
  const { balance, vehicleLevel, isPaused, totalRides, totalDistance, currentSpeed, setPause, triggerConfetti, resetConfetti } = useStore()
  
  let vehicleNameEn = 'Auto Rickshaw', vehicleNameUr = 'آٹو رکشہ', nextGoal = 2500, nextName = 'Motorbike'
  if (vehicleLevel === 2) {
    vehicleNameEn = 'Motorbike (CD70)'
    vehicleNameUr = 'موٹرسائیکل'
    nextGoal = 5000
    nextName = 'W-11 Bus'
  } else if (vehicleLevel === 3) {
    vehicleNameEn = 'W-11 Bus'
    vehicleNameUr = 'منی بس'
    nextGoal = 5000
  }

  useEffect(() => {
    if (triggerConfetti) {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#2ecc71', '#e74c3c', '#f1c40f', '#3498db'] })
      resetConfetti()
    }
  }, [triggerConfetti, resetConfetti])
  
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setPause(!isPaused)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isPaused, setPause])

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      
      {/* HUD Bar */}
      <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="glass" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <h2 style={{ color: '#2ecc71', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <motion.div 
               animate={{ rotateY: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
               style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'radial-gradient(circle, #f1c40f, #e67e22)', border: '2px solid #fff' }}
            />
            Rs. {balance.toLocaleString()}
          </h2>
          <span className="urdu" style={{ fontSize: '1.2rem', color: '#ecf0f1' }}>آمدنی</span>
        </div>
        
        <div style={{ display: 'flex', gap: '20px' }}>
          <div className="glass" style={{ padding: '10px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: '#3498db', fontSize: '1.5rem' }}>{currentSpeed}</h3>
            <span style={{ color: '#bdc3c7', fontSize: '0.8rem' }}>km/h</span>
          </div>

          <div className="glass" style={{ padding: '10px 20px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <h3 style={{ margin: 0, color: '#f1c40f' }}>{vehicleNameEn}</h3>
            <span className="urdu" style={{ color: '#bdc3c7' }}>{vehicleNameUr}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar HUD if Level < 3 */}
      {vehicleLevel < 3 && (
        <div style={{ position: 'absolute', bottom: '30px', width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div className="glass" style={{ width: '50%', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Progress / ترقی</span>
              <span>Next: {nextName} ({nextGoal} Rs)</span>
            </div>
            <div style={{ width: '100%', height: '15px', background: 'rgba(0,0,0,0.5)', borderRadius: '8px', overflow: 'hidden' }}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((balance / nextGoal) * 100, 100)}%` }}
                transition={{ duration: 0.5 }}
                style={{ height: '100%', background: 'linear-gradient(90deg, #2ecc71, #f1c40f)' }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Menu Overlay button */}
      <div style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', pointerEvents: 'all' }}>
         <button onClick={() => setPause(true)} className="glass" style={{ padding: '10px 20px', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>
           PAUSE MENU (Esc)
         </button>
      </div>

      {/* Pause Menu overlay */}
      <AnimatePresence>
        {isPaused && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', pointerEvents: 'all' }}
          >
            {/* Sliding Panel */}
            <motion.div 
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 20 }}
              className="glass"
              style={{ width: '450px', height: '100%', borderRight: '2px solid rgba(255,255,255,0.3)', padding: '40px', display: 'flex', flexDirection: 'column', background: 'rgba(20, 30, 40, 0.8)' }}
            >
              <h1 style={{ color: '#ecf0f1', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '10px' }}>Karachi Vibe Garage</h1>
              <h2 className="urdu" style={{ color: '#f1c40f', marginTop: '5px' }}>کراچی وائب گیراج</h2>
              
              <div style={{ marginTop: '20px', flex: 1, overflowY: 'auto' }}>
                <h3 style={{ color: '#bdc3c7' }}>Stats / اعداد و شمار</h3>
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '15px', borderRadius: '8px', marginTop: '10px' }}>
                  <p>Total Rides: <strong style={{ color: '#2ecc71' }}>{totalRides}</strong></p>
                  <p>Total Distance: <strong style={{ color: '#f1c40f' }}>{Math.floor(totalDistance)}m</strong></p>
                </div>

                <h3 style={{ color: '#bdc3c7', marginTop: '30px' }}>Progression / سفر</h3>
                
                {/* Motorbike Status */}
                <div style={{ background: vehicleLevel >= 2 ? 'rgba(46, 204, 113, 0.2)' : 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '8px', marginTop: '10px', textAlign: 'center', border: vehicleLevel >= 2 ? '1px solid #2ecc71' : 'none' }}>
                  {vehicleLevel < 2 ? (
                     <>
                       <p style={{ color: '#e74c3c' }}>🔒 Earn 2,500 Rs</p>
                       <p style={{ color: '#7f8c8d' }}>Motorbike (CD70)</p>
                     </>
                  ) : <p style={{ color: '#2ecc71', fontWeight: 'bold' }}>✅ Motorbike (CD70) Unlocked!</p>}
                </div>

                {/* Bus Status */}
                <div style={{ background: vehicleLevel >= 3 ? 'rgba(46, 204, 113, 0.2)' : 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '8px', marginTop: '10px', textAlign: 'center', border: vehicleLevel >= 3 ? '1px solid #2ecc71' : 'none' }}>
                  {vehicleLevel < 3 ? (
                     <>
                       <div style={{ width: '100%', height: '80px', background: 'url(/assets/bus-art.png) center/cover', opacity: 0.2, borderRadius: '8px' }}></div>
                       <p style={{ marginTop: '15px', color: '#e74c3c' }}>🔒 Earn 5,000 Rs</p>
                       <p style={{ color: '#7f8c8d' }}>W-11 Bus</p>
                     </>
                  ) : <p style={{ color: '#2ecc71', fontWeight: 'bold' }}>✅ W-11 Bus Unlocked!</p>}
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setPause(false)}
                style={{ padding: '15px', background: 'linear-gradient(90deg, #2ecc71, #27ae60)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '18px', cursor: 'pointer', fontWeight: 'bold', marginTop: '20px', boxShadow: '0 4px 15px rgba(46, 204, 113, 0.4)' }}
              >
                RESUME DRIVING
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
