// Espèces remplacées par une forme simple quand une phobie est cochée : araignées, larves et vers d'un côté, rongeurs de l'autre.
const INSECTS = new Set(['Z040', 'Z048', 'Z079', 'B015', 'B017', 'B018', 'B020']), RATS = new Set(['Z033']);
export const phobia = (id, o) => (!!o.phobiaInsects && INSECTS.has(id)) || (!!o.phobiaRats && RATS.has(id));
