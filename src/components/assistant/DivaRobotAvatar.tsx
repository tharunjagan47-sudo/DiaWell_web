import { useEffect, useRef, useState } from 'react'
import { cn } from '@/utilities/cn'
import type { DivaVoiceState } from '@/utilities/divaVoice'

export interface DivaRobotAvatarProps {
  voiceState: DivaVoiceState
  rmsLevel: number
  mouthOpenness?: number
  onOrbTap?: () => void
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  className?: string
}

const VERTEX_SHADER_SRC = `
  attribute vec2 aPosition;
  attribute vec2 aTexCoord;
  varying vec2 vUv;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
    vUv = aTexCoord;
  }
`

// GPU chroma/luma-key shader preserving visor + DW chest core crispness with transparent studio backdrop
const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  uniform sampler2D uTexture;
  varying vec2 vUv;

  void main() {
    vec4 col = texture2D(uTexture, vUv);
    float luma = dot(col.rgb, vec3(0.299, 0.587, 0.114));
    float bodyEnergy = max(col.r * 1.48, max(col.g * 1.18, luma * 1.32));

    // Preserve dark face visor & DW chest core at full crisp opacity
    vec2 visorDiff = vec2((vUv.x - 0.50) / 0.13, (vUv.y - 0.70) / 0.125);
    float inVisor = 1.0 - smoothstep(0.62, 1.0, length(visorDiff));

    vec2 chestDiff = vec2((vUv.x - 0.50) / 0.145, (vUv.y - 0.385) / 0.145);
    float inChest = 1.0 - smoothstep(0.62, 1.0, length(chestDiff));

    float key = smoothstep(0.11, 0.22, bodyEnergy);
    float alpha = max(key, max(inVisor, inChest));

    // Softly feather outer capsule perimeter & bottom-right watermark corner
    vec2 ovalDiff = vec2((vUv.x - 0.50) / 0.49, (vUv.y - 0.50) / 0.49);
    float ovalMask = 1.0 - smoothstep(0.84, 1.0, length(ovalDiff));
    float edgeBottom = smoothstep(0.0, 0.04, vUv.y);
    float edgeTop = smoothstep(0.0, 0.045, 1.0 - vUv.y);
    float watermarkMask = 1.0 - (smoothstep(0.89, 0.94, vUv.x) * (1.0 - smoothstep(0.12, 0.19, vUv.y)));
    alpha *= ovalMask * edgeBottom * edgeTop * watermarkMask;

    // Gentle contrast boost so DW emblem and cyan eyes stay crisp over dark & light backgrounds
    vec3 crispRgb = clamp((col.rgb - 0.5) * 1.06 + 0.5, 0.0, 1.0);
    gl_FragColor = vec4(crispRgb * alpha, alpha);
  }
`

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function initWebGlPipeline(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  if (!gl) return null

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }

  const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_SRC)
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC)
  if (!vs || !fs) return null

  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return null
  }

  const posBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

  const uvBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  return {
    gl,
    program,
    posBuffer,
    uvBuffer,
    texture,
    aPosition: gl.getAttribLocation(program, 'aPosition'),
    aTexCoord: gl.getAttribLocation(program, 'aTexCoord'),
    uTexture: gl.getUniformLocation(program, 'uTexture'),
    dispose: () => {
      gl.deleteTexture(texture)
      gl.deleteBuffer(posBuffer)
      gl.deleteBuffer(uvBuffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    },
  }
}

/**
 * Animated full-body DIVA Robot with GPU WebGL chroma-keyed speaking motion canvas,
 * crisp Retina scaling, procedural visor blinking, and non-obscuring DW chest voice orb.
 */
export function DivaRobotAvatar({
  voiceState,
  rmsLevel,
  mouthOpenness = 0,
  onOrbTap,
  size = 'lg',
  interactive = true,
  className,
}: DivaRobotAvatarProps) {
  const isSpeaking = voiceState === 'speaking'
  const isListening = voiceState === 'listening'
  const isThinking = voiceState === 'thinking'

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [videoReady, setVideoReady] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)

  // Periodic natural eye blinking on the static cutout visor
  useEffect(() => {
    let blinkTimeout = 0
    const interval = window.setInterval(() => {
      setIsBlinking(true)
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(false)
      }, 170)
    }, 3400)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(blinkTimeout)
    }
  }, [])

  // Play/pause speaking gesture video with crisp GPU WebGL keying (and high-DPI 2D fallback)
  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    let rafId = 0
    let active = true
    let markedReady = false

    const glPipe = initWebGlPipeline(canvas)
    const ctx2d = glPipe ? null : canvas.getContext('2d', { willReadFrequently: true })

    const renderFrame = () => {
      if (!active) return
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const dpr = Math.min(3, window.devicePixelRatio || 2)
        const displayW = canvas.clientWidth || 320
        const targetW = Math.min(video.videoWidth, Math.max(480, Math.round(displayW * dpr)))
        const targetH = Math.round((video.videoHeight / video.videoWidth) * targetW)

        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW
          canvas.height = targetH
        }

        if (glPipe) {
          const { gl, program, posBuffer, uvBuffer, texture, aPosition, aTexCoord, uTexture } =
            glPipe
          gl.viewport(0, 0, targetW, targetH)
          gl.clearColor(0, 0, 0, 0)
          gl.clear(gl.COLOR_BUFFER_BIT)

          gl.useProgram(program)
          gl.activeTexture(gl.TEXTURE0)
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
          if (uTexture) gl.uniform1i(uTexture, 0)

          gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
          gl.enableVertexAttribArray(aPosition)
          gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

          gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
          gl.enableVertexAttribArray(aTexCoord)
          gl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, 0, 0)

          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

          if (!markedReady) {
            markedReady = true
            setVideoReady(true)
          }
        } else if (ctx2d) {
          const fallbackW = Math.min(540, targetW)
          const fallbackH = Math.round((video.videoHeight / video.videoWidth) * fallbackW)
          if (canvas.width !== fallbackW || canvas.height !== fallbackH) {
            canvas.width = fallbackW
            canvas.height = fallbackH
          }
          ctx2d.drawImage(video, 0, 0, fallbackW, fallbackH)
          const img = ctx2d.getImageData(0, 0, fallbackW, fallbackH)
          const data = img.data

          for (let y = 0; y < fallbackH; y += 1) {
            const uvY = 1 - y / fallbackH
            const edgeBottom = smoothstep(0, 0.04, uvY)
            const edgeTop = smoothstep(0, 0.045, 1 - uvY)

            for (let x = 0; x < fallbackW; x += 1) {
              const idx = (y * fallbackW + x) * 4
              const r = data[idx] / 255
              const g = data[idx + 1] / 255
              const b = data[idx + 2] / 255
              const luma = r * 0.299 + g * 0.587 + b * 0.114
              const bodyEnergy = Math.max(r * 1.48, Math.max(g * 1.18, luma * 1.32))

              const uvX = x / fallbackW
              const inVisor =
                1 - smoothstep(0.62, 1.0, Math.hypot((uvX - 0.5) / 0.13, (uvY - 0.7) / 0.125))
              const inChest =
                1 - smoothstep(0.62, 1.0, Math.hypot((uvX - 0.5) / 0.145, (uvY - 0.385) / 0.145))

              const key = smoothstep(0.11, 0.22, bodyEnergy)
              let alpha = Math.max(key, Math.max(inVisor, inChest))

              const ovalMask =
                1 - smoothstep(0.84, 1.0, Math.hypot((uvX - 0.5) / 0.49, (uvY - 0.5) / 0.49))
              const watermarkMask =
                1 - smoothstep(0.89, 0.94, uvX) * (1 - smoothstep(0.12, 0.19, uvY))

              alpha *= ovalMask * edgeBottom * edgeTop * watermarkMask
              data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
            }
          }

          ctx2d.putImageData(img, 0, 0)
          if (!markedReady) {
            markedReady = true
            setVideoReady(true)
          }
        }
      }

      if (!video.paused && !video.ended) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    if (isSpeaking) {
      video.currentTime = 0
      void video
        .play()
        .then(() => {
          if (active) {
            rafId = requestAnimationFrame(renderFrame)
          }
        })
        .catch(() => {
          setVideoReady(false)
        })
    } else {
      video.pause()
      video.currentTime = 0
    }

    return () => {
      active = false
      if (rafId) cancelAnimationFrame(rafId)
      glPipe?.dispose()
    }
  }, [isSpeaking])

  const dimensionClass =
    size === 'lg'
      ? 'h-72 w-72 sm:h-80 sm:w-80'
      : size === 'md'
        ? 'h-48 w-48'
        : 'h-20 w-20'

  const effectiveRms = isListening
    ? Math.max(0.14, Math.min(1, rmsLevel))
    : isSpeaking
      ? 0.35 + mouthOpenness * 0.65
      : isThinking
        ? 0.45
        : 0.06

  const showVideoLayer = isSpeaking && videoReady

  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none',
        dimensionClass,
        className,
      )}
    >
      {/* Decoded source video element kept off-screen with non-zero dimensions so iOS WebKit decodes smoothly */}
      <video
        ref={videoRef}
        src="/diva/diva_voice_motion.mp4"
        muted
        loop
        playsInline
        preload="auto"
        className="pointer-events-none fixed -left-[9999px] top-0 h-8 w-8 opacity-[0.001]"
      />

      {/* Ambient halo behind DIVA matching voice state */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-6 rounded-full blur-2xl transition-all duration-300',
          isListening && 'bg-cyan-400/25 scale-105',
          isThinking && 'bg-fuchsia-500/25 scale-105',
          isSpeaking && 'bg-emerald-400/20 scale-105',
          voiceState === 'idle' && 'bg-purple-500/18',
          voiceState === 'error' && 'bg-rose-500/20',
        )}
      />

      {/* Levitating robot stage */}
      <div className="dw-diva-float relative h-full w-full">
        {/* High-DPI GPU-keyed speaking gesture canvas */}
        <canvas
          ref={canvasRef}
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-200',
            showVideoLayer ? 'opacity-100' : 'opacity-0',
          )}
        />

        {/* High-res DIVA robot cutout for idle / listening / thinking (and seamless fallback) */}
        <div
          className={cn(
            'relative h-full w-full transition-opacity duration-200',
            showVideoLayer ? 'opacity-0' : 'opacity-100',
          )}
        >
          <img
            src="/diva/diva_robot_cutout.png"
            alt="DIVA Voice Assistant Robot"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(124,58,237,0.38)]"
          />

          {/* Natural eye blink overlay synced to visor coordinates */}
          {isBlinking && (
            <div className="pointer-events-none absolute inset-0">
              <div
                className="absolute h-[5%] w-[8%] rounded-full bg-[#0A111D]/90 border-t-2 border-cyan-300"
                style={{ left: '35%', top: '23%' }}
              />
              <div
                className="absolute h-[5%] w-[8%] rounded-full bg-[#0A111D]/90 border-t-2 border-cyan-300"
                style={{ left: '57%', top: '23%' }}
              />
            </div>
          )}

          {/* Expressive glowing speech mouth wave on cutout if motion video hasn't painted yet */}
          {isSpeaking && !videoReady && (
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
              style={{
                top: '32%',
                width: `${10 + mouthOpenness * 5}%`,
                height: `${2 + mouthOpenness * 3}%`,
              }}
            />
          )}
        </div>

        {/* Interactive DW Chest Voice Orb — clear center so DW emblem stays razor sharp */}
        {interactive && (
          <button
            type="button"
            onClick={onOrbTap}
            aria-label={
              isListening
                ? 'Stop listening'
                : isSpeaking
                  ? 'Interrupt DIVA and speak'
                  : 'Tap DW logo to speak'
            }
            className="group absolute left-1/2 top-[61.5%] -translate-x-1/2 -translate-y-1/2 flex h-[28%] w-[28%] cursor-pointer items-center justify-center rounded-full focus:outline-none"
          >
            {/* Outer expanding ripple wave when listening / thinking / speaking */}
            {(isListening || isThinking || isSpeaking) && (
              <span
                className={cn(
                  'pointer-events-none absolute inset-0 rounded-full border-2 animate-ping',
                  isThinking
                    ? 'border-pink-400/70'
                    : isSpeaking
                      ? 'border-emerald-300/60'
                      : 'border-cyan-300/75',
                )}
              />
            )}

            {/* Hollow perimeter plasma ring (transparent center keeps DW logo ultra-clear) */}
            <span
              className={cn(
                'pointer-events-none absolute inset-0 rounded-full transition-transform duration-150',
                isListening || isThinking || isSpeaking
                  ? 'opacity-100'
                  : 'opacity-50 group-hover:opacity-90',
              )}
              style={{
                transform: `scale(${1 + effectiveRms * 0.22})`,
                background: isThinking
                  ? 'radial-gradient(circle, transparent 42%, rgba(244,114,182,0.48) 64%, transparent 82%)'
                  : isSpeaking
                    ? 'radial-gradient(circle, transparent 44%, rgba(52,211,153,0.42) 64%, transparent 82%)'
                    : isListening
                      ? 'radial-gradient(circle, transparent 42%, rgba(34,211,238,0.52) 64%, transparent 82%)'
                      : 'radial-gradient(circle, transparent 44%, rgba(168,85,247,0.34) 64%, transparent 82%)',
              }}
            />

            {/* Crisp outer ring highlight */}
            <span
              className={cn(
                'pointer-events-none absolute inset-[8%] rounded-full border transition-colors',
                isListening
                  ? 'border-cyan-300/90 shadow-[0_0_16px_rgba(34,211,238,0.65)]'
                  : isThinking
                    ? 'border-pink-400/90 shadow-[0_0_16px_rgba(244,114,182,0.65)]'
                    : isSpeaking
                      ? 'border-emerald-300/85 shadow-[0_0_14px_rgba(52,211,153,0.55)]'
                      : 'border-purple-300/55 group-hover:border-cyan-300/80',
              )}
            />
          </button>
        )}
      </div>
    </div>
  )
}
