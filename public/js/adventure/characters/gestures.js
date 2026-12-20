/* Joint poses in the character's local frame. y is up, z is forward.
 * Each gesture is sampled at normalized time u; it owns no clock, timer,
 * listener or asset. Setting weight to zero returns to the neutral pose.
 */
(function (J) {
'use strict';
const names = [
 ['Wait','Esperar',3.2],['Check the time','Mirar el reloj',2.25],
 ['Think','Pensar',2.7],['Point left','Señalar a la izquierda',1.8],
 ['Point right','Señalar a la derecha',1.8],['Point up','Señalar arriba',1.9],
 ['Point at you','Señalar al usuario',1.8],['Celebrate','Celebrar',2.15],
 ['Wonder','Mostrar duda',2.4],['Type','Escribir',2.9],
 ['Read','Leer',3.1],['Use a magnifier','Usar una lupa',2.8],
 ['Drink coffee','Tomar café',3.4],['Fold arms','Cruzar los brazos',3.2],
 ['Wave','Saludar',2.15],['Walk','Caminar',2.4],
 ['Run','Correr',1.85],['Plant a seed','Plantar la semilla',3.2],
 ['Water the tree','Regar',3],['Look at the tree','Observar el árbol',3.3],
 ['Study a map','Consultar el mapa',3.4],['Take out a folder','Sacar documentos',2.7],
 ['Hand over a folder','Entregar documentos',2.15],['Receive a folder','Recibir documentos',2.2],
 ['Thumbs up','Pulgar arriba',1.9],['Adjust the visor','Acomodarse los lentes',2.1],
 ['Use binoculars','Usar binoculares',3],['Pet the dog','Acariciar al perro',3],
 ['Wait impatiently','Esperar con impaciencia',3.6],['Dance','Bailar',2.6]
];
J.gestures=Object.freeze(names.map((n,i)=>Object.freeze({
 id:String(i+1).padStart(2,'0'),en:n[0],es:n[1],duration:n[2],
 enter:.17,exit:.83,interruptible:true
})));
const clip=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clip(x);return x*x*(3-2*x)};
const sin=Math.sin, pi=Math.PI;
J.gestureWeight=u=>smooth(u/.17)*smooth((1-u)/.17);
J.sampleGesture=function(id,u,weight,front=true,riding=false){
 id=String(id||'01').padStart(2,'0');
 u=clip(Number.isFinite(u)?u:.5);
 const w=clip(Number.isFinite(weight)?weight:1)*J.gestureWeight(u);
 // A small wind-up anticipates large movements, while the shoulders
 // stay attached to the spine even when the hands carry an object.
 const beat=sin(u*2*pi), double=sin(u*4*pi), peak=sin(pi*u), snap=sin(6*pi*u);
 const p={id,u,w,headYaw:0,headRoll:0,headPitch:0,spine:0,roll:0,
   dy:0,dx:0,step:0,run:0,foot:0,
   arms:{},prop:'',hand:1,propAlpha:1,screen:front?-1:1};
 const left=front?1:-1,right=-left,arm=(k,e,r)=>{p.arms[k]={e,r}};
 const hold=(k,x,y,z,elbow=40,elbowY=135)=>arm(k,[k*elbow,elbowY,15],[x,y,z]);
 const both=(x,y,z)=>{for(const k of [-1,1])hold(k,k*x,y,z)};
 switch(id){
  case '01':p.headYaw=6*beat;p.headPitch=1.8*double;p.dy=1.2*double;break;
  case '02':
    hold(1,-4,154,39,42,131);hold(-1,-12,159,43,42,127);
    p.headPitch=14+2*double;p.headRoll=-7;p.prop='watch';break;
  case '03':
    hold(1,11,187,37,43,149);hold(-1,19,141,30);
    p.headRoll=-10;p.headPitch=2;p.headYaw=13*beat;p.prop='idea';break;
  case '04':case '05':{
    const k=id==='04'?left:right;
    arm(k,[k*60,171,6],[k*(95+3*double),176+2*beat,12]);
    p.headYaw=34*k;p.roll=-3*k;p.hand=k;p.prop='point';break;
  }
  case '06':
    arm(right,[right*55,191,17],[right*59,227+3*double,19]);
    p.hand=right;p.prop='up';p.headPitch=-13;p.headYaw=17*right;break;
  case '07':
    arm(1,[34,155,32],[20,159,68]);p.prop='you';p.headPitch=4;p.roll=2;break;
  case '08':
    for(const k of [-1,1])arm(k,[k*56,189,15],[k*60,224+5*snap,20]);
    p.dy=24*Math.pow(Math.max(0,sin((u-.16)*pi*3.1)),1.8)-5*double;
    p.headPitch=-9;p.headRoll=6*double;p.prop='stars';break;
  case '09':
    for(const k of [-1,1])arm(k,[k*43,139,9],[k*69,162+3*k*beat,21]);
    p.headRoll=10*beat;p.headPitch=3;p.headYaw=8*double;p.prop='wonder';break;
  case '10':
    for(const k of [-1,1])hold(k,k*17+5*beat,139+k*4*sin(u*pi*16),54,40,133);
    p.prop='keyboard';p.headPitch=10;p.headYaw=6*beat;break;
  case '11':
    both(21,148,49);p.headPitch=12;p.headYaw=4*snap;p.prop='read';break;
  case '12':
    hold(right,right*(46+9*beat),181+5*double,40,51,149);
    p.headYaw=12*right+5*beat;p.headRoll=5*right;p.hand=right;p.prop='loupe';break;
  case '13':{
    const sip=smooth((u-.18)/.21)*smooth((.8-u)/.20);
    hold(right,right*(43-23*sip),141+35*sip,45+7*sip,47,141+6*sip);
    p.headPitch=3-sip*8;p.hand=right;p.prop='coffee';p.sip=sip;break;
  }
  case '14':
    for(let k of [-1,1])arm(k,[k*37,134,13],[-k*18,144+4*k,26]);
    p.headYaw=7*beat;p.roll=-1.5;break;
  case '15':
    arm(right,[right*60,165,11],[right*(61+12*snap),199-5*Math.abs(snap),16]);
    p.headRoll=5*right;p.prop='wave';p.hand=right;break;
  case '16':case '17':{
    const run=Number(id==='17'),stride=sin(u*pi*(run?8:6));
    p.step=stride;p.run=run;p.dy=Math.abs(stride)*(run?9:3);
    p.spine=run?12:3;p.headPitch=-p.spine*.45;
    for(const k of [-1,1]){
     arm(k,[k*35,137,-19*k*stride],[k*35,run?146:112,(run?29:4)-k*stride*(run?28:25)]);
    }
    break;
  }
  case '18':
    p.dy=-36;p.spine=24;p.headPitch=14;
    arm(right,[right*47,134,15],[right*53,100,34]);
    hold(left,left*28,129,33);p.prop='seed';p.hand=right;break;
  case '19':
    hold(right,right*73,138,33,59,148);hold(left,-left*17,140,35);
    p.headPitch=13;p.spine=7;p.hand=right;p.prop='water';break;
  case '20':
    p.headPitch=-19+4*beat;p.headYaw=15*beat;
    for(const k of [-1,1])arm(k,[k*50,143,0],[k*33,126,9]);
    break;
  case '21':
    both(35,145+3*beat,43);p.headPitch=12;p.headYaw=10*beat;
    p.prop='map';break;
  case '22':{
    const pull=smooth((u-.17)/.45);
    arm(right,[right*48,132+7*pull,2],[right*(50+11*pull),108+55*pull,-19+47*pull]);
    p.prop='folder';p.hand=right;p.headPitch=12-9*pull;p.headYaw=18*right;
    p.propAlpha=smooth((u-.21)/.22);break;
  }
  case '23':case '24':{
    const pass=id==='23'?smooth((u-.15)/.60):1-smooth((u-.19)/.6);
    hold(right,right*(28+53*pass),144+8*pass,42-17*pass,43+11*pass,133+13*pass);
    p.headYaw=24*right*pass;p.hand=right;p.prop='folder';p.propAlpha=1-smooth((pass-.81)/.19);
    break;
  }
  case '25':
    hold(right,right*54,170+2*double,42,49,138);p.headPitch=5*double;p.prop='thumb';p.hand=right;break;
  case '26':
    hold(right,right*39,199+5*double,35,53,167);p.headPitch=6+3*double;p.prop='visor';p.hand=right;break;
  case '27':
    both(32,196,51);p.headPitch=-4;p.headYaw=12*beat;p.prop='binoculars';break;
  case '28':
    p.spine=14;p.dy=-34;p.headPitch=20;
    arm(right,[right*52,137,12],[right*(73+4*snap),107+5*double,20]);
    p.headYaw=17*right;p.hand=right;p.prop='pet';break;
  case '29':
    for(let k of [-1,1])arm(k,[k*45,140,0],[k*34,122,17]);
    p.foot=Math.max(0,sin(u*pi*12))*8;p.headYaw=23*beat;p.headRoll=3*double;p.dx=3*beat;break;
  case '30':
    p.step=.6*snap;p.roll=9*double;p.headRoll=-12*double;p.headYaw=14*beat;
    p.dx=11*double;p.dy=9*Math.abs(snap);p.foot=4*Math.abs(snap);
    for(let k of [-1,1])arm(k,[k*60,166+16*double*k,8],[k*67,184+k*25*double,20]);
    p.prop='dance';break;
 }
 // Looking from behind calls for a different grip. Keep the extra object
 // in silhouette, rather than painting it over the back of the helmet.
 if(!front){
   switch(id){
    case '02':
     p.arms={};arm(-1,[-50,145,4],[-65,161,4]);p.hand=-1;p.sideHold=true;p.headYaw=-58;break;
    case '07':
     arm(1,[48,154,-21],[57,172,-49]);p.headYaw=-124;break;
    case '10':case '11':case '21':
     p.arms={};arm(-1,[-49,143,0],[-68,154+3*beat,-16]);p.hand=-1;p.sideHold=true;
     p.headYaw=-80+8*beat;break;
    case '13':
     arm(1,[55,144,6],[63-13*p.sip,144+37*p.sip,8]);p.headYaw=98;break;
    case '26':
     arm(1,[59,173,12],[44,197+4*double,12]);p.headYaw=49;break;
    case '27':
     p.arms={};arm(1,[55,171,13],[58,194,12]);p.hand=1;p.sideHold=true;p.headYaw=82+10*beat;break;
   }
 }
 if(riding){p.dy*=.2;p.step=0;p.roll*=.45;p.spine=0;p.dx=0;p.foot=0}
 return p;
};
})(window.JT);
