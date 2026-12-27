export const stops = [
  { id: 'intro', target: [0, .34, .31], eye: [4.33, 2.74, 12.65] },
  { id: 'queueshield', target: [7, -.12, -2], eye: [6.47, .28, 3.4], size: [3.48, 2.66, .42] },
  { id: 'claude', target: [14, .19, -3], eye: [14.16, .32, 2.21], size: [2.09, 2.95, .4] },
  { id: 'eld', target: [21, -.15, -1], eye: [20.86, .08, 3.82], size: [4, 2.21, .45] },
  { id: 'olivier', target: [28, -.13, 0], eye: [28.32, .23, 5.3], size: [3.56, 2.44, .5] },
  { id: 'contact', target: [35, 0, -1], eye: [35.45, .36, 4.75] },
]

export const projectStops = stops.filter(stop => stop.size)

export const previews = {
  queueshield: 'Gateway routes and request budgets',
  claude: 'Claude Usage dashboard',
  eld: 'Driver’s daily log · Sample trip',
  olivier: 'Olivier dashboard · Sample leads',
}

export const previewUrl = id => `/previews/${id}.webp`
