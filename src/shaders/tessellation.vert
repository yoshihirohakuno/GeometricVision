// 3D Organic Geometry — Vertex Shader
// Displaces vertices using noise + hand-driven stretch

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vDisplacement;

uniform float uTime;
uniform vec2 uMouse;
uniform float uNoiseScale;
uniform float uNoiseStrength;
uniform float uMouseInfluence;
uniform float uStretch;     // stretch amount (0 = none, 1+ = stretched)
uniform vec3 uStretchDir;   // stretch direction in 3D space

// Simplex-like noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  vUv = uv;

  vec3 pos = position;

  // --- Directional stretch from hand spread ---
  if (uStretch > 0.01) {
    vec3 stretchAxis = normalize(uStretchDir);
    // Project position onto stretch axis
    float projection = dot(pos, stretchAxis);
    // Scale along stretch direction (1.0 + stretch)
    // Compress perpendicular (volume preservation)
    float stretchScale = 1.0 + uStretch * 0.8;
    float compressScale = 1.0 / sqrt(stretchScale);
    pos = pos + stretchAxis * projection * (stretchScale - 1.0);
    // Compress perpendicular
    vec3 perpendicular = pos - stretchAxis * dot(pos, stretchAxis);
    pos = stretchAxis * dot(pos, stretchAxis) + perpendicular * compressScale;
  }

  // Multi-octave noise for organic displacement
  vec3 noisePos = pos * uNoiseScale + uTime * 0.15;
  float n1 = snoise(noisePos) * 0.6;
  float n2 = snoise(noisePos * 2.0 + 10.0) * 0.3;
  float n3 = snoise(noisePos * 4.0 + 20.0) * 0.1;
  float displacement = (n1 + n2 + n3) * uNoiseStrength;

  // Mouse influence: bulge toward mouse direction
  vec3 mouseDir = vec3(uMouse.x, uMouse.y, 0.3);
  float mouseDot = dot(normalize(pos), normalize(mouseDir));
  float mouseEffect = smoothstep(-0.2, 1.0, mouseDot) * uMouseInfluence;
  displacement += mouseEffect;

  // Breathing effect
  float breathe = sin(uTime * 0.8) * 0.03;
  displacement += breathe;

  // Apply displacement along normal
  vec3 newPosition = pos + normal * displacement;

  vDisplacement = displacement;
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelMatrix * vec4(newPosition, 1.0)).xyz;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}

