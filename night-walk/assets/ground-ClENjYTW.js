import{Ht as e,Ut as t,Vt as n,a as r,bt as i,cn as a,k as o,l as s,o as c,ot as l,s as u,st as d,t as f,un as p,vt as m}from"./texture-loader-Bpv42UnQ.js";var h=1.6,g={patchMetres:1.5,macroMetres:3.5,macroAmount:.12};function _(){let e=new Uint8Array(4096),t=0x9e3779b9;for(let n=0;n<e.length;n++){t=t+0x6d2b79f5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r,e[n]=((r^r>>>14)>>>0)%256}return e}var v;function y(){return v||(v=new o(_(),64,64,n,a),v.wrapS=v.wrapT=e,v.magFilter=l,v.minFilter=d,v.generateMipmaps=!0,v.anisotropy=8,v.needsUpdate=!0),v}var b=`
uniform sampler2D nwNoise;
// x: tile coordinates to index noise texels. y: tile coordinates to macro noise texels.
// z: the macro amount.
uniform vec3 nwNoRepeat;
vec2 nwDx;
vec2 nwDy;
vec2 nwOffsetA;
vec2 nwOffsetB;
float nwBlend;

// The noise with smooth steps between its texels, p in texels, its mip from p (not from the
// stepped coordinate, whose gradient jumps at every texel edge and drew crawling lines there).
float nwSmoothNoise( vec2 p ) {
	vec2 f = fract( p );
	return textureGrad( nwNoise, ( floor( p ) + f * f * ( 3.0 - 2.0 * f ) + 0.5 ) / 64.0, dFdx( p ) / 64.0, dFdy( p ) / 64.0 ).r;
}

// The colour fetch: picks the two offsets and the blend the other maps reuse.
vec4 nwColour( sampler2D tex, vec2 uv ) {
	nwDx = dFdx( uv ) * ${h.toFixed(2)};
	nwDy = dFdy( uv ) * ${h.toFixed(2)};
	float index = texture( nwNoise, uv * nwNoRepeat.x / 64.0 ).r * 8.0;
	float a = floor( index );
	nwOffsetA = sin( vec2( 3.0, 7.0 ) * a );
	nwOffsetB = sin( vec2( 3.0, 7.0 ) * ( a + 1.0 ) );
	vec4 colourA = textureGrad( tex, uv + nwOffsetA, nwDx, nwDy );
	vec4 colourB = textureGrad( tex, uv + nwOffsetB, nwDx, nwDy );
	vec3 d = colourA.rgb - colourB.rgb;
	nwBlend = smoothstep( 0.3, 0.7, fract( index ) - 0.3 * ( d.r + d.g + d.b ) );
	vec4 colour = mix( colourA, colourB, nwBlend );
	vec2 m = uv * nwNoRepeat.y;
	float macro = 0.65 * nwSmoothNoise( m ) + 0.35 * nwSmoothNoise( m * 2.3 + vec2( 17.0, 5.0 ) );
	colour.rgb *= 1.0 + nwNoRepeat.z * ( 2.0 * macro - 1.0 );
	return colour;
}

// Any other map of the same surface, after nwColour.
vec4 nwSample( sampler2D tex, vec2 uv ) {
	return mix( textureGrad( tex, uv + nwOffsetA, nwDx, nwDy ), textureGrad( tex, uv + nwOffsetB, nwDx, nwDy ), nwBlend );
}
`,x=[{chunk:`map_fragment`,from:`texture2D( map, vMapUv )`,to:`nwColour( map, vMapUv )`},{chunk:`roughnessmap_fragment`,from:`texture2D( roughnessMap, vRoughnessMapUv )`,to:`nwSample( roughnessMap, vRoughnessMapUv )`},{chunk:`normal_fragment_maps`,from:`vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz`,to:`vec3 mapN = nwSample( normalMap, vNormalMapUv ).xyz`}];function S(e,t,n,r){if(!e.includes(t))throw Error(`noRepeat: ${r} of this three.js has no "${t}"`);return e.replace(t,n)}function C(e){let t=S(e,`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${b}`,`the fragment shader`);for(let{chunk:e,from:n,to:r}of x)t=S(t,`#include <${e}>`,S(s[e],n,r,e),`the fragment shader`);return t}function w(e,t){if(!e.map)throw Error(`noRepeat: the material has no colour map`);let{metres:n,patchMetres:r,macroMetres:i,macroAmount:a}={...g,...t};for(let[e,t]of Object.entries({metres:n,patchMetres:r,macroMetres:i}))if(!(t>0))throw Error(`noRepeat: ${e} must be above zero, got ${t}`);let o=new p(n/r,n/i,a);e.onBeforeCompile=e=>{e.uniforms.nwNoise={value:y()},e.uniforms.nwNoRepeat={value:o},e.fragmentShader=C(e.fragmentShader)},e.customProgramCacheKey=()=>`nw-no-repeat`,e.needsUpdate=!0}function T(e,t){return/^z6\/floor-/.test(e)?!0:/\/ground(-|$)/.test(e)&&Math.abs(t)<.05}async function E(n,a,o=!1){if(!(n instanceof i||n instanceof m)||n.userData.concrete)return;n.userData.concrete=!0;let s=async(n,r)=>{let i=await f(u(n));return i.colorSpace=r?t:``,i.wrapS=i.wrapT=e,i.anisotropy=8,i.repeat.set(...a),i},[c,l]=await Promise.all([s(`concrete.jpg`,!0),o?s(`concrete_nor.jpg`,!1):void 0]);n.map=c,l&&(n.normalMap=l,n.normalScale.set(.6,.6)),n.color.multiplyScalar(1/r),n.needsUpdate=!0}function D(e,t,n,r){let i=e.getAttribute(`position`),a=e.getAttribute(`normal`),o=e.getAttribute(`uv`);if(!i||!a||!o)throw Error(`worldGroundUv: the geometry needs positions, normals and texture coordinates`);for(let e=0;e<i.count;e++)a.getY(e)<.5||o.setXY(e,(t[0]+i.getX(e))/n,-(t[2]+i.getZ(e))/r);o.needsUpdate=!0}async function O(n,r,a,o={}){let s=c[n],[l,d,p]=await Promise.all(s.files.map(async(n,i)=>{let o=await f(u(n));return o.colorSpace=i===0?t:``,o.wrapS=o.wrapT=e,o.repeat.set(r/s.metres,a/s.metres),o.anisotropy=8,o})),m=new i({map:l,normalMap:d,roughnessMap:p,color:0xeef1f8});return o.repeat!==`plain`&&w(m,{metres:s.metres,...o.tune}),m}export{y as a,D as i,T as n,O as r,E as t};