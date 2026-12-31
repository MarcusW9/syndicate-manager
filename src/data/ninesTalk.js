// What the people in the Nines say as a crew comes by (2026-12-29, drafts/PLAN-the-nines.md step 3; core/ninesMood.js shopTalk picks, ui/ninesMaze.js
// shows it over their heads). By how the Nines feels about the player: strangers, on their side, had enough of them. Colour only: nothing here is a
// rule or a clue. Keep a line under 48 letters, because it is read at a run.
export const TALK_MAX = 48;
/** A shop's own, by its id in data/ninesMaze.js. A shop that has had enough of them says one of TALK.against instead. */
export const SHOP_TALK = {
  noodles: { stranger: 'Eat or move, you’re blocking the counter.', side: 'Sit down! The broth’s been on since four.' },
  dentist: { stranger: 'No running! I’m holding a drill.', side: 'Toothache? Come in, I won’t charge you.' },
  mahjong: { stranger: 'Don’t stand behind me, it’s bad luck.', side: 'Sit in for me, I’m losing!' },
  fishballs: { stranger: 'Mind the floor, it’s wet. It’s always wet.', side: 'Have some fish balls while they’re hot.' },
  shrine: { stranger: 'Keep your voice down near the shrine.', side: 'I’ll light some incense for you.' },
  tailor: { stranger: 'If you’re not buying a suit, move along.', side: 'Anything torn? Leave it with me.' },
  home: { stranger: 'Shoes off or stay in the hall.', side: 'Have you eaten? There’s plenty.' },
  barber: { stranger: 'There’s a queue, you know.', side: 'You’re next, never mind the queue.' },
  clinic: { stranger: 'If you’re bleeding, wait outside.', side: 'If you’re bleeding, come straight in.' },
  herbs: { stranger: 'Don’t touch the jars.', side: 'Drink this. Don’t ask what’s in it.' },
  roast: { stranger: 'The duck’s sold. All of it.', side: 'Here, have the crispy bit of the duck.' },
  tea: { stranger: 'Those seats are taken.', side: 'The kettle’s on. It’s always on.' },
  store: { stranger: 'I can see your hands from here.', side: 'Take what you need and pay me next week.' },
  laundry: { stranger: 'Don’t run near the sheets!', side: 'Blood on your clothes? I can get that out.' },
  metal: { stranger: 'Mind the sparks, I’m not stopping.', side: 'Got a blade? I’ll sharpen it for free.' },
  repair: { stranger: 'If it’s broken, get in line.', side: 'Got something broken? Give it here.' },
  toys: { stranger: 'Six hundred toy ducks by Friday. Move!', side: 'Take a toy duck. Nobody counts them.' },
  printer: { stranger: 'You didn’t see what I’m printing.', side: 'Need fake papers? I’ll do them while you wait.' },
  chrome: { stranger: 'I don’t do walk-ins.', side: 'If your chrome ever plays up, see me first.' },
  bunks: { stranger: 'Quiet! Some of us work nights.', side: 'Bunk four’s free if you need a lie-down.' },
  school: { stranger: 'Eyes on your books, class.', side: 'Class, say good evening.' },
  song: { stranger: 'Members only tonight.', side: 'Get in here, we need another singer.' },
  gran: { stranger: 'Who are your parents?', side: 'Nobody leaves my kitchen hungry.' },
  servers: { stranger: 'Don’t lean on anything.', side: 'Come and stand by the fans, it’s cooler.' },
  tanks: { stranger: 'Don’t tap the glass.', side: 'Come and see the big one. He won’t bite.' },
  gym: { stranger: 'Three minutes a round. Fancy it?', side: 'Keep your guard up out there!' },
  arcade: { stranger: 'How did you find this place?', side: 'Have a game. This one’s on me.' },
  birds: { stranger: 'Shh. The bird’s about to sing.', side: 'Come in, the birds like an audience.' },
  gold: { stranger: 'There’s no gold in here. Who said gold?', side: 'If anyone asks, I sell umbrellas.' },
};
/** Anybody's, and all there is from somebody standing in a hall. */
export const TALK = {
  stranger: ['Who let you in?', 'Lost, are you? Everyone is, the first year.', 'Who do you work for?', 'Keep it down, people live here.', 'The stairs are the other way. Probably.', 'Nobody told me we had visitors.'],
  side: ['It’s them! Let them through!', 'Mind your head, the pipes are low.', 'Go on, I never saw you.', 'My mother says thank you.', 'Shout if you need a hand.', 'Good to see you round here.'],
  against: ['We’re closed.', 'Not you again.', 'Keep walking.', 'Get the kids inside.', 'Who’s paying for that broken door?', 'We’re still sweeping up after you.', 'Don’t expect any help from us.', 'Find another way through.'],
};
