'use client'

import { useEffect, useRef } from 'react'
import styles from './entry.module.css'

const mapUrl = '/jupiter-texture.webp'

const vertexSource = `
  attribute vec2 position;
  varying vec2 point;

  void main() {
    point = position;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const fragmentSource = `
  precision mediump float;
  varying vec2 point;
  uniform sampler2D surface;
  uniform vec2 rotation;

  void main() {
    vec2 p = point / 0.95;
    float distanceFromCenter = length(p);
    if (distanceFromCenter > 1.0) discard;

    vec3 normal = vec3(p, sqrt(max(1.0 - dot(p, p), 0.0)));
    float tilt = rotation.y;
    float yaw = rotation.x;
    vec3 tilted = vec3(normal.x, cos(tilt) * normal.y - sin(tilt) * normal.z,
      sin(tilt) * normal.y + cos(tilt) * normal.z);
    vec3 facing = vec3(cos(yaw) * tilted.x + sin(yaw) * tilted.z, tilted.y,
      -sin(yaw) * tilted.x + cos(yaw) * tilted.z);
    float longitude = fract(0.5 + atan(facing.x, facing.z) / 6.2831853);
    float latitude = acos(clamp(facing.y, -1.0, 1.0)) / 3.1415927;
    vec3 clouds = texture2D(surface, vec2(longitude, latitude)).rgb;

    float sun = max(0.0, dot(normal, normalize(vec3(-0.69, 0.53, 0.58))));
    float light = 0.12 + 0.91 * pow(sun, 0.69);
    float rim = pow(1.0 - normal.z, 3.8) * (0.12 + sun * 0.55);
    vec3 color = clouds * light + rim * vec3(0.38, 0.23, 0.12);
    float edge = 1.0 - smoothstep(0.993, 1.0, distanceFromCenter);
    gl_FragColor = vec4(color, edge);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  gl.deleteShader(shader)
  return null
}

function createGlobe(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false })
  if (!gl) return null

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  const geometry = gl.createBuffer()
  const texture = gl.createTexture()

  const dispose = () => {
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    gl.deleteProgram(program)
    gl.deleteBuffer(geometry)
    gl.deleteTexture(texture)
  }

  if (!vertex || !fragment || !program || !geometry || !texture) {
    dispose()
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose()
    return null
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  const rotation = gl.getUniformLocation(program, 'rotation')

  return {
    draw(yaw: number, tilt: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(rotation, yaw, tilt)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose,
  }
}

export function JupiterScene({ className }: { className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ancestor = canvas?.closest('[data-jupiter-stage]')
    if (!canvas || !ancestor) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const image = new Image()
    let stopRendering: (() => void) | undefined

    image.onload = () => {
      const globe = createGlobe(canvas, image)
      if (!globe) return

      let frame = 0
      let targetYaw = 0
      let targetTilt = 0
      let yaw = 0
      let tilt = 0

      function paint() {
        frame = 0
        yaw += (targetYaw - yaw) * 0.12
        tilt += (targetTilt - tilt) * 0.12
        globe?.draw(yaw, tilt - 0.09)
        if (Math.abs(targetYaw - yaw) + Math.abs(targetTilt - tilt) > 0.001) schedule()
      }

      function schedule() {
        if (!frame) frame = requestAnimationFrame(paint)
      }

      function resize() {
        if (!canvas) return
        const size = Math.min(1300, Math.max(1, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1))))
        canvas.width = size
        canvas.height = size
        schedule()
      }

      function reset() {
        targetYaw = 0
        targetTilt = 0
        if (motion.matches) {
          yaw = 0
          tilt = 0
        }
        schedule()
      }

      function move(event: Event) {
        if (!(event instanceof PointerEvent) || event.pointerType === 'touch' || motion.matches) return
        const bounds = ancestor?.getBoundingClientRect()
        if (!bounds?.width || !bounds.height) return
        targetYaw = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2.6
        targetTilt = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.65
        schedule()
      }

      function handleContextLoss() {
        canvas?.removeAttribute('data-drawn')
        stopRendering?.()
      }

      const observer = new ResizeObserver(resize)
      observer.observe(canvas)
      ancestor.addEventListener('pointermove', move)
      ancestor.addEventListener('pointerleave', reset)
      canvas.addEventListener('webglcontextlost', handleContextLoss)
      motion.addEventListener('change', reset)
      resize()
      canvas.dataset.drawn = 'true'

      stopRendering = () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
        ancestor.removeEventListener('pointermove', move)
        ancestor.removeEventListener('pointerleave', reset)
        canvas.removeEventListener('webglcontextlost', handleContextLoss)
        motion.removeEventListener('change', reset)
        delete canvas.dataset.drawn
        globe.dispose()
      }
    }
    image.src = mapUrl

    return () => {
      image.onload = null
      stopRendering?.()
    }
  }, [])

  return (
    <div aria-hidden="true" className={`${styles.scene} ${className}`}>
      <div className={styles.orbit} />
      <div className={styles.orbitOuter} />
      <div className={styles.planet}>
        <div className={styles.planetFallback} />
        <canvas ref={canvasRef} className={styles.globe} />
      </div>
      <div className={styles.starAccent} />
    </div>
  )
}
