import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const CARD_WIDTH = 2.04
const CARD_HEIGHT = 1.38
const CARD_DEPTH = 0.055
const CARD_BEVEL = 0.022
const CARD_RADIUS = 0.09
const PHOTO_PAD = 0.075
const PHOTO_WIDTH = CARD_WIDTH - PHOTO_PAD * 2
const PHOTO_HEIGHT = CARD_HEIGHT - PHOTO_PAD * 2
const PHOTO_ASPECT = PHOTO_WIDTH / PHOTO_HEIGHT

const COLORS = {
  bgDeep: 0x111112,
  frame: 0x1d1d20,
  frameRaised: 0x26262a,
  textPrimary: '#ecebe6',
  textMuted: '#8a8a84',
  accent: 0x9db49a,
  accentHex: '#9db49a',
  warmStone: 0xecebe6,
}

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape()
  const hw = width / 2
  const hh = height / 2
  const r = Math.min(radius, hw, hh)

  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r)
  shape.lineTo(hw, hh - r)
  shape.quadraticCurveTo(hw, hh, hw - r, hh)
  shape.lineTo(-hw + r, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r)
  shape.lineTo(-hw, -hh + r)
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh)

  return shape
}

function createRoundedRectPoints(width, height, radius, segments = 8) {
  const shape = createRoundedRectShape(width, height, radius)
  const pts2d = shape.getPoints(segments)
  return pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0))
}

function createPlateGeometry() {
  const shape = createRoundedRectShape(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: CARD_DEPTH,
    bevelEnabled: true,
    bevelThickness: CARD_BEVEL,
    bevelSize: CARD_BEVEL,
    bevelSegments: 3,
    curveSegments: 10,
  })
  geo.center()
  return geo
}

function createPlaceholderTexture(card, index, total) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  grad.addColorStop(0, '#18181a')
  grad.addColorStop(0.55, '#1f2022')
  grad.addColorStop(1, '#141516')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Hairline inner border
  ctx.strokeStyle = 'rgba(236, 235, 230, 0.12)'
  ctx.lineWidth = 2
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56)

  // Moss sage corner ticks
  ctx.strokeStyle = 'rgba(157, 180, 154, 0.65)'
  ctx.lineWidth = 3
  const t = 22
  // top-left
  ctx.beginPath()
  ctx.moveTo(28, 28 + t)
  ctx.lineTo(28, 28)
  ctx.lineTo(28 + t, 28)
  ctx.stroke()
  // bottom-right
  ctx.beginPath()
  ctx.moveTo(canvas.width - 28 - t, canvas.height - 28)
  ctx.lineTo(canvas.width - 28, canvas.height - 28)
  ctx.lineTo(canvas.width - 28, canvas.height - 28 - t)
  ctx.stroke()

  const labelIdx = String(index + 1).padStart(2, '0')
  const labelTot = String(total).padStart(2, '0')
  ctx.fillStyle = COLORS.accentHex
  ctx.font = '500 22px monospace'
  ctx.fillText(`FRAME ${labelIdx} / ${labelTot}`, 56, 86)

  ctx.fillStyle = COLORS.textPrimary
  ctx.font = '400 44px Georgia, serif'
  ctx.fillText(card?.title || 'Archive Plate', 56, canvas.height - 108)

  ctx.fillStyle = COLORS.textMuted
  ctx.font = '400 22px sans-serif'
  ctx.fillText(card?.collection || 'Japan Archive', 56, canvas.height - 68)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createBackplateTexture(card, index, total) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  // Matte darkroom anodized back
  const grad = ctx.createRadialGradient(384, 210, 40, 384, 256, 460)
  grad.addColorStop(0, '#242527')
  grad.addColorStop(1, '#141416')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Hairline frame
  ctx.strokeStyle = 'rgba(236, 235, 230, 0.1)'
  ctx.lineWidth = 2
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60)

  // Subtle horizontal contact-sheet rule
  ctx.strokeStyle = 'rgba(157, 180, 154, 0.25)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(64, 326)
  ctx.lineTo(canvas.width - 64, 326)
  ctx.stroke()

  const labelIdx = String(index + 1).padStart(2, '0')
  const labelTot = String(total).padStart(2, '0')

  // Subtle dot mark
  ctx.fillStyle = COLORS.accentHex
  ctx.beginPath()
  ctx.arc(74, 84, 6, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = COLORS.textMuted
  ctx.font = '500 22px monospace'
  ctx.fillText(`JAPAN ARCHIVE  ·  ${labelIdx} / ${labelTot}`, 96, 92)

  ctx.fillStyle = COLORS.textPrimary
  ctx.font = '400 42px Georgia, serif'
  ctx.fillText(card?.title || 'Untitled Plate', 64, 238)

  ctx.fillStyle = '#a5a5a0'
  ctx.font = '400 23px sans-serif'
  const note = card?.note || card?.collection || 'Archival darkroom study'
  ctx.fillText(note.slice(0, 44), 64, 286)

  ctx.fillStyle = COLORS.accentHex
  ctx.font = '500 18px monospace'
  ctx.fillText((card?.collection || 'COLLECTION').toUpperCase(), 64, 382)

  ctx.fillStyle = 'rgba(236, 235, 230, 0.4)'
  ctx.font = '400 18px monospace'
  ctx.fillText('35MM / DIGITAL CONTACT PLATE', 64, 424)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createSoftParticleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  grad.addColorStop(0.35, 'rgba(236, 235, 230, 0.45)')
  grad.addColorStop(1, 'rgba(236, 235, 230, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function applyCoverCrop(texture, targetAspect) {
  const img = texture.image
  if (!img || !img.width || !img.height) return
  const imgAspect = img.width / img.height
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping

  if (imgAspect > targetAspect) {
    const scale = targetAspect / imgAspect
    texture.repeat.set(scale, 1)
    texture.offset.set((1 - scale) / 2, 0)
  } else {
    const scale = imgAspect / targetAspect
    texture.repeat.set(1, scale)
    texture.offset.set(0, (1 - scale) / 2)
  }
  texture.needsUpdate = true
}

function createSheenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uActive: { value: 0 },
      uAccent: { value: new THREE.Color(COLORS.accent) },
      uStone: { value: new THREE.Color(COLORS.warmStone) },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uHover;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(uv.x * 5.0 + uTime * 2.4) * cos(uv.y * 4.0 - uTime * 1.6);
        pos.z += wave * 0.012 * uHover;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHover;
      uniform float uActive;
      uniform vec3 uAccent;
      uniform vec3 uStone;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - clamp(abs(dot(vNormalView, viewDir)), 0.0, 1.0), 2.4);

        // Soft diagonal museum glass specular sweep
        float sweepCenter = fract(uTime * (0.12 + uHover * 0.24)) * 2.4 - 0.7;
        float diag = (vUv.x * 0.78 + vUv.y * 0.36);
        float sweep = smoothstep(0.24, 0.0, abs(diag - sweepCenter));
        float sweepStrength = sweep * (0.04 + uHover * 0.16 + uActive * 0.05);

        // Subtle inner edge moss-sage highlight on focus
        float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float borderGlow = smoothstep(0.08, 0.0, edgeDist) * (uHover * 0.34 + uActive * 0.12);

        vec3 color = mix(uStone, uAccent, 0.45) * (sweepStrength + fresnel * (0.05 + uHover * 0.14))
                   + uAccent * borderGlow;
        float alpha = clamp(sweepStrength + borderGlow + fresnel * (0.03 + uHover * 0.12), 0.0, 0.55);

        gl_FragColor = vec4(color, alpha);
      }
    `,
  })
}

export default function HeroWebGL({
  cards = [],
  activeIndex = 0,
  hoveredIndex = null,
  isPlaying = true,
  onActiveChange,
  onCardClick,
  className = '',
}) {
  const containerRef = useRef(null)
  const [contextLost, setContextLost] = useState(false)

  // Keep latest props in refs so the animation loop stays seamless without re-init
  const propsRef = useRef({
    cards,
    activeIndex,
    hoveredIndex,
    isPlaying,
    onActiveChange,
    onCardClick,
  })

  useEffect(() => {
    propsRef.current = {
      cards,
      activeIndex,
      hoveredIndex,
      isPlaying,
      onActiveChange,
      onCardClick,
    }
  }, [cards, activeIndex, hoveredIndex, isPlaying, onActiveChange, onCardClick])

  // Fingerprint card images/titles so scene only rebuilds if card data changes
  const cardsKey = cards
    .map((c, i) => `${i}:${c?.image || ''}:${c?.title || ''}`)
    .join('|')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const currentCards = propsRef.current.cards
    if (!currentCards || currentCards.length === 0) return

    const mediaQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null
    let prefersReducedMotion = mediaQuery ? mediaQuery.matches : false

    const handleMotionChange = (e) => {
      prefersReducedMotion = e.matches
    }
    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', handleMotionChange)
    }

    // Renderer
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

    const maxDpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(maxDpr)
    renderer.setSize(container.clientWidth || 600, container.clientHeight || 480)
    renderer.setClearColor(COLORS.bgDeep, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const canvas = renderer.domElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.style.touchAction = 'pan-y'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute(
      'aria-label',
      'Interactive 3D rotating archive plate ring'
    )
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
    const initialW = container.clientWidth || 600
    const initialH = container.clientHeight || 480
    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 45)
    camera.position.set(0, 0.38, 7.6)

    // Lighting (editorial darkroom: warm key + moss sage rim + subtle moving lamp)
    const hemiLight = new THREE.HemisphereLight(COLORS.warmStone, 0x161618, 0.58)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xf6f3ec, 1.45)
    keyLight.position.set(-4.2, 5.4, 6.0)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(COLORS.accent, 1.15)
    rimLight.position.set(4.8, 2.2, -3.5)
    scene.add(rimLight)

    const focusLight = new THREE.PointLight(0xebe7de, 1.15, 11, 1.5)
    focusLight.position.set(0, 1.2, 3.6)
    scene.add(focusLight)

    // Root stage group for gentle parallax & tilt
    const stageGroup = new THREE.Group()
    scene.add(stageGroup)

    // Track disposable resources
    const geometriesToDispose = []
    const materialsToDispose = []
    const texturesToDispose = []

    const trackGeo = (g) => {
      geometriesToDispose.push(g)
      return g
    }
    const trackMat = (m) => {
      materialsToDispose.push(m)
      return m
    }
    const trackTex = (t) => {
      texturesToDispose.push(t)
      return t
    }

    // Subtle concentric orbital guide rings beneath the rotating card loop
    const orbitGuides = new THREE.Group()
    orbitGuides.position.y = -1.24
    stageGroup.add(orbitGuides)

    const buildOrbitRing = (rx, rz, color, opacity, segments = 128) => {
      const pts = []
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz))
      }
      const geo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts))
      const mat = trackMat(
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      )
      return new THREE.Line(geo, mat)
    }

    const radiusX = currentCards.length >= 4 ? 2.45 : 2.1
    const radiusZ = currentCards.length >= 4 ? 1.55 : 1.35

    orbitGuides.add(buildOrbitRing(radiusX, radiusZ, COLORS.accent, 0.2))
    orbitGuides.add(buildOrbitRing(radiusX * 1.14, radiusZ * 1.14, COLORS.warmStone, 0.08))
    orbitGuides.add(buildOrbitRing(radiusX * 0.62, radiusZ * 0.62, COLORS.warmStone, 0.05))

    // Delicate dial tick marks around the outer ring
    const tickCount = 36
    const tickPositions = []
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2
      const innerR = i % 9 === 0 ? 1.1 : 1.125
      const outerR = i % 9 === 0 ? 1.185 : 1.16
      tickPositions.push(
        Math.cos(a) * radiusX * innerR,
        0,
        Math.sin(a) * radiusZ * innerR,
        Math.cos(a) * radiusX * outerR,
        0,
        Math.sin(a) * radiusZ * outerR
      )
    }
    const tickGeo = trackGeo(new THREE.BufferGeometry())
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3))
    const tickMat = trackMat(
      new THREE.LineBasicMaterial({
        color: COLORS.warmStone,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    )
    orbitGuides.add(new THREE.LineSegments(tickGeo, tickMat))

    // Soft atmospheric dust/mote particles (warm stone & moss sage)
    const particleCount = 96
    const particlePos = new Float32Array(particleCount * 3)
    const particleColors = new Float32Array(particleCount * 3)
    const particleSeeds = new Float32Array(particleCount)
    const cStone = new THREE.Color(COLORS.warmStone)
    const cAccent = new THREE.Color(COLORS.accent)
    const cMuted = new THREE.Color(0x8a8a84)

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + Math.sin(i * 12.9898) * 1.4
      const dist = 1.1 + ((i * 37) % 100) / 100 * 3.8
      particlePos[i * 3] = Math.cos(angle) * dist
      particlePos[i * 3 + 1] = (((i * 73) % 100) / 100 - 0.5) * 3.8
      particlePos[i * 3 + 2] = Math.sin(angle) * dist * 0.72 - 0.3
      particleSeeds[i] = (i * 19.31) % 6.283

      const mixTone = i % 3 === 0 ? cAccent : i % 3 === 1 ? cStone : cMuted
      particleColors[i * 3] = mixTone.r
      particleColors[i * 3 + 1] = mixTone.g
      particleColors[i * 3 + 2] = mixTone.b
    }

    const dustGeo = trackGeo(new THREE.BufferGeometry())
    dustGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3))
    dustGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))

    const dustTex = trackTex(createSoftParticleTexture())
    const dustMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.085,
        map: dustTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const dustPoints = new THREE.Points(dustGeo, dustMat)
    stageGroup.add(dustPoints)

    // Shared card geometries
    const plateGeo = trackGeo(createPlateGeometry())
    const photoGeo = trackGeo(new THREE.PlaneGeometry(PHOTO_WIDTH, PHOTO_HEIGHT))
    const sheenGeo = trackGeo(new THREE.PlaneGeometry(PHOTO_WIDTH, PHOTO_HEIGHT, 12, 8))
    const rimPoints = createRoundedRectPoints(
      CARD_WIDTH + CARD_BEVEL * 2 + 0.012,
      CARD_HEIGHT + CARD_BEVEL * 2 + 0.012,
      CARD_RADIUS + CARD_BEVEL * 0.6,
      10
    )
    const rimGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(rimPoints))

    // Card ring group
    const ringGroup = new THREE.Group()
    stageGroup.add(ringGroup)

    const textureLoader = new THREE.TextureLoader()
    textureLoader.setCrossOrigin('anonymous')

    const total = currentCards.length
    const hitMeshes = []
    let isDisposed = false

    const cardItems = currentCards.map((card, i) => {
      const group = new THREE.Group()
      group.userData = { index: i, card }

      const frameMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: COLORS.frame,
          metalness: 0.72,
          roughness: 0.32,
          emissive: new THREE.Color(COLORS.accent),
          emissiveIntensity: 0.0,
        })
      )

      const frameMesh = new THREE.Mesh(plateGeo, frameMat)
      frameMesh.userData = { index: i, card }
      group.add(frameMesh)
      hitMeshes.push(frameMesh)

      const placeholderTex = trackTex(createPlaceholderTexture(card, i, total))
      const frontMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: placeholderTex,
          metalness: 0.08,
          roughness: 0.42,
        })
      )

      if (card?.image) {
        textureLoader.load(
          card.image,
          (loadedTex) => {
            if (isDisposed) {
              loadedTex.dispose()
              return
            }
            loadedTex.colorSpace = THREE.SRGBColorSpace
            loadedTex.minFilter = THREE.LinearMipmapLinearFilter
            loadedTex.magFilter = THREE.LinearFilter
            loadedTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4)
            applyCoverCrop(loadedTex, PHOTO_ASPECT)
            trackTex(loadedTex)
            frontMat.map = loadedTex
            frontMat.needsUpdate = true
          },
          undefined,
          () => {
            // Keep placeholder texture quietly if an asset fails to load
          }
        )
      }

      const frontZ = CARD_DEPTH / 2 + CARD_BEVEL + 0.0025
      const frontMesh = new THREE.Mesh(photoGeo, frontMat)
      frontMesh.position.z = frontZ
      frontMesh.userData = { index: i, card }
      group.add(frontMesh)
      hitMeshes.push(frontMesh)

      // Specular glass sheen + gentle wave shimmer shader on front face
      const sheenMat = trackMat(createSheenMaterial())
      const sheenMesh = new THREE.Mesh(sheenGeo, sheenMat)
      sheenMesh.position.z = frontZ + 0.003
      group.add(sheenMesh)

      // Archival backplate on reverse face so 3D flips look authentic
      const backTex = trackTex(createBackplateTexture(card, i, total))
      const backMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: backTex,
          metalness: 0.14,
          roughness: 0.56,
        })
      )
      const backMesh = new THREE.Mesh(photoGeo, backMat)
      backMesh.position.z = -frontZ
      backMesh.rotation.y = Math.PI
      backMesh.userData = { index: i, card }
      group.add(backMesh)
      hitMeshes.push(backMesh)

      // Thin moss-sage rim hairline highlight
      const rimMat = trackMat(
        new THREE.LineBasicMaterial({
          color: COLORS.warmStone,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
        })
      )
      const rimLine = new THREE.LineLoop(rimGeo, rimMat)
      rimLine.position.z = frontZ - 0.001
      group.add(rimLine)

      const backRimLine = new THREE.LineLoop(rimGeo, rimMat)
      backRimLine.position.z = -(frontZ - 0.001)
      group.add(backRimLine)

      ringGroup.add(group)

      return {
        group,
        frameMat,
        sheenMat,
        rimMat,
        index: i,
        card,
        hoverAmount: 0,
        activeAmount: 0,
        spinPhase: 0,
        currentScale: 1,
        currentLift: 0,
        currentRotY: 0,
        currentRotX: 0,
        currentRotZ: 0,
      }
    })

    // Raycaster & pointer interaction
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2(99, 99)
    const parallaxTarget = { x: 0, y: 0 }
    const parallaxCurrent = { x: 0, y: 0 }
    let directHoverIndex = null
    let pointerDownPos = { x: 0, y: 0 }

    const updatePointer = (event) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      pointerNdc.set(nx, ny)
      parallaxTarget.x = THREE.MathUtils.clamp(nx, -1, 1)
      parallaxTarget.y = THREE.MathUtils.clamp(ny, -1, 1)
    }

    const onPointerMove = (event) => {
      updatePointer(event)
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      const hitIdx = hits.length > 0 ? hits[0].object.userData.index : null

      if (hitIdx !== directHoverIndex) {
        directHoverIndex = hitIdx
        canvas.style.cursor = hitIdx !== null ? 'pointer' : 'default'
        if (hitIdx !== null) {
          propsRef.current.onActiveChange?.(hitIdx)
        }
      }
    }

    const onPointerLeave = () => {
      parallaxTarget.x = 0
      parallaxTarget.y = 0
      if (directHoverIndex !== null) {
        directHoverIndex = null
        canvas.style.cursor = 'default'
      }
    }

    const onPointerDown = (event) => {
      pointerDownPos = { x: event.clientX, y: event.clientY }
    }

    const onPointerUp = (event) => {
      const dist = Math.hypot(
        event.clientX - pointerDownPos.x,
        event.clientY - pointerDownPos.y
      )
      if (dist > 8) return
      updatePointer(event)
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index
        const hitCard = propsRef.current.cards[hitIdx]
        if (hitCard) {
          propsRef.current.onActiveChange?.(hitIdx)
          propsRef.current.onCardClick?.(hitCard)
        }
      }
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)

    // Responsive sizing with ResizeObserver
    const updateSize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      // Pull camera slightly back on narrow viewports so the ring never clips
      const compact = w < 540 ? 1.45 : w < 820 ? 1.15 : 1.0
      camera.position.z = 7.45 * compact
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(w, h)
    }

    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(container)
    updateSize()

    // Animation loop
    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let orbitAngle = 0
    const accentColor = new THREE.Color(COLORS.accent)
    const stoneColor = new THREE.Color(COLORS.warmStone)
    const workingRimColor = new THREE.Color()

    const animate = (now) => {
      rafId = requestAnimationFrame(animate)

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const {
        activeIndex: activeIdxProp,
        hoveredIndex: hoveredIdxProp,
        isPlaying: playing,
      } = propsRef.current

      const effectiveHover =
        directHoverIndex !== null ? directHoverIndex : hoveredIdxProp
      const effectiveActive =
        effectiveHover !== null ? effectiveHover : activeIdxProp

      if (!prefersReducedMotion) {
        elapsed += dt
      }

      // Smooth mouse parallax
      const damp = 1 - Math.exp(-dt * 5.2)
      parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * damp
      parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * damp

      stageGroup.rotation.y = parallaxCurrent.x * 0.14
      stageGroup.rotation.x = 0.1 - parallaxCurrent.y * 0.08

      // Orbital ring motion: continuous ambient spin OR smooth focus on hovered card
      if (effectiveHover !== null && total > 0) {
        const targetAngle = -(effectiveHover / total) * Math.PI * 2
        // Shortest angular delta
        let delta = ((targetAngle - orbitAngle + Math.PI) % (Math.PI * 2)) - Math.PI
        if (delta < -Math.PI) delta += Math.PI * 2
        const focusDamp = 1 - Math.exp(-dt * (prefersReducedMotion ? 5.0 : 3.4))
        orbitAngle += delta * focusDamp
      } else if (playing && !prefersReducedMotion) {
        orbitAngle += dt * 0.24
      } else if (total > 0 && activeIdxProp !== null) {
        // Gentle settle toward active card when paused
        const targetAngle = -(activeIdxProp / total) * Math.PI * 2
        let delta = ((targetAngle - orbitAngle + Math.PI) % (Math.PI * 2)) - Math.PI
        if (delta < -Math.PI) delta += Math.PI * 2
        orbitAngle += delta * (1 - Math.exp(-dt * 1.8))
      }

      // Update dust motes with quiet vertical drift
      if (!prefersReducedMotion) {
        const posAttr = dustGeo.getAttribute('position')
        for (let i = 0; i < particleCount; i++) {
          const baseY = posAttr.getY(i)
          posAttr.setY(i, baseY + Math.sin(elapsed * 0.45 + particleSeeds[i]) * dt * 0.08)
        }
        posAttr.needsUpdate = true
        dustPoints.rotation.y = elapsed * 0.025
        orbitGuides.rotation.y = orbitAngle * 0.35
      }

      // Keep hover light softly orbiting near the front focus slot
      focusLight.position.x = Math.sin(elapsed * 0.6) * 1.2 + parallaxCurrent.x * 1.1
      focusLight.position.y = 1.0 + Math.cos(elapsed * 0.5) * 0.35 + parallaxCurrent.y * 0.5

      // Update each 3D card plate
      const fastDamp = 1 - Math.exp(-dt * 7.5)
      const slowDamp = 1 - Math.exp(-dt * 4.2)

      cardItems.forEach((item, i) => {
        const isHovered = effectiveHover === i
        const isActive = effectiveActive === i

        item.hoverAmount += ((isHovered ? 1 : 0) - item.hoverAmount) * fastDamp
        item.activeAmount += ((isActive ? 1 : 0) - item.activeAmount) * slowDamp

        // Position along tilted 3D orbital loop
        const angle = orbitAngle + (i / total) * Math.PI * 2
        const x = Math.sin(angle) * radiusX
        const z = Math.cos(angle) * radiusZ
        const depthNorm = (z / radiusZ + 1) * 0.5 // 0 back .. 1 front

        const floatOffset = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * 1.15 + i * 1.35) * 0.09
        const liftTarget = item.hoverAmount * 0.34 + item.activeAmount * 0.1
        item.currentLift += (liftTarget - item.currentLift) * fastDamp

        item.group.position.set(
          x,
          floatOffset + item.currentLift,
          z + item.hoverAmount * 0.85
        )

        // Scale slightly up toward the viewer on hover/front focus
        const targetScale =
          0.78 + depthNorm * 0.22 + item.activeAmount * 0.05 + item.hoverAmount * 0.14
        item.currentScale += (targetScale - item.currentScale) * fastDamp
        item.group.scale.setScalar(item.currentScale)

        // Orientation: follow orbital tangent, then perform continuous 3D card-spin loop on hover
        let targetRotY = angle * 0.42
        let targetRotX = -0.06 + (1 - depthNorm) * 0.08
        let targetRotZ = Math.sin(angle) * -0.05

        if (isHovered && !prefersReducedMotion) {
          // Graceful continuous 3D card-spin loop around Y with subtle tilt banking
          item.spinPhase += dt * 1.55
          targetRotY = Math.sin(item.spinPhase) * Math.PI * 0.96
          targetRotX = Math.sin(item.spinPhase * 0.5 + 0.6) * 0.14
          targetRotZ = Math.cos(item.spinPhase) * 0.045
        } else if (isHovered && prefersReducedMotion) {
          targetRotY = parallaxCurrent.x * 0.2
          targetRotX = -parallaxCurrent.y * 0.12
          targetRotZ = 0
        } else {
          // Relax spin phase cleanly back to 0 when unhovered
          item.spinPhase += (0 - item.spinPhase) * slowDamp
          if (Math.abs(item.spinPhase) < 0.002) item.spinPhase = 0
          // Subtle ambient face-forward bias for front card
          if (depthNorm > 0.72) {
            targetRotY = THREE.MathUtils.lerp(targetRotY, 0, (depthNorm - 0.72) * 2.4)
          }
        }

        item.currentRotY += (targetRotY - item.currentRotY) * fastDamp
        item.currentRotX += (targetRotX - item.currentRotX) * fastDamp
        item.currentRotZ += (targetRotZ - item.currentRotZ) * fastDamp
        item.group.rotation.set(item.currentRotX, item.currentRotY, item.currentRotZ)

        // Material sheen & moss-sage rim feedback
        item.sheenMat.uniforms.uTime.value = elapsed + i * 0.85
        item.sheenMat.uniforms.uHover.value = item.hoverAmount
        item.sheenMat.uniforms.uActive.value = item.activeAmount

        item.frameMat.emissiveIntensity =
          item.hoverAmount * 0.22 + item.activeAmount * 0.06
        item.frameMat.roughness = THREE.MathUtils.lerp(0.36, 0.2, item.hoverAmount)

        workingRimColor.copy(stoneColor).lerp(
          accentColor,
          Math.min(1, item.activeAmount * 0.55 + item.hoverAmount * 0.95)
        )
        item.rimMat.color.copy(workingRimColor)
        item.rimMat.opacity =
          0.12 + depthNorm * 0.08 + item.activeAmount * 0.18 + item.hoverAmount * 0.48
      })

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      isDisposed = true
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()

      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)

      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMotionChange)
      }

      geometriesToDispose.forEach((g) => g.dispose())
      materialsToDispose.forEach((m) => m.dispose())
      texturesToDispose.forEach((t) => t.dispose())

      renderer.dispose()
      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
    }
  }, [cardsKey])

  if (contextLost) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-[14px] border border-[var(--border)] bg-[var(--surface)]/70 p-6 text-center backdrop-blur-sm ${className}`}
        role="status"
      >
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent)]">
            WebGL paused
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            3D archive ring unavailable in this graphics context.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full select-none ${className}`}
      data-webgl-hero="true"
    />
  )
}
