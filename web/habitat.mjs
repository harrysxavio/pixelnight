// Each row uses the clock for gestures and distance for grounded locomotion.
// Effects share the pose clock. Pausing therefore freezes every particle.
const encounters = {
  luma: [0,0,0,1,6,6,1,0,0,1,7,7,1,0],
  mora: [0,1,2,3,4,5,0,1,2,3,4,5,0,0,0,0,0,0,0,0],
  warden: [0,0,0,1,2,2,3,1,0,0]
};
export function encounterPose(id,time,calm,warning,hurt,reduced){
  const seq=encounters[id], tick=time*(id==='mora'?10:5);
  const phase=reduced?0:tick%seq.length;
  const pose=calm?0:warning?6:hurt?7:seq[Math.floor(phase)];
  return {pose,phase};
}

// Surface responses use integer rectangles like the rest of the renderer.
export function habitat(rect,id,x,y,phase,calm,reduced){
  if(id==='mora'){
    // Branch pinned to the talons. Two taps, then a long rest.
    for(let i=0;i<13;i++){
      const h=y+Math.floor(i*i/18);
      rect('#352539',x-19+i*5,h,6,6);
      rect(i%2?'#698058':'#98a36a',x-19+i*5,h,6,2);
    }
    const t=(phase%6)/4;
    if(!calm&&!reduced&&phase<12&&t<1){
      for(let i=-2;i<=2;i++)rect('#f1d38c',x+i*(6+13*t),y-3-(13+i)*4*t*(1-t),2,2);
    }
  }else if(id==='luma'){
    // A shallow pool receives the ripple and the antler reflection.
    for(let i=0;i<5;i++)rect(['#132637','#214156','#2c5364','#24485f','#1b354b'][i],x-40+i*i,y-2+i*2,80-i*i*2,2);
    const k=reduced?0:phase%7/7;
    for(const side of [-1,1])for(let i=0;i<3;i++){
      rect(i===0?'#acf1dc':'#5a9eae',x+side*(13+15*k+i*3)-6,y+i*2,12-i*3,1);
    }
    if(phase>=10&&phase<12)rect('#fff3bd',x-1,y+1,4,2);
  }else if(id==='warden'){
    // Salt breaks on the closing cel, never during anticipation.
    const t=(phase-6)/3;
    for(const side of [-1,1])for(let i=0;i<6;i++){
      const fly=!calm&&!reduced&&t>=0&&t<1;
      rect(i%2?'#bdd5dc':'#918faa',x+side*(23+i*3+(fly?13*t:0)),y+1-(fly?(i+2)*12*t*(1-t):0),3,2);
    }
  }
}

export function trailEffect(rect,id,x,y,cycle,dir,water){
  const t=(cycle*2)%1;
  if(id==='frost'){
    // Frost leaves one quiet, short-lived crystal trace on a grounded contact.
    if(t<.16){
      const spread=Math.round(3*t/.16);
      rect('#4a8fb0',x-dir*(7+spread),y-1,4+spread,2);
      rect('#b8eff1',x-dir*(9+spread),y-4,2,2);
    }
  }else if(id==='nimbo'||id==='bito'){
    // Mechanical feet echo a grounded biped cycle: a small cue lands on contact.
    // Stone/soil sheds two dim grains; shallow water spreads a quiet teal ring.
    if(t<.16){
      const spread=Math.round(3*t/.16);
      if(water){
        rect('#3d8b91',x-dir*(7+spread),y-1,5+spread*2,1);
        rect('#a4ead9',x-dir*(8+spread),y-3,2,1);
      }else{
        rect('#56495d',x-dir*(6+spread),y-2,4,2);
        rect('#d5a265',x-dir*(9+spread),y-5,2,1);
      }
    }
  }else if(id==='velaria'||id==='tizara'){
    const wing=id==='velaria';
    for(let i=0;i<4;i++){
      const k=(t+i)/4;
      rect(wing?'#8adace':'#ffa856',x-dir*(19+20*k),y-(wing?24:37)-Math.sin(k*6)*4+(wing?14:-16)*k,2,2);
    }
  }else{
    for(let i=0;i<4;i++){
      rect(water?'#85d5da':i%2?'#93715c':'#b09c79',x-dir*(9+15*t+i*2),y-4*t*(1-t)*(i+2),water?5:2,1);
    }
  }
}
