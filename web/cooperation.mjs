// Field abilities are separate from the three combat techniques in skills.mjs.
export const FIELD_ABILITIES = [
  { id: 'lunar-pulse', creature: 'velaria', capability: 'energia', name: 'Pulso lunar', unlocks: state => state.rescued },
];

// Active providers win; a rescued companion in reserve is still available for this field action.
export function fieldProvider(capability, state, activeParty = state.party, abilities = FIELD_ABILITIES) {
  const active = new Set(activeParty);
  const eligible = abilities.filter(ability => ability.capability === capability && ability.unlocks(state));
  return eligible.find(ability => active.has(ability.creature)) ?? eligible[0] ?? null;
}
