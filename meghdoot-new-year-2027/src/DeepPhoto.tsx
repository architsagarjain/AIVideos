import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {HEIGHT, WIDTH} from './theme';

// A photo with depth: a depth map drives per-pixel parallax, so the camera appears to move through it.
const VS = 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 p;uniform sampler2D img,dep;uniform vec2 c,v,o;uniform float focus,rev,fade;uniform vec2 rc;
float D(vec2 u){return texture2D(dep,u).b;}
void main(){
  vec2 q=vec2(p.x,1.-p.y);vec2 u=c+(q-.5)*v;
  float d=1.,pd=1.;float hit=D(u+o*(1.-focus));float prev=hit-1.;
  for(int i=0;i<40;i++){d=1.-float(i)/39.;hit=D(u+o*(d-focus));if(hit>=d)break;prev=hit-d;pd=d;}
  float a=hit-d;float w=a/(a-prev+1e-5);d=mix(d,pd,clamp(w,0.,1.));
  vec2 s=u+o*(d-focus);
  vec3 col=texture2D(img,s).rgb;
  float al=1.;
  // the surroundings can grow outwards (rev) and melt away towards the top (fade); the machine itself always stays whole
  if(rev<1.||fade>0.){vec2 r=(q-rc)*vec2(.8,1.);float e=rev*1.25;al=rev<1.?1.-smoothstep(e-.06,e,length(r)):1.;if(fade>0.)al*=smoothstep(fade*.36,fade,s.y);al=max(al,smoothstep(.12,.7,texture2D(dep,s).r));}
  gl_FragColor=vec4(col*al,al);
}`;

const image = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = staticFile(src);
  });

export type View = {
  /** centre of the frame in photo coordinates (0-1) */ x: number; y: number;
  /** frame height as a fraction of the photo height */ h: number;
  /** camera offset, in photo widths */ ox?: number; oy?: number;
};

export const DeepPhoto: React.FC<{name: string; view: View; focus?: number; reveal?: number; revealAt?: [number, number]; fadeTop?: number}> = ({name, view, focus = 0.35, reveal = 1, revealAt = [0.5, 0.5], fadeTop = 0}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender(`photo ${name}`, {timeoutInMilliseconds: 60000}));
  const [st, setSt] = useState<{gl: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null>; asp: number} | null>(null);
  useEffect(() => {
    const gl = ref.current!.getContext('webgl', {preserveDrawingBuffer: true, premultipliedAlpha: true})!;
    Promise.all([image(`deep/${name}.jpg`), image(`deep/${name}_d.png`)]).then(([a, b]) => {
      const pr = gl.createProgram()!;
      for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
        const sh = gl.createShader(t)!;
        gl.shaderSource(sh, s);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
        gl.attachShader(pr, sh);
      }
      gl.linkProgram(pr);
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      [a, b].forEach((im, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      });
      const u: Record<string, WebGLUniformLocation | null> = {};
      for (const k of ['img', 'dep', 'c', 'v', 'o', 'focus', 'rev', 'rc', 'fade']) u[k] = gl.getUniformLocation(pr, k);
      gl.uniform1i(u.img, 0);
      gl.uniform1i(u.dep, 1);
      setSt({gl, u, asp: a.width / a.height});
    });
    return () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);
  useLayoutEffect(() => {
    if (!st) return;
    const {gl, u, asp} = st;
    gl.uniform2f(u.c, view.x, view.y);
    gl.uniform2f(u.v, (view.h * (WIDTH / HEIGHT)) / asp, view.h);
    gl.uniform2f(u.o, view.ox ?? 0, (view.oy ?? 0) * asp);
    gl.uniform1f(u.focus, focus);
    gl.uniform1f(u.rev, reveal);
    gl.uniform1f(u.fade, fadeTop);
    gl.uniform2f(u.rc, revealAt[0], revealAt[1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    continueRender(handle);
  });
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};
