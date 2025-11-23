export const ROUTES = {
  // Building 7 to Building 6
  "Building 7_to_Building 6": [
    { latitude: 33.537849882664425, longitude: -5.107774559494835 }, // B7
    { latitude: 33.538216533008516, longitude: -5.107779923913028 }, // B7D (intersection)
    { latitude: 33.53841103591338, longitude: -5.107514385212434 }, // B6
  ],

  // Building 6 to Building 7 (reverse)
  "Building 6_to_Building 7": [
    { latitude: 33.53841103591338, longitude: -5.107514385212434 }, // B6
    { latitude: 33.538216533008516, longitude: -5.107779923913028 }, // B7D (intersection)
    { latitude: 33.537849882664425, longitude: -5.107774559494835 }, // B7
  ],
};

export const getRouteKey = (origin, destination) => {
  return `${origin.name}_to_${destination.name}`;
};
