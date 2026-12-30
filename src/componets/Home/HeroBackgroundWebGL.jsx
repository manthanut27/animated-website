import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const PALETTE = {
  bgDeep: 0x111112,
  charcoal: 0x161617,
  accent: 0x9db49a,
  accentBright: 0xb7cbb3,
  warmStone: 0xecebe6,
  mutedStone: 0x8a8a84,
}

const BACKDROP_VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

const BACKDROP_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uAspect;
  uniform float uHover;
  uniform float uColorShift;
  uniform vec2 uGlowCenter;
  uniform vec3 uBgDeep;
  uniform vec3 uAccent;
  uniform vec3 uStone;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 aspectScale = vec2(max(uAspect, 0.75), 1.0);
    vec2 p = (vUv - uGlowCenter) * aspectScale;
    float d = length(p);

    // Slow breathing moss-sage atmospheric backlight behind the right-hand 3D card stage
    float breath = 1.0 + sin(uTime * 0.42) * 0.06;
    float primaryGlow = exp(-d * d * (2.35 - uHover * 0.25)) * breath;

    // Secondary softer warm-stone bloom slightly offset up-left from the primary halo
    vec2 p2 = (vUv - (uGlowCenter + vec2(-0.14, 0.16))) * aspectScale;
    float d2 = length(p2);
    float secondaryGlow = exp(-d2 * d2 * 3.1);

    // Editorial darkroom vignette hugging outer corners
    vec2 vc = (vUv - 0.5) * vec2(1.05, 1.12);
    float vig = smoothstep(0.28, 1.05, length(vc));

    // Gentle per-plate tint drift kept strictly inside sage <-> warm stone
    vec3 stageTint = mix(uAccent, uStone, 0.22 + uColorShift * 0.28);
    vec3 glowColor = stageTint * primaryGlow * (0.14 + uHover * 0.085)
                   + mix(uStone, uAccent, 0.35) * secondaryGlow * (0.045 + uHover * 0.02);

    // Subtle film-grain dither so dark gradients never band
    float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 61.7) - 0.5) * 0.012;

    vec3 color = mix(glowColor, uBgDeep, vig * 0.52) + grain;
    float glowAlpha = primaryGlow * (0.34 + uHover * 0.11) + secondaryGlow * 0.12;
    float vigAlpha = vig * 0.46;
    float alpha = clamp(max(glowAlpha, vigAlpha), 0.0, 0.72);

    gl_FragColor = vec4(color, alpha);
  }
`

const TERRAIN_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uPhase;
  uniform float uHover;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalEst;

  // Smooth 2D value noise for calm, organic topographic mist
  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.48;
    }
    return value;
  }

  float sampleHeight(vec2 xy) {
    float t = uTime * 0.16;
    vec2 p = xy * 0.24 + vec2(t * 0.55 + uPhase * 0.35, -t * 0.28 + uPhase * 0.18);

    // Primary multi-octave topographic drift
    float n1 = fbm(p);
    float n2 = fbm(p * 1.45 - vec2(t * 0.35, t * 0.22));
    float baseWave = (n1 * 0.72 + n2 * 0.38 - 0.55) * 2.65;

    // Sweeping silk harmonic swell echoing the orbital horizon
    float swell = sin(xy.x * 0.32 + uTime * 0.28 + uPhase) * cos(xy.y * 0.26 - uTime * 0.21) * 0.62;

    // Subtle localized ripple energized on card hover
    float distRight = length(xy - vec2(2.6, -0.5) - uPointer * 0.9);
    float hoverRipple = sin(distRight * 1.45 - uTime * 1.65) * exp(-distRight * 0.22) * (0.28 * uHover);

    // Gentle amphitheater lift behind the right-hand 3D plate stage
    float stageLift = exp(-dot(xy - vec2(2.9, 1.4), xy - vec2(2.9, 1.4)) * 0.032) * 0.85;

    return baseWave + swell + hoverRipple + stageLift;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float h = sampleHeight(pos.xy);
    float eps = 0.22;
    float hx = sampleHeight(pos.xy + vec2(eps, 0.0));
    float hy = sampleHeight(pos.xy + vec2(0.0, eps));

    pos.z += h;
    vElevation = h;
    vNormalEst = normalize(vec3(h - hx, h - hy, eps * 1.35));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const TERRAIN_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uHover;
  uniform float uColorShift;
  uniform vec3 uAccent;
  uniform vec3 uStone;
  uniform vec3 uMuted;

  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalEst;

  void main() {
    // Anti-aliased topographic contour lines via screen-space derivatives
    float contourScale = 4.6;
    float coord = vElevation * contourScale;
    float f = abs(fract(coord - 0.5) - 0.5);
    float fw = max(fwidth(coord), 0.001);
    float minorLine = 1.0 - smoothstep(0.0, fw * 1.35, f);

    // Major index contour every 4th elevation band
    float majorCoord = vElevation * (contourScale * 0.25);
    float fm = abs(fract(majorCoord - 0.5) - 0.5);
    float fwm = max(fwidth(majorCoord), 0.001);
    float majorLine = 1.0 - smoothstep(0.0, fwm * 1.55, fm);

    // Soft silk shading across ridges (editorial darkroom lighting from upper-left & moss rim from right)
    vec3 n = normalize(vNormalEst);
    float keyLight = clamp(dot(n, normalize(vec3(-0.55, 0.45, 0.72))), 0.0, 1.0);
    float rimLight = clamp(dot(n, normalize(vec3(0.75, 0.25, 0.55))), 0.0, 1.0);
    float ridgeMask = smoothstep(-0.75, 1.45, vElevation);

    // Subtle traveling mist pulse across contour crests
    float mistWave = 0.5 + 0.5 * sin(vUv.x * 5.2 - uTime * 0.28 + vElevation * 1.4);

    // Spatial fade so edges dissolve smoothly into deep graphite darkness
    float edgeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
    float stageBias = smoothstep(0.05, 0.82, vUv.x);
    float fade = edgeX * edgeY;

    // Color composition strictly within graphite / warm stone / moss sage
    vec3 accentShifted = mix(uAccent, uStone, uColorShift * 0.22);
    vec3 silkColor = mix(uMuted, accentShifted, rimLight * 0.65 + stageBias * 0.32) * (0.045 + keyLight * 0.065 + ridgeMask * 0.04);

    vec3 minorColor = mix(uStone, accentShifted, 0.28 + stageBias * 0.25);
    vec3 majorColor = mix(accentShifted, uStone, 0.18 + mistWave * 0.18);

    float minorStrength = minorLine * (0.11 + ridgeMask * 0.07 + uHover * 0.045);
    float majorStrength = majorLine * (0.24 + stageBias * 0.11 + uHover * 0.12 + mistWave * 0.04);

    vec3 color = silkColor + minorColor * minorStrength + majorColor * majorStrength;
    float alpha = (minorStrength * 0.72 + majorStrength * 0.92 + ridgeMask * 0.045 * (0.55 + rimLight * 0.45)) * fade;
    alpha = clamp(alpha, 0.0, 0.68);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, alpha);
  }
`

function buildArcGeometry(radiusX, radiusY, startAngle, endAngle, segments = 128) {
  const pts = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const a = startAngle + (endAngle - startAngle) * t
    pts.push(new THREE.Vector3(Math.cos(a) * radiusX, Math.sin(a) * radiusY, 0))
  }
  return new THREE.BufferGeometry().setFromPoints(pts)
}

function buildDialTicksGeometry(innerR, outerR, majorInnerR, majorOuterR, count = 48) {
  const positions = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const isMajor = i % 6 === 0
    const r0 = isMajor ? majorInnerR : innerR
    const r1 = isMajor ? majorOuterR : outerR
    positions.push(
      Math.cos(a) * r0,
      Math.sin(a) * r0,
      0,
      Math.cos(a) * r1,
      Math.sin(a) * r1,
      0
    )
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return geo
}

export default function HeroBackgroundWebGL({
  isPlaying = true,
  activeIndex = 0,
  isHovering = false,
  className = '',
}) {
  const containerRef = useRef(null)
  const [contextLost, setContextLost] = useState(false)

  const propsRef = useRef({
    isPlaying,
    activeIndex,
    isHovering,
  })

  useEffect(() => {
    propsRef.current = {
      isPlaying,
      activeIndex,
      isHovering,
    }
  }, [isPlaying, activeIndex, isHovering])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const mediaQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null
    let prefersReducedMotion = mediaQuery ? mediaQuery.matches : false

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches
    }
    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleMotionChange)
    }

    let renderer
    let initFailed = false
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      initFailed = true
      queueMicrotask(() => {
        if (initFailed) setContextLost(true)
      })
      return () => {
        initFailed = false
        if (mediaQuery?.removeEventListener) {
          mediaQuery.removeEventListener('change', handleMotionChange)
        }
      }
    }

    const capDpr = () => Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(capDpr())
    renderer.setSize(
      container.clientWidth || window.innerWidth || 1280,
      container.clientHeight || window.innerHeight || 720
    )
    renderer.setClearColor(PALETTE.bgDeep, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const canvas = renderer.domElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.style.pointerEvents = 'none'
    canvas.setAttribute('aria-hidden', 'true')
    container.appendChild(canvas)

    const onContextLost = (event) => {
      event.preventDefault()
      setContextLost(true)
    }
    const onContextRestored = () => {
      setContextLost(false)
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false)
    canvas.addEventListener('webglcontextrestored', onContextRestored, false)

    // Scene & Camera
    const scene = new THREE.Scene()
    const initW = container.clientWidth || window.innerWidth || 1280
    const initH = container.clientHeight || window.innerHeight || 720
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60)
    camera.position.set(0, 0.85, 8.8)

    // Resource tracking for complete disposal
    const geometries = []
    const materials = []
    const trackGeo = (geo) => {
      geometries.push(geo)
      return geo
    }
    const trackMat = (mat) => {
      materials.push(mat)
      return mat
    }

    const accentColor = new THREE.Color(PALETTE.accent)
    const stoneColor = new THREE.Color(PALETTE.warmStone)
    const mutedColor = new THREE.Color(PALETTE.mutedStone)
    const bgDeepColor = new THREE.Color(PALETTE.bgDeep)

    // 1. Ambient radial backlight & subtle darkroom vignette quad
    const backdropGeo = trackGeo(new THREE.PlaneGeometry(2, 2))
    const backdropMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTime: { value: 0 },
          uAspect: { value: initW / initH },
          uHover: { value: 0 },
          uColorShift: { value: 0 },
          uGlowCenter: { value: new THREE.Vector2(0.7, 0.48) },
          uBgDeep: { value: bgDeepColor },
          uAccent: { value: accentColor },
          uStone: { value: stoneColor },
        },
        vertexShader: BACKDROP_VERTEX_SHADER,
        fragmentShader: BACKDROP_FRAGMENT_SHADER,
      })
    )
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat)
    backdropMesh.frustumCulled = false
    backdropMesh.renderOrder = -10
    scene.add(backdropMesh)

    // World root for gentle damped parallax
    const worldGroup = new THREE.Group()
    scene.add(worldGroup)

    // 2. Full-bleed 3D flowing topographic mist / silk contour horizon
    const terrainGeo = trackGeo(new THREE.PlaneGeometry(26, 16, 136, 86))
    const terrainMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: 0 },
          uHover: { value: 0 },
          uColorShift: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uAccent: { value: accentColor },
          uStone: { value: stoneColor },
          uMuted: { value: mutedColor },
        },
        vertexShader: TERRAIN_VERTEX_SHADER,
        fragmentShader: TERRAIN_FRAGMENT_SHADER,
      })
    )
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat)
    terrainMesh.rotation.x = -Math.PI * 0.34
    terrainMesh.rotation.z = -0.05
    terrainMesh.position.set(0.15, -1.65, -2.6)
    terrainMesh.renderOrder = -2
    worldGroup.add(terrainMesh)

    // 3. Sculptural 3D harmonic halo arcs & vernier dial echoing HeroWebGL.jsx
    const haloGroup = new THREE.Group()
    haloGroup.position.set(2.45, 0.28, -4.6)
    haloGroup.renderOrder = -1
    worldGroup.add(haloGroup)

    const outerHaloMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.warmStone,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
      })
    )
    const primaryArcMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.accent,
        transparent: true,
        opacity: 0.17,
        depthWrite: false,
      })
    )
    const innerArcMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.accentBright,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
      })
    )
    const tickMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.warmStone,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
      })
    )

    // Full outer hairline ring
    const outerRing = new THREE.LineLoop(
      trackGeo(buildArcGeometry(4.15, 4.15, 0, Math.PI * 2, 160)),
      outerHaloMat
    )
    outerRing.rotation.set(0.42, -0.32, 0.12)
    haloGroup.add(outerRing)

    // Counter-rotating sweeping sage arc
    const primaryArc = new THREE.Line(
      trackGeo(buildArcGeometry(3.55, 3.2, -0.5, Math.PI * 1.18, 128)),
      primaryArcMat
    )
    primaryArc.rotation.set(-0.34, 0.26, 0.4)
    haloGroup.add(primaryArc)

    // Secondary elliptical harmonic arc
    const innerArc = new THREE.Line(
      trackGeo(buildArcGeometry(2.75, 2.55, 1.1, Math.PI * 2.15, 112)),
      innerArcMat
    )
    innerArc.rotation.set(0.62, 0.18, -0.25)
    haloGroup.add(innerArc)

    // Hairline vernier tick ring echoing the HeroWebGL dial
    const tickRing = new THREE.LineSegments(
      trackGeo(buildDialTicksGeometry(3.86, 4.02, 3.74, 4.06, 48)),
      tickMat
    )
    tickRing.rotation.copy(outerRing.rotation)
    haloGroup.add(tickRing)

    // Track pointer smoothly via passive window listener so pointer-events stay none
    const pointerTarget = { x: 0, y: 0 }
    const pointerCurrent = { x: 0, y: 0 }

    const onWindowPointerMove = (event) => {
      if (!window.innerWidth || !window.innerHeight) return
      const nx = (event.clientX / window.innerWidth) * 2 - 1
      const ny = -((event.clientY / window.innerHeight) * 2 - 1)
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1)
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1)
    }

    const onDocumentPointerLeave = () => {
      pointerTarget.x = 0
      pointerTarget.y = 0
    }

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true })
    document.addEventListener('mouseleave', onDocumentPointerLeave)

    // Responsive sizing
    const haloTargetPos = new THREE.Vector3(2.45, 0.28, -4.6)
    const glowTarget = new THREE.Vector2(0.7, 0.48)

    const updateSize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return

      const aspect = w / h
      camera.aspect = aspect
      camera.position.z = w < 640 ? 9.8 : w < 1024 ? 9.2 : 8.8
      camera.updateProjectionMatrix()

      backdropMat.uniforms.uAspect.value = aspect

      // Keep atmospheric backlight & halo aligned behind the hero 3D card stage
      if (w >= 960) {
        haloTargetPos.set(2.45, 0.28, -4.6)
        glowTarget.set(0.7, 0.48)
      } else if (w >= 640) {
        haloTargetPos.set(1.2, 0.2, -5.0)
        glowTarget.set(0.6, 0.46)
      } else {
        haloTargetPos.set(0.0, 0.1, -5.4)
        glowTarget.set(0.5, 0.44)
      }

      renderer.setPixelRatio(capDpr())
      renderer.setSize(w, h)
    }

    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(container)
    updateSize()

    // Animation loop
    let rafId = 0
    let lastTime = performance.now()
    let flowTime = 0
    let ringTime = 0
    let hoverAmount = 0
    let phaseCurrent = (propsRef.current.activeIndex || 0) * 0.65
    let colorShiftCurrent = 0

    const animate = (now) => {
      rafId = requestAnimationFrame(animate)

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const {
        isPlaying: playing,
        activeIndex: activeIdx,
        isHovering: hovering,
      } = propsRef.current

      const hoverTarget = hovering ? 1 : 0
      const hoverDamp = 1 - Math.exp(-dt * 4.2)
      hoverAmount += (hoverTarget - hoverAmount) * hoverDamp

      // Gentle per-plate contour phase & warm-stone/sage bias
      const safeIndex = Number.isFinite(activeIdx) ? activeIdx : 0
      const phaseTarget = safeIndex * 0.65
      const shiftTarget = 0.5 + 0.5 * Math.sin(safeIndex * 1.15)
      const stateDamp = 1 - Math.exp(-dt * 2.4)
      phaseCurrent += (phaseTarget - phaseCurrent) * stateDamp
      colorShiftCurrent += (shiftTarget - colorShiftCurrent) * stateDamp

      // Respect prefers-reduced-motion and isPlaying pause toggle
      if (playing && !prefersReducedMotion) {
        const speedBoost = 1 + hoverAmount * 0.52
        flowTime += dt * speedBoost
        ringTime += dt * (1 + hoverAmount * 0.4)
      }

      // Smooth damped pointer parallax
      const parallaxDamp = 1 - Math.exp(-dt * (prefersReducedMotion ? 2.0 : 3.8))
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * parallaxDamp
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * parallaxDamp

      const parallaxScale = prefersReducedMotion ? 0.15 : 1.0
      camera.position.x = pointerCurrent.x * 0.38 * parallaxScale
      camera.position.y = 0.85 + pointerCurrent.y * 0.2 * parallaxScale
      camera.lookAt(
        pointerCurrent.x * 0.14 * parallaxScale,
        -0.18 + pointerCurrent.y * 0.08 * parallaxScale,
        -2.2
      )

      worldGroup.rotation.y = pointerCurrent.x * 0.032 * parallaxScale
      worldGroup.rotation.x = -pointerCurrent.y * 0.02 * parallaxScale

      // Update backdrop glow uniforms
      backdropMat.uniforms.uTime.value = flowTime
      backdropMat.uniforms.uHover.value = hoverAmount
      backdropMat.uniforms.uColorShift.value = colorShiftCurrent
      backdropMat.uniforms.uGlowCenter.value.lerp(glowTarget, stateDamp)

      // Update topographic contour shader uniforms
      terrainMat.uniforms.uTime.value = flowTime
      terrainMat.uniforms.uPhase.value = phaseCurrent
      terrainMat.uniforms.uHover.value = hoverAmount
      terrainMat.uniforms.uColorShift.value = colorShiftCurrent
      terrainMat.uniforms.uPointer.value.set(
        pointerCurrent.x * parallaxScale,
        pointerCurrent.y * parallaxScale
      )

      // Update counter-rotating sculptural halo rings
      haloGroup.position.lerp(haloTargetPos, stateDamp)
      outerRing.rotation.z = 0.12 + ringTime * 0.045
      tickRing.rotation.z = 0.12 + ringTime * 0.045
      primaryArc.rotation.z = 0.4 - ringTime * 0.075
      primaryArc.rotation.y = 0.26 + Math.sin(ringTime * 0.18) * 0.14
      innerArc.rotation.z = -0.25 + ringTime * 0.105
      innerArc.rotation.x = 0.62 + Math.cos(ringTime * 0.15) * 0.1

      outerHaloMat.opacity = 0.075 + hoverAmount * 0.05
      primaryArcMat.opacity = 0.15 + hoverAmount * 0.12
      innerArcMat.opacity = 0.095 + hoverAmount * 0.08
      tickMat.opacity = 0.08 + hoverAmount * 0.05

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()

      window.removeEventListener('pointermove', onWindowPointerMove)
      document.removeEventListener('mouseleave', onDocumentPointerLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)

      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMotionChange)
      }

      geometries.forEach((geo) => geo.dispose())
      materials.forEach((mat) => mat.dispose())

      renderer.dispose()
      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
    }
  }, [])

  if (contextLost) {
    return (
      <div
        className={`pointer-events-none h-full w-full ${className}`}
        aria-hidden="true"
        data-webgl-bg="fallback"
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none h-full w-full overflow-hidden select-none ${className}`}
      aria-hidden="true"
      data-webgl-bg="true"
    />
  )
}
