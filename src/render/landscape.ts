import * as THREE from 'three';
import type {RoomDef} from '../data/rooms';

// Two independently moving cut-outs. All brush work is baked once on entry.
const inks:Record<string,string[]> = {
  vila:['#143e43','#328269','#9ab841','#ffb331','#d63d3a'],
  bosque:['#163448','#22786b','#8fc547','#ffc53e','#ef7046'],
  deserto:['#65364b','#be6547','#f3a440','#ffed96','#389598'],
  cidade:['#313055','#517a94','#8ec0aa','#ffd159','#db4b3e'],
  porao:['#231e38','#463052','#886054','#e6bb6a','#bb5735'],
  teatro:['#331a41','#812244','#d85649','#ffd068','#f9be89'],
  arquipelago:['#12344d','#247882','#5cd7bb','#ffe39c','#ee6b49'],
  espelhos:['#283666','#4679a7','#95e0ed','#fcfcff','#df91d4'],
  ferrovia:['#302637','#81483b','#b7784b','#ffcb55','#c14737'],
  arquivo:['#292341','#463c69','#907bc0','#efba56','#e08c72'],
  castelo:['#24243e','#394a67','#738ca4','#ebbd50','#c33932']
};
export class Landscape {
  readonly group=new THREE.Group();
  private layers:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>[]=[];
  private shade=new THREE.Mesh(new THREE.CircleGeometry(.49,24),new THREE.MeshBasicMaterial({color:0x321934,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  private time=0;
  constructor(room:RoomDef, lite:boolean, outdoor:boolean){
    this.shade.rotation.x=-Math.PI/2;
    this.shade.scale.y=.64;
    this.shade.visible=false;
    this.group.add(this.shade);
    const palette=inks[room.ground.includes('castelo')?'castelo':room.region];
    const [ink,mid,light,gold,red]=palette;
    let seed=397;
    for(const a of room.id) seed=(seed*31+a.charCodeAt(0))>>>0;
    const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const layer=(w:number,h:number,width:number,bottom:number,z:number,drift:number)=>{
      const canvas=document.createElement('canvas'),k=lite?.5:1;
      canvas.width=w*k; canvas.height=h*k;
      const ctx=canvas.getContext('2d')!;
      ctx.scale(k,k);ctx.lineJoin='round';ctx.lineCap='round';
      const map=new THREE.CanvasTexture(canvas);
      map.colorSpace=THREE.SRGBColorSpace;
      const height=width*h/w;
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      mesh.position.set(0,bottom+height/2,z);mesh.userData.drift=drift;
      this.layers.push(mesh);this.group.add(mesh);
      const poly=(color:string,pts:number[],outline='')=>{
        ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
        ctx.closePath();ctx.fillStyle=color;ctx.fill();
        if(outline){ctx.lineWidth=2;ctx.strokeStyle=outline;ctx.stroke()}
      };
      return {ctx,poly};
    };
    if(outdoor){
      const port=!!room.sea;
      const {ctx:c,poly}=layer(3072,512,port?56:40,port?-.52:-.42,port?-15:room.backdrop.z+.75,.13);
      c.globalAlpha=.86;
      for(let j=0;j<2;j++) for(let x=-100;x<3100;x+=115+rand()*132){
        const y=port?454-rand()*70:300-rand()*156+j*65;
        const col=port?['#91b6b9','#4b929d'][j]:[light,mid][j];
        poly(col,[x-240,512,x-96,y+40,x,y,x+93,y+18,x+220,512]);
        poly('#fff3bf42',[x-240,512,x-96,y+40,x,y,x-68,512]);
        if(!port && room.region!=='deserto'){
          for(let i=0;i<7;i++){
            const a=x-80+rand()*130,b=y+48+rand()*28;
            poly(col,[a-18,b,a,b-52-rand()*36,a+18,b]);
          }
        }
      }
      if(port){
        for(const x of [640,1090,1990,2420]){
          poly('#fff1cd',[x-20,474,x-10,358,x+10,358,x+20,474],ink);
          for(const y of [372,420])poly('#c3463b',[x-13,y,x+13,y,x+14,y+22,x-14,y+22]);
          poly('#ffdb76',[x-12,358,x-12,333,x+12,333,x+12,358],ink);
          poly('#b44039',[x-22,333,x,309,x+22,333],ink);
          poly('#355c6a',[x-62,485,x-25,451,x+22,449,x+65,485]);
        }
      }
    }
    if(room.region==='vila' && outdoor && !room.sea){
      const {ctx:c,poly}=layer(3072,256,36,3.29,-2.25,.035);
      for(let x=0;x<=3072;x+=512){
        c.strokeStyle='#492935';c.lineWidth=4;c.beginPath();c.moveTo(x,12);c.quadraticCurveTo(x+256,217,x+512,12);c.stroke();
        for(let i=0;i<10;i++){
          const t=(i+.5)/10;c.save();c.translate(x+t*512,12+410*t*(1-t));c.rotate(Math.atan(.8*(1-2*t)));
          poly([red,gold,'#297784','#fff2c8'][i%4],[-20,0,20,0,0,56],ink);
          poly('#fff5ca60',[-20,0,0,0,0,56]);poly('#fff2af',[-6,15,0,9,6,15,0,21]);c.restore();
        }
      }
    }
    // Frame the lower edge, keeping the centre of the walking surface clear.
    const {ctx:c,poly}=layer(3072,160,32,-.06,5.65,-.025);
    const flora=outdoor && !room.sea && !['espelhos','deserto'].includes(room.region);
    for(let x=-50;x<3150;x+=45+rand()*88){
      if(Math.abs(x-1536)<280)continue;
      const h=rand()*48+35;
      c.save();c.translate(x,145);c.scale(1,h/72);
      poly(ink,[-83,25,-48,-35,-19,-46,35,-31,81,22]);
      for(let i=-3;i<=3;i++){
        c.save();c.rotate(i*.38);const y=-42-rand()*56;
        poly(i%2?light:mid,[-5,0,-19,y*.59,0,y,17,y*.6,8,0],ink);
        poly('#13223360',[0,0,0,y,17,y*.6,8,0]);
        if(!flora)poly(gold,[-10,y*.69,0,y+4,0,y*.82]);
        c.restore();
      }
      if(flora){
        c.translate(20,-75);c.rotate(rand());
        for(let i=0;i<5;i++){c.rotate(2*Math.PI/5);poly(x%3<1?red:'#fff5ce',[-5,0,-11,-16,0,-24,10,-17,6,0],ink)}
        c.fillStyle=gold;c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
  }
  update(dt:number,x:number,hero:THREE.Vector3,floor:number):void {
    this.shade.visible=Number.isFinite(floor) && Math.abs(floor-hero.y)<3;
    this.shade.position.set(hero.x,floor+.024,hero.z);
    this.shade.material.opacity=.29/(1+Math.max(0,hero.y-floor));
    this.time+=dt;
    for(const m of this.layers){
      m.position.x=x*m.userData.drift;
      if(m.userData.drift===.035)m.rotation.z=Math.sin(this.time*1.6)*.004;
    }
  }
  dispose():void {
    for(const m of this.layers){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}
    this.shade.geometry.dispose();this.shade.material.dispose();
    this.group.removeFromParent();
  }
}
