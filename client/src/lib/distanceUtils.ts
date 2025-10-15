// Distance slider configuration: feet up to 500, then miles
export const DISTANCE_STEPS = [
  { value: 0, distance: 50, label: '50 ft', unit: 'ft' },
  { value: 1, distance: 100, label: '100 ft', unit: 'ft' },
  { value: 2, distance: 250, label: '250 ft', unit: 'ft' },
  { value: 3, distance: 500, label: '500 ft', unit: 'ft' },
  { value: 4, distance: 15840, label: '3 mi', unit: 'mi' },  // 3 miles in feet
  { value: 5, distance: 52800, label: '10 mi', unit: 'mi' }, // 10 miles in feet
  { value: 6, distance: 132000, label: '25 mi', unit: 'mi' }, // 25 miles in feet
  { value: 7, distance: 264000, label: '50 mi', unit: 'mi' }, // 50 miles in feet
  { value: 8, distance: 528000, label: '100 mi', unit: 'mi' }, // 100 miles in feet
];

export const MIN_DISTANCE_STEP = 0;
export const MAX_DISTANCE_STEP = 8;

// Convert slider step value to actual distance in feet
export function stepToDistance(step: number): number {
  const clampedStep = Math.max(MIN_DISTANCE_STEP, Math.min(MAX_DISTANCE_STEP, Math.round(step)));
  return DISTANCE_STEPS[clampedStep].distance;
}

// Convert distance in feet to slider step value
export function distanceToStep(distance: number): number {
  // Find the closest step
  let closestStep = 0;
  let closestDiff = Math.abs(DISTANCE_STEPS[0].distance - distance);
  
  for (let i = 1; i < DISTANCE_STEPS.length; i++) {
    const diff = Math.abs(DISTANCE_STEPS[i].distance - distance);
    if (diff < closestDiff) {
      closestDiff = diff;
      closestStep = i;
    }
  }
  
  return closestStep;
}

// Get display label for a step value
export function getDistanceLabel(step: number): string {
  const clampedStep = Math.max(MIN_DISTANCE_STEP, Math.min(MAX_DISTANCE_STEP, Math.round(step)));
  return DISTANCE_STEPS[clampedStep].label;
}

// Format distance for display (rounds to predefined steps)
export function formatProximityDistance(distanceInFeet: number): string {
  if (distanceInFeet < 50) return 'Under 50 ft';
  if (distanceInFeet < 175) return '100 ft';
  if (distanceInFeet < 375) return '250 ft';
  if (distanceInFeet < 750) return '500 ft';
  
  // Convert to miles for distances over 750 ft
  const miles = distanceInFeet / 5280;
  if (miles < 2) return '1 mi';
  if (miles < 6.5) return '3 mi';
  if (miles < 17.5) return '10 mi';
  if (miles < 37.5) return '25 mi';
  if (miles < 75) return '50 mi';
  return '100 mi';
}

// Calculate distance between two GPS coordinates using Haversine formula (returns miles)
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}
