import { TextureLoader } from 'three'
import { previewUrl } from './stops.js'

const loader = new TextureLoader()

export function screenTexture(id) {
  return loader.loadAsync(previewUrl(id))
}

// Sample the original UI in display space. A pixel-sized footprint preserves
// fine rules and type while mipmaps still filter distant screens during travel.
export const screenShader = {
  vertexShader: `
    varying vec2 coords;
    void main() {
      coords = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    varying vec2 coords;
    uniform sampler2D preview;
    void main() {
      vec2 dx = dFdx(coords) / 3.;
      vec2 dy = dFdy(coords) / 3.;
      vec3 color = vec3(0.);
      for (int i = -1; i <= 1; i++) {
        for (int j = -1; j <= 1; j++) {
          color += textureGrad(preview, coords + dx * float(i) + dy * float(j), dx, dy).rgb;
        }
      }
      gl_FragColor = sRGBTransferEOTF(vec4(color / 9., 1.));
      #include <colorspace_fragment>
    }`,
}
