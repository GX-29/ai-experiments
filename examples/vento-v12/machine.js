
window.makeVento=function(){
'use strict';
/* VENTO — All distances use the same model space. Front is +Z.
   Engine time is sampled analytically so the linkage never drifts. */
const T=THREE, V=T.Vector3, M=T.Matrix4, Q=T.Quaternion,
 PI=Math.PI, TAU=2*PI, D=PI/180, {sin,cos,sqrt,abs,pow,max,min,atan2}=Math;
const v=(x=0,y=0,z=0)=>new V(x,y,z), clamp=(n,l=0,h=1)=>min(h,max(l,n)),
 lerp=(a,b,t)=>a+(b-a)*t, mod=(x,m)=>(x%m+m)%m,
 ease=t=>(t=clamp(t),t*t*(3-2*t)), smooth=(a,b,x)=>ease((x-a)/(b-a)),
 both=[-1,1], up=v(0,1,0), forward=v(0,0,1), right=v(1,0,0);
const film=document.getElementById('film'),gl=film.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
if(!gl)return null;
const renderer=new T.WebGLRenderer({canvas:film,context:gl,alpha:false,antialias:false});
renderer.setClearColor(0,0);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.55,70), mirror=new T.PerspectiveCamera();
const tree=new T.Group(), cycleLength=54, ground=-1.684;
const bankTilt=PI/6, pitch=1.18, stagger=.123, R=.47, L=1.57, crown=.354,
 deck=2.47, camY=3.43, camX=.409, timingZ=4.015;
const zAt=i=>(2.5-i)*pitch, seq=[0,4,2,5,1,3], phase=i=>bankTilt+seq[i]*TAU/3;
const bankPoint=(s,x,y,z)=>v(x*cos(bankTilt)+s*y*.5,y*cos(bankTilt)-s*x*.5,z);
function node(parent=tree,x=0,y=0,z=0){
 const obj=new T.Object3D();obj.position.set(x,y,z);parent.add(obj);return obj;
}
// A joint carries the rigid assembly motion, a child carries the running motion.
const joints=[];
function fly(parent,offset,from,to,twist=[0,0,0],arc=[0,0,0],layer=0){
 const joint=node(parent);
 joints.push({joint,offset:v(...offset),from,to,twist:v(...twist),arc:v(...arc),layer});
 return joint;
}
function positionParts(t,offset){
 for(const a of joints){
  const end=53.28-a.from*.51+a.layer, start=end-(a.to-a.from)*.83-.14;
  const q=offset!==undefined?offset:t<25?1-smooth(a.from,a.to,t):smooth(start,end,t);
  a.joint.position.copy(a.offset).multiplyScalar(q).addScaledVector(a.arc,4*q*(1-q));
  a.joint.rotation.set(q*a.twist.x,q*a.twist.y,q*a.twist.z);
 }
}
// Machining primitives. Each finish carries its own roughness and metalness.
const finish=(hex,rough=.3,metal=.85,heat=0)=>{const c=new T.Color(hex);return [c.r,c.g,c.b,rough,metal,heat]};
const silver=finish(0xcbd4dc,.265,.87), raw=finish(0x8c9aa8,.39,.8),
 bright=finish(0xeff7ff,.16,.94), satin=finish(0xa6b0ba,.29,.93),
 steel=finish(0x687782,.285,.86), iron=finish(0x404957,.35,.81),
 blue=finish(0x334457,.32,.7), cast=finish(0x2b3947,.48,.67), charcoal=finish(0x1b222b,.32,.73),
 carbon=finish(0x0c1015,.55,.16), rubber=finish(0x1b1c21,.61,.18),
 black=finish(0x07090d,.6,.15), brass=finish(0xe3a453,.25,.83),
 pale=finish(0xfedb96,.245,.87), copper=finish(0xb75f30,.32,.85),
 red=finish(0xc91018,.3,.37), crimson=finish(0x860610,.32,.42), vermilion=finish(0xf72a19,.31,.22),
 anod=finish(0x075c79,.29,.72), cyan=finish(0x298bae,.25,.69),
 ceramic=finish(0xeeeae0,.21,.12), slice=finish(0xe8c598,.33,.59), oil=finish(0x22222c,.21,.66);
const geoCache=new Map();
function cached(key,fn){if(!geoCache.has(key))geoCache.set(key,fn());return geoCache.get(key)}
const pieces=[];
let stock=null, section=0;
const identityQ=new Q();
function rot(q){
 if(!q)return identityQ;
 if(q.isQuaternion)return q;
 return new Q().setFromEuler(new T.Euler(...q));
}
const qz=a=>new Q().setFromAxisAngle(forward,a), qy=a=>new Q().setFromAxisAngle(up,a), qx=a=>new Q().setFromAxisAngle(right,a);
const alongZ=qx(PI/2), alongX=qz(-PI/2);
function machine(geo,mat,x=0,y=0,z=0,orient=null,sx=1,sy=1,sz=1){
 stock.push({geo,mat,matrix:new M().compose(v(x,y,z),rot(orient),v(sx,sy,sz)),section});
}
function cutting(id,fn){const saved=section;section=id;fn();section=saved}
function fixture(x,y,z,orient,fn){
 const start=stock.length;fn();
 const mat=new M().compose(v(x,y,z),rot(orient),v(1,1,1));
 for(let i=start;i<stock.length;i++)stock[i].matrix.premultiply(mat);
}
// Collapse fixed detail into indexed buffers. Identical assemblies share a draw.
function part(name,build){
 const prev=stock;stock=[];build();
 let count=0,tri=0;
 for(const {geo} of stock){count+=geo.attributes.position.count;tri+=geo.index?geo.index.count:geo.attributes.position.count}
 const data=new Float32Array(count*13),indices=count>65534?new Uint32Array(tri):new Uint16Array(tri);
 let offset=0,idx=0,k=0;
 const pt=v(),nm=v(),nx=new T.Matrix3();
 for(const {geo,mat,matrix,section} of stock){
  const attr=geo.attributes, pos=attr.position, normal=attr.normal;
  nx.getNormalMatrix(matrix);
  for(let j=0;j<pos.count;j++){
   pt.fromBufferAttribute(pos,j).applyMatrix4(matrix);nm.fromBufferAttribute(normal,j).applyNormalMatrix(nx);
   data[k++]=pt.x;data[k++]=pt.y;data[k++]=pt.z;data[k++]=nm.x;data[k++]=nm.y;data[k++]=nm.z;
   for(let m=0;m<6;m++)data[k++]=m===5&&geo.userData.header?attr.uv.getX(j):mat[m];data[k++]=section;
  }
  if(geo.index){for(let j=0;j<geo.index.count;j++)indices[idx++]=offset+geo.index.array[j]}
  else for(let j=0;j<pos.count;j++)indices[idx++]=offset+j;
  offset+=pos.count;
 }
 stock=prev;
 const g=new T.BufferGeometry(),stream=new T.InterleavedBuffer(data,13);
 for(const [tag,size,at] of [['position',3,0],['normal',3,3],['color',3,6],['alloy',4,9]])g.setAttribute(tag,new T.InterleavedBufferAttribute(stream,size,at));
 g.setIndex(new T.BufferAttribute(indices,1));
 const def={name,g,instances:[],mesh:null};
 pieces.push(def);
 return (parent=tree,x=0,y=0,z=0,orientation=null)=>{
  const obj=node(parent,x,y,z);obj.name=name;
  if(orientation)obj.quaternion.copy(rot(orientation));
  def.instances.push(obj);return obj;
 };
}
function one(parent,name,fn){return part(name,fn)(parent)}
function box(mat,w,h,d,x=0,y=0,z=0,orient=null){
 machine(cached('box',()=>new T.BoxGeometry()),mat,x,y,z,orient,w,h,d);
}
// Bilinear face grids projected onto a filleted cuboid's edge and corner radii.
function rounded(mat,w,h,d,r,x=0,y=0,z=0,orient=null,steps=2){
 r=min(r,min(w,h,d)*.497);
 const geo=cached('r'+[w,h,d,r,steps],()=>{
  const g=new T.BoxGeometry(w,h,d,steps*2+1,steps*2+1,steps*2+1), p=g.attributes.position,n=g.attributes.normal;
  const half=[w/2,h/2,d/2],sz=v(...half),a=v(),b=v();
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i);
   for(let k=0;k<3;k++){
    const t=a.getComponent(k),s=Math.sign(t);
    const j=Math.round((1-abs(t)/half[k])*(steps+.5));
    b.setComponent(k,s*(half[k]-r));a.setComponent(k,s*r*(1-j/steps));
   }
   a.normalize();n.setXYZ(i,a.x,a.y,a.z);b.addScaledVector(a,r);p.setXYZ(i,b.x,b.y,b.z);
  }
  return g;
 });
 machine(geo,mat,x,y,z,orient);
}
function cyl(mat,r,h,x=0,y=0,z=0,orient=null,N=32,rTop=r){
 const f=rTop/r;
 machine(cached('c'+[N,f],()=>new T.CylinderGeometry(f,1,1,N)),mat,x,y,z,orient,r,h,r);
}
function zc(mat,r,len,x=0,y=0,z=0,N=32,rTop=r){cyl(mat,r,len,x,y,z,alongZ,N,rTop)}
function xc(mat,r,len,x,y,z,N=32,rTop=r){cyl(mat,r,len,x,y,z,alongX,N,rTop)}
function shaft(mat,r,start,end,N=16,rTop=r){
 const a=v(...start),d=v(...end).sub(a),len=d.length();a.addScaledVector(d,.5);
 cyl(mat,r,len,a.x,a.y,a.z,new Q().setFromUnitVectors(up,d.normalize()),N,rTop);
}
function turn(mat,profile,x=0,y=0,z=0,orient=null,N=40,start=0,span=TAU){
 const g=cached('l'+[N,start,span,...profile],()=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),N,start,span));
 machine(g,mat,x,y,z,orient);
}
function sleeve(mat,r,inR,h,x=0,y=0,z=0,orient=null,N=40,start=0,span=TAU){
 const a=h/2,b=min(.012,h*.19,(r-inR)/4);
 turn(mat,[[inR,-a],[r-b,-a],[r,-a+b],[r,a-b],[r-b,a],[inR,a],[inR,-a]],x,y,z,orient,N,start,span);
}
function ring(mat,r,t,x=0,y=0,z=0,orient=null,N=40,sides=8){
 machine(cached('t'+[r,t,N,sides],()=>new T.TorusGeometry(r,t,sides,N)),mat,x,y,z,orient);
}
function plate(mat,points,h,x=0,y=0,z=0,orient=null,bevel=.014){
 const geo=cached('p'+[h,bevel,...points],()=>{
  const sh=new T.Shape(points.map(xy=>new T.Vector2(...xy)));
  const ex=new T.ExtrudeGeometry(sh,{steps:1,depth:h-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelEnabled:!!bevel,bevelSegments:1});
  ex.translate(0,0,bevel-h*.5);return ex;
 });
 machine(geo,mat,x,y,z,orient);
}
function pipe(mat,r,path,N=24,sides=14){
 const spline=new T.CatmullRomCurve3(path.map(p=>v(...p)),false,'centripetal');
 machine(new T.TubeGeometry(spline,N,r,sides,false),mat);
}
function screw(mat,r,x,y,z,axis=forward,deep=1){
 const q=new Q().setFromUnitVectors(up,axis);
 fixture(x,y,z,q,()=>{
  cyl(steel,r*1.21,r*.26,0,r*.115,0,null,12);
  cyl(mat,r,r*.68*deep,0,r*(.23+.34*deep),0,null,6);
  cyl(charcoal,r*.48,r*.044,0,r*(.23+.68*deep),0,null,6);
 });
}
function radial(n,r,fn,shift=0){
 for(let i=0;i<n;i++){const a=TAU*i/n+shift;fn(r*cos(a),r*sin(a),a,i)}
}
function arch(mat,r,a,b,w,z=0,cx=0,cy=0,N=12){
 const points=[];for(let j=0;j<=N;j++){const t=lerp(a,b,j/N);points.push([r*cos(t),r*sin(t)])}
 points.push([0,0]);plate(mat,points,w,cx,cy,z);
}
// Raised, machined lettering, drawn as strokes in the metal itself.
const alphabet={
 V:[[[0,1],[.38,0],[.75,1]]], E:[[[.68,1],[0,1],[0,0],[.68,0]],[[0,.51],[.55,.51]]],
 N:[[[0,0],[0,1],[.73,0],[.73,1]]], T:[[[0,1],[.76,1]],[[.38,1],[.38,0]]],
 O:[[[0,.18],[.16,0],[.56,0],[.73,.18],[.73,.82],[.56,1],[.16,1],[0,.82],[0,.18]]],
 '1':[[[.11,.77],[.36,1],[.36,0]]], '2':[[[0,.8],[.16,1],[.56,1],[.7,.84],[.7,.61],[0,.14],[0,0],[.71,0]]]
};
function inscription(str,h,x,y,z,orient=null,space=1.08,mat=bright){
 fixture(x,y,z,orient,()=>{
  [...str].forEach((c,i)=>{
   for(const line of alphabet[c]||[]){
    for(let j=1;j<line.length;j++){
     const [x0,y0]=line[j-1],[x1,y1]=line[j];
     box(mat,h*(Math.hypot(x1-x0,y1-y0)+.07),h*.103,h*.068,h*((i-(str.length-1)/2)*space+(x0+x1)/2-.36),h*((y0+y1)/2-.5),0,qz(atan2(y1-y0,x1-x0)));
    }
   }
  });
 });
}


// Lower engine, bearing ladder, sump and oil fittings.
const stage=node(), bed=fly(stage,[0,-1.52,0],.06,1.25,[0,.035,0]);
one(node(bed,0,-.309,0),'Ribbed dry sump',()=>{
 rounded(charcoal,1.72,.38,7.12,.15,0,-.876,0);
 rounded(iron,1.54,.19,6.76,.09,0,-1.083,-.09);
 rounded(raw,1.91,.103,7.33,.044,0,-.685,0);
 rounded(black,1.9,.039,7.34,.016,0,-.615,0);
 rounded(blue,1.95,.15,7.38,.044,0,-.523,0);
 for(let j=-4;j<=4;j++)rounded(steel,.059,.064,6.23,.022,j*.149,-1.184,-.09,null,1);
 for(const s of both){
  for(let j=0;j<3;j++)rounded(steel,.045,.039,6.69,.017,s*.853,-.809-j*.079,0,null,1);
  for(let i=0;i<13;i++){
   const z=(i-6)*pitch*.5;
   screw(satin,.047,s*.903,-.745,z,v(0,-1,0));
   if(i%2===0)rounded(cast,.095,.325,.101,.025,s*.814,-.887,z,qz(s*-.39),1);
  }
  for(const z of [-3.3,3.3])screw(brass,.08,s*.84,-.9,z,v(s,0,0));
 }
 zc(steel,.146,.07,.39,-.88,3.575,24);
 screw(brass,.089,.39,-.88,3.61);
});
const girdle=fly(stage,[0,-.86,-.06],.45,1.59);
one(girdle,'Seven main bearing caps',()=>{
 for(let j=-3;j<=3;j++){
  const z=j*pitch;
  sleeve(raw,.334,.2,.154,0,0,z,alongZ,36,-PI/2,PI);
  // half-circle underneath the main journal
  sleeve(steel,.296,.19,.169,0,0,z,alongZ,36,PI/2,PI);
  rounded(iron,1.689,.365,.166,.052,0,-.606,z,null,1);
  rounded(steel,1.146,.073,.173,.024,0,-.704,z,null,1);
  rounded(cast,1.1,.222,.168,.049,0,-.348,z,null,1);
  for(const s of both){
   rounded(raw,.137,.29,.155,.037,s*.385,-.208,z,null,1);
   screw(silver,.062,s*.385,-.067,z,up);
   box(steel,.41,.093,.141,s*.691,-.413,z);
   screw(satin,.054,s*.845,-.576,z,v(s,0,0));
  }
 }
});
// A straight-six crankshaft. Each throw carries two rods side by side.
const crank=node(fly(stage,[0,.34,1.45],.34,1.87,[0,0,.18],[0,.24,0]));
one(crank,'Forged crankshaft',()=>{
 for(let j=-3;j<=3;j++){
  zc(satin,.194,.56,0,0,j*pitch,32);
  for(const s of both)zc(brass,.207,.035,0,0,j*pitch+s*.131,24);
 }
 for(let i=0;i<6;i++){
  const z=zAt(i);
  fixture(0,0,z,qz(-phase(i)),()=>{
   zc(bright,.134,.538,0,R,0,32);
   for(const s of both){
    const dz=s*.339;
    plate(steel,[[-.224,.05],[-.164,R+.097],[-.076,R+.165],[.076,R+.165],[.164,R+.097],[.224,.05],[.169,-.27],[-.169,-.27]],.16,0,0,dz);
    arch(iron,.65,-2.22,-.92,.192,dz);
    zc(steel,.194,.174,0,R,dz,24);
    zc(satin,.18,.218,0,0,dz,24);
    for(const u of both){
     zc(charcoal,.05,.198,.17*u,-.457,dz,12);
     zc(raw,.043,.201,.17*u,-.457,dz,12);
    }
    screw(iron,.06,0,R,dz+s*.085,v(0,0,s));
   }
  });
 }
 zc(steel,.18,.685,0,0,3.818);zc(bright,.146,.38,0,0,4.164);
 zc(satin,.295,.293,0,0,-3.72);
});
const wheel=node(fly(stage,[0,0,-1.68],1.05,2.41,[.06,0,-.3]));
one(wheel,'Flywheel and starter ring gear',()=>{
 zc(iron,1.008,.148,0,0,-3.875,64);
 sleeve(satin,1.026,.87,.20,0,0,-3.873,alongZ,72);
 sleeve(bright,.863,.689,.043,0,0,-3.965,alongZ,64);
 sleeve(copper,.629,.597,.058,0,0,-3.982,alongZ,56);
 zc(steel,.391,.221,0,0,-3.89);
 zc(charcoal,.191,.234,0,0,-3.89);
 zc(brass,.107,.252,0,0,-3.89);
 radial(84,1.035,(x,y,a)=>box(raw,.067,.039,.162,x,y,-3.87,qz(a)));
 radial(12,.494,(x,y,a)=>{
  zc(black,.079,.21,x,y,-3.88,18);
  ring(steel,.079,.009,x,y,-3.986,null,16,4);
 });
 radial(8,.286,(x,y)=>screw(silver,.052,x,y,-4.004,v(0,0,-1)));
});
const piston=part('Forged piston, rings and gudgeon pin',()=>{
 turn(silver,[[.402,-.253],[.45,-.253],[.478,-.232],[.478,.095],[.487,.113],[.487,.316],[.476,.344],[.452,crown],[.409,crown],[.36,.325],[0,.325]],0,0,0,null,52);
 sleeve(steel,.441,.402,.042,0,-.227);
 for(const [y,t] of [[.149,.04],[.218,.024],[.279,.023]]){
  cyl(charcoal,.489,t+.012,0,y,0,null,48);
  cyl(y<.2?steel:bright,.491,t*.68,0,y,0,null,48);
 }
 cyl(satin,.363,.023,0,.32,0,null,44);
 for(const s of both){
  // A transverse pin and circlips, with a recessed skirt relief.
  zc(steel,.125,.032,0,.006,s*.463,20);
  zc(charcoal,.096,.023,0,.006,s*.477,20);
  ring(silver,.095,.009,0,.006,s*.493,null,24,5);
  zc(brass,.064,.015,0,.006,s*.486,18);
  zc(iron,.047,.019,0,.006,s*.487,18);
  for(let j=0;j<4;j++){
   const ang=(j-1.5)*.21;
   xc(iron,.012,.014,s*.48*cos(ang),.093,.48*sin(ang),8);
  }
 }
});
const rod=part('Connecting rod and big end',()=>{
 const profile=[[-.139,.106],[-.088,.345],[-.066,L-.256],[-.099,L-.076],[.099,L-.076],[.066,L-.256],[.088,.345],[.139,.106]];
 plate(silver,profile,.122);
 for(const s of both){
  const z=.063*s;
  plate(steel,[[-.073,.243],[-.05,.343],[-.037,L-.195],[0,L-.159],[.037,L-.195],[.05,.343],[.073,.243],[0,.206]],.009,0,0,z,null,.003);
  shaft(bright,.018,[s*.089,.28,0],[s*.065,L-.21,0],10);
  rounded(satin,.083,.266,.16,.018,.199*s,-.044,0,null,1);
  screw(iron,.047,.201*s,-.176,0,v(0,-1,0));
 }
 sleeve(silver,.232,.146,.194,0,0,0,alongZ,30);
 sleeve(brass,.157,.134,.203,0,0,0,alongZ,28);
 sleeve(raw,.126,.068,.137,0,L,0,alongZ,22);
 zc(brass,.078,.153,0,L,0,20);
 box(iron,.483,.015,.159,0,-.037,0);
});
// Front and back bulkheads. The front casting also carries the belt idlers.
for(const s of both){
 const z=s*3.735;
 const end=fly(stage,[0,-.07,s*.87],1.34+s*.14,2.63+s*.14);
 one(end,'Crankcase end plate',()=>{
  plate(cast,[[-.865,-.769],[.865,-.769],[.865,.524],[.789,.769],[.424,.946],[-.424,.946],[-.789,.769],[-.865,.524]],.153,0,0,z);
  box(steel,1.641,.051,.183,0,-.671,z);
  zc(raw,.477,.205,0,0,z);
  zc(charcoal,.386,.234,0,0,z);
  ring(satin,.373,.016,0,0,z+s*.121,null,40,6);
  radial(8,.424,(x,y)=>screw(silver,.044,x,y,z+s*.105,v(0,0,s)),.13);
  for(const u of both){
   for(let j=0;j<3;j++)screw(raw,.046,u*.774,-.345+j*.437,z+s*.078,v(0,0,s));
   for(let j=0;j<3;j++)box(iron,.049,.375,.045,u*(.44+j*.118),.368,z+s*.08,qz(u*-.36));
  }
 });
}


// Four-stroke V12, front to rear numbers 1–6 and 7–12.
// Crossing the V adds 60°. Moving the opposing-bank phase one turn
// distributes the power strokes: 1 12 5 8 3 10 6 7 2 11 4 9.
function firing(s,i){return mod(seq[i]*120+(s===1?0:420),720)*D}
const mechanisms=[], cams=[], valves=[], banks=[];
const base=.167, nose=.055, eccentric=.222, blend=.022, liftMax=nose+eccentric-base;
const valveAngle=Math.atan((camX-.212)/(camY-2.506)), lengthV=Math.hypot(camX-.212,camY-2.506);
function lift(a){
 const d=nose+eccentric*cos(a)-base;
 return d< -blend?0:d>blend?d:(d+blend)*(d+blend)/(4*blend);
}
// Support curve of a convex cam against a flat tappet, p = h n + h' t.
const outline=[];
for(let j=0;j<56;j++){
 const a=TAU*j/56,h=base+lift(a),dh=-eccentric*sin(a)*clamp((nose+eccentric*cos(a)-base+blend)/(2*blend));
 outline.push([h*sin(a)+dh*cos(a),-h*cos(a)+dh*sin(a)]);
}
const valveType=(inlet)=>part(inlet?'Intake poppet and tappet':'Exhaust poppet and tappet',()=>{
 cyl(bright,.029,lengthV-base-.056,0,-(lengthV+base)/2,0,null,12);
 turn(inlet?bright:satin,[[0,0],[inlet?.157:.139,0],[inlet?.157:.139,.019],[.115,.047],[.064,.073],[.036,.112],[.029,.152]],0,-lengthV,0,null,26);
 cyl(iron,.191,.067,0,-base-.037,0,null,26);
 cyl(bright,.198,.024,0,-base-.012,0,null,28);
 cyl(brass,.133,.034,0,-base-.089,0,null,26);
 cyl(satin,.121,.021,0,-base-.116,0,null,22);
});
const intakeValve=valveType(true),exhaustValve=valveType(false);
const springSize=.386,seatY=-base-.127-springSize;
const spring=part('Helical return spring',()=>{
 const curve=[];
 for(let j=0;j<=55;j++){const a=j*TAU/10;curve.push([.094*cos(a),springSize*(j/55),.094*sin(a)])}
 pipe(satin,.018,curve,65,7);
});
const plug=part('Central ceramic spark plug',()=>{
 cyl(ceramic,.056,.321,0,2.69,0,null,16);
 cyl(silver,.071,.095,0,2.548,0,null,6);
 cyl(bright,.023,.106,0,2.488,0,null,10);
 cyl(black,.074,.118,0,2.89,0,null,14);
 for(let j=0;j<4;j++)cyl(ceramic,.069,.019,0,2.705+j*.035,0,null,14);
 shaft(satin,.011,[.052,2.518,0],[.052,2.424,0],8);
 shaft(satin,.011,[.052,2.424,0],[.014,2.424,0],8);
});
for(const s of [1,-1]){
 const bank=node(stage);
 bank.rotation.z=-s*bankTilt;bank.position.z=s*stagger;
 banks.push(bank);
 const carrier=fly(bank,[s*2.135,.27,0],.86+(1-s)*.17,2.41+(1-s)*.17,[0,.04*s,0]);
 // A pair of half shells forms each cylinder. The section plane follows
 // the outboard skin only, so the cut shows real bore depths and rib faces.
 const liner=part('Split cylinder liner',()=>{
  for(const side of [-s,s]){
   const start=side===1?0:PI;
   cutting(side===s?s:0,()=>{
    sleeve(steel,.56,.498,1.327,0,1.792,0,null,28,start,PI);
    sleeve(raw,.58,.496,.067,0,2.421,0,null,28,start,PI);
    sleeve(satin,.547,.497,.045,0,1.12,0,null,26,start,PI);
    for(let k=0;k<2;k++)sleeve(iron,.566,.553,.031,0,1.214+k*.067,0,null,20,start,PI);
    rounded(cast,.176,1.345,.12,.03,side*.562,1.787,0,null,1);
    for(const a of both)box(blue,.181,1.29,.175,side*.512,1.767,.405*a);
   });
  }
  for(const a of both){
   box(slice,.018,1.33,.066,0,1.79,a*.536);
   box(crimson,.032,1.344,.012,s*.008,1.79,a*.572);
  }
 });
 for(let i=0;i<6;i++)liner(carrier,0,0,zAt(i));
 one(carrier,'Deep skirt block and cylinder deck',()=>{
  // The crankcase intersects the opposite bank only above the main journals.
  for(const side of [-s,s])cutting(side===s?s:0,()=>{
   rounded(blue,.193,1.349,7.071,.038,side*.636,1.744,0);
   rounded(iron,.209,.193,7.13,.039,side*.647,1.123,0);
   rounded(raw,.28,.096,7.173,.035,side*.623,2.38,0);
   box(charcoal,.281,.029,7.175,side*.624,2.443,0);
   for(let j=0;j<7;j++){
    const z=(j-3)*pitch;
    rounded(cast,.549,1.379,.082,.023,side*.342,1.745,z,null,1);
    rounded(steel,.103,1.36,.119,.027,side*.745,1.751,z,null,1);
    screw(satin,.049,side*.801,1.213,z,v(side,0,0));
    screw(silver,.048,side*.801,2.268,z,v(side,0,0));
   }
   for(let i=0;i<6;i++){
    const z=zAt(i);
    rounded(iron,.052,.767,.862,.025,side*.732,1.755,z,null,1);
    rounded(cast,.059,.683,.79,.028,side*.738,1.755,z,null,1);
    xc(steel,.168,.042,side*.771,1.793,z,24);
    xc(iron,.142,.056,side*.77,1.793,z,24);
    xc(raw,.123,.062,side*.772,1.793,z,24);
    for(const u of both){
     box(raw,.076,.522,.062,side*.757,1.881,z+u*.337,[u*.34,0,0]);
     box(steel,.07,.327,.067,side*.756,1.48,z+u*.348,[-u*.54,0,0]);
    }
   }
  });
  for(const a of both){
   for(const side of [-s,s])cutting(side===s?s:0,()=>{
    rounded(cast,.72,1.49,.128,.043,side*.36,1.695,a*3.568);
    for(let j=0;j<3;j++)box(iron,.055,1.201,.073,side*(.172+j*.154),1.701,a*3.634);
    for(const y of [1.135,2.219])screw(raw,.054,side*.603,y,a*3.641,v(0,0,a));
   });
   for(let i=0;i<7;i++){
    const z=(i-3)*pitch;
    box(slice,.027,1.366,.045,s*.01,1.74,z+a*.023);
   }
  }
  cutting(s,()=>{
   // Lower wall follows the world-vertical side of the crankcase.
   fixture(0,0,0,qz(s*bankTilt),()=>{
    rounded(blue,.181,1.369,7.127,.06,s*.847,-.079,0);
    rounded(cast,.088,.108,7.12,.033,s*.948,-.592,0);
    rounded(iron,.088,.099,7.12,.033,s*.952,-.294,0);
    rounded(steel,.093,.069,7.13,.03,s*.943,.39,0);
    for(let i=-3;i<=3;i++){
     rounded(raw,.113,.826,.115,.026,s*.928,.021,i*pitch,qz(-s*.115),1);
     screw(silver,.05,s*.986,.053,i*pitch,v(s,0,0));
    }
   });
  });
 });
 const head=fly(bank,[s*1.02,2.76,0],2.53+.11*s,3.96+.11*s,[0,0,-s*.044]);
 one(head,'Cylinder head, guides and cam saddles',()=>{
  for(const a of [-s,s])cutting(a===s?s:0,()=>{
   rounded(raw,.473,.237,7.194,.049,a*.517,2.591,0);
   rounded(satin,.324,.142,7.2,.036,a*.593,2.751,0);
   rounded(cast,.239,.316,7.109,.048,a*.607,2.942,0);
   for(let j=0;j<3;j++)rounded(bright,.069,.034,7.102,.014,a*.736,2.827+j*.084,0,null,1);
   for(let j=-3;j<=3;j++){
    const z=j*pitch;
    rounded(raw,.732,.42,.099,.041,a*.372,2.676,z,null,1);
    rounded(steel,.235,.61,.139,.033,a*.399,3.109,z,null,1);
    zc(raw,.191,.15,a*camX,camY,z,24);
    zc(iron,.144,.161,a*camX,camY,z,24);
    rounded(silver,.454,.124,.16,.045,a*.398,3.534,z,null,1);
    for(const k of [-1,1])screw(satin,.043,a*camX+k*.152,3.603,z,up);
    screw(steel,.04,a*.758,2.553,z,v(a,0,0));
   }
  });
  // The retained half of each rib carries the outboard cam bearing.
  for(let j=-3;j<=3;j++){
   const z=j*pitch;
   rounded(steel,.418,.246,.133,.023,.164*s,2.607,z,null,1);
   rounded(raw,.251,.591,.094,.036,.261*s,2.941,z,qz(-s*.184),1);
   rounded(satin,.429,.148,.133,.028,s*.371,3.207,z,null,1);
   sleeve(raw,.173,.123,.117,camX*s,camY,z,alongZ,24);
   sleeve(brass,.138,.122,.131,camX*s,camY,z,alongZ,26);
   rounded(steel,.393,.079,.127,.024,s*.405,3.565,z,null,1);
   for(const a of both)screw(satin,.034,camX*s+.139*a,3.605,z);
   screw(brass,.043,.405*s,2.976,z,v(s,0,0));
   box(slice,.028,.147,.051,.372*s,2.767,z,qz(-s*.18));
  }
  for(let i=0;i<6;i++){
   const z=zAt(i);
   for(const a of both)fixture(a*camX,camY,z,qz(-a*valveAngle),()=>{
    rounded(steel,.189,.078,.521,.035,0,seatY-.069,-.312,null,1);
    rounded(steel,.189,.078,.521,.035,0,seatY-.069,.312,null,1);
    cyl(brass,.061,.188,0,seatY-.08,0,null,16);
    cyl(raw,.128,.029,0,seatY-.014,0,null,20);
    cyl(steel,.097,.026,0,seatY-.049,0,null,16);
   });
  }
  for(let i=-3;i<=3;i++){
   const z=i*pitch;
   for(const a of both){
    if(i*a!==3)fixture(0,2.505,z,qy(a===1?0:PI),()=>{
     rounded(raw,.127,.122,.275,.042,0,.022,.147,null,1);
     rounded(slice,.132,.028,.254,.009,0,-.019,.147,null,1);
    });
   }
   box(slice,.055,.268,.126,0,2.579,z);
   rounded(iron,.122,.286,.124,.033,0,2.845,z,null,1);
  }
  for(const z of [-3.565,3.565]){
   rounded(silver,1.471,.557,.129,.06,0,2.728,z);
   for(const a of both){
    rounded(iron,.451,.593,.146,.065,a*camX,3.203,z);
    zc(satin,.24,.181,a*camX,camY,z);
    zc(charcoal,.144,.193,a*camX,camY,z);
    for(const y of [2.607,2.902])screw(steel,.049,a*.61,y,z+Math.sign(z)*.065,v(0,0,Math.sign(z)));
   }
  }
 });
 for(let i=0;i<6;i++){
  const fire=firing(s,i),z=zAt(i),order=i*.118+(s<0?.19:0);
  const liftRod=fly(bank,[s*.25,.73,0],1.23+order,2.51+order,[0,0,s*-.05]);
  const liftPiston=fly(bank,[s*.191,1.45,0],1.54+order,2.8+order,[0,s*.18,0]);
  const r=rod(liftRod,0,0,z),p=piston(liftPiston,0,0,z);
  mechanisms.push({r,p,fire,s,i,z,bank});
  plug(fly(bank,[s*.548,2.491,0],3.09+i*.05,4.01+i*.05),0,0,z);
  for(const a of [-s,s]){
   const offset=a===s?.14:0;
   const ret=fly(bank,[s*.695+a*.181,2.449,0],2.41+i*.079+offset,3.6+i*.079+offset);
   const line=node(ret,a*camX,camY,z);line.rotation.z=-a*valveAngle;
   const follower=(a===s?exhaustValve:intakeValve)(line);
   const coil=spring(line,0,seatY,0);
   const peak=(fire+(a===s?250:470)*D)/2;
   valves.push({follower,coil,peak});
  }
 }
 for(const a of [-s,s]){
  const group=fly(bank,[s*.915+a*.245,3.773,.37*a],3.43+(s*a)*.16,4.61+(s*a)*.16,[0,a*.035,0]);
  const cam=one(group,a===s?'Exhaust camshaft':'Intake camshaft',()=>{
   zc(steel,.093,7.575,0,0,0,32);
   zc(bright,.085,.54,0,0,3.816-s*stagger,24);
   for(let i=0;i<6;i++){
    const z=zAt(i),peak=(firing(s,i)+(a===s?250:470)*D)/2;
    plate(satin,outline,.224,0,0,z,qz(-a*valveAngle-peak),.003);
    for(const u of both)zc(bright,.105,.043,0,0,z+u*.145,24);
   }
   for(let i=-3;i<=3;i++){
    zc(bright,.122,.238,0,0,i*pitch,24);
    zc(brass,.125,.052,0,0,i*pitch+.126,24);
   }
  });
  cam.position.set(a*camX,camY,0);cams.push(cam);
 }
 const lid=fly(bank,[s*1.55,4.878,-.31],4.01+.19*s,5.42+.19*s,[0,0,-s*.13],[s*.18,.17,0]);
 one(lid,'Twin cam covers, polished ribs and oil cap',()=>{
  // Retain the inner red spine when the outer cover is sectioned.
  for(const a of [-s,s])cutting(a===s?s:0,()=>{
   rounded(charcoal,.805,.105,7.276,.039,a*.404,3.104,0);
   rounded(raw,.824,.062,7.206,.027,a*.411,3.176,0);
   rounded(crimson,.81,.548,7.18,.09,a*.407,3.455,0);
   rounded(red,.78,.599,7.145,.11,a*.4,3.501,0,null,3);
   for(let i=-1;i<=1;i++){
    const w=i===0?.044:.034;
    if(a===s){
     for(const end of both)rounded(silver,w,.033,2.715,.015,a*.4+.128*i,3.801,2.04*end,null,1);
    }else rounded(silver,w,.033,6.77,.015,a*.4+.128*i,3.801,0,null,1);
   }
   for(let j=-3;j<=3;j++){
    const z=j*pitch*.954;
    cyl(crimson,.072,.124,a*.732,3.681,z,null,18);
    screw(satin,.042,a*.728,3.743,z,up);
   }
   if(a===s){
    for(const k of both){
    rounded(silver,.042,.031,6.746,.014,a*.81,3.467+k*.16,0,null,1);
     for(let j=-1;j<=1;j++)rounded(raw,.029,.016,1.17,.007,a*.815,3.47+j*.049,k*2.617,null,1);
    }
    inscription('V12',.265,a*.4,3.81,0,qy(a*PI/2).multiply(qx(-PI/2)),1.296,silver);
    inscription('VENTO',.215,a*.824,3.469,0,qy(a*PI/2),1.72);
    inscription('V12',.166,a*.404,3.462,3.6,null,1.11);
   }
  });
  cutting(s,()=>{
   rounded(crimson,.338,.396,7.045,.075,0,3.392,0);
   cyl(black,.183,.089,0,3.737,-2.74,null,28);
   cyl(brass,.162,.138,0,3.785,-2.74,null,16);
   cyl(charcoal,.128,.052,0,3.846,-2.74,null,24);
   rounded(brass,.161,.026,.036,.009,0,3.877,-2.74,null,1);
  });
 });
}


// Twelve individual throttle bodies on two curved intake manifolds.
const trumpet=part('Spun aluminium velocity stack',()=>{
 turn(bright,[[.221,0],[.249,.031],[.252,.175],[.262,.271],[.28,.33],[.314,.382],[.374,.416],[.388,.438],[.382,.46],[.362,.468],[.332,.452],[.291,.429],[.259,.386],[.231,.322],[.208,.197],[.208,.014]],0,0,0,null,48);
 turn(iron,[[.203,.227],[.221,.272],[.228,.317],[.211,.284],[.197,.205],[.197,0]],0,0,0,null,40);
 cyl(black,.206,.039,0,.132,0,null,32);
 cyl(brass,.177,.016,0,.155,0,[.87,0,0],28);
 zc(steel,.021,.394,0,.178,0,10);
 ring(brass,.25,.013,0,.08,0,alongZ,36,6);
 cyl(anod,.265,.096,0,-.005,0,null,32);
 cyl(silver,.279,.028,0,-.044,0,null,32);
});
for(const s of [1,-1]){
 const intake=fly(stage,[s*.15,3.025,-.46],3.88+.19*s,5.24+.16*s,[-.029,0,-s*.039]);
 one(intake,'Inlet runners, throttle linkage and fuel rail',()=>{
  for(let i=0;i<6;i++){
   const z=zAt(i)+s*stagger;
   pipe(raw,.203,[[s*.831,2.685,z],[s*.596,2.895,z],[s*.454,3.184,z],[s*.451,3.58,z],[s*.451,3.957,z]],23,22);
   cyl(iron,.244,.383,s*.451,3.722,z,null,26);
   for(const y of [3.57,3.82,3.915])cyl(silver,.258,.034,s*.451,y,z,null,26);
   xc(brass,.068,.202,s*.726,3.746,z,14);
   xc(iron,.09,.052,s*.741,3.746,z,14);
   xc(satin,.043,.052,s*.781,3.746,z,8);
   cyl(brass,.063,.291,s*.735,3.541,z,null,12);
   cyl(charcoal,.071,.083,s*.735,3.449,z,null,16);
  }
  zc(brass,.06,7.002,s*.739,3.391,0,20);
  zc(bright,.026,6.881,s*.704,3.777,0,12);
  for(const z of [-3.475,3.475]){
   zc(anod,.093,.175,s*.739,3.391,z,6);
   zc(satin,.063,.097,s*.739,3.391,z*1.034,16);
   zc(brass,.044,.061,s*.704,3.777,z,8);
   zc(iron,.033,.084,s*.704,3.777,z,10);
  }
  for(const z of [-2.168,.186,2.543]){
   rounded(iron,.141,.43,.091,.037,s*.752,3.603,z,null,1);
   screw(bright,.046,s*.818,3.681,z,v(s,0,0));
   zc(satin,.083,.139,s*.739,3.391,z,14);
  }
 });
 for(let i=0;i<6;i++)trumpet(fly(stage,[s*.123,4.051,-.457],4.42+i*.095+s*.08,5.41+i*.095+s*.08),s*.451,3.954,zAt(i)+s*stagger);
}
// Two formed bends link the fuel rails across the valley.
for(const side of [-1,1]){
 const jumper=fly(stage,[0,2.52,side*1.23],4.79,5.94);
 one(jumper,'Fuel rail crossover',()=>{
  pipe(charcoal,.048,[[-.739,3.391,side*3.557],[-.738,3.391,side*3.69],[-.618,3.325,side*3.789],[0,3.232,side*3.81],[.618,3.325,side*3.789],[.738,3.391,side*3.69],[.739,3.391,side*3.557]],30,12);
  for(const s of both){
   zc(copper,.061,.024,s*.739,3.391,side*3.648,12);
   xc(raw,.067,.074,.203*s,3.246,side*3.811,12);
  }
 });
}
// The primary tubes have a separate heat value at every vertex ring.
function headerTube(r,path,heat0,heat1,N=46){
 const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)),false,'centripetal');
 const g=new T.TubeGeometry(curve,N,r,18,false);
 const c=finish(0xbe9073,.308,.87,1);
 const u=g.attributes.uv;
 for(let j=0;j<u.count;j++)u.setX(j,lerp(heat0,heat1,u.getX(j)));
 g.userData.header=true;
 machine(g,c);
}
for(const s of [1,-1]){
 const headers=fly(stage,[s*3.44,-.18,-.76],4.6+s*.18,6.18+s*.18,[.024,.04*s,-s*.13],[s*.43,.14,0]);
 one(headers,'Six into two tubular headers',()=>{
  cutting(2*s,()=>{
   for(let i=0;i<6;i++){
    const k=i%3,g=i<3?0:1,z=zAt(i)+s*stagger;
    const end=-.36-g*3.54+s*stagger,ex=2.157,ey=.211+.25*g;
    const h=bankPoint(s,s*.792,2.643,z);
    fixture(h.x,h.y,z,qz(-s*bankTilt),()=>{
     rounded(steel,.094,.382,.71,.044,0,0,0);
     for(const a of both)screw(raw,.051,s*.05,0,.257*a,v(s,0,0));
     xc(finish(0x9c6952,.32,.82,.64),.183,.132,s*.11,0,0,26);
     xc(satin,.162,.035,s*.186,0,0,24);
    });
    const p=[
     [abs(h.x)+.09,h.y-.055,z],[2.377,1.68,z],[2.594+.05*k,1.458,z-.096],
     [2.58+.067*k,1.08,z-.3],
     [2.279+k*.21,ey+.174*k+.291,z-.635],
     [ex+(k===0?-.123:k===2?.127:.0),ey+(k===1?.125:-.067),end+.17],
     [ex+(k===0?-.096:k===2?.099:0),ey+(k===1?.097:-.051),end-.154]
    ];
    if(k===2)p.splice(4,1);
    const bends=p.map(([x,y,z])=>[x*s,y,z]);
    headerTube(.132,bends,1.05-.032*k,.54,48);
    const spine=new T.CatmullRomCurve3(bends.map(pt=>v(...pt)),false,'centripetal');
    for(const distance of [.32,.386,.785]){
     const u=distance/spine.getLength(),pt=spine.getPointAt(u);
     ring(finish(distance===.32?0x78696a:0xc38d63,.35,.81,.74),.131,.007,pt.x,pt.y,pt.z,new Q().setFromUnitVectors(forward,spine.getTangentAt(u)),20,5);
    }
   }
   for(let g=0;g<2;g++){
    const x=s*2.157,y=.211+.25*g,z=-.36-g*3.54+s*stagger;
    zc(finish(0xac7e5e,.32,.87,.495),.188,.55,x,y,z-.346,32,.265);
    for(const j of [0,1])zc(j===0?steel:brass,j===0?.271:.207,.061,x,y,z-.079-j*.524,32);
    if(!g){
     headerTube(.18,[[x,y,z-.6],[s*2.133,-.037,z-1.019],[s*1.98,-.177,-2.173],[s*1.98,-.166,-4.478]],.36,.08,30);
    }else{
     headerTube(.18,[[x,y,z-.569],[x,y,-4.701],[s*2.033,.411,-4.79]],.39,.14,12);
    }
    const tx=g?2.034*s:1.98*s,ty=g?.411:-.166,tz=g?-4.826:-4.476;
    zc(carbon,.184,.075,tx,ty,tz,24);
    sleeve(satin,.235,.162,.094,tx,ty,tz-.038,alongZ,30);
    for(const u of both)screw(steel,.032,tx+u*.197,ty,tz-.083,v(0,0,-1));
   }
  });
 });
}


// The timing drive is an oriented chain of tangents and circular wraps.
// A positive pitch radius is a toothed drive. Negative radii are smooth
// return-side idlers. Linear belt speed equals crank radius × crank speed.
const driveRadius=.192,drivePath=[],rollers=[],teeth=[];
const stations=[];
// A 240-tooth loop. Size the guide drums to return their witness marks
// to the start after 58 crank turns. The belt is .039 thick behind pitch.
const sideGuide=driveRadius*58/52,valleyGuide=driveRadius*58/42;
const guideX=.78,guideY=1.69400855881235;
function sprocket(x,y,r,type){stations.push({x,y,r,type})}
const cOuter=bankPoint(1,camX,camY,0),cInner=bankPoint(1,-camX,camY,0);
sprocket(0,0,driveRadius,'main');
sprocket(guideX,guideY,-sideGuide,'guide');
sprocket(cOuter.x,cOuter.y,2*driveRadius,'cam');
sprocket(cInner.x,cInner.y,2*driveRadius,'cam');
sprocket(0,2.117,-valleyGuide,'idler');
sprocket(-cInner.x,cInner.y,2*driveRadius,'cam');
sprocket(-cOuter.x,cOuter.y,2*driveRadius,'cam');
sprocket(-guideX,guideY,-sideGuide,'guide');
const gearFace=part('Anodized cam wheel',()=>{
 sleeve(brass,.359,.288,.154,0,0,0,alongZ,52);
 sleeve(pale,.356,.326,.02,0,0,.076,alongZ,52);
 sleeve(copper,.308,.289,.016,0,0,.081,alongZ,48);
 radial(36,.366,(x,y,a)=>box(satin,.027,.034,.136,x,y,0,qz(a)));
 radial(6,.211,(x,y,a)=>{
  rounded(brass,.238,.079,.099,.021,x,y,.01,qz(a+.11),1);
  box(pale,.162,.018,.011,x,y,.063,qz(a+.11));
 });
 zc(steel,.152,.167);
 zc(brass,.116,.191);
 zc(charcoal,.096,.21);
 screw(silver,.073,0,0,.116);
 radial(6,.12,(x,y)=>zc(iron,.016,.035,x,y,.081,8));
 rounded(vermilion,.053,.029,.016,.007,0,.339,.094,null,1);
});
const idler=(r)=>part('Sealed roller',()=>{
 zc(iron,r,.157);
 zc(satin,r*.93,.167);
 zc(charcoal,r*.797,.18);
 sleeve(steel,r*.733,r*.506,.194,0,0,0,alongZ,32);
 zc(silver,r*.393,.205);screw(iron,r*.281,0,0,.108);
 box(brass,.021,.038,.013,0,r*.608,.103);
});
const smallRoll=idler(sideGuide-.039),largeRoll=idler(valleyGuide-.039);
const mainGear=part('Crank drive sprocket',()=>{
 zc(steel,.171,.208);
 radial(18,.181,(x,y,a)=>box(brass,.022,.034,.167,x,y,0,qz(a)));
});
const pulley=part('Harmonic damper',()=>{
 zc(charcoal,.454,.111,0,0,.19,52);
 zc(steel,.436,.073,0,0,.239,52);
 for(let i=0;i<3;i++)ring(satin,.449,.013,0,0,.155+i*.04,null,52,6);
 sleeve(bright,.419,.354,.039,0,0,.273,alongZ,48);
 zc(iron,.343,.042,0,0,.276);
 sleeve(satin,.18,.136,.058,0,0,.304,alongZ,40);
 zc(brass,.116,.069,0,0,.32,6);
 zc(steel,.066,.079,0,0,.32,8);
 radial(6,.26,(x,y)=>{zc(charcoal,.061,.012,x,y,.3,18);screw(silver,.039,x,y,.309)});
 box(vermilion,.028,.079,.018,0,-.386,.305);
});
const damper=pulley(fly(stage,[0,-.25,4.17],5.45,6.52,[0,0,-.82],[0,-.22,0],-.39),0,0,timingZ);
for(let i=0;i<stations.length;i++){
 const a=stations[i],b=stations[(i+1)%stations.length],dx=b.x-a.x,dy=b.y-a.y;
 const t=atan2(dy,dx)+Math.asin((a.r-b.r)/Math.hypot(dx,dy));
 a.exit=t;b.enter=t;
 const mount=fly(stage,[a.x*.213,a.y*.062,1.72+abs(a.x)*.363],4.17+.062*i,5.28+.062*i,[0,0,.015]);
 const drum=({cam:gearFace,guide:smallRoll,idler:largeRoll,main:mainGear}[a.type])(mount,a.x,a.y,timingZ);
 rollers.push({drum,ratio:driveRadius/a.r});
}
const brace=fly(stage,[0,.062,.979],3.72,5.15);
one(brace,'Front drive housing',()=>{
 plate(blue,[[-.785,.613],[.785,.613],[.751,1.636],[1.303,2.58],[.95,3.087],[.47,2.409],[-.47,2.409],[-.95,3.087],[-1.303,2.58],[-.751,1.636]],.111,0,0,3.783,null,.032);
 plate(iron,[[-.344,.671],[.344,.671],[.537,1.493],[.296,2.138],[-.296,2.138],[-.537,1.493]],.047,0,0,3.848);
 for(const s of both){
  zc(iron,.224,.11,s*guideX,guideY,3.813,28);
  box(satin,.041,1.347,.061,s*.799,1.996,3.852,qz(-s*.441));
  for(const [x,y] of [[.649,.874],[.551,1.783],[.827,2.358]])screw(raw,.051,s*x,y,3.85);
  shaft(steel,.064,[s*.718,1.425,3.776],[s*1.381,2.452,3.776]);
 }
 for(const w of stations){
  if(w.r<0)zc(raw,abs(w.r)*.667,.246,w.x,w.y,3.867,20);
  if(w.type==='cam')zc(iron,.141,.307,w.x,w.y,3.79,20);
 }
 rounded(iron,.696,.384,.061,.03,0,.9,3.876);
 inscription('V12',.16,0,.899,3.917,null,1.25,pale);
});
let beltLength=0;
for(let i=0;i<stations.length;i++){
 const a=stations[i],b=stations[(i+1)%stations.length],sign=Math.sign(a.r);
 const wrap=mod(sign*(a.exit-a.enter),TAU)*sign;
 const pitchAngle=TAU*driveRadius/(18*a.r);
 rollers[i].index=a.r>0?mod(a.enter-PI/2-beltLength/a.r+pitchAngle*.5,pitchAngle):0;
 const arcLength=wrap*a.r;
 const arc=u=>{const t=a.enter+u*wrap;return [a.x+a.r*sin(t),a.y-a.r*cos(t),t]};
 drivePath.push({start:beltLength,end:beltLength+arcLength,at:arc});
 beltLength+=arcLength;
 const [x,y,t]=arc(1),len=Math.hypot(b.x+b.r*sin(t)-x,b.y-b.r*cos(t)-y);
 drivePath.push({start:beltLength,end:beltLength+len,at:u=>[x+u*len*cos(t),y+u*len*sin(t),t]});
 beltLength+=len;
}
function beltAt(u){
 const p=mod(u,beltLength);
 for(const segment of drivePath)if(p<segment.end)return segment.at((p-segment.start)/(segment.end-segment.start));
 return drivePath[0].at(0);
}
const beltCarrier=fly(stage,[0,.102,3.54],5.08,6.09);
function strap(mat,r1,r2,thickness,z){
 const xyz=[],index=[],n=494;
 for(let i=0;i<=n;i++){
  const [x,y,a]=beltAt(beltLength*i/n);
  for(const [d,f] of [[r1,-1],[r2,-1],[r2,1],[r1,1]])xyz.push(x+d*sin(a),y-d*cos(a),z+thickness*f*.5);
  if(i<n)for(let j=0;j<4;j++){
   const l=4*i+j,r=4*i+(j+1)%4;index.push(l,r,l+4,l+4,r,r+4);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals();machine(g,mat);
}
one(beltCarrier,'Reinforced timing belt',()=>{
 strap(rubber,-.001,.039,.174,timingZ);
 strap(steel,.021,.029,.008,timingZ+.088);
});
const tooth=part('Timing belt tooth',()=>box(iron,.031,.019,.153));
const tracer=part('Belt index',()=>{box(steel,.034,.019,.153);box(pale,.039,.008,.176,0,-.04,0)});
const toothCount=Math.round(beltLength/(TAU*driveRadius/18));
for(let i=0;i<toothCount;i++)teeth.push((i%12===0?tracer:tooth)(beltCarrier));
function moveDrive(angle){
 crank.rotation.z=wheel.rotation.z=damper.rotation.z=angle;
 for(const cam of cams)cam.rotation.z=angle/2;
 for(const q of rollers)q.drum.rotation.z=angle*q.ratio+q.index;
 for(let j=0;j<teeth.length;j++){
  const [x,y,a]=beltAt(j*beltLength/teeth.length+driveRadius*angle),obj=teeth[j];
  obj.position.set(x-.007*sin(a),y+.007*cos(a),timingZ);obj.rotation.z=a;
 }
}


// A procedural HDR studio. The panels are only seen in curved reflections.
function environment(){
 const w=512,h=256,data=new Uint16Array(w*h*4),hdr=T.DataUtils.toHalfFloat;
 const panels=[
 // longitude, latitude, angular half-size, luminance, softness, R G B
 [20,50,34,13,4.5,2,1,.953,.88],[-54,21,8,39,5.8,1,.75,.87,1],
 [90,9,16,25,1.52,5,.97,.984,1],[95,37,33,3,4.3,.7,1,.95,.91],
 [166,5,12,51,4.25,2,.8,.91,1],[-119,49,42,7,6,1,1,.996,1],
 [-13,-24,5,34,2,.7,1,.83,.71],[128,-21,33,5,1.4,2,.76,.89,1],
 [-130,-7,13,12,1.21,1,.7,.84,1],[72,80,180,5,2.15,3,.92,.96,1],
 [-27,19,2,45,3.9,.5,1,1,1],[-150,23,3,43,3,.6,.9,.97,1]];
 for(let j=0;j<h;j++){
  const lat=(j+.5)/h*180-90;
  for(let i=0;i<w;i++){
   const lon=(i+.5)/w*360-180;
   const f=.026+.234*smooth(-55,-90,lat)+.091*smooth(8,68,lat)+.1*Math.exp(-abs(lat+31)/6);
   let r=f*.78,g=f*.92,b=f*1.18;
   for(const [x,y,rx,ry,e,soft,cr,cg,cb] of panels){
    const a=abs(mod(lon-x+180,360)-180)-rx,dy=abs(lat-y)-ry;
    const p=smooth(soft,-soft,max(a,dy))*e;
    r+=cr*p;g+=cg*p;b+=cb*p;
   }
   const k=4*(j*w+i);data[k]=hdr(r);data[k+1]=hdr(g);data[k+2]=hdr(b);data[k+3]=hdr(1);
  }
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 const pm=new T.PMREMGenerator(renderer),cubemap=pm.fromEquirectangular(tex);
 pm.dispose();tex.dispose();return cubemap.texture;
}
scene.environment=environment();
const motion={cut:{value:new T.Vector2(10,10)},temp:{value:0},lights:{value:Array.from({length:12},()=>new T.Vector4())}};
const surface=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:1,envMapIntensity:.935});
const depthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
function materialMods(shader,shadow=false){
 shader.uniforms.cutZ=motion.cut;shader.uniforms.temperature=motion.temp;shader.uniforms.glints=motion.lights;
 shader.vertexShader='attribute vec4 alloy; varying vec4 vStock; varying vec3 space; \n'+shader.vertexShader
 .replace('#include <project_vertex>',`
 vStock=alloy;
 space=(modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
 #include <project_vertex>
 `);
 shader.fragmentShader=`varying vec4 vStock; varying vec3 space; uniform vec2 cutZ;
 uniform float temperature; uniform vec4 glints[12];
 `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
 #include <clipping_planes_fragment>
 float cut = vStock.w < 0. ? cutZ.y : cutZ.x;
 float sectionZ=space.z;
 // Tuck the collector ends into the same sweep as the last header.
 if(abs(vStock.w)>1.5) sectionZ=max(space.z,-3.26+.19*(space.z+3.26));
 if(abs(vStock.w)>.1 && sectionZ>cut) discard;
 `);
 if(shadow)return;
 shader.fragmentShader=shader.fragmentShader
 .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=vStock.r;')
 .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=vStock.g;')
 .replace('#include <opaque_fragment>',`
 // Attenuate ambient reflections in recesses screened from the large key.
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow lamp=directionalLightShadows[0];
  float visibility=getShadow(directionalShadowMap[0],lamp.shadowMapSize,lamp.shadowBias,lamp.shadowRadius,vDirectionalShadowCoord[0]);
  outgoingLight*=mix(vec3(.642,.684,.744),vec3(1.),visibility);
 #endif
 // Short-range ignition spill, indexed to the two nearest visible bores.
 if(space.y>.13 && space.y<3.65 && abs(space.x)<2.7){
  int side=space.x>0. ? 0 : 6;
  int ii=clamp(int(floor(3.-(space.z-(side==0?.123:-.123))/1.18)),0,5)+side;
  vec4 light=glints[ii];
  vec3 delta=light.xyz-space;
  float fall=light.w/(.098+dot(delta,delta)*4.);
  float incidence=max(.0,dot(normalize(mat3(viewMatrix)*delta),normal));
  outgoingLight+=vec3(1.49,.218,.015)*fall*(.148+.55*incidence);
 }
 if(vStock.b>0.){
  float hot=clamp(temperature*vStock.b,0.,1.1);
  float edge=.4+.6*max(0.,dot(normal,normalize(vViewPosition)));
  outgoingLight*=1.-.89*hot;
  outgoingLight+=edge*vec3(3.5*pow(hot,2.45),.235*pow(hot,4.5),.007*hot*hot);
 }
 if(abs(vStock.w)>.1 && abs(sectionZ-cut)<.021) outgoingLight+=vec3(1.19,.316,.054);
 vec3 c=max(vec3(0.),outgoingLight)*.906;
 outgoingLight=sqrt(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.));
 #include <opaque_fragment>
 `);
}
surface.onBeforeCompile=shader=>materialMods(shader);
depthMat.onBeforeCompile=shader=>materialMods(shader,true);
for(const part of pieces){
 const mesh=new T.InstancedMesh(part.g,surface,part.instances.length);
 part.mesh=mesh;mesh.name=part.name;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.customDepthMaterial=depthMat;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
 scene.add(mesh);
}
geoCache.clear();
function sync(){
 tree.updateMatrixWorld(true);
 for(const def of pieces){
  for(let j=0;j<def.instances.length;j++)def.mesh.setMatrixAt(j,def.instances[j].matrixWorld);
  def.mesh.instanceMatrix.needsUpdate=true;
 }
}
scene.add(new T.HemisphereLight(0xe0eeff,0x99a8b8,.39));
function softbox(x,y,z,color,intensity){
 const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);return light;
}
const key=softbox(5,9,4,0xfff2df,1.74);
softbox(-5,3,-5,0xbddeff,2.01);
softbox(-2,1,6,0xefebff,.74);
key.castShadow=true;key.target.position.set(0,1.31,0);scene.add(key.target);
key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.3,far:24});
key.shadow.normalBias=.016;key.shadow.bias=-.00017;key.shadow.radius=2.7;key.shadow.camera.updateProjectionMatrix();
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;

// Finite combustion volumes behind the section and an arcing plug gap.
const fires=[];
const pocketGeo=new T.CylinderGeometry(.485,.485,1,42,1,true);
const burnVertex=`varying vec3 p;
 void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const burnFragment=`
 varying vec3 p; uniform vec3 flame;
 void main(){
  float d=clamp(.5-p.y,0.,1.);
  float wave=.5*sin(21.*p.x+6.*d+flame.z)*sin(15.*p.z+flame.z*1.4+19.*d)+.27*sin(48.*p.z+23.*p.x+26.*d-3.*flame.z)+.23*cos(12.*p.z-7.*d+flame.z);
  float glow=clamp(.97-.73*d+.27*wave,0.,1.);
  vec3 color=mix(vec3(.97,.069,.004),vec3(1.,.84,.246),glow*glow);
  color*=1.18+.12*wave;
  float intensity=flame.x*(.59+.4*glow);
  float charge=flame.y*(.9-.47*d);
  gl_FragColor=vec4(flame.x>0.?color:vec3(.109,.635,1.),intensity+charge);
 }`;
function softGlow(){
 const n=128,out=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){
  const x=((i%n)+.5)/n*2-1,y=(Math.floor(i/n)+.5)/n*2-1,r=Math.hypot(x,y);
  const f=clamp(1-r),cross=pow(f,3)*(.17*pow(1-abs(x),50)+.32*pow(1-abs(y),50));
  out[4*i]=out[4*i+1]=out[4*i+2]=255;out[4*i+3]=255*clamp(.76*pow(f,3)+.41*pow(f,15)+cross);
 }
 const tex=new T.DataTexture(out,n,n);tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
const lightMap=softGlow();
for(const m of mechanisms){
 const fire=new T.Group();scene.add(fire);fire.position.z=m.z+m.s*stagger;
 fire.rotation.z=-m.s*bankTilt;
 const uniforms={flame:{value:v()}};
 const flame=new T.Mesh(pocketGeo,new T.ShaderMaterial({uniforms,vertexShader:burnVertex,fragmentShader:burnFragment,blending:T.NormalBlending,depthWrite:false,transparent:true}));
 fire.add(flame);
 const flash=new T.Sprite(new T.SpriteMaterial({map:lightMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xff982e,depthTest:false}));
 flash.position.set(m.s*.22,2.437,0);flash.renderOrder=2;fire.add(flash);
 const arcGeo=new T.BufferGeometry();
 const pts=[];
 for(let branch=0;branch<5;branch++){
  let a=v(0,2.434,0);
  for(let i=1;i<=4;i++){
   const b=v(m.s*(.113*i+.032*sin(branch*7+i)),2.446-.009*i+.018*cos(i*2+branch),(branch-2)*.022*i+.023*cos(i*3));
   pts.push(a.x,a.y,a.z,b.x,b.y,b.z);a=b;
  }
 }
 arcGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const arc=new T.LineSegments(arcGeo,new T.LineBasicMaterial({color:0xfffbef,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 arc.renderOrder=3;fire.add(arc);
 fires.push({fire,flame,arc,flash,uniforms});
}


// One screen pass: obscurance in the pockets, soft studio floor,
// rough planar reflection, optical glow and very fine dithering.
const colorRT=new T.WebGLRenderTarget(1,1,{depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:matchMedia("(pointer:coarse)").matches ? 0 : 2});
const reflRT=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const post={
 picture:{value:colorRT.texture},depths:{value:colorRT.depthTexture},reflection:{value:reflRT.texture},
 eye:{value:camera.position},viewToWorld:{value:camera.matrixWorld},floorY:{value:ground},
 frustum:{value:new T.Vector2()},zoom:{value:new T.Vector2()},pixel:{value:new T.Vector2()},focus:{value:1},explode:{value:1}
};
const finishFrame=new T.ShaderMaterial({
 uniforms:post,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 coord;
 uniform sampler2D picture,depths,reflection;
 uniform vec2 frustum,zoom,pixel;
 uniform vec3 eye;
 uniform mat4 viewToWorld;
 uniform float floorY,focus,explode;
 float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 vec3 positionAt(vec2 uv){
  float z=texture2D(depths,uv).r;
  float d=frustum.x*frustum.y/(frustum.y+z*(frustum.x-frustum.y));
  return vec3((uv*2.-1.)*zoom,-1.)*d;
 }
 float ambient(vec2 uv,float rand){
  vec3 center=positionAt(uv);
  vec3 a=positionAt(uv+vec2(pixel.x,0.))-center,b=center-positionAt(uv-vec2(pixel.x,0.));
  vec3 c=positionAt(uv+vec2(0.,pixel.y))-center,d=center-positionAt(uv-vec2(0.,pixel.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float occ=0.;
  float angle=rand*6.283185;
  vec2 unit=vec2(cos(angle),sin(angle));
  vec2 span=-.18/(zoom*center.z);
  for(int i=0;i<16;i++){
   float f=(float(i)+.85)/16.;
   vec2 dv=unit*(span*f*f+pixel*1.45);
   vec3 v=positionAt(uv+dv)-center;
   float l2=dot(v,v);
   float fall=1./(1.+l2*29.);
   occ+=max(0.,dot(v,n)*inversesqrt(l2+.000009)-.089)*fall;
   unit=mat2(-.73737,.67549,-.67549,-.73737)*unit;
  }
  return max(.33,1.-occ*.182);
 }
 vec3 studio(vec2 uv,float noise){
  vec2 uvC=uv-.5;
  vec3 ray=mat3(viewToWorld)*vec3(uvC*2.*zoom,-1.);
  float halo=exp(-dot(uvC*vec2(1.48,1.95),uvC*vec2(1.48,1.95))*2.25);
  vec3 bg=mix(vec3(.049,.069,.096),vec3(.225,.294,.37),halo);
  bg+=vec3(.027,.032,.043)*uv.y;
  if(ray.y<-.001 && eye.y>floorY){
   float dist=(floorY-eye.y)/ray.y;
   vec3 p=eye+dist*ray;
   float local=length(p.xz),edge=1.-smoothstep(4.,21.,local);
   float pool=exp(-.010*dot(p.xz,p.xz));
   float contact=exp(-pow(abs(p.x)/1.47,1.78)-pow(abs(p.z)/3.85,4.));
   float ao=exp(-p.x*p.x/8.8-p.z*p.z/25.);
   vec3 floorColor=vec3(.078,.105,.147)+vec3(.206,.241,.266)*pool;
   floorColor*=1.-(.49*contact+.32*ao)*(1.-.20*explode);
   vec2 mu=vec2(uv.x,1.-uv.y);
   float blur=.0025+.017*min(1.,local/5.)+.006*explode;
   float start=noise*6.283185;
   vec2 dir=vec2(cos(start),sin(start));
   vec4 reflected=vec4(0.);
   for(int i=0;i<14;i++){
    vec2 offset=blur*sqrt((float(i)+.4)/14.)*dir*vec2(zoom.y/zoom.x,1.45);
    reflected+=texture2D(reflection,mu+offset);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   reflected/=14.;
   float weight=(.289-.071*explode)*smoothstep(.0,.075,mu.y)*smoothstep(0.,.075,uv.y);
   floorColor+=weight*(reflected.rgb-floorColor*reflected.a);
   bg=mix(bg,floorColor,edge);
  }
  return bg;
 }
 void main(){
  vec2 uv=coord;
  float noise=hash(gl_FragCoord.xy);
  vec4 tex=texture2D(picture,uv);
  vec3 col=tex.rgb;
  if(tex.a>.005)col*=ambient(uv,noise);
  if(tex.a<.999)col+=studio(uv,noise)*(1.-tex.a);
  vec3 bloom=vec3(0.);
  vec2 rot=vec2(cos(noise*6.2832),sin(noise*6.2832));
  for(int j=0;j<8;j++){
   vec3 c=texture2D(picture,uv+rot*(float(j)*float(j)*.4+1.)*pixel).rgb;
   float e=max(0.,dot(c,vec3(.42,.448,.132))-.832);
   float hot=max(c.r-c.b*1.8-.60,0.);
   bloom+=c*(e*.073+hot*.09);
   rot=mat2(-.73737,.67549,-.67549,-.73737)*rot;
  }
  col+=bloom;
  col*=1.-.56*dot(uv-.5,uv-.5);
  col+=(noise-.5)*.009;
  gl_FragColor=vec4(col,1.);
 }`
});
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),finishFrame));
let width=0,height=0,quality=1,baseDpr=1;
function resize(){
 width=max(1,film.clientWidth);height=max(1,film.clientHeight);
 camera.aspect=width/height;
 const cap=min(1.65,Math.sqrt(2350000/(width*height)),renderer.capabilities.maxTextureSize/max(width,height));
 baseDpr=min(max(devicePixelRatio||1,1.25),cap);
 const w=max(2,Math.round(width*baseDpr*quality)),h=max(2,Math.round(height*baseDpr*quality));
 renderer.setSize(w,h,false);colorRT.setSize(w,h);reflRT.setSize(max(96,Math.ceil(w*.256)),max(96,Math.ceil(h*.256)));
 post.pixel.value.set(1/w,1/h);
}
function renderFrame(look){
 const h=Math.tan(camera.fov*D*.5);
 post.zoom.value.set(h*camera.aspect,h);post.frustum.value.set(camera.near,camera.far);
 mirror.copy(camera);
 mirror.position.y=2*ground-camera.position.y;
 mirror.lookAt(look.x,2*ground-look.y,look.z);
 renderer.shadowMap.needsUpdate=true;
 renderer.setRenderTarget(colorRT);renderer.render(scene,camera);
 if(camera.position.y>ground && camera.position.y-ground<camera.position.distanceTo(look)*.995){
  renderer.setRenderTarget(reflRT);renderer.render(scene,mirror);
 }
 renderer.setRenderTarget(null);renderer.render(screen,ortho);
}


// Four-stroke time base. The integral of the throttle curve is analytic,
// including in the coast-down, so there is no dependence on frame rate.
const throttle=[
 [0,0],[6.57,0],[7.37,1140],[8.52,870],[10.4,1530],[13.3,5740],
 [14.46,4930],[17.4,1260],[19.4,960],[21.3,1770],[23.12,2560],
 [25.9,6290],[27.4,4810],[30.57,7750],[31.56,7340],[34.5,3370],
 [35.8,3090],[38.3,1190],[39.73,1720],[42.69,5460],[44.79,2950],
 [46.41,931],[47.3,846],[48.62,0],[54,0]];
function throttleAt(t){
 let area=0;
 for(let i=1;i<throttle.length;i++){
  const [t0,a]=throttle[i-1],[t1,b]=throttle[i],h=t1-t0,u=clamp((t-t0)/h);
  area+=h*(a*u+(b-a)*u*u*u*(1-.5*u));
  if(t<=t1)return {rpm:lerp(a,b,ease(u)),area};
 }
 return {rpm:0,area};
}
const total=throttleAt(cycleLength).area;
const fullCycles=Math.round(total/(120*40));
const angleAt=t=>4*PI*fullCycles*throttleAt(t).area/total;
function operate(t, pose){
 const rpm=pose?pose.rpm:throttleAt(t).rpm, angle=pose?pose.angle:angleAt(t);
 moveDrive(angle);
 const openA=smooth(7.48,9.78,t)-smooth(23.25,25.65,t);
 const openB=smooth(31.43,34.24,t)-smooth(43.6,45.46,t);
 motion.cut.value.set(lerp(4.2,-4.22,openA),lerp(-4.22,4.2,1-openB));
 if(pose){const edge=pose.cut?-4.24:4.24;motion.cut.value.set(edge,edge)}
 const temp=pose?rpm:(.22*throttleAt(t).rpm+.44*throttleAt(max(0,t-.61)).rpm+.34*throttleAt(max(0,t-1.51)).rpm);
 motion.temp.value=smooth(650,7900,temp)*.932;
 for(let i=0;i<mechanisms.length;i++){
  const m=mechanisms[i],{r,p,fire,s}=m,theta=angle-fire;
  const x=-R*sin(theta),y=R*cos(theta),travel=sqrt(L*L-x*x);
  p.position.y=y+travel;r.position.x=x;r.position.y=y;r.rotation.z=atan2(x,travel);
  const tip=p.position.y+crown;
  const crankDeg=mod(theta/D,720),dt=crankDeg>690?crankDeg-720:crankDeg;
  const power=smooth(-8,4,dt)*(1-smooth(12,114,dt))*smooth(0,540,rpm);
  const arc=smooth(-12,-2,dt)*(1-smooth(2,33,dt))*smooth(0,360,rpm);
  const cool=smooth(360,410,dt)*(1-smooth(533,676,dt))*.22*smooth(0,570,rpm);
  const f=fires[i];
  f.fire.visible=power+arc+cool>.003;
  f.flame.position.y=(deck+tip)*.5;f.flame.scale.y=max(.001,deck-tip);
  f.uniforms.flame.value.set(power*.945,cool,theta*6);
  f.flash.material.opacity=clamp(.869*arc+power*.264);
  f.flash.scale.setScalar(.64+1.13*arc+power*.693);
  f.arc.material.opacity=arc;
  const q=bankPoint(s,0,(2.46+tip)*.5,m.z+s*stagger);
  const reveal=smooth(-.47,.47,q.z-(s>0?motion.cut.value.x:motion.cut.value.y));
  f.fire.visible=f.fire.visible&&reveal>.05&&(!pose||pose.ex===0);
  f.flash.material.opacity*=reveal;
  motion.lights.value[i].set(q.x,q.y,q.z,(.46*power+.35*arc)*reveal);
 }
 for(const {follower,coil,peak} of valves){
  const amount=lift(angle/2-peak);
  follower.position.y=-amount;coil.scale.y=1-amount/springSize;
 }
 return rpm;
}
// Compute a tight perspective fit from support points of each subassembly.
// The running envelope is frozen so individual crank throws cannot bob the camera.
function supportPoints(){
 const dirs=[];
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z)dirs.push(v(x,y,z));
 for(const p of pieces){
  if(p.name==='Timing belt tooth'||p.name==='Belt index'){p.bound=[];continue}
  const points=p.g.attributes.position,n=points.count,pt=v();
  const best=dirs.map(()=>-Infinity);p.bound=dirs.map(()=>v());
  for(let j=0;j<n;j++){
   pt.fromBufferAttribute(points,j);
   for(let k=0;k<dirs.length;k++){
    const d=pt.dot(dirs[k]);
    if(d>best[k]){p.bound[k].copy(pt);best[k]=d}
   }
  }
 }
}
function envelope(output){
 let n=0;
 for(const p of pieces)for(const o of p.instances)for(const pt of p.bound){
  if(!output[n])output[n]=v();output[n++].copy(pt).applyMatrix4(o.matrixWorld);
 }
 return output;
}
positionParts(7);operate(0);sync();supportPoints();
const settled=envelope([]),changing=[],look=v();
// Time, azimuth, elevation, focal excursion, detail focus, framing height.
const shots=[
 [-2.5,386,18,0,0,1.45,0,5.6],
 [0,398,23,0,0,1.45,0,5.6],
 [3,411,25,0,0,1.45,0,5.6],
 [6.55,406,18,0,0,1.45,0,5.6],
 [9.5,420,12,0,0,1.45,0,5.6],
 [13.2,439,6,.09,.61,1.53,.23,5.55],
 [15.6,448,3,.62,.81,1.5,1.05,4.96],
 [18.4,456,-9,1,.88,1.57,1.17,3.94],
 [20.87,470,-23,1,1.21,2.23,-.182,2.58],
 [22.9,480,-9,.77,1.04,2.14,-1.18,3.37],
 [25.1,491,12,0,0,1.45,0,5.6],
 [28,539,31,0,0,1.45,0,5.6],
 [31,587,15,0,0,1.45,0,5.6],
 [33.7,611,9,0,0,1.45,0,5.6],
 [36.2,626,2,.48,-.78,1.309,-.667,4.85],
 [38.96,639,-6,1,-.79,1.074,.25,3.9],
 [41.26,655,7,.54,-.75,1.6,1.18,4.97],
 [43.84,682,17,0,0,1.45,0,5.6],
 [46.06,711,11,.34,0,1.432,2.86,5.67],
 [48.55,735,16,0,0,1.45,0,5.6],
 [51.5,746,18,0,0,1.45,0,5.6],
 [54,758,23,0,0,1.45,0,5.6],
 [57,771,25,0,0,1.45,0,5.6]
];
function interpolate(t){
 let j=1;while(j<shots.length-2 && shots[j+1][0]<t)j++;
 const a=shots[j-1],b=shots[j],c=shots[j+1],d=shots[j+2],h=c[0]-b[0],q=(t-b[0])/h;
 return b.map((u,i)=>{
  const m=(c[i]-a[i])/(c[0]-a[0]),n=(d[i]-u)/(d[0]-b[0]);
  if(i===3&&b[i]===c[i])return u;
  return lerp(u,c[i],ease(q))+q*(1-q)*h*((1-q)*m-q*n);
 });
}
function compose(t,ex,pose){
 const [,a,b,k,tx,ty,tz,frame]=interpolate(t),az=pose?pose.az:a*D,el=pose?pose.el:b*D,amount=pose?0:clamp(k);
 const out=v(sin(az)*cos(el),sin(el),cos(az)*cos(el)),horiz=v(cos(az),0,-sin(az)),vert=v().crossVectors(out,horiz);
 camera.fov=lerp(29,32,amount);
 camera.updateProjectionMatrix();
 const tan=Math.tan(camera.fov*D*.5),sx=tan*camera.aspect*(.869-.042*ex),sy=tan*(.844-.054*ex);
 let r=-1e5,l=r,u=r,d=r;
 const samples=t>=6.53&&t<49?settled:envelope(changing);
 for(const pt of samples){
  const w=out.dot(pt),x=horiz.dot(pt)/sx,y=vert.dot(pt)/sy;
  r=max(r,w+x);l=max(l,w-x);u=max(u,w+y);d=max(d,w-y);
 }
 const along=(1.48+ex*1.73)*out.y;
 const dist=max((r+l)/2,(u+d)/2)-along;
 look.copy(horiz).multiplyScalar((r-l)*.5*sx).addScaledVector(vert,(u-d)*.5*sy).addScaledVector(out,along);
 look.addScaledVector(vert,-.017*dist*tan);
 const framing=frame*max(1,1.02/camera.aspect);
 const close=framing/(tan*2);
 look.lerp(v(tx,ty,tz),amount);
 camera.position.copy(look).addScaledVector(out,lerp(dist,close,amount)/(pose?pose.zoom:1));
 camera.lookAt(look);
}
// Sample the framing envelope once per aspect ratio. A cyclic cubic spline
// blends changes of silhouette (for example the last stack seating) without
// introducing latency, accumulated smoothing error or a join at the loop.
const trackRate=7,trackCount=cycleLength*trackRate;
const rail=[],control=[];
let trackAspect=0;
function spread(t){return 1-smooth(.2,6.49,t)+smooth(49.19,52.94,t)}
function planRail(){
 trackAspect=camera.aspect;operate(0);
 for(let i=0;i<trackCount;i++){
  const t=i/trackRate,ex=spread(t);
  if(t<6.53||t>=49){
   stage.position.y=ex*1.61;
   positionParts(t);tree.updateMatrixWorld(true);
  }
  compose(t,ex);
  rail[i]=[...camera.position.toArray(),...look.toArray(),camera.fov];
 }
 const weights=[1,6,15,20,15,6,1];
 for(let i=0;i<trackCount;i++){
  control[i]=rail[i].map((_,j)=>{
   let q=0;for(let k=0;k<7;k++)q+=weights[k]*rail[mod(i+k-3,trackCount)][j];
   return q/64;
  });
 }
}
const trackSample=new Float64Array(7);
function view(t){
 if(trackAspect!==camera.aspect)planRail();
 const u=t*trackRate,i=Math.floor(u),a=u-i,b=1-a;
 const weights=[b*b*b,(4-6*a*a+3*a*a*a),(4-6*b*b+3*b*b*b),a*a*a];
 trackSample.fill(0);
 for(let j=0;j<4;j++){
  const q=control[mod(i+j-1,trackCount)];
  for(let k=0;k<7;k++)trackSample[k]+=q[k]*weights[j]/6;
 }
 camera.position.fromArray(trackSample);look.fromArray(trackSample,3);
 camera.fov=trackSample[6];camera.updateProjectionMatrix();camera.lookAt(look);
}

const keys={piston:/Forged piston/,rod:/Connecting rod/,crank:/Forged crankshaft/,valve:/poppet|Helical/,intake:/velocity stack|Inlet runners/,plug:/spark plug/};
const marked=surface.clone();
marked.onBeforeCompile=shader=>{
 materialMods(shader);
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(0.20,0.86,1.0),0.66);\n#include <opaque_fragment>');
};
marked.customProgramCacheKey=()=>'selected-component';
let previousPart='all';
function render(pose) {
 if(width!==film.clientWidth||height!==film.clientHeight) resize();
 const t=pose.time, tour=pose.tour, ex=tour?spread(t):pose.ex;
 if(tour && trackAspect!==camera.aspect)planRail();
 stage.position.y=ex*1.61;post.explode.value=ex;
 positionParts(t,tour?undefined:ex);
 const speed=operate(t,tour?null:pose);
 if(pose.part!==previousPart){
   const test=keys[pose.part];
   for(const p of pieces)p.mesh.material=test&&test.test(p.name)?marked:surface;
   previousPart=pose.part;
 }
 sync();
 if(tour)view(t);else compose(ex?0:7,ex,pose);
 renderFrame(look);
 return {rpm:speed,angle:tour?angleAt(t):pose.angle};
}
return { render, quality(q){quality=q;resize()} };
};
