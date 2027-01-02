// What the people in the Nines say as a crew comes by (2026-12-29, drafts/PLAN-the-nines.md step 3; core/ninesMood.js shopTalk picks, ui/ninesMaze.js
// shows it over their heads). By how the Nines feels about the player: strangers, on their side, had enough of them. Colour only: nothing here is a
// rule or a clue. Keep a line under 48 letters, because it is read at a run.
export const TALK_MAX = 48;
/** A shop's own, by its id in data/ninesMaze.js: a few for each feeling, all said before one comes round again. A shop that has had enough of them says one of TALK.against instead. */
export const SHOP_TALK = {
  noodles: {
    stranger: ['Eat or move, you’re blocking the counter.', 'Hot soup coming through!', 'Stools are for people who order.', 'I’ve got nine bowls to get out.'],
    side: ['Sit down! The broth’s been on since four.', 'I put an extra egg in yours.', 'Go easy on that chilli oil. It’s angry.', 'Bring the bowl back when you’re done.'],
  },
  dentist: {
    stranger: ['No running! I’m holding a drill.', 'The screaming? That’s just a check-up.', 'I’ve got a patient with his mouth open.', 'Only sit in that chair if something hurts.'],
    side: ['Toothache? Come in, I won’t charge you.', 'Too many sweets. I can tell from here.', 'Smile! Lovely. See you in six months.', 'You floss, don’t you? Please say you floss.'],
  },
  mahjong: {
    stranger: ['Don’t stand behind me, it’s bad luck.', 'Quiet, I’m counting tiles.', 'We’ve got four players already.', 'Bump this table and I’ll scream.'],
    side: ['Sit in for me, I’m losing!', 'One more win and dinner’s on me.', 'She’s cheating. You saw it, didn’t you?', 'Pull up a stool and learn something.'],
  },
  fishballs: {
    stranger: ['Mind the floor, it’s wet. It’s always wet.', 'It’s fish. Of course it smells.', 'Forty trays to roll, and you want to chat?', 'This knife’s busy, and so am I.'],
    side: ['Have some fish balls while they’re hot.', 'Try one. Does it need more salt?', 'The ugly ones taste best. Take a few.', 'I’d shake hands, but mine are all fish.'],
  },
  shrine: {
    stranger: ['Keep your voice down near the shrine.', 'Those oranges are for the gods, not you.', 'Step round the candles, please.', 'I’ve only just swept here.'],
    side: ['I’ll light some incense for you.', 'I put in a good word for you up there.', 'Take an orange. The gods won’t mind.', 'Give the gods a nod. It can’t hurt.'],
  },
  tailor: {
    stranger: ['If you’re not buying a suit, move along.', 'I’ve got pins in my mouth. What?', 'That jacket doesn’t fit you, by the way.', 'Careful, that’s silk on the table.'],
    side: ['Anything torn? Leave it with me.', 'Stand still, I’m guessing your size.', 'I could make you look respectable.', 'Who sewed that button on? Let me fix it.'],
  },
  home: {
    stranger: ['Shoes off or stay in the hall.', 'Mum, there’s somebody at the door!', 'The baby’s only just gone to sleep.', 'Whatever you’re selling, we’ve got one.'],
    side: ['Have you eaten? There’s plenty.', 'Come in, ignore the washing.', 'The kids drew a picture of you.', 'Grab a chair, we’ll squeeze up.'],
  },
  barber: {
    stranger: ['There’s a queue, you know.', 'Don’t jog my arm, this razor’s sharp.', 'I do two haircuts. Pick one.', 'Who cut your hair? It wasn’t me.'],
    side: ['You’re next, never mind the queue.', 'Come in, I’ll tidy up that neck.', 'Hot towel? It’s good for the nerves.', 'You’ve got good hair. Let me ruin it.'],
  },
  clinic: {
    stranger: ['If you’re bleeding, wait outside.', 'Cough somewhere else.', 'I’ve got one bed, and someone’s in it.', 'I just mopped. Nobody faint.'],
    side: ['If you’re bleeding, come straight in.', 'You look healthy. I’m almost disappointed.', 'Still in one piece? Good, stay that way.', 'I’ve stitched up worse. Hop on the table.'],
  },
  herbs: {
    stranger: ['Don’t touch the jars.', 'That ginseng costs more than your boots.', 'I’m weighing. Talk and I lose count.', 'Sneeze on my scales and you’re paying.'],
    side: ['Drink this. Don’t ask what’s in it.', 'Show me your tongue. Hm. Sleep more.', 'I’ve got a root for that cough.', 'If it’s bitter, it’s working.'],
  },
  roast: {
    stranger: ['The duck’s sold. All of it.', 'This cleaver doesn’t stop for anyone.', 'Looking’s free. The pork isn’t.', 'Stand back, the oven’s open.'],
    side: ['Here, have the crispy bit of the duck.', 'Pork or goose? Say both.', 'Hold out your hand. Careful, it’s hot.', 'You’ve got gravy on your chin. Good.'],
  },
  tea: {
    stranger: ['Those seats are taken.', 'This is a tea house, not a corridor.', 'We were having a private chat.', 'It’s tea. We’ve got nothing stronger.'],
    side: ['The kettle’s on. It’s always on.', 'I kept your cup warm.', 'Sit with us, we’ve run out of gossip.', 'Have a bun before he eats them all.'],
  },
  store: {
    stranger: ['I can see your hands from here.', 'You open that packet, you’ve bought it.', 'This isn’t a library. Buy the magazine.', 'Mind the tins, I just stacked those.'],
    side: ['Take what you need and pay me next week.', 'These new crisps are terrible. Try one.', 'I put your favourite biscuits aside.', 'Watch the till for me? Two minutes.'],
  },
  laundry: {
    stranger: ['Don’t run near the sheets!', 'If that’s mud on your boots, stay out.', 'No ticket, no trousers.', 'Machine three bites. Keep back.'],
    side: ['Blood on your clothes? I can get that out.', 'Feel that towel. Still warm.', 'I found a sock. Is it yours?', 'Your shirt’s done. I even did the collar.'],
  },
  metal: {
    stranger: ['Mind the sparks, I’m not stopping.', 'Hot metal! Move your elbow.', 'What? I can’t hear you over the grinder!', 'Your sleeve’s a bit close to that saw.'],
    side: ['Got a blade? I’ll sharpen it for free.', 'Look at that weld. Beautiful, isn’t it?', 'I made you a hook. Everyone needs a hook.', 'Put these goggles on and watch this.'],
  },
  repair: {
    stranger: ['If it’s broken, get in line.', 'Nobody move, I’ve dropped a screw.', 'Did you try switching it off and on?', 'It worked until you looked at it.'],
    side: ['Got something broken? Give it here.', 'This radio gets one song. It’s a good one.', 'Hold this wire. No, the other one.', 'I fixed the toaster. Now it’s too strong.'],
  },
  toys: {
    stranger: ['Six hundred toy ducks by Friday. Move!', 'That box is full of eyes. Don’t ask.', 'You’re standing on a duck.', 'The paint’s still wet on those.'],
    side: ['Take a toy duck. Nobody counts them.', 'Squeeze this one. It sounds like my boss.', 'I painted a toy soldier to look like you.', 'Guess how many wheels I’ve glued. Go on.'],
  },
  printer: {
    stranger: ['You didn’t see what I’m printing.', 'Wet ink! Hands in your pockets.', 'It’s only wedding invitations. Mostly.', 'If the press jams now, I’m blaming you.'],
    side: ['Need fake papers? I’ll do them while you wait.', 'You need a business card. What do you do?', 'Is this straight? Be honest.', 'I misspelt my own sign. Have a laugh.'],
  },
  chrome: {
    stranger: ['I don’t do walk-ins.', 'I’m wiring a hand. Don’t make me jump.', 'That arm’s not for sale. It’s his.', 'Careful, one of those hands still grabs.'],
    side: ['If your chrome ever plays up, see me first.', 'Shake this hand. I just finished it.', 'Anything squeaking? I’ve got the good oil.', 'Come and admire my best knee yet.'],
  },
  bunks: {
    stranger: ['Quiet! Some of us work nights.', 'That’s my bed you’re leaning on.', 'Wipe your feet, this is my bedroom.', 'Rent’s by the bed, and they’re all full.'],
    side: ['Bunk four’s free if you need a lie-down.', 'It’s small, but the blankets are clean.', 'Borrow my pillow, I’m off to work.', 'Leave your bag here, I’ll watch it.'],
  },
  school: {
    stranger: ['Eyes on your books, class.', 'You’re not on my register.', 'Take a seat or take the corridor.', 'We’re doing fractions. It’s bad enough.'],
    side: ['Class, say good evening.', 'Seven eights? Anyone? You at the door?', 'There’s always a spare desk for you.', 'Spell “necessary” and you can go.'],
  },
  song: {
    stranger: ['Members only tonight.', 'The microphone’s taken, and so’s the sofa.', 'No requests from the corridor.', 'If you can’t clap in time, don’t clap.'],
    side: ['Get in here, we need another singer.', 'So you can’t sing. Nobody here can.', 'Grab the tambourine!', 'This next one’s for you. Sorry in advance.'],
  },
  gran: {
    stranger: ['Who are your parents?', 'Stand up straight in my kitchen.', 'I’ve counted those dumplings.', 'Let me see those hands. Filthy.'],
    side: ['Nobody leaves my kitchen hungry.', 'You’re too thin. Sit.', 'Call me Grandma, everyone does.', 'I made too many dumplings. On purpose.'],
  },
  servers: {
    stranger: ['Don’t lean on anything.', 'One loose cable and I lose a week.', 'No drinks in here. I mean it.', 'It’s supposed to hum like that.'],
    side: ['Come and stand by the fans, it’s cooler.', 'That blinking light? No idea. Looks nice.', 'I’d offer you a chair, but it’s a server.', 'Stay and talk. The computers never do.'],
  },
  tanks: {
    stranger: ['Don’t tap the glass.', 'Stand back, you’re scaring the fish.', 'That lid stays on. The eel’s clever.', 'They’re for eating, not for staring at.'],
    side: ['Come and see the big one. He won’t bite.', 'The little one’s blowing you a kiss.', 'Want to feed them? Mind your fingers.', 'I swear that carp knows your face.'],
  },
  gym: {
    stranger: ['Three minutes a round. Fancy it?', 'That bag’s taken. Go and lift something.', 'Skipping rope! Watch your head.', 'You’d last ten seconds in here.'],
    side: ['Keep your guard up out there!', 'Hit the bag for me. Harder than that!', 'Lovely footwork. Who taught you?', 'I’d put money on you.'],
  },
  arcade: {
    stranger: ['How did you find this place?', 'Shut the door, you’re letting light in.', 'Tell nobody. I mean nobody.', 'That machine eats coins. Fair warning.'],
    side: ['Have a game. This one’s on me.', 'Beat my high score. You won’t.', 'Kick it on the left, then press start.', 'You can keep a secret. Grab a joystick.'],
  },
  birds: {
    stranger: ['Shh. The bird’s about to sing.', 'Walk softly. They don’t like boots.', 'You’ve put him off his song.', 'That cage door stays shut.'],
    side: ['Come in, the birds like an audience.', 'She only whistles for people she likes.', 'Whistle something. He’ll copy you.', 'This one’s all fluff and opinions.'],
  },
  gold: {
    stranger: ['There’s no gold in here. Who said gold?', 'It’s brass. It’s all brass.', 'The safe? It came with the room.', 'These scales are for weighing rice.'],
    side: ['If anyone asks, I sell umbrellas.', 'You saw nothing shiny. Good.', 'For you, I’ll admit it. It’s gold.', 'The only gold in here is my tooth.'],
  },
};
/** Anybody's, and all there is from somebody standing in a hall. */
export const TALK = {
  stranger: [
    'Who let you in?', 'Lost, are you? Everyone is, the first year.', 'Who do you work for?', 'Keep it down, people live here.', 'The stairs are the other way. Probably.', 'Nobody told me we had visitors.',
    'Are you here about the lift?', 'You don’t look like the plumber.', 'Careful, I’m carrying eggs.', 'Watch the bucket, that’s a leak.',
    'Delivery? Leave it by the door.', 'Whoever you’re after, I don’t know them.', 'Can I help you? I’d rather not.', 'I know every face here. Not yours, though.',
  ],
  side: [
    'It’s them! Let them through!', 'Mind your head, the pipes are low.', 'Go on, I never saw you.', 'My mother says thank you.', 'Shout if you need a hand.', 'Good to see you round here.',
    'The kids all want to be you now.', 'I told my sister I know you.', 'Want half my sandwich?', 'Your shoelace is undone. Made you look!',
    'If anyone bothers you, tell me.', 'You walk like you live here now.', 'If you ever run out of sugar, knock.', 'You’re always welcome on this floor.',
  ],
  against: [
    'We’re closed.', 'Not you again.', 'Keep walking.', 'Get the kids inside.', 'Who’s paying for that broken door?', 'We’re still sweeping up after you.', 'Don’t expect any help from us.', 'Find another way through.',
    'I bought a second lock because of you.', 'Whatever it is, no.', 'This shutter’s staying down.', 'You still owe me a window.',
    'It used to be quiet round here.', 'Nobody’s home. Go away.', 'Hide the good plates.', 'I’ve got a broom and I’ll use it.',
    'Knock all you like.', 'You’ve had your last favour from me.', 'My mother hides when she hears you.', 'Haven’t you broken enough?',
  ],
};
