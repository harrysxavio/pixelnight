import {MOVES, SKILLS} from './skills.mjs';

// Name, safe response, damage. Opening rhythm and order differ per rival.
const patterns = {
  ruins:[['Zarpazo','dodge',2],['Embestida','dodge',2],['Aullido','guard',2]],
  grove:[['Polen','guard',2],['Picado','dodge',3],['Esporas','guard',2]],
  causeway:[['Pinza','dodge',3],['Oleaje','guard',2],['Coraza','guard',3]],
  shrine:[['Resonancia','guard',2],['Campanada','dodge',2],['Marea','guard',3]],
};
const affinities={ruins:['tizara','luma'],grove:['rumbar','tizara'],causeway:['luma','tizara'],shrine:['velaria','luma']};
export const vitality={ruins:28,grove:30,causeway:34,shrine:36};
function bonus(room,id,move){
  if(!move.damage)return 0;
  const [weak,resists]=affinities[room];
  return weak===id?1:resists===id?-1:0;
}
export function describeMove(room,id,index){
  if(!affinities[room])return '';
  const move=MOVES[id][index];
  if(move.stance)return 'Frena cualquier patrón.';
  if(move.interrupt)return 'Cancela el ataque rival.';
  return ['Resiste: −1.','', 'Debilidad: +1.'][1+bonus(room,id,move)];
}

export function createBattle({room,party,equipped,hp,encounter}){
  const moves=patterns[room], maxEnemy=vitality[room];
  const s={hp,enemy:maxEnemy,maxEnemy,tactical:false,cooldown:0,attackWait:0,fx:'',progress:0,cast:'',
    message:`${encounter ?? moves[0][0]} · Observá la señal.`,outcome:'',remaining:4,duration:4};
  let turn=0,stance='',opening=0,fxLength=0;
  const pattern=()=>moves[turn%moves.length];
  function show(fx,message,cast=''){
    Object.assign(s,{fx,cast,progress:0,message});fxLength=cast?.9:.6;
  }
  function hit(amount){s.enemy=Math.max(0,s.enemy-amount);if(!s.enemy)s.outcome='win';}
  function decide(){
    const [intent,response,damage]=pattern();
    const warning=s.remaining<=1.65+1e-8;
    const safe=stance===response || ['reflect','shield'].includes(stance);
    let recommendation='attack',advice=opening>0?'¡Se abrió la guardia! Golpe doble.':'Atacá antes del aviso.';
    if(warning&&!safe){
      recommendation=response;
      advice=response==='guard'?'Cubre toda la zona. Defendete.':'Golpe directo. Esquivá.';
    }else if(safe){advice='A salvo. Podés atacar.';}
    else if(!s.cooldown){
      const ranked=party.map(id=>{
        const m=MOVES[id][equipped[id]];
        return [id,(m.damage||0)+bonus(room,id,m)+Math.min(5-s.hp,m.heal||0)+(m.stance?1:0)];
      }).sort((a,b)=>b[1]-a[1]);
      if(ranked[0]?.[1]>0){
        const id=ranked[0][0],i=equipped[id];recommendation=`skill:${id}`;
        advice=SKILLS[id][i].name+' · '+(describeMove(room,id,i)||'Lista para usar.');
      }
    }
    return {...s,warning,intent,damage:safe?0:Math.max(0,damage-Number(stance==='guard')),recommendation,advice};
  }
  function next(){s.resolvedIntent='';turn++;s.duration=s.remaining=[4,4.25,3.75][turn%3];stance='';}
  function resolve(){
    const [resolved,response,damage]=pattern();
    if(stance===response||stance==='reflect'||stance==='shield'){
      opening=1.6;
      if(stance==='reflect')hit(2);
      show(stance==='reflect'?'shield':stance,stance==='reflect'?'¡Reflejo! −2 al rival.':'¡Sin daño! Contraatacá ahora.');
    }else{
      const loss=damage-Number(stance==='guard');s.hp=Math.max(0,s.hp-loss);
      show(stance==='guard'?'guard':'hurt',stance==='guard'?`Tu guardia amortigua el golpe. −${loss}`:`¡Te alcanzó! −${loss} de vida.`);
      if(!s.hp)s.outcome='loss';
    }
    next();
    s.resolvedIntent=resolved;
  }
  function tick(dt){
    if(s.tactical||s.outcome)return;
    s.remaining-=dt;
    for(const k of ['cooldown','attackWait'])s[k]=s[k]<=dt+1e-8?0:s[k]-dt;
    opening=Math.max(0,opening-dt);
    if(s.fx && (s.progress+=dt/fxLength)>=1)Object.assign(s,{fx:'',progress:0,cast:''});
    if(s.remaining<=1e-8)resolve();
  }
  function act(id){
    if(s.outcome)return;
    if(id==='tactics'){s.tactical=true;return;}
    if(id==='resume'){s.tactical=false;return;}
    if(id==='attack'){
      if(s.attackWait)return;
      const n=opening>0?2:1;hit(n);s.attackWait=1.15;
      show('attack',n===2?'¡Contraataque! −2 al rival.':'Golpe · −1 al rival.');
    }else if(id==='guard'||id==='dodge'){
      if(!decide().warning){s.message='Esperá el aviso para defenderte.';return;}
      if(stance==='reflect'||stance==='shield')return;
      stance=id;show(id,id==='guard'?'Guardia preparada.':'Esquiva preparada.');
    }else{
      const ally=id==='skill'?(party.includes('tizara')?'tizara':party[0]):id.startsWith('skill:')?id.slice(6):'';
      if(!ally||!party.includes(ally)||s.cooldown)return;
      const i=equipped[ally],m=MOVES[ally][i];
      if(m.interrupt&&!decide().warning){s.message='Eco necesita un ataque anunciado.';return;}
      if(m.interrupt){next();opening=1.6;}
      if(m.stance)stance=m.stance;
      if(m.delay){s.duration+=m.delay;s.remaining+=m.delay;}
      const n=(m.damage||0)+bonus(room,ally,m),heal=Math.min(5-s.hp,m.heal||0);
      hit(n);s.hp+=heal;s.cooldown=m.cooldown;
      show(m.fx,SKILLS[ally][i].name+(m.damage?` · −${n}`:'')+(heal?` · +${heal} vida`:'')+(m.interrupt?' · Interrumpido':'')+(m.stance?' · A salvo':''),`${ally}:${i}`);
    }
    s.tactical=false;
  }
  return {act,tick,get state(){return decide();}};
}

// Watch combat advances only after a legal command. Reuse the move catalogue,
// affinities and animation events without running the real-time encounter clock.
export function createRounds({room,party,equipped,hp,encounter,techniques=MOVES,names=SKILLS}){
  const moves=patterns[room],maxEnemy=Math.ceil(vitality[room]/3);
  const s={hp,enemy:maxEnemy,maxEnemy,round:1,mode:'choose',fx:'',cast:'',progress:0,
    outcome:'',message:'Elegí una acción',tactical:false,cooldown:0,attackWait:0};
  const ready={},pattern=()=>moves[(s.round-1)%moves.length];
  let elapsed=0,blocked=false,guarding=false,reflect=false,delay=0;
  const phase=(mode,fx,message,cast='')=>{
    elapsed=0;
    Object.assign(s,{mode,fx,message,cast,progress:0});
  };
  function act(id){
    if(s.mode!=='choose'||s.outcome)return;
    const ally=id.startsWith('skill:')?id.slice(6):'';
    const index=equipped[ally];
    const move=party.includes(ally)?techniques[ally]?.[index]:null;
    if(!move && !['attack','guard','dodge'].includes(id))return;
    if(move && ready[ally]>s.round)return;
    const guard=id==='guard'||id==='dodge';
    guarding=guard;
    blocked=guard||!!move?.stance||!!move?.interrupt;
    reflect=move?.stance==='reflect';
    // Delays accumulate into a skipped enemy reply rather than seconds of waiting.
    delay+=move?.delay||0;
    if(delay>=1&&!blocked){blocked=true;delay-=1;}
    const damage=move?Math.max(0,(move.damage||0)+bonus(room,ally,move)):guard?0:2;
    const healing=Math.min(5-s.hp,move?.heal||0);
    s.enemy=Math.max(0,s.enemy-damage);
    s.hp+=healing;
    if(move)ready[ally]=s.round+(move.cooldown>=5?3:2);
    const title=move?names[ally][index].name:guard?'Guardia':'Golpe de Brasa';
    phase('player',move?.fx||id,title+(damage?' · −'+damage:'')+(healing?' · +'+healing+' vida':''),move?ally+':'+index:'');
  }
  function tick(dt){
    if(s.mode==='choose'||s.outcome)return;
    elapsed+=dt;
    const duration={player:.9,wind:.48,reply:.72}[s.mode];
    s.progress=Math.min(1,elapsed/duration);
    if(elapsed<duration)return;
    if(!s.enemy){s.outcome='win';return;}
    if(!s.hp){s.outcome='loss';return;}
    if(s.mode==='player'){
      phase('wind','',pattern()[0]);
    }else if(s.mode==='wind'){
      // A heavy pattern costs two hearts. Guard counters only heavy attacks.
      const loss=blocked?0:pattern()[2]-1;
      const counter=reflect?2:guarding&&pattern()[2]===3?1:0;
      s.enemy=Math.max(0,s.enemy-counter);
      s.hp=Math.max(0,s.hp-loss);
      phase('reply',blocked?'shield':'hurt',loss?pattern()[0]+' · −'+loss+' vida':counter?'Contraataque · −'+counter:'¡Sin daño!');
    }else{
      s.round++;
      phase('choose','','Elegí una acción');
    }
  }
  return {act,tick,get state(){
    const [intent,,power]=pattern();
    return {...s,opponent:encounter,intent,damage:power-1,ready:{...ready},warning:s.mode==='wind',
      duration:.48,remaining:['wind','reply'].includes(s.mode) ? .48-elapsed : .48,
      resolvedIntent:s.mode==='reply'?intent:''};
  }};
}
