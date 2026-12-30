// Mission templates: 10 main jobs with 6 crises each, plus rookie jobs (missions/*.js) (2-3 drawn per run), plus the
// district's own crises from ./districtCrises.js mixed into the pool.
// The three original jobs live here; newer ones each have a file in ./missions/.
// Every crisis MUST include at least one exit: an 'abort' or 'extract' choice
// (enforced by core/validate.js). This is the "no death without a choice" rule.

import { BACK_RENT } from './missions/backrent.js';
import { QUARTER_TO_TWO } from './missions/quartertotwo.js';
import { THE_FLAT_DOESNT_EXIST } from './missions/flatdoesntexist.js';
import { THERE_IS_NO_FORTY_FIRST_FLOOR } from './missions/nofortyfirstfloor.js';
import { STILL_ON_THE_BOOKS } from './missions/stillonthebooks.js';
// Madam Rao's The Big Table: its six prep jobs, never dealt at random (heistOnly; data/heists.js).
import { THE_GUEST_COPY } from './missions/theguestcopy.js';
import { AFTER_THE_APPLAUSE } from './missions/aftertheapplause.js';
import { AN_OLD_ACCOUNT } from './missions/anoldaccount.js';
import { SOMEONE_TO_COVER } from './missions/someonetocover.js';
import { SERVICE_INCLUDED } from './missions/serviceincluded.js';
import { MANUAL_HANDLING } from './missions/manualhandling.js';
import { DEAD_AIR } from './missions/deadair.js';
import { STILL_CONNECTED } from './missions/stillconnected.js';
import { NOT_FOR_SALE } from './missions/notforsale.js';
import { ONE_MORE_SONG } from './missions/onemoresong.js';
import { STILL_CLOCKED_IN } from './missions/stillclockedin.js';
import { THE_LAST_COLLECTION } from './missions/lastcollection.js';
import { THE_WRONG_FARE } from './missions/thewrongfare.js';
import { RECALL_NOTICE } from './missions/recallnotice.js';
import { UNCLAIMED_FREIGHT } from './missions/unclaimedfreight.js';
import { KIDNAP } from './missions/kidnap.js';
import { CASINO } from './missions/casino.js';
import { PENTHOUSE } from './missions/penthouse.js';
import { PROTECTION } from './missions/protection.js';
import { CLINIC } from './missions/clinic.js';
import { HERBAL } from './missions/herbal.js';
import { LEDGER } from './missions/ledger.js';
import { CONTAINER } from './missions/container.js';
import { DELIVERY } from './missions/delivery.js';
import { EVICTION } from './missions/eviction.js';
import { CHROME } from './missions/chrome.js';
import { CABLE } from './missions/cable.js';
import { SCRUB } from './missions/scrub.js';
import { FAVOURITE } from './missions/favourite.js';
import { LAST_TICKET } from './missions/lastticket.js';
import { WRONG_HORSE } from './missions/wronghorse.js';
import { PAID_IN_FULL } from './missions/paidinfull.js';
import { SECOND_HAND_HEART } from './missions/secondhandheart.js';
import { BORROWED_GLORY } from './missions/borrowedglory.js';
import { LAST_SITTING } from './missions/lastsitting.js';
import { LOW_WATER } from './missions/lowwater.js';
import { A_STEADY_HAND } from './missions/asteadyhand.js';
import { HOUSE_ADVANTAGE } from './missions/houseadvantage.js';
import { EXIT_INTERVIEW } from './missions/exitinterview.js';
import { COLD_CHAIN } from './missions/coldchain.js';
import { QUIET_HOURS } from './missions/quiethours.js';
import { QUEUE_DUTY } from './missions/queueduty.js';
import { SHUTTER_WATCH } from './missions/shutterwatch.js';
import { SIGNAL_WALK } from './missions/signalwalk.js';
import { FITTING_ROOM } from './missions/fittingroom.js';
import { CLEAR_THE_RAMP } from './missions/cleartheramp.js';
import { EYES_ON_THE_SEAL } from './missions/eyesontheseal.js';
import { STABLE_TURNOVER } from './missions/stableturnover.js';
import { CLOSING_SWEEP } from './missions/closingsweep.js';
import { ACCESS_WINDOW } from './missions/accesswindow.js';
import { QUIET_TABLE } from './missions/quiettable.js';
import { CLOSING_STACK } from './missions/closingstack.js';
import { LANDING_HANDS } from './missions/landinghands.js';
import { PAPER_COLLECTION } from './missions/papercollection.js';
import { CLEAN_SHEETS } from './missions/cleansheets.js';
import { CRATE_RETURN } from './missions/cratereturn.js';
import { RELAY_COVER } from './missions/relaycover.js';
import { TACK_LEDGER } from './missions/tackledger.js';
import { MOORING_WATCH } from './missions/mooringwatch.js';
import { DRY_SHELF } from './missions/dryshelf.js';
import { KIT_RETURN } from './missions/kitreturn.js';
import { AFTER_HOURS } from './missions/afterhours.js';
import { RACE_NIGHT_DOOR } from './missions/racenightdoor.js';
import { COUNT_AGAINST_PAPER } from './missions/countagainstpaper.js';
import { RENT_ROUND } from './missions/rentround.js';
import { INSPECTION_HOURS } from './missions/inspectionhours.js';
import { EXPECTED_UPSTAIRS } from './missions/expectedupstairs.js';
import { THE_REPLACEMENT_VISIT } from './missions/replacementvisit.js';
import { SOMEONE_AT_THE_CONTROLS } from './missions/atthecontrols.js';
import { COVER_THE_LATE_SHIFT } from './missions/latershift.js';
import { THE_CURRENT_COPY } from './missions/currentcopy.js';
import { WHAT_WAS_INSTALLED } from './missions/whatwasinstalled.js';
import { SALT_IN_THE_SEALS } from './missions/saltintheseals.js';
import { THE_DEMONSTRATION_PASSED } from './missions/thedemonstrationpassed.js';
import { THE_LAST_CALL_OUT } from './missions/thelastcallout.js';
import { SIGNED_FOR_THE_SHIFT } from './missions/signedfortheshift.js';
import { LOADING_SLOT } from './missions/loadingslot.js';
import { RELAY_COURIER } from './missions/relaycourier.js';
import { HALF_A_REPAIR } from './missions/halfarepair.js';
import { THE_TEST_ROTA } from './missions/thetestrota.js';
import { BEFORE_THE_INVENTORY } from './missions/beforetheinventory.js';
import { THE_WRONG_HANDS } from './missions/thewronghands.js';
import { LAST_TETHER } from './missions/lasttether.js';
import { BONDED_CARGO } from './missions/bondedcargo.js';
import { STILL_AFLOAT } from './missions/stillafloat.js';
import { WHOSE_BOOK } from './missions/whosebook.js';
import { LEAVE_ONE_LIGHT } from './missions/leaveonelight.js';
import { FIRST_ACROSS_THE_LINE } from './missions/firstacrosstheline.js';
import { DOUBLE_ENTRY } from './missions/doubleentry.js';
import { PAID_AT_THE_GATE } from './missions/paidatthegate.js';
import { SUBJECT_TO_INVENTORY } from './missions/subjecttoinventory.js';
import { ORDINARY_WEAR } from './missions/ordinarywear.js';
import { ESSENTIAL_LOAD } from './missions/essentialload.js';
import { SHORT_COUNT } from './missions/shortcount.js';
import { OFF_THE_PACE } from './missions/offthepace.js';
import { BEFORE_THE_FAULT } from './missions/beforethefault.js';
import { IMPOUNDED } from './missions/impounded.js';
import { BELOW_THE_WATERLINE } from './missions/belowthewaterline.js';
import { TOTAL_LOSS } from './missions/totalloss.js';
import { THE_SECOND_FITTING } from './missions/thesecondfitting.js';
import { ONE_STOP_SHORT } from './missions/onestopshort.js';
import { KEEP_ONE_COPY } from './missions/keeponecopy.js';
import { VACANT_POSSESSION } from './missions/vacantpossession.js';
import { UNDER_OBJECTION } from './missions/underobjection.js';
import { ABOVE_THE_WATERLINE } from './missions/abovethewaterline.js';
import { BEFORE_THE_SURVEY } from './missions/beforethesurvey.js';
import { HERON } from './missions/heron.js';
import { SHORT_ON_THE_COUNT } from './missions/shortonthecount.js';
import { FULL_HOUSE } from './missions/fullhouse.js';
import { LAND_UNDER_WATER } from './missions/landunderwater.js';
import { A_CLEAN_RECORD } from './missions/acleanrecord.js';
import { LAST_MANIFEST } from './missions/lastmanifest.js';
import { DISTRICT_CRISES } from './districtCrises.js';
import { ROOKIE_CRISES } from './rookieCrises.js';

/** @type {import('../core/types.js').MissionTemplate[]} */
const BASE_MISSIONS = [
  {
    id: 'courier',
    name: 'Data Courier Run',
    district: 'oldTown',
    threat: 1,
    pay: 2500,
    days: 1,
    crewSize: 2,
    keyStats: ['piloting', 'stealth'],
    brief: 'A shell drive needs to get across Old Town before midnight. No questions, no detours.',
    titles: [{ text: 'Data Courier Run' }, { text: 'No Questions, No Detours' }, { text: 'The Drive Is Still Warm' }],
    beats: [
      [
        'The pickup is a noodle bar back room. The drive is warm, like someone just pulled it.',
        'The pickup is a barber\'s with the lights off. The drive comes wrapped in a cold towel, and you can still feel the heat through it.',
        'The pickup is a key-cutter\'s stall under the flyover. The drive hangs on a hook among two hundred keys, and it\'s the only thing there that is warm.',
      ],
      [
        'Old Town traffic crawls. {driver} takes the alleys.',
        'A funeral procession has closed the main road, so {driver} folds in the mirrors and goes round by the back lanes, under the washing.',
      ],
      [
        'Two blocks from the drop, a black van has been behind you for six turns.',
        'Two blocks from the drop, a black van stops when you stop. It has done that at the last four lights.',
      ],
      'The drop point is a laundromat. The contact counts the cash twice.',
    ],
    // What is really going on (core/endings.js behindOf): one for each offer. The crisis tied to it always comes up, so the run gives the answer.
    behind: [
      { id: 'seller', beats: { 3: 'In the laundromat, the contact counts the cash twice. When you come out, the black van has gone, and so has the man who sold the drive.' } },
      { id: 'othercrew', beats: { 3: 'In the laundromat, the contact counts the cash twice, then asks how many crews the client sent. Nobody told him either.' } },
      { id: 'decoy', beats: { 3: 'The contact counts the cash twice, then drops the empty drive in a drawer behind the washing machines, with a dozen others just like it.' } },
    ],
    crises: [
      {
        id: 'tail',
        situations: ['escape'],
        text: 'The van is still on you. {driver} glances in the mirror: "Lose them or lead them in?"',
        focusRole: 'driver',
        choices: [
          { id: 'lose', label: 'Lose them in the alleys', kind: 'push', stat: 'piloting', difficulty: 10,
            success: '{driver} cuts through a fish market and the van is gone.', failure: 'The van clips your rear. {driver} wrenches a shoulder.', failureInjury: 'light',
            report: { success: '{driver} cut through a crowded fish market and left the pursuing van trapped behind the stalls.', failure: 'The pursuing van clipped the crew\'s car. {driver} kept control but wrenched a shoulder in the impact.' } },
          { id: 'ditch', label: 'Ditch the car, finish on foot', kind: 'adapt', stat: 'stealth', difficulty: 9, cost: { payCut: 0.2 },
            success: 'You vanish into the night crowd. The client docks you for lateness.', failure: 'You are spotted on foot and have to run.', failureInjury: 'light',
            report: { success: 'The crew abandoned the car and disappeared into the night crowd with the drive. The delay cost part of the payment. Pay -20%.', failure: 'The crew abandoned the car but was spotted continuing on foot. Someone was hurt during the chase. Pay -20%.' } },
          { id: 'abort', label: 'Abort: dump the drive and go home', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You drop the drive in a canal and drive home. Nobody follows.', failure: '', failureInjury: 'none',
            report: { success: 'The crew dropped the drive into a canal and headed home without being followed. The courier run was abandoned.' } },
        ],
      },
      {
        id: 'contact_nervous',
        situations: ['threat'],
        after: 2, order: 2, // at the drop, after whoever is waiting there and before the drive is opened
        text: 'The laundromat contact is sweating. He wants to "check the drive" in the back room.',
        choices: [
          { id: 'talk', label: 'Talk him down', kind: 'adapt', stat: 'social', difficulty: 11,
            success: 'You get him laughing. He pays and stops sweating.', failure: 'He panics and pulls a pistol. It goes off.', failureInjury: 'serious',
            report: { success: 'The crew talked the nervous contact down. By the time he stopped sweating, he was laughing and ready to pay.', failure: 'The contact panicked during the conversation and pulled a pistol. It went off, and someone was badly hurt.' } },
          { id: 'follow', label: 'Follow him in, carefully', kind: 'push', stat: 'cool', difficulty: 12,
            success: 'It is just a scanner. He pays in full.', failure: 'Two men are waiting in the back.', failureInjury: 'serious',
            report: { success: 'The crew followed the contact into the back room and found only a scanner. The drive checked out, and he paid in full.', failure: 'The crew followed the contact into the back room and found two men waiting. Someone was badly hurt.' } },
          { id: 'abort', label: 'Abort: keep the drive, walk out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You back out slowly. The contact does not stop you.', failure: '', failureInjury: 'none',
            report: { success: 'The crew kept hold of the drive and backed slowly out of the laundromat. The contact let them leave, but the job was abandoned.' } },
        ],
      },
      {
        id: 'checkpoint',
        situations: ['police', 'law', 'escape'],
        text: 'Police have thrown up a checkpoint on the flyover. They are scanning every car. {driver} has maybe ten seconds to decide.',
        focusRole: 'driver',
        choices: [
          { id: 'talk', label: 'Roll through and talk your way past', kind: 'adapt', stat: 'social', difficulty: 9, failureCost: { heat: 1 },
            success: 'A tired officer waves you on without looking up.', failure: 'They search the car, miss the drive, and log your plates. Heat rises.', failureInjury: 'none',
            report: { success: 'The crew rolled through the improvised checkpoint. A tired officer waved them on without looking up.', failure: 'Police searched the car and missed the drive, but they recorded the plates before letting the crew continue. Heat +1.' } },
          { id: 'reroute', label: '{driver} cuts down an exit ramp into Old Town', kind: 'push', stat: 'piloting', difficulty: 10, cost: { payCut: 0.1 },
            success: 'A screech, a hard right, and you are deep in the back streets. A little late.', failure: 'You clip a bollard taking the ramp too fast.', failureInjury: 'light',
            report: { success: '{driver} cut down an exit ramp and carried the crew into Old Town\'s back streets. They arrived late but clear. Pay -10%.', failure: '{driver} took the exit ramp too fast and clipped a bollard. Someone was hurt, and the detour cost part of the payment. Pay -10%.' } },
          { id: 'abort', label: 'Abort: turn back before the line', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You U-turn across three lanes and head home. The drive goes back to the client.', failure: '', failureInjury: 'none',
            report: { success: 'The crew turned back before reaching the checkpoint and returned the drive to the client. The courier run was abandoned.' } },
        ],
      },
      {
        id: 'typhoon',
        situations: ['weather'],
        text: 'The Signal 8 typhoon warning goes up mid-run. Rain comes sideways and the underpass ahead is already flooding.',
        focusRole: 'driver',
        choices: [
          { id: 'push', label: 'Floor it through the underpass', kind: 'push', stat: 'piloting', difficulty: 11,
            success: 'A bow wave over the bonnet, then you are through.', failure: 'The engine coughs and dies in the water. You wade the last stretch.', failureInjury: 'light',
            report: { success: '{driver} pushed through the flooded underpass, throwing a wave over the bonnet before reaching higher ground.', failure: 'The car stalled in the flooded underpass. The crew waded the remaining distance, and someone was hurt.' } },
          { id: 'wait', label: 'Wait it out at a dai pai dong', kind: 'adapt', stat: 'cool', difficulty: 2, cost: { payCut: 0.3 },
            success: 'Two hours of milk tea and fried noodles under a tarp. The client grumbles about the delay.', failure: 'The tarp collapses. Everyone is soaked, nobody is hurt.', failureInjury: 'none',
            report: { success: 'The crew waited beneath a dai pai dong tarp with milk tea and fried noodles until the worst of the storm passed. The delay cost part of the payment. Pay -30%.', failure: 'The dai pai dong tarp collapsed under the rain. Everyone was soaked but unhurt, and the delay cost part of the payment. Pay -30%.' } },
          { id: 'abort', label: 'Abort: get everyone home before the roads close', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
            success: 'You make it back to the safehouse as the shutters come down. The client understands, mostly.', failure: '', failureInjury: 'none',
            report: { success: 'The crew headed home before the roads closed and reached the safehouse as the iron shutters came down. The courier run was abandoned.' } },
        ],
      },
      {
        id: 'beacon',
        situations: ['street-tech'],
        text: 'The drive starts pinging. Somebody built a tracker into it, and it just switched on.',
        choices: [
          { id: 'kill', label: '{tech} kills the beacon', kind: 'adapt', stat: 'tech', difficulty: 10, requires: { kind: 'role', value: 'tech' },
            success: 'A pin in the right port and the pinging stops. Clean.', failure: 'The beacon dies, but not before it sends a last location. Heat rises.', failureInjury: 'none', failureCost: { heat: 2 },
            report: { success: '{tech} found the beacon inside the drive and killed its signal with a pin in the right port.', failure: '{tech} disabled the beacon, but not before it transmitted one final location. Heat +2.' } },
          { id: 'foil', label: 'Wrap it in a crisp packet and hope', kind: 'push', stat: 'cool', difficulty: 12, failureCost: { heat: 2 },
            success: 'Old trick, still works. The signal drops to nothing.', failure: 'It keeps pinging through the foil. Someone knows where you are now.', failureInjury: 'none',
            report: { success: 'The crew wrapped the drive in a crisp packet and smothered the beacon\'s signal.', failure: 'The beacon kept transmitting through the foil, revealing the crew\'s location. Heat +2.' } },
          { id: 'abort', label: 'Abort: leave the drive in a bin and walk away', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You dump it and disappear into the crowd. Whoever is tracking it finds a bin.', failure: '', failureInjury: 'none',
            report: { success: 'The crew left the transmitting drive in a bin and disappeared into the crowd. Whoever followed the signal found rubbish instead.' } },
        ],
      },
      {
        id: 'shakedown',
        situations: ['threat'],
        text: 'At a red light, a man taps on the window. He knows the crew, knows the job, and wants a cut to keep quiet.',
        choices: [
          { id: 'pay', label: 'Pay him off', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { cash: -500 },
            success: 'He counts the notes, grins and steps back onto the kerb.', failure: '', failureInjury: 'none',
            report: { success: 'The crew paid the man ¥500 to keep quiet. He counted the notes, grinned and stepped back onto the kerb.' } },
          { id: 'talk', label: '{face} talks him out of it', kind: 'adapt', stat: 'social', difficulty: 11, requires: { kind: 'role', value: 'face' }, failureCost: { heat: 1 },
            success: 'By the end he is apologising for interrupting.', failure: 'He walks off muttering and makes a call. Heat rises.', failureInjury: 'none',
            report: { success: '{face} talked the man out of demanding a cut. By the end, he was apologising for interrupting the run.', failure: '{face} failed to talk the man down. He walked away muttering and made a call. Heat +1.' } },
          { id: 'floor', label: '{op} runs the light', kind: 'push', stat: 'piloting', difficulty: 12, failureCost: { heat: 1 },
            success: 'Gone before the light changes. He is left shouting at taillights.', failure: 'A minibus clips you as you run the light.', failureInjury: 'light',
            report: { success: '{op} ran the red light before the man could react, leaving him shouting at the crew\'s taillights.', failure: 'A minibus clipped the crew\'s car as {op} ran the light. Someone was hurt, and the collision drew attention. Heat +1.' } },
          { id: 'abort', label: 'Abort: call off the run', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You drive home the long way. The job is blown, but nobody is in his pocket.', failure: '', failureInjury: 'none',
            report: { success: 'The crew called off the courier run and drove home by the long route. The job was blown, but nobody remained in the man\'s pocket.' } },
        ],
      },
      {
        id: 'drive_seller', behind: 'seller', situations: ['threat'], after: 2, order: 1,
        text: 'The black van has beaten you to the drop, and the man who gets out keeps his hands in sight. That drive came out of his own arm tonight, he says. He sold it with nine years of his work on it, and now he wants to buy it back.',
        choices: [
          { id: 'sold_is_sold', label: '{op} tells him that it is too late', kind: 'push', stat: 'social', difficulty: 11,
            success: 'He looks at the drive for a while, and then he pulls his sleeve down over the empty port. "Be careful with it," he says.', failure: 'Somebody else gets out of the van, and that one hasn\'t come to ask. {op} takes a wrench across the ribs.', failureInjury: 'light',
            report: { success: '{op} told the man who sold the drive that it was too late, and he let the crew pass.', failure: 'The seller\'s friend hit {op} with a wrench.' } },
          { id: 'copy_his_work', label: '{op} copies his work for him first', kind: 'adapt', stat: 'tech', difficulty: 10,
            success: '{op} puts his nine years on a spare drive and gives him that. He holds it in both hands.', failure: 'The copy stops halfway, and the drive keeps a record that somebody tried.', failureInjury: 'none', failureCost: { payCut: 0.2 },
            report: { success: '{op} gave the seller a copy of his own work.', failure: 'The drive recorded an attempt to copy it, and the client docked the crew. Pay -20%.' } },
          { id: 'abort', label: 'Abort: sell it back to him', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.8, clientTrust: -10 },
            success: 'He counts out what he was paid for it, and it isn\'t much for nine years.', failure: '', failureInjury: 'none',
            report: { success: 'The crew sold the drive back to the man it came from. Pay -80%, trust -10.' } },
        ],
      },
      {
        id: 'drive_othercrew', behind: 'othercrew', situations: ['escape', 'threat'], after: 2, order: 1,
        text: 'The black van pulls up at the drop, and two tired runners climb out with a drive exactly like yours. They were hired for the same run, and they have been told that only the first crew through the door gets paid.',
        choices: [
          { id: 'race_to_the_door', label: '{op} races them to the door', kind: 'push', stat: 'agility', difficulty: 10,
            success: '{op} gets a hand to the door first, and then holds it open for them. One of them laughs.', failure: 'Everybody reaches the door at once, and {op} goes into the frame. By the time you are inside, the contact has split the money.', failureInjury: 'light', failureCost: { payCut: 0.2 },
            report: { success: '{op} beat another crew to the door.', failure: '{op} was hurt in the rush for the door, and the other crew took a share. Pay -20%.' } },
          { id: 'go_in_together', label: '{op} suggests going in together', kind: 'adapt', stat: 'social', difficulty: 10,
            success: 'Both crews walk in side by side. The contact looks from one drive to the other, and decides that it is easier to pay everybody.', failure: 'They agree, shake hands on it, and run. The contact gives them the bigger share.', failureInjury: 'none', failureCost: { payCut: 0.3 },
            report: { success: '{op} got both crews paid by walking in together.', failure: 'The other crew agreed to walk in together, then ran and took the bigger share. Pay -30%.' } },
          { id: 'abort', label: 'Abort: let them have it', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You let them go in first. They look as if they need it more, and one of them gives you half a sandwich.', failure: '', failureInjury: 'none',
            report: { success: 'The crew let another crew make the delivery. Pay -100%, trust -5.' } },
        ],
      },
      {
        id: 'drive_decoy', behind: 'decoy', situations: ['threat', 'escape'], after: 2, order: 3,
        text: 'The contact plugs the drive in and turns the screen round. The drive passes every check, but it\'s empty. Somebody else carried the real one, and you were sent across Old Town to be followed. Outside, the black van has just parked.',
        choices: [
          { id: 'show_them', label: '{op} takes the empty drive out to the van', kind: 'push', stat: 'cool', difficulty: 11,
            success: '{op} holds it up to the windscreen and explains. The driver swears at somebody on the phone, hands the drive back and pulls away.', failure: 'They believe {op}, and then they decide that somebody should pay for their wasted evening.', failureInjury: 'light',
            report: { success: '{op} showed the people in the van that the drive was empty, and they left.', failure: 'The people in the van took their wasted evening out on {op}.' } },
          { id: 'behind_the_dryers', label: '{op} hides everyone behind the dryers', kind: 'adapt', stat: 'stealth', difficulty: 10,
            success: 'They look in through the glass, see a laundromat and leave. You come out forty minutes later, warm and dry.', failure: 'They come in, turn the place over and photograph everybody they find in it.', failureInjury: 'none', failureCost: { heat: 1 },
            report: { success: '{op} hid the crew in the laundromat until the van left.', failure: 'The people from the van found the crew and photographed them. Heat +1.' } },
          { id: 'abort', label: 'Abort: leave the money and go out the back', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1 },
            success: 'You leave by the yard. You did the job you were really hired for, and you can\'t send anyone a bill for it.', failure: '', failureInjury: 'none',
            report: { success: 'The crew slipped out of the back without being paid. Pay -100%.' } },
        ],
      },
    ],
    heat: 0,
  },
  {
    id: 'data_pull',
    name: 'Office Data Pull',
    breakIn: true,
    district: 'heights',
    threat: 3,
    pay: 5000,
    days: 2,
    crewSize: 3,
    keyStats: ['tech', 'stealth', 'social'],
    brief: 'A mid-tier firm in Glass Heights keeps its payroll on a server that isn\'t on any network. Copy it and get out without leaving a trace.',
    beats: [
      'You go in as night cleaners. {face} handles the front desk.',
      '{tech} finds the server room behind a door that is not on the floor plan.',
      'The copy bar crawls. Forty percent. Sixty.',
      'Out through the loading bay, into the van.',
    ],
    crises: [
      {
        id: 'guard_round',
        situations: ['entry'],
        text: 'A security officer is early on his round. He is heading for the server room with {tech} still inside.',
        focusRole: 'tech',
        choices: [
          { id: 'distract', label: '{face} distracts him', kind: 'adapt', stat: 'social', difficulty: 11, requires: { kind: 'role', value: 'face' },
            success: 'The officer gets a long story about a broken mop and never reaches the door.', failure: 'He gets suspicious and calls it in.', failureInjury: 'none',
            report: { success: '{face} intercepted the security officer with a long story about a broken mop. He never reached the server-room door.', failure: 'The security officer became suspicious of {face}\'s story and called it in. The crew had to move before security arrived.' } },
          { id: 'hide', label: '{tech} hides and keeps copying', kind: 'push', stat: 'stealth', difficulty: 13,
            success: 'The officer checks the door handle and moves on.', failure: 'He finds {tech}. There is a struggle.', failureInjury: 'serious',
            report: { success: '{tech} hid inside the server room and kept the copy running. The security officer checked the handle and continued his round.', failure: 'The security officer found {tech} hiding inside the server room. The struggle left someone badly hurt.' } },
          { id: 'abort', label: 'Abort: pull out with a partial copy', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.6, clientTrust: -5 },
            success: 'You leave with forty percent. The client is unhappy but pays something.', failure: '', failureInjury: 'none',
            report: { success: 'The crew pulled out with a partial copy before the security officer reached the server room. The client paid for what they recovered. Pay -60%.' } },
        ],
      },
      {
        id: 'neural_spike',
        situations: ['neural', 'corp-tech'],
        text: '{tech} is pushing their implants to crack the last layer. A nosebleed starts.',
        focusRole: 'tech',
        choices: [
          { id: 'push', label: 'Let {tech} finish it', kind: 'push', stat: 'tech', difficulty: 12, neural: 25,
            success: '{tech} cracks it, wipes the blood away and grins. Neural load spikes.', failure: '{tech} collapses. The vitals are bad.', failureInjury: 'critical',
            report: { success: '{tech} pushed through the neural spike, cracked the final layer and wiped away the blood with a grin. Their neural load rose sharply.', failure: '{tech} pushed their implants too far and collapsed during the crack. Their vitals deteriorated, leaving them critically hurt.' } },
          { id: 'medic', label: 'The medic steps in and slows it down', kind: 'stabilise', stat: 'medical', difficulty: 9, requires: { kind: 'role', value: 'medic' }, cost: { heat: 1 },
            success: 'The medic dials {tech} down. It takes longer, but {tech} is fine.', failure: 'Too slow. An alarm trips.', failureInjury: 'none',
            report: { success: '{medic} dialled back {tech}\'s implants and moved the crack onto a slower route. {tech} came through safely, but the delay drew attention. Heat +1.', failure: '{medic} tried to slow the neural load, but the intervention came too late to prevent an alarm. Heat +1.' } },
          { id: 'abort', label: 'Abort: unplug {tech} now', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.6 },
            success: 'You unplug {tech} mid-crack. {tech} swears at you all the way home, alive.', failure: '', failureInjury: 'none',
            report: { success: 'The crew unplugged {tech} before the crack was complete. They came home angry but alive, with only part of the data. Pay -60%.' } },
        ],
      },
      {
        id: 'lockdown',
        situations: ['escape', 'corp-tech'],
        text: 'Building security locks the lifts. You are on the thirty-first floor and the stairwell doors are on a timer.',
        choices: [
          { id: 'override', label: '{tech} overrides the lift controls', kind: 'adapt', stat: 'tech', difficulty: 12, requires: { kind: 'role', value: 'tech' }, failureCost: { heat: 2 },
            success: 'The lift hums back to life and drops you straight to the loading bay.', failure: 'The override trips a full building alert. You get out, but loudly.', failureInjury: 'none',
            report: { success: '{tech} overrode the locked lift controls. The lift returned to life and carried the crew directly to the loading bay.', failure: '{tech}\'s override triggered a full building alert. The crew escaped, but not quietly. Heat +2.' } },
          { id: 'stairs', label: 'Thirty-one flights of stairs, fast', kind: 'push', stat: 'cool', difficulty: 10,
            success: 'Burning legs, but you hit the ground floor as the doors unlock.', failure: 'Someone misses a step in the dark stairwell and goes down hard.', failureInjury: 'light',
            report: { success: 'The crew ran thirty-one flights of stairs and reached the ground floor as the timed doors unlocked.', failure: 'Someone missed a step in the dark stairwell during the descent and went down hard.' } },
          { id: 'abort', label: 'Abort: dump the copy and wait it out as cleaners', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.6, clientTrust: -5 },
            success: 'You sit in a supply cupboard until morning shift, then walk out with your mops.', failure: '', failureInjury: 'none',
            report: { success: 'The crew dumped most of the copy and waited in a supply cupboard until the morning shift. They walked out carrying mops and a partial result. Pay -60%.' } },
        ],
      },
      {
        id: 'executive',
        situations: ['entry'],
        text: 'An executive working late walks onto the floor and stares at {face}. "You\'re not on the cleaning rota."',
        focusRole: 'face',
        choices: [
          { id: 'newhire', label: '{face} plays the confused new hire', kind: 'adapt', stat: 'social', difficulty: 12, requires: { kind: 'role', value: 'face' }, failureCost: { heat: 1 },
            success: 'Five minutes of apologies and he is giving directions to the mop cupboard.', failure: 'He does not buy it and calls security. You leave in a hurry.', failureInjury: 'none',
            report: { success: '{face} played a confused new hire until the executive was giving directions to the mop cupboard.', failure: 'The executive didn\'t believe {face}\'s new-hire story and called security. The crew left in a hurry. Heat +1.' } },
          { id: 'charm', label: '{face} talks him into opening the server room himself', kind: 'push', stat: 'social', difficulty: 14, requires: { kind: 'trait', value: 'silver_tongue' }, successCost: { payCut: -0.2 },
            success: 'He badges you in, chatting the whole way, and shows you the backup drive. Bonus data for the client.', failure: 'He gets suspicious halfway and grabs for {face}\'s arm. It gets physical.', failureInjury: 'light',
            report: { success: '{face} talked the executive into opening the server room and showing the crew the backup drive. The extra data increased the payment. Pay +20%.', failure: 'The executive became suspicious halfway to the server room and grabbed {face}. The confrontation turned physical, and someone was hurt.' } },
          { id: 'hide', label: 'Everyone drops behind the desks', kind: 'push', stat: 'stealth', difficulty: 11,
            success: 'He shrugs, takes his coat and leaves.', failure: 'He spots a shoe under a desk. There is a scuffle in the dark.', failureInjury: 'light',
            report: { success: 'The crew disappeared behind the desks. The executive collected his coat and left without noticing them.', failure: 'The executive spotted a shoe beneath one of the desks. The struggle in the dark left someone hurt.' } },
          { id: 'abort', label: 'Abort: walk out before he calls anyone', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You smile, nod, and take the lift down. Nothing copied.', failure: '', failureInjury: 'none',
            report: { success: 'The crew smiled, nodded and took the lift down before the executive could call anyone. They left without copying the data.' } },
        ],
      },
      {
        id: 'trace',
        situations: ['corp-tech', 'neural'],
        text: 'Counter-intrusion software catches {tech}. A trace is crawling back up the connection towards {tech}\'s implants.',
        focusRole: 'tech',
        choices: [
          { id: 'fight', label: '{tech} fights the trace head-on', kind: 'push', stat: 'tech', difficulty: 13, neural: 20, requires: { kind: 'role', value: 'tech' },
            success: '{tech} burns the trace out and leaves a mess in their logs, hands shaking.', failure: 'The trace hits {tech}\'s implants. {tech} convulses and falls.', failureInjury: 'serious',
            report: { success: '{tech} fought the counter-intrusion trace head-on and burned it out, leaving a mess in the company\'s logs and their own hands shaking.', failure: 'The trace reached {tech}\'s implants before they could destroy it. They convulsed and fell, badly hurt.' } },
          { id: 'reroute', label: 'Reroute through the bubble tea shop\'s wifi downstairs', kind: 'adapt', stat: 'tech', difficulty: 10, neural: 10, cost: { payCut: 0.2 },
            success: 'Slower, and the copy is partial, but the trace loses {tech}.', failure: 'The reroute stalls and the trace gets a partial lock. Heat rises.', failureInjury: 'none', failureCost: { heat: 1 },
            report: { success: '{tech} rerouted the connection through the bubble tea shop downstairs. The trace lost them, but the slower route produced only a partial copy. Pay -20%.', failure: 'The rerouted connection stalled and gave the trace a partial lock on the crew. Pay -20%, heat +1.' } },
          { id: 'abort', label: 'Abort: rip the cable out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 0.6 },
            success: 'You yank the cable. {tech} swears at you, nose bleeding, but clean.', failure: '', failureInjury: 'none',
            report: { success: 'The crew tore out the cable before the trace could reach {tech}. They came away clean but with only part of the data. Pay -60%.' } },
        ],
      },
      {
        id: 'fire_alarm',
        situations: ['crowd', 'escape'],
        text: 'Someone on another floor pulls the fire alarm. Sprinklers start up and the stairwells fill with staff heading out.',
        choices: [
          { id: 'blend', label: 'Blend in with the evacuation', kind: 'adapt', stat: 'social', difficulty: 9, cost: { payCut: 0.3 },
            success: 'You walk out in the crowd with a partial copy, soaked and anonymous.', failure: 'A fire warden asks which team you are on. You have to run for it.', failureInjury: 'light',
            report: { success: 'The crew joined the evacuation with a partial copy, walking out soaked and anonymous among the office workers. Pay -30%.', failure: 'A fire warden challenged the crew during the evacuation. Someone was hurt when they broke away and ran. Pay -30%.' } },
          { id: 'stay', label: 'Stay and finish the copy in the spray', kind: 'push', stat: 'tech', difficulty: 12, failureCost: { heat: 1 },
            success: 'Water everywhere, but the copy finishes. Full set.', failure: 'A shorted cable sparks in the water.', failureInjury: 'serious',
            report: { success: '{op} stayed at the terminal while the sprinklers ran and completed the full copy.', failure: 'A damaged cable shorted in the sprinkler water while the crew stayed behind. Someone was badly hurt, and the incident drew attention. Heat +1.' } },
          { id: 'abort', label: 'Abort: leave with the crowd, nothing copied', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You stand in the rain with three hundred office workers and then go home.', failure: '', failureInjury: 'none',
            report: { success: 'The crew left with the evacuation and stood in the rain among hundreds of office workers. They returned home without the data.' } },
        ],
      },
    ],
    heat: 0,
  },
  {
    id: 'warehouse',
    name: 'Warehouse Lift',
    breakIn: true,
    district: 'docks',
    opposition: 'police', // prototype 2026-11-15: standard-force grunts in numbers (data/fights.js OPPOSITION); placeholder, not canon
    threat: 4,
    pay: 6000,
    days: 2,
    crewSize: 4,
    keyStats: ['combat', 'stealth', 'piloting'],
    brief: 'A rival crew is storing stolen implants in a Docks warehouse. Take the crates before they ship.',
    beats: [
      'Fog off the water. {driver} kills the headlights a block out.',
      'The fence is cut. Six crates, two guards, one dog.',
      'Halfway through loading, the dog starts barking at nothing. Everyone freezes, then keeps going.',
      'The van sits low on its springs. {driver} pulls away slowly.',
    ],
    crises: [
      {
        id: 'guards_return',
        situations: ['fight', 'threat', 'escape'],
        text: 'Headlights. The rival crew is back early: four of them, armed. {muscle} is already reaching for a weapon.',
        focusRole: 'muscle',
        choices: [
          { id: 'fight', label: 'Hold the ground and fight', kind: 'push', stat: 'combat', difficulty: 14,
            success: 'Short, loud and ugly, but they break and run.', failure: 'They are better than expected. {muscle} goes down hard.', failureInjury: 'critical',
            report: { success: 'The crew held its ground against the returning rival crew. The fight was short, loud and ugly, but the rivals broke and ran.', failure: 'The rival crew was better prepared than expected. {muscle} went down hard and was critically hurt.' } },
          { id: 'half', label: 'Grab half the crates and run', kind: 'adapt', stat: 'piloting', difficulty: 11, cost: { payCut: 0.5, heat: 1 },
            success: 'Three crates, nobody hurt, tyres screaming.', failure: 'Shots hit the van as you pull out.', failureInjury: 'light',
            report: { success: 'The crew loaded three crates and fled before the rival crew could close in. Nobody was hurt, but half the shipment was left behind. Pay -50%, heat +1.', failure: 'The rival crew fired on the van as it pulled away with half the shipment. Someone was hurt. Pay -50%, heat +1.' } },
          { id: 'abort', label: 'Abort: leave everything, get out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You are gone before they see you. Empty-handed, all alive.', failure: '', failureInjury: 'none',
            report: { success: 'The crew left the shipment behind and escaped before the returning rivals saw them. Everyone came home alive, but empty-handed.' } },
        ],
      },
      {
        id: 'forklift',
        situations: ['fight'],
        text: 'A night-shift forklift driver rounds the corner and stops dead. He has a radio on his belt.',
        choices: [
          { id: 'grab', label: '{op} grabs him before he can call', kind: 'push', stat: 'combat', difficulty: 9,
            success: 'He is zip-tied behind a pallet, unharmed and very quiet.', failure: 'He fights back hard and gets a shout out.', failureInjury: 'light',
            report: { success: '{op} caught the forklift driver before he could reach his radio. He was left unharmed, zip-tied and quiet behind a pallet.', failure: 'The forklift driver fought back and managed to shout for help. Someone was hurt in the struggle.' } },
          { id: 'bribe', label: 'Pay him to forget tonight', kind: 'adapt', stat: 'social', difficulty: 10, cost: { cash: -500 },
            success: 'He pockets the cash and suddenly needs a long cigarette break.', failure: 'He takes the money and calls it in anyway.', failureInjury: 'none',
            report: { success: 'The crew paid the forklift driver ¥500. He pocketed the money and decided it was time for a long cigarette break.', failure: 'The forklift driver took the crew\'s ¥500 and called in the intrusion anyway.' } },
          { id: 'abort', label: 'Abort: leave before he raises the alarm', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You slip out through the fence. Nothing taken, nobody hurt.', failure: '', failureInjury: 'none',
            report: { success: 'The crew slipped back through the fence before the forklift driver could raise the alarm. Nothing was taken, and nobody was hurt.' } },
        ],
      },
      {
        id: 'dog',
        situations: ['fight'],
        text: 'The guard dog slips its chain and comes straight at the crew, barking loud enough to wake the whole dock.',
        choices: [
          { id: 'hold', label: '{op} holds it off', kind: 'push', stat: 'combat', difficulty: 11,
            success: 'A firm grip on the collar and a lot of patience. The dog sits.', failure: 'It gets a good bite in before it lets go.', failureInjury: 'serious',
            report: { success: '{op} caught the guard dog by the collar and held firm until it stopped fighting and sat down.', failure: 'The guard dog broke through {op}\'s grip and landed a deep bite before the crew could pull it away. Someone was badly hurt.' } },
          { id: 'sedate', label: '{medic} sedates it', kind: 'adapt', stat: 'medical', difficulty: 10, requires: { kind: 'role', value: 'medic' },
            success: 'One quick jab and it is asleep, snoring. Nobody hurt, dog included.', failure: 'The needle misses. The dog does not.', failureInjury: 'light',
            report: { success: '{medic} landed one clean injection. The guard dog curled up and began snoring, unharmed.', failure: '{medic} missed the injection, and the dog caught someone before the crew could restrain it.' } },
          { id: 'charsiu', label: 'Throw it the char siu from dinner', kind: 'adapt', stat: 'cool', difficulty: 9,
            success: 'The barking stops. Best-fed guard dog in the Docks.', failure: 'It wants the pork and the hand holding it.', failureInjury: 'light',
            report: { success: 'The crew threw the guard dog the char siu from dinner. The barking stopped while it ate.', failure: 'The guard dog went for the char siu and the hand holding it. Someone was hurt.' } },
          { id: 'abort', label: 'Abort: back over the fence', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You scramble back over the fence and drive off to the sound of barking.', failure: '', failureInjury: 'none',
            report: { success: 'The crew scrambled back over the fence and drove away to the sound of the guard dog barking. The warehouse job was abandoned.' } },
        ],
      },
      {
        id: 'tracked_crate',
        situations: ['street-tech'],
        text: 'One of the crates has a blinking light under the lid. Someone has put a tracker on the shipment.',
        choices: [
          { id: 'disable', label: '{tech} disables the tracker', kind: 'adapt', stat: 'tech', difficulty: 12, requires: { kind: 'role', value: 'tech' }, failureCost: { heat: 2 },
            success: 'A few seconds with a multitool and the light goes dark.', failure: 'It goes dark, but it already sent its location. Heat rises.', failureInjury: 'none',
            report: { success: '{tech} found the tracker beneath the crate\'s lid and disabled it with a multitool before it could expose the shipment.', failure: '{tech} disabled the tracker, but its light went dark only after it transmitted the shipment\'s location. Heat +2.' } },
          { id: 'leave', label: 'Leave the tracked crate behind', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.25 },
            success: 'Five crates instead of six. Nobody can follow you home.', failure: '', failureInjury: 'none',
            report: { success: 'The crew left the tracked crate in the warehouse and escaped with the other five. Nobody could follow the shipment home. Pay -25%.' } },
          { id: 'take', label: 'Take it anyway and deal with it later', kind: 'push', sure: true, stat: 'cool', difficulty: 0, cost: { heat: 2 },
            success: 'All six crates. Someone will come looking.', failure: '', failureInjury: 'none',
            report: { success: 'The crew took the tracked crate with the rest of the shipment. All six crates made it out, but someone now knew where to look. Heat +2.' } },
          { id: 'abort', label: 'Abort: it could be a set-up, get out', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You leave the crates where they are. If it was a trap, it caught nobody.', failure: '', failureInjury: 'none',
            report: { success: 'The crew treated the tracker as evidence of a possible set-up and left every crate behind. If it was a trap, it caught nobody.' } },
        ],
      },
      {
        id: 'toll',
        situations: ['threat', 'fight', 'escape'],
        text: 'Three cars block the dock road out. Red Lantern enforcers. This is their road, and they want a toll for using it.',
        choices: [
          { id: 'pay', label: 'Pay the toll', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { cash: -1000 },
            success: 'The envelope disappears and the cars roll back.', failure: '', failureInjury: 'none',
            report: { success: 'The crew handed the Red Lantern enforcers an envelope containing ¥1,000. The money disappeared, and the cars moved aside.' } },
          { id: 'debt', label: '{face} calls in an old favour with their boss', kind: 'adapt', stat: 'social', difficulty: 13, requires: { kind: 'role', value: 'face' },
            success: 'A phone call, a long pause, and they wave you through. You owe somebody now.', failure: 'The name means nothing to them, and they are insulted you tried.', failureInjury: 'light',
            report: { success: '{face} called in an old favour with the enforcers\' boss. After a long phone call, they waved the crew through. Somebody would expect repayment.', failure: 'The Red Lantern enforcers didn\'t recognise the name {face} offered and took offence at the attempt. Someone was hurt.' } },
          { id: 'ram', label: '{op} rams through the gap', kind: 'push', stat: 'piloting', difficulty: 13, cost: { heat: 2 },
            success: 'Metal screams and you are through, crates and all. The Red Lanterns will remember this.', failure: 'The van spins into a bollard. They get a few hits in before you escape.', failureInjury: 'serious',
            report: { success: '{op} forced the van through the gap between the Red Lantern cars. Metal screamed, but the crew escaped with the crates. Heat +2.', failure: 'The van spun into a bollard while {op} tried to break through the roadblock. The enforcers got several blows in before the crew escaped. Someone was badly hurt. Heat +2.' } },
          { id: 'abort', label: 'Abort: leave the crates with them', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -10 },
            success: 'You hand over the van keys and walk. Humiliating, but everyone is breathing.', failure: '', failureInjury: 'none',
            report: { success: 'The crew handed over the van keys and left the shipment with the Red Lanterns. They returned on foot, humiliated but alive.' } },
        ],
      },
      {
        id: 'sampan',
        situations: [],
        text: 'Two crates are already on a sampan pulling away from the pier. The tide is going out fast.',
        choices: [
          { id: 'board', label: 'Jump for the boat', kind: 'push', stat: 'stealth', difficulty: 12,
            success: 'A long leap, a soft landing, and two crates pushed back onto the pier.', failure: 'You fall between the boat and the pier.', failureInjury: 'serious',
            report: { success: 'The crew made the jump onto the departing sampan, landed quietly and pushed both stolen crates back onto the pier.', failure: 'The jump fell short, and someone dropped between the sampan and the pier. They were badly hurt before the crew pulled them clear.' } },
          { id: 'let_go', label: 'Let those two go', kind: 'adapt', sure: true, stat: 'cool', difficulty: 0, cost: { payCut: 0.35 },
            success: 'Four crates is still a good night.', failure: '', failureInjury: 'none',
            report: { success: 'The crew let the sampan carry two crates into the fog and secured the other four. Pay -35%.' } },
          { id: 'abort', label: 'Abort: cut losses and leave', kind: 'abort', stat: 'cool', difficulty: 0, cost: { payCut: 1, clientTrust: -5 },
            success: 'You watch the boat disappear into the fog and head home empty-handed.', failure: '', failureInjury: 'none',
            report: { success: 'The crew watched the sampan disappear into the harbour fog and left the remaining shipment behind. They returned home empty-handed.' } },
        ],
      },
    ],
    heat: 0,
  },
];

// Rookie jobs (rookie: true) draw the shared rookie pool instead of the district crises:
// those are aimed at 9-14, too hard for a new crew.
const sharedPool = (m) => (m.rookie ? ROOKIE_CRISES : DISTRICT_CRISES[m.district] ?? []);
export const MISSIONS = [...BASE_MISSIONS, KIDNAP, CASINO, PENTHOUSE, PROTECTION, CLINIC, HERBAL, LEDGER, CONTAINER, DELIVERY, EVICTION, CHROME, CABLE, SCRUB, FAVOURITE, LAST_TICKET, WRONG_HORSE, PAID_IN_FULL, SECOND_HAND_HEART, BORROWED_GLORY, LAST_SITTING, LOW_WATER, A_STEADY_HAND, HOUSE_ADVANTAGE, EXIT_INTERVIEW, COLD_CHAIN, QUIET_HOURS, QUEUE_DUTY, SHUTTER_WATCH, SIGNAL_WALK, FITTING_ROOM, CLEAR_THE_RAMP, EYES_ON_THE_SEAL, STABLE_TURNOVER, CLOSING_SWEEP, ACCESS_WINDOW, QUIET_TABLE, CLOSING_STACK, LANDING_HANDS, PAPER_COLLECTION, CLEAN_SHEETS, CRATE_RETURN, RELAY_COVER, TACK_LEDGER, MOORING_WATCH, DRY_SHELF, KIT_RETURN, AFTER_HOURS, RACE_NIGHT_DOOR, COUNT_AGAINST_PAPER, RENT_ROUND, INSPECTION_HOURS, BACK_RENT, QUARTER_TO_TWO, THE_FLAT_DOESNT_EXIST, STILL_ON_THE_BOOKS, THE_GUEST_COPY, AFTER_THE_APPLAUSE, AN_OLD_ACCOUNT, SOMEONE_TO_COVER, SERVICE_INCLUDED, MANUAL_HANDLING, DEAD_AIR, STILL_CONNECTED, NOT_FOR_SALE, ONE_MORE_SONG, STILL_CLOCKED_IN, THE_LAST_COLLECTION, THE_WRONG_FARE, EXPECTED_UPSTAIRS, THE_REPLACEMENT_VISIT, SOMEONE_AT_THE_CONTROLS, COVER_THE_LATE_SHIFT, THE_CURRENT_COPY, WHAT_WAS_INSTALLED, SALT_IN_THE_SEALS, THE_DEMONSTRATION_PASSED, THE_LAST_CALL_OUT, SIGNED_FOR_THE_SHIFT, LOADING_SLOT, RELAY_COURIER, HALF_A_REPAIR, THE_TEST_ROTA, BEFORE_THE_INVENTORY, THE_WRONG_HANDS, LAST_TETHER, BONDED_CARGO, STILL_AFLOAT, WHOSE_BOOK, LEAVE_ONE_LIGHT]
  .concat(FIRST_ACROSS_THE_LINE, DOUBLE_ENTRY, PAID_AT_THE_GATE, SUBJECT_TO_INVENTORY, ORDINARY_WEAR, ESSENTIAL_LOAD, SHORT_COUNT, OFF_THE_PACE, BEFORE_THE_FAULT, IMPOUNDED, BELOW_THE_WATERLINE, TOTAL_LOSS, THE_SECOND_FITTING, ONE_STOP_SHORT, KEEP_ONE_COPY, A_CLEAN_RECORD, LAST_MANIFEST)
  .concat(VACANT_POSSESSION, UNDER_OBJECTION, ABOVE_THE_WATERLINE, BEFORE_THE_SURVEY, LAND_UNDER_WATER)
  .concat(RECALL_NOTICE, UNCLAIMED_FREIGHT)
  .concat(HERON, SHORT_ON_THE_COUNT, FULL_HOUSE)
  .map((m) => ({ ...m, crises: [...m.crises, ...sharedPool(m)] }));

/**
 * Retired jobs (2026-11-07: There Is No Forty-First Floor, replaced by Still on the Books): never
 * offered again, kept only so a run already under way in an old save can finish
 * (core/jobs.js templateById). Offers on the board were moved to their replacement (save v50).
 */
export const RETIRED_MISSIONS = [THERE_IS_NO_FORTY_FIRST_FLOOR]
  .map((m) => ({ ...m, crises: [...m.crises, ...sharedPool(m)] }));

/** A job's own crises, without the shared district or rookie pool (scripts/check-job.mjs). */
export const ownCrises = (m) => m.crises.filter((c) => !sharedPool(m).includes(c));
