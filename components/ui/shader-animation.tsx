"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"

interface ShaderAnimationProps {
  className?: string
  overlay?: boolean
  overlayOpacity?: number
}

function ShaderCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    let cancelled = false

    // Lazy import Three.js only when needed
    import("three").then((THREE) => {
      if (cancelled || !container) return

      // Check WebGL support
      const canvas = document.createElement("canvas")
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl")
      if (!gl) return

      const vertexShader = `void main(){gl_Position=vec4(position,1.0);}`
      const fragmentShader = `
        precision mediump float;
        uniform vec2 resolution;
        uniform float time;
        void main(void){
          vec2 uv=(gl_FragCoord.xy*2.0-resolution.xy)/min(resolution.x,resolution.y);
          float t=time*0.05;
          vec3 color=vec3(0.0);
          for(int j=0;j<3;j++){
            for(int i=0;i<4;i++){
              color[j]+=0.002*float(i*i)/abs(fract(t-0.01*float(j)+float(i)*0.01)*5.0-length(uv)+mod(uv.x+uv.y,0.2));
            }
          }
          gl_FragColor=vec4(color,1.0);
        }
      `

      const camera = new THREE.Camera()
      camera.position.z = 1
      const scene = new THREE.Scene()
      const geometry = new THREE.PlaneGeometry(2, 2)
      const uniforms = {
        time: { value: 1.0 },
        resolution: { value: new THREE.Vector2() },
      }
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
      })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)

      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: "low-power",
          alpha: false,
        })
      } catch {
        return
      }

      // Use half resolution for performance
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      container.appendChild(renderer.domElement)

      const resize = () => {
        const w = container.clientWidth
        const h = container.clientHeight
        renderer.setSize(w, h)
        uniforms.resolution.value.set(renderer.domElement.width, renderer.domElement.height)
      }
      resize()
      window.addEventListener("resize", resize)

      let animId = 0
      const animate = () => {
        animId = requestAnimationFrame(animate)
        uniforms.time.value += 0.05
        renderer.render(scene, camera)
      }
      animate()

      cleanupRef.current = () => {
        cancelAnimationFrame(animId)
        window.removeEventListener("resize", resize)
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement)
        }
        renderer.dispose()
        geometry.dispose()
        material.dispose()
      }
    }).catch(() => {
      // Three.js failed to load — silent fallback
    })

    return () => {
      cancelled = true
      cleanupRef.current?.()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: "#000", overflow: "hidden" }}
    />
  )
}

// Lazy-load the entire shader canvas — no SSR, no Three.js in initial bundle
const LazyShaderCanvas = dynamic(() => Promise.resolve(ShaderCanvas), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-gray-950 via-green-950/20 to-gray-950" />
  ),
})

export function ShaderAnimation({ className, overlay = false, overlayOpacity = 0.6 }: ShaderAnimationProps) {
  return (
    <div className={`relative w-full h-full ${className ?? ''}`}>
      <LazyShaderCanvas />
      {overlay && (
        <div
          className="absolute inset-0 z-10"
          style={{ backgroundColor: `rgba(26, 29, 35, ${overlayOpacity})` }}
        />
      )}
    </div>
  )
}
