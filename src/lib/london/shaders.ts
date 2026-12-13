export const worldVertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 pigment;
layout(location=2) in float size;
uniform vec4 view; // world centre, horizon, scale, vanishing point
uniform vec2 resolution;
uniform float orbit;
uniform float rangeZ;
uniform float turn;
uniform float lift;
uniform vec3 illumination;
uniform float level;
uniform float time;
out vec3 bary;
out vec3 colour;
out float glow;
void main(){
 bary=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);
 vec3 p=pos;
 if(lift!=0.){
   mat2 axis=mat2(cos(.39),sin(.39),-sin(.39),cos(.39));
   p.xz=axis*p.xz;
   float side=sign(p.x);
   vec2 pivot=vec2(side*3.5,2.1);
   float a=-lift*side;
   p.xy=pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xy-pivot);
   p.xz=transpose(axis)*p.xz;
 }
 if(turn!=0.){
   vec2 v=p.xy-vec2(138.,5.77);
   float z=p.z+.332*v.x;
   v.x/=.94924;
   v=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*v;
   v.x*=.94924;
   p.xy=v+vec2(138.,5.77);
   p.z=z-.332*v.x;
 }
 p.x-=view.x;
 p.xz=mat2(cos(orbit),sin(orbit),-sin(orbit),cos(orbit))*p.xz;
 float d=1.-p.z/rangeZ;
 vec2 projected=p.xy*vec2(resolution.y/resolution.x,1.)*view.z;
 gl_Position=vec4(projected*2.+(view.wy*2.-1.)*d,.965*d-.065,d);
 gl_PointSize=max(2.,resolution.y*view.z*size/d);
 float haze=smoothstep(0.,86.,-p.z);
 colour=mix(pigment,vec3(.20,.29,.475),haze*.75);
 if(abs(pos.x-46.)<7.&&pos.z>-6.&&pigment.r>.65){
  colour=mix(colour,pigment.bgr*vec3(1.52,1.1,1.24),illumination.x);
 }
 if(abs(pos.x-92.)<7.&&pos.z>-6.&&pigment.b>.52){
  colour=mix(colour,vec3(1.,.65,.23),illumination.y);
 }
 if(abs(pos.x-184.)<1.7&&pos.y>6.4&&pos.y<8.36&&pigment.r>.9){
  colour=mix(colour,vec3(.25,.72,1.),illumination.z);
 }
 if(level>0. && abs(pos.x-92.)<2.25 && pos.z>-1.5 && abs(pos.y-2.14*level)<.43)colour=vec3(1.,.76,.34);
 glow=(1.-haze*.65)*(.92+.08*sin(time*2.1+pos.x*425.+pos.y*143.));
}`;
export const worldFragment = `#version 300 es
precision highp float;
in vec3 bary;
uniform float xray;
in vec3 colour;
in float glow;
uniform bool light;
out vec4 frag;
void main(){
 if(light){
  float d=length(gl_PointCoord-.5);
  float intensity=exp(-d*10.)*.83+exp(-d*d*980.)*1.65;
  frag=vec4((colour+vec3(.15))*intensity*glow,0.);
 }else{
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    vec3 band=smoothstep(vec3(0.),max(fwidth(bary),vec3(.0001)),bary);
    float edge=1.-min(band.x,min(band.y,band.z));
    frag=vec4(mix(colour*(.96+.08*grain),vec3(.01,.06,.095)+vec3(.16,.97,.9)*edge*.69,xray),1.);
 }
}`;
export const screenVertex = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;

export const finish = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D city;
uniform sampler2D noiseMap;
uniform float time;
uniform vec2 resolution;
uniform vec4 view;
uniform vec3 sky;
uniform float weather;
uniform float rush;
uniform float xray;
out vec4 frag;
float field(vec2 p){return texture(noiseMap,p).r;}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float clouds(vec2 p){
 float n=field(p)*.48+field(p*2.3)*.27+field(p*4.6)*.14+field(p*9.1)*.075+field(p*18.)*.035;
 return n;
}
vec3 air(vec2 p){
 float aspect=resolution.x/resolution.y;
 float altitude=max(0.,p.y-view.y);
 vec2 xy=vec2(p.x*aspect+view.x*.0025,p.y);
 vec2 st=xy*50.;
 vec2 cell=floor(st);
 float stars=smoothstep(.82,.99,hash(cell))*exp(-length(fract(st)-.5)*23.);
 float h=altitude/max(.01,1.-view.y);
 vec3 colour=mix(vec3(.065,.165,.36),vec3(.012,.028,.082),smoothstep(.05,.98,h));
 colour+=vec3(.25,.245,.29)*exp(-h*4.);
 colour+=vec3(.59,.263,.139)*exp(-h*9.);
 vec2 offset=vec2((p.x-sky.x)*aspect,p.y-sky.y)/sky.z;
 float r=length(offset);
 float haze=exp(-r*.56);
 colour+=haze*vec3(.47,.508,.587);
 // A brief meteor above the western skyline.
 float age=mod(time,19.);
 vec2 streak=xy-vec2(.68*aspect+view.x*.0025-(age-1.)*.20,.88-(age-1.)*.106);
 float tail=exp(-abs(streak.y-streak.x*.53)*1300.)*exp(-abs(streak.x)*24.);
 colour+=vec3(.68,.82,1.)*tail*step(0.,streak.x)*smoothstep(0.,.6,age)*(1.-smoothstep(.7,1.8,age));
 colour+=vec3(1.25,1.4,1.8)*stars*(.7+.3*sin(time+cell.x));
 float n=clouds(xy*vec2(.063,.32)+vec2(.13+time*.00048,.2));
 float vapour=smoothstep(.43,.79,n);
 colour+=vec3(.07,.091,.135)*(n-.5)*1.2;
 colour=mix(colour,vec3(.013,.035,.094),vapour*.51);
 if(r<1.025){
  float m=clouds(offset*.068+1.);
  vec3 moon=vec3(1.,.948,.815)*(1.08+.28*(m-.5)-.12*r*r-vapour*.07);
  colour=mix(colour,moon,1.-smoothstep(.98,1.01,r));
 }
 if(weather==2.) colour=mix(colour, mix(vec3(1.,.7,.55),vec3(.24,.57,.9),h)+.12*n,.69);
 if(weather==3.) colour=mix(colour, mix(vec3(1.,.42,.07),vec3(.28,.065,.285),smoothstep(.0,1.,h))+.18*n,.69);
 if(weather==4.) colour=mix(colour,vec3(.21,.28,.38)*n,.7);
 if(r<.99 && weather>1.&& weather<4.)colour=vec3(1.,.91,.68);
 return mix(colour,colour*vec3(.24,.73,.76),xray);
}
void main(){
 float depth=view.y-uv.y;
 vec2 p=uv;
 float ripple=0.;
 if(depth>0.){
   float z=1./(.093+depth);
   vec2 plane=vec2((p.x-.5)*resolution.x/resolution.y*z*.033,z*.045);
   float n=field(plane+vec2(time*.006,time*.008));
   ripple=field(plane*vec2(1.6,1.65)+vec2(-time*.008,time*.021))-.5;
   p.y=view.y+depth*(1.+(n-.5)*.88+ripple*1.02);
   p.x+=((n-.5)*.064+ripple*.057)*(.18+depth*3.);
 }
 vec4 layer=texture(city,p);
 // Separate the highlights at the edges during the crossing.
 if(rush>0.){
   vec2 delta=(uv-.5)*rush*length(uv-.5)*.022;
   layer.r=mix(layer.r,texture(city,p+delta).r,.44);
   layer.b=mix(layer.b,texture(city,p-delta).b,.44);
 }
 vec3 col=layer.rgb;
 if(layer.a<.999)col+=air(p)*(1.-layer.a);
 if(depth>0.){
   float shimmer=.61+ripple*.51;
   col=vec3(.012,.037,.081)+col*shimmer*vec3(.96,1.,1.09);
   col+=vec3(.045,.072,.109)*max(ripple,0.);
 }
 if(weather==4.){
  vec2 rain=vec2(uv.x+uv.y*.22,uv.y)*vec2(260.,21.);
  float speed=hash(vec2(floor(rain.x),0.));
  rain.y+=time*(8.+speed*9.);
  col+=vec3(.15,.22,.33)*smoothstep(.78,.99,hash(floor(rain)))*max(0.,1.-abs(fract(rain.x)-.5)*6.)*fract(rain.y);
 }
 col*=1.-.25*pow(length((uv-.5)*1.42),2.);
 col+=(hash(gl_FragCoord.xy)-.5)*.029;
 frag=vec4(col,1.);
}`;
