import { create } from 'zustand'

export const useStore = create((set) => ({
  balance: 0,
  vehicleLevel: 1, // 1: Rickshaw, 2: Bike, 3: W-11 Bus
  isPaused: false,
  totalRides: 0,
  totalDistance: 0,
  currentSpeed: 0,
  missionStatus: 'pickup', // 'pickup' | 'dropoff'
  triggerConfetti: false,
  
  addBalance: (amount) => set((state) => {
    const newBalance = state.balance + amount;
    
    let newLevel = state.vehicleLevel;
    let shouldConfetti = false;

    if (newBalance >= 5000 && state.vehicleLevel < 3) {
      newLevel = 3;
      shouldConfetti = true;
    } else if (newBalance >= 2500 && state.vehicleLevel < 2) {
      newLevel = 2;
      shouldConfetti = true;
    }

    return { 
      balance: newBalance, 
      vehicleLevel: newLevel,
      triggerConfetti: shouldConfetti
    };
  }),

  resetConfetti: () => set({ triggerConfetti: false }),
  
  completeRide: () => set((state) => ({ 
    totalRides: state.totalRides + 1,
    missionStatus: 'pickup'
  })),

  setMissionStatus: (status) => set({ missionStatus: status }),
  
  setCurrentSpeed: (spd) => set({ currentSpeed: spd }),
  
  addDistance: (dist) => set((state) => ({ totalDistance: state.totalDistance + dist })),
  
  setPause: (val) => set({ isPaused: val }),
}))
