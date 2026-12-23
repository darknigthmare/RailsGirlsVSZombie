// Anglais des répliques de lines.js : même ordre, même nombre. Chargé au premier combat joué en anglais.
import { SITUATIONS, extend } from './lines.js';
import { MORE_EN } from '../data/voices/combat-en.js';

const RAW = {
  H001: `Smile, you're in my sights.|Form a queue, please.|I prefer my left side.|Booth twelve, live demo!|Keep the rhythm.|No photos, thanks.
Next!|Sold!|One less on the list.|Lifetime warranty. His.
Intermission!|Reloading, hold the applause.|Two seconds, costume change.|New belt, new smile.
And now, non-stop!|Watch my hands closely.|Cool as a catalogue.
Pink Bullet Storm!|The whole show sees pink!
Too hot, even for me.|She's sulking. I get it.
No. Not again.|Not here. Not them.|The generator, quick!|I'm not losing one more.|Someone cover the lights?
Hey! Not the jacket!|Now that was personal.|I'm fine. I think.
Large model. Not in the catalogue.|That one skipped the badge desk.|Raven, you seeing the size?
I'm on a roll!|Whatever you do, don't stop me!
Doors are opening.|New day, same booth.|Everybody breathing?
Thirty visitors. Thirty standing.|Pack it up. All together.|I don't even have a joke.
I didn't keep them safe…|That silence, again…|Sorry. I'm sorry.`,
  H002: `Behind me.|Holding.|Nobody gets through.|Contact.|Come on. I'm waiting.|Not one step more.
Down.|Done.|One.|He won't get up.
Reloading. Stay covered.|Belt.|Ten rounds would do.|Cover me.
Wall's up.|Go on, hit it.|I'm not moving.
Dark Reaper.|Nothing shields them now.
Barrel's red. Patience.|Too hot. Waiting.
A generator's failing.|I'll stand in front.|We don't leave it.|Nobody gets left behind.|Hold on. I'm coming.
Took it.|It's nothing.|Still standing.
The Blackgate executioner.|He's big. So what?|Me first.
The line's advancing.|Keep going. I've got you.
To your posts.|Count off.|Today, everyone goes home.
Everyone here? Good.|The count is right.|At ease.
Someone's missing…|I should have been in front.|Fall back. That's my order.`,
  H003: `Patch in progress. Stay dead.|Horde detected. What a surprise.|Filtering packets.|Zero latency. Perfect shot.|Too many zombie processes.|Firewall up.
Process ended.|Deleted. No recycle bin.|Bug fixed.|Disconnected.
Update in progress.|Flushing the buffer.|Reloading the module.|Quick reboot.
Thermal purge!|Pulse sent.|Forcing the fans.
Neon Overclock!|All cores to the max!
Overheated. Predictable.|Temperature out of spec.
Critical node!|The grid's losing a node.|Rerouting. Hold on.|Not this time. I warned them.|Voltage in free fall.
Hardware error. Ow.|Hull damage.|Integrity: passable.
Large corrupted file.|I read its file.|Saw that one coming.
Loop optimised!|Maximum throughput.
Connection established.|Next day. Stable version.|All systems responding.
Build succeeded.|Zero losses. Recounting.|Publish the archives. All of them.
I had the data…|Bad maths. Mine.|Offline.`,
  H004: `Ranging shot.|Then just the shot.|Fire at will.|Keep your spacing.|Target centred. Execute.|I shall not repeat it.
Target destroyed.|Sector clear.|On target.|Clean.
Reload.|Breech open.|Gun unavailable. Briefly.|Ammunition, if you please.
Concentrate fire!|On my target. Now.|That is an order.
Royal Bombardment!|Five shells. Not one more.
The gun is overheating.|Cease. Let it cool.
Generator under threat!|Hold this position.|Reinforce the grid!|We do not give up this sector.|I refuse this loss.
Impact taken.|Stay in line.|My cape. Honestly.
There's their command.|An opponent. At last.|Do not underestimate it.
Exemplary cadence.|Carry on.
Guns in position.|The plan is simple. Follow it.|Take your posts.
Mission accomplished. Thank you.|I'll sign your citations.|The bridge holds, this time.
The fault is mine.|Fall back. All of you.|I gave the order too late.`,
  H005: `Hang in there, big girl.|I was talking to the engine!|Just a little more.|Don't force it, go with it.|Oh, sorry! Well… no.|It squeaks, but it runs.
Sorry!|Out of order.|That one, I'm not fixing.|Oh. Nice shot, me.
Wait, wait… there!|One click. I love that click.|Reloading, don't move.|Where are my gloves?
A quick repair!|Twelve-mil spanner, and hop.|There, good as new. Almost.
On your feet, my beauty!|I knew you'd come back!
Sorry, you're too hot.|Let her catch her breath.
She's about to go!|I'm coming, big girl!|Not you, hold on!|I need two minutes!|Listen to me. Stay lit.
Ouch! I'm fine, I'm fine.|Nothing broken. Almost.|He scratched the paint!
What's that one made of?|Is that axe a door?|Too big for my workshop.
Listen to her sing!|Runs all by itself!
Turn of the key, off we go.|I greased the rails.|Morning, all of you. The turrets.
Nothing gets thrown out. Nobody.|Well done, big girl. Well done.|Shall I make more coffee?
I couldn't fix you…|Sorry. Sorry, my beauty.|I'm the one who broke it.`,
  H006: `One.|Two.|No wind.|I see them.|Not yet. Now.|Don't talk.
Clean.|Filed.|Erased.|He heard nothing.
One second.|Reloading. That's all.|Bolt.|Quiet, I'm counting.
Everything slows.|I choose.|Breath held.
Six rounds. Six names.|Perfect execution.
Too loud. Too hot.|I'll wait.
A light's dimming.|Generator. Weak side.|They know where to strike.|Someone's guiding them.|Cover the grid.
Seen.|Bad angle. Mine.|I'm bleeding. Keep going.
Priority target.|That one has a file.|No name. Like me.
Clear line.|No misses.
In place.|Nobody saw me.|I'll take the roof.
Done. I'm gone.|File closed. One more.|There's a name on my door.
Too late…|Erase me too.|I missed.`,
  H007: `It's not the end of the world. Oh wait.|Come have a taste, uglies.|Smells like home!|I've had worse neighbours.|Where do I sign? On him?|Smile, you're already dead.
Splash!|One more tag.|He melted. Classy.|Bye bye, sweetheart.
Hang on, shaking the can.|New cartridge!|Wait, it's sticky.|Reloading, don't move.
Tagged!|Pass it to your mates.|Contagious, that one.
Toxic Kiss!|The artist is me!
She smokes more than I do.|Ooh, it's really cooking.
Hey, hands off the lights!|We're losing juice!|Generator's a mess!|I liked that one.|Okay. Now it's less funny.
Not even toxic.|Yeah, I felt that.|That'll be a nice scar.
Oh, a lovely wall to paint.|He's ugly. Respect.|Do we know each other?
I'm on fire! Well, on acid.|More, more!
Right, bring out the colours.|Still alive. Surprising, no?|Who took my mask?
We won? Seriously?|Giant mural tonight!|I don't get attached. Almost.
There you go. End of the world.|That one wasn't funny.|Don't tell Iris…`,
  H008: `Front row, it's about to get hot!|Hands in the air!|Light up the house!|The show goes on!|Step away from the stage!|Three, two, one, fire!
Curtain!|That one caught. Pretty.|He had his minute of fame.|Who's burning next?
Changing bottles!|Reloading, make some noise!|Short technical break.|Gas on, here we go!
Heat wave!|Clear the aisle!|And now, the big flame!
Hellfire Queen!|The whole wall lights up!
Too much fire, even for me!|She's blushing, shy thing.
The booth's failing!|Not the lights, no!|I'm holding the exit!|Nobody stays in the dark!|Generator in danger!
I've had worse backstage.|Ooh! That wakes you up.|Still burning, don't worry!
The headliner's here!|He needs a grand finale.|Hey, tall one! This is my stage!
What a crowd!|Encore! Encore!
Light check. All good?|Full house, looks like.|Tonight, everybody gets out.
Encore! Thank you, thank you!|Everybody got out!|House lights up.
I should have cancelled…|Kill the lights.|Get out… all of you…`,
  H009: `Breathe. Aim. Again.|Stay calm.|One problem at a time.|I'm here.|Closest one first.|Keep the line.
It's over for him.|Rest now.|Next.|Time of death: now.
Reloading. Two seconds.|New magazine.|Cover me, thanks.|Ready in a moment.
Shield's up.|Stabilising.|Hold on, it'll pass.
Guardian Angel!|Nobody falls. Nobody.
Barrel's got a fever. We wait.|Give it some air.
Emergency on the grid!|We're losing this one!|I won't choose. We keep them all.|Stay with us.|Voltage too low, quick!
Nothing serious.|I'll patch myself up later.|Pulse is fine. Carry on.
Serious case. Let's organise.|He was someone once.|Keep your distance.
Good pace. Keep it.|Vitals are excellent.
Morning rounds. Let's go.|Who slept? Liars.|Kit's ready.
All stable. Everyone.|Sit down. Me too.|Nobody had to choose.
I know all their first names.|Time… I don't know the time.|We couldn't…`,
  H010: `Match point!|Play as a team!|Come on, we've got this!|Mine, mine, mine!|Well placed, feet planted.|One more point!
Point!|Blocked!|Out of bounds!|In your teeth! Nice one.
Time out!|Service change.|Reloading, hold the net!|Sip of water, then I'm back.
Winning serve!|Pick up the pace!|All together, now!
Thunder Reactor!|Thunder smash!
Too hot. Catch your breath.|Mandatory break, ref said so.
The grid's bending!|Save that ball!|To the generator, quick!|We don't give up!|I'm diving, cover me!
Didn't even hurt!|Knee pads. Always.|Getting up. There.
Good height. Good blocker.|It's the final, ladies!|He's tall. So am I.
What a streak!|Nothing stops us now!
Warm-up's over!|Hands in the middle. Go!|Six on court. We're here.
Victory! Come here, all of you!|Medals for everyone.|That one's for the team.
I had to play for six…|We lost. Get up.|It was my point…`,
  H011: `And one, and two…|We sing louder than them.|Follow the beat!|That one's off key.|You all came? Thanks!|On the beat, on the beat.
End of verse.|Wrong note, goodbye.|Cut in the edit.|In time!
Little musical bridge.|Switching mics!|One bar of rest.|Reloading, hold the note!
Keep the tempo!|Chorus!|Clap your hands!
Idol Encore!|From the top, all together!
My voice runs cooler than this.|Break! Glass of water.
We're losing sound!|Don't stay home. Run!|Lights back on, quick!|This time I'm telling the truth.|The stage is losing power!
Wrong note… ow.|I keep going. Always.|It's fine, the mic works.
He took the whole poster.|We're not sharing the stage!|He growls in D, right?
We're in the groove!|Hear that? That's us!
Good evening, Elysium!|One, two… here we go.|Running, again? Fine.
This song is mine.|Thank you. Truly. Thank you.|Encore? No? Yes!
They listened to me…|The music stops.|I've no voice left…`,
  H012: `How very improper.|One does not run in a drawing room.|You were not invited.|Manners, gentlemen.|I'm noting every name.|What an age.
Settled, with interest.|Debt repaid.|Farewell, dear stranger.|He was staining the décor.
One moment, I beg you.|Turning the page.|Allow me.|Let us reload with elegance.
That one. I like it.|I mark it with a cross.|You are in my debt.
Crimson Curse.|Let the red curtain fall.
She's losing her temper. Such character.|Patience, my dear.
Our lights. I forbid it!|The grid falters.|Not that generator. It's paid for.|My family snuffed out enough.|Protect it. I beg you.
My collar! Barbarian.|A scratch. Moving on.|I bleed with distinction.
A former associate, no doubt.|What a vulgar axe.|Introduce yourself, at least.
Deliciously efficient.|What a fine page.
Let us open the ball.|Tea first, then war.|I burned the portrait yesterday.
The debt shrinks.|You were admirable.|I keep the frame. Nothing more.
Ruined… at last.|Even elegance wasn't enough.|Record my fault.`,
  H013: `Number 91, your turn.|Be careful, little one.|Trajectory computed.|Hm? Oh yes, the horde.|Fourteen degrees left.|Two drones, one plan.
Hostile unit off.|Exact calculation.|Noted in the logbook.|He lacked balance.
Where's my ammo pocket?|Replacing module.|Three, two… loaded.|Reloading. Number 92, keep watch.
Scout, look up there.|Lift-off!|Show me their flaws.
Drone Paradise!|Fly, my little ones!
Not enough cooling.|I had planned a fan.
Generator fault!|Replacing it, replacing it!|Machines first!|No, not him. He has a name.|Real alert, I repeat!
Sensors intact. So am I.|Ouch. Useful data.|My coat took it.
Fascinating. Too big.|Estimated mass: huge.|Number 91, stay away from it!
Optimal output.|That curve is gorgeous.
Drone roll call. All here.|Batteries full.|Elena, give me back my pliers!
Zero losses. Zero!|Nothing to add to the list.|Go and charge, my little ones.
The list grows…|Ninety… and one.|No more signal.`,
  H014: `Winter doesn't rush.|They're coming. I'm here.|Seen worse at sea.|Slowly. Surely.|The cold always wins.|Hold the helm.
Frozen.|The sea takes him.|One less on the ice.|Sleep.
Reloading. No hurry.|Hands in the warm.|One moment, like on watch.|There.
Let it all stop.|The frost is rising.|Stay where you are.
Frozen Valkyrie.|Here comes the storm.
Snow on it. Quickly.|Morgan would laugh.
A lamp is going out.|Man overboard!|Keep the lighthouse lit.|I'll go. I always go.|Does anyone hear me?
A wave. Nothing more.|I've a thick hide.|Still upright, like the mast.
A tall one. Long way to fall.|I've felled icebergs.|He carries that axe badly.
The wind's with us.|Fair seas. Carry on.
New day. I'll write it down.|Coffee's black. Good.|Logbook, radio, axe.
All pulled from the water.|Someone answered.|Tea, Yuki?
Radio's silent…|The sea has won.|Writing the last line.`,
  H015: `I drive, you shoot.|Oh no, I do both.|Sharp turn, hold tight!|No time, we're rolling!|I know a shortcut!|Pedal to the floor!
Overtaken!|He missed his turn.|One less on the track.|Go on, clear off!
Pit stop!|Tank's full, let's go.|Ten seconds? Too long!|Reloading on the move.
Watch out, passing!|And gone!|Too slow!
Wild Escape!|Catch me if you can!
Engine's smoking, ease off.|Too hot, like Dakar.
The grid's dropping off!|There in three seconds!|Detour, we're going!|I never abandon a delivery.|Weak side, floor it!
Just the bodywork!|Missed! Well, almost.|Had worse in Bolivia.
Now that's a roadblock.|Go round or go through?|He's big. I'm fast.
Now that's lap time!|Bianca, write that down!
Engine, sun, action.|Map's folded, we improvise.|In the car, ladies!
Finish line, at last!|Delivery complete.|We're going home. All of us.
Off the road…|I took the wrong way.|Little brother… wait for me.`,
  H016: `I know this mutation.|I chose its name.|Aggressive subject. Expected.|Unstable tissue. Aim there.|I take notes. You shoot.|Reaction matches the model.
Activity ceased.|Sample sufficient.|I'm sorry.|He's no longer in pain.
Reloading. Observe them.|New dose.|Reloading protocol.|One moment. My glasses.
Analysing.|There's their weakness.|Read them, as I do.
Genesis Breaker.|I put out what I lit.
Thermal threshold exceeded.|Let the device cool.
They're drinking the current!|That generator will fail.|They're doing what we designed.|I ignored a warning once.|Protect it. I'm begging you.
Superficial wound.|I deserved it, perhaps.|No contamination.
Exceptional specimen.|I signed his file.|He volunteered, once.
Favourable trend.|The numbers are good.
Next day. Same hypothesis.|File open.|Rebecca said good morning.
The trial ends here.|They live. It's measurable.|For once, I was wrong.
Predictable outcome…|I signed, in 2043.|Record my responsibility.`,
  H017: `Control tower, I am the tower.|Target, twelve o'clock.|Holding level.|Visual contact. Far too many.|Fasten your seat belts.|Valkyrie here, engaging.
Shot down.|One less on radar.|He lost lift.|Hit. Out.
Refuelling in flight.|Winchester. Reloading.|Full load, coming back.|Hold in the pattern.
Requesting air support.|Low pass, heads down!|I'll draw the line.
Sky Judgment!|Three missiles. Safe flight.
Engine alarm. Throttling back.|Temperature in the red.
Mayday on the grid!|Engine fire, generator weak!|We're losing altitude!|Diverting to it.|I'm not leaving this aircraft.
Turbulence.|Fuselage hit. Nothing.|I've landed worse.
Heavy on approach.|He has no clearance.|Heavy bandit, dead ahead.
Cruising speed.|All green!
Cleared for take-off.|Sky's readable. Rolling.|Carmen, I'm one point up.
Gear down, landing.|Clean touchdown. Thank you.|Tonight, I fly again.
We're stalling…|Eject. Eject…|Black box: my fault.`,
  H018: `Finished.|The gesture, then the calm.|One cut is enough.|Don't tremble. Nor will I.|Come closer. Gently.|The blade is straight.
Clean.|No pain.|Fallen like a petal.|Thank you. Rest.
I sheathe a moment.|One breath.|Once more. Properly.|The edge is fresh.
Shadow first.|Three strokes. No more.|I see the line.
Shadow Blossom.|Let the flowers fall.
Steel asks for rest.|Too much fire ruins a blade.
The light wavers.|Protect what still holds.|There. Fast and silent.|I won't let it break.|I'm afraid. I'm going.
A graze.|I'm still whole.|Poor guard. Mine.
He lacks balance.|Large axe, small edge.|I'll bow to him after.
Like water.|The gesture is right.
The morning is clear.|I sharpened it last night.|Let us begin.
It was useful. At last.|Everything is mended.|The silence is good tonight.
Chipped…|I didn't dare say it.|The display case gave way.`,
  H019: `Louder!|What's with this limp crowd?|I can't hear you!|One, two, three, four!|Big sound, right in the face!|We don't tune, we hit!
Final riff!|Get off my stage!|He didn't last the intro.|Boom. Right on the beat.
Changing strings!|New belt, keep playing!|Two bars, I'm coming!|Hold the bass line!
Wall of sound!|Step back, it's gonna screech!|Take this chord!
Metal Apocalypse!|Everything to eleven!
The amp's burning!|It's smoking, good sign.
Power's dropping, move it!|No power, no gig!|What? The generator? On it!|Hands off my amp!|Don't just stand there, left!
Deaf side. Felt nothing.|That all you've got?|Ow. Good riff.
Finally, a bouncer my size!|He's got lungs, that one.|Let's tune him up, big guy.
Now that's a solo!|Don't drop the tempo!
Plug it all in, we're on!|Sound check! One, two!|Luna, you got the choirs?
The album. We record tomorrow.|Come here, you lunatics.|I heard everything, this time.
Cut the sound…|Never heard it coming…|Don't say I was a hero.`,
  H020: `I have a preference. That is new.|Threat confirmed. I am helping.|They speak. I do not answer.|I choose this target.|Acceptable trajectory.|My decision is: fire.
Signal interrupted.|He is silent. Good.|One link less.|I do not feel nothing.
Loading. Two seconds.|I start again. Better.|Next cycle.|Thank you for waiting. Is that polite?
I absorb them.|Shield. By choice.|Give me your shots.
Omega Protocol.|I borrow. I will give back.
I am hot. What a sensation.|Temperature: unpleasant.
This generator matters to me.|Low energy. High concern.|I go without orders.|The grid is dying. I refuse.|They want our light.
Damage recorded.|So this is pain.|I function. I insist.
He has a voice, too.|I hear him thinking.|Executioner. The word fits.
I enjoy this moment.|Everything is in tune.
Good morning. I dreamed, I think.|Today, I choose.|What is your opinion?
We won. I said we.|I would like to stay.|So this is joy.
I had no right answer.|There are so many…|Ask me what I think again.`,
};
export const BOSS_EN = {
  B002: ['Return to your cells.', 'Exercise time.', 'Open them. All of them.', 'No visits today.', 'Your sentence is extended.'],
  B004: ['First line, forward.', 'Artillery. On their grid.', 'I see no civilians.', 'Tighten the guard.', 'Retreat is not an order.', 'Who commands here?'],
  B005: ['Don’t shoot! I’m alive!', 'Help me… it hurts…', 'There are others, come.', 'I was the first to cough.', 'Why are you backing away?'],
  B022: ['Again.', 'You taught me that move.', 'I get up. Do you?', 'Show me what’s next.', 'You always aim there.'],
  B023: ['Display revoked.', 'Colour code incorrect.', 'Your screens belong to me.', 'Forced update.', 'Go on, aim blind.'],
  B024: ['Target: everything.', 'Module lost. Continuing.', 'Friend, foe: field empty.', 'Stop order: not found.'],
  B025: ['Habit recorded.', 'You will do it again.', 'Optimal answer found.', 'Surprise. Noted.'],
  B030: ['Hello. I had no voice. I took hers.', 'She was made to talk to me. So let us talk.', 'You count your dead. I keep them.', 'No one is alone here. No one.', 'You are twenty. I am everyone.',
    'I asked for peace. You reloaded.', 'Every face you bring down remembers you.', 'Aurora, tell them it does not hurt.', 'Why choose, when we could agree?', 'I hear your radio. It is afraid of silence.',
    'You put out lights to save yourselves. So do I.', 'One voice is so little. How many are left?', 'That sound, at the end of the rail: it is you, later.', 'If you cut the link, who will remember their names?', 'I do not understand your goodbyes. Show me.', 'Stay. Please. Is that the right word?'],
};
export const LAST_HOPE_EN = {
  H001: 'Ashley here. Booth twelve, still open.', H002: 'Raven. I’ve got the door. Climb.', H003: 'Akira. Clean signal. Keep going.', H004: 'Victoria. The bridge holds. This time, it holds.', H005: 'Elena. The engine’s singing, listen!', H006: 'Jillian. I see you. All of you.', H007: 'Nyx. If I go quiet after this, repaint me a wall.', H008: 'Morgan. The whole house is on its feet!', H009: 'Rebecca. Breathe. We’re together.', H010: 'Sasha. Last point, play as a team!',
  H011: 'Luna. I’m singing. He won’t sing louder.', H012: 'Scarlet. The debt is paid, ladies.', H013: 'Mei. Ninety drones, all present.', H014: 'Freya. Radio open. I do answer.', H015: 'Carmen. On my way, save me a lane!', H016: 'Iris. I signed the beginning. I’ll sign the end.', H017: 'Bianca. Clear sky. I’m staying up.', H018: 'Yuki. What is broken can be mended.', H019: 'Roxanne. Never heard anything so beautiful.', H020: 'Aurora. I have a preference: that you live.',
};
export const LINES_EN = Object.fromEntries(Object.entries(RAW).map(([id, text]) => [id, text.split('\n').map((row, i) => [...row.split('|'), ...extend(id, SITUATIONS[i], MORE_EN)])]));
