import { CanvasTexture, SRGBColorSpace } from 'three'

// Illustrations of project workflows, independent of the interactive HTML.
export function screenTexture(id, aspect, compact) {
  const canvas = document.createElement('canvas')
  const scale = compact ? 0.6 : 1
  canvas.height = 640 * scale
  const w = Math.round(640 * aspect)
  canvas.width = Math.round(w * scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  const cream = '#ffe9ce', orange = '#ff8953', green = '#a4e6ba', slate = '#353239'

  function rect(x, y, width, height, color, radius = 10) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    ctx.fill()
  }
  function text(value, x, y, size, color = cream) {
    ctx.fillStyle = color
    ctx.font = 'bold ' + size + 'px monospace'
    ctx.fillText(value, x, y)
  }

  rect(0, 0, w, 640, '#1d1c21', 0)
  ;[orange, cream, green].forEach((color, i) => rect(26 + i * 31, 26, 17, 17, color))
  rect(0, 68, w, 2, slate)
  if (id === 'queueshield') {
    text('GET /api', 60, 170, 50)
    text('RATE LIMIT', w - 305, 170, 36, orange)
    for (let i = 0; i < 12; i++) {
      const height = [90, 156, 124, 191, 145, 255, 278, 212, 180, 128, 79, 105][i]
      const x = 60 + (w - 120) * i / 12
      rect(x, 508 - Math.min(height, 200), 62, Math.min(height, 200), green)
      if (height > 200) rect(x, 508 - height, 62, height - 200, orange)
    }
    rect(40, 305, w - 80, 4, cream)
    text('200  OK', 60, 586, 34, green)
    text('429  TOO MANY REQUESTS', w - 512, 586, 34, orange)
  } else if (id === 'claude') {
    text('Usage', 30, 148, 46)
    for (const [color, end] of [[slate, 1], [orange, .64]]) {
      ctx.beginPath()
      ctx.arc(w / 2, 324, 115, -Math.PI / 2, (end * 2 - .5) * Math.PI)
      ctx.lineWidth = 26
      ctx.strokeStyle = color
      ctx.stroke()
    }
    text('64%', w / 2 - 56, 346, 62)
    text('Weekly usage', 30, 530, 26)
    rect(30, 560, w - 60, 19, slate)
    rect(30, 560, (w - 60) * .32, 19, green)
  } else if (id === 'eld') {
    for (let i = 0; i < w; i += 86) rect(i, 70, 2, 570, slate)
    for (let i = 70; i < 640; i += 86) rect(0, i, w, 2, slate)
    const route = [[125,460],[340,460],[460,340],[700,340],[865,175],[w-140,175]]
    ctx.beginPath()
    route.forEach(([x,y]) => ctx.lineTo(x,y))
    ctx.strokeStyle = orange
    ctx.lineWidth = 16
    ctx.stroke()
    for (const [index, label] of [[0,'START'],[3,'REST'],[5,'END']]) {
      const [x,y] = route[index]
      rect(x-24,y-24,48,48,cream,24)
      text(label, x-40, y+87, 37)
    }
  } else {
    ;['NEW','ACTIVE','FOLLOW UP'].forEach((name, i) => {
      const width = (w - 60) / 3
      const x = 40 + i * width
      text(name, x, 158, 29, [orange, green, cream][i])
      for (let j = 0; j < [2,3,1][i]; j++) {
        const y = 196 + j * 140
        rect(x, y, width - 22, 120, slate)
        rect(x+18, y+22, 32, 32, [orange, green, cream][i], 16)
        rect(x+68, y+30, 120, 14, cream)
        rect(x+18, y+78, 146, 10, '#aba1a1')
      }
    })
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
