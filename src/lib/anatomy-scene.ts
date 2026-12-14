// The two body plates share a curved surface. The stomach is a closed, textured
// volume with its own depth, rotation and lighting once it leaves the plate.
type Point = [number, number, number]
type Vertex = { position: Point; uv: [number, number] }
type Surface = (u: number, v: number) => Vertex

const PLATE_WIDTH = 590
const PLATE_HEIGHT = 887
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function smooth(start: number, end: number, t: number) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

const vertexSource = `
  attribute vec3 position;
  attribute vec2 uv;
  attribute vec3 normal;
  uniform vec2 viewport;
  uniform vec2 anchor;
  uniform float angle;
  uniform float scale;
  varying vec2 texCoord;
  varying vec3 objectNormal;
  varying vec3 litNormal;
  void main() {
    float c = cos(angle), s = sin(angle);
    mat3 turn = mat3(c, 0., -s, 0., 1., 0., s, 0., c);
    vec3 local = turn * position;
    float perspective = 1. / (1. - local.z * scale / (max(viewport.x, viewport.y) * 5.));
    vec2 pixel = anchor + local.xy * scale * perspective;
    gl_Position = vec4(pixel.x * 2. / viewport.x - 1., 1. - pixel.y * 2. / viewport.y,
                       -local.z * scale / (max(viewport.x, viewport.y) * 2.), 1.);
    texCoord = uv;
    objectNormal = normal;
    litNormal = turn * normal;
  }
`
const fragmentSource = `
  precision mediump float;
  uniform sampler2D linen;
  uniform sampler2D abdomen;
  uniform sampler2D clay;
  uniform bool organ;
  uniform float progress;
  uniform float opacity;
  varying vec2 texCoord;
  varying vec3 objectNormal;
  varying vec3 litNormal;

  float noise(vec2 cell) {
    vec3 p = fract(vec3(cell.xyx) * vec3(.1031, .11369, .13787));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }
  void main() {
    vec3 color;
    if (organ) {
      vec2 coord = texCoord;
      // Sample neighbouring clay across the printed leader in the source plate.
      float lineX = (403. + (388. - coord.y * 887.) * .667) / 590.;
      float leader = 1. - smoothstep(.004, .010, abs(coord.x - lineX));
      leader *= step(.225, coord.y) * (1. - step(.444, coord.y));
      vec3 base = mix(texture2D(clay, coord).rgb, texture2D(clay, coord + vec2(-.020, -.004)).rgb, leader);
      vec3 light = normalize(vec3(-.6, -.7, 1.2));
      float change = dot(normalize(litNormal), light) - dot(normalize(objectNormal), light);
      color = base * (1. + change * .44);
    } else {
      vec2 grain = texCoord * vec2(285., 427.);
      float fleck = noise(floor(grain)) * .066 + noise(floor(grain * .19)) * .036;
      float radius = length((texCoord - vec2(.69, .46)) * vec2(.88, 1.15));
      float edge = smoothstep(.08, .50, progress) * 1.24 - .14;
      float ink = smoothstep(radius + fleck - .033, radius + fleck + .033, edge);
      color = mix(texture2D(linen, texCoord).rgb, texture2D(abdomen, texCoord).rgb, ink);
    }
    gl_FragColor = vec4(color, opacity);
  }
`

// Silhouette stations are traced in the stomach plate's pixel coordinates.
// Opposing outlines form each elliptical cross-section, including both tube ends.
const stations = [
  [259, 94, 320, 94, 23], [258, 141, 319, 141, 24], [260, 198, 324, 198, 25],
  [267, 243, 341, 235, 30], [283, 285, 395, 240, 48], [299, 320, 467, 262, 76],
  [308, 359, 514, 302, 95], [307, 396, 541, 363, 110], [296, 430, 545, 429, 119],
  [275, 458, 527, 501, 118], [249, 476, 485, 580, 111], [221, 482, 422, 636, 97],
  [194, 478, 348, 661, 79], [163, 470, 272, 657, 64], [135, 473, 209, 633, 50],
  [111, 483, 172, 608, 40], [87, 500, 148, 584, 34], [67, 523, 136, 581, 30],
  [52, 552, 123, 599, 29], [44, 589, 113, 620, 28], [42, 625, 114, 651, 27],
  [46, 666, 120, 679, 27], [55, 702, 127, 697, 25],
]
function sectionAt(t: number) {
  const p = t * (stations.length - 1), i = Math.min(Math.floor(p), stations.length - 2)
  const f = p - i, b = stations[i], c = stations[i + 1]
  const a = stations[Math.max(0, i - 1)], d = stations[Math.min(stations.length - 1, i + 2)]
  return b.map((n, j) => .5 * (2 * n + (-a[j] + c[j]) * f +
    (2*a[j] - 5*n + 4*c[j] - d[j]) * f*f + (-a[j] + 3*n - 3*c[j] + d[j]) * f*f*f))
}
const stomachSurface: Surface = (u, v) => {
  // A narrow terminal ring at either end closes each tube with a recessed cap.
  const end = .009
  const cap = Math.max(0, Math.min(1, v / end, (1 - v) / end))
  const [lx, ly, rx, ry, depth] = sectionAt(Math.max(0, Math.min(1, (v - end) / (1 - 2*end))))
  const centreX = (lx + rx) / 2, centreY = (ly + ry) / 2
  const side = Math.cos(u * Math.PI * 2) * cap
  const x = centreX + (rx - lx) * side / 2, y = centreY + (ry - ly) * side / 2
  return {
    position: [x - 295, y - 400, Math.sin(u * Math.PI * 2) * depth * cap],
    uv: [mix(centreX, x, .97) / PLATE_WIDTH, mix(centreY, y, .99) / PLATE_HEIGHT],
  }
}
const bodySurface: Surface = (u, v) => ({
  position: [(u - .5) * PLATE_WIDTH, (v - .5) * PLATE_HEIGHT,
    31 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)],
  uv: [u, v],
})

function tessellate(surface: Surface, columns: number, rows: number) {
  const vertices: number[] = [], indices: number[] = []
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= columns; x++) {
    const u = x / columns, v = y / rows, vertex = surface(u, v)
    const left = surface(u - .0001, v).position, right = surface(u + .0001, v).position
    const top = surface(u, Math.max(0, v - .0001)).position
    const bottom = surface(u, Math.min(1, v + .0001)).position
    const dx = right.map((value, i) => value - left[i]), dy = bottom.map((value, i) => value - top[i])
    const nx = dx[1]*dy[2] - dx[2]*dy[1], ny = dx[2]*dy[0] - dx[0]*dy[2], nz = dx[0]*dy[1] - dx[1]*dy[0]
    const length = Math.hypot(nx, ny, nz) || 1
    vertices.push(...vertex.position, ...vertex.uv, nx / length, ny / length, nz / length)
    if (x < columns && y < rows) {
      const a = y * (columns + 1) + x, b = a + columns + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}

export function createAnatomyScene(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const context = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL unavailable')
  const gl = context
  const release: (() => void)[] = []
  const dispose = () => { while (release.length) release.pop()?.() }
  try {
    const program = gl.createProgram()
    if (!program) throw new Error('Anatomy program unavailable')
    release.push(() => gl.deleteProgram(program))
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('Anatomy shader unavailable')
      release.push(() => gl.deleteShader(shader))
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Anatomy shader compilation failed')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Anatomy program link failed')
    gl.useProgram(program)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uniforms = Object.fromEntries(['viewport', 'scale', 'anchor', 'angle', 'opacity', 'progress', 'organ'].map(n => [n, uniform(n)]))
    const attributes = ['position', 'uv', 'normal'].map(name => gl.getAttribLocation(program, name))
    attributes.forEach(index => gl.enableVertexAttribArray(index))
    const meshes = [tessellate(bodySurface, 30, 38), tessellate(stomachSurface, 80, 120)].map(mesh => {
      const vertices = gl.createBuffer(), indices = gl.createBuffer()
      release.push(() => { gl.deleteBuffer(vertices); gl.deleteBuffer(indices) })
      if (!vertices || !indices) throw new Error('Anatomy buffers unavailable')
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
      gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
      return { vertices, indices, count: mesh.indices.length }
    })
    images.forEach((img, i) => {
      const texture = gl.createTexture()
      if (!texture) throw new Error('Anatomy texture unavailable')
      release.push(() => gl.deleteTexture(texture))
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.uniform1i(uniform(['linen', 'abdomen', 'clay'][i]), i)
    })
    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    function draw(progress: number, width: number, height: number) {
      if (!width || !height || gl.isContextLost()) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(uniforms.viewport, width, height)
      gl.uniform1f(uniforms.progress, progress)
      function layer(index: number, x: number, y: number, scale: number, angle: number, opacity: number) {
        if (opacity <= 0) return
        const mesh = meshes[index]
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertices)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices)
        gl.vertexAttribPointer(attributes[0], 3, gl.FLOAT, false, 32, 0)
        gl.vertexAttribPointer(attributes[1], 2, gl.FLOAT, false, 32, 12)
        gl.vertexAttribPointer(attributes[2], 3, gl.FLOAT, false, 32, 20)
        gl.uniform2f(uniforms.anchor, x, y)
        gl.uniform1f(uniforms.scale, scale)
        gl.uniform1f(uniforms.angle, angle)
        gl.uniform1f(uniforms.opacity, opacity)
        gl.uniform1i(uniforms.organ, index)
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0)
      }
      const approach = smooth(.02, .54, progress), lift = smooth(.56, .96, progress)
      const cover = Math.max(width / PLATE_WIDTH, height / PLATE_HEIGHT)
      const plateScale = cover * (1 + .14 * approach + .24 * lift)
      const x = width / 2 - (38 * approach + 46 * lift) * cover
      const y = height / 2 + (PLATE_HEIGHT * plateScale - height) * .19
      gl.disable(gl.DEPTH_TEST)
      layer(0, x, y, plateScale, -.055 * approach, 1 - smooth(.55, .81, progress))

      const organScale = mix(plateScale * .47, Math.min(width / 673, height / 750), lift)
      const organX = mix(x + 99 * plateScale, width * .49, lift)
      const organY = mix(y - 40 * plateScale, height * .5, lift)
      const angle = -.08 - .40 * Math.sin(Math.PI * lift) + .16 * lift
      gl.enable(gl.DEPTH_TEST)
      // Fill depth first so the translucent transition shows only the nearest surface.
      if (progress > .49) {
        gl.colorMask(false, false, false, false)
        gl.depthFunc(gl.LESS)
        layer(1, organX, organY, organScale, angle, 1)
        gl.colorMask(true, true, true, true)
        gl.depthFunc(gl.LEQUAL)
        layer(1, organX, organY, organScale, angle, smooth(.49, .62, progress))
      }
      if (progress > .82) {
        // Project the annotation from the front of the greater curvature using
        // the same camera as the mesh, including its perspective divide.
        const c = Math.cos(angle), s = Math.sin(angle)
        const z = -s * 122 + c * 105
        const perspective = 1 / (1 - z * organScale / (Math.max(width, height) * 5))
        return { x: organX + (c * 122 + s * 105) * organScale * perspective, y: organY - 12 * organScale * perspective }
      }
    }
    return { draw, dispose }
  } catch (error) { dispose(); throw error }
}
