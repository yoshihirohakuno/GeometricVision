precision highp float;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying float vDisplacement;

uniform float uTime;
uniform float uGridSize;
uniform vec3 uPaletteColors[4];
uniform float uEdgeBrightness;
uniform int uPattern; // 0: grid, 1: hexagon, 2: triangle
uniform vec2 uMouse;

// --- Hash ---
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// ===== PATTERN FUNCTIONS =====
// Use world position XY projected to UV for pattern mapping

// Hexagonal grid
float hexDist(vec2 p) {
  p = abs(p);
  return max(p.x + p.y * 0.577350269, p.y * 1.154700538);
}

vec3 hexInfo(vec2 uv, float gridSize) {
  vec2 s = vec2(1.0, 1.7320508);
  vec2 p = uv * gridSize;
  vec4 hC = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 h = vec4(p - hC.xy * s, p - (hC.zw + 0.5) * s);
  vec2 localHex = (dot(h.xy, h.xy) < dot(h.zw, h.zw)) ? h.xy : h.zw;
  vec2 centerHex = (dot(h.xy, h.xy) < dot(h.zw, h.zw)) ? hC.xy : hC.zw + 0.5;
  float dist = hexDist(localHex);
  float edge = smoothstep(0.42, 0.5, dist);
  return vec3(centerHex / gridSize, edge);
}

// Grid
vec3 gridInfo(vec2 uv, float gridSize) {
  vec2 cell = floor(uv * gridSize);
  vec2 center = (cell + 0.5) / gridSize;
  vec2 f = fract(uv * gridSize);
  float lineWidth = 0.06;
  vec2 e = smoothstep(vec2(0.0), vec2(lineWidth), f) *
           smoothstep(vec2(0.0), vec2(lineWidth), 1.0 - f);
  float edge = 1.0 - e.x * e.y;
  return vec3(center, edge);
}

// Triangle
vec3 triInfo(vec2 uv, float gridSize) {
  vec2 p = uv * gridSize;
  vec2 pi = floor(p);
  vec2 pf = fract(p);
  float triType = mod(pi.x + pi.y, 2.0);
  if (triType > 0.5) {
    if (pf.x + pf.y > 1.0) pi += 1.0;
  } else {
    if (pf.x > pf.y) pi.x += 1.0;
  }
  vec2 center = (pi + 0.5) / gridSize;
  float lineWidth = 0.06;
  float e1 = smoothstep(0.0, lineWidth, pf.x);
  float e2 = smoothstep(0.0, lineWidth, pf.y);
  float e3 = smoothstep(0.0, lineWidth, 1.0 - abs(pf.x - pf.y));
  float e4 = smoothstep(0.0, lineWidth, abs(pf.x + pf.y - 1.0));
  float edge = max(1.0 - e1 * e2 * e3, 1.0 - e4);
  return vec3(center, edge);
}

void main() {
  // Map 3D position to 2D UV for pattern
  // Use a combination of position components for interesting mapping
  vec3 p = normalize(vPosition);
  vec2 patternUv = vec2(
    atan(p.z, p.x) / 6.283185 + 0.5,
    asin(clamp(p.y, -1.0, 1.0)) / 3.141593 + 0.5
  );

  // Get pattern info
  vec3 info;
  if (uPattern == 1) {
    info = hexInfo(patternUv, uGridSize);
  } else if (uPattern == 2) {
    info = triInfo(patternUv, uGridSize);
  } else {
    info = gridInfo(patternUv, uGridSize);
  }

  vec2 cellCenter = info.xy;
  float edge = info.z;

  // --- Lighting ---
  vec3 lightDir = normalize(vec3(0.5, 0.8, 1.0));
  float diffuse = max(dot(vNormal, lightDir), 0.0);
  float ambient = 0.15;
  float lighting = ambient + diffuse * 0.85;

  // Rim light
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float rim = 1.0 - max(dot(viewDir, vNormal), 0.0);
  rim = pow(rim, 3.0) * 0.6;

  // Specular
  vec3 halfDir = normalize(lightDir + viewDir);
  float spec = pow(max(dot(vNormal, halfDir), 0.0), 32.0) * 0.4;

  // --- Cell color from palette ---
  float cellId = hash(cellCenter * 137.0);
  int palIdx = int(mod(cellId * 4.0, 4.0));
  vec3 palColor;
  if (palIdx == 0) palColor = uPaletteColors[0];
  else if (palIdx == 1) palColor = uPaletteColors[1];
  else if (palIdx == 2) palColor = uPaletteColors[2];
  else palColor = uPaletteColors[3];

  // Vary brightness by displacement
  float dispColor = smoothstep(-0.2, 0.3, vDisplacement);
  vec3 cellColor = palColor * (0.5 + dispColor * 0.5);

  // Apply lighting
  cellColor *= lighting;
  cellColor += spec * vec3(1.0);
  cellColor += rim * palColor * 0.5;

  // --- Edge rendering ---
  vec3 gapColor = vec3(0.01, 0.01, 0.02);
  vec3 edgeGlow = palColor * uEdgeBrightness * (0.5 + rim * 0.5);

  float innerEdge = smoothstep(0.2, 0.7, edge);
  float outerEdge = smoothstep(0.5, 1.0, edge);

  vec3 finalColor = cellColor;
  finalColor = mix(finalColor, edgeGlow * 0.6, innerEdge * 0.5);
  finalColor = mix(finalColor, gapColor, outerEdge * 0.8);

  // --- Shimmer ---
  float shimmer = sin(uTime * 2.0 + cellId * 25.0) * 0.04;
  finalColor += palColor * shimmer * (1.0 - edge);

  // --- Mouse proximity highlight on 3D surface ---
  vec3 mouseDir3D = normalize(vec3(uMouse.x, uMouse.y, 0.5));
  float mouseProx = dot(normalize(vPosition), mouseDir3D);
  float mouseHighlight = smoothstep(0.5, 1.0, mouseProx) * 0.25;
  finalColor += palColor * mouseHighlight * (1.0 - edge * 0.5);

  // Clamp
  finalColor = clamp(finalColor, 0.0, 1.0);

  gl_FragColor = vec4(finalColor, 1.0);
}
