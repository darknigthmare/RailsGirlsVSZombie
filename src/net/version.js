// Version des règles : deux pages ne jouent ensemble que si elles portent les mêmes chiffres, le même catalogue et les mêmes puissances (opérateur **, hors de portée de exact.js). PROTOCOL en fait partie : un changement de règles qui ne touche aucun chiffre doit aussi être refusé dès le premier message.
import { rulesVersion } from '../meta/rules.js';
import { powerPrint } from './exact.js';
import { PROTOCOL } from './frames.js';
let known = null;
export const rulesPrint = () => (known ??= `${rulesVersion()}-p${PROTOCOL}-${powerPrint()}`);
