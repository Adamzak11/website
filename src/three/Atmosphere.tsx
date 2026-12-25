import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BackSide, DirectionalLight, FogExp2, HemisphereLight, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3, type WebGLRenderTarget } from 'three'
import { useTwin } from '../store'
import { atmo, blend, PRESETS, snapshot, type Atmo } from './atmosphere'
import { REFLECT_LAYER, setReflect } from './Batches'
import { clock, glowMaterial } from './materials'

const skyFrag = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uSun, uSunColor, uZenith, uHorizon, uHaze, uGround;
  uniform float uCloud, uNight, uTime, uEnv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }
  void main(){
    vec3 d = normalize(vDir);
    float y = d.y;
    float lowSun = (1. - clamp(uSun.y*1.9, 0., 1.)) * (1. - uNight*.6);
    float toward = .5 + .5*dot(normalize(d.xz + 1e-4), normalize(uSun.xz));
    vec3 rim = mix(uHorizon, uZenith*1.35 + vec3(.1,.11,.13), lowSun*.62*(1.-toward*toward));
    vec3 col = mix(rim, uZenith, pow(clamp(y,0.,1.), mix(.52, .3, lowSun)));
    col = mix(col, mix(uHaze, rim, lowSun*.45*(1.-toward)), exp(-max(y,0.)*22.)*.7);
    float s = max(dot(d, uSun), 0.);
    float low = 1. - clamp(uSun.y*1.6, 0., 1.);
    col += uSunColor * (pow(s, 5.)*.10 + pow(s, 26.)*.18) * (.35 + low);
    if (y > .015) {
      vec2 q = d.xz / (y + .16);
      float c = fbm(q*.95 + vec2(uTime*.0035, 0.)) ;
      float hi = fbm(q*vec2(.35,1.5)*1.3 + 40.);
      float m = smoothstep(.72 - uCloud*.32, 1.02 - uCloud*.22, c + .12*hi) * smoothstep(.015,.2,y);
      float wisps = smoothstep(.45,.95,hi) * .32 * smoothstep(.05,.35,y);
      vec3 lit = mix(uHaze*1.04, vec3(1.) , .55) * mix(1., .16, uNight) + uSunColor*pow(s,4.)*.28;
      col = mix(col, lit, clamp(m*.72 + wisps, 0., .92));
      if (uNight > .3) { vec2 g = floor(d.xz/(y+.25)*170.); float st = step(.9972, h(g)); col += st * uNight * (1.-m) * .8 * smoothstep(.05,.4,y); }
    }
    col += uSunColor * smoothstep(.99955, .99985, s) * mix(14., 1.6, uNight) * (1.-uEnv);
    if (y < 0.) col = mix(mix(uHaze, uHorizon, .3), uGround, uEnv * smoothstep(0., -.12, y));
    gl_FragColor = vec4(col, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

function skyMaterial(env: number) {
  return new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, toneMapped: env === 0,
    uniforms: {
      uSun: { value: atmo.sun }, uSunColor: { value: atmo.sunColor }, uZenith: { value: atmo.zenith }, uHorizon: { value: atmo.horizon }, uHaze: { value: atmo.haze }, uGround: { value: atmo.ground },
      uCloud: { value: 0.5 }, uNight: { value: 0 }, uTime: clock, uEnv: { value: env },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = (modelMatrix*vec4(position,0.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: skyFrag,
  })
}

export function Atmosphere({ shadowSize }: { shadowSize: number }) {
  const { gl, scene, invalidate } = useThree()
  const time = useTwin((s) => s.time)
  const reduced = useTwin((s) => s.reducedMotion)
  const sun = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const dome = useRef<Mesh>(null)
  const anim = useRef<{ from: Atmo; to: Atmo; t: number; last: number }>({ from: PRESETS.day, to: PRESETS.day, t: 1, last: -1 })
  const fog = useMemo(() => new FogExp2('#c7e0ee', 0.00014), [])
  const sky = useMemo(() => skyMaterial(0), [])
  const env = useMemo(() => {
    const s = new Scene()
    s.add(new Mesh(new SphereGeometry(50, 32, 20), skyMaterial(1)))
    return { scene: s, gen: new PMREMGenerator(gl), rt: null as WebGLRenderTarget | null }
  }, [gl])

  useEffect(() => {
    scene.fog = fog
    return () => { scene.fog = null; scene.environment = null; env.rt?.dispose(); env.gen.dispose() }
  }, [scene, fog, env])

  const apply = (bakeEnv: boolean, bakeShadow: boolean) => {
    const L = sun.current!
    L.position.copy(atmo.sun).multiplyScalar(260).add(new Vector3(12, 0, -20))
    L.color.copy(atmo.sunColor)
    L.intensity = atmo.sunPower
    hemi.current!.color.copy(atmo.horizon)
    hemi.current!.groundColor.copy(atmo.ground)
    hemi.current!.intensity = atmo.hemi
    fog.color.copy(atmo.haze)
    fog.density = atmo.fog
    scene.environmentIntensity = atmo.env
    gl.toneMappingExposure = atmo.exposure
    glowMaterial.opacity = Math.min(1, atmo.night * 1.05)
    glowMaterial.visible = atmo.night > 0.03
    for (const m of [sky, (env.scene.children[0] as Mesh).material as ShaderMaterial]) {
      m.uniforms.uCloud.value = atmo.cloud
      m.uniforms.uNight.value = atmo.night
    }
    if (bakeEnv) {
      const rt = env.gen.fromScene(env.scene, 0.02, 1, 120)
      scene.environment = rt.texture
      env.rt?.dispose()
      env.rt = rt
    }
    if (bakeShadow) gl.shadowMap.needsUpdate = true
  }

  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    // lights must share the reflection layer or pool reflections render unlit
    sun.current!.layers.enable(REFLECT_LAYER)
    hemi.current!.layers.enable(REFLECT_LAYER)
    const a = anim.current
    a.from = snapshot()
    a.to = PRESETS[time]
    a.t = reduced || a.last < 0 ? 1 : 0
    a.last = 0
    if (a.t === 1) {
      blend(a.from, a.to, 1)
      apply(true, true)
    }
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, shadowSize])

  useFrame((state, dt) => {
    dome.current!.position.copy(state.camera.position)
    const a = anim.current
    if (a.t >= 1) return
    a.t = Math.min(1, a.t + Math.min(dt, 0.05) / 1.8)
    const e = a.t * a.t * (3 - 2 * a.t)
    blend(a.from, a.to, e)
    const bake = a.t === 1 || a.t - a.last > 0.16
    if (bake) a.last = a.t
    apply(bake, bake)
  })

  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight
        ref={sun}
        castShadow
        key={shadowSize}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.00025}
        shadow-normalBias={0.12}
        shadow-camera-left={-130}
        shadow-camera-right={130}
        shadow-camera-top={140}
        shadow-camera-bottom={-130}
        shadow-camera-near={20}
        shadow-camera-far={560}
        target-position={[12, 0, -20]}
      />
      <mesh ref={(m) => { dome.current = m; setReflect(m) }} material={sky} renderOrder={-10} frustumCulled={false} raycast={() => null}>
        <sphereGeometry args={[7600, 40, 24]} />
      </mesh>
    </>
  )
}
