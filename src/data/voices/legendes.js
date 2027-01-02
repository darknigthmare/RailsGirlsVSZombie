// Ce que chacune dit en passant sa tenue Legends. Une réplique par héroïne, avec un mot pour l'arme qui l'accompagne. Anglais relié par src/ui/text/en/tables.js.
import { typo } from '../elysium/format.js';
const RAW = `
H001|Du satin et des ailes de chrome. Si je ne m'envole pas, je veux un remboursement.|Satin and chrome wings. If I don't take off, I want a refund.
H002|Lourde. Bien. Une braise de plus au col, une de moins à porter seule.|Heavy. Good. One more ember on the collar, one less to carry alone.
H003|Je brille au rythme de mes drones. Oui, j'ai synchronisé. Évidemment.|I glow in time with my drones. Yes, I synced them. Obviously.
H004|Une carte du ciel dans le dos. La batterie saura où viser.|A star chart on my back. The battery will know where to aim.
H005|Chaque rivet est de moi. Même celui de travers. Surtout celui-là.|Every rivet is mine. Even the crooked one. Especially that one.
H006|Un seul fil rouge. Il bouge quand je décide.|One red thread. It moves when I decide.
H007|Des épaules à l'acide et une crête de verre. Enfin une tenue polie.|Acid shoulders and a glass crest. A polite outfit at last.
H008|De la lave cousue main ! Ne vous approchez pas, c'est déjà chaud.|Hand-stitched lava! Keep your distance, it's already hot.
H009|Deux ailes, ça fait beaucoup d'ombre. Il y aura de la place dessous.|Two wings cast a lot of shade. There'll be room underneath.
H010|Je cours avec un éclair dessus et un gant qui gronde. Chronomètre !|Lightning on my legs and a glove that growls. Start the clock!
H011|La traîne entre en scène trois secondes après moi. C'est voulu.|The train enters three seconds after me. That's on purpose.
H012|Des ronces d'or et un tricorne. Page une, elle avait déjà gagné.|Golden thorns and a tricorne. Page one, she had already won.
H013|Les ailes ne volent pas encore. J'ai dit « pas encore » !|The wings don't fly yet. I said "yet"!
H014|Mes aïeules portaient la fourrure. Moi, je porte aussi l'hiver.|My grandmothers wore the fur. I wear the winter too.
H015|Un soleil dans le dos et du sable dans le sillage. On roule ?|Sun at my back, sand in my wake. Shall we drive?
H016|Les anneaux sont justes à deux degrés près. J'ai vérifié deux fois.|The rings are true to within two degrees. I checked twice.
H017|Avec des ailerons pareils, freiner serait impoli.|With fins like these, braking would be rude.
H018|La lune se porte dans le dos. Devant, on garde les mains libres.|The moon is worn on the back. In front, keep your hands free.
H019|Un mur d'enceintes sur les épaules. Le voisinage va adorer.|A wall of speakers on my shoulders. The neighbours will love it.
H020|On voit mon cœur. J'ai demandé si c'était gênant. On m'a dit que c'était beau.|You can see my heart. I asked if that was awkward. I was told it was beautiful.
`.trim().split('\n').map(l => l.split('|'));
export const LEGEND_SAID = Object.fromEntries(RAW.map(([id, fr]) => [id, [typo(fr)]]));
export const LEGEND_SAID_EN = Object.fromEntries(RAW.map(([id, , en]) => [id, en]));
