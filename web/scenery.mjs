// World anchors use the same parallax as the painted floor. Only companions follow Brasa.
export function scenery(s,pan){
  const active=s.phase==='prepare'||s.phase==='battle';
  const defeated={ruins:s.won,causeway:s.wardenWon,grove:s.defeated,shrine:s.defeated}[s.room];
  const rival=s.enemy>0 && !defeated && ['ruins','causeway','grove','shrine'].includes(s.room);
  return {
    rival, warning:rival && active && s.warning,
    threat:324-pan, rescue:380-pan, crossing:265-pan,
    bloom:264-pan, basin:245-pan,
    captive:s.room==='ruins' && s.won && !s.rescued,
    brizna:s.room==='grove' && s.defeated && s.rescued && !s.groveDone,
    altar:s.room==='shrine' && s.defeated,
    workshopGate:s.room==='grove' && s.groveDone,
    water:['ford','ruins','shrine'].includes(s.room),
    leaves:['trail','hollow','grove'].includes(s.room)
  };
}

// Zero is the turn boundary. Retain the previous intent briefly after resolution.
// Enemy animation is cosmetic and cannot apply damage or change a turn.
export function attackBeat(s,reduced){
  const wind=s.phase==='battle' && s.warning;
  const age=s.duration-s.remaining;
  const recovery=s.phase==='battle' && s.resolvedIntent && age>=0 && age<.34;
  const intent=recovery?s.resolvedIntent:s.intent;
  const melee=['Zarpazo','Embestida','Picado','Pinza'].includes(intent);
  const t=wind?Math.max(0,1-s.remaining/.36):recovery?1-age/.34:0;
  const force=reduced?0:t*t*(3-2*t);
  return {wind, intent, force, shift:melee?Math.round(23*force):0,
    ranged:!melee && (recovery||wind) && !reduced,
    hit:!!recovery, travel:recovery?1:Math.max(0,1-s.remaining/.48)};
}
