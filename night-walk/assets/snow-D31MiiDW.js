import{$ as e,Bn as t}from"./school-D23f0md9.js";import{h as n,l as r,n as i,r as a}from"./lap-cuts-Dr25nu12.js";import{Br as o,Vr as s,c,cr as l,h as u,l as d,tn as f,zr as p}from"./three.core-BRyO0Btx.js";import"./map-P84QyHUV.js";var m={height:5},h=.25,g=.4,_=2.5,v=`
uniform float nwLightLevel;
uniform vec4 nwCutAt;
uniform vec4 nwCutFronts;
float nwCutLit(float d, float outFront, float backFront) {
  float notYet = 1.0 - smoothstep(outFront - ${a.toFixed(2)}, outFront + ${a.toFixed(2)}, d);
  float backAgain = smoothstep(backFront - ${a.toFixed(2)}, backFront + ${a.toFixed(2)}, d);
  return max(notYet, backAgain);
}
float nwCutHash(float p) {
  float q = fract(p * 0.1031);
  q *= q + 33.33;
  q *= q + q;
  return fract(q);
}
float nwCutFlicker(vec2 at, float d, float outFront, float t) {
  float ahead = outFront - d;
  if (t < 0.0 || d < ${i.from.toFixed(2)} || ahead < 0.0 || ahead > ${i.zone.toFixed(1)}) return 1.0;
  float seed = fract((at.x * 0.1031 + at.y * 0.1137) * 7.31);
  if (seed < ${i.still.toFixed(2)}) return 1.0;
  float hz = ${i.hz[0].toFixed(1)} + ${(i.hz[1]-i.hz[0]).toFixed(1)} * seed;
  float n = nwCutHash(floor(t * hz) + seed * 101.0);
  return n < ${i.offShare.toFixed(2)} * (1.0 - ahead / ${i.zone.toFixed(1)}) ? ${i.low.toFixed(2)} : 1.0;
}
float nwCutLamp(vec3 at) {
  if (nwCutAt.w < 0.5) return 1.0;
  float d = length(at.xz - nwCutAt.xy);
  return nwCutLit(d, nwCutFronts.x, nwCutFronts.y) * nwCutFlicker(at.xz, d, nwCutFronts.x, nwCutAt.z);
}
float nwCutPaneFront(vec3 at) {
  if (nwCutAt.w < 0.5) return 1.0;
  return nwCutLit(length(at.xz - nwCutAt.xy), nwCutFronts.z, nwCutFronts.w);
}
float nwCutPane(vec3 at) {
  if (fract((at.x * 0.2113 + at.z * 0.1571 + at.y * 0.3131) * 5.17) >= ${r.toFixed(2)}) return 1.0;
  return nwCutPaneFront(at);
}
float nwLampOn(vec3 at) { return nwLightLevel * nwCutLamp(at); }
float nwPaneOn(vec3 at) { return nwLightLevel * nwCutPane(at); }
float nwPaneLitOn(vec3 at) { return nwLightLevel * nwCutPaneFront(at); }
float nwGlassOn() { return nwLightLevel; }
// nw-9u9a.25: a lit window dark from lap \`outLap\` (0 never) on the lap drawn (src/game/lit-windows.ts).
// nw-l4d3: both on the window clock (\`clockKey\`, \`outKey\`): the lap times 10000 plus its seconds,
// so a window can go part way through a lap. Keys stay whole numbers under 40000, exact in a float.
uniform float nwWindowLap;
float nwLapLit(float outLap) { return outLap > 0.5 && nwWindowLap > outLap - 0.5 ? 0.0 : 1.0; }
`,y=(e,t=0)=>e+10*t,b=`
float nwPaneOut(float packed) { return floor((packed + 0.5) / 10.0); }
float nwPaneKind(float packed) { return packed - 10.0 * nwPaneOut(packed); }
`;function x(e,t){t?(e.nwCutAt.value.set(t.at[0],t.at[1],t.t,1),e.nwCutFronts.value.set(t.lamps.out,t.lamps.back,t.panes.out,t.panes.back)):e.nwCutAt.value.set(0,0,0,0)}function S(e,t){return e?n(t.x,t.z,Math.hypot(t.x-e.at[0],t.z-e.at[1]),e.lamps,e.t):1}var C=`
${v}
uniform vec3 nwFogNear;
uniform vec3 nwFogMid;
uniform vec3 nwFogFar;
uniform vec3 nwFogDensity;
uniform float nwFogHeight;
uniform float nwFogStart;
// Step 4.4: lamps lighting the haze. xyz where the lamp is, w 1 for a lamp and 0 for an empty slot.
uniform vec4 nwLampAt[4];
uniform vec3 nwLampColour[4];
// How much light the haze scatters toward the eye, per metre; 0 switches it off.
uniform float nwLampHaze;
// nw-3xl: a room that keeps only a share of the yard's mist while the eye is in it (the lap 2 garage).
uniform vec3 nwMistMin;
uniform vec3 nwMistMax;
uniform float nwMistShare;
// The light the haze between the eye and a point scatters toward the eye from the lamps: a point
// light's 1 / d^2 summed along the sight line, which has a closed form (the atan pair). Not shadowed.
vec3 nwLampAir(vec3 world, vec3 eye) {
  if (nwLampHaze <= 0.0) return vec3(0.0);
  vec3 v = world - eye;
  float len = length(v);
  vec3 dir = v / max(len, 1e-4);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 p = nwLampAt[i].xyz - eye;
    float along = dot(p, dir);
    // Never closer than a lamp's own globe, so the sum stays finite through it.
    float h = max(length(p - dir * along), 0.3);
    // The exp keeps the glow round the lamp: in the video a lamp lights the snow falling near it,
    // not the whole sky, as thin haze with no extinction would.
    sum += nwLampColour[i] * nwLampAt[i].w * nwLampOn(nwLampAt[i].xyz) * (atan((len - along) / h) + atan(along / h)) / h * exp(-h / ${_.toFixed(1)});
  }
  return sum * nwLampHaze * nwLightLevel;
}
// x: what is left of the surface's own light. yzw: the fog's light in front of it.
vec4 nwFogLayers(vec3 world, vec3 eye) {
  vec3 v = world - eye;
  float d = length(v);
  float fall = v.y / nwFogHeight;
  float column = abs(fall) < 1e-3 ? 1.0 : (1.0 - exp(-fall)) / fall;
  float far = exp(-pow(max(d - nwFogStart, 0.0) * nwFogDensity.z, 2.0));
  // nw-5z5.9: a pocket room stands far under the world (src/map/pockets.ts); its mist is measured
  // from the pocket region's floor, as the world's is from y 0, or it would be a solid wall of mist.
  bool pocket = eye.y < ${t.toFixed(1)};
  float eyeY = pocket ? eye.y - (${e.floor.toFixed(1)}) : eye.y;
  // nw-biz: a pocket room is indoors and may be long (lap 2's school corridor is 33 m), so its mist
  // is a share of the yard's; over the few metres of the Z1 room or the stairwell it is the same.
  bool room = all(greaterThan(eye, nwMistMin)) && all(lessThan(eye, nwMistMax));
  // nw-jiue: a room's own share comes first, a pocket room's too (the Гастроном keeps less).
  float mistShare = room ? nwMistShare : pocket ? ${h.toFixed(2)} : 1.0;
  float mid = exp(-nwFogDensity.y * mistShare * exp(-eyeY / nwFogHeight) * d * column);
  float near = exp(-d * nwFogDensity.x * (room ? nwMistShare : pocket ? ${g.toFixed(2)} : 1.0));
  vec3 light = nwFogFar * (1.0 - far);
  light = light * mid + nwFogMid * (1.0 - mid);
  light = light * near + nwFogNear * (1.0 - near);
  return vec4(far * mid * near, light);
}
vec3 nwFog(vec3 color, vec3 world, vec3 eye) {
  vec4 f = nwFogLayers(world, eye);
  return color * f.x + f.yzw + nwLampAir(world, eye);
}
`;function w(){return{nwFogNear:{value:new u},nwFogMid:{value:new u},nwFogFar:{value:new u},nwFogDensity:{value:new o},nwFogHeight:{value:m.height},nwFogStart:{value:0},nwStars:{value:0},nwZenith:{value:new u},nwLampAt:{value:new Float32Array(16)},nwLampColour:{value:new Float32Array(12)},nwLampHaze:{value:0},nwMistMin:{value:new o(1e9,1e9,1e9)},nwMistMax:{value:new o(-1e9,-1e9,-1e9)},nwMistShare:{value:1},nwLightLevel:{value:1},nwCutAt:{value:new s},nwCutFronts:{value:new s},nwRoomFill:{value:new p(0,1)},nwWindowLap:{value:1}}}var T={count:9e3,box:[44,20,44],lift:6,fall:[.75,.7],wind:[.35,.12],radius:[.007,.012],maxLights:20,maxRooms:36};function E(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function D(e,t,n){if(t.length>T.maxLights)throw Error(`snow: ${t.length} lamps, the shader takes ${T.maxLights}`);if(n.length>T.maxRooms)throw Error(`snow: ${n.length} indoor rooms, the shader takes ${T.maxRooms}`);let r=E(20261208),i=new Float32Array(T.count*3),a=new Float32Array(T.count*3);for(let e=0;e<T.count*3;e++)i[e]=r(),a[e]=r();let s=new d;s.setAttribute(`position`,new c(i,3)),s.setAttribute(`seed`,new c(a,3));let m=(e,t,n)=>[...e,...Array(t-e.length).fill(n)],h={...e,uTime:{value:0},uBox:{value:new o(...T.box)},uLift:{value:T.lift},uFall:{value:new p(...T.fall)},uWind:{value:new p(...T.wind)},uRadius:{value:new p(...T.radius)},uPixels:{value:693},uSkyLight:{value:new u},uLightAt:{value:m(t.map(e=>new o(...e.at)),T.maxLights,new o)},uLightColor:{value:m(t.map(e=>e.color),T.maxLights,new u(0))},uLightReach:{value:m(t.map(e=>e.reach),T.maxLights,1)},uLights:{value:t.length},uRoomMin:{value:m(n.map(e=>new o(...e.min)),T.maxRooms,new o)},uRoomMax:{value:m(n.map(e=>new o(...e.max)),T.maxRooms,new o)},uRooms:{value:n.length}},g=new l({name:`nw-snow`,uniforms:h,vertexShader:`
      ${C}
      attribute vec3 seed;
      uniform float uTime;
      uniform vec3 uBox;
      uniform float uLift;
      uniform vec2 uFall;
      uniform vec2 uWind;
      uniform vec2 uRadius;
      uniform float uPixels;
      uniform vec3 uSkyLight;
      uniform vec3 uLightAt[${T.maxLights}];
      uniform vec3 uLightColor[${T.maxLights}];
      uniform float uLightReach[${T.maxLights}];
      uniform int uLights;
      uniform vec3 uRoomMin[${T.maxRooms}];
      uniform vec3 uRoomMax[${T.maxRooms}];
      uniform int uRooms;
      varying vec4 vColor;
      void main() {
        // Where the flake is in its own endless fall, then wrapped into the box round the eye.
        vec3 p = position * uBox;
        p.y -= uTime * (uFall.x + uFall.y * seed.x);
        p.x += uTime * uWind.x + sin(uTime * 0.7 + seed.y * 6.283) * 0.22;
        p.z += uTime * uWind.y + cos(uTime * 0.53 + seed.y * 9.1) * 0.22;
        vec3 middle = cameraPosition + vec3(0.0, uLift, 0.0);
        vec3 world = middle + mod(p - middle + uBox * 0.5, uBox) - uBox * 0.5;

        bool inside = false;
        for (int i = 0; i < ${T.maxRooms}; i++) {
          if (i >= uRooms) break;
          if (all(greaterThan(world, uRoomMin[i])) && all(lessThan(world, uRoomMax[i]))) inside = true;
        }

        vec4 view = viewMatrix * vec4(world, 1.0);
        float dist = -view.z;
        float size = uPixels * 2.0 * (uRadius.x + uRadius.y * seed.z) / max(dist, 0.05);
        gl_PointSize = clamp(size, 1.6, 26.0);
        gl_Position = inside ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;

        vec3 light = uSkyLight;
        for (int i = 0; i < ${T.maxLights}; i++) {
          if (i >= uLights) break;
          vec3 to = world - uLightAt[i];
          light += uLightColor[i] * nwLampOn(uLightAt[i]) / (1.0 + dot(to, to) / (uLightReach[i] * uLightReach[i]));
        }
        // A flake smaller than the smallest point fades instead of shrinking; one right at the
        // eye fades out, and a big near one is soft, like a flake out of focus.
        float small = clamp(size / 1.6, 0.0, 1.0);
        float alpha = small * small * smoothstep(0.3, 1.2, dist) * mix(0.9, 0.4, smoothstep(5.0, 26.0, size));
        // The edge of the box: fade, so flakes never pop in.
        vec3 edge = abs(world - middle) / (uBox * 0.5);
        alpha *= smoothstep(1.0, 0.85, max(edge.x, max(edge.y, edge.z)));
        vColor = vec4(nwFog(light, world, cameraPosition), alpha);
      }`,fragmentShader:`
      varying vec4 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(1.0, 0.35, r));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,transparent:!0,depthWrite:!1}),_=new o,v=new f(s,g);return v.name=`snow`,v.frustumCulled=!1,v.renderOrder=3,{points:v,count:T.count,setSkyLight(e){h.uSkyLight.value.setRGB(...e)},setKept(e,t){let r=n[e];if(!r)throw Error(`snow: no box ${e} of ${n.length}`);h.uRoomMin.value[e].set(...t?r.min:[0,0,0]),h.uRoomMax.value[e].set(...t?r.max:[0,0,0])},flakesIn(e,t){let r=h.uTime.value,o=T.box,c=[_.x,_.y+T.lift,_.z],l=(e,t)=>{let n=e-c[t]+o[t]*.5;return c[t]+n-o[t]*Math.floor(n/o[t])-o[t]*.5},u=h.uRoomMin.value.slice(0,n.length).map((e,t)=>[e,h.uRoomMax.value[t]]),d=0,f=0,p=v.visible?Math.min(T.count,s.drawRange.count):0;for(let n=0;n<p;n++){let[s,c,p]=[i[n*3]*o[0],i[n*3+1]*o[1],i[n*3+2]*o[2]],[m,h]=[a[n*3],a[n*3+1]],g=[l(s+r*T.wind[0]+Math.sin(r*.7+h*6.283)*.22,0),l(c-r*(T.fall[0]+T.fall[1]*m),1),l(p+r*T.wind[1]+Math.cos(r*.53+h*9.1)*.22,2)];g.every((n,r)=>n>e[r]&&n<t[r])&&(d++,u.some(([e,t])=>g[0]>e.x&&g[0]<t.x&&g[1]>e.y&&g[1]<t.y&&g[2]>e.z&&g[2]<t.z)||f++)}return{inside:d,drawn:f}},update(e,t,n){_.copy(e.position),h.uTime.value=t,h.uPixels.value=n/(2*Math.tan(e.fov*Math.PI/360))}}}export{b as a,y as c,C as i,x as l,D as n,S as o,v as r,w as s,T as t};