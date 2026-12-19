// Geometry tests in Node. Uses real Three.js math and a stand-in for the GPU.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const T=require('./three.min.js');
const source=file=>readFileSync(path.join(__dirname,file),'utf8');
const canvas={clientWidth:875,clientHeight:500,getContext:()=>({})};
let renders=0,highlighted=false;
class Renderer {
 constructor(){this.capabilities={maxTextureSize:4096};this.shadowMap={}}
 setClearColor(){}
 setSize(w,h){assert(w>0&&h>0)}
 setRenderTarget(){}
 render(scene,cam){
   if(!cam.isPerspectiveCamera)return;
   assert(cam.position.toArray().every(Number.isFinite));
   renders++;
   for(const m of scene.children)if(m.isInstancedMesh){
     assert(m.instanceMatrix.array.every(Number.isFinite),m.name);
     if(m.material.customProgramCacheKey()==='selected-component')highlighted=true;
   }
 }
}
const mock={...T,WebGLRenderer:Renderer,PMREMGenerator:class{fromEquirectangular(){return {texture:null}}dispose(){}}};
const host={};
const instrumented=source('machine.js').replace('return { render, quality(', 'return { mechanisms, render, quality(');
Function('window','THREE','document','matchMedia','devicePixelRatio',instrumented)(
 host,mock,{getElementById:()=>canvas},()=>({matches:false}),1);
const engine=host.makeVento();
const pose={angle:0,az:.84,el:.35,zoom:1,ex:0,cut:true,part:'all',rpm:1800,tour:false,time:0};
test('the twelve firing events and the viewer have the same order',()=>{
 const marks=engine.mechanisms.map(({fire},i)=>[Math.round(fire*180/Math.PI),i+1]).sort((a,b)=>a[0]-b[0]);
 assert.deepEqual(marks.map(m=>m[0]),Array.from({length:12},(_,i)=>60*i));
 assert.deepEqual(marks.map(m=>m[1]),JSON.parse(source('viewer.js').match(/const order=(\[[^;]+\])/)[1]));
});
test('piston pin remains one rod length from the crankpin',()=>{
 for(let deg=0;deg<=720;deg+=5){
   engine.render({...pose,angle:deg*Math.PI/180});
   for(const {r,p} of engine.mechanisms){
     assert(Math.abs(Math.hypot(r.position.x,p.position.y-r.position.y)-1.57)<1e-8);
     assert(p.position.y>=1.09999&&p.position.y<=2.04001);
   }
 }
});
test('part selection, orbit and 54-second film keep finite transforms',()=>{
 for(const [w,h] of [[360,340],[1024,560]]){
  canvas.clientWidth=w;canvas.clientHeight=h;
  for(const part of ['rod','valve','intake','piston','plug','crank']){
   highlighted=false;engine.render({...pose,part,ex:1,az:-1.1});
   assert(highlighted,part);
  }
  for(let t=0;t<=54;t+=1.5){
    const result=engine.render({...pose,tour:true,time:t});
    assert(Number.isFinite(result.angle)&&result.rpm>=0);
  }
 }
 assert(renders>100);
});
