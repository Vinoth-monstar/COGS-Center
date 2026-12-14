// Original, procedural anatomy illustration. Native WebGL keeps the scene self-contained:
// no model downloads, binary assets, third-party scripts or additional platform dependencies.
export type AnatomyFocus = 'body' | 'digestive' | 'liver'
type Vec3 = [number, number, number]
type Matrix = Float32Array
type Surface = (u: number, v: number) => Vec3
type Material = { color: string; alpha?: number; shell?: boolean; organ?: AnatomyFocus; glow?: number }
type Mesh = { position: WebGLBuffer; normal: WebGLBuffer; index: WebGLBuffer; count: number; material: Material }

export interface AnatomyControls { focus: AnatomyFocus; paused: boolean; turn: number }
export interface AnatomySceneOptions {
  controls: AnatomyControls
  onProject: (stomach: [number, number], liver: [number, number]) => void
  onUnavailable: () => void
}

const TAU = Math.PI * 2
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (v: Vec3, n: number): Vec3 => [v[0] * n, v[1] * n, v[2] * n]
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (v: Vec3): Vec3 => mul(v, 1 / (Math.hypot(...v) || 1))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function multiply(a: Matrix, b: Matrix): Matrix {
  const out = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  }
  return out
}

function modelMatrix(y: number, x: number, scale: number, lift: number): Matrix {
  const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x)
  const rotateY = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1])
  const rotateX = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1])
  const matrix = multiply(rotateY, rotateX)
  for (let i = 0; i < 12; i++) matrix[i] *= scale
  matrix[13] = lift
  return matrix
}

function perspective(aspect: number): Matrix {
  const f = 1 / Math.tan(34 * Math.PI / 360)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.002, -1, 0, 0, -.2002, 0])
}

function curve(points: Vec3[], t: number): Vec3 {
  const p = Math.max(0, Math.min(.999999, t)) * (points.length - 1)
  const i = Math.floor(p), f = p - i
  const a = points[Math.max(0, i - 1)], b = points[i]
  const c = points[Math.min(points.length - 1, i + 1)], d = points[Math.min(points.length - 1, i + 2)]
  return b.map((_, axis) => .5 * ((2 * b[axis]) + (-a[axis] + c[axis]) * f + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * f * f + (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * f * f * f)) as Vec3
}

function sphere(center: Vec3, radii: Vec3, organic = 0): Surface {
  return (u, v) => {
    const a = u * TAU, b = v * Math.PI
    const ripple = 1 + organic * Math.sin(a * 3 + b * 2) * Math.sin(b)
    return add(center, [Math.cos(a) * Math.sin(b) * radii[0] * ripple, Math.cos(b) * radii[1], Math.sin(a) * Math.sin(b) * radii[2] * ripple])
  }
}

function tube(points: Vec3[], radii: number | number[], depth = 1, organic = 0): Surface {
  return (u, v) => {
    const center = curve(points, v)
    const tangent = unit(sub(curve(points, Math.min(1, v + .001)), curve(points, Math.max(0, v - .001))))
    const normal = unit(cross(tangent, Math.abs(tangent[2]) > .95 ? [0, 1, 0] : [0, 0, 1]))
    const binormal = unit(cross(tangent, normal))
    const r = typeof radii === 'number' ? radii : (() => {
      const p = v * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(p))
      return lerp(radii[i], radii[i + 1], p - i)
    })()
    const radius = r * (1 + organic * Math.sin(v * 78 + u * 10) * Math.sin(v * Math.PI))
    return add(center, add(mul(normal, Math.cos(u * TAU) * radius), mul(binormal, Math.sin(u * TAU) * radius * depth)))
  }
}

const VERTEX = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  uniform mat4 uModel;
  uniform mat4 uVP;
  uniform vec3 uOffset;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec4 world = uModel * vec4(aPosition + uOffset, 1.0);
    vWorld = world.xyz;
    vNormal = mat3(uModel) * aNormal;
    gl_Position = uVP * world;
  }
`
const FRAGMENT = `
  precision highp float;
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform float uShell;
  uniform float uGlow;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vec3(0.0, 0.22, 9.6) - vWorld);
    vec3 L = normalize(vec3(-0.55, 0.8, 1.2));
    vec3 F = normalize(vec3(0.8, 0.15, -0.3));
    float diffuse = max(dot(N, L), 0.0);
    float fill = max(dot(N, F), 0.0);
    float specular = pow(max(dot(N, normalize(L + V)), 0.0), 54.0);
    float rim = pow(1.0 - abs(dot(N, V)), 2.7);
    vec3 color = uColor * (0.22 + diffuse * 0.95 + fill * 0.25);
    color += vec3(0.70, 0.91, 0.84) * specular * (0.5 + uShell * 0.6);
    color += vec3(0.22, 0.56, 0.50) * rim * (0.35 + uShell * 0.8);
    color += uColor * uGlow * 0.28;
    float alpha = uAlpha;
    if (uShell > 0.5) alpha *= 0.32 + rim * 0.68 + specular * 0.24;
    gl_FragColor = vec4(pow(max(color, vec3(0.0)), vec3(1.0 / 2.2)), alpha);
  }
`

export function createAnatomyScene(canvas: HTMLCanvasElement, options: AnatomySceneOptions): () => void {
  const context = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL is unavailable')
  const gl = context
  const shaders: WebGLShader[] = []
  const meshes: Mesh[] = []
  let disposed = false, contextLost = false, frame = 0
  const program = gl.createProgram()
  if (!program) throw new Error('Unable to initialise illustration')

  const release = () => {
    meshes.forEach(mesh => { gl.deleteBuffer(mesh.position); gl.deleteBuffer(mesh.normal); gl.deleteBuffer(mesh.index) })
    shaders.forEach(shader => gl.deleteShader(shader))
    gl.deleteProgram(program)
  }
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('Unable to initialise shading')
      shaders.push(shader)
      gl.shaderSource(shader, source); gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Unable to compile illustration')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Unable to link illustration')
  } catch (error) { release(); throw error }
  gl.useProgram(program)
  const attributes = { position: gl.getAttribLocation(program, 'aPosition'), normal: gl.getAttribLocation(program, 'aNormal') }
  const uniforms = Object.fromEntries(['uModel', 'uVP', 'uOffset', 'uColor', 'uAlpha', 'uShell', 'uGlow'].map(key => [key, gl.getUniformLocation(program, key)]))

  function mesh(surface: Surface, material: Material, around = 36, along = 48): Mesh {
    const positions: number[] = [], normals: number[] = [], indices: number[] = []
    for (let y = 0; y <= along; y++) for (let x = 0; x <= around; x++) {
      const u = x / around, v = y / along, point = surface(u, v)
      const du = sub(surface(u + .0002, v), surface(u - .0002, v))
      const dv = sub(surface(u, Math.min(.999999, v + .0002)), surface(u, Math.max(.000001, v - .0002)))
      const normal = unit(cross(du, dv))
      positions.push(...point); normals.push(...normal)
      if (x < around && y < along) {
        const a = y * (around + 1) + x
        indices.push(a, a + 1, a + around + 1, a + 1, a + around + 2, a + around + 1)
      }
    }
    const buffer = (target: number, data: Float32Array | Uint16Array) => {
      const out = gl.createBuffer()
      if (!out) throw new Error('Unable to allocate illustration')
      gl.bindBuffer(target, out); gl.bufferData(target, data, gl.STATIC_DRAW)
      return out
    }
    const result = {
      position: buffer(gl.ARRAY_BUFFER, new Float32Array(positions)), normal: buffer(gl.ARRAY_BUFFER, new Float32Array(normals)),
      index: buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices)), count: indices.length, material,
    }
    meshes.push(result)
    return result
  }

  const glass: Material = { color: '#a9e1d3', alpha: .64, shell: true }
  const shell: Mesh[] = []
  // Cross-sections form a continuous shoulder-to-pelvis surface, rather than a stack of primitives.
  const sections: Vec3[] = [[.22, 1.91, .22], [.24, 1.64, .24], [.76, 1.46, .35], [.88, 1.15, .42], [.79, .69, .44], [.69, .15, .41], [.66, -.40, .38], [.73, -.97, .42], [.83, -1.45, .44], [.72, -1.87, .35], [.39, -2.11, .18]]
  shell.push(mesh((u, v) => {
    const [width, y, depth] = curve(sections, v), a = u * TAU
    const rib = 1 + .014 * Math.sin(y * 22) * Math.max(0, y) * Math.max(0, Math.sin(a))
    return [Math.cos(a) * width, y, Math.sin(a) * depth * rib]
  }, glass, 64, 72))
  shell.push(mesh(sphere([0, 2.42, -.01], [.36, .50, .35]), { ...glass, alpha: .51 }))
  shell.push(mesh(sphere([0, 2.37, .325], [.065, .13, .075]), { ...glass, alpha: .26 }, 20, 20))
  for (const side of [-1, 1]) {
    shell.push(mesh(tube([[side * .79, 1.29, -.04], [side * 1.03, 1.02, -.03], [side * 1.12, .52, -.06], [side * 1.20, -.02, -.02], [side * 1.31, -.59, .07], [side * 1.37, -1.18, .12]], [.22, .24, .18, .17, .14, .10], .88), { ...glass, alpha: .50 }, 28, 42))
  }

  const stomachPoints: Vec3[] = [[.04, .82, .12], [.19, .56, .13], [.42, .39, .13], [.48, .08, .16], [.33, -.18, .20], [.09, -.20, .22], [-.13, -.08, .19], [-.26, -.17, .15]]
  const gutPoints: Vec3[] = [[-.20, -.49, .20], [-.42, -.56, .22], [-.45, -.72, .24], [-.20, -.82, .32], [.10, -.57, .19], [.42, -.60, .22], [.46, -.77, .20], [.21, -.84, .32], [-.06, -.93, .21], [-.40, -.85, .18], [-.44, -1.02, .19], [-.18, -1.11, .29], [.18, -.94, .33], [.43, -.94, .24], [.44, -1.12, .20], [.18, -1.23, .32], [-.10, -1.16, .30], [-.42, -1.19, .18], [-.40, -1.39, .18], [-.14, -1.45, .26], [.14, -1.33, .30], [.34, -1.35, .24], [.32, -1.49, .20], [.04, -1.51, .20]]
  const digestive: Material = { color: '#f2a58b', organ: 'digestive', glow: .25 }
  const organs: Mesh[] = []
  organs.push(mesh(tube([[.02, 1.52, .04], [.02, 1.15, .08], [.04, .82, .12]], .062), { ...digestive, color: '#e7b5a0' }, 24, 34))
  organs.push(mesh(tube(stomachPoints, [.075, .15, .30, .33, .25, .14, .09, .065], .82, .015), digestive, 48, 90))
  organs.push(mesh(tube(gutPoints, .064, .86, .028), { ...digestive, color: '#e5b49d', glow: .1 }, 20, 150))
  const colon: Vec3[] = [[-.52, -1.41, .12], [-.66, -1.21, .09], [-.68, -.79, .04], [-.62, -.42, .02], [-.36, -.36, -.03], [-.02, -.39, -.05], [.35, -.38, -.05], [.61, -.48, -.02], [.66, -.85, .04], [.61, -1.21, .09], [.36, -1.48, .13], [.10, -1.64, .13], [.13, -1.82, .10]]
  organs.push(mesh(tube(colon, .092, .9, .055), { ...digestive, color: '#c58a7f', glow: .05 }, 24, 120))
  organs.push(mesh(sphere([-.40, .45, -.02], [.62, .28, .30], .10), { color: '#bf7461', organ: 'liver', glow: .12 }, 48, 40))
  organs.push(mesh(sphere([.01, .38, -.07], [.29, .20, .22], .08), { color: '#c47e69', organ: 'liver', glow: .1 }, 32, 30))
  // A small gallbladder adds a quiet secondary detail below the liver.
  organs.push(mesh(sphere([-.23, .15, .15], [.055, .11, .055]), { color: '#a8c38b', organ: 'liver' }, 20, 24))

  const floor: Mesh[] = [1.10, 1.34, 1.57].map((radius, i) => mesh((u, v) => {
    const a = u * TAU, b = v * TAU, r = radius + Math.cos(b) * .006
    return [Math.cos(a) * r, -2.23 + Math.sin(b) * .006, Math.sin(a) * r]
  }, { color: '#8bdac7', alpha: .42 - i * .08, glow: .7 }, 112, 6))
  const bead = mesh(sphere([0, 0, 0], [.025, .025, .025]), { color: '#f4e1b0', glow: 1 }, 12, 10)
  const path = [[.02, 1.49, .1], [.02, 1.1, .13], ...stomachPoints, ...gutPoints] as Vec3[]
  const colors = new Map<string, Vec3>()
  function color(hex: string): Vec3 {
    if (!colors.has(hex)) colors.set(hex, [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2)) as Vec3)
    return colors.get(hex)!
  }
  const identityView = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -.22, -9.6, 1])
  let width = 1, height = 1, vp = multiply(perspective(1), identityView)
  let elapsed = 0, last = 0, lastPaint = 0, visible = true, dragging = false
  let pointerX = 0, pointerY = 0, dragStart = 0, turnStart = 0
  let rotation = -.22, zoom = 1, focusBlend = 0
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const isMoving = () => !options.controls.paused && !reduced.matches && visible && !document.hidden

  const resize = () => {
    const bounds = canvas.getBoundingClientRect()
    width = Math.max(1, bounds.width); height = Math.max(1, bounds.height)
    const dpr = Math.min(window.devicePixelRatio || 1, width < 500 ? 1.5 : 1.75)
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    vp = multiply(perspective(width / height), identityView)
    schedule()
  }

  function draw(item: Mesh, offset: Vec3 = [0, 0, 0]) {
    const material = item.material
    const selected = options.controls.focus === 'body' || material.organ === options.controls.focus
    const alpha = (material.alpha ?? 1) * (material.organ && !selected ? 1 - focusBlend * .72 : 1)
    gl.uniform3fv(uniforms.uColor, color(material.color)); gl.uniform1f(uniforms.uAlpha, alpha)
    gl.uniform1f(uniforms.uShell, material.shell ? 1 : 0)
    gl.uniform1f(uniforms.uGlow, (material.glow ?? 0) + (material.organ && selected ? focusBlend * .4 : 0))
    gl.uniform3fv(uniforms.uOffset, offset)
    gl.bindBuffer(gl.ARRAY_BUFFER, item.position); gl.vertexAttribPointer(attributes.position, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, item.normal); gl.vertexAttribPointer(attributes.normal, 3, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.index); gl.drawElements(gl.TRIANGLES, item.count, gl.UNSIGNED_SHORT, 0)
  }

  function project(point: Vec3, matrix: Matrix): [number, number] {
    const x = matrix[0] * point[0] + matrix[4] * point[1] + matrix[8] * point[2] + matrix[12]
    const y = matrix[1] * point[0] + matrix[5] * point[1] + matrix[9] * point[2] + matrix[13]
    const w = matrix[3] * point[0] + matrix[7] * point[1] + matrix[11] * point[2] + matrix[15]
    return [(x / w * .5 + .5) * width, (-y / w * .5 + .5) * height]
  }

  function render(now: number) {
    frame = 0
    if (disposed || contextLost) return
    const moving = isMoving()
    const dt = Math.min(.05, (now - (last || now)) / 1000)
    last = now
    if (moving) elapsed += dt
    if (moving && now - lastPaint < (width < 500 ? 1000 / 30 : 1000 / 45)) { schedule(); return }
    lastPaint = now
    const focus = options.controls.focus
    const targetRotation = (focus === 'liver' ? .22 : -.22) + options.controls.turn + pointerX * .18 + (moving ? Math.sin(elapsed * .33) * .15 : 0)
    const targetZoom = focus === 'body' ? 1 : 1.07
    const smoothing = reduced.matches ? 1 : 1 - Math.exp(-dt * 7)
    rotation = lerp(rotation, targetRotation, smoothing)
    zoom = lerp(zoom, targetZoom, smoothing)
    focusBlend = lerp(focusBlend, focus === 'body' ? 0 : 1, smoothing)
    const model = modelMatrix(rotation, pointerY * .055, zoom, moving ? Math.sin(elapsed * .65) * .035 : 0)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.enableVertexAttribArray(attributes.position); gl.enableVertexAttribArray(attributes.normal)
    gl.uniformMatrix4fv(uniforms.uModel, false, model); gl.uniformMatrix4fv(uniforms.uVP, false, vp)
    gl.depthMask(false); gl.disable(gl.CULL_FACE); floor.forEach(item => draw(item))
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); shell.forEach(item => draw(item))
    gl.cullFace(gl.BACK); gl.depthMask(true)
    // Draw solid surfaces first; translucent inactive organs cannot occlude the selected organ.
    organs.filter(item => focus === 'body' || item.material.organ === focus).forEach(item => draw(item))
    gl.depthMask(false)
    organs.filter(item => focus !== 'body' && item.material.organ !== focus).forEach(item => draw(item))
    if (focus !== 'liver') for (let i = 0; i < 7; i++) draw(bead, curve(path, ((elapsed * .043) + i / 7) % 1))
    shell.forEach(item => draw(item))
    gl.depthMask(true)
    options.onProject(project([.48, .13, .43], multiply(vp, model)), project([-.66, .52, .25], multiply(vp, model)))
    const settling = Math.abs(rotation - targetRotation) + Math.abs(zoom - targetZoom) + Math.abs(focusBlend - (focus === 'body' ? 0 : 1)) > .002
    if (moving || settling) schedule()
  }
  function schedule() { if (!disposed && !contextLost && !frame) frame = requestAnimationFrame(render) }
  const pointerMove = (event: PointerEvent) => {
    if (dragging) options.controls.turn = turnStart + (event.clientX - dragStart) * .009
    else if (event.pointerType === 'mouse') {
      const bounds = canvas.getBoundingClientRect()
      pointerX = (event.clientX - bounds.left) / bounds.width - .5
      pointerY = (event.clientY - bounds.top) / bounds.height - .5
    }
    schedule()
  }
  const pointerDown = (event: PointerEvent) => { dragging = true; dragStart = event.clientX; turnStart = options.controls.turn; canvas.setPointerCapture(event.pointerId) }
  const pointerUp = () => { dragging = false }
  const pointerLeave = () => { pointerX = 0; pointerY = 0; schedule() }
  const lost = (event: Event) => { event.preventDefault(); contextLost = true; cancelAnimationFrame(frame); frame = 0; options.onUnavailable() }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; if (visible) schedule() }, { threshold: .05 })
  intersection.observe(canvas)
  canvas.addEventListener('pointermove', pointerMove); canvas.addEventListener('pointerdown', pointerDown)
  canvas.addEventListener('pointerup', pointerUp); canvas.addEventListener('pointercancel', pointerUp)
  canvas.addEventListener('pointerleave', pointerLeave); canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('anatomy-update', schedule)
  document.addEventListener('visibilitychange', schedule); reduced.addEventListener('change', schedule)
  resize()
  return () => {
    disposed = true; cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect()
    canvas.removeEventListener('pointermove', pointerMove); canvas.removeEventListener('pointerdown', pointerDown)
    canvas.removeEventListener('pointerup', pointerUp); canvas.removeEventListener('pointercancel', pointerUp)
    canvas.removeEventListener('pointerleave', pointerLeave); canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('anatomy-update', schedule)
    document.removeEventListener('visibilitychange', schedule); reduced.removeEventListener('change', schedule)
    release()
  }
}
