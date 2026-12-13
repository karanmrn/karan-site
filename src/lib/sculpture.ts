// A trefoil swept along its tangent. The polar angle is periodic, so a moving
// frame can turn around the curve without introducing a seam in the metal.
const vertex = `#version 300 es
in vec2 uv;
uniform vec3 pose;
uniform float seed;
out vec3 normal;
out float arc;
out float depth;
vec3 spine(float t) {
  float winding = 1.56 + (0.62 + seed*.10)*cos(3.*t);
  return vec3(winding*cos(2.*t), winding*sin(2.*t), .82*sin(3.*t));
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 rotate(vec3 p){
  p.yz=rot(pose.x)*p.yz;
  p.zx=rot(pose.y)*p.zx;
  p.xy=rot(pose.z)*p.xy;
  return p;
}
void main(){
  float t=uv.x;
  vec3 dir=normalize(spine(t+.001)-spine(t-.001));
  vec3 axis=normalize(cross(dir,vec3(0.,0.,1.)));
  vec3 n=axis*cos(uv.y)+cross(dir,axis)*sin(uv.y);
  vec3 p=rotate(spine(t)+n*(.51+.065*cos(t*3.+seed*5.)));
  normal=rotate(n);
  depth=p.z;
  arc=t/6.2831853;
  gl_Position=vec4(p.xy/3.02,-p.z*.28,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in float arc;
in float depth;
uniform float seed;
out vec4 colour;
float strip(float d,float w) {return exp(-d*d/(w*w));}
void main(){
  vec3 n=normalize(normal);
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float f=dot(r,normalize(vec3(-.58,.76,.29)));
  float edge=1.-abs(n.z);
  // Broad softbox reflections and two narrow highlights on a ridged surface.
  float soft=strip(f-.55,.41)+.42*strip(f+.85,.30);
  float hot=strip(f-.67,.16)+.7*strip(r.x+.56,.11)*max(r.y,0.);
  float phase=arc*(194.+floor(seed*70.));
  float wave=cos(phase*6.2831853);
  float aa=smoothstep(.08,.55,fwidth(phase));
  float ribs=mix(.58+.42*wave,.58,aa);
  float sheen=pow(max(0.,wave),4.)*(1.-aa);
  vec3 tint=mix(vec3(.18,.60,.62),vec3(.31,.78,.93),seed);
  vec3 ice=mix(tint,vec3(.89,.98,1.),smoothstep(-.5,.85,n.y+.24*depth));
  vec3 surface=ice*(.13+soft*.69+edge*.28)+vec3(hot*.53);
  vec3 metal=surface*(.14+1.03*ribs)+ice*sheen*(.22+edge*.53);
  metal+=.38*ice*strip(n.z,.1);
  metal*=smoothstep(-2.9,1.3,depth)*.85+.25;
  colour=vec4(metal,1.);
}`;

export function createSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const steps = 432,
    sides = 64;
  const vertices = new Float32Array((steps + 1) * (sides + 1) * 2);
  const indices = new Uint16Array(steps * sides * 6);
  let k = 0;
  for (let i = 0; i <= steps; i++)
    for (let j = 0; j <= sides; j++) {
      const a = i * (sides + 1) + j,
        b = a + sides + 1;
      vertices[a * 2] = (Math.PI * 2 * i) / steps;
      vertices[a * 2 + 1] = (Math.PI * 2 * j) / sides;
      if (i < steps && j < sides) {
        indices.set([a, b, b + 1, a, b + 1, a + 1], k);
        k += 6;
      }
    }
  const buffer = gl.createBuffer(),
    index = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const pose = gl.getUniformLocation(program, "pose"),
    variation = gl.getUniformLocation(program, "seed");
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(x: number, y: number, z: number, seed: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(pose, x, y, z);
      gl.uniform1f(variation, seed);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(index);
      gl.deleteProgram(program);
    },
  };
}
