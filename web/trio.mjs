// Art is always whole. Time selects the drawing, never stretches it.
export function trioPose(id,fx,p,clock,casting=false,walking=false){
  if(id==='velaria'){
    const wing=[8,9,10,11,10,9][Math.floor(clock*18)%6];
    return {cel:wing,dy:Math.round(3*Math.sin(clock*6.28))};
  }
  if(casting){
    const base=id==='rumbar'?0:4;
    return {cel:base+(p<.1?1:p<.22?2:p<.64?3:0)};
  }
  if(id==='rumbar'){
    if(fx==='listen')return {cel:p<.26?0:1};
    if(fx==='charge')return {cel:p<.17?1:p<.4?0:2};
    if(fx==='wave')return {cel:p<.45?3:0};
    if(fx==='open')return {cel:0};
    if(!walking&&clock%4>2.6)return {cel:clock%4>3&&clock%4<3.65?1:0};
  }
  if(id==='tizara'){
    if(fx==='fire')return {cel:p<.12?4:p<.26?5:p<.4?6:p<.79?7:5};
    if(!walking&&clock%5>4)return {cel:4};
  }
  return null;
}

// Pollination follows a shallow arc out and back. The center of the body
// lies 30 pixels above the bottom of the wing atlas.
export function pollination(from,to,p){
  const t=Math.min(1,p/.44,(1-p)/.29);
  const a=t*t*(3-2*t);
  return {x:Math.round(from+(to-18-from)*a),lift:Math.round(57-39*a+35*Math.sin(Math.PI*a))};
}

export function impact(rect,x,y,p,color){
  // A burst starts at contact, dissipates, then leaves no screen residue.
  if(p<0||p>=1)return;
  for(let i=0;i<14;i++){
    const side=i%2===0?1:-1;
    const rise=(i%5+2)*4;
    rect(color[i%3],x+side*(5+(12+(i*7)%22)*p),y-rise*4*p*(1-p),p<.65?3:1,2);
  }
}
