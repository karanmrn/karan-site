export const worldVertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 pigment;
layout(location=2) in float size;
layout(location=3) in float motion;
uniform float boatX;
uniform float bridgeOpen;
uniform vec4 view; // world centre, horizon, scale, vanishing point
uniform vec2 resolution;
uniform float orbit;
uniform vec4 eye;
uniform vec3 angles;
uniform float turn;
uniform float lift;
uniform vec3 illumination;
uniform float level;
uniform float daylight;
uniform float time;
out vec3 bary;
out vec3 colour;
out float glow;
void main(){
 bary=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);
 vec3 p=pos;
 p.x+=boatX;
 if(motion>=16.){
   float i=motion-16.;
   float dir=mod(i,2.)*2.-1.;
   float speed = mod(i,3.) == 0. ? 0.79 : 1.25;
   float x=(mod(i*7.71+time*speed,40.)-20.)*dir;
   if(bridgeOpen>0.&&abs(x)<5.1){
     gl_Position=vec4(2.,2.,2.,1.);
     gl_PointSize=1.;
     return;
   }
   p.xz+=vec2(cos(.39),-sin(.39))*x;
 }else if(motion>0.){
   float j=motion-1.;
   p.y+=sin(time*2.5-j*.51)*.024*j/14.;
 }
 vec3 worldPos=p;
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
 vec3 cam=eye.w>0.?eye.xyz:vec3(view.x,0.,0.);
 p-=cam;
 float yaw=eye.w>0.?-angles.x:orbit;
 p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
 if(eye.w==0.)p.z-=35.;
 p.yz=mat2(cos(angles.y),-sin(angles.y),sin(angles.y),cos(angles.y))*p.yz;
 p.xy=mat2(cos(angles.z),sin(angles.z),-sin(angles.z),cos(angles.z))*p.xy;
 float focal=eye.w>0.?eye.w:35.*view.z;
 float d=-p.z;
 vec2 projected=p.xy*vec2(resolution.y/resolution.x,1.)*focal;
 gl_Position=vec4(projected*2.+(view.wy*2.-1.)*d,1.0006*d-.17,d);
 gl_PointSize=clamp(resolution.y*focal*size/max(.1,d),2.,resolution.y*.56);
 float haze=max(smoothstep(0.,86.,-worldPos.z),smoothstep(45.,118.,d)*.87);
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
 // Sunlit stone and cooler shadows, with atmospheric perspective.
 vec3 sunlit=vec3(.10,.18,.255)+colour*vec3(.97,.94,.88);
 colour=mix(colour,mix(sunlit,vec3(.67,.79,.84),haze*.74),daylight);
 glow=(1.-daylight)*(1.-haze*.65)*(.92+.08*sin(time*2.1+worldPos.x*425.+worldPos.y*143.));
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
    if(xray==0.){
      frag=vec4(colour*(.96+.08*grain),1.);
      return;
    }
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
uniform float daylight;
uniform float rush;
uniform float pilot;
uniform vec3 angles;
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
 float h=altitude/max(.01,1.-view.y);
 vec2 offset=vec2((p.x-sky.x)*aspect,p.y-sky.y)/sky.z;
 float r=length(offset);
 float haze=exp(-r*.56);
 float n=clouds(xy*vec2(.063,.32)+vec2(.13+time*.00048,.2));
 float vapour=smoothstep(.43,.79,n);
 vec3 day=vec3(0.);
 if(daylight>0.){
   day=mix(vec3(1.,.90,.73),vec3(.29,.64,.92),smoothstep(.0,.86,h));
   day=mix(day,vec3(1.,.99,.95),vapour*.73);
   day+=vec3(.69,.40,.13)*haze;
   if(weather==2.)day=mix(day,vec3(1.,.62,.49),.46*(1.-h));
   if(weather==3.)day=mix(day,mix(vec3(1.,.55,.2),vec3(.77,.46,.61),h),.55);
   day=mix(day,vec3(1.,.998,.89),1.-smoothstep(.91,.96,r));
   if(weather==4.)day=mix(day,vec3(.36,.48,.61)+n*.31,.81);
   if(daylight==1.)return mix(day,day*vec3(.24,.73,.76),xray);
 }
 vec2 st=xy*50.;
 vec2 cell=floor(st);
 float stars=smoothstep(.82,.99,hash(cell))*exp(-length(fract(st)-.5)*23.);
 vec3 colour=mix(vec3(.065,.165,.36),vec3(.012,.028,.082),smoothstep(.05,.98,h));
 colour+=vec3(.25,.245,.29)*exp(-h*4.);
 colour+=vec3(.59,.263,.139)*exp(-h*9.);
 colour+=haze*vec3(.47,.508,.587);
 // A brief meteor above the western skyline.
 float age=mod(time,19.);
 vec2 streak=xy-vec2(.68*aspect+view.x*.0025-(age-1.)*.20,.88-(age-1.)*.106);
 float tail=exp(-abs(streak.y-streak.x*.53)*1300.)*exp(-abs(streak.x)*24.);
 colour+=vec3(.68,.82,1.)*tail*step(0.,streak.x)*smoothstep(0.,.6,age)*(1.-smoothstep(.7,1.8,age));
 colour+=vec3(1.25,1.4,1.8)*stars*(.7+.3*sin(time+cell.x));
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
 colour=mix(colour,day,daylight);
 return mix(colour,colour*vec3(.24,.73,.76),xray);
}
void main(){
 float depth=view.y-uv.y+(uv.x-.5)*resolution.x/resolution.y*tan(angles.z);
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
   col=mix(vec3(.012,.037,.081),vec3(.048,.18,.24),daylight)+col*shimmer*vec3(.96,1.,1.09);
   col+=vec3(.045,.072,.109)*max(ripple,0.);
 }
 if(pilot>0. && depth>0.){
   vec4 foreground=texture(city,uv);
   vec2 current=vec2((uv.x-.5)*resolution.x/resolution.y,depth);
   float grain=field(current*vec2(.7,13.)+vec2(view.x*.05+time*.022,time*.045));
   vec3 tide=vec3(.024,.064,.129)+vec3(.147,.213,.289)*grain*grain;
   tide+=daylight*vec3(.14,.32,.4);
   float chop=smoothstep(.055,.32,depth)*pilot;
   col=mix(col,tide,chop*.74);
   col=mix(col,foreground.rgb,foreground.a*pilot);
 }
 if(weather==4.){
  vec2 rain=vec2(uv.x+uv.y*.22,uv.y)*vec2(260.,21.);
  float speed=hash(vec2(floor(rain.x),0.));
  rain.y+=time*(8.+speed*9.);
  col+=vec3(.15,.22,.33)*smoothstep(.78,.99,hash(floor(rain)))*max(0.,1.-abs(fract(rain.x)-.5)*6.)*fract(rain.y);
 }
 vec2 edge=(uv-.5)*1.42;
 col*=mix(1.075,1.,daylight)-mix(.225,.064,daylight)*dot(edge,edge);
 col+=(hash(gl_FragCoord.xy)-.5)*.029;
 frag=vec4(col,1.);
}`;
