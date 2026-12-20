// An isolated sparring round: use the live engine without adding an unlock to saves.
import {createRounds} from './tactics.mjs';
export const powers=[
  {name:'Rayo de prisma',fx:'prism',damage:3,cooldown:4,detail:'El rayo quita 3 de vida'},
  {name:'Coraza espejo',fx:'mirror',stance:'reflect',cooldown:5,detail:'Bloquea y devuelve 2 de daño'},
  {name:'Pulso de ámbar',fx:'amber',heal:2,cooldown:5,detail:'Recupera 2 de vida para Brasa'}
];
export function trial(slot){
  const catalog={nimbo:powers};
  const game=createRounds({room:'ruins',party:['nimbo'],equipped:{nimbo:slot},hp:3,names:catalog,techniques:catalog});
  game.act('skill:nimbo');
  return game;
}
export async function duelRenderer(canvas){
  const c=canvas.getContext('2d'),images={};
  await Promise.all(['ruins','hero-ember','nimbo','rivals'].map(async id=>{
    const img=new Image();
    img.src=new URL('./assets/'+id+'.png',import.meta.url);
    await img.decode();
    images[id]=img;
  }));
  c.imageSmoothingEnabled=false;
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function text(str,x,y,size,color,align='center'){
    c.fillStyle=color;c.textAlign=align;c.font='bold '+size+'px Georgia, serif';c.fillText(str,x,y);
  }
  const cyan='#73fff2',gold='#ffca68',white='#ffffdd';
  function star(x,y,r,color){box(x-r,y,2*r+1,2,color);box(x,y-r,2,2*r+1,color);box(x,y,2,2,white)}
  function ray(x,y,to,end,color){
    for(let i=0;i<=100;i++){
      const a=x+(to-x)*i/100,b=y+(end-y)*i/100;
      box(a,b-5,3,11,color+'48');box(a,b-2,3,5,color);box(a,b,3,2,white);
    }
  }
  function actor(id,pose,x,flip=false){
    c.save();c.translate(Math.round(x),355);if(flip)c.scale(-1,1);
    box(-27,-3,54,6,'#100d20aa');c.drawImage(images[id],pose*80,0,80,80,-46,-93,93,93);c.restore();
  }
  return function render(slot,s,reduced=false){
    const casting=s.mode==='player',wind=s.mode==='wind',reply=s.mode==='reply';
    const p=reduced ? .55 : s.progress,impact=reply&&!reduced?Math.sin(Math.PI*p):0;
    const shell=slot===1,heal=slot===2;
    const pose=casting?(shell?[1,5,3,3]:heal?[1,2,7,7]:[0,1,2,6])[Math.min(3,Math.floor(p*4))]:
      shell&&(wind||reply&&p<.8)?3:0;
    const wolf=327-(wind&&!reduced?p*66:reply&&!reduced?66*(1-p):0);
    c.drawImage(images.ruins,-16,-28,442,542);
    actor('hero-ember',48,65-(shell?0:impact*7));
    actor('nimbo',pose,171,heal&&casting);
    actor('rivals',wind?1:reply&&p<.35?2:slot===0&&casting&&p>.53?3:0,wolf);
    // The lens shoots forward, armor reflects on contact, the raised leg sends light home.
    if(slot===0&&casting){
      const x=191,y=318;
      star(x,y,3+Math.round(7*p),cyan);
      if(p>.3)ray(x,y,Math.min(310,x+500*(p-.3)),319,cyan);
      if(p>.54)for(let i=0;i<12;i++)star(310+Math.sin(i*3)*70*(p-.54),319+Math.cos(i*3)*70*(p-.54),2,cyan);
    }
    if(shell&&s.mode!=='choose'){
      for(let i=0;i<60;i++){
        const a=i*.052;box(170+53*Math.cos(a),352-79*Math.sin(a),4,4,i%5? '#bf9bff':white);
      }
      if(reply&&p<.85){ray(220,325,wolf,318,'#e8aaff');star(wolf,318,9,white)}
    }
    if(heal&&casting){
      for(let i=0;i<12;i++){
        const t=Math.max(0,Math.min(1,p*1.65-i*.045));
        star(147-78*t,318-49*Math.sin(t*Math.PI),i%3?2:4,gold);
      }
      if(p>.56)for(let i=0;i<6;i++)star(45+i*8,328-85*(p-.56)-i%2*18,4,gold);
    }
    if(!shell&&reply&&p<.48)for(let i=0;i<3;i++)ray(44+i*10,329,62+i*10,301,'#ff7565');
    box(12,22,386,109,'#0e1028ed');box(12,22,386,2,gold);
    text('NIMBO   ·   0'+(slot+1)+' / 03',205,51,16,gold);
    text(powers[slot].name,205,85,28,white);
    text(powers[slot].detail,205,113,17,'#d2d9fc');
    for(const [x,label,hp,max,color] of [[14,'Brasa',s.hp,5,cyan],[214,'Lobo',s.enemy,10,'#ff9374']]){
      box(x,375,182,54,'#0e1028ed');text(label+'   '+hp+' / '+max,x+91,400,17,white);
      box(x+12,410,158,7,'#413649');box(x+12,410,158*hp/max,7,color);
    }
    box(14,440,382,44,'#0e1028ee');
    text(casting?'Nimbo usa '+powers[slot].name:wind?'El lobo prepara un zarpazo':reply?s.message:'Fin del turno',205,468,17,gold);
  };
}
