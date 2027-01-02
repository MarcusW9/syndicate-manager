// The Lucky Tide's five special rooms, and what opens as the wreckers are beaten (2027-01-02, drafts/PLAN-the-lucky-tide.md step 4). Numbers and words only:
// core/shipRooms.js gives them, core/luckyTide.js says where they are. Each room gives its one thing once, whatever becomes of the journey.
export const SAFE_CASH = 5000;

/** `name`: as a heading. `log`: the day they find it ({who}: one of the crew). `got`: in the report ({cash}, {item}, {who}). `other`: when it has nothing left to give. */
export const SPECIAL_ROOMS = {
  purser: { name: 'The purser’s safe', log: 'We found the safe where the ferry’s purser used to keep the money. Nobody had opened it since the big storm, but {who} managed to, and we’re bringing home the {cash} that was inside.', got: 'Your crew brought home {cash} from the safe.' },
  gold: { name: 'The gold dealer', log: 'We met a gold dealer whose shop keeps getting robbed by the wreckers. To thank us for coming to fight them, the dealer gave us a piece of Premium gear to take home.', got: 'The gold dealer gave your crew a present: {item}.' },
  birds: { name: 'The songbird room', log: 'We found a quiet room full of songbirds, and the old man who looks after them let us sleep there, so we all woke up fully rested.', got: 'Your crew slept in the songbird room, which brought everyone’s fatigue down to 0.' },
  arcade: { name: 'The hidden arcade', log: 'We found an arcade with an old flying game that still works. {who} played it for half the night and gained +1 Piloting from all that practice.', got: '{who} gained +1 Piloting by playing an old flying game.', other: 'We found an arcade with an old flying game that still works. {who} played it for half the night, but is already too good a pilot to learn anything from it.' },
  captain: { name: 'The captain’s cabin', log: 'We found the captain’s cabin, and there was an old plan of the ship still on the desk. It shows us where to find the special rooms we haven’t been to yet.', got: 'Your crew found the captain’s plan of the ship, so any special rooms you haven’t found yet are now marked with a star on the picture of the ship.', other: 'We found the captain’s cabin, and there was an old plan of the ship still on the desk. It shows where the special rooms are, but we’d already found all the others.' },
};

/** Each deck of the bow as it opens, by the deck's number. */
export const BOW_LINES = {
  2: 'We beat the wreckers’ boss, so they’ve left the cabin deck at the front of the ship. Families are already moving back in, and we’ll walk home through their rooms. They’ve also hung a ladder over the side for us, so whenever we come at high water, the boat can take us straight up to the cabin deck.',
  1: 'We beat the wreckers’ boss again, and this time they’ve left the homes deck at the front of the ship. Families are moving back in there too, and we’ll walk home through their rooms.',
  0: 'We beat the wreckers’ boss again, and now they’ve left the holds at the front of the ship, which were the last rooms still closed. The people who live here have the whole ship back, and we’ll walk home through the holds.',
};
/** What somebody says as the crew goes home through rooms that have just opened. */
export const BOW_TALK = { 2: 'We’ve got our cabin back! Thank you!', 1: 'I never thought we’d live at this end of the ship again.', 0: 'The wreckers are out of the holds, so the whole ship’s ours again!' };

/** Every room seen: the people aboard give the tong a coat (data/apexGear.js). */
export const WHOLE_SHIP = { coat: 'tidecoat', got: 'Your tong has now seen every room on the Lucky Tide, and everybody aboard knows your runners. To thank you for all your help, they made you a one-of-a-kind armoured coat: {item}.' };
