
"use strict";
const faces=[{"p":[[-0.181,0.768,0.1429],[0.181,0.768,0.1429],[0.2184,1.056,0.1805],[-0.2184,1.056,0.1805]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.181,0.768,0.1429],[0.2413,0.768,0.0743],[0.2912,1.056,0.0938],[0.2184,1.056,0.1805]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2413,0.768,0.0743],[0.2413,0.768,-0.0743],[0.2912,1.056,-0.0938],[0.2912,1.056,0.0938]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2413,0.768,-0.0743],[0.1737,0.768,-0.1429],[0.2097,1.056,-0.1805],[0.2912,1.056,-0.0938]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.1737,0.768,-0.1429],[-0.1737,0.768,-0.1429],[-0.2097,1.056,-0.1805],[0.2097,1.056,-0.1805]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.1737,0.768,-0.1429],[-0.2413,0.768,-0.0743],[-0.2912,1.056,-0.0938],[-0.2097,1.056,-0.1805]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2413,0.768,-0.0743],[-0.2413,0.768,0.0743],[-0.2912,1.056,0.0938],[-0.2912,1.056,-0.0938]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2413,0.768,0.0743],[-0.181,0.768,0.1429],[-0.2184,1.056,0.1805],[-0.2912,1.056,0.0938]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2184,1.056,0.1805],[0.2184,1.056,0.1805],[0.1934,1.336,0.1053],[-0.1934,1.336,0.1053]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2184,1.056,0.1805],[0.2912,1.056,0.0938],[0.2579,1.336,0.0547],[0.1934,1.336,0.1053]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2912,1.056,0.0938],[0.2912,1.056,-0.0938],[0.2579,1.336,-0.0547],[0.2579,1.336,0.0547]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2912,1.056,-0.0938],[0.2097,1.056,-0.1805],[0.1857,1.336,-0.1053],[0.2579,1.336,-0.0547]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[0.2097,1.056,-0.1805],[-0.2097,1.056,-0.1805],[-0.1857,1.336,-0.1053],[0.1857,1.336,-0.1053]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2097,1.056,-0.1805],[-0.2912,1.056,-0.0938],[-0.2579,1.336,-0.0547],[-0.1857,1.336,-0.1053]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2912,1.056,-0.0938],[-0.2912,1.056,0.0938],[-0.2579,1.336,0.0547],[-0.2579,1.336,-0.0547]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.2912,1.056,0.0938],[-0.2184,1.056,0.1805],[-0.1934,1.336,0.1053],[-0.2579,1.336,0.0547]],"c":"#543680","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.181,0.768,0.1429],[0.181,0.768,0.1429],[0.2413,0.768,0.0743],[0.2413,0.768,-0.0743],[0.1737,0.768,-0.1429],[-0.1737,0.768,-0.1429],[-0.2413,0.768,-0.0743],[-0.2413,0.768,0.0743]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.1934,1.336,0.1053],[0.1934,1.336,0.1053],[0.2579,1.336,0.0547],[0.2579,1.336,-0.0547],[0.1857,1.336,-0.1053],[-0.1857,1.336,-0.1053],[-0.2579,1.336,-0.0547],[-0.2579,1.336,0.0547]],"c":"#7544a8","e":"#18162c","w":2.2,"g":"shirt"},{"p":[[-0.09,1.288,-0.016],[0.09,1.288,-0.016],[0.096,1.432,0.008],[-0.096,1.432,0.008]],"c":"#383347","e":"#18162c","w":1.7,"g":"neck"},{"p":[[0.09,1.288,-0.016],[0.12,1.3264,-0.016],[0.128,1.4589,0.008],[0.096,1.432,0.008]],"c":"#29263f","e":"#18162c","w":1.7,"g":"neck"},{"p":[[0.12,1.3264,-0.016],[0.12,1.4096,-0.016],[0.128,1.5171,0.008],[0.128,1.4589,0.008]],"c":"#684f97","e":"#18162c","w":1.7,"g":"neck"},{"p":[[0.12,1.4096,-0.016],[0.0864,1.448,-0.016],[0.0922,1.544,0.008],[0.128,1.5171,0.008]],"c":"#2b283e","e":"#18162c","w":1.7,"g":"neck"},{"p":[[0.0864,1.448,-0.016],[-0.0864,1.448,-0.016],[-0.0922,1.544,0.008],[0.0922,1.544,0.008]],"c":"#383347","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.0864,1.448,-0.016],[-0.12,1.4096,-0.016],[-0.128,1.5171,0.008],[-0.0922,1.544,0.008]],"c":"#29263f","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.12,1.4096,-0.016],[-0.12,1.3264,-0.016],[-0.128,1.4589,0.008],[-0.128,1.5171,0.008]],"c":"#684f97","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.12,1.3264,-0.016],[-0.09,1.288,-0.016],[-0.096,1.432,0.008],[-0.128,1.4589,0.008]],"c":"#2b283e","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.09,1.288,-0.016],[0.09,1.288,-0.016],[0.12,1.3264,-0.016],[0.12,1.4096,-0.016],[0.0864,1.448,-0.016],[-0.0864,1.448,-0.016],[-0.12,1.4096,-0.016],[-0.12,1.3264,-0.016]],"c":"#2b283e","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.096,1.432,0.008],[0.096,1.432,0.008],[0.128,1.4589,0.008],[0.128,1.5171,0.008],[0.0922,1.544,0.008],[-0.0922,1.544,0.008],[-0.128,1.5171,0.008],[-0.128,1.4589,0.008]],"c":"#383347","e":"#18162c","w":1.7,"g":"neck"},{"p":[[-0.204,1.32,-0.304],[0.204,1.32,-0.304],[0.258,1.352,-0.168],[-0.258,1.352,-0.168]],"c":"#242239","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.204,1.32,-0.304],[0.272,1.4314,-0.304],[0.344,1.4979,-0.168],[0.258,1.352,-0.168]],"c":"#39344f","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.272,1.4314,-0.304],[0.272,1.6726,-0.304],[0.344,1.8141,-0.168],[0.344,1.4979,-0.168]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.272,1.6726,-0.304],[0.1958,1.784,-0.304],[0.2477,1.96,-0.168],[0.344,1.8141,-0.168]],"c":"#bddf31","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.1958,1.784,-0.304],[-0.1958,1.784,-0.304],[-0.2477,1.96,-0.168],[0.2477,1.96,-0.168]],"c":"#d9ff75","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.1958,1.784,-0.304],[-0.272,1.6726,-0.304],[-0.344,1.8141,-0.168],[-0.2477,1.96,-0.168]],"c":"#b9e52e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.272,1.6726,-0.304],[-0.272,1.4314,-0.304],[-0.344,1.4979,-0.168],[-0.344,1.8141,-0.168]],"c":"#353149","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.272,1.4314,-0.304],[-0.204,1.32,-0.304],[-0.258,1.352,-0.168],[-0.344,1.4979,-0.168]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.258,1.352,-0.168],[0.258,1.352,-0.168],[0.252,1.376,0.104],[-0.252,1.376,0.104]],"c":"#242239","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.258,1.352,-0.168],[0.344,1.4979,-0.168],[0.336,1.5142,0.104],[0.252,1.376,0.104]],"c":"#39344f","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.344,1.4979,-0.168],[0.344,1.8141,-0.168],[0.336,1.8138,0.104],[0.336,1.5142,0.104]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.344,1.8141,-0.168],[0.2477,1.96,-0.168],[0.2419,1.952,0.104],[0.336,1.8138,0.104]],"c":"#bddf31","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.2477,1.96,-0.168],[-0.2477,1.96,-0.168],[-0.2419,1.952,0.104],[0.2419,1.952,0.104]],"c":"#d9ff75","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.2477,1.96,-0.168],[-0.344,1.8141,-0.168],[-0.336,1.8138,0.104],[-0.2419,1.952,0.104]],"c":"#b9e52e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.344,1.8141,-0.168],[-0.344,1.4979,-0.168],[-0.336,1.5142,0.104],[-0.336,1.8138,0.104]],"c":"#353149","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.344,1.4979,-0.168],[-0.258,1.352,-0.168],[-0.252,1.376,0.104],[-0.336,1.5142,0.104]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.252,1.376,0.104],[0.252,1.376,0.104],[0.186,1.376,0.272],[-0.186,1.376,0.272]],"c":"#242239","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.252,1.376,0.104],[0.336,1.5142,0.104],[0.248,1.4874,0.272],[0.186,1.376,0.272]],"c":"#39344f","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.336,1.5142,0.104],[0.336,1.8138,0.104],[0.248,1.7286,0.272],[0.248,1.4874,0.272]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.336,1.8138,0.104],[0.2419,1.952,0.104],[0.1786,1.84,0.272],[0.248,1.7286,0.272]],"c":"#bddf31","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[0.2419,1.952,0.104],[-0.2419,1.952,0.104],[-0.1786,1.84,0.272],[0.1786,1.84,0.272]],"c":"#d9ff75","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.2419,1.952,0.104],[-0.336,1.8138,0.104],[-0.248,1.7286,0.272],[-0.1786,1.84,0.272]],"c":"#b9e52e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.336,1.8138,0.104],[-0.336,1.5142,0.104],[-0.248,1.4874,0.272],[-0.248,1.7286,0.272]],"c":"#353149","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.336,1.5142,0.104],[-0.252,1.376,0.104],[-0.186,1.376,0.272],[-0.248,1.4874,0.272]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.204,1.32,-0.304],[0.204,1.32,-0.304],[0.272,1.4314,-0.304],[0.272,1.6726,-0.304],[0.1958,1.784,-0.304],[-0.1958,1.784,-0.304],[-0.272,1.6726,-0.304],[-0.272,1.4314,-0.304]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.186,1.376,0.272],[0.186,1.376,0.272],[0.248,1.4874,0.272],[0.248,1.7286,0.272],[0.1786,1.84,0.272],[-0.1786,1.84,0.272],[-0.248,1.7286,0.272],[-0.248,1.4874,0.272]],"c":"#242239","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.24,1.456,-0.312],[0.24,1.456,-0.312],[0.28,1.552,-0.312],[0.248,1.632,-0.312],[-0.248,1.632,-0.312],[-0.28,1.552,-0.312]],"c":"#29263e","e":"#18162c","w":2.1,"g":"helmet"},{"p":[[-0.248,1.632,-0.328],[0.248,1.632,-0.328],[0.192,1.776,-0.312],[-0.192,1.776,-0.312]],"c":"#ccfa35","e":"#18162c","w":1.8,"g":"helmet"},{"p":[[-0.184,1.76,-0.312],[0.184,1.76,-0.312],[0.16,1.784,-0.312],[-0.16,1.784,-0.312]],"c":"#eaff9c","e":null,"w":1.9,"g":"helmet"},{"p":[[-0.232,1.56,-0.32],[-0.184,1.608,-0.32],[-0.088,1.584,-0.32],[-0.176,1.544,-0.32]],"c":"#8753be","e":"#18162c","w":1.3,"g":"helmet"},{"p":[[0.232,1.56,-0.32],[0.184,1.608,-0.32],[0.088,1.584,-0.32],[0.176,1.544,-0.32]],"c":"#8753be","e":"#18162c","w":1.3,"g":"helmet"},{"p":[[-0.216,1.512,0.28],[0.216,1.512,0.28],[0.248,1.664,0.28],[-0.248,1.664,0.28]],"c":"#29263e","e":"#18162c","w":2,"g":"helmet"},{"p":[[-0.184,1.632,0.288],[-0.048,1.608,0.288],[-0.056,1.648,0.288],[-0.184,1.664,0.288]],"c":"#fffaf5","e":"#18162c","w":1,"g":"helmet"},{"p":[[0.048,1.608,0.288],[0.184,1.632,0.288],[0.184,1.664,0.288],[0.056,1.648,0.288]],"c":"#fffaf5","e":"#18162c","w":1,"g":"helmet"},{"p":[[-0.144,1.88,-0.104],[-0.312,1.784,-0.176],[-0.336,2.216,-0.064]],"c":"#302b49","e":"#ccfa35","w":2.1,"g":"helmet"},{"p":[[-0.144,1.88,0.032],[-0.312,1.784,-0.016],[-0.336,2.216,0.008]],"c":"#35314e","e":"#afdb30","w":1.9,"g":"helmet"},{"p":[[-0.144,1.88,-0.104],[-0.144,1.88,0.032],[-0.336,2.216,0.008],[-0.336,2.216,-0.064]],"c":"#ccfa35","e":"#18162c","w":1.5,"g":"helmet"},{"p":[[-0.312,1.784,-0.176],[-0.312,1.784,-0.016],[-0.336,2.216,0.008],[-0.336,2.216,-0.064]],"c":"#7ba72a","e":"#18162c","w":1.6,"g":"helmet"},{"p":[[-0.144,1.88,-0.104],[-0.312,1.784,-0.176],[-0.312,1.784,-0.016],[-0.144,1.88,0.032]],"c":"#27233d","e":"#18162c","w":1.5,"g":"helmet"},{"p":[[0.144,1.88,-0.104],[0.312,1.784,-0.176],[0.336,2.216,-0.064]],"c":"#302b49","e":"#ccfa35","w":2.1,"g":"helmet"},{"p":[[0.144,1.88,0.032],[0.312,1.784,-0.016],[0.336,2.216,0.008]],"c":"#35314e","e":"#afdb30","w":1.9,"g":"helmet"},{"p":[[0.144,1.88,-0.104],[0.144,1.88,0.032],[0.336,2.216,0.008],[0.336,2.216,-0.064]],"c":"#ccfa35","e":"#18162c","w":1.5,"g":"helmet"},{"p":[[0.312,1.784,-0.176],[0.312,1.784,-0.016],[0.336,2.216,0.008],[0.336,2.216,-0.064]],"c":"#7ba72a","e":"#18162c","w":1.6,"g":"helmet"},{"p":[[0.144,1.88,-0.104],[0.312,1.784,-0.176],[0.312,1.784,-0.016],[0.144,1.88,0.032]],"c":"#27233d","e":"#18162c","w":1.5,"g":"helmet"},{"p":[[-0.0634,1.376,-0.12],[-0.1181,1.2334,-0.1517],[-0.1709,1.2334,-0.1517],[-0.1267,1.376,-0.12]],"c":"#8753be","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[-0.1181,1.2334,-0.1517],[-0.1728,1.0866,-0.1843],[-0.2256,1.0866,-0.1843],[-0.1815,1.2334,-0.1517]],"c":"#8753be","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[-0.1728,1.0866,-0.1843],[-0.2134,0.944,-0.216],[-0.2662,0.944,-0.216],[-0.2362,1.0866,-0.1843]],"c":"#8753be","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[0.0634,1.376,-0.12],[0.1181,1.2334,-0.1517],[0.1709,1.2334,-0.1517],[0.1267,1.376,-0.12]],"c":"#b479f1","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[0.1181,1.2334,-0.1517],[0.1728,1.0866,-0.1843],[0.2256,1.0866,-0.1843],[0.1815,1.2334,-0.1517]],"c":"#b479f1","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[0.1728,1.0866,-0.1843],[0.2134,0.944,-0.216],[0.2662,0.944,-0.216],[0.2362,1.0866,-0.1843]],"c":"#b479f1","e":"#18162c","w":1.4,"g":"scarf"},{"p":[[-0.216,1.408,0.296],[0.216,1.408,0.296],[0.208,1.528,0.296],[-0.208,1.528,0.296]],"c":"#ffcb92","g":"helmet"},{"p":[[-0.192,1.648,0.312],[-0.048,1.616,0.312],[-0.056,1.664,0.312],[-0.192,1.696,0.312]],"c":"#fffcf3","g":"helmet"},{"p":[[0.048,1.616,0.312],[0.192,1.648,0.312],[0.192,1.696,0.312],[0.056,1.664,0.312]],"c":"#fffcf3","g":"helmet"},{"p":[[-0.104,1.456,0.312],[0.112,1.456,0.312],[0.144,1.512,0.312],[-0.136,1.512,0.312]],"c":"#251d33","g":"helmet"}];
const cv=document.querySelector('#movie'),c=cv.getContext('2d',{alpha:false}), W=960,H=570;
const palette={yellow:'#f8cf6b',lime:'#dbfc76',coral:'#ff826d',night:'#152332',steel:'#284350',teal:'#73e0cd',purple:'#794aba'};
const cut=[0,5.35,11.55,17.2,26,32], D=32;
const labels=['01 / RECEPCIÓN','02 / DEPÓSITO','03 / OPERACIONES COMERCIALES','04 / CÁMARA EN MANO','05 / EXTERIOR JOBTREE'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let t=0,running=!reduce.matches,snd=false,audio=null,last=null,lastScene=-1,lineCache='';
const $=id=>document.getElementById(id);
const clamp=(u)=>Math.min(1,Math.max(0,u)),ease=u=>(u=clamp(u))*u*(3-2*u);
const lerp=(a,b,u)=>a+(b-a)*u;
function rect(x,y,w,h,fill){drawTarget.fillStyle=fill;drawTarget.fillRect(x,y,w,h)}
function line(x,y,ex,ey,color='#fff',w=1){drawTarget.beginPath();drawTarget.moveTo(x,y);drawTarget.lineTo(ex,ey);drawTarget.strokeStyle=color;drawTarget.lineWidth=w;drawTarget.stroke()}
function poly(points,fill,stroke,width=1){drawTarget.beginPath();drawTarget.moveTo(...points[0]);for(const p of points.slice(1))drawTarget.lineTo(...p);drawTarget.closePath();if(fill){drawTarget.fillStyle=fill;drawTarget.fill()}if(stroke){drawTarget.strokeStyle=stroke;drawTarget.lineWidth=width;drawTarget.stroke()}}
function rr(x,y,w,h,r,col,stroke,l=1){drawTarget.beginPath();drawTarget.roundRect(x,y,w,h,r);if(col){drawTarget.fillStyle=col;drawTarget.fill()}if(stroke){drawTarget.strokeStyle=stroke;drawTarget.lineWidth=l;drawTarget.stroke()}}
function oval(x,y,rx,ry,color){drawTarget.beginPath();drawTarget.ellipse(x,y,rx,ry,0,0,Math.PI*2);drawTarget.fillStyle=color;drawTarget.fill()}
function txt(s,x,y,size=18,color='#f4f3db',weight=700,mono=false){drawTarget.font='700 '+size+'px JobTreeCanvas';drawTarget.fillStyle=color;drawTarget.fillText(s,x,y)}
function center(s,x,y,size,col,weight,mono){drawTarget.textAlign='center';txt(s,x,y,size,col,weight,mono);drawTarget.textAlign='left'}
function grad(x,y,u,v,a,b){let g=drawTarget.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function radial(x,y,r,a,b){let g=drawTarget.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function floor(h,main,top,van=480){rect(0,h,W,H-h,grad(0,h,0,H,top,main));for(let i=-7;i<=7;i++)line(van+i*30,h,van+i*150,H,'#a7b5b52b',1);for(let j=1;j<10;j++){let y=h+(H-h)*Math.pow(j/10,1.8);line(0,y,W,y,'#cadfd321',1)}}
function card(s,x,y,w,accent=palette.lime){rr(x,y,w,33,4,'#13242c','#73958f',1);rect(x+8,y+8,2,17,accent);txt(s,x+17,y+22,12,accent,750,true)}
function arch(x,y,w,h,glass){rr(x-6,y-6,w+12,h+10,3,'#111b28','#638c8e',2);rect(x,y,w,h,glass);line(x+w*.5,y,x+w*.5,y+h,'#69868a',3);line(x,y+h*.58,x+w,y+h*.58,'#619198',2);for(let j=0;j<2;j++)poly([[x+8+j*w*.5,y+7],[x+28+j*w*.5,y+7],[x+10+j*w*.5,y+h*.66]],'#a3f3ea22')}
function crate(x,y,s,num,color='#dc9b61'){poly([[x,y],[x+s,y],[x+s*.78,y-s*.24],[x-s*.22,y-s*.24]],'#ffd18e','#271e2c',2);poly([[x-s*.22,y-s*.24],[x,y],[x,y+s*.75],[x-s*.22,y+s*.48]],'#8d5a4b','#251c27',2);rr(x,y,s,s*.75,3,color,'#2b2730',2);rect(x+s*.43,y,s*.15,s*.75,'#f2cb8a');rr(x+s*.09,y+s*.18,s*.36,s*.36,2,'#fbecd1');center(num,x+s*.27,y+s*.44,s*.23,'#272434',900,true)}
function mug(x,y,s=1){drawTarget.save();drawTarget.translate(x,y);drawTarget.scale(s,s);drawTarget.beginPath();drawTarget.arc(29,18,13,-1.35,1.35);drawTarget.lineWidth=7;drawTarget.strokeStyle='#9bedbc';drawTarget.stroke();rr(-2,0,32,39,8,'#b4ffd2','#244b50',2);oval(14,2,14,4,'#203931');txt('B',6,28,20,'#295547',900);drawTarget.restore()}
function badge(x,y,s,ok=true,tilt=0){drawTarget.save();drawTarget.translate(x,y);drawTarget.rotate(tilt);rr(0,0,s,s*.66,5,ok?'#d5f58f':'#f38b73','#182b35',2);rect(s*.12,s*.12,s*.2,s*.22,'#324957');line(s*.39,s*.18,s*.86,s*.18,'#385372',2);line(s*.39,s*.28,s*.72,s*.28,'#385372',2);txt('BATÁN',s*.1,s*.55,s*.17,'#273746',900,true);drawTarget.restore()}
function dots(x,y,rad,phase,color=palette.teal){for(let i=0;i<28;i++){const ang=i*2.399,r=rad*(.28+(i%7)/7);oval(x+Math.sin(ang)*r,y+Math.cos(ang)*r*.68,1.3+(i%3),1.3+(i%3),color);if(i%3===0)line(x+Math.sin(ang)*r,y+Math.cos(ang)*r*.68,x+Math.sin(ang)*(r+12),y+Math.cos(ang)*(r+12)*.68,color,1)}}
const holoLayer=document.createElement('canvas'), holoInk=document.createElement('canvas');
holoLayer.width=holoInk.width=W;holoLayer.height=holoInk.height=H;
const hctx=holoLayer.getContext('2d'), tint=holoInk.getContext('2d');
let drawTarget=c;
function holo(x,y,s,theta,phase,pose){
 phase=clamp(phase); if(phase>=1)return;
 hctx.clearRect(0,0,W,H);
 const previous=drawTarget;
 drawTarget=hctx;
 model(x,y,s,theta,0,.23,(phase<.8?1:-1)*Math.sin(67*phase)*.055,pose);
 drawTarget=previous;
 tint.clearRect(0,0,W,H);tint.globalCompositeOperation='source-over';tint.drawImage(holoLayer,0,0);
 tint.globalCompositeOperation='source-in';tint.fillStyle='#86ffe9';tint.fillRect(0,0,W,H);
 tint.globalCompositeOperation='source-atop';
 for(let i=0;i<H;i+=5){tint.fillStyle=i%10===0?'#183d57':'#e0fffa';tint.fillRect(0,i,W,i%10===0?2:1);}
 tint.globalCompositeOperation='source-over';
 let ctx=drawTarget;
 const top=Math.max(0,Math.floor(y-2.28*s)), bottom=Math.min(H,Math.ceil(y+s*.1));
 ctx.save();
 for(let sy=top;sy<bottom;sy+=5){
   const h=Math.min(5,bottom-sy), row=(sy-top)/(bottom-top),
       broken=phase>.20&&(row>1-phase*.95||Math.sin(sy*1.7+phase*61)>.48);
   if(phase>.55&&row>1-(phase-.55)*2.15&&Math.cos(sy*2+phase*18)>.0)continue;
   const delta=broken&&!reduce.matches?Math.sin(sy*1.43+phase*42)*(3+phase*44):0;
   ctx.globalAlpha=Math.max(.04,1-phase*phase)*(.69+(sy%3)*.105);
   ctx.drawImage(holoLayer,0,sy,W,h,delta,sy,W,h);
   if(broken){
     ctx.globalAlpha=Math.sin(Math.PI*phase)*.85;
     ctx.drawImage(holoInk,0,sy,W,h,-delta*.72,sy,W,h);
   }
 }
 const spread=18+phase*60;
 for(let i=0;i<22;i++){
   const n=Math.sin(i*1.4+2)*.5+.5, px=x+(n-.5)*(s*.96+spread*phase), py=y-s*(.1+i%9*.18)-phase*70;
   ctx.globalAlpha=Math.sin(Math.PI*phase)*(.34+i%3*.18);
   ctx.fillStyle=i%4===0?'#edffcc':'#7df6e5';ctx.fillRect(px,py,2+phase*(4+i%6),1+i%3);
 }
 ctx.restore();
}
function model(x,y,s,theta=0,stride=0,arm=0,tip=0,pose=0){
 drawTarget.save();drawTarget.translate(x,y);drawTarget.rotate(tip);oval(0,1,s*.45,s*.12,'#060d1980');
 let A=Math.sin(stride)*s*.125;
 for(const [q,Q] of [[-.16,-1],[.16,1]]){const a=q*s,x2=a+A*Q;poly([[a-s*.102,-s*.81],[a+s*.102,-s*.81],[x2+s*.103,-s*.19],[x2-s*.101,-s*.19]],Q===1?'#2a344d':'#172736','#121b2b',2);rr(x2-s*.12,-s*.22,s*.24,s*.15,3,'#353955','#111b27',2);line(x2-s*.096,-s*.095,x2+s*.11,-s*.095,'#757d97',2)}
 let co=Math.cos(theta),si=Math.sin(theta);
 const rotate=([x,y,z])=>[x*co+z*si,y,z*co-x*si];
 const project=([x,y,z])=>[x*s,-(y-.055)*s-z*s*.11,z];
 const items=faces.map(f=>{const p=f.p.map(rotate).map(project);return {p,d:p.reduce((a,x)=>a+x[2],0)/p.length,f}});
 function draw(it){poly(it.p.map(p=>p.slice(0,2)),it.f.c,it.f.e||null,Math.min(2.5,(it.f.w||1)*s/110))}
 // Same articulated upper arm, elbow, cuff and hand in all camera angles.
 const stepSwing=Math.sin(stride||0), near=theta>=.10?-1:1;
 function limbPart(a,b,width,fill,ink,shine){
   const ctx=drawTarget,dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||.001;
   ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);
   rr(-width/2,-width*.28,width,len+width*.56,width*.28,fill,ink,Math.max(1.2,s*.017));
   if(shine)line(-width*.27,width*.12,-width*.27,len-width*.11,shine,Math.max(1,s*.009));
   ctx.restore();
 }
 function armRig(side){
   const gest=side===1?clamp(arm):0, tele=side===1?clamp(pose):0;
   const swing=stepSwing*side*(stride?1:0);
   const a=[side*.282,1.238,.035];
   const e=[side*lerp(.427,.478,tele),lerp(.99,1.29,tele)+.055*gest,.06+.075*swing+.07*gest+.16*tele];
   const wr=[side*lerp(.456,.236,tele),lerp(.79+gest*.46,1.75,tele)+.045*swing,.1+.15*gest+.10*swing+.24*tele];
   const hp=[side*lerp(.466,.195,tele),lerp(.705+gest*.58,1.81,tele)+.045*swing,.11+.18*gest+.10*swing+.24*tele];
   return{a:project(rotate(a)),e:project(rotate(e)),wr:project(rotate(wr)),hand:project(rotate(hp))};
 }
 const arms={[-1]:armRig(-1),[1]:armRig(1)};
 function paintArm(k){
   const ar=arms[k], lit=k===near;
   limbPart(ar.a,ar.e,s*.178,lit?'#6f489e':'#4f366f','#211a33',lit?'#ab77cf':'#765895');
   limbPart(ar.e,ar.wr,s*.155,lit?'#7c53a8':'#563876','#211a33',lit?'#ad80d2':'#765895');
   limbPart(ar.wr,ar.hand,s*.138,lit?'#f3bd81':'#d89865','#432d41');
 }
 if(pose<0){
   items.sort((a,b)=>a.d-b.d).forEach(draw);
   const xy=(x,y)=>[x*s,-y*s];
   limbPart(xy(-.26,1.20),xy(-.43,1.00),s*.173,'#65438f','#211832','#a376bb');
   limbPart(xy(.25,1.20),xy(.43,.96),s*.173,'#7650a0','#211832','#ad82cc');
   limbPart(xy(-.43,1.00),xy(.274,1.076),s*.148,'#67438e','#211832','#a478b4');
   limbPart(xy(.43,.96),xy(-.285,.99),s*.153,'#8054ae','#211832','#be8bdb');
   rr(-s*.334,-s*1.025,s*.116,s*.10,4,'#e8b57e','#463044',2);
   rr(s*.232,-s*1.147,s*.115,s*.104,4,'#d6a47a','#4a3145',2);
 }else{
   paintArm(-near);
   items.sort((a,b)=>a.d-b.d).forEach(draw);
   paintArm(near);
 }
 const hand=arms[1].hand;
 const handScreen=[x+Math.cos(tip)*hand[0]-Math.sin(tip)*hand[1],y+Math.sin(tip)*hand[0]+Math.cos(tip)*hand[1]];
 drawTarget.restore();return handScreen;
}
function beam(x,y,w,h,color){poly([[x,y],[x+w,y],[x+w*2,y+h],[x-w,y+h]],color)}
function gridWall(h){rect(0,0,W,h,grad(0,0,0,h,'#2e4b55','#18313b'));for(let y=108;y<h;y+=42)line(0,y,W,y,'#7aa9a222',1);for(let x=0;x<W;x+=156)line(x,0,x,h,'#526f7649',2)}
function bubbles(s,x,y,accent='#d9fb85',small=false){const q=small?13:16; c.font='700 '+q+'px JobTreeCanvas';let w=c.measureText(s).width+24;rr(x,y,w,34,6,'#eaf5cf','#132832',2);poly([[x+16,y+32],[x+25,y+32],[x+15,y+42]],'#eaf5cf','#132832',1);txt(s,x+12,y+22,q,accent==='#ff8377'?'#632b2d':'#222f36',800)}
function poster(x,y,a,b,color){rr(x,y,93,120,4,'#dedbc7','#0e2029',2);rect(x+7,y+7,79,106,color);center(a,x+46,y+35,12,'#151c2e',900,true);center(b,x+46,y+51,11,'#151c2e',850,true);rr(x+23,y+68,47,29,4,'#1b2e38');line(x+30,y+84,x+61,y+78,'#e2f6cf',3)}
function recep(u){
 gridWall(381);floor(380,'#36505a','#203c48');
 rect(0,34,W,33,'#14343d');rect(0,63,W,3,'#60878b'); txt('J O B T R E E',633,141,34,'#bdd9ca',900,true);txt('RECEPCIÓN ·  PB',637,164,14,'#91b4af',730,true);
 arch(93,114,248,267,grad(93,114,340,381,'#6a9dab','#1f3e51'));arch(384,151,121,230,grad(384,151,505,381,'#558281','#1a383e'));
 rr(493,173,58,32,5,'#0e2027','#89a1a1',2);txt('INGRESO',499,194,9,'#a9f2da',850,true);
 beam(203,69,71,411,'#8fefe315');
 rr(598,309,292,126,3,'#27444e','#678b86',2);poly([[598,306],[889,306],[924,282],[632,282]],'#7b9d95','#172b32',2);rect(620,338,248,49,'#304c51');txt('R E C E P C I Ó N',654,366,16,'#b5cebe',780,true);
 const arrive=ease(u/1.9), x=lerp(100,458,arrive);
 let hand; if(u<4.13)hand=model(x,478,128,.2-Math.sin(u)*.09,u<1.9?u*18:0,ease((u-1.43)/.65)*(1-ease((u-2.55)/.34)),0,ease((u-3.72)/.4)); else if(u<4.96)holo(x,478,128,.17,(u-4.13)/.83,.95);
 if(u>=1.6&&u<4.6){if(hand&&u<3.05)badge(hand[0]-4,hand[1]-30,42,true,-.20+Math.sin(u*3)*.07);rr(512,232,72,32,5,'#111c24','#7cc7aa',2);center(u<2.45?'···':'✓ OK',548,253,13,palette.lime,800,true);if(u>2.45)mug(735,239,1.1)}

 if(u>2.63&&u<4.2)bubbles('¿Y mi taza?',384,170);
}
const DEP={floor:487,scale:111,palletFront:468,rollerFront:408,boxSize:48};
function depotBoxFrame(u){
 const e=(start,end)=>ease((u-start)/(end-start));
 const x=lerp(137,278,e(.06,1.01))+lerp(0,212,e(2.22,3.36))-lerp(0,80,e(4.07,4.6));
 const moving=(u>.06&&u<1.01)||(u>2.22&&u<3.36)||(u>4.07&&u<4.6);
 const crouch=e(1.0,1.49)*(1-e(1.62,2.20));
 const grab=u>=1.5&&u<3.95;
 // x/y are the front upper-left corner. The bottom always aligns with its support.
 const rackX=330, rollerX=592, restY=DEP.palletFront-.75*DEP.boxSize,
       carryY=327, beltY=DEP.rollerFront-.75*DEP.boxSize;
 let bx=rackX,by=restY;
 if(u>=1.5&&u<2.22){bx=lerp(rackX,x+45,e(1.56,2.22));by=lerp(restY,carryY,e(1.62,2.22))}
 else if(u>=2.22&&u<3.36){bx=x+45;by=carryY+(moving?Math.sin((u-2.22)*21)*1.7:0)}
 else if(u>=3.36&&u<3.95){bx=lerp(x+45,rollerX,e(3.37,3.93));by=lerp(carryY,beltY,e(3.42,3.93))}
 else if(u>=3.95){bx=lerp(rollerX,760,e(4.05,4.84));by=beltY;}
 return {x,moving,crouch,grab,bx,by};
}
function freightRack(x,y,w,h,rows,cols,layer){
 const shell=layer?'#2e4e57':'#3e5654', dark=layer?'#213840':'#293e43';
 poly([[x,y],[x+w,y],[x+w+31,y-19],[x+31,y-19]],'#45636a','#20343b',2);
 poly([[x+w,y],[x+w+31,y-19],[x+w+31,y+h-15],[x+w,y+h]],dark,'#445e62',2);
 rect(x,y,w,h,dark);
 for(let j=0;j<rows;j++){
   const cell=h/rows, bottom=y+(j+1)*cell-7;
   for(let i=0;i<cols;i++){
     const step=(w-19)/cols,pad=(i+j)%3*2, bw=step*.72-pad*2,bh=cell*.52+((i+2*j)%4)*3;
     const fill=['#81624b','#987654','#7b765a','#ac875a','#708572'][((i*3+j)%5)];
     rr(x+13+i*step+pad,bottom-bh,bw,bh,2,fill,'#3a3d36',1);
     rect(x+13+i*step+pad+bw*.51,bottom-bh,4,bh,'#e0ba7135');
     if((i+j)%3===1)rect(x+18+i*step+pad,bottom-9,8,4,'#efd69e8f');
   }
   rect(x,bottom,w,6,'#9d7953');
   line(x,bottom,x+w,bottom,'#d2b07d62',1);
 }
 for(const k of [x,x+w-7]){rect(k,y,7,h+13,shell);line(k+1,y,k+1,y+h+8,'#87a29966',1);}
}
function pallet(x,y,w){
 oval(x+w*.45,y+17,w*.58,6,'#0d1721a0');
 poly([[x-15,y-9],[x+w-15,y-9],[x+w,y],[x,y]],'#b78b54','#492f2b',2);
 for(let j=0;j<8;j++){const q=x+10+j*(w-5)/8;line(q-15,y-8,q,y-1,'#69492f',2);}
 rect(x,y,w,17,'#775640');rect(x+9,y+4,15,9,'#221d22');rect(x+w-23,y+4,15,9,'#221d22');
 poly([[x-15,y-9],[x,y],[x,y+17],[x-15,y+7]],'#634936','#282829',1);
}
function frameConveyor(u){
 const lo=561, hi=918, y=DEP.rollerFront;
 // Actual roller surface ends at y+9. Character feet remain below it, on the floor.
 for(let i=0;i<4;i++){
  const x=lo+13+i*90;
  oval(x+4,486,18,4,'#111b24ba');
  poly([[x,y+9],[x+10,y+9],[x+11,486],[x+1,486]],'#405764','#122630',2);
  if(i<3)line(x+10,461,x+88,430,'#607982',4);
 }
 poly([[lo,y+9],[hi,y+9],[hi+18,y-31],[lo+18,y-31]],'#131e2c','#88a29e',2);
 for(let i=0;i<27;i++){
   const x=lo+8+i*12.5;
   line(x,y+4,x+15,y-25, i%4===0?'#bbcdc2':'#657f87',6.8);
   const q=(u*22+i*.37)%1; line(x+q*5,y+2,x+15+q*5,y-23,'#cfe6d364',1.6);
 }
 line(lo,y+10,hi,y+10,'#a07644',7);line(lo,y+6,hi,y+6,'#dcc38a',2);line(lo+18,y-29,hi+20,y-29,'#547c84',4);
 const check=u>=4.69;
 rr(780,309,27,80,4,'#334d53','#a7baaf',2);
 rr(780,303,116,22,3,'#53666a','#a6bdac',2);
 rr(883,322,14,79,4,'#314851','#728c8b',2);
 rr(792,308,40,11,2,check?'#ff7767':'#80c69a');
 if(check){rect(793,319,83,72,grad(793,319,793,390,'#ff7b6a36','#f9383806'));line(792,396,879,396,'#ff756e',2);}
}
function shoulderSegment(a,b,width,fill,edge='#222039'){
 c.lineCap='round';line(a[0],a[1],b[0],b[1],edge,width+3);line(a[0],a[1],b[0],b[1],fill,width);c.lineCap='butt';
}
function warehouseBatan(f,u,paintBox){
 const s=DEP.scale, x=f.x,y=DEP.floor, bend=f.crouch,
  walk=f.moving?Math.sin(u*18)*13:0, hips=[x-9*bend,y-79+37*bend],
  psi=.46-(u>4.07?.32:0), turn=.18*bend+.055*f.grab;
 oval(x+1,y+2,35,8,'#0b141da8');
 for(const side of [-1,1]){
  const hx=hips[0]+side*13, fx=x+side*13+side*walk;
  const knee=[lerp(hx,fx,.52)+21*bend,y-38+8*bend], foot=[fx,y-8-Math.max(side*walk,0)*.22];
  shoulderSegment([hx,hips[1]],knee,17,side===-1?'#222b3e':'#26364d');
  shoulderSegment(knee,foot,16,side===-1?'#1b2939':'#2c3954');
  rr(foot[0]-11,foot[1]-3,24,10,3,'#343d53','#131e2c',2);
  line(foot[0]-9,foot[1]+6,foot[0]+13,foot[1]+6,'#7b888e',1);
 }
 const sy=hips[1]-40, sx=hips[0]+10+bend*8;
 const gripA=[f.bx+DEP.boxSize-7,f.by+29],gripB=[f.bx+2,f.by+33],
  arms=f.grab ? [gripA,gripB] : [[sx+12+walk*.6,sy+55],[sx+7-walk*.74,sy+60]];
 function armPath(sh,hand,far){
   const elbow=[lerp(sh[0],hand[0],.50)-(f.grab?8:3),lerp(sh[1],hand[1],.56)+(far?10:13)];
   shoulderSegment(sh,elbow,far?13:15,far?'#503671':'#704d9a');
   shoulderSegment(elbow,hand,far?12:14,far?'#563c79':'#7451a3');
 }
 armPath([sx-4,sy-3],arms[0],true);
 c.save();c.translate(...hips);c.rotate(turn);
 const co=Math.cos(psi),si=Math.sin(psi);
 const ordered=faces.map(f=>{
   const p=f.p.map(([xx,yy,z])=>{const depth=z*co-xx*si;return[(xx*co+z*si)*s,-(yy-.77)*s-depth*s*.11,depth];});
   return{p,f,d:p.reduce((k,a)=>k+a[2],0)/p.length};
 }).sort((a,b)=>a.d-b.d);
 for(const item of ordered)poly(item.p.map(v=>v.slice(0,2)),item.f.c,item.f.e||null,Math.min(2.5,(item.f.w||1)*s/110));
 c.restore();
 if(f.grab)paintBox();
 armPath([sx+5,sy+2],arms[1],false);
 if(f.grab){rr(gripA[0]-1,gripA[1]-5,10,8,3,'#dfa879','#493440',1.3);rr(gripB[0]-5,gripB[1]-5,14,11,3,'#f1bb80','#483240',1.6);}
 else rr(arms[1][0]-2,arms[1][1]-5,12,12,4,'#d9a374','#483240',1.6);
}
function depot(u,foreground=false){
 const f=depotBoxFrame(u);
 if(!foreground){
 rect(0,0,W,358,grad(0,0,0,358,'#2c3d47','#253e43'));
 floor(355,'#42545b','#2a4148',488);
 for(let i=0;i<12;i++)line(i*89,74,i*89,357,'#677e7b28',2);
 for(let i=0;i<6;i++)line(0,134+i*42,W,134+i*42,'#96ada417',1);
 poly([[0,0],[W,0],[834,83],[112,83]],'#162c36');
 for(let i=0;i<5;i++){
   const x=i*218;
   poly([[x-30,74],[x+62,74],[x+178,0],[x+133,0]],'#364951');
   rect(x+43,77,102,7,'#eddcbf');beam(x+43,85,103,315,'#ffe9b814');
 }
 freightRack(31,131,180,210,4,4,true);
 freightRack(229,142,242,199,4,5,false);
 // Walls are behind the workbench; walkable aisle is in front of all machinery.
 rr(692,132,220,205,3,'#263c43','#788d83',4);
 rect(706,159,192,153,grad(0,153,0,307,'#35505a','#2d454e'));
 for(let j=0;j<10;j++)line(706,164+j*14,896,164+j*14,'#91b4a748',1);
 card('MUELLE 04',721,164,115,palette.warm);
 rect(905,173,10,165,'#d2a967');
 for(let j=0;j<8;j++)poly([[905,174+j*21],[915,168+j*21],[915,176+j*21],[905,182+j*21]],'#2a3438');
 // Peatonal: separate from the pallet and the front edge of the conveyor.
 for(let j=0;j<19;j++){let x=16+j*47;poly([[x,506],[x+23,506],[x+30,511],[x+5,511]],'#ebeadc9f');}
 rr(476,208,94,126,3,'#28464b','#789d88',2);poster(477,207,'SENDA','PEATONAL','#d7e6aa');
 }
 pallet(316,DEP.palletFront,97);frameConveyor(u);
 const draw=()=>crate(f.bx,f.by,DEP.boxSize,'72','#c6975f');
 if(!f.grab)draw();
 if(u<.37){holo(f.x,DEP.floor,DEP.scale,.46,1-clamp(u/.37),.8);}
 else if(u<4.69){warehouseBatan(f,u,draw);}
 else if(u<5.53){
   if(u<5.13)model(f.x,DEP.floor,DEP.scale,.25,0,.19,Math.sin(u*28)*.055,ease((u-4.78)/.35));
   else holo(f.x,DEP.floor,DEP.scale,.25,(u-5.13)/.94,.96);
 }else if(u<6.09)holo(f.x,DEP.floor,DEP.scale,.25,(u-5.13)/.94,.96);
 if(u>4.69){rr(687,253,194,36,5,'#36262c','#cc7a68',1.6);center('× LOTE 72 RETENIDO',784,277,14,palette.coral,900,true);}
}
function charts(x,y,w,h,u){rr(x,y,w,h,7,'#12263a','#729ca7',2);rect(x+9,y+8,w-18,14,'#234c61');txt('JOBTREE / KPI DE JORNADA',x+15,y+18,8,'#cef0e6',800,true);
 for(let i=1;i<=3;i++)line(x+13,y+27+i*h*.14,x+w-10,y+27+i*h*.14,'#54869755',1);
 for(let i=0;i<7;i++){const p=[.24,.5,.33,.58,.41,.66,.72][i]*ease(u+0.3);rect(x+17+i*(w-29)/7,y+h-16-p*(h-43),Math.max(3,(w-32)/7-5),p*(h-43),i===6?'#f8c377':'#74d8c0')}
}
function sales(u){
 rect(0,0,W,368,grad(0,0,W,368,'#2c3d59','#213943'));floor(365,'#3d565b','#233943');
 arch(57,76,223,276,grad(57,76,280,352,'#535d9a','#2c4b63'));arch(654,76,240,276,grad(654,76,894,352,'#525577','#29465b'));
 for(let x=0;x<900;x+=112)line(x,366,x+27,367,'#88ad9d33',4);
 rr(342,121,292,187,4,'#142b3a','#658c91',4);charts(351,131,274,162,u);
 poly([[129,419],[725,419],[901,373],[297,373]],'#607e84','#142a3a',3);poly([[129,419],[725,419],[725,444],[129,444]],'#324c55','#172c35',2);
 for(let j=0;j<5;j++){const x=235+j*95;poly([[x,385],[x+58,385],[x+71,377],[x+13,377]],'#172a35');rr(x+9,365,40,3,1,'#a6b29a')}
 let bob=Math.sin(u*5)*2;
 if(u<.68)holo(529,420,120,-.12,1-clamp(u/.68),.9);
 else if(u<4.83)model(529,420,120+bob*.12,-.12,u*.7,u>2.1?.78:.1,Math.sin(u*2)*.025,ease((u-4.6)/.23));
 else if(u<5.51)holo(529,420,120,-.12,(u-4.83)/.68,.92);
 const msgs=[['¿Cuál es el Power BI?',52,172,.4],['¿Dónde está Inés?',653,184,1],['¿Y el otro Inés?',643,234,1.72],['La otra Inés. La de Seguridad.',80,228,2.43]];
 for(const [txt,x,y,at] of msgs)if(u>at&&u<5.4){c.save();c.globalAlpha=ease((u-at)/.25);bubbles(txt,x,y,palette.lime,txt.length>24);c.restore()}
 if(u>3.35)card('TEAMS  +  WHATSAPP   /   999+',633,117,263,palette.warm);

}
function ceiling(angle,fall){
 c.save();c.translate(480,285);c.rotate(angle);c.translate(-480,-285);
 rect(-670,-600,2300,1770,grad(0,-190,0,770,'#233744','#586377'));
 const vx=480,vy=293;
 for(let i=-8;i<=8;i++)line(vx,vy,vx+i*185,850,'#1e33427d',3);
 for(let j=0;j<10;j++){const y=301+j*j*6.5;line(-500,y,1400,y,'#2234448c',3)}
 for(const [x,y,w,h] of [[244,165,367,40],[478,360,313,73],[103,478,368,83]]){
   oval(x+w/2,y+h/2,w*.68,h*2.2,radial(x+w/2,y+h/2,w*.64,'#f7f3d751','#eeeead00'));
   poly([[x,y],[x+w,y-7],[x+w-9,y+h],[x+8,y+h+8]],'#9daaa9','#202d3d',5);
   poly([[x+12,y+4],[x+w-13,y-2],[x+w-21,y+h-5],[x+22,y+h]],'#f5edce','#dfd8b9',1);
 }
 c.restore();
}
function hallwayCamera(u,steady=false){
 const run=clamp(u/3.13), z=.62+11.76*run, fall=ease((u-2.94)/.39);
 const sway=steady?0:Math.sin(u*8.6)*.13+Math.sin(u*3.9)*.10;
 const rise=steady?0:Math.sin(u*19.2)*.051+Math.sin(u*8.5)*.04;
 return {x:.02+sway+fall*.29,y:1.62+rise-fall*.97,z,yaw:steady?0:Math.sin(u*11)*.028+Math.sin(u*5.2)*.048+fall*.19,pitch:(steady?0:Math.sin(u*18)*.023+Math.sin(u*7.8)*.029)+fall*.46,roll:steady?0:Math.sin(u*13)*.031+Math.sin(u*6.2)*.060-fall*.43};
}
function hallLens(cam,X,Y,Z){
 let x=X-cam.x,y=Y-cam.y,z=Z-cam.z;
 let a=x*Math.cos(cam.yaw)-z*Math.sin(cam.yaw), b=z*Math.cos(cam.yaw)+x*Math.sin(cam.yaw);
 let v=y*Math.cos(cam.pitch)-b*Math.sin(cam.pitch), d=b*Math.cos(cam.pitch)+y*Math.sin(cam.pitch);
 const rr=Math.hypot(a,v), theta=Math.atan2(rr,d);
 // Angular projection: the center is close to perspective; edge compression makes lines bend.
 const radius=492*(.81*theta+.19*2*Math.tan(theta/2));
 let ux=rr?radius*a/rr:0,uy=rr?-radius*v/rr:0;
 return [480+ux*Math.cos(cam.roll)-uy*Math.sin(cam.roll),275+ux*Math.sin(cam.roll)+uy*Math.cos(cam.roll)];
}
function batanAtInterviewDoor(cam,wallZ=14.5){
 const base=hallLens(cam,0,0,wallZ-.14);
 const crown=hallLens(cam,0,2.23,wallZ-.14);
 const vx=crown[0]-base[0], vy=crown[1]-base[1];
 const height=Math.hypot(vx,vy), scale=height/2.16;
 // Hip and shoulders inherit both the camera roll and the local vertical of the curved lens.
 const tilt=Math.atan2(vx,-vy);
 // The mesh's soles are slightly above its drawing origin.
 return{x:base[0]-Math.sin(tilt)*scale*.055,y:base[1]+Math.cos(tilt)*scale*.055,scale,tilt,height};
}
function lensHall(u){
 const cam=hallwayCamera(u,reduce.matches), wall=1.81,h=3.08,L=14.5,F=cam.z+.06;
 const P=(x,y,z)=>hallLens(cam,x,y,z);
 const world=(a,b,n=18)=>Array.from({length:n+1},(_,i)=>a.map((v,j)=>lerp(v,b[j],i/n)));
 const outline=(pts,n=15)=>pts.flatMap((v,i)=>world(v,pts[(i+1)%pts.length],n).slice(0,-1)).map(v=>P(...v));
 const surface=(pts,color,edge,n)=>poly(outline(pts,n),color,edge);
 const rail=(a,b,color,w,n=24)=>{c.beginPath();let points=world(a,b,n).map(v=>P(...v));c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke();};
 rect(0,0,W,H,'#203540');
 const floorColor=grad(0,260,0,570,'#2c4753','#172b37');
 const ceilingColor=grad(0,0,0,291,'#617181','#69797e');
 surface([[-wall,0,F],[wall,0,F],[wall,0,L],[-wall,0,L]],floorColor);
 surface([[-wall,h,F],[wall,h,F],[wall,h,L],[-wall,h,L]],ceilingColor);
 surface([[-wall,0,F],[-wall,0,L],[-wall,h,L],[-wall,h,F]],grad(0,0,500,0,'#48666d','#3b555c'));
 surface([[wall,0,F],[wall,0,L],[wall,h,L],[wall,h,F]],grad(460,0,W,0,'#46575d','#284353'));
 surface([[-wall,0,L],[wall,0,L],[wall,h,L],[-wall,h,L]],'#718780','#263d45');
 // Continuous corners end exactly where the side walls meet the back wall.
 for(const side of [-wall,wall]){
  rail([side,0,F],[side,0,L],'#d9dfc5a8',2.1);
  rail([side,h,F],[side,h,L],'#d5e8d387',1.7);
  for(const y of [.10,.78,2.30,2.83])rail([side,y,F],[side,y,L],y===.10?'#142b35':'#adc9b335',y===.10?2.8:1.2);
 }
 for(let x=-1.66;x<=1.7;x+=.31)rail([x,0,F],[x,0,L],Math.abs(x)<.15?'#d9d2a96c':'#abc6b250',1.1);
 for(let z=1.25;z<L;z+=.48){
  if(z<=F+.08)continue;
  rail([-wall,0,z],[wall,0,z],'#b8c6a455',1.1,12);
  if(Math.floor(z*10)%3===0)rail([-wall,h,z],[wall,h,z],'#dae4d841',1.1,12);
 }
 function slat(x,z,y0,y1,depth,color,stroke){
  if(z+depth<=F+.06)return;
  const n=Math.max(z,F+.06);
  surface([[x,y0,n],[x,y0,z+depth],[x,y1,z+depth],[x,y1,n]],color,stroke,9);
 }
 for(let z=13.1;z>=1.1;z-=2.56){
  for(const side of [-wall,wall]){
   slat(side,z,.03,2.91,.13,'#283f49','#89a59a');
   const pass=side<0?z-.13:z+.51;
   slat(side,pass,.21,2.64,.94,side<0?'#273f51':'#4a6266','#65867f');
   slat(side,pass+.06,1.23,2.37,.82,side<0?'#70999c':'#819e98','#3c5e67');
   slat(side,pass+.11,1.94,2.30,.14,'#c8dace8a');
   slat(side,pass+.10,.99,1.11,.14,'#e2d19b');
  }
 }
 for(let z=13.65;z>=.75;z-=2.16){
  const low=Math.max(z-.44,F+.09),far=z+.41;
  if(far<=low+.02)continue;
  surface([[-.55,h-.017,low],[.55,h-.017,low],[.55,h-.017,far],[-.55,h-.017,far]],'#35474e','#acb4a4',9);
  surface([[-.46,h-.031,low+.022],[.46,h-.031,low+.022],[.46,h-.031,far-.022],[-.46,h-.031,far-.022]],'#fff0c4','#ede1ab',9);
 }
 surface([[-.82,0,L-.03],[.82,0,L-.03],[.82,2.6,L-.03],[-.82,2.6,L-.03]],'#233d4a','#c3ded1',12);
 surface([[-.72,0,L-.073],[.72,0,L-.073],[.72,2.48,L-.073],[-.72,2.48,L-.073]],'#2a4850','#1a343d',12);
 const top=P(0,2.39,L-.1);
 const signPx=Math.min(32,Math.max(8,Math.hypot(...[top[0]-P(0,2.54,L-.1)[0],top[1]-P(0,2.54,L-.1)[1]])*.75));
 c.save();c.translate(...top);c.rotate(cam.roll);rr(-signPx*3.20,-signPx*.93,signPx*6.4,signPx*1.46,3,'#1b3039');center('ENTREVISTA',0,0,signPx,'#e3f4da',900,true);c.restore();
 const pose=batanAtInterviewDoor(cam,L);
 model(pose.x,pose.y,pose.scale,-.16,0,.10,pose.tilt);
 // Minor lens falloff, concentrated at the edges rather than across the subject.
 rect(0,0,W,H,radial(480,274,589,'#0d142600','#09111c8c'));
}
function office(u){
 const miss=reduce.matches;
 if(u<3.3){
  lensHall(u);
  if(u>3.08){rect(0,0,W,H,'rgba(5,12,19,'+ease((u-3.08)/.22)*.91+')')}
 }else{
  const hit=(u-3.3), angle=(miss?0:-.37+Math.sin(hit*16)*.10*Math.exp(-hit*4));
  ceiling(angle,hit);
  if(hit<.36)rect(0,0,W,H,'rgba(5,12,19,'+(1-ease(hit/.36))*.89+')');
  if(u>=5.25){
   const near=ease((u-5.25)/.88), s=173+near*287;
   const fx=lerp(1015,490,near), fy=lerp(880,1037,near);
   model(fx,fy,s,-.12+near*.16,0,.25,lerp(-.31,-.12,near));
   if(u>6.25&&u<8.2){
     const talk=u-6.25;
     c.save();c.translate(fx,fy);c.rotate(-.12);
     const mouth=6.2+Math.abs(Math.sin(talk*12))*9.5;
     rr(-s*.105,-s*1.43,s*.21,mouth,3,'#281d32');
     if(talk>.13&&talk<.88)rect(-s*.08,-s*1.43+2,s*.16,2,'#f5dfb9');
     c.restore();
   }
  }
  if(u>8.53){const black=ease((u-8.53)/.23);rect(0,0,W,H,'rgba(8,15,22,'+black+')');}
 }
}
// Same observer, three points of view. Near edges sweep faster than the subject.
function nearFrame(u,d=.8,side=1,tint='#1a303b'){
 const q=1-ease(u/d); if(q<=0)return;
 const w=232*q,h=7+105*q;
 c.save(); if(side<0){c.translate(W,0);c.scale(-1,1);}
 poly([[-12,-10],[w+21,-10],[w,h],[w-18,H+14],[-12,H+14]],grad(0,0,w,0,'#0d1c29',tint),'#50696c',2);
 line(w-12,h,w-26,H,'#a1a87c6b',4);
 c.restore();
}
function sceneLens(u,opts={}){
 const move=reduce.matches?0:1;
 const x=(opts.x||0)+Math.sin(u*8.7)*.055*move, y=(opts.y||1.58)+Math.sin(u*17)*.034*move;
 return {x,y,z:opts.z||0,yaw:(opts.yaw||0)+Math.sin(u*5.8)*.029*move,pitch:(opts.pitch||0)+Math.sin(u*9)*.018*move,roll:(opts.roll||0)+Math.sin(u*8.2)*.034*move};
}
function spatialRoom(cam,half=2.8,z=7,style=0,h=3.12){
 const P=(x,y,f)=>hallLens(cam,x,y,f);
 const cF=cam.z+.08;
 const surf=(verts,fill,outline,n=10)=>{
   const pp=verts.flatMap((a,i)=>{const b=verts[(i+1)%verts.length];return Array.from({length:n},(_,j)=>P(...a.map((v,k)=>lerp(v,b[k],j/n))));});
   poly(pp,fill,outline,1.4);
 };
 const seg=(a,b,color,w=1,n=14)=>{const g=Array.from({length:n+1},(_,i)=>P(...a.map((v,j)=>lerp(v,b[j],i/n))));c.beginPath();c.moveTo(...g[0]);for(const p of g.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
 rect(0,0,W,H,'#192b37');
 surf([[-half,0,cF],[half,0,cF],[half,0,z],[-half,0,z]],grad(0,310,0,570,style?'#26394d':'#476063',style?'#172938':'#2a414a'));
 surf([[-half,h,cF],[half,h,cF],[half,h,z],[-half,h,z]],style?'#374452':'#566c71');
 surf([[-half,0,cF],[-half,0,z],[-half,h,z],[-half,h,cF]],style?'#43515c':'#657e7d');
 surf([[half,0,cF],[half,0,z],[half,h,z],[half,h,cF]],style?'#303f53':'#3a565c');
 surf([[-half,0,z],[half,0,z],[half,h,z],[-half,h,z]],style?'#223e52':'#3b595d','#8caaa5');
 for(let x=-half+.32;x<half;x+=.45)seg([x,0,cF],[x,0,z],'#c9e4da27');
 for(let y=Math.ceil(cF/.51)*.51;y<z;y+=.51)seg([-half,0,y],[half,0,y],'#c3dece43');
 for(const side of [-half,half]){seg([side,0,cF],[side,0,z],'#adc5ba9c',2);seg([side,h,cF],[side,h,z],'#cce3d77a',2);}
 for(let d=z-.35;d>cF+.3;d-=1.48){
   let f=Math.max(d-.35,cF);
   surf([[-.85,h-.03,f],[.85,h-.03,f],[.85,h-.03,d],[-.85,h-.03,d]],style?'#d0d8ed':'#f9e7be','#536a67',6);
 }
 return {P,surf,seg};
}
function standing(P,x,y,z,height=2.23,theta=.06,stride=0,arm=0,pose=0){
 const base=P(x,y,z), crown=P(x,y+height,z), vx=crown[0]-base[0],vy=crown[1]-base[1],scale=Math.hypot(vx,vy)/2.16;
 const tip=Math.atan2(vx,-vy), foot=[base[0]-Math.sin(tip)*scale*.055,base[1]+Math.cos(tip)*scale*.055];
 return {foot,scale,tip,draw:()=>model(...foot,scale,theta,stride,arm,tip,pose)};
}
function propSize(P,x,y,z,meters=.5){const a=P(x,y,z),b=P(x+meters,y,z);return Math.hypot(a[0]-b[0],a[1]-b[1]);}
function officeWord(P,name,x,y,z,size=.35,col='#d7ede7'){
 const p=P(x,y,z), q=Math.max(8,Math.min(28,propSize(P,x,y,z,size)));
 center(name,p[0],p[1],q,col,800,true);
}
function recepPOV(u){
 const lean=ease((u-1.29)/1.18), move=ease(u/2.15), back=ease((u-4.42)/.87),
 cam=sceneLens(u,{x:lerp(-.78,.28,move)+.32*lean-.16*back,z:.52+1.20*move+.45*lean-.18*back,y:1.64-.20*lean+.10*back,yaw:-.09+.24*lean-.16*back,pitch:-.015-.105*lean+.06*back,roll:.02-.038*lean});
 const {P,surf}=spatialRoom(cam,3.0,7.35,0);
 surf([[-2.6,.12,7.295],[-1.2,.12,7.295],[-1.2,2.65,7.295],[-2.6,2.65,7.295]],'#223949','#83a9a2');
 surf([[-2.43,.72,7.28],[-1.38,.72,7.28],[-1.38,2.45,7.28],[-2.43,2.45,7.28]],'#6e9d9b');
 for(let i=0;i<3;i++)surf([[1.4+i*.48,.97,7.30],[1.78+i*.48,.97,7.30],[1.78+i*.48,2.4,7.30],[1.4+i*.48,2.4,7.30]],'#526e6d','#99aaa1');
 officeWord(P,'J O B T R E E',.24,2.80,7.25,.60,'#e9eed1');
 officeWord(P,'RECEPCIÓN',.24,2.48,7.25,.29);
 const x=-.34+ease(u/1.42)*.55,z=5.27-ease(u/1.56)*.85;
 const handPose=ease((u-1.65)/.55)*(1-ease((u-3.46)/.48));
 const b=standing(P,x,0,z,2.23,.22,u<1.54?u*16:0,handPose,.92*ease((u-4.48)/.43));
 const stationX=1.15,stationZ=4.31;
 surf([[stationX-.27,0,stationZ],[stationX+.27,0,stationZ],[stationX+.27,1.31,stationZ],[stationX-.27,1.31,stationZ]],'#344e54','#91a494');
 const display=P(stationX,1.32,stationZ-.019);
 const rw=Math.min(173,propSize(P,stationX,1.32,stationZ,.88));
 const good=u>2.22, printed=u>2.64;
 rr(display[0]-rw/2,display[1]-rw*.33,rw,rw*.67,5,'#0d222a','#88a899',2);
 rr(display[0]-rw*.445,display[1]-rw*.27,rw*.89,rw*.54,4,good?'#344a30':'#132b36');
 center(printed?'TAZA OK':good?'LEYENDO…':'FICHAR',display[0],display[1]+rw*.045,Math.max(9,rw*.163),good?'#dcfc80':'#c8dfd5',900,true);
 if(printed)center('BATÁN  —',display[0],display[1]+rw*.202,Math.max(7,rw*.090),'#e2cb8b',800,true);
 if(u<4.83){const grip=b.draw(); if(u>1.42&&grip){const mm=Math.max(.51,b.scale/131);
   const cx=lerp(grip[0]+5,display[0]-rw*.86,ease((u-1.88)/.6)*(1-ease((u-3.09)/.47))),cy=lerp(grip[1]-10,display[1]+rw*.12,ease((u-1.88)/.6)*(1-ease((u-3.09)/.47)));
   mug(cx,cy-26*mm,mm);
 }}else holo(b.foot[0],b.foot[1],b.scale,.22,(u-4.83)/.49,.95);
 // Counter in the near right foreground, its lip visibly moves away as we lean.
 const q0=P(1.37,1.01,Math.max(2.24,cam.z+.28)), q1=P(3,1.01,Math.max(2.24,cam.z+.28)), q2=P(3,1.01,3.10),q3=P(1.37,1.01,3.10);
 if(u<1.59)poly([q0,q1,q2,q3],'#9bab9a','#354d53',2);
 nearFrame(u,.79,1);
}
const lensBlur=document.createElement('canvas');lensBlur.width=W;lensBlur.height=H;
const lensBlurCtx=lensBlur.getContext('2d');
function depotEdgeOptics(){
 // Leave the operation and REC overlay sharp. Blend a defocused copy only around the lens perimeter.
 const k=lensBlurCtx; k.clearRect(0,0,W,H);
 k.globalCompositeOperation='source-over';
 if('filter' in k)k.filter='blur(8px)';
 k.drawImage(cv,-9,-7,W+18,H+14);if('filter' in k)k.filter='none';
 k.globalCompositeOperation='destination-in';
 k.save();k.translate(W*.5,H*.51);k.scale(1,H/W);
 const g=k.createRadialGradient(0,0,W*.24,0,0,W*.729);
 g.addColorStop(0,'#0000');g.addColorStop(.22,'#0000');g.addColorStop(.64,'#0009');g.addColorStop(1,'#000f');
 k.fillStyle=g;k.fillRect(-W*.55,-W*.58,W*1.1,W*1.16);k.restore();
 k.globalCompositeOperation='source-over';c.drawImage(lensBlur,0,0);
 c.save();c.translate(W*.5,H*.51);c.scale(1,H/W);const f=c.createRadialGradient(0,0,W*.32,0,0,W*.71);
 f.addColorStop(0,'#07141b00');f.addColorStop(.53,'#07141b07');f.addColorStop(1,'#07141bad');
 c.fillStyle=f;c.fillRect(-W*.55,-W*.57,W*1.1,W*1.14);c.restore();
}
function depotNave(cam){
 const width=4.86,HIGH=5.35,far=21,front=cam.z+.08;
 const {P,surf,seg}=spatialRoom(cam,width,far,0,HIGH);
 const slab=(vertices,col,border)=>surf(vertices,col,border,8);
 function box(x,y,z,w,h,d,cl){
  if(z+d<front+.08)return;
  z=Math.max(z,front+.08);
  const colors=Array.isArray(cl)?cl:[cl,'#33494f','#56655f'];
  slab([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],colors[2]);
  slab([[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],colors[1]);
  slab([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],colors[0]);
 }
 const bay=20.86;
 // Muelle al fondo, no en una lámina flotante.
 slab([[-1.88,0,bay],[1.88,0,bay],[1.88,3.67,bay],[-1.88,3.67,bay]],'#203746','#7f9e99');
 slab([[-1.62,.19,bay-.03],[1.62,.19,bay-.03],[1.62,3.42,bay-.03],[-1.62,3.42,bay-.03]],'#3e5c66','#253f49');
 for(let y=.39;y<3.4;y+=.25)seg([-1.58,y,bay-.06],[1.58,y,bay-.06],'#74958e6e',1.8,12);
 officeWord(P,'MUELLE 04',0,4.24,bay-.04,.60,'#e4e9c6');
 seg([-width,0,far],[-width,0,front],'#c3d5bc92',1.4);
 seg([width,0,far],[width,0,front],'#c3d5bc92',1.4);
 for(let z=far-.6;z>=front+.45;z-=2.10){
  for(const side of [-1,1]){
   const edge=side*4.65, inner=side*3.70, x=Math.min(edge,inner), wx=Math.abs(edge-inner);
   const present=z>5.6||side<0;
   if(present){
    box(x,0,z,wx,.13,1.54,['#374d51','#34484f','#46575c']);
    for(let shelf=1;shelf<4;shelf++){
     const y=shelf*.9;
     box(x,y,z,wx,.083,1.42,['#a38350','#6d6349','#c1a171']);
     for(let col=0;col<2;col++){
      const zc=z+.14+col*.58, boxX=x+.12+(col%2)*.07, hh=.37+((col+shelf)%3)*.10;
      box(boxX,y+.086,zc,wx-.25,hh,.44,[
       ['#b1875f','#946745','#d9b278'],['#928360','#75644f','#a99b72'],['#738b77','#586d63','#9aac89']
      ][(shelf+col+Math.floor(z))%3]);
     }
    }
    for(const k of [x+.015,x+wx-.107])for(const zz of [z-.025,z+1.42])box(k,0,zz,.09,3.57,.10,['#587675','#3a545d','#82978f']);
   }
  }
  const zz=Math.max(z,front+.20);
  slab([[-width,HIGH-.48,zz],[width,HIGH-.48,zz],[width,HIGH-.67,zz],[-width,HIGH-.67,zz]],'#2a4551','#637b83');
  seg([-width,HIGH-.46,zz],[0,HIGH-.20,zz],'#859b99',1.4,12);
  seg([0,HIGH-.20,zz],[width,HIGH-.46,zz],'#859b99',1.4,12);
  if(zz>front+.26)slab([[-.73,HIGH-.69,zz-.08],[.73,HIGH-.69,zz-.08],[.73,HIGH-.69,zz+.16],[-.73,HIGH-.69,zz+.16]],'#ede3b9','#9aaba0');
  for(const s of [-1,1]){const y=0.014,ac=s*2.86;
    if(zz+.66<far)slab([[ac-.043,y,zz],[ac+.043,y,zz],[ac+.043,y,zz+.66],[ac-.043,y,zz+.66]],'#dfd8abac');
  }
 }
 for(const x of [-2.90,-1.46,0,1.46,2.90])seg([x,.006,front],[x,.006,far],'#bdd1bc37',1.15,22);
 return P;
}
function depotPOV(u){
 const action=ease(u/1.04), follow=ease((u-2.09)/1.60), check=ease((u-4.25)/.66)*(1-ease((u-5.68)/.43));
 const target=lerp(-.69,.26,follow)+.65*check;
 const cam=sceneLens(u,{x:lerp(-.66,.07,action)+.33*follow+.16*check,z:.80+1.29*action-.09*check,y:1.59-.09*action,yaw:.06+target*.13,pitch:-.14-.045*action+.055*check,roll:.015-.018*follow});
 const P=depotNave(cam), stage=5.72, pivot=P(0,0,stage), unit=P(1.0,0,stage);
 const a=Math.atan2(unit[1]-pivot[1],unit[0]-pivot[0]);
 const scale=Math.hypot(unit[0]-pivot[0],unit[1]-pivot[1])/145;
 // Keep the entire action in one physical plane. The camera moves; the pallet and belt never jump.
 c.save();c.translate(...pivot);c.rotate(a);c.scale(scale,scale);c.translate(-489,-DEP.floor);
 depot(u,true);
 if(u>4.62){
   rr(864,364,76,9,3,'#465e64','#839994',2);rect(895,373,6,113,'#425861');mug(896,334,.68);
   if(u>4.97){rr(704,197,188,34,4,'#302c2d','#cead62',1.6);center('CAFÉ NO DESPACHABLE',798,219,12,'#ffe397',850,true);}
 }
 c.restore();
 nearFrame(u,.64,-1,'#41595c');
 depotEdgeOptics();
}
function salesPOV(u){
 const glance=ease((u-.71)/.85)*(1-ease((u-3.52)/1.07));
 const arrive=ease(u/1.12), out=ease((u-4.81)/.84);
 const cam=sceneLens(u,{x:lerp(-.88,.43,arrive)+.54*glance-.36*out,z:.56+1.21*arrive+.45*glance-.2*out,y:1.60-.25*glance+.18*out,yaw:.04+.16*glance-.22*out,pitch:-.035-.188*glance+.079*out,roll:.028-.049*glance});
 const {P,surf}=spatialRoom(cam,3.25,7.4,1);
 for(let i=0;i<5;i++){
   let x=-2.8+i*1.17;
   surf([[x,1.66,7.30],[x+.92,1.66,7.30],[x+.92,2.74,7.30],[x,2.74,7.30]],'#4f637e','#7299a7');
 }
 const a=P(-1.3,2.38,7.14), size=propSize(P,-1.3,2.38,7.14,2);
 charts(a[0],a[1],size,size*.59,u);
 const boss=standing(P,-.39,0,5.42,2.22,-.20,0,ease((u-1.75)/.68)*(1-ease((u-3.43)/.6)),.93*ease((u-4.38)/.68));
 if(u<.36)holo(...boss.foot,boss.scale,-.21,1-u/.36,.85);
 else if(u<5.07)boss.draw();
 else holo(...boss.foot,boss.scale,-.20,(u-5.07)/.55,.95);
 const x1=-.49,x2=2.52,z1=Math.max(2.79,cam.z+.22),z2=4.17;
 surf([[x1,.91,z1],[x2,.91,z1],[x2,.91,z2],[x1,.91,z2]],'#677385','#b8b5ac');
 surf([[x1,.86,z1],[x2,.86,z1],[x2,.91,z1],[x1,.91,z1]],'#394657','#859595');
 const kb=P(.60,.93,2.97);
 c.save();c.translate(...kb);const kw=propSize(P,.6,.93,3.3,.50);
 c.transform(1,.055,-.34,.46,0,0);rr(-kw*.64,-8,kw*1.31,kw*.31,4,'#263647','#bdd0d0',2);
 for(let row=0;row<3;row++)for(let k=0;k<9;k++)rr(-kw*.57+k*kw*.13,row*kw*.083,kw*.09,kw*.045,1,'#8a9daa');
 c.restore();
 const m=P(1.18,1.70,3.90), sw=propSize(P,1.18,1.70,3.90,1.45);
 c.save();c.translate(...m);c.rotate(cam.roll+.029);
 rr(-sw*.46,-sw*.08,sw*.93,sw*.612,8,'#131e2d','#899db0',3);
 rr(-sw*.428,-sw*.052,sw*.866,sw*.544,4,'#1e354c');
 rect(-sw*.427,-sw*.052,sw*.867,sw*.09,'#536989');
 txt('   JOBTREE / TEAMS',-sw*.401,sw*.016,sw*.042,'#e8edfc',850,true);
 rr(-sw*.04,sw*.53,sw*.08,sw*.154,3,'#243442');rr(-sw*.17,sw*.661,sw*.34,sw*.038,3,'#273845');
 if(u<.72){txt('Conectando…',-sw*.382,sw*.17,sw*.064,'#e3eaff',800);}
 else{
  txt('Informes de jornada',-sw*.373,sw*.142,sw*.052,'#f7eed5',900);
  const rows=u<2.12?['Actual','FINAL.xlsx','FINAL_final.xlsx']:u<3.04?['FINAL_final_v3.xlsx','FINAL_final_v3_AHORA.xlsx','Batán está escribiendo…']:['Informe vigente publicado','Visto por: Ventas, Control','… y la taza de Batán'];
  for(let j=0;j<3;j++){const py=sw*(.211+j*.088);rr(-sw*.377,py-sw*.049,sw*.735,sw*.073,4,j===0?'#35586a':'#293d58');txt(rows[j],-sw*.354,py,sw*.043,j===2&&u>=3.04?'#dcfc80':'#ebf4f2',780);}
  if(u>3.46){rr(sw*.047,-sw*.053,sw*.360,sw*.079,3,'#eafb89');center('999+ AVISOS',sw*.231,sw*.006,sw*.037,'#25342c',900,true);}
 }
 c.restore();
 const mugPt=P(2.0,.96,3.56);if(u>2.04)mug(mugPt[0],mugPt[1]-22,.70);
 nearFrame(u,.80,1,'#4b586a');
}
function comicCard(x,y,w,h,label,title,color,tilt,progress,left){
 const q=ease(progress); if(q<=0)return;
 const bump=reduce.matches?0:Math.sin(q*Math.PI)*.072;
 c.save();c.globalAlpha=q;
 c.translate(x+(left?-1:1)*(1-q)*71,y+(1-q)*24);c.rotate(tilt+(.06*(1-q))*(left?-1:1));c.scale(.79+.21*q+bump,.79+.21*q+bump);
 const shape=[[-w*.5+14,-h*.5], [w*.5-10,-h*.5-7],[w*.5+2,h*.5-14],[w*.35,h*.5-5], [w*.29,h*.5+12],[w*.21,h*.5-5],[-w*.5,h*.5+3],[-w*.5-6,-h*.2]];
 poly(shape.map(([a,b])=>[a+6,b+7]),'#152333');
 poly(shape,color,'#122337',3.6);
 for(let k=0;k<5;k++)for(let j=0;j<4;j++)oval(w*.5-22-k*6,-h*.5+6+j*6,1.15,1.15,'#18344b36');
 center(label,0,-h*.23,15,'#304350',850,true);
 const lines=title.split('|'), max=lines.length>1?34:36;
 c.font='700 '+max+'px JobTreeCanvas';
 const fit=Math.max(12,Math.min(max,max*(w-23)/Math.max(...lines.map(v=>c.measureText(v).width))));
 lines.forEach((s,i)=>center(s,0,h*(lines.length>1?.085+i*.265:.235),fit,'#132739',900));
 c.restore();
}
function auroraFacade(x,y,w,h){
 const pts=[[x,y],[x+w-.14*w,y-18],[x+w-.14*w,y+h],[x,y+h]];
 poly([[x-21,y-12],[x+w*.86,y-31],[x+w+4,y+12],[x+w+4,y+h+7],[x-21,y+h+7]],'#29485a','#13283a',4);
 poly(pts,grad(x,y,x+w*.82,y+h,'#8ebec1','#426d89'),'#274657',3);
 poly([[x+w*.86,y-18],[x+w+4,y+12],[x+w+4,y+h+4],[x+w*.86,y+h]],'#294c67','#18394f',3);
 for(let row=0;row<6;row++){
  const yy=y+17+row*39;
  for(let col=0;col<13;col++){
   const d=(col+.5)/13, x1=x+12+d*(w*.83-24), h1=28;
   if(x1>x+w*.86-37)continue;
   poly([[x1,yy-d*15],[x1+27,yy-d*15-1],[x1+27,yy+h1-d*15],[x1,yy+h1-d*15]],
     (17*col+5*row)%11<3?'#d9deb1':'#598a9d','#5e8798',1);
   poly([[x1+5,yy-d*15],[x1+13,yy-d*15],[x1+5,yy+h1*.75-d*15]],'#e4efc769');
  }
  for(let col=0;col<3;col++){
   const x1=x+w*.87+col*25;
   poly([[x1,yy-16+col*6],[x1+17,yy-12+col*6],[x1+17,yy+12+col*6],[x1,yy+8+col*6]],'#49798e','#326177',1);
  }
 }
 const entry=x+w*.25, size=w*.42, low=y+h;
 poly([[entry-29,low-108],[entry+size+17,low-112],[entry+size+17,low+5],[entry-29,low+5]],'#274c61','#172839',4);
 for(let i=0;i<5;i++){const g=entry-20+i*(size+28)/5;rr(g,low-82,(size-16)/5,84,2,'#749faf','#406f88',2);poly([[g+4,low-79],[g+21,low-79],[g+5,low-18]],'#e4f4d648');}
 poly([[entry-35,low-103],[entry+size+16,low-108],[entry+size+39,low-90],[entry-12,low-87]],'#e1d6aa','#263844',3);
 const sx=x+w*.31, sy=y+13;
 rr(sx,sy,w*.37,48,4,'#1b394e','#b2c9ae',2);center('J O B T R E E',sx+w*.185,sy+34,27,'#edf3cd',900,true);
}
const teaserCast={};
/* V3 companion, articulated in its own local frame. The motion is sampled
   each frame, so tail, head, paws and balance do not need extra timers. */
(function(J){
'use strict';
const PI=Math.PI,TAU=PI*2,INK='#18162c',LIME='#ccfa35';
const clamp=n=>Math.min(1,Math.max(0,n));
const yaw=([x,h,z],a)=>[x*Math.cos(a)+z*Math.sin(a),h,z*Math.cos(a)-x*Math.sin(a)];
J.drawDogMesh=function(rig,list,t,o){
 const a=o.amount==null?1:clamp(o.amount);if(a<.001)return;
 const f=o.face||'front',angle=({front:0,back:PI,left:1.13,right:-1.13}[f]||0);
 const gaze=o.gaze||0,act=o.action||'look',step=(act==='run'?Math.sin(TAU*3.3*t)*7:0);
 const close=act==='sniff'?.73+.25*Math.sin(TAU*.98*t):act==='brace'?.30:0;
 const energy=o.energy==null?1:o.energy;
 const swing=act==='brace'?.18:1,bounce=act==='jump'?17*energy*Math.abs(Math.sin(t*PI*1.6)):Math.abs(step)*.36;
 const headYaw=-gaze*.64+Math.sin(t*2.85)*.13*swing;
 const tmp=[],brown='#bd8357',light='#e5b581',dark='#6d4b48',cream='#ffd5a1';
 rig.box(tmp,[0,26,4],[31,30,51],[brown,light,'#ac734c','#815346'],INK,1.8);
 rig.box(tmp,[0,37,-9],[38,7,22],[LIME,'#dfff70','#7b9d24'],INK,1.4);
 const wag=k=>swing*Math.sin(t*TAU*2.25+k);
 rig.link(tmp,[0,32,25],[10*wag(0),48,39],5,4,[brown,light,dark]);
 rig.link(tmp,[10*wag(0),48,39],[16*wag(.6),55+wag(0)*3,48],4,2,[light,brown,dark]);
 for(let k of [-1,1])for(let j of [-1,1]){
  const raise=act==='paw'&&j<0&&k>0?energy*(11+7*Math.sin(t*5)):Math.max(0,k*j*step);
  rig.box(tmp,[k*10,9+raise,j*18+(j<0?-raise:0)],[12,18,15],[brown,light,'#805448',cream],INK,1.4)
 }
 const headStart=tmp.length;
 rig.box(tmp,[0,43,-24],[35,33,30],[brown,light,'#cf9b6f','#ac734c'],INK,2);
 rig.box(tmp,[0,33,-43],[26,16,14],[cream,cream,'#dfa976','#bc895e'],INK,1.7);
 rig.box(tmp,[0,38,-51],[12,8,6],['#252235','#423344','#302c3a'],INK,1.3);
 for(let k of [-1,1]){
  rig.box(tmp,[k*20,41+1.6*wag(k),-24],[12,29,15],[dark,'#956950','#56394a','#714b43'],INK,1.5);
  const eye=5.5*(Math.cos(t*2.1+.46)>.992?.18:1);
  rig.face(tmp,[[k*10-3,48-eye/2,-40],[k*10+3,48-eye/2,-40],[k*10+3,48+eye/2,-40],[k*10-3,48+eye/2,-40]],'#1d1b2a',null);
  if(eye>1)rig.face(tmp,[[k*10,49,-41],[k*10+2,49,-41],[k*10+2,51,-41],[k*10,51,-41]],'#fff8e5',null);
 }
 if(act==='paper'){
  rig.face(tmp,[[-17,30,-53],[17,30,-53],[20,10,-61],[-15,10,-61]],'#faf6ff',INK,1.1);
  rig.face(tmp,[[-11,24,-56],[11,24,-56],[11,22,-57],[-11,22,-57]],'#a594bb',null)
 }else if(act!=='brace'){
  rig.box(tmp,[0,25,-48],[6,6+2*wag(0),6],['#f5828e','#ffadb3','#eb5c79'],INK,1)
 }
 const [dx,dy,dz]=o.center||[0,0,0];
 for(let i=0;i<tmp.length;i++){
  const m=tmp[i];list.push({...m,bias:!m.e?-5:0,a:Math.min(1,a*3),p:m.p.map(v=>{
   if(i>=headStart){
    const q=yaw([v[0],v[1],v[2]+16],headYaw);
    v=[q[0],q[1]-close*(13-.35*q[2])+1.5*Math.sin(t*4),q[2]-16+close*3]
   }
   const p=yaw(v,angle);
   return [p[0]*a+dx,p[1]*a+dy+bounce,p[2]*a+dz]
  })})
 }
};
})(teaserCast);

const dogRig={
 face(list,p,c,e='#18162c',w=1.8){list.push({p,c,e,w});},
 band(list,secs,cols,edge='#18162c',w=1.8){
  for(let i=0;i<secs.length-1;i++){const a=secs[i],b=secs[i+1];for(let j=0;j<a.length;j++){const k=(j+1)%a.length;this.face(list,[a[j],a[k],b[k],b[j]],cols[j%cols.length],edge,w);}}
  this.face(list,secs[0],cols[cols.length-1],edge,w);this.face(list,secs[secs.length-1],cols[0],edge,w);
 },
 box(list,[x,h,z],whd,cols,edge='#18162c',w=1.8){
  const [a,b,d]=whd.map(v=>v/2), sec=zz=>[[x-a,h-b,zz],[x+a,h-b,zz],[x+a,h+b,zz],[x-a,h+b,zz]];
  this.band(list,[sec(z-d),sec(z+d)],cols,edge,w);
 },
 link(list,p,q,r1,r2,cols){
  let v=q.map((x,i)=>x-p[i]);const l=Math.max(.01,Math.hypot(...v));v=v.map(x=>x/l);
  let u=[v[1],-v[0],0],n=Math.hypot(...u);u=n>.01?u.map(x=>x/n):[1,0,0];
  const w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
  const sec=(p,r)=>Array.from({length:6},(_,j)=>p.map((x,i)=>x+r*(Math.cos(j*Math.PI/3)*u[i]+Math.sin(j*Math.PI/3)*w[i])));
  this.band(list,[sec(p,r1),sec(q,r2)],cols,'#18162c',1.55);
 }
};
function dogAt(cam,P,u,x,z,action){
 const mesh=[];
 teaserCast.drawDogMesh(dogRig,mesh,u,{action,face:action==='run'?'left':'front',gaze:.04,energy:1});
 const scale=.0108, base=P(x,.008,z), side=P(x+.36,.008,z);
 oval(base[0],base[1],Math.max(6,Math.abs(side[0]-base[0])),Math.max(3,Math.abs(side[0]-base[0])*.32),'#121d2a79');
 const q=mesh.map((f,i)=>{
   const v=f.p.map(([xx,yy,zz])=>[x+xx*scale,yy*scale,z+zz*scale]);
   const depth=v.reduce((s,[cx,cy,cz])=>s+(cz-cam.z)*Math.cos(cam.yaw)+(cx-cam.x)*Math.sin(cam.yaw),0)/v.length;
   return{f,v,depth:depth+(f.bias||0)*.010,i};
 });
 q.sort((a,b)=>b.depth-a.depth||a.i-b.i);
 for(const {f,v} of q)poly(v.map(p=>P(...p)),f.c,f.e,Math.max(.8,Math.min(3,f.w*2/(z-cam.z))));
}
function frontage(cam){
 const P=(x,y,z)=>hallLens(cam,x,y,z);
 const walk=cam.z+.11;
 function p(verts,col,edge,n=8){
  const coords=verts.flatMap((a,i)=>Array.from({length:n},(_,j)=>a.map((v,k)=>lerp(v,verts[(i+1)%verts.length][k],j/n)))).map(v=>P(...v));
  poly(coords,col,edge,1.3);
 }
 rect(0,0,W,H,grad(0,0,0,455,'#4d788f','#e9cc99'));
 oval(756,82,163,143,radial(756,82,163,'#ffeab075','#fff1ca00'));
 p([[-21,0,walk],[21,0,walk],[21,0,37],[-21,0,37]],'#334f63');
 p([[-21,.029,.6],[21,.029,.6],[21,.029,8],[-21,.029,8]],grad(0,290,0,570,'#6c8989','#486874'));
 p([[-21,.033,.61],[21,.033,.61],[21,.033,.79],[-21,.033,.79]],'#d6ceae');
 for(let i=-11;i<=11;i++)p([[i*.85,.038,walk],[i*.85+.015,.038,walk],[i*.85+.015,.038,8],[i*.85,.038,8]],'#9eb6a599',null,18);
 for(let z=-4;z<8;z+=.7)if(z>walk)p([[-17,.037,z],[17,.037,z],[17,.036,z+.015],[-17,.036,z+.015]],'#a9beaa75',null,18);
 for(let i=-6;i<=6;i++)p([[i*.61,.042,-.88],[i*.61+.33,.042,-.84],[i*.61+.33,.041,.47],[i*.61,.041,.47]],'#dbe2c596');
 function tower(x,w,h,z,d,tones){
   p([[x,0,z+d],[x+w,0,z+d],[x+w,h,z+d],[x,h,z+d]],tones[1]);
   p([[x+w,0,z],[x+w,0,z+d],[x+w,h,z+d],[x+w,h,z]],tones[1],'#285266');
   p([[x,0,z],[x+w,0,z],[x+w,h,z],[x,h,z]],tones[0],'#173b53');
   p([[x,h,z],[x+w,h,z],[x+w,h,z+d],[x,h,z+d]],tones[2],'#264555');
   for(let row=.76;row<h-.43;row+=.69){
    for(let col=x+.32;col<x+w-.34;col+=.57){
     const y=row,z1=z-.025;
     p([[col,y,z1],[col+.42,y,z1],[col+.42,y+.46,z1],[col,y+.46,z1]],(Math.floor(col*9+row*8)%7===0?'#dedab2':'#79a4b1'),'#587e91',3);
     p([[col+.04,y+.39,z1-.003],[col+.23,y+.42,z1-.003],[col+.04,y+.16,z1-.003]],'#d3e4cc55',null,3);
    }
    for(let col=z+.23;col<z+d-.16;col+=.67){const wx=x+w+.027;
     p([[wx,row,col],[wx,row,col+.48],[wx,row+.42,col+.48],[wx,row+.42,col]],'#4b8196','#446b7f',3);
    }
   }
 }
 tower(-12,4.7,4.9,16.2,3.1,['#6c8c97','#4e7488','#7896a0']);
 tower(7,5.3,4.3,12.6,3.5,['#6b8895','#43647a','#7c969b']);
 tower(-5.8,11.2,6.35,5.72,3.5,['#719da6','#355d78','#b9c4b6']);
 tower(3.35,2.2,7.55,6.52,2.69,['#648ba2','#365a76','#b0c3c0']);
 p([[-2.33,0,5.60],[2.33,0,5.60],[2.33,2.63,5.60],[-2.33,2.63,5.60]],'#203e54','#a1b7af');
 for(let i=0;i<5;i++){let x=-2.22+i*.88;p([[x,.07,5.57],[x+.79,.07,5.57],[x+.79,2.45,5.57],[x,2.45,5.57]],'#547f90','#2a5670',5);}
 p([[-2.67,2.54,4.96],[2.56,2.54,4.96],[2.56,2.78,5.62],[-2.67,2.78,5.62]],'#e0d7ad','#35576b');
 p([[-1.42,3.25,5.59],[1.42,3.25,5.59],[1.42,3.93,5.59],[-1.42,3.93,5.59]],'#214458','#c5d9b1');
 const top=P(0,3.71,5.567); const sz=Math.max(18,propSize(P,0,3.71,5.567,.30));
 c.save();c.translate(...top);c.rotate(cam.roll);center('J O B T R E E',0,sz*.32,sz,'#ecf1cf',900,true);c.restore();
 for(const x of [-3.7,3.88]){
   const q=P(x,0,2.5), r=P(x,1.64,2.5), rad=Math.max(9,(q[1]-r[1])*.19);
   line(q[0],q[1],r[0],r[1],'#6d6953',Math.max(3,rad*.29));
   oval(r[0],r[1],rad*1.20,rad*1.35,'#42665e');oval(r[0]-rad*.62,r[1]+rad*.31,rad*.97,rad*1.16,'#628474');
 }
 return{P,p};
}
function endCard(u){
 const settle=ease(u/1.17), recoil=ease((u-3.11)/.26)*(1-ease((u-3.51)/.77)), sniff=ease((u-4.63)/.66);
 const reduced=reduce.matches?0:1;
 const lo=(Math.sin(u*22)*.03+Math.sin(u*7.2)*.032)*(1-settle)*reduced;
 const cam=sceneLens(u,{x:.03+.36*(1-settle)+.35*recoil-.13*sniff,y:1.58+.17*(1-settle)-.30*recoil-.15*sniff,z:-3.12-1.46*(1-settle)-.42*recoil,yaw:.019-.12*(1-settle)+.11*recoil+.105*sniff,pitch:.023+.11*(1-settle)-.21*recoil-.173*sniff,roll:reduced*(lo-.21*(1-settle)+.113*recoil-.074*sniff)});
 const {P,p}=frontage(cam);
 const cards=[
  [-2.29,1.91,1.73,'01 / ENTREVISTA','La primera|entrevista','#f8d28b',-.097,.35],
  [2.26,1.92,1.82,'02 / DEPÓSITO','Último|turno','#b4dfce',.102,.58],
  [-2.31,.79,1.61,'03 / VENTAS','Antes de salir|a la ruta','#cdb8ef',.080,.86],
  [2.24,.87,1.59,'04 / ANÁLISIS BI','Un pedido|de más','#f0bbac',-.068,1.14]
 ];
 for(let i=0;i<cards.length;i++){
  const [x,y,z,lab,title,col,tilt,at]=cards[i], q=P(x,y,z);
  const tap=i===3?Math.sin((u-3.08)*17)*Math.exp(-Math.max(0,u-3.08)*3.45)*clamp((u-3.08)*5):0;
  const d=propSize(P,x,y,z,2.58),w=Math.min(268,Math.max(223,d));
  const px=x<0?Math.max(w/2+25,q[0]-17):Math.min(W-w/2-25,q[0]+19);
  const py=q[1]+(i<2?-8:8);
  comicCard(px,py,w,i<2?103:108,lab,title,col,tilt+cam.roll+tap*reduced*.28,(u-at)/.47,x<0);
 }
 const b=standing(P,-.21,0,.51,2.22,-.042,0,0,-1);
 b.draw();
 if(u>2.61){
   const enter=ease((u-2.62)/.89), dash=ease((u-3.49)/.91), yaw=ease((u-4.12)/.65),
     x=lerp(3.42,.45,enter)-.15*dash+.45*yaw, z=lerp(.82,-.49,enter)-.86*dash+.39*yaw;
   dogAt(cam,P,u,x,z,u<3.91?'run':u<5.12?'sniff':'look');
 }
 if(u>3.12&&u<3.82&&!reduce.matches){
   const f=ease((u-3.12)/.62);c.save();c.globalAlpha=(1-f)*.8;
   const tip=P(1.89,.39,.95);
   for(let i=0;i<7;i++)line(tip[0]+i*5,tip[1]-16+i%2*14,tip[0]+27+i*8,tip[1]-24+i%3*12,'#fff2c8',2.2);
   c.restore();
 }
 const title=ease((u-1.69)/.57)*(1-ease((u-2.80)/.38))+.86*ease((u-5.35)/.34);
 if(title>0){c.save();c.globalAlpha=Math.min(1,title);rr(345,483,270,43,5,'#182c40','#e4efc6',2);center('JOBTREE WORLD',480,513,28,'#ddf48c',900);c.restore();}
 depotEdgeOptics();
 if(u<.23)rect(0,0,W,H,'rgba(8,15,22,'+(1-ease(u/.23))+')');
}
const subs=[
 [[0,'Lucía: Batán, ¿trajiste la credencial?'],[1.58,'Batán: Sí, mirá.'],[2.76,'Lector: Fichaje registrado. Taza de Batán.'],[3.68,'Lucía: La taza ya está en horario. Vos no.']],
 [[0,''],[1.28,'Batán: El lote se levanta del pallet y se apoya en la cinta.'],[3.76,'Batán: Ahora esperá al lector.'],[4.77,'Batán: ¿Quién quiso despachar mi café?'],[5.63,'']],
 [[0,'Ventas: ¿Cuál de todos es el informe?'],[1.72,'Batán: El vigente. Si dice FINAL_final, no te confíes.'],[3.11,'Teams: Informe visto por… la taza de Batán.'],[4.30,'Batán: Por fin alguien que lee los mensajes.'],[5.19,'']],
 [[0,''],[6.38,'Yo soy Batán.']],
 [[0,''],[4.05,'Batán: Dejalo. Él sí fichó.'],[5.30,'']]
];
const scenes=[recepPOV,depotPOV,salesPOV,office,endCard];
function soundAt(t){
 if(!snd||!audio)return;
 if(lastTone<23.58&&t>=23.58&&'speechSynthesis' in window){
   const v=speechSynthesis.getVoices().filter(x=>x.localService && /^es(?:[-_]|$)/i.test(x.lang));
   const voice=v.find(x=>/^es[-_]AR$/i.test(x.lang))||v.find(x=>/^es[-_](MX|US)$/i.test(x.lang))||v[0];
   if(voice){const words=new SpeechSynthesisUtterance('Yo soy Batán.');words.voice=voice;words.lang=voice.lang;words.pitch=.77;words.rate=.88;speechSynthesis.speak(words);}
 }
 let keys=[.15,2.43,4.65,5.36,6.45,7.57,8.45,9.30,10.06,10.94,11.6,12.05,12.72,13.42,16.65,17.35,17.63,17.92,18.19,18.47,18.73,18.96,19.2,19.42,19.64,19.86,20.08,20.47,26.34,26.65,26.96,27.22,27.64,29.15,29.49,30.04];
 for(const [i,p] of keys.entries())if(t>=p&&lastTone<p){let now=audio.currentTime;let o=audio.createOscillator(),g=audio.createGain();const foot=p>17, hit=p>20.4;o.type=foot||i%4===0?'triangle':'sine';o.frequency.setValueAtTime(hit?94:foot?141+(i%3)*22:i%3===0?490:700+i*15,now);o.frequency.exponentialRampToValueAtTime(hit?26:foot?48:i%3===0?210:390,now+.13);g.gain.setValueAtTime(hit?.21:foot?.095:.07,now);g.gain.exponentialRampToValueAtTime(.0001,now+.17);o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+.19);}lastTone=t;
}
let lastTone=-1;
function frameCode(t){
 const f=Math.min(D*30,Math.max(0,Math.floor(t*30+.001)));
 return '00:00:'+String(Math.floor(f/30)).padStart(2,'0')+':'+String(f%30).padStart(2,'0');
}
function viewfinder(t){
 // Camera metadata is part of the image, separate from the playback controls.
 const pad=34,bottom=H-pad,right=W-pad,len=48;
 c.save();c.shadowColor='#061014';c.shadowBlur=7;
 for(const [x,y,sx,sy] of [[pad,pad,1,1],[right,pad,-1,1],[pad,bottom,1,-1],[right,bottom,-1,-1]]){
  line(x,y,x+len*sx,y,'#eff7ef',2.8);
  line(x,y,x,y+len*sy,'#eff7ef',2.8);
 }
 rr(49,52,35,16,1,null,'#f6fff3',2);rect(85,57,4,6,'#f6fff3');rect(52,55,8,10,'#f6fff3');rect(62,55,8,10,'#f6fff3');
 oval(822,66,5.5,5.5,running?'#ff493a':'#89666a');txt(running?'REC':'PAUSA',837,73,21,'#fffef5',900);
 oval(480,285,2.4,2.4,'#fafff7e0');
 txt('HD   30',49,514,15,'#f7fff3',900,true);
 const code=frameCode(t);c.font='700 24px JobTreeCanvas';
 txt(code,911-c.measureText(code).width,513,24,'#fffdf4',900,true);
 c.restore();
}
function draw(){
 let i=0;while(i<scenes.length-1&&t>=cut[i+1])i++;
 let u=t-cut[i];
 c.save();rect(0,0,W,H,"#213842");scenes[i](u);
 c.fillStyle=radial(490,242,574,'#10172a00','#09121cb4');c.fillRect(0,0,W,H);
 for(let y=2;y<H;y+=6)rect(0,y,W,1,'#bce6cb09');
 if(i>0&&i<3&&u<.21&&!reduce.matches){const a=1-u/.21;rect(0,0,W,H,'rgba(114,209,191,'+(.31*a)+')');for(let j=0;j<9;j++)rect(0,(41+j*73+80*u)%H,W,4+(j%3)*5,'rgba(224,250,188,'+(.38*a)+')')}
 if(i===3&&t>=25.88)rect(0,0,W,H,'#080f16');
 c.restore();
 viewfinder(t);
 let phrase=subs[i][0][1];for(const [at,s] of subs[i])if(u>=at)phrase=s; $('line').parentElement.hidden=!phrase;
 if(i===3&&t>=25.88)$('line').parentElement.hidden=true; if(phrase!==lineCache){$('line').textContent=phrase;lineCache=phrase}
 if(i!==lastScene){$('camera').textContent=labels[i];document.querySelectorAll('.sceneTab').forEach((b,j)=>b.setAttribute('aria-current',j===i?'true':'false'));lastScene=i}
 $('seek').value=t;$('time').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
}
function renderState(){const end=t>=D; $('play').textContent=running?'Ⅱ Pausar':(end?'↻ Repetir':'▶ Reproducir');$('state').textContent=running?'REPRODUCIENDO':end?'FIN DEL TURNO':'PAUSA';}
function stopVoice(){if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();}
function seek(to){stopVoice();t=Math.min(D,Math.max(0,to));lastTone=t;draw();renderState();}
function toggle(){if(t>=D){seek(0);running=true}else running=!running;if(!running)stopVoice();renderState();draw();}
$('play').onclick=toggle;cv.onclick=toggle;
$('watch').onclick=()=>{seek(0);running=true;renderState();};
$('seek').oninput=e=>seek(+e.target.value);
document.querySelectorAll('.sceneTab').forEach(b=>b.onclick=()=>{seek(cut[+b.dataset.i]+.26)});
$('sound').onclick=async()=>{snd=!snd;if(!snd)stopVoice();if(snd){try{audio||=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();lastTone=t;}catch{snd=false;}}$('sound').textContent=snd?'♬ Sonido: sí':'♬ Sonido: no';$('sound').setAttribute('aria-pressed',String(snd));};
function tick(now){
 if(last===null)last=now;
 if(running){
  const next=t+Math.max(0,Math.min(.05,(now-last)/1000));
  if(next>=D){if(t<D)soundAt(D);stopVoice();t=next%D;lastTone=-1;}else t=next;
  draw();soundAt(t);
 }
 last=now;requestAnimationFrame(tick);
}
const menu=$('more'), toolsEl=$('playerTools');
menu.onclick=()=>{const open=toolsEl.classList.toggle('isOpen');menu.setAttribute('aria-expanded',String(open));};
window.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLElement && /^(INPUT|BUTTON)$/.test(e.target.tagName))return;
 if(e.code==='Space'||e.code==='KeyK'){e.preventDefault();toggle();}
 else if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();seek(t+(e.code==='ArrowRight'?1:-1));}
 else if(e.code==='KeyM')$('sound').click();
 else if(/^Digit[1-5]$/.test(e.code))seek(cut[+e.code.at(-1)-1]+.26);
 else if(e.code==='Escape'){toolsEl.classList.remove('isOpen');menu.setAttribute('aria-expanded','false');}
});
draw();renderState();if(document.fonts)document.fonts.load("700 18px JobTreeCanvas").then(()=>draw()).catch(()=>{});requestAnimationFrame(tick);
