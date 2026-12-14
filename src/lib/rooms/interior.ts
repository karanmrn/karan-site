import * as T from "three";
import type { SetDesign } from "./kit";
import type { atmosphere } from "../london/weather";

export type Interior = {
  air: ReturnType<typeof atmosphere>;
  day: boolean;
  news: string;
};
// A single pane material per room. The static skyline's alpha acts as a cutout.
// The glass lives in world space, so window frames occlude the beads naturally.
export function glazing(s: SetDesign) {
  const skyline = s.art(
    (c, W, H) => {
      for (let i = 0; i < 3; i++) {
        for (let j = -10; j < W;) {
          const w = 12 + s.rand() * 38,
            b = H * (0.49 + 0.146 * i - 0.23 * s.rand());
          c.fillStyle = ["#475781", "#24304a", "#111e31"][i];
          c.fillRect(j, b, w, H);
          c.fillRect(j + w * 0.4, b - 4, w * 0.36, 6);
          if (s.rand() > 0.72) {
            c.fillRect(j + 5, b - 21, 1, 23);
            c.fillStyle = "#e68871";
            c.fillRect(j + 4, b - 22, 3, 2);
          }
          for (let x = j + 3; x < j + w - 3; x += 6)
            for (let y = b + 5; y < H; y += 8) {
              if (s.rand() < 0.31) {
                c.fillStyle = s.rand() < 0.65 ? "#ffd6a1" : "#8cbbed";
                c.fillRect(x, y, 3.1, 2.7);
              }
            }
          j += w;
        }
      }
    },
    1024,
    448,
  );
  const pane = new T.ShaderMaterial({
    uniforms: {
      skyline: { value: skyline },
      climate: s.climate,
      lightTime: s.lightTime,
    },
    vertexShader: `
    varying vec2 glass;
    varying vec3 point;
    void main(){
      glass=uv;
      vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
      point=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `
    uniform sampler2D skyline;
    uniform vec4 climate;
    uniform vec4 lightTime;
    varying vec2 glass;
    varying vec3 point;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      float t=lightTime.x;
      float day=lightTime.y;
      vec3 view=normalize(cameraPosition-point);
      vec2 pane=vec2(point.x+point.z,point.y);
      vec2 uv=glass;
      uv.x+=.048*(view.x+view.z);
      float wet=climate.y;
      float glint=0.;
      if(wet>.01){
        // Sparse rivulets gather speed and slow again across individual panes.
        vec2 tile=pane*vec2(13.,6.);
        float seed=hash(vec2(floor(tile.x),13.));
        tile.y+=seed*9.+t*(.18+seed*.52)+sin(seed*40.+t*1.75)*.08;
        vec2 d=fract(tile)-.5;
        float chance=hash(floor(tile));
        d.x+=.27*sin(90.*seed+tile.y*.7);
        float drop=step(chance,wet)* (1.-smoothstep(.05,.19,length(d*vec2(1.,1.6))));
        float trail=step(chance,wet)*smoothstep(.0,.14,d.y)*(1.-smoothstep(.0,.047,abs(d.x)))*(.5-d.y);
        vec2 beads=pane*31.;
        vec2 bead=fract(beads)-.5+.54*(vec2(hash(floor(beads)+11.31),hash(floor(beads)-9.23))-.5);
        float fine=step(hash(floor(beads)),wet*.44)*(1.-smoothstep(.02,.12,length(bead)));
        uv+=d*drop*.17+bead*fine*.08;
        glint=drop*(.18-2.7*d.y)+trail*.27+fine*(.11-1.6*bead.y);
      }
      vec4 city=texture2D(skyline,vec2(fract(uv.x),uv.y));
      float h=smoothstep(.21,.99,uv.y);
      vec3 sky=mix(mix(vec3(.44,.156,.119),vec3(.002,.008,.046),h),mix(vec3(1.,.76,.51),vec3(.098,.41,.84),h),day);
      float mist=climate.z;
      vec3 air=mix(vec3(.045,.081,.15),vec3(.48,.61,.71),day);
      sky=mix(sky,air,climate.x*.62);
      float radius=length((uv-vec2(.68,.72))*vec2(2.35,1.));
      sky+=vec3(1.,.85,.52)*(1.-smoothstep(.071,.081,radius)+.22*exp(-radius*9.))*(1.-.94*climate.x);
      vec3 towers=city.rgb*(1.-.65*day)+vec3(.1,.16,.22)*day;
      vec3 col=mix(sky,towers,city.a);
      col=mix(col,air,mist*.76);
      if(climate.w>.01){
        vec2 snow=pane*8.+vec2(-.28*t,.63*t);
        col+=.62*step(hash(floor(snow)),climate.w*.42)*(1.-smoothstep(.0,.11,length(fract(snow)-.5)));
      }
      col+=vec3(.64,.79,1.)*glint;
      col+=vec3(.22,.14,.061)*pow(1.-abs(view.z),4.)*.23;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  });
  return pane;
}

export function pubWindows(s: SetDesign, glass: T.ShaderMaterial) {
  function sash(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    slice: number,
  ) {
    // Crop different parts of the skyline for each narrow sash.
    const geo = new T.PlaneGeometry(1, 1);
    const uv = geo.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, slice + ((uv.getX(i) * w) / h) * 0.41, uv.getY(i));
    s.make(geo, x, y, z, w, h, 1, glass);
    for (const side of [-1, 1]) {
      s.box(
        x + (side * w) / 2,
        y,
        z + 0.035,
        0.075,
        h + 0.08,
        0.09,
        0x542920,
        s.wood,
      );
      s.box(
        x,
        y + (side * h) / 2,
        z + 0.035,
        w + 0.11,
        0.088,
        0.11,
        0x773b20,
        s.wood,
      );
      s.box(x, y + side * h * 0.25, z + 0.035, w, 0.027, 0.055, 0x35222a);
    }
    s.box(x, y, z + 0.05, 0.04, h, 0.055, 0x34242b);
    s.box(x, y, z + 0.05, w, 0.055, 0.072, 0x38242a);
    s.box(x, y - h / 2, z + 0.12, w + 0.23, 0.08, 0.31, 0xc89354, s.gloss);
  }
  for (const side of [-1, 1]) {
    sash(side * 5.18, 2.5, -4.82, 1.37, 2.7, side * 0.18 + 0.47);
    s.at(side * 5.85, 0, 0.33, (-side * Math.PI) / 2, () => {
      for (const dir of [-1, 1])
        sash(dir * 2.25, 2.6, 0.09, 2, 2.05, 0.38 + dir * 0.26 + side * 0.09);
    });
  }
}

// Project the moving bands of window light onto actual surfaces, including
// the aluminium keyboard and the floorboards. No additional shadow pass.
export function sunlight(s: SetDesign) {
  for (const material of [s.wood, s.gloss, s.plain]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.lightTime = s.lightTime;
      shader.vertexShader =
        "varying vec3 surface;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
      #include <project_vertex>
      surface=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`,
        );
      shader.fragmentShader =
        "varying vec3 surface; uniform vec4 lightTime;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
      float u=surface.x+.44*surface.z-.42*surface.y+lightTime.w;
      float pane=smoothstep(.035,.075,abs(fract(u*.61)-.5));
      float ray=pane*(1.-smoothstep(1.4,3.4,abs(u+1.1)));
      outgoingLight+=vec3(.32,.169,.058)*ray*lightTime.z*(.17+.83*max(0.,normal.y));
      #include <opaque_fragment>`,
        );
    };
  }
}

// One small mutable texture. It is deliberately separate from the artwork cache.
export function display(
  s: SetDesign,
  y: number,
  z: number,
  width: number,
  height: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = Math.round((960 * height) / width);
  const c = canvas.getContext("2d")!;
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  s.dust.push(tex);
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  s.make(s.slab, 0, y, z, width, height, 1, mat);
  const race = s.room === "after-hours";
  let last = "";
  s.write = (text) => {
    if (text === last) return;
    last = text;
    const h = canvas.height;
    c.clearRect(0, 0, 960, h);
    if (text && s.room === "pub") {
      c.fillStyle = "#102d26";
      c.fillRect(0, 0, 960, h);
      c.strokeStyle = "#d4b780";
      c.lineWidth = 4;
      c.strokeRect(6, 6, 948, h - 12);
      c.textBaseline = "middle";
      c.font = "bold 30px monospace";
      c.fillStyle = "#f6c885";
      c.fillText("PINTS   /   LONDON", 34, 36);
      c.fillText("PUBMAXXING", 735, 36);
      text.split("\n").forEach((row, i) => {
        const [pub, drink, price] = row.split(" · ");
        const y = 88 + 54 * i;
        c.textAlign = "left";
        c.font = "bold 44px Georgia";
        c.fillStyle = "#fff7dc";
        c.fillText(pub, 34, y, 505);
        c.fillStyle = "#c4dfc6";
        c.font = "34px Arial";
        c.fillText(drink, 560, y, 185);
        c.fillStyle = "#ffc875";
        c.textAlign = "right";
        c.font = "bold 46px monospace";
        c.fillText(price, 926, y, 160);
      });
      c.textAlign = "left";
    } else if (text) {
      c.fillStyle = race ? "#160910" : "#101524";
      c.fillRect(0, 0, 960, h);
      c.fillStyle = race ? "#ff284d" : "#7ef7c3";
      c.fillRect(0, 0, 9, h);
      if (race) {
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 4; j++)
            if ((i + j) % 2 === 0) c.fillRect(21 + 16 * i, 14 + j * 16, 16, 16);
      } else {
        c.beginPath();
        c.arc(38, h / 2, 9, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#faf2de";
      c.textBaseline = "middle";
      c.font = "bold " + Math.round(h * 0.48) + "px monospace";
      c.fillText(text, race ? 121 : 65, h / 2 + 2, race ? 815 : 865);
    }
    tex.needsUpdate = true;
  };
}
