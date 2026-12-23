// L'anglais des suites des sept choix de campagne : épilogues, rappels au briefing, effets et annonces. Mêmes clés et même ordre que le français.
export const EPILOGUE_EN = {
  'mall:stay': "The mall held all winter. There are tomatoes left. I put some aside for the people who wanted to evacuate us.",
  'mall:leave': "The mall stayed empty. Two hundred people brought the tomato plants back in pots, one by one, without asking anyone's permission.",
  'radio:open': "A stranger comes to the ticket window with an old radio under one arm. “I'm the one from the fourteenth floor.” Marcus stands up. He had kept a chair.",
  'radio:closed': "I gave the frequency back. This morning it's broadcasting a recipe, an argument and the weather. I prefer it that way.",
  'cells:open': "Thirty-six from C wing. The doctor took the night shift. The arsonist runs the bread oven. All present.",
  'cells:shut': "There are thirty-six more names on my wall. Nobody had asked me for them. I put them up anyway.",
  'truth:publish': "My name is still posted, with the others. People come to insult me. Some come back the next day to ask questions.",
  'truth:trade': "Phoenix Research opened its drawers. The cures came out first. The names followed a month later, with apologies.",
  'steel:sign': "My men took the cannons apart to make rails. I gave no order. It is most unpleasant.",
  'steel:take': "On the fortress wall, somebody painted the names of the garrison. Victoria went to read them. She stayed until evening.",
  'village:tell': "The village has its bell back. It rings at noon, for nothing, just to say that it is noon.",
  'village:wait': "In the village, the beds are made and the plates are clean. Luna sings there once a month, windows open. Just in case.",
  'omega:refuse': "It asked me if we were certain. I answered no. That is the last thing it learned.",
  'omega:accept': "We had said yes, and we fired all the same. I'd like that to be remembered too. Even if nobody is proud of it."
};
// Rappels au briefing : « chapitre choix:option ».
export const ECHOES_EN = {
  '6 mall:leave': "I locked the mall, as you asked. Last night, somebody opened it from the inside.",
  '7 mall:stay': "The mall is sending you two handymen and a crate of tomatoes. You can keep the tomatoes.",
  '8 radio:open': "A listener is leaving us parcels by the track. They sign “the one from the fourteenth floor”. Nobody knows who it is.",
  '8 radio:closed': "Encrypted channel open. Three mortar shells, at my request. Not one more, I counted them.",
  '9 cells:open': "The doctor from C wing is asleep at last. The arsonist is asking where to stand. I said: in front.",
  '9 cells:shut': "C wing has stopped knocking. The door gave way from the inside. I know their faces. Let me shoot first.",
  '11 mall:leave': "My couriers avoid the mall now. You can hear two hundred people walking in there. We had evacuated two hundred.",
  '12 mall:stay': "The handymen are back. They say that at least here, things break for a good reason.",
  '12 radio:closed': "The city doesn't know we're here. The mortar does. I said it would be effective. I didn't say it would be cheerful.",
  '12 truth:publish': "I broadcast the names, mine included. Aeternum answered: a containment team is on its way. It no longer contains much.",
  '12 truth:trade': "Phoenix is paying us back for the archives in medicine. Two of their medics are coming up on the platform. They know where the bandages are, at least.",
  '14 truth:publish': "The dockers read the archives. All of them. They left a parcel and a note. I'm keeping the note, you can have the parcel.",
  '14 steel:sign': "I signed, so I pay. Three of my men on your platform. Don't ask them to smile.",
  '14 steel:take': "The garrison had taken the harbour road. People said it never arrived. It did. You're going to hear it marching in step.",
  '16 radio:open': "The one from the fourteenth floor left another parcel. In the middle of the forest. I really must find them a chair.",
  '16 cells:open': "The arsonist knows the woods. Eight years spent dreaming of them. They will burn where I say, when I say.",
  '16 truth:trade': "Phoenix reread my notes. They found a mistake in them, and a cure next to it. They're coming with the cure.",
  '16 village:tell': "I told them over the microphone, without music. They cried. Then they took down the bell. It's for us.",
  '17 cells:shut': "There are five left from C wing. I have their names. I'll say them before I fire.",
  '17 village:wait': "Father Ash thanked me for my patience. Since then, the village has been empty. All the beds are made.",
  '18 truth:publish': "Aeternum's last team. After this one, there's nobody left to silence us. I checked twice.",
  '20 steel:sign': "A section on your ring, Commander. I wanted this satellite for myself alone. In the end, I would rather be several.",
  '20 steel:take': "Steel's garrison is in the horde. We took their wall. I wrote it down, next to the bridge.",
  '20 village:tell': "The village is carrying its bell up to the ring. When it rings, they hesitate. So do I, but I sing anyway.",
  '20 village:wait': "Father Ash's faithful are walking with them. They said yes, one by one. We had offered them nothing else.",
  '20 omega:refuse': "It heard your no. It isn't shouting. It's raising the wind.",
  '20 omega:accept': "You said yes, so it is moving its own aside. It doesn't understand why we still stand guard. I didn't know what to answer."
};
// Écran Campagne et annonces en jeu : [nom, ...[texte, titre, ligne] par effet].
export const AFTERMATH_EN = {
  'mall:stay': ['The mall stayed open', ['The mall sells at a friendly price: shop −5%.'], ['The people of the mall send a repair crew, on two days.', , 'It repairs the most damaged generator']],
  'mall:leave': ['The mall is empty', ['Evacuees work at the depot: credits +5%.'], ['The empty mall has become a nest. Those who slept there arrive in a group.', 'A nest in the mall', 'They come from the shopping centre']],
  'radio:open': ['The public frequency', ['Listeners report what they find: one more card to choose from.'], ['Somebody is always listening: a parcel waits by the track, on two days.', 'A listener left a parcel', 'Shoot it open']],
  'radio:closed': ['The military channel', ['Clear orders: damage +4%.'], ['The encrypted channel guides three mortar shells, on two days.', 'Ranging fire', 'Friendly mortar on the largest group']],
  'cells:open': ['C wing is out', ["Blackgate's doctor and mechanics are at work: repairs −10%."], ['The arsonist from C wing lights a backfire in front of the network, on two days.', 'Backfire', 'The arsonist of Blackgate keeps a promise']],
  'cells:shut': ['C wing stayed shut', ['Metal from the cells reinforces the network: generators +5%.'], ['The doors of C wing gave way in the end, from the inside.', 'The people of C wing', 'They wear the Blackgate uniform']],
  'truth:publish': ['Everybody knows', ['The city knows, and the city helps: credits +8%.'], ['Dockers who read the archives drop off a parcel, on two days.', 'A parcel, with a note', '“We read it all. Thank you.”'], ['Aeternum is covering its tracks: an infected containment team has been set loose on you.', 'Aeternum answers', 'Containment team']],
  'truth:trade': ['Phoenix has the archives', ['Phoenix Research refines your charges: elemental damage +8%.'], ['Phoenix Research sends medics to the platform, on two days.', , 'The platform recovers little by little']],
  'steel:sign': ['The truce holds', ['Brotherhood steel is moving: generators +10%.'], ['A section of the Iron Brotherhood fires at your side.', , 'Colonel Steel pays his debts']],
  'steel:take': ['The base is taken', ["The fortress's ammunition is yours: damage +6%."], ["The fleeing garrison didn't get far. It is coming back, infected.", 'The lost garrison', 'They still march in step']],
  'village:tell': ['The village knows', ['The village shares its harvest: credits +8%.'], ['Watchers from the village bring their bell: the horde slows down when it rings.', , 'The bell slows the horde']],
  'village:wait': ['The village is waiting', ['The cult keeps its docile ones calm: infected 4% slower.'], ["Father Ash's faithful have joined their silent neighbours. They walk with them.", "Father Ash's faithful", "They don't shout. They sing"]],
  'omega:refuse': ['The door stayed shut', ['You know why you fight: damage +6%.'], ['Omega answers through the sky: storms on waves 10, 20 and 30.']],
  'omega:accept': ['The door is open', ['The Collective still hesitates to touch you: infected 6% slower.'], ['The sky falls silent: calm weather over the whole city. On every tenth wave, part of the horde steps aside.'], [, 'They step aside', 'Part of the horde is not coming']]
};
