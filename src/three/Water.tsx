import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, HalfFloatType, Matrix4, MeshStandardMaterial, PerspectiveCamera, Plane, ShaderMaterial, Vector3, Vector4, WebGLRenderTarget } from 'three'
import * as site from '../data/site'
import { coastE, groundY, SEA_LEVEL } from '../data/geo'
import type { EN } from '../lib/frame'
import { atmo, nightU } from './atmosphere'
import { REFLECT_LAYER } from './Batches'
import { GeoBuilder } from './builder'
import { clock, withEvidence } from './materials'

const POOL_Y = 0.06

/** One planar reflection shared by every pool, because all water surfaces sit on the same level. */
function usePoolReflection(enabled: boolean) {
  const { gl, scene } = useThree()
  const data = useMemo(() => {
    const rt = new WebGLRenderTarget(1024, 640, { type: HalfFloatType, samples: 0 })
    const cam = new PerspectiveCamera()
    cam.layers.set(REFLECT_LAYER)
    return { rt, cam, matrix: new Matrix4(), on: { value: 0 } }
  }, [])
  const tmp = useMemo(() => ({ look: new Vector3(), plane: new Plane(), clip: new Vector4(), q: new Vector4() }), [])

  useFrame(({ camera }) => {
    const near = camera.position.distanceTo(new Vector3(48, 0, -12))
    data.on.value = enabled && camera.position.y > 0.3 && near < 210 ? 1 : 0
    if (!data.on.value) return
    const c = data.cam
    const src = camera as PerspectiveCamera
    c.position.set(src.position.x, 2 * POOL_Y - src.position.y, src.position.z)
    src.getWorldDirection(tmp.look)
    c.up.set(0, -1, 0)
    c.lookAt(c.position.x + tmp.look.x, c.position.y - tmp.look.y, c.position.z + tmp.look.z)
    c.projectionMatrix.copy(src.projectionMatrix)
    c.updateMatrixWorld()
    c.matrixWorldInverse.copy(c.matrixWorld).invert()
    data.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    data.matrix.multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
    // oblique near plane so nothing below the water leaks into the reflection
    tmp.plane.setFromNormalAndCoplanarPoint(new Vector3(0, 1, 0), new Vector3(0, POOL_Y, 0)).applyMatrix4(c.matrixWorldInverse)
    tmp.clip.set(tmp.plane.normal.x, tmp.plane.normal.y, tmp.plane.normal.z, tmp.plane.constant)
    const p = c.projectionMatrix.elements
    tmp.q.set((Math.sign(tmp.clip.x) + p[8]) / p[0], (Math.sign(tmp.clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14])
    tmp.clip.multiplyScalar(2 / tmp.clip.dot(tmp.q))
    p[2] = tmp.clip.x; p[6] = tmp.clip.y; p[10] = tmp.clip.z + 1; p[14] = tmp.clip.w
    const prev = gl.getRenderTarget()
    const shadow = gl.shadowMap.needsUpdate
    gl.shadowMap.needsUpdate = false
    gl.setRenderTarget(data.rt)
    gl.clear()
    gl.render(scene, c)
    gl.setRenderTarget(prev)
    gl.shadowMap.needsUpdate = shadow
  })
  return data
}

const WATER_FN = /* glsl */ `
  uniform float uTime; varying vec3 vPW;
  float wh(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1))) * 43758.5453); }
  float wn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x), mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x), f.y); }
  float wave(vec2 p){ float t=uTime; return wn(p*1.1+vec2(t*.35,t*.21))*.6 + wn(p*2.6-vec2(t*.42,t*.3))*.28 + wn(p*6.1+vec2(-t*.6,t*.5))*.12; }
  float caustic(vec2 p){ float t=uTime*.55; vec2 q=p*1.5; float c=1.;
    for(int i=0;i<3;i++){ float f=float(i); q += vec2(sin(q.y*1.3+t+f*1.7), cos(q.x*1.2-t*1.1+f*2.1))*.55; c = min(c, abs(sin(q.x)*cos(q.y*1.1+f))); }
    return pow(clamp(1.-c,0.,1.), 9.); }`

function poolMaterial(base: string, refl: ReturnType<typeof usePoolReflection>) {
  const m = new MeshStandardMaterial({ color: new Color(base), roughness: 0.06, metalness: 0, envMapIntensity: 1.15 })
  return withEvidence(m, 0, (s) => {
    s.uniforms.uTime = clock
    s.uniforms.uNight = nightU
    s.uniforms.uRefl = { value: refl.rt.texture }
    s.uniforms.uReflM = { value: refl.matrix }
    s.uniforms.uReflOn = refl.on
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <project_vertex>', '#include <project_vertex>\nvPW = (modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${WATER_FN}\nuniform float uNight, uReflOn; uniform sampler2D uRefl; uniform mat4 uReflM; vec3 pN;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float d = length(cameraPosition - vPW); float k = 1. - smoothstep(40., 190., d);
          float nearK = 1. - smoothstep(14., 60., d);
          vec2 grid = abs(fract(vPW.xz*1.6)-.5); float line = smoothstep(.46,.5,max(grid.x,grid.y));
          diffuseColor.rgb *= mix(1., .88, line*nearK);
          diffuseColor.rgb *= .92 + .16*wn(vPW.xz*.22);
          diffuseColor.rgb += caustic(vPW.xz*1.35)*vec3(.03,.075,.075)*(nearK*.8+k*.12)*(1.-uNight*.6); }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        { float e=.06; vec2 p=vPW.xz; float d = length(cameraPosition - vPW); float amp = .11 * (1. - smoothstep(20., 220., d)*.8);
          float h0=wave(p), hx=wave(p+vec2(e,0.)), hz=wave(p+vec2(0.,e));
          pN = normalize(vec3(-(hx-h0)/e*amp, 1., -(hz-h0)/e*amp));
          normal = normalize((viewMatrix*vec4(pN,0.)).xyz); }`)
      .replace('#include <opaque_fragment>', `
        { vec3 V = normalize(cameraPosition - vPW); float fr = .025 + .975*pow(1.-max(dot(V, pN),0.), 5.);
          if (uReflOn > .5) { vec4 rp = uReflM * vec4(vPW,1.); vec2 uv = rp.xy/rp.w + pN.xz*.055; vec3 rc = texture2D(uRefl, clamp(uv,.002,.998)).rgb;
            outgoingLight = mix(outgoingLight, min(rc, vec3(6.)), clamp(fr*1.15 + .04, 0., .92)); }
          outgoingLight += diffuseColor.rgb * uNight * (.62 + .14*caustic(vPW.xz*1.1)); }
        #include <opaque_fragment>`)
  }, 'pool')
}

function capGeometry(poly: EN[], y: number) {
  const b = new GeoBuilder()
  b.cap('x', poly, y)
  return b.build()[0].geometry
}

export function Pools({ reflections }: { reflections: boolean }) {
  const refl = usePoolReflection(reflections)
  const parts = useMemo(() => {
    const deep = poolMaterial('#0a7296', refl)
    const lap = poolMaterial('#086b96', refl)
    const pale = poolMaterial('#43b3ac', refl)
    return [
      { g: capGeometry(site.LAP_POOL, POOL_Y), m: lap },
      { g: capGeometry([[26.5, 1.2], [65.3, 1.2], [65.3, 3.2], [26.5, 3.2]], POOL_Y + 0.004), m: poolMaterial('#1585a8', refl) },
      { g: capGeometry(site.AQUA_POOL, POOL_Y), m: pale },
      { g: capGeometry(site.LEISURE_POOL, POOL_Y), m: deep },
      { g: capGeometry(site.SHALLOW, POOL_Y + 0.006), m: poolMaterial('#1391ac', refl) },
    ]
  }, [refl])
  return <>{parts.map((p, i) => <mesh key={i} geometry={p.g} material={p.m} receiveShadow raycast={() => null} />)}</>
}

/** Pools of the neighbouring Swiss-Garden Residences, from map outlines. */
export function SimplePool({ poly }: { poly: EN[] }) {
  const g = useMemo(() => capGeometry(poly, 0.08), [poly])
  const m = useMemo(() => withEvidence(new MeshStandardMaterial({ color: '#17708f', roughness: 0.08 }), 0), [])
  return <mesh geometry={g} material={m} raycast={() => null} />
}

export function Ocean() {
  const geometry = useMemo(() => {
    const off = [-46, -30, -22, -16, -11, -7, -3, 0, 4, 8, 13, 19, 26, 34, 44, 56, 70, 90, 120, 160, 220, 320, 480, 760, 1300, 2400, 4200, 7400]
    const ns = [-7000, -4200, -2600, -1700, -1200, -900]
    for (let n = -800; n <= 1000; n += 12) ns.push(n)
    ns.push(1200, 1600, 2300, 3500, 5000, 7200)
    const p: number[] = [], d: number[] = [], idx: number[] = []
    for (const n of ns) for (const o of off) {
      const nn = Math.max(-850, Math.min(1200, n))
      const e = coastE(nn) + o
      p.push(e, SEA_LEVEL, -n)
      d.push(SEA_LEVEL - groundY(e, nn), o)
    }
    const W = off.length
    for (let j = 0; j < ns.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i; idx.push(a, a + 1, a + W + 1, a, a + W + 1, a + W) }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
    g.setAttribute('depth', new BufferAttribute(new Float32Array(d), 2))
    g.setIndex(idx)
    return g
  }, [])
  const material = useMemo(() => new ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: clock, uSun: { value: atmo.sun }, uSunColor: { value: atmo.sunColor }, uZenith: { value: atmo.zenith }, uHorizon: { value: atmo.horizon }, uHaze: { value: atmo.haze },
      uDeep: { value: atmo.deep }, uShallow: { value: atmo.shallow }, uNight: nightU, uFog: { value: atmo.fog },
    },
    vertexShader: /* glsl */ `
      attribute vec2 depth; varying vec2 vD; varying vec3 vW; uniform float uTime;
      void main(){ vec4 w = modelMatrix*vec4(position,1.); vD = depth;
        float a = smoothstep(.2, 3., depth.x);
        w.y += a*(.16*sin(w.x*.21+uTime*1.05+sin(w.z*.035)*2.) + .1*sin(w.z*.13+w.x*.06-uTime*.8));
        float surf = smoothstep(-4., 6., depth.y)*(1.-smoothstep(26., 60., depth.y));
        w.y += surf*.34*pow(max(0., sin(depth.y*.21 + uTime*.62 + sin(w.z*.021)*2.2)), 5.);
        vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vD; varying vec3 vW; uniform float uTime, uNight, uFog;
      uniform vec3 uSun, uSunColor, uZenith, uHorizon, uHaze, uDeep, uShallow;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float hgt(vec2 p, float far){ float t=uTime;
        float a = n(p*vec2(.09,.05)+vec2(t*.09,0.))*1.6 + n(p*vec2(.24,.15)+vec2(t*.22,t*.06))*.7;
        return a + (1.-far)*(n(p*vec2(.8,.55)+vec2(t*.5,-t*.2))*.26 + n(p*2.1+vec2(t*.7,t*.5))*.1); }
      void main(){
        float dist = length(cameraPosition - vW);
        float far = smoothstep(120., 900., dist);
        vec2 p = vW.xz; float e = mix(.25, 2.5, far);
        float h0=hgt(p,far), hx=hgt(p+vec2(e,0.),far), hz=hgt(p+vec2(0.,e),far);
        float amp = mix(.34, .16, far) * mix(1., .35, smoothstep(1500., 6000., dist));
        vec3 N = normalize(vec3(-(hx-h0)/e*amp, 1., -(hz-h0)/e*amp));
        vec3 V = normalize(cameraPosition - vW);
        float dep = max(vD.x, 0.);
        vec3 body = mix(uShallow, uDeep, 1.-exp(-dep*.34));
        body = mix(mix(uShallow, vec3(.72,.62,.46)*(1.-uNight*.85), .45), body, smoothstep(0., 1.3, dep));
        body *= .92 + .16*n(p*.013+uTime*.01);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 sky = mix(uHaze, mix(uHorizon, uZenith, pow(clamp(R.y,0.,1.), .5)), smoothstep(0.,.22,R.y));
        float fr = .02 + .98*pow(1.-max(dot(V,N),0.), 5.);
        vec3 col = mix(body*(.62+.38*(1.-uNight)), sky, clamp(fr, 0., mix(.72,.5,far)));
        float g = pow(max(dot(R, uSun),0.), mix(420., 130., far));
        col += uSunColor * g * mix(1.8, .55, far) * (1.-uNight*.65);
        // breaking lines rolling towards the sand
        float ph = vD.y*.21 + uTime*.62 + sin(vW.z*.021)*2.2 + n(vec2(vW.z*.05, 3.))*1.2;
        float crest = pow(max(0., sin(ph)), 9.);
        float zone = smoothstep(-6., 3., vD.y)*(1.-smoothstep(24., 64., vD.y));
        float br = smoothstep(.34,.72, n(vec2(vW.z*.045, floor(ph/6.283)*7.))) ;
        float lace = n(p*1.4+uTime*.25)*.6 + n(p*4.2-uTime*.3)*.4;
        float foam = crest*zone*br*smoothstep(.28,.62,lace);
        float trail = pow(max(0., sin(ph+.9)),3.)*zone*br*smoothstep(.56,.8,lace)*.5;
        float swash = (1.-smoothstep(.02,.26,dep + .1*sin(uTime*.6+vW.z*.06))) * smoothstep(.35,.65,lace);
        foam = clamp(foam*1.25 + trail + swash*.75, 0., 1.);
        col = mix(col, mix(vec3(.96,.98,.98), uHaze, .18)*mix(1.,.3,uNight), foam);
        float fogF = 1. - exp(-uFog*uFog*dist*dist*1.6);
        col = mix(col, uHaze, clamp(fogF, 0., .94));
        float a = smoothstep(-.02, .5, vD.x)*.55 + smoothstep(.3, 1.8, vD.x)*.45;
        gl_FragColor = vec4(col, max(clamp(a,0.,1.), foam*step(-.02, vD.x)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), [])
  useFrame(() => { material.uniforms.uFog.value = atmo.fog })
  return <mesh geometry={geometry} material={material} frustumCulled={false} raycast={() => null} renderOrder={2} />
}
