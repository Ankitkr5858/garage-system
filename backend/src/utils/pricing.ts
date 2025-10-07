export const calculateParkingFee = (durationInMinutes: number, vehicleType: 'TWO_WHEELER' | 'FOUR_WHEELER'): number => {
  const hours = Math.ceil(durationInMinutes / 60);

  const baseRates = {
    TWO_WHEELER: 20,
    FOUR_WHEELER: 40,
  };

  const hourlyRates = {
    TWO_WHEELER: 10,
    FOUR_WHEELER: 20,
  };

  if (hours <= 1) {
    return baseRates[vehicleType];
  }

  return baseRates[vehicleType] + (hours - 1) * hourlyRates[vehicleType];
};

export const calculateDuration = (entryTime: Date, exitTime: Date): number => {
  const diffMs = exitTime.getTime() - entryTime.getTime();
  return Math.ceil(diffMs / (1000 * 60));
};
