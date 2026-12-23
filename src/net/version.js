// Version des règles : deux pages ne jouent ensemble que si elles portent les mêmes chiffres, le même catalogue et les mêmes puissances (opérateur **, hors de portée de exact.js).
import { rulesVersion } from '../meta/rules.js';
import { powerPrint } from './exact.js';
let known = null;
export const rulesPrint = () => (known ??= `${rulesVersion()}-${powerPrint()}`);
