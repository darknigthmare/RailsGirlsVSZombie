// Ce que chacune dit quand on équipe son arme alternative, W101 à W120. Anglais relié par src/ui/text/en/tables.js.
import { typo } from '../elysium/format.js';
const RAW = `
W101|Dix balles, un rebond, un salut. Apprenez la chorégraphie.|Ten shots, one bounce, one bow. Learn the choreography.
W102|Il part sans bruit. Il revient. Ne restez pas sur le trajet.|It leaves without a sound. It comes back. Don't stand in between.
W103|Ils te suivent du regard. Enfin, du réticule. Dis-leur bonjour.|They follow your gaze. Well, your reticle. Say hello to them.
W104|Trois obus posés, un seul ordre. On ne discute pas avec une salve.|Three shells laid, one order. Nobody argues with a salvo.
W105|Un rivet tient. Deux aussi. Au quatrième, éloigne-toi un peu.|One rivet holds. So do two. At the fourth, step back a little.
W106|Retiens ton souffle. S'il ne t'a pas vue, c'est déjà fini.|Hold your breath. If it hasn't seen you, it's already over.
W107|Tire en cloche. L'armure fond, la flaque se tait. Un vrai plaisir.|Lob it. The armor melts, the puddle keeps quiet. A real treat.
W108|Laisse-la respirer le feu. Quand elle tousse, vise devant toi !|Let it breathe the fire in. When it coughs, aim it away from you!
W109|D'un côté elle blesse, de l'autre elle répare. Moi, je préfère l'autre.|One end hurts, the other mends. I know which one I prefer.
W110|Écoute le rythme : un, deux, un, deux. Plus fort à chaque coup !|Listen to the beat: one, two, one, two. Harder every time!
W111|Trois ondes, sur le temps. Si tu rates, on dira que c'était du jazz.|Three waves, on the beat. If you miss, we'll call it jazz.
W112|Sème d'abord. Ensuite, une seule rose suffit à toutes les ouvrir.|Sow first. After that, a single rose opens them all.
W113|Quatre mines, un aiguillage, zéro retard. Je l'ai posée au cordeau !|Four mines, one switch, zero delay. I laid it dead straight!
W114|Lance-la loin. Elle connaît le chemin du retour, comme les miens.|Throw it far. It knows the way home, like all my kin.
W115|Ça ne vise pas, ça balaie. Garde le vent dans le dos.|It doesn't aim, it sweeps. Keep the wind behind you.
W116|Une piqûre, une note. Plus elle les connaît, plus elle fait mal.|One sting, one note. The better it knows them, the more it hurts.
W117|Montre-moi une ligne et baisse la tête. Je passe une seule fois.|Show me a line and keep your head down. I only pass once.
W118|Cinq lames, aucune hâte. Elles tourneront quand tu regarderas.|Five blades, no hurry. They will turn when you look.
W119|Bouchons d'oreilles ? Trop tard. Le mur avance tout seul.|Earplugs? Too late. The wall moves on its own.
W120|Un rayon seul, c'est triste. Donne-lui des cristaux et il se fait des amis.|A lone beam is sad. Give it crystals and it makes friends.
`.trim().split('\n').map(l => l.split('|'));
export const ARMS_SAID = Object.fromEntries(RAW.map(([id, fr]) => [id, [typo(fr)]]));
export const ARMS_SAID_EN = Object.fromEntries(RAW.map(([id, , en]) => [id, en]));
