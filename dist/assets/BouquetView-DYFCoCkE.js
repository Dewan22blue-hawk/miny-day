import{a as t,j as e}from"./vendor-motion-CWhWaf02.js";import{c as ie,a as ue,b as ce,d as de,e as pe,f as me,g as fe,B as D,S as O,h as N,i as he,j as ve,R as xe}from"./roseMeshBuilder-DgilxTE9.js";import{C as ye,E as ge,B as be,a as we,V as S,T as Ce,S as F,D as _,b as Q,c as x,u as X,A as Me,O as je,M as B}from"./vendor-three-DeeUCBrM.js";import{u as Re}from"./useDeviceProfile-BNtECc2B.js";import{c as J,u as Se,P as Ne,b as ke,i as Ee}from"./index-BOAkrxmd.js";import{R as Ae}from"./rotate-ccw-D8bL-YpX.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ue=J("Maximize2",[["polyline",{points:"15 3 21 3 21 9",key:"mznyad"}],["polyline",{points:"9 21 3 21 3 15",key:"1avn1i"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10",key:"ota7mn"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14",key:"1atl0r"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Te=J("Orbit",[["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}],["circle",{cx:"19",cy:"5",r:"2",key:"mhkx31"}],["circle",{cx:"5",cy:"19",r:"2",key:"v8kfzx"}],["path",{d:"M10.4 21.9a10 10 0 0 0 9.941-15.416",key:"eohfx2"}],["path",{d:"M13.5 2.1a10 10 0 0 0-9.841 15.416",key:"19pvbm"}]]),ee=`
  attribute vec2 aMeta;
  uniform float uUnfurl;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vMeta = aMeta;

    // Unfurl from tight rosebud (uUnfurl=0) to full sculpted bloom (uUnfurl=1)
    float whorl = aMeta.x;
    float tight = mix(0.32 + 0.25 * (1.0 - whorl), 1.0, uUnfurl);
    vec3 pos = position;
    pos.xz *= tight;
    pos.y *= mix(1.18, 1.0, uUnfurl);

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`,te=`
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uShadow;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uOuter;
  uniform float uCols;
  uniform float uRows;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    vec3 L = normalize(vec3(0.35, 0.85, 0.72));
    float diff = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
    float fresnel = pow(1.0 - clamp(abs(dot(N, normalize(vViewDir))), 0.0, 1.0), 2.2);

    // Rich velvet petal base color (solid depth occlusion so back petals never bleed through)
    float h = vUv.y;
    float whorl = vMeta.x;
    vec3 baseGrad = mix(uShadow, uCore, smoothstep(0.05, 0.62, h));
    baseGrad = mix(baseGrad, uMid, smoothstep(0.55, 0.92, h) * (0.45 + 0.55 * whorl));
    vec3 velvetBacking = baseGrad * (0.28 + 0.34 * diff);

    // Micro-ASCII "iloveyourima" glyph sampling along curved petal UVs
    vec2 grid = vec2(vUv.x * uCols, vUv.y * uRows);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float seedOffset = floor(vMeta.y * uGlyphCount + 0.5);
    float charIdx = mod(cellId.x + cellId.y * 3.0 + seedOffset, uGlyphCount);

    // Slight cell inset so adjacent letters stay crisp
    vec2 paddedUv = clamp((cellUv - 0.06) / 0.88, 0.0, 1.0);
    vec2 atlasUv = vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y);
    float glyphAlpha = texture2D(uAtlas, atlasUv).a;
    // Mask padding border cleanly
    float inBox = step(0.06, cellUv.x) * step(cellUv.x, 0.94) * step(0.06, cellUv.y) * step(cellUv.y, 0.94);
    glyphAlpha *= inBox;

    // Glyph color transitions from rich core -> blush mid -> luminous pale-sakura top rim!
    vec3 glyphCol = mix(uCore, uMid, smoothstep(0.18, 0.72, h));
    float topRim = smoothstep(0.76, 0.96, h);
    glyphCol = mix(glyphCol, uOuter * 1.28, topRim);
    glyphCol *= (0.72 + 0.42 * diff + 0.25 * fresnel);

    // Crisp glowing sakura contour right along the curled upper petal edge
    float edgeHighlight = smoothstep(0.93, 1.0, h) * 0.45;
    vec3 finalCol = mix(velvetBacking, glyphCol, glyphAlpha) + uOuter * edgeHighlight;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`,V=`
  attribute vec2 aMeta;
  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vMeta = aMeta;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,Z=`
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uDark;
  uniform vec3 uLight;
  uniform vec2 uGrid;
  uniform float uRevealY;
  uniform float uBrightness;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    if (vWorldPos.y > uRevealY) discard;

    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float diff = clamp(dot(N, normalize(vec3(0.3, 0.85, 0.65))) * 0.5 + 0.5, 0.0, 1.0);

    vec2 grid = vUv * uGrid;
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 2.0 + floor(vMeta.y * 12.0), uGlyphCount);
    vec2 paddedUv = clamp((cellUv - 0.05) / 0.9, 0.0, 1.0);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y)).a;

    vec3 base = mix(uDark * 0.34, uDark * 0.62, diff);
    vec3 textCol = mix(uDark, uLight, smoothstep(0.15, 0.85, diff * 0.7 + vUv.y * 0.3)) * uBrightness;
    vec3 col = mix(base, textCol, glyphAlpha);

    gl_FragColor = vec4(col, 1.0);
  }
`,_e=`
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uWrapLo;
  uniform vec3 uWrapHi;
  uniform vec3 uSparkle;
  uniform float uTime;
  uniform float uReveal;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    if (vUv.y > uReveal) discard;

    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float pleatShade = 0.5 + 0.5 * sin(vUv.x * 3.14159265 * 22.0);
    float rim = 1.0 - abs(N.z) * 0.55;

    // Fine sheer ASCII tulle mesh grid
    vec2 grid = vec2(vUv.x * 84.0, vUv.y * 38.0);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 5.0, uGlyphCount);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + cellUv.x) / uGlyphCount, cellUv.y)).a;

    // Warm animated sparkle glints across the mesh wrapper
    float rnd = hash21(cellId);
    float twinkle = step(0.86, rnd) * (0.5 + 0.5 * sin(uTime * 3.2 + rnd * 40.0));

    vec3 baseCol = mix(uWrapLo, uWrapHi, pleatShade * 0.7 + vUv.y * 0.3);
    vec3 col = mix(baseCol, uSparkle * 1.45, twinkle * 0.75);

    // Top & bottom border delicacy
    float topBorder = smoothstep(0.95, 1.0, vUv.y) * 0.35;
    float alpha = clamp(0.11 * rim + glyphAlpha * (0.44 + 0.32 * pleatShade + twinkle * 0.35) + topBorder, 0.0, 0.92);

    gl_FragColor = vec4(col, alpha);
  }
`;function De({spec:o,geometry:d,atlas:h,themeId:m,timelineRef:f}){const a=t.useRef(null),r=N[m],n=t.useMemo(()=>new F({uniforms:{uAtlas:{value:h},uGlyphCount:{value:D.length},uShadow:{value:new x(r.shadow)},uCore:{value:new x(r.core)},uMid:{value:new x(r.mid)},uOuter:{value:new x(r.outer)},uCols:{value:15},uRows:{value:9},uUnfurl:{value:o.id===0?1:0}},vertexShader:ee,fragmentShader:te,side:_}),[h,o.id]);return t.useEffect(()=>{n.uniforms.uShadow.value.set(r.shadow),n.uniforms.uCore.value.set(r.core),n.uniforms.uMid.value.set(r.mid),n.uniforms.uOuter.value.set(r.outer)},[n,r]),t.useEffect(()=>()=>{n.dispose()},[n]),X(()=>{const l=a.current;if(!l)return;const u=f.current;if(o.id===0){l.visible=!0;const C=Math.min(1,.86+u*.14);l.scale.setScalar(o.scale*C),n.uniforms.uUnfurl.value=Math.min(1,.78+u*.22);return}const c=u-o.bloomStart;if(c<=0){l.visible=!1;return}l.visible=!0;const v=Math.min(1,c/1.25),s=1+1.35*Math.pow(v-1,3)+.35*Math.pow(v-1,2),g=B.clamp(s,.01,1.05);l.scale.setScalar(o.scale*g),n.uniforms.uUnfurl.value=1-Math.pow(1-v,2.4)}),e.jsx("group",{ref:a,position:o.position,rotation:o.rotation,children:e.jsx("mesh",{geometry:d,material:n})})}function Ge({atlas:o,themeId:d,isMobile:h,timelineRef:m}){const f=t.useRef(null),a=N[d],r=t.useMemo(()=>ve(),[]);t.useEffect(()=>()=>r.dispose(),[r]);const n=t.useMemo(()=>{const u=h?14:20;return Array.from({length:u},(c,p)=>{const v=p/u*Math.PI*2+p%3*.4,s=1.55+p%5*.36,g=-1.6+p*.43%3.8;return{basePos:[Math.cos(v)*s,g,Math.sin(v)*s*.7-.2],speed:.22+p%4*.08,phase:p*.85,rotSpeed:[.4+p%3*.25,.5+p%2*.3,.35],scale:.65+p%3*.22}})},[h]),l=t.useMemo(()=>new F({uniforms:{uAtlas:{value:o},uGlyphCount:{value:D.length},uShadow:{value:new x(a.shadow)},uCore:{value:new x(a.core)},uMid:{value:new x(a.mid)},uOuter:{value:new x(a.outer)},uCols:{value:7},uRows:{value:5},uUnfurl:{value:1}},vertexShader:ee,fragmentShader:te,side:_}),[o]);return t.useEffect(()=>{l.uniforms.uShadow.value.set(a.shadow),l.uniforms.uCore.value.set(a.core),l.uniforms.uMid.value.set(a.mid),l.uniforms.uOuter.value.set(a.outer)},[l,a]),t.useEffect(()=>()=>l.dispose(),[l]),X(()=>{const u=f.current;if(!u)return;const c=m.current;u.children.forEach((p,v)=>{const s=n[v];if(!s)return;const g=(s.basePos[1]+1.9+c*s.speed)%4.1-1.9;p.position.set(s.basePos[0]+Math.sin(c*.7+s.phase)*.18,g,s.basePos[2]+Math.cos(c*.55+s.phase)*.14),p.rotation.set(c*s.rotSpeed[0]+s.phase,c*s.rotSpeed[1]+s.phase,c*s.rotSpeed[2])})}),e.jsx("group",{ref:f,children:n.map((u,c)=>e.jsx("mesh",{geometry:r,material:l,position:u.basePos,scale:u.scale},c))})}function Ie({themeId:o,playing:d,spin360:h,replayKey:m,resetKey:f,isMobile:a,prefersReducedMotion:r,onTimeUpdate:n}){const l=t.useRef(null),u=t.useRef(null),c=t.useRef(null),p=t.useRef(null),v=t.useRef(0),s=t.useRef(0),g=t.useRef(-1),C=t.useRef(!1),b=N[o],y=t.useMemo(()=>ie(),[]),k=t.useMemo(()=>ue("for Rima"),[]),G=t.useMemo(()=>ce(),[]),E=t.useMemo(()=>de(a),[a]),A=t.useMemo(()=>pe(a),[a]),U=t.useMemo(()=>me(a),[a]),i=t.useMemo(()=>fe(a),[a]),I=t.useMemo(()=>{const w=new we([new S(.05,-.73,.31),new S(.24,-.84,.35),new S(.41,-.95,.37)]);return new Ce(w,12,.0055,6,!1)},[]);t.useEffect(()=>()=>{y.dispose(),k.dispose(),G.dispose(),E.dispose(),A.dispose(),U.dispose(),i.dispose(),I.dispose()},[y,k,G,E,A,U,i,I]);const j=t.useMemo(()=>new F({uniforms:{uAtlas:{value:y},uGlyphCount:{value:D.length},uDark:{value:new x(O.stemDark)},uLight:{value:new x(O.stemLight)},uGrid:{value:new Q(10,9)},uRevealY:{value:-2},uBrightness:{value:1.05}},vertexShader:V,fragmentShader:Z,side:_}),[y]),P=t.useMemo(()=>new F({uniforms:{uAtlas:{value:y},uGlyphCount:{value:D.length},uDark:{value:new x(O.ribbonShade)},uLight:{value:new x(O.ribbonCream)},uGrid:{value:new Q(26,6)},uRevealY:{value:3},uBrightness:{value:1.22}},vertexShader:V,fragmentShader:Z,side:_}),[y]),M=t.useMemo(()=>new F({uniforms:{uAtlas:{value:y},uGlyphCount:{value:D.length},uWrapLo:{value:new x(b.wrapLo)},uWrapHi:{value:new x(b.wrapHi)},uSparkle:{value:new x(O.sparkleWarm)},uTime:{value:0},uReveal:{value:0}},vertexShader:V,fragmentShader:_e,transparent:!0,depthWrite:!1,side:_}),[y]);return t.useEffect(()=>{M.uniforms.uWrapLo.value.set(b.wrapLo),M.uniforms.uWrapHi.value.set(b.wrapHi)},[M,b]),t.useEffect(()=>()=>{j.dispose(),P.dispose(),M.dispose()},[j,P,M]),t.useEffect(()=>{v.current=0,g.current=-1,C.current=!1,n(0)},[m,n]),t.useEffect(()=>{if(f===0)return;const w=p.current;if(w){C.current=!0;const H=a?5.95:5.45;w.object.position.set(0,.22,H),w.target.set(0,.08,0),w.update()}},[f,a]),X((w,H)=>{const W=Math.min(H,.05);s.current+=W,d&&(v.current=Math.min(15.5,v.current+W));const T=v.current;M.uniforms.uTime.value=s.current;const ae=B.clamp((T-.4)/1.7,0,1),Y=1-Math.pow(1-ae,2.5);M.uniforms.uReveal.value=Y,j.uniforms.uRevealY.value=-1.85+Y*3.6;const z=B.clamp((T-1.25)/.95,0,1),re=1-Math.pow(1-z,3);u.current&&(u.current.visible=z>.01,u.current.scale.setScalar(.35+.65*re)),c.current&&(c.current.visible=z>.15,c.current.rotation.z=-.44+Math.sin(s.current*1.3)*.035);const L=p.current;if(L&&!C.current){const R=B.clamp(T/2.35,0,1),$=R<.5?4*R*R*R:1-Math.pow(-2*R+2,3)/2,oe=new S(0,1.28,a?2.38:2.15),se=new S(0,.22,a?5.95:5.45);L.object.position.lerpVectors(oe,se,$);const ne=new S(0,.96,.36),le=new S(0,.08,0);L.target.lerpVectors(ne,le,$),L.update()}if(l.current&&!r)if(h)l.current.rotation.y+=W*.55;else{const R=Math.sin(s.current*.55)*.14;l.current.rotation.y=B.damp(l.current.rotation.y,R,4,W)}Math.abs(T-g.current)>=.1&&(g.current=T,n(T))}),e.jsxs(e.Fragment,{children:[e.jsxs("mesh",{position:[0,.45,-1.85],children:[e.jsx("planeGeometry",{args:[6.4,6.4]}),e.jsx("meshBasicMaterial",{map:G,color:b.aura,transparent:!0,opacity:.48,depthWrite:!1,blending:Me})]}),e.jsx(Ge,{atlas:y,themeId:o,isMobile:a,timelineRef:s}),e.jsxs("group",{ref:l,position:[0,.06,0],children:[he.map(w=>e.jsx(De,{spec:w,geometry:E,atlas:y,themeId:o,timelineRef:v},w.id)),e.jsx("mesh",{geometry:A,material:j}),e.jsx("mesh",{geometry:U,material:M,renderOrder:2}),e.jsx("group",{ref:u,children:e.jsx("mesh",{geometry:i,material:P,renderOrder:3})}),e.jsxs("group",{ref:c,children:[e.jsx("mesh",{geometry:I,children:e.jsx("meshBasicMaterial",{color:"#DFD5D0"})}),e.jsxs("mesh",{position:[.76,-1.11,.39],rotation:[0,-.08,0],children:[e.jsx("planeGeometry",{args:[.84,.36]}),e.jsx("meshBasicMaterial",{map:k,transparent:!0,side:_})]})]})]}),e.jsx(je,{ref:p,makeDefault:!0,enableDamping:!0,dampingFactor:.06,enablePan:!1,minDistance:1.35,maxDistance:9.5,onStart:()=>{C.current=!0}})]})}function Pe({themeId:o,playing:d,spin360:h,replayKey:m,resetKey:f,onTimeUpdate:a}){const r=Re(),[n,l]=t.useState(!1);return n?e.jsxs("div",{className:"flex h-full w-full flex-col items-center justify-center bg-obsidian px-6 text-center text-roseCode-ivory",children:[e.jsx("p",{className:"font-serif text-2xl font-bold",children:"Layar 3D sedang memulihkan memori"}),e.jsx("p",{className:"mt-2 max-w-xs text-sm text-roseCode-muted",children:"Ketuk tombol di bawah untuk menampilkan kembali buket 3D iloveyourima."}),e.jsx("button",{type:"button",onClick:()=>l(!1),className:"mt-5 min-h-[44px] rounded-full bg-roseCode px-5 py-2.5 text-sm font-bold text-obsidian",children:"Muat Ulang Buket 3D"})]}):e.jsxs(ye,{dpr:r.dpr,camera:{position:[0,1.28,r.isMobile?2.38:2.15],fov:r.isMobile?46:42},gl:{antialias:!0,powerPreference:"high-performance",alpha:!1},onCreated:({gl:u})=>{u.domElement.addEventListener("webglcontextlost",c=>{c.preventDefault(),l(!0)})},className:"h-full w-full touch-none",children:[e.jsx("color",{attach:"background",args:["#050507"]}),e.jsx(Ie,{themeId:o,playing:d,spin360:h,replayKey:m,resetKey:f,isMobile:r.isMobile,prefersReducedMotion:r.prefersReducedMotion,onTimeUpdate:a}),e.jsx(ge,{multisampling:0,children:e.jsx(be,{mipmapBlur:!0,luminanceThreshold:.76,intensity:.72,radius:.55})})]})}function Oe(o){return["# Easy Buyer / Personal Config Variables",'RECIPIENT_NAME = "for Rima"         # displayed on hanging gift tag','MILESTONE      = "22nd Bday, Rima Maharani, S.Kep. & Anniversary 06 Jan"',`OPENING_TEXT   = "Real flowers die. These don't."`,'CLOSING_TEXT   = "Yours, forever."',`ACCENT_THEME   = "${o}"             # supports "pink", "red", "white"`,"","# Video & Exact 68/32 Vertical Layout",'HANDLE      = "@denny.for.rima"',"DURATION    = 15.0","TOP_H       = int(round(HEIGHT * 0.68))  # pure #050507 3D stage","BOT_H       = HEIGHT - TOP_H             # bottom 32% terminal/code panel","","# Perspective Camera (Macro Pullback -> Full 9-Rose Dome)","CAM_MACRO_Z = 215.0","CAM_FULL_Z  = 555.0","FOCAL       = 1025.0","",'# Accent Theme Palettes ("pink" default, plus "red" and "white")',"THEMES = {",'    "pink": {','        "shadow":  np.array([138.0,   0.0,  56.0], dtype=np.float32),  # #8A0038 velvet magenta','        "core":    np.array([255.0,  30.0, 112.0], dtype=np.float32),  # #FF1E70 rich neon rose','        "mid":     np.array([255.0, 126.0, 179.0], dtype=np.float32),  # #FF7EB3 soft blush pink','        "outer":   np.array([255.0, 209.0, 227.0], dtype=np.float32),  # #FFD1E3 pale sakura rim','        "aura":    np.array([255.0,  36.0, 120.0], dtype=np.float32),  # vibrant silky radial','        "wrap_hi": np.array([240.0, 220.0, 214.0], dtype=np.float32),','        "wrap_lo": np.array([192.0, 150.0, 150.0], dtype=np.float32),','        "heart":   (255, 42, 120),',"    },",'    "red": {','        "shadow":  np.array([ 76.0,   4.0,  18.0], dtype=np.float32),','        "core":    np.array([210.0,  14.0,  40.0], dtype=np.float32),','        "mid":     np.array([244.0,  52.0,  84.0], dtype=np.float32),','        "outer":   np.array([255.0, 160.0, 182.0], dtype=np.float32),','        "aura":    np.array([220.0,  24.0,  62.0], dtype=np.float32),','        "wrap_hi": np.array([236.0, 232.0, 218.0], dtype=np.float32),','        "wrap_lo": np.array([180.0, 168.0, 152.0], dtype=np.float32),','        "heart":   (240, 38, 74),',"    },",'    "white": {','        "shadow":  np.array([124.0, 114.0, 122.0], dtype=np.float32),','        "core":    np.array([224.0, 210.0, 218.0], dtype=np.float32),','        "mid":     np.array([240.0, 238.0, 242.0], dtype=np.float32),','        "outer":   np.array([255.0, 253.0, 252.0], dtype=np.float32),','        "aura":    np.array([230.0, 218.0, 223.0], dtype=np.float32),','        "wrap_hi": np.array([230.0, 222.0, 214.0], dtype=np.float32),','        "wrap_lo": np.array([178.0, 162.0, 156.0], dtype=np.float32),','        "heart":   (246, 224, 234),',"    },","}","",'THEME        = THEMES.get(ACCENT_THEME.lower(), THEMES["pink"])',"RIBBON_CREAM = np.array([255.0, 243.0, 232.0], dtype=np.float32)  # #FFF3E8 soft cream","RIBBON_SHADE = np.array([180.0, 160.0, 150.0], dtype=np.float32)  # warm silk fold shadow","SPARKLE_WARM = np.array([255.0, 244.0, 240.0], dtype=np.float32)  # subtle warm sparkle","STEM_DARK    = np.array([ 45.0,  90.0,  67.0], dtype=np.float32)  # #2D5A43 emerald-sage","STEM_LIGHT   = np.array([ 76.0, 140.0, 104.0], dtype=np.float32)  # #4C8C68 lighter leaf","","# Micro-ASCII Character Vocabulary for Rima Maharani, S.Kep.",`SURFACE_CHARS = list("${D}")`,"ROSE_COUNT    = 9  # 1 hero rose + 8 sequential blooming roses",'bloom_forever(recipient="Ns. Rima Maharani, S.Kep.", tokens=SURFACE_CHARS)']}function Be(o){if(!o)return e.jsx("span",{children:" "});const d=o.indexOf("#"),h=d>=0?o.slice(0,d):o,m=d>=0?o.slice(d):"",f=h.split(/(".*?"|\b\d+(?:\.\d+)?\b)/g);return e.jsxs(e.Fragment,{children:[f.map((a,r)=>a.startsWith('"')&&a.endsWith('"')?e.jsx("span",{className:"text-[#E6C5A8]",children:a},r):/^\d+(?:\.\d+)?$/.test(a)?e.jsx("span",{className:"text-[#C8A2B8]",children:a},r):e.jsx("span",{className:"text-[#9E9AA8]",children:a},r)),m&&e.jsx("span",{className:"text-[#565362]",children:m})]})}function Fe({visible:o,themeId:d,timelineSec:h}){const m=t.useRef(null),f=N[d],a=t.useMemo(()=>Oe(f.codeKey),[f.codeKey]);return t.useEffect(()=>{if(!o)return;const r=m.current;if(!r)return;const n=Math.max(0,r.scrollHeight-r.clientHeight),l=Math.min(1,Math.max(0,h/14.5));r.scrollTop=n*l},[h,o]),o?e.jsx("aside",{"aria-label":"Panel kode live buket ASCII 3D",className:"relative z-10 flex h-[30%] w-full shrink-0 flex-col border-t border-white/10 bg-[#040406] lg:h-full lg:w-[34%] lg:border-l lg:border-t-0",children:e.jsx("div",{ref:m,className:"no-scrollbar flex-1 overflow-y-auto px-3 py-2.5 sm:px-5 font-mono text-[10px] sm:text-[11px] leading-[1.55] select-text",children:a.map((r,n)=>e.jsxs("div",{className:"flex gap-3",children:[e.jsx("span",{className:"w-6 shrink-0 select-none text-right text-[#454252]",children:n+30}),e.jsx("code",{className:"whitespace-pre",children:Be(r)})]},n))})}):null}const K="Real flowers die. These don't.",q="Yours, forever.";function qe(){const{playSfx:o}=Se(),[d,h]=t.useState("pink"),[m,f]=t.useState(!0),[a,r]=t.useState(!1),[n,l]=t.useState(!0),[u,c]=t.useState(0),[p,v]=t.useState(0),[s,g]=t.useState(0),C=t.useCallback(i=>{g(i)},[]),b=N[d],y=s>=1.95&&s<=5.05,k=y?Math.min(K.length,Math.max(0,Math.floor((s-1.95)*20))):0,G=s>4.4?Math.max(0,1-(s-4.4)/.65):1,E=s>=10.8,A=E?Math.min(q.length,Math.max(0,Math.floor((s-10.8)*11))):0,U=A>=q.length;return e.jsxs("div",{className:"flex h-[100dvh] w-full flex-col overflow-hidden bg-[#050507] text-roseCode-ivory pb-[calc(4.65rem+env(safe-area-inset-bottom,0px))] lg:flex-row",children:[e.jsxs("div",{className:"relative flex-1 min-h-0 w-full select-none overflow-hidden",children:[e.jsx(Pe,{themeId:d,playing:m,spin360:a,replayKey:u,resetKey:p,onTimeUpdate:C}),e.jsx("div",{className:"pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-1.5 px-3 pt-safe pr-36 sm:px-5 sm:pr-44",children:e.jsx("div",{role:"group","aria-label":"Pilih tema warna buket ASCII 3D",className:"pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-obsidian-panel/85 p-1",children:Object.keys(N).map(i=>{const I=N[i],j=d===i,P=i==="pink"?"Pink":i==="crimson"?"Red":"White";return e.jsxs("button",{type:"button",onClick:()=>{o("click"),h(i)},"aria-pressed":j,className:`flex min-h-[44px] min-w-[52px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${j?"bg-roseCode-ivory text-obsidian":"text-roseCode-ivory/80 hover:bg-white/10"}`,children:[e.jsx("span",{className:"h-2.5 w-2.5 rounded-full border border-black/30",style:{backgroundColor:I.swatch},"aria-hidden":"true"}),e.jsx("span",{children:P})]},i)})})}),y&&e.jsx("div",{style:{opacity:G},className:"pointer-events-none absolute inset-x-0 top-[14%] sm:top-[12%] z-10 px-4 text-center transition-opacity duration-200",children:e.jsxs("p",{className:"font-mono text-xs sm:text-base tracking-wide",style:{color:b.text},children:[K.slice(0,k),k<K.length&&e.jsx("span",{className:"ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-current align-middle"})]})}),E&&e.jsx("div",{className:"pointer-events-none absolute inset-x-0 bottom-12 sm:bottom-14 z-10 px-4 text-center",children:e.jsxs("p",{className:"inline-flex items-center gap-1.5 font-mono text-xs sm:text-base tracking-wide",style:{color:b.text},children:[e.jsx("span",{children:q.slice(0,A)}),!U&&e.jsx("span",{className:"inline-block h-3.5 w-1.5 animate-pulse bg-current align-middle"}),U&&e.jsx("svg",{viewBox:"0 0 24 24",className:"h-4 w-4 shrink-0",style:{fill:b.heart,filter:`drop-shadow(0 0 6px ${b.heart})`},"aria-label":"love",children:e.jsx("path",{d:"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"})})]})}),e.jsxs("div",{className:"pointer-events-none absolute inset-x-0 bottom-1.5 z-20 flex items-center justify-between gap-2 px-3 sm:px-5",children:[e.jsx("span",{className:"font-mono text-[11px] text-roseCode-ivory/70",children:"@denny.for.rima"}),e.jsxs("div",{className:"pointer-events-auto flex items-center gap-1",children:[e.jsxs("button",{type:"button",onClick:()=>{o("chime"),f(!0),c(i=>i+1)},"aria-label":"Ulangi animasi mekar 15 detik dari awal",className:"flex h-11 items-center gap-1.5 rounded-full border border-white/15 bg-obsidian-panel/85 px-3 text-[11px] font-mono text-roseCode-ivory hover:bg-white/10",children:[e.jsx(Ae,{className:"h-3.5 w-3.5 text-roseCode","aria-hidden":"true"}),e.jsx("span",{children:"Replay"})]}),e.jsx("button",{type:"button",onClick:()=>f(i=>!i),"aria-label":m?"Jeda animasi buket":"Lanjutkan animasi buket",className:"flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:m?e.jsx(Ne,{className:"h-3.5 w-3.5"}):e.jsx(ke,{className:"h-3.5 w-3.5"})}),e.jsx("button",{type:"button",onClick:()=>r(i=>!i),"aria-pressed":a,"aria-label":a?"Matikan putar 360 derajat":"Putar buket 360 derajat",className:`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${a?"border-roseCode bg-roseCode text-obsidian":"border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10"}`,children:e.jsx(Te,{className:"h-3.5 w-3.5"})}),e.jsx("button",{type:"button",onClick:()=>v(i=>i+1),"aria-label":"Reset posisi kamera",className:"flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(xe,{className:"h-3.5 w-3.5"})}),e.jsx("button",{type:"button",onClick:()=>l(i=>!i),"aria-pressed":n,"aria-label":n?"Perbesar panggung 3D penuh":"Tampilkan split kode 68/32",className:"flex h-11 items-center gap-1 rounded-full border border-white/15 bg-obsidian-panel/85 px-3 text-[11px] font-mono text-roseCode-ivory hover:bg-white/10",children:n?e.jsxs(e.Fragment,{children:[e.jsx(Ue,{className:"h-3.5 w-3.5 text-gold-light","aria-hidden":"true"}),e.jsx("span",{className:"hidden sm:inline",children:"Full 3D"})]}):e.jsxs(e.Fragment,{children:[e.jsx(Ee,{className:"h-3.5 w-3.5 text-gold-light","aria-hidden":"true"}),e.jsx("span",{className:"hidden sm:inline",children:"68/32"})]})})]})]})]}),e.jsx(Fe,{visible:n,themeId:d,timelineSec:s})]})}export{qe as default};
