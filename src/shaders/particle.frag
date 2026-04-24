precision highp float;

varying float vAlpha;
varying float vSize;

uniform vec3 uParticleColor;

void main() {
  // Circular point with soft edge
  vec2 center = gl_PointCoord - 0.5;
  float dist = length(center);
  
  if (dist > 0.5) discard;
  
  float alpha = smoothstep(0.5, 0.2, dist) * vAlpha * 0.5;
  
  // Glow effect
  float glow = exp(-dist * 5.0) * 0.3;
  vec3 color = uParticleColor * 0.8 + glow * 0.2;
  
  gl_FragColor = vec4(color, alpha);
}
