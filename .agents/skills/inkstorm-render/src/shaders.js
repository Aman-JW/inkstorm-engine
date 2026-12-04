export const NOISE = /* glsl */`
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){v+=a*noise(p);p*=2.03;a*=.5;} return v; }
`;
export const VERT = /* glsl */`
varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const STROKE_FRAG = NOISE + /* glsl */`
varying vec2 vUv; uniform vec3 color; uniform float opacity,reveal,dry,seed,len,wid;
void main(){
if(reveal<=0.)discard; float x=vUv.x,y=vUv.y;
float head=reveal*1.08-.04+(noise(vec2(y*wid/6.,seed))-.5)*.08;
if(x>head&&reveal<1.)discard;
float bristle=noise(vec2(y*wid/3.5+seed,x*len/220.));
float fine=noise(vec2(y*wid/1.4-seed,x*len/60.));
float edge=min(y,1.-y)*2.; float ragged=fbm(vec2(x*len/70.+seed,y*3.))*.36;
float a=smoothstep(ragged-.04,ragged+.04,edge+bristle*.12);
float starve=dry*(.35+.9*x*x+.5*(1.-edge));
a*=smoothstep(starve-.08,starve+.08,bristle*.7+fine*.3+.12);
if(dry<=0.)a=smoothstep(ragged-.04,ragged+.04,edge+bristle*.12);
gl_FragColor=vec4(color*(.9+.2*bristle),a*opacity);
}`;
export const IMAGE_FRAG = NOISE + /* glsl */`
varying vec2 vUv; uniform sampler2D map; uniform float reveal,opacity,seed,swipes,angle,aspect;
void main(){
vec2 p=(vUv-.5)*vec2(aspect,1.);float c=cos(angle),s=sin(angle);vec2 r=mat2(c,-s,s,c)*p;
float ext=.5*(abs(c)*aspect+abs(s)),eyt=.5*(abs(s)*aspect+abs(c));
float u=(r.x+ext)/(2.*ext),v=(r.y+eyt)/(2.*eyt);
float vv=v*swipes+(fbm(vec2(u*5.,seed))-.5)*.9;float band=clamp(floor(vv),0.,swipes-1.);
float dir=mod(band,2.)<.5?u:1.-u;float order=swipes-1.-band;
float local=reveal*(swipes+.6)-order;float streak=noise(vec2(v*260.+seed,u*7.));
float m=smoothstep(-.015,.015,local*1.4-dir-.12-streak*.22);if(reveal>=1.)m=1.;
vec4 t=texture2D(map,vUv);gl_FragColor=vec4(t.rgb,t.a*m*opacity);
}`;
export const POST_FRAG = NOISE + /* glsl */`
varying vec2 vUv;uniform sampler2D map;uniform vec2 res;uniform float frameSeed,grain,halftone,boil,dot_,vignette;
void main(){
vec2 px=vUv*res;vec2 off=(vec2(noise(px/18.+frameSeed*17.),noise(px/18.+31.+frameSeed*11.))-.5)*boil/res;
vec3 c=texture2D(map,vUv+off).rgb;float lum=dot(c,vec3(.299,.587,.114));
vec2 g=mat2(.707,-.707,.707,.707)*px/dot_;float d=length(fract(g)-.5);
float radius=(1.-lum)*.55;float dots=1.-smoothstep(radius-.08,radius+.08,d);
float mid=smoothstep(.12,.35,lum)*(1.-smoothstep(.7,.92,lum));c*=1.-dots*mid*halftone;
float paper=fbm(px/2.2)*.7+noise(px/70.)*.3;c+=(paper-.5)*grain;
c-=smoothstep(.72,.9,noise(px/1.7+7.))*grain*.35;c*=1.-vignette*smoothstep(.35,.85,length(vUv-.5));
gl_FragColor=vec4(c,1.);
}`;
