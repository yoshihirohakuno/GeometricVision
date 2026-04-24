attribute float aSize;
attribute float aSpeed;
attribute float aPhase;

varying float vAlpha;
varying float vSize;

uniform float uTime;
uniform float uParticleSize;
uniform vec2 uMouse;

void main() {
  vec3 pos = position;
  
  // Flowing motion
  float t = uTime * aSpeed;
  pos.x += sin(t + aPhase) * 0.5;
  pos.y += cos(t * 0.7 + aPhase * 1.3) * 0.3;
  pos.z += sin(t * 0.5 + aPhase * 0.8) * 0.4;
  
  // Mouse influence
  vec2 toMouse = uMouse * 3.0 - pos.xy;
  float mouseDist = length(toMouse);
  float mouseInfluence = smoothstep(3.0, 0.0, mouseDist) * 0.5;
  pos.xy += normalize(toMouse + 0.001) * mouseInfluence;
  
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  
  // Size attenuation
  float size = aSize * uParticleSize * (200.0 / -mvPosition.z);
  
  // Fade based on depth and distance from center
  float depthFade = smoothstep(-15.0, -1.0, mvPosition.z);
  float centerDist = length(pos.xy) / 6.0;
  float edgeFade = smoothstep(1.0, 0.3, centerDist);
  
  vAlpha = depthFade * edgeFade * 0.6;
  vSize = size;
  
  gl_PointSize = max(size, 0.5);
  gl_Position = projectionMatrix * mvPosition;
}
