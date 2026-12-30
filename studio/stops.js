export const stops = [
  { id: 'intro', target: [0, .34, .31], eye: [4.33, 2.74, 12.65] },
  { id: 'queueshield', target: [12, -.12, -2], eye: [11.36, .89, 4.65], size: [3.48, 2.66, .42], shell: '#46939b' },
  { id: 'claude', target: [24, .19, -3], eye: [24.38, .96, 3.24], size: [2.09, 2.95, .4], shell: '#ff9a52' },
  { id: 'eld', target: [36, -.15, -1], eye: [35.46, 1.08, 6.05], size: [4, 2.21, .45], shell: '#316455', elevation: .21 },
  { id: 'olivier', target: [48, -.13, 0], eye: [48.6, 1.58, 6.87], size: [3.56, 2.44, .5], shell: '#b8a9e5' },
  { id: 'contact', target: [60, 0, -1], eye: [60.45, .36, 4.75] },
]

export const projectStops = stops.filter(stop => stop.size)

export const previews = {
  queueshield: 'Gateway routes and request budgets',
  claude: 'Claude Usage dashboard',
  eld: 'Driver’s daily log · Sample trip',
  olivier: 'Olivier dashboard · Sample leads',
}

export const previewUrl = id => `/previews/${id}.webp`
