
export const CHARTER_TITLE = 'EXPEDITION CHARTER 88-ALPHA';

export const CHARTER_BODY = 
  'By divination of the synthetic magi, the will of the Omnissiah is decreed: descend. '
  + 'Reclaim the lost data-cranz from the tomb that feeds on light. '
  + 'The xenos salvage fleets profane what is sanctioned. You go alone, priest. '
  + 'The Machine God does not repeat its summons.';

export const FLOOR_ONE_GREETING = 'The tomb wakes. It was expecting you.';

export const FOUNDRY_ARRIVAL = 
  "The tomb swallows the foundry's light. The Omnissiah's due waits below.";

export const VAULT_ARRIVAL =
  'The tomb goes quiet here. The sleeping faces listen for your tread.';

export const CONCLAVE_FRAMING =
  'The xenos pick at the sanctioned wreck. Their claim is theft; the theft is witnessed.';

export const VICTORY_CODA =
  'The Brazen Congregation lies still, its chorus ended at last. '
  + 'From the core\'s reliquary you lift the data-cranz and speak the '
  + 'consecration over it, the old cant that predates the schism: recovered, '
  + 'catalogued, sanctioned. And beneath the vault, in galleries no light was '
  + 'ever owed, the older tombs turn their sleeping faces toward the sound of '
  + 'your hammering. The Machine God does not repeat its summons. It has '
  + 'never needed to.';

export const CONGREGATION_GREETING = 'THE BRAZEN CONGREGAATION RISES - DOORS SEALED';

export const CRANZ_SINGS = 'THE DATA-CRANZ SINGS - THE SANCTIFIED GROUND INVERTS AGAINST YOU';

export const GENETOR_NAME = 'GENETOR LOKH-77';

export const GENETOR_GREETING_ACT1 = 
  'The Conclave honors the rite of exchange, priest: parts for salvage, '
  + 'measure for measure, no benediction required. Yet Lokh-77 confesses '
  + 'his augurs linger on the cranz you carry.';

export const GENETOR_GREETING_ACT2 = 
  'The Sentinel let you pass its cage, priest, and Lokh-77 marks what '
  + 'that patience portends. The vaults below do not sleep, they listen; '
  + 'take the warning free, and pay for the remedies.';

export const GENETOR_GREETING_ACT3 = 
  'You ask what became of the last expedition, and Lokh-77 answers: his '
  + 'analysis-cult tore their manifest, for the Congregation\'s chorus was '
  + 'a gene-record worth more than their names. The faces that sleep down '
  + 'there wear the records of Lokh-77\'s own brethren, and he still '
  + 'counts their tithe as fair.';

export const COMMANDER_TAUNT_F2 = 
  'Drop-link, the Commander: "Your augurs call the Greater Good a '
  + 'counterfeit liturgy, priest - souls spent as components for a reward '
  + 'deferred past death. Read your own rites back: the Machine God also '
  + 'takes flesh for the engine and never returns it."';

export const COMMANDER_WITHDRAWAL =
  'Over the drop-link the Greater Good calculates retreat: the deep '
  + 'vaults are ceded to the tomb, the escalation reclassified as '
  + 'expenditure without return. The withdrawal is not defeat; it is '
  + 'arithmetic, and the arithmetic is against you.';

export const DEATH_LINE_ACT1 = 'THE TOMB CLAIMS ANOTHER SERVANT';

export const DEATH_LINE_ACT2 = 'THE FOUNDRY RECLAIMS ITS FLESH-TITHE';

export const DEATH_LINE_ACT3 = 'THE SLEEPING FACES CLOSE OVER YOU';

export const CHARTER_ACT2 =
  'The second charter is read at the foundry\'s threshold: descend past '
  + 'the Sentinel\'s cage, for the Omnissiah\'s due waits below. The xenos '
  + 'escalate, and the flesh-tithe accrues. The Machine God counts every '
  + 'step.';

export const CHARTER_ACT3 =
  'The third charter is read in the quiet: the sleeping faces lie ahead, '
  + 'and the manifest ends here. What the last expedition left, the '
  + 'Congregation wears. Descend alone, priest, and let the records read '
  + 'you.';

export interface DeploymentNarrative {
  charter: boolean;
  greeting: string;
}

export function deploymentNarrative(tutorial: boolean): DeploymentNarrative {
  if (tutorial) return { charter: false, greeting: '' };
  return { charter: true, greeting: FLOOR_ONE_GREETING };
}
