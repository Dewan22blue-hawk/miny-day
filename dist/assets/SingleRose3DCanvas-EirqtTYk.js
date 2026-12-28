import{a as n,j as e}from"./vendor-motion-CWhWaf02.js";import{C as B,E as z,B as L,S as P,D as G,c as D,b as T,V as j,M as V,u as W,A as q,O as H,a as Q,i as Z,Q as X,j as K,F as E}from"./vendor-three-DeeUCBrM.js";import{h as F,R as Y,c as J,b as $,d as ee,j as te,B as O,S as _}from"./roseMeshBuilder-DgilxTE9.js";import{u as oe}from"./useDeviceProfile-BNtECc2B.js";import{c as I,u as ae,P as se,b as re}from"./index-BOAkrxmd.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ne=I("Cake",[["path",{d:"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8",key:"1w3rig"}],["path",{d:"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1",key:"n2jgmb"}],["path",{d:"M2 21h20",key:"1nyx9w"}],["path",{d:"M7 8v3",key:"1qtyvj"}],["path",{d:"M12 8v3",key:"hwp4zt"}],["path",{d:"M17 8v3",key:"1i6e5u"}],["path",{d:"M7 4h.01",key:"1bh4kh"}],["path",{d:"M12 4h.01",key:"1ujb9j"}],["path",{d:"M17 4h.01",key:"1upcoc"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const le=I("ZoomIn",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65",key:"13gj7c"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14",key:"1vmskp"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11",key:"durymu"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ie=I("ZoomOut",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65",key:"13gj7c"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11",key:"durymu"}]]),ce=`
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
`;function pe(){const N=[],S=[],g=[],w=[],C=[],p=(t,l,d,c,a)=>{const f=N.length/3,o=new j;for(let r=0;r<=l;r++){const m=r/l;for(let h=0;h<=t;h++){const R=h/t;a(R,m,o),N.push(o.x,o.y,o.z),S.push(0,1,0),g.push(R,m),w.push(d,c)}}const s=t+1;for(let r=0;r<l;r++)for(let m=0;m<t;m++){const h=f+r*s+m,R=h+1,x=h+s,A=x+1;C.push(h,R,A,h,A,x)}},v=new Q([new j(0,.48,.04),new j(.05,-.15,0),new j(-.04,-.82,-.04),new j(.02,-1.45,-.02)]),U=8,b=22,k=v.computeFrenetFrames(b,!1);p(U,b,0,.1,(t,l,d)=>{const c=v.getPoint(l),a=Math.min(b,Math.floor(l*b)),f=k.normals[a],o=k.binormals[a],s=t*Math.PI*2,r=.045-l*.01;d.copy(c).addScaledVector(f,Math.cos(s)*r).addScaledVector(o,Math.sin(s)*r)});const y=new X,i=new Z;for(let t=0;t<5;t++){const l=t/5*Math.PI*2;i.set(1.18,l,0,"YXZ"),y.setFromEuler(i);const d=new j(Math.cos(l)*.09,.5,Math.sin(l)*.09);p(4,6,1,t/5,(c,a,f)=>{const o=c*2-1,s=Math.sin(a*Math.PI)*(1-.35*a);f.set(o*.11*s,-a*a*.1,a*.42).applyQuaternion(y).add(d)})}[{pos:new j(.04,-.22,0),yaw:Math.PI*.5,pitch:.72,roll:-.15,len:.78,wid:.38},{pos:new j(-.03,-.68,-.02),yaw:-Math.PI*.5,pitch:.76,roll:.15,len:.7,wid:.34}].forEach((t,l)=>{i.set(t.pitch,t.yaw,t.roll,"YXZ"),y.setFromEuler(i),p(7,9,1,.35+l*.35,(d,c,a)=>{const f=d*2-1,o=Math.sin(c*Math.PI)*(1-.22*c),s=Math.abs(f)*.055,r=-c*c*.16;a.set(f*t.wid*.5*o,s+r,c*t.len).applyQuaternion(y).add(t.pos)})});const u=new K;return u.setAttribute("position",new E(N,3)),u.setAttribute("normal",new E(S,3)),u.setAttribute("uv",new E(g,2)),u.setAttribute("aMeta",new E(w,2)),u.setIndex(C),u.computeVertexNormals(),u}function he({themeId:N,isPlaying:S,autoSpin:g,zoomCommand:w,resetKey:C,isMobile:p}){const v=n.useRef(null),U=n.useRef(null),b=n.useRef(null),k=n.useRef(0),y=n.useRef(.18),i=F[N],M=n.useMemo(()=>J(),[]),u=n.useMemo(()=>$(),[]),t=n.useMemo(()=>ee(p),[p]),l=n.useMemo(()=>pe(),[]),d=n.useMemo(()=>te(),[]),c=n.useMemo(()=>Array.from({length:p?8:12},(o,s)=>{const r=s/(p?8:12)*Math.PI*2;return{base:[Math.cos(r)*(1.25+s%3*.25),-.9+s*.37%2.4,Math.sin(r)*.9-.1],speed:.22+s%3*.08,phase:s*.9,scale:.58+s%3*.18}}),[p]),a=n.useMemo(()=>new P({uniforms:{uAtlas:{value:M},uGlyphCount:{value:O.length},uShadow:{value:new D(i.shadow)},uCore:{value:new D(i.core)},uMid:{value:new D(i.mid)},uOuter:{value:new D(i.outer)},uCols:{value:15},uRows:{value:9},uUnfurl:{value:.18}},vertexShader:ce,fragmentShader:ue,side:G}),[M]),f=n.useMemo(()=>new P({uniforms:{uAtlas:{value:M},uGlyphCount:{value:O.length},uDark:{value:new D(_.stemDark)},uLight:{value:new D(_.stemLight)},uGrid:{value:new T(10,9)}},vertexShader:de,fragmentShader:me,side:G}),[M]);return n.useEffect(()=>{a.uniforms.uShadow.value.set(i.shadow),a.uniforms.uCore.value.set(i.core),a.uniforms.uMid.value.set(i.mid),a.uniforms.uOuter.value.set(i.outer)},[a,i]),n.useEffect(()=>()=>{M.dispose(),u.dispose(),t.dispose(),l.dispose(),d.dispose(),a.dispose(),f.dispose()},[M,u,t,l,d,a,f]),n.useEffect(()=>{if(w.seq===0||!v.current)return;const o=v.current,s=o.object,r=new j().subVectors(s.position,o.target),m=r.length(),h=V.clamp(m+w.delta,1.05,6.2);r.normalize().multiplyScalar(h),s.position.copy(o.target).add(r),o.update()},[w]),n.useEffect(()=>{if(C===0||!v.current)return;const o=v.current;o.object.position.set(.25,1.05,p?3.55:3.25),o.target.set(0,.2,0),o.update(),y.current=.2},[C,p]),W((o,s)=>{const r=Math.min(s,.05);if(S&&(k.current+=r,y.current=Math.min(1,y.current+r*.55),a.uniforms.uUnfurl.value=1-Math.pow(1-y.current,2.4)),U.current&&g&&S&&(U.current.rotation.y+=r*.35),b.current){const m=k.current;b.current.children.forEach((h,R)=>{const x=c[R];if(!x)return;const A=(x.base[1]+1.4+m*x.speed)%3.2-1.4;h.position.set(x.base[0]+Math.sin(m*.7+x.phase)*.14,A,x.base[2]+Math.cos(m*.55+x.phase)*.12),h.rotation.set(m*.45+x.phase,m*.55+x.phase,.3)})}}),e.jsxs(e.Fragment,{children:[e.jsxs("mesh",{position:[0,.45,-1.6],children:[e.jsx("planeGeometry",{args:[5.4,5.4]}),e.jsx("meshBasicMaterial",{map:u,color:i.aura,transparent:!0,opacity:.48,depthWrite:!1,blending:q})]}),e.jsx("group",{ref:b,children:c.map((o,s)=>e.jsx("mesh",{geometry:d,material:a,position:o.base,scale:o.scale},s))}),e.jsxs("group",{ref:U,position:[0,.16,0],children:[e.jsx("group",{position:[0,.52,.04],rotation:[.42,.15,0],scale:1.18,children:e.jsx("mesh",{geometry:t,material:a})}),e.jsx("mesh",{geometry:l,material:f})]}),e.jsx(H,{ref:v,makeDefault:!0,enableDamping:!0,dampingFactor:.06,enablePan:!1,minDistance:1.05,maxDistance:6.2,target:[0,.2,0]})]})}function be({isPlaying:N,onNextStage:S}){const g=oe(),{playSfx:w}=ae(),[C,p]=n.useState("crimson"),[v,U]=n.useState(!0),[b,k]=n.useState({seq:0,delta:0}),[y,i]=n.useState(0),[M,u]=n.useState(!1);return e.jsxs("div",{className:"relative flex-1 min-h-0 w-full overflow-hidden bg-[#050507] select-none",children:[M?e.jsxs("div",{className:"flex h-full w-full flex-col items-center justify-center px-6 text-center text-roseCode-ivory",children:[e.jsx("p",{className:"font-serif text-xl font-bold",children:"Layar 3D sedang memulihkan memori"}),e.jsx("button",{type:"button",onClick:()=>u(!1),className:"mt-4 min-h-[44px] rounded-full bg-roseCode px-5 py-2 text-xs font-bold text-obsidian",children:"Muat Ulang Mawar 3D"})]}):e.jsxs(B,{dpr:g.dpr,camera:{position:[.25,1.05,g.isMobile?3.55:3.25],fov:g.isMobile?48:42},gl:{antialias:!0,powerPreference:"high-performance",alpha:!1},onCreated:({gl:t})=>{t.domElement.addEventListener("webglcontextlost",l=>{l.preventDefault(),u(!0)})},className:"h-full w-full touch-none",children:[e.jsx("color",{attach:"background",args:["#050507"]}),e.jsx(he,{themeId:C,isPlaying:N,autoSpin:v&&!g.prefersReducedMotion,zoomCommand:b,resetKey:y,isMobile:g.isMobile}),e.jsx(z,{multisampling:0,children:e.jsx(L,{mipmapBlur:!0,luminanceThreshold:.74,intensity:.75,radius:.55})})]}),e.jsx("div",{className:"pointer-events-none absolute inset-x-0 top-2.5 z-10 px-3 text-center",children:e.jsx("p",{className:"font-mono text-[11px] sm:text-xs text-roseCode-ivory/85",children:'3D Micro-ASCII Rose ("iloveyourima") · Drag putar 360° · Pinch/Scroll zoom dekat'})}),e.jsxs("div",{className:"pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5",children:[e.jsx("div",{className:"pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-obsidian-panel/85 p-1",children:["crimson","pink","pearl"].map(t=>{const l=F[t],d=C===t,c=t==="crimson"?"Red":t==="pink"?"Pink":"White";return e.jsxs("button",{type:"button",onClick:()=>{w("click"),p(t)},"aria-pressed":d,className:`flex min-h-[38px] min-w-[46px] items-center justify-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${d?"bg-roseCode-ivory text-obsidian":"text-roseCode-ivory/80 hover:bg-white/10"}`,children:[e.jsx("span",{className:"h-2 w-2 rounded-full",style:{backgroundColor:l.swatch}}),e.jsx("span",{children:c})]},t)})}),e.jsxs("div",{className:"pointer-events-auto flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>k(t=>({seq:t.seq+1,delta:-.55})),"aria-label":"Perbesar mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(le,{className:"h-4 w-4"})}),e.jsx("button",{type:"button",onClick:()=>k(t=>({seq:t.seq+1,delta:.55})),"aria-label":"Perkecil mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(ie,{className:"h-4 w-4"})}),e.jsx("button",{type:"button",onClick:()=>U(t=>!t),"aria-label":v?"Jeda putar otomatis":"Putar otomatis",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:v?e.jsx(se,{className:"h-3.5 w-3.5"}):e.jsx(re,{className:"h-3.5 w-3.5"})}),e.jsx("button",{type:"button",onClick:()=>i(t=>t+1),"aria-label":"Reset kamera mawar 3D",className:"flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian-panel/85 text-roseCode-ivory hover:bg-white/10",children:e.jsx(Y,{className:"h-3.5 w-3.5"})}),e.jsxs("button",{type:"button",onClick:()=>{w("chime"),S()},className:"flex h-10 items-center gap-1.5 rounded-full bg-gold-light px-3.5 text-xs font-bold text-ink shadow-sm active:opacity-85",children:[e.jsx(ne,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{className:"hidden sm:inline",children:"Tiup Kue 22"})]})]})]})]})}export{be as default};
