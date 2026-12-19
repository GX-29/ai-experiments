/*
 * VENTO · orthographic cutaway for devices without WebGL 2.
 * Same bank offsets, firing phases, cam timing and slider-crank dimensions
 * as the three.js assembly. Shells and accessories are diagrammatic.
 */
(() => {
  'use strict';
  const { sin, cos, PI, sqrt, hypot, min, max, atan2 } = Math;
  const TURN = 2 * PI, DEG = PI / 180, BANK = PI / 6, PITCH = 1.18;
  const THROW = 0.47, ROD = 1.57, SEQUENCE = [0, 4, 2, 5, 1, 3];
  const steel = ['#52677c','#f5faff','#92a6ba','#42566c','#b7cad9'];
  const iron = ['#182839','#768ca1','#3b5068','#192736','#556c86'];
  const bronze = ['#74452c','#ffe3a3','#df9654','#7b3c24','#f0ad66'];
  const enamel = ['#752514','#ff9570','#dc4726','#762112','#c3472c'];
  const bright = ['#359aba','#dcfcff','#73deff','#137799','#78e4ff'];
  const black = '#081421';
  const clamp = (x, a, b) => max(a, min(x, b));
  const vec = (x, y, z) => [x, y, z];
  const bank = (s, x, y, z) => [0.866025404*x + 0.5*s*y, 0.866025404*y - 0.5*s*x, z];
  const offset = ([x,y,z], dz) => [x,y,z+dz];
  const smooth = (a,b,t) => {
    const u = clamp((t-a)/(b-a),0,1);
    return u*u*(3-2*u);
  };
  const lift = a => {
    const d = 0.055 + 0.222*cos(a) - 0.167;
    return d < -0.022 ? 0 : d > 0.022 ? d : (d+0.022)**2/0.088;
  };
  const dims = new WeakMap();
  // External tangents of the drive, with signed radii for the return rollers.
  const outside=bank(1,.409,3.43,.384), inside=bank(1,-.409,3.43,.384);
  const stations=[[0,0,.192],[.78,1.694,-.214],outside,inside,[0,2.117,-.265],
    [-inside[0],inside[1],.384],[-outside[0],outside[1],.384],[-.78,1.694,-.214]];
  const tangent=stations.map(([x,y,r],j)=>{
    const [a,b,s]=stations[(j+1)%stations.length];
    return atan2(b-y,a-x)+Math.asin((r-s)/hypot(a-x,b-y));
  });
  const belt=stations.flatMap(([x,y,r],j)=>{
    const start=tangent[(j+7)%8], d=Math.sign(r);
    const extent=((d*(tangent[j]-start)+TURN)%TURN)*d;
    return Array.from({length:13},(_,i)=>{
      const a=start+extent*i/12;
      return [x+r*sin(a),y-r*cos(a),4.015];
    });
  });
  belt.push(belt[0]);
  window.drawV12Diagram = function drawV12Diagram(canvas,state) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = min(window.devicePixelRatio || 1, 2, sqrt(2300000/(w*h)));
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    const c = canvas.getContext('2d');
    if (!c) return;
    if (pw !== canvas.width || ph !== canvas.height) {
      canvas.width = pw;
      canvas.height = ph;
    }
    c.save();
    c.setTransform(pw/w,0,0,ph/h,0,0);
    const { angle=0, az=0.72, el=0.36, zoom=1, cut=true, part='all' } = state;
    const ex = clamp(state.ex||0,0,1);
    const focused = part!=='all' && !!part;
    const sa = sin(az), ca = cos(az), se = sin(el), ce = cos(el);
    const bounds = [];
    // Use the same time-invariant envelope at every crank angle to prevent jitter.
    for (const s of [-1,1]) {
      for (const z of [-3.94,3.94]) {
        bounds.push(bank(s, s*(0.86+0.65*ex), 3.86+2.66*ex,z));
        bounds.push(bank(s, s*(0.90+0.60*ex), 0.8+ex,z));
        bounds.push(vec(s*(0.86+0.36*ex),4.47+3.03*ex,z));
      }
      // The separated timing wheels travel toward the viewer as well.
      bounds.push(bank(s,s*(.825+.876*ex),3.86+2.65*ex,4.11+ex));
      bounds.push(bank(s,s*(.825+.876*ex),3.02+2.65*ex,4.11+ex));
      for (const z of [-4.10-1.3*ex,4.35+ex]) {
        bounds.push(vec(s*1.08,-1.25-ex,z),vec(s*1.08,1.1-ex,z));
      }
    }
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    for (const [x,y,z] of bounds) {
      const u = x*ca - z*sa, v = (x*sa+z*ca)*se-y*ce;
      left=min(left,u); right=max(right,u); top=min(top,v); bottom=max(bottom,v);
    }
    const unit = min(w*0.915/(right-left), h*0.875/(bottom-top))*zoom;
    const cx = w/2 - unit*(left+right)/2, cy = h*0.49 - unit*(top+bottom)/2;
    const P = ([x,y,z]) => [cx+unit*(x*ca-z*sa),cy+unit*((x*sa+z*ca)*se-y*ce),
                           (x*sa+z*ca)*ce+y*se];
    const axis = [0,0,1], up = [0,1,0];
    let background = dims.get(canvas);
    if (!background || background.w!==w || background.h!==h || background.dpr!==dpr) {
      const g = c.createRadialGradient(w*0.48,h*0.48,0,w*0.5,h*0.5,hypot(w,h)*0.52);
      g.addColorStop(0,'#243b50'); g.addColorStop(0.7,'#112233'); g.addColorStop(1,'#0b1521');
      background = {w,h,dpr,g}; dims.set(canvas,background);
    }
    c.fillStyle=background.g; c.fillRect(0,0,w,h);
    c.save();
    c.translate(w/2,h*0.89); c.scale(1,0.15);
    const shadow=c.createRadialGradient(0,0,0,0,0,w*0.42);
    shadow.addColorStop(0,'#010914b0');shadow.addColorStop(1,'#01091400');
    c.fillStyle=shadow;c.fillRect(-w/2,-w/2,w,w);c.restore();
    c.lineJoin='round'; c.lineCap='round';
    const queue=[];
    function item(depth,id,draw) {
      queue.push([depth,id,draw]);
    }
    function path(points, fill, stroke, weight=0.014) {
      c.beginPath();
      for(let i=0;i<points.length;i++) {
        const [x,y] = points[i];
        if (i===0) c.moveTo(x,y); else c.lineTo(x,y);
      }
      if (fill) { c.closePath();c.fillStyle=fill;c.fill(); }
      if (stroke) { c.strokeStyle=stroke;c.lineWidth=max(0.64,unit*weight);c.stroke(); }
    }
    function line(a,b,col,thick) {path([a,b],null,col,thick);}
    function face(q,n,r,color,edge,width=0.013) {
      // A circular face projects to an ellipse with minor axis r |n · view|.
      const [x,y,z]=n;
      const u=x*ca-z*sa, v=(x*sa+z*ca)*se-y*ce, d=(x*sa+z*ca)*ce+y*se;
      c.beginPath();
      c.ellipse(q[0],q[1],unit*r, max(0.16,unit*r*Math.abs(d)),atan2(v,u)+PI/2,0,TURN);
      if (color) {c.fillStyle=color;c.fill();}
      if (edge) {c.lineWidth=max(0.58,unit*width); c.strokeStyle=edge;c.stroke();}
    }
    function gradient(a,b,colors) {
      const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
      for(let k=0;k<5;k++) g.addColorStop([0,.23,.46,.82,1][k],colors[k]);
      return g;
    }
    // Orthographic tangents, plus the two elliptical end faces of a turned part.
    function lathe(a,b,r,metal,topColor=null,baseRadius=r) {
      const start=P(a), end=P(b);
      const dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2];
      const f=hypot(dx,dy), m=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      if (m<1e-8) return;
      const normal=[(b[0]-a[0])/m,(b[1]-a[1])/m,(b[2]-a[2])/m];
      const u=f>1e-5?-dy/f:1, v=f>1e-5?dx/f:0;
      const side=(q,t)=>[q[0]+u*unit*t,q[1]+v*unit*t];
      const A=side(start,-baseRadius),B=side(start,baseRadius);
      const C=side(end,r),D=side(end,-r);
      const g=gradient(A,B,metal);
      face(dz>0?start:end,normal,dz>0?baseRadius:r,g,black);
      path([A,B,C,D],g);
      line(A,D,'#e9f6ff66',.009); line(B,C,black,.012);
      face(dz>0?end:start,normal,dz>0?r:baseRadius,topColor||metal[2],metal[1]);
    }
    function axle(q,r,length,metal) {
      lathe(offset(q,-length/2),offset(q,length/2),r,metal);
    }
    function fastener(q,r,metal) {
      face(q,axis,r,black,metal[1]); face(q,axis,r*.66,metal[2],metal[4]);
    }
    function light(q,r,intensity,hot) {
      const g=c.createRadialGradient(q[0],q[1],0,q[0],q[1],unit*r);
      g.addColorStop(0,hot?'#fff6b0':'#affaff');
      g.addColorStop(.35,hot?'#ff922dba':'#19dcff93');
      g.addColorStop(1,hot?'#fb481000':'#119fff00');
      const old=c.globalAlpha; c.globalAlpha*=intensity;c.fillStyle=g;
      c.fillRect(q[0]-unit*r,q[1]-unit*r,2*unit*r,2*unit*r);c.globalAlpha=old;
    }
    const mid = (a,b) => (P(a)[2]+P(b)[2])*0.5;
    const end = ca*ce>=0 ? 1 : -1;
    function wheel(origin,r,rotation,id,tone,holes=6) {
      item(P(origin)[2],id,active=>{
        const metal=active?bright:tone;
        axle(origin,r,.17,metal);
        const front=offset(origin,end*.088);
        const o=P(front);
        face(o,axis,r*.89,'#101e2b',metal[4],.025);
        face(o,axis,r*.77,metal[3],metal[2],.032);
        for(let i=0;i<holes;i++) {
          const a=rotation+i*TURN/holes;
          const q=P([front[0]+r*.555*sin(a),front[1]+r*.555*cos(a),front[2]]);
          face(q,axis,r*.114,black,metal[1],.009);
        }
        face(o,axis,r*.31,metal[0],metal[1],.024);fastener(o,r*.205,bronze);
      });
    }
    const shaftY=-ex;
    wheel([0,shaftY,-3.89-1.3*ex],1.025,-angle,'crank',steel,12);
    wheel([0,shaftY,4.24+ex],.467,-angle,'crank',iron);
    if(ex<.3) {
      for (const [x,y,r] of stations) {
        if(r<0) wheel([x,y,4.015],-r,angle*(-.192/r),'valve',iron,4);
      }
      item(P([0,1.8,4.015])[2],'belt',()=>{
        const old=c.globalAlpha;
        c.globalAlpha*=1-ex/.3;
        const points=belt.map(P);
        path(points,null,'#070f19',.093);
        path(points,null,'#899aab',.020);
        c.globalAlpha=old;
      });
    }
    for (let i=0;i<6;i++) {
      const z=(2.5-i)*PITCH, a=BANK-angle+SEQUENCE[i]*TURN/3;
      const dx=THROW*sin(a),dy=THROW*cos(a);
      const journal=[dx,shaftY+dy,z];
      item(P(journal)[2],'crank',active=>{
        axle(journal,.152,.59,active?bright:bronze);
      });
      for (const side of [-1,1]) {
        const webZ=z+side*.335, base=[0,shaftY,webZ];
        const pin=[dx,shaftY+dy,webZ], balance=[-dx*.83,shaftY-dy*.83,webZ];
        const terminal=i===0&&side===1 || i===5&&side===-1;
        const outer=offset(base,side*(terminal?(side===1?.92:.61):.255));
        item(mid(base,outer),'crank',active=>lathe(base,outer,.18,active?bright:steel));
        item(mid(balance,pin),'crank',active=>{
          const m=active?bright:iron;
          lathe(balance,pin,.216,m,null,.285);
          axle(balance,.31,.14,m);axle(pin,.212,.142,m);
          fastener(P(offset(pin,.076*end)),.105,bronze);
          face(P(offset(balance,.074*end)),axis,.213,m[0],m[4]);
        });
      }
      for (const s of [1,-1]) {
        const zz=z+s*.123, Y=bank(s,0,1,0);
        const phase=(SEQUENCE[i]*120+(s===1?0:420))*DEG;
        const theta=angle-phase, x=-THROW*sin(theta), y=THROW*cos(theta);
        const wrist=y+sqrt(ROD*ROD-x*x), pinY=wrist+1.45*ex;
        const b=(u,v,t=0)=>bank(s,u,v,zz+t);
        const foot=b(x+s*ex*.25,y+.73*ex), head=b(s*ex*.25,wrist+.73*ex);
        item(mid(foot,head),'rod',active=>{
          const p=P(foot),q=P(head),m=active?bright:steel;
          line(p,q,black,.229); line(p,q,m[1],.175);line(p,q,m[2],.142);line(p,q,m[3],.079);
          axle(foot,.225,.173,m);fastener(P(offset(foot,end*.09)),.142,bronze);
          axle(head,.119,.137,m);
        });
        const px=s*.191*ex, piston=b(px,pinY);
        const cyl=(a,d,r,mat,cap)=>lathe(b(px,pinY+a),b(px,pinY+d),r,mat,cap);
        // When an internal component is selected, ghost the cylinder sleeve.
        const opened=cut || ex>.01 || (focused && part!=='intake');
        if (opened) {
          item(P(piston)[2]+.11,'piston',active=>{
            const m=active?bright:steel;
            cyl(-.24,.344,.483,m,m[2]);
            const sign = Y[0]*sa*ce+Y[1]*se>0;
            for (const dy of [.138,.218,.278]) {
              face(P(b(px,pinY+dy)),Y,.487,null,black,.034);
              face(P(b(px,pinY+dy+.012)),Y,.487,null,m[1],.010);
            }
            if(sign) {
              face(P(b(px,pinY+.348)),Y,.481,m[2],m[1]);
              face(P(b(px,pinY+.349)),Y,.365,m[0],m[4]);
            }
            fastener(P(offset(piston,end*.463)),.114,active?bright:bronze);
          });
          if (ex<.96) {
            item(P(piston)[2]+.19,'sleeve',()=>{
              const alpha=c.globalAlpha;
              c.globalAlpha*=.42*(1-ex);
              for (const u of [-.516,.516]) line(P(b(u,.92)),P(b(u,2.467)),'#a3d3f1',.016);
              face(P(b(0,2.467)),Y,.516,null,'#caecff',.024);
              face(P(b(0,.92)),Y,.516,null,'#6d8da9',.016);c.globalAlpha=alpha;
            });
          }
          if(ex<.12) {
            const deg=((theta/DEG)%720+720)%720, dt=deg>690?deg-720:deg;
            const flame=smooth(-8,4,dt)*(1-smooth(12,114,dt));
            const air=smooth(360,410,dt)*(1-smooth(533,676,dt));
            const space=2.47-wrist-.354;
            if(flame+air>.005) {
              const center=b(0,2.47-space*.51);
              item(P(center)[2]+.23,'flash',()=>{
                light(P(center),.47+space*.39,flame+.43*air,flame>air);
                if(flame>.25) light(P(b(0,2.43)),.22,flame,true);
              });
            }
          }
        } else {
          item(P(b(0,1.76))[2],'casing',()=>{
            lathe(b(0,.88),b(0,2.465),.574,iron);
            for (const rim of [1.03,2.2,2.397])face(P(b(0,rim)),Y,.58,null,steel[2],.052);
          });
        }
        // Two cam followers with a 2:1 drive and a centered spark plug.
        const stub=s*.548*ex, shift=2.491*ex;
        if(opened) {
          const q=b(stub,2.69+shift);
          item(P(q)[2]+.05,'plug',active=>{
            const m=active?bright:bronze;
            lathe(b(stub,2.42+shift),b(stub,2.93+shift),.072,active?bright:steel);
            lathe(b(stub,2.52+shift),b(stub,2.63+shift),.092,m);
            for (const t of [2.71,2.77,2.83]) face(P(b(stub,t+shift)),Y,.077,null,m[1],.029);
            if(active)light(P(q),.48,.57,false);
          });
        }
        for (const side of [-s,s]) {
          const open=lift((theta-(side===s?250:470)*DEG)*.5);
          const v=b(side*.215+(s*.695+side*.181)*ex,2.506-open+2.449*ex);
          const u=b(side*.409+(s*.695+side*.181)*ex,3.27-open+2.449*ex);
          if(opened) item(mid(v,u),'valve',active=>{
            const m=active?bright:side===s?bronze:steel;
            lathe(v,u,.038,m);
            face(P(v),Y,.154,m[1],m[0],.031);
            for (let j=0;j<6;j++) {
              const k=.47+j*.087;
              const loc=v.map((value,index)=>value+(u[index]-value)*k);
              face(P(loc),Y,.096,null,m[2],.03);
            }
            face(P(u),Y,.14,m[2],m[1]);
          });
          const cam=b(side*.409+(s*.695+side*.181)*ex,3.43+2.65*ex);
          if (opened) item(P(cam)[2],'valve',active=>{
            axle(cam,.083,PITCH,active?bright:iron);
            axle(cam,.17,.19,active?bright:steel);
          });
          if (i===0) wheel(offset(cam,4.015-zz+ex),.378,-angle*.5,'valve',bronze,5);
        }
        if (!opened) {
          // Extruded aluminium head and red valve cover, partitioned by bay.
          const edge=PITCH*.5;
          for (const [low,high,m] of [[2.4,3.12,iron],[3.12,3.77,enamel]]) {
            const outer=s*.757;
            const pts=[b(outer,low,-edge),b(outer,low,edge),b(outer,high,edge),b(outer,high,-edge)].map(P);
            const cap=[b(-outer,high,-edge),b(-outer,high,edge)].map(P);
            item(P(b(outer,(low+high)*.5))[2],'casing',()=>{
              path(pts,gradient(pts[0],pts[3],m),m[3],.008);
              if (low<3) {
                const p=P(b(outer,low+.09)),q=P(b(outer,high-.09));
                line(p,q,m[3],.15);line(p,q,m[2],.07);
              }
            });
            item(P(b(0,high))[2],'casing',()=>{
              path([...cap,pts[2],pts[3]],m[2],m[3],.01);
              for (const dx of [-.46,-.32,.32,.46]) {
                line(P(b(dx,high,-edge)),P(b(dx,high,edge)),steel[1],.029);
              }
            });
          }
        }
        // Rigid longitudinal head sections are split for depth ordering.
        for (const height of opened?[2.48]:[2.48,3.115,3.58]) {
          const x=s*(opened?(.59+.52*ex):.76), yy=height+2.33*ex;
          const a=b(x,yy,-PITCH*.5), d=b(x,yy,PITCH*.5);
          item(mid(a,d),'casing',()=>{
            const q=P(a), r=P(d);
            const m=height>3?enamel:iron;
            line(q,r,m[3],opened?.084:.136);line(q,r,m[2],opened?.053:.087);
            line(q,r,m[1],opened?.017:.028);
            fastener(P(b(x,yy)),opened?.038:.071,steel);
          });
        }
        const iv=(u,y)=>vec(s*(u+ex*.39),y+ex*3.02,zz);
        item(P(iv(.51,3.46))[2],'intake',active=>{
          const m=active?bright:steel;
          lathe(iv(.831,2.685),iv(.45,3.18),.196,m);
          lathe(iv(.45,3.14),iv(.45,3.99),.232,m);
          lathe(iv(.45,3.58),iv(.45,3.86),.265,active?bright:iron);
          face(P(iv(.45,3.73)),up,.269,null,bronze[2],.049);
          lathe(iv(.45,3.93),iv(.45,4.4),.376,m,m[0],.235);
          const lip=P(iv(.45,4.4));
          if (se>=0) {
            face(lip,up,.341,black,m[1],.033);
            face(lip,up,.282,null,m[0],.041);
          }
        });
      }
    }
    queue.sort((a,b)=>a[0]-b[0]);
    for(const [,id,draw] of queue) {
      const active=part===id;
      c.globalAlpha=focused && !active ? .43 : 1;
      draw(active);
    }
    c.restore();
  };
})();
