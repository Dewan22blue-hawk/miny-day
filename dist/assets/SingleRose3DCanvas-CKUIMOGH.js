import{a as n,j as e}from"./vendor-motion-CWhWaf02.js";import{C as F,E as B,B as L,S as I,D as P,c as k,b as z,V as C,M as T,u as V,A as W,O as q,a as Q,i as Z,Q as H,j as X,F as E}from"./vendor-three-DeeUCBrM.js";import{h as _,R as K,c as Y,b as J,d as $,j as ee,B as G,S as O}from"./roseMeshBuilder-BIp3kQkV.js";import{u as te}from"./useDeviceProfile-BNtECc2B.js";import{c as oe,u as ae,P as se,b as re}from"./index-CXbvYNkW.js";import{Z as ne}from"./zoom-in-BEYAP4QK.js";import{C as le}from"./cake-Dnqcywlg.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ie=oe("ZoomOut",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65",key:"13gj7c"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11",key:"durymu"}]]),ce=`
  attribute vec2 aMeta;
  uniform float uUnfurl;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vMeta = aMeta;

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
`,ue=`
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

    float h = vUv.y;
    float whorl = vMeta.x;
    vec3 baseGrad = mix(uShadow, uCore, smoothstep(0.05, 0.62, h));
    baseGrad = mix(baseGrad, uMid, smoothstep(0.55, 0.92, h) * (0.45 + 0.55 * whorl));
    vec3 velvetBacking = baseGrad * (0.28 + 0.34 * diff);

    vec2 grid = vec2(vUv.x * uCols, vUv.y * uRows);
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float seedOffset = floor(vMeta.y * uGlyphCount + 0.5);
    float charIdx = mod(cellId.x + cellId.y * 3.0 + seedOffset, uGlyphCount);

    vec2 paddedUv = clamp((cellUv - 0.06) / 0.88, 0.0, 1.0);
    vec2 atlasUv = vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y);
    float glyphAlpha = texture2D(uAtlas, atlasUv).a;
    float inBox = step(0.06, cellUv.x) * step(cellUv.x, 0.94) * step(0.06, cellUv.y) * step(cellUv.y, 0.94);
    glyphAlpha *= inBox;

    vec3 glyphCol = mix(uCore, uMid, smoothstep(0.18, 0.72, h));
    float topRim = smoothstep(0.76, 0.96, h);
    glyphCol = mix(glyphCol, uOuter * 1.28, topRim);
    glyphCol *= (0.72 + 0.42 * diff + 0.25 * fresnel);

    float edgeHighlight = smoothstep(0.93, 1.0, h) * 0.46;
    vec3 finalCol = mix(velvetBacking, glyphCol, glyphAlpha) + uOuter * edgeHighlight;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`,de=`
  attribute vec2 aMeta;
  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vMeta = aMeta;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,me=`
  uniform sampler2D uAtlas;
  uniform float uGlyphCount;
  uniform vec3 uDark;
  uniform vec3 uLight;
  uniform vec2 uGrid;

  varying vec2 vUv;
  varying vec2 vMeta;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    float diff = clamp(dot(N, normalize(vec3(0.3, 0.85, 0.65))) * 0.5 + 0.5, 0.0, 1.0);

    vec2 grid = vUv * uGrid;
    vec2 cellId = floor(grid);
    vec2 cellUv = fract(grid);

    float charIdx = mod(cellId.x + cellId.y * 2.0 + floor(vMeta.y * 12.0), uGlyphCount);
    vec2 paddedUv = clamp((cellUv - 0.05) / 0.9, 0.0, 1.0);
    float glyphAlpha = texture2D(uAtlas, vec2((charIdx + paddedUv.x) / uGlyphCount, paddedUv.y)).a;

    vec3 base = mix(uDark * 0.34, uDark * 0.62, diff);
    vec3 textCol = mix(uDark, uLight, smoothstep(0.15, 0.85, diff * 0.7 + vUv.y * 0.3)) * 1.1;
    gl_FragColor = vec4(mix(base, textCol, glyphAlpha), 1.0);
  }
`;function pe(){const S=[],U=[],y=[],w=[],j=[],p=(t,l,d,c,a)=>{const f=S.length/3,o=new C;for(let r=0;r<=l;r++){const m=r/l;for(let h=0;h<=t;h++){const D=h/t;a(D,m,o),S.push(o.x,o.y,o.z),U.push(0,1,0),y.push(D,m),w.push(d,c)}}const s=t+1;for(let r=0;r<l;r++)for(let m=0;m<t;m++){const h=f+r*s+m,D=h+1,x=h+s,A=x+1;j.push(h,D,A,h,A,x)}},v=new Q([new C(0,.48,.04),new C(.05,-.15,0),new C(-.04,-.82,-.04),new C(.02,-1.45,-.02)]),R=8,b=22,N=v.computeFrenetFrames(b,!1);p(R,b,0,.1,(t,l,d)=>{const c=v.getPoint(l),a=Math.min(b,Math.floor(l*b)),f=N.normals[a],o=N.binormals[a],s=t*Math.PI*2,r=.045-l*.01;d.copy(c).addScaledVector(f,Math.cos(s)*r).addScaledVector(o,Math.sin(s)*r)});const g=new H,i=new Z;for(let t=0;t<5;t++){const l=t/5*Math.PI*2;i.set(1.18,l,0,"YXZ"),g.setFromEuler(i);const d=new C(Math.cos(l)*.09,.5,Math.sin(l)*.09);p(4,6,1,t/5,(c,a,f)=>{const o=c*2-1,s=Math.sin(a*Math.PI)*(1-.35*a);f.set(o*.11*s,-a*a*.1,a*.42).applyQuaternion(g).add(d)})}[{pos:new C(.04,-.22,0),yaw:Math.PI*.5,pitch:.72,roll:-.15,len:.78,wid:.38},{pos:new C(-.03,-.68,-.02),yaw:-Math.PI*.5,pitch:.76,roll:.15,len:.7,wid:.34}].forEach((t,l)=>{i.set(t.pitch,t.yaw,t.roll,"YXZ"),g.setFromEuler(i),p(7,9,1,.35+l*.35,(d,c,a)=>{const f=d*2-1,o=Math.sin(c*Math.PI)*(1-.22*c),s=Math.abs(f)*.055,r=-c*c*.16;a.set(f*t.wid*.5*o,s+r,c*t.len).applyQuaternion(g).add(t.pos)})});const u=new X;return u.setAttribute("position",new E(S,3)),u.setAttribute("normal",new E(U,3)),u.setAttribute("uv",new E(y,2)),u.setAttribute("aMeta",new E(w,2)),u.setIndex(j),u.computeVertexNormals(),u}function he({themeId:S,isPlaying:U,autoSpin:y,zoomCommand:w,resetKey:j,isMobile:p}){const v=n.useRef(null),R=n.useRef(null),b=n.useRef(null),N=n.useRef(0),g=n.useRef(.18),i=_[S],M=n.useMemo(()=>Y(),[]),u=n.useMemo(()=>J(),[]),t=n.useMemo(()=>$(p),[p]),l=n.useMemo(()=>pe(),[]),d=n.useMemo(()=>ee(),[]),c=n.useMemo(()=>Array.from({length:p?8:12},(o,s)=>{const r=s/(p?8:12)*Math.PI*2;return{base:[Math.cos(r)*(1.25+s%3*.25),-.9+s*.37%2.4,Math.sin(r)*.9-.1],speed:.22+s%3*.08,phase:s*.9,scale:.58+s%3*.18}}),[p]),a=n.useMemo(()=>new I({uniforms:{uAtlas:{value:M},uGlyphCount:{value:G.length},uShadow:{value:new k(i.shadow)},uCore:{value:new k(i.core)},uMid:{value:new k(i.mid)},uOuter:{value:new k(i.outer)},uCols:{value:15},uRows:{value:9},uUnfurl:{value:.18}},vertexShader:ce,fragmentShader:ue,side:P}),[M]),f=n.useMemo(()=>new I({uniforms:{uAtlas:{value:M},uGlyphCount:{value:G.length},uDark:{value:new k(O.stemDark)},uLight:{value:new k(O.stemLight)},uGrid:{value:new z(10,9)}},vertexShader:de,fragmentShader:me,side:P}),[M]);return n.useEffect(()=>{a.uniforms.uShadow.value.set(i.shadow),a.uniforms.uCore.value.set(i.core),a.uniforms.uMid.value.set(i.mid),a.uniforms.uOuter.value.set(i.outer)},[a,i]),n.useEffect(()=>()=>{M.dispose(),u.dispose(),t.dispose(),l.dispose(),d.dispose(),a.dispose(),f.dispose()},[M,u,t,l,d,a,f]),n.useEffect(()=>{if(w.seq===0||!v.current)return;const o=v.current,s=o.object,r=new C().subVectors(s.position,o.target),m=r.length(),h=T.clamp(m+w.delta,1.05,6.2);r.normalize().multiplyScalar(h),s.position.copy(o.target).add(r),o.update()},[w]),n.useEffect(()=>{if(j===0||!v.current)return;const o=v.current;o.object.position.set(.25,1.05,p?3.55:3.25),o.target.set(0,.2,0),o.update(),g.current=.2},[j,p]),V((o,s)=>{const r=Math.min(s,.05);if(U&&(N.current+=r,g.current=Math.min(1,g.current+r*.55),a.uniforms.uUnfurl.value=1-Math.pow(1-g.current,2.4)),R.current&&y&&U&&(R.current.rotation.y+=r*.35),b.current){const m=N.current;b.current.children.forEach((h,D)=>{const x=c[D];if(!x)return;const A=(x.base[1]+1.4+m*x.speed)%3.2-1.4;h.position.set(x.base[0]+Math.sin(m*.7+x.phase)*.14,A,x.base[2]+Math.cos(m*.55+x.phase)*.12),h.rotation.set(m*.45+x.phase,m*.55+x.phase,.3)})}}),e.jsxs(e.Fragment,{children:[e.jsxs("mesh",{position:[0,.45,-1.6],children:[e.jsx("planeGeometry",{args:[5.4,5.4]}),e.jsx("meshBasicMaterial",{map:u,color:i.aura,transparent:!0,opacity:.48,depthWrite:!1,blending:W})]}),e.jsx("group",{ref:b,children:c.map((o,s)=>e.jsx("mesh",{geometry:d,material:a,position:o.base,scale:o.scale},s))}),e.jsxs("group",{ref:R,position:[0,.16,0],children:[e.jsx("group",{position:[0,.52,.04],rotation:[.42,.15,0],scale:1.18,children:e.jsx("mesh",{geometry:t,material:a})}),e.jsx("mesh",{geometry:l,material:f})]}),e.jsx(q,{ref:v,makeDefault:!0,enableDamping:!0,dampingFactor:.06,enablePan:!1,minDistance:1.05,maxDistance:6.2,target:[0,.2,0]})]})}function Me({isPlaying:S,onNextStage:U}){const y=te(),{playSfx:w}=ae(),[j,p]=n.useState("crimson"),[v,R]=n.useState(!0),[b,N]=n.useState({seq:0,delta:0}),[g,i]=n.useState(0),[M,u]=n.useState(!1);return e.jsxs("div",{className:"relative flex-1 min-h-0 w-full overflow-hidden bg-[#050507] select-none",children:[M?e.jsxs("div",{className:"flex h-full w-full flex-col items-center justify-center px-6 text-center text-roseCode-ivory",children:[e.jsx("p",{className:"font-serif text-xl font-bold",children:"Layar 3D sedang memulihkan memori"}),e.jsx("button",{type:"button",onClick:()=>u(!1),className:"mt-4 min-h-[44px] rounded-full bg-roseCode px-5 py-2 text-xs font-bold text-obsidian",children:"Muat Ulang Mawar 3D"})]}):e.jsxs(F,{dpr:y.dpr,camera:{position:[.25,1.05,y.isMobile?3.55:3.25],fov:y.isMobile?48:42},gl:{antialias:!0,powerPreference:"high-performance",alpha:!1},onCreated:({gl:t})=>{t.domElement.addEventListener("webglcontextlost",l=>{l.preventDefault(),u(!0)})},className:"h-full w-full touch-none",children:[e.jsx("color",{attach:"background",args:["#050507"]}),e.jsx(he,{themeId:j,isPlaying:S,autoSpin:v&&!y.prefersReducedMotion,zoomCommand:b,resetKey:g,isMobile:y.isMobile}),e.jsx(B,{multisampling:0,children:e.jsx(L,{mipmapBlur:!0,luminanceThreshold:.74,intensity:.75,radius:.55})})]}),e.jsx("div",{className:"pointer-events-none absolute inset-x-0 top-2.5 z-10 px-3 text-center",children:e.jsx("p",{className:"font-mono text-[11px] sm:text-xs text-roseCode-ivory/85",children:'3D Micro-ASCII Rose ("iloveyourima") · Drag putar 360° · Pinch/Scroll zoom dekat'})}),e.jsxs("div",{className:"pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5",children:[e.jsx("div",{className:"pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-obsidian-panel/85 p-1",children:["crimson","pink","pearl"].map(t=>{const l=_[t],d=j===t,c=t==="crimson"?"Red":t==="pink"?"Pink":"White";return e.jsxs("button",{type:"button",onClick:()=>{w("click"),p(t)},"aria-pressed":d,className:`flex min-h-[38px] min-w-[46px] items-center justify-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${d?"bg-roseCode-ivory text-obsidian":"text-roseCode-ivory/80 hover:bg-white/10"}`,children:[e.jsx("span",{className:"h-2 w-2 rounded-full",style:{backgroundColor:l.swatch}}),e.jsx("span",{children:c})]},t)})}),e.jsxs("div",{className:"pointer-events-auto flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>N(t=>({seq:t.seq+1,delta:-.55})),"aria-label":"Perbesar mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(ne,{className:"h-4 w-4"})}),e.jsx("button",{type:"button",onClick:()=>N(t=>({seq:t.seq+1,delta:.55})),"aria-label":"Perkecil mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(ie,{className:"h-4 w-4"})}),e.jsx("button",{type:"button",onClick:()=>R(t=>!t),"aria-label":v?"Jeda putar otomatis":"Putar otomatis",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:v?e.jsx(se,{className:"h-3.5 w-3.5"}):e.jsx(re,{className:"h-3.5 w-3.5"})}),e.jsx("button",{type:"button",onClick:()=>i(t=>t+1),"aria-label":"Reset kamera mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(K,{className:"h-3.5 w-3.5"})}),e.jsxs("button",{type:"button",onClick:()=>{w("chime"),U()},className:"flex h-10 items-center gap-1.5 rounded-full bg-gold-light px-3.5 text-xs font-bold text-ink shadow-sm active:opacity-85",children:[e.jsx(le,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{className:"hidden sm:inline",children:"Tiup Kue 22"})]})]})]})]})}export{Me as default};
