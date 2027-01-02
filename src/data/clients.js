// Recurring clients. Each offers certain job types and remembers how you treat
// them (trust 0-100, starts at 50). See core/clients.js for the rules.
//
// Adding a client is data (owner, 2026-11-07: "a system we can easily add clients"); the checklist
// is in docs/ARCHITECTURE.md "Adding a client", and tests/clients.test.js checks the entry:
//   id, name, desc, district: where they work;
//   affiliation: who they work for or belong to, or null. Nothing reads it as standing with that
//     faction: personal trust (this file), faction standing (core/gangs.js grudges) and hall access
//     (data/halls.js) are three different things, and where someone works is not who they work for;
//   jobs: the templates they offer on the board (an opening favour isn't listed here: data/halls.js
//     HALL_SITES names the client who asks it, `contact`);
//   a matching entry in data/cast.js (same id) for {id} tokens and their lines in job text;
//   prefers (the city pyramid, step 3, owner 2026-12-07): 'big' for a company or institution that would rather work with a
//     big house, 'street' for someone loyal to small crews, absent for someone who doesn't care. How often they call in our
//     division (data/pyramid.js STAKES.prefers, core/stakes.js clientWeight); the client's page says which.

export const CLIENTS = [
  {
    id: 'fung',
    prefers: 'street',
    name: 'Auntie Fung',
    district: 'oldTown',
    affiliation: 'the Brass Anchor Society',
    desc: 'Runs three herbal tea shops in Old Town and a quiet fencing business behind them. A senior elder of the Brass Anchor Society. Pays in cash, remembers everything.',
    jobs: ['clinic', 'herbal_run', 'courier', 'protection', 'kidnap', 'favourite', 'second_hand_heart', 'last_sitting', 'a_steady_hand', 'cold_chain', 'queue_duty', 'shutter_watch', 'paper_collection', 'clean_sheets', 'dry_shelf', 'the_test_rota', 'leave_one_light', 'before_the_fault', 'vacant_possession', 'under_objection', 'land_under_water', 'pier_12_escort'],
  },
  {
    id: 'szeto',
    prefers: 'big',
    name: 'Mr. Szeto',
    district: 'heights',
    affiliation: null,
    desc: 'Property developer in Glass Heights. Wants his rivals\' secrets and doesn\'t ask how you get them. Old tenements near his sites have a habit of catching fire.',
    jobs: ['eviction', 'data_pull', 'penthouse', 'casino', 'borrowed_glory', 'access_window', 'relay_cover', 'half_a_repair', 'recall_notice', 'a_clean_record'],
  },
  {
    id: 'ferryman',
    name: 'The Ferryman',
    district: 'docks',
    affiliation: null,
    desc: 'Leung Ka-wai runs boats in and out of the Docks at night. Nobody has seen him on dry land in years.',
    jobs: ['container409', 'cable', 'warehouse', 'protection', 'courier', 'wrong_horse', 'low_water', 'landing_hands', 'mooring_watch', 'dead_air', 'not_for_sale', 'impounded', 'unclaimed_freight', 'above_the_waterline', 'heron_walked_off'],
  },
  {
    id: 'rao',
    name: 'Madam Rao',
    district: 'nightMarket',
    affiliation: null,
    desc: 'Lends money to half the Night Market from a sari shop. Generous until you\'re late.',
    jobs: ['ledger', 'chrome', 'casino', 'kidnap', 'courier', 'paid_in_full', 'house_advantage', 'fitting_room', 'quiet_table', 'kit_return', 'the_last_collection', 'last_tether', 'whose_book', 'the_second_fitting'],
  },
  {
    id: 'okonkwo',
    prefers: 'big',
    name: 'Ruth Okonkwo',
    district: 'amberReach',
    affiliation: 'Aether-Harbour Logistics, off the books',
    desc: 'Broker for Aether-Harbour Logistics\' off-books arm, the part that officially doesn\'t exist. Pays the best and trusts nobody.',
    jobs: ['data_scrub', 'data_pull', 'penthouse', 'warehouse', 'last_ticket', 'exit_interview', 'quiet_hours', 'clear_the_ramp', 'eyes_on_the_seal', 'count_against_paper', 'as_shipped', 'before_the_survey', 'last_manifest'],
  },
  // Promoted from the street cast (owner, 2026-11-07): smaller clients with modest work of their own,
  // and the clients who ask the Night Market's and Glass Heights' opening favours (data/halls.js).
  {
    id: 'ip',
    prefers: 'street',
    name: 'Mrs. Ip',
    district: 'nightMarket',
    affiliation: null, // works on Silver Fan turf; isn't Silver Fan
    desc: 'Runs the fish-ball stall at the Neon Dragon and never stops talking. Deliveries, supplier disputes, missing stock: practical work where keeping people fed matters more than looking impressive. Introduced the tong to Wok Court.',
    jobs: ['closing_stack', 'crate_return', 'inspection_hours'],
  },
  {
    id: 'tse',
    prefers: 'street',
    name: 'Forewoman Tse',
    district: 'heights',
    affiliation: 'the Underterrace maintenance cooperative', // deals with Veridian-Apex's estate contractors; doesn't work for them
    desc: 'Tse Yuk-lan, a former maintenance forewoman who still keeps the cooperative\'s keys at the Underterrace. Contractor disputes, equipment recovery, missing records, workers caught between employers: the infrastructure beneath corporate comfort.',
    jobs: ['still_clocked_in', 'the_demonstration_passed', 'the_last_call_out', 'relay_courier', 'the_wrong_hands', 'below_the_waterline', 'keep_one_copy'],
  },
  // Smaller clients who work inside institutions (WORLD.md "Clients across the lines"), promoted to the board with
  // their first jobs (owner, 2026-11-23). Their trust is their own, not their employer's.
  {
    id: 'lau',
    prefers: 'big',
    name: 'Lau Ching-yee',
    district: 'heights',
    affiliation: 'Morrow & Venn', // a marine claims surveyor for the firm; her trust is not the firm's
    desc: 'Marine claims surveyor for Morrow & Venn. Spoiled freight, damaged machinery and arguments over who was responsible when. She pays for evidence, not a preferred conclusion, and asks whether anyone was hurt before she asks what the cargo was worth.',
    jobs: ['salt_in_the_seals', 'before_the_inventory', 'still_afloat', 'ordinary_wear', 'total_loss'],
  },
  {
    id: 'kwan',
    prefers: 'big',
    name: 'Kwan Yiu-kit',
    district: 'docks',
    affiliation: 'Aether-Harbour Logistics', // subcontractor accounts, the ordinary freight side; not Ruth Okonkwo's arm
    desc: 'Subcontractor-accounts clerk at Aether-Harbour Logistics, between the company and the small firms that keep its freight moving. Stopped payments, missing delivery records, hauliers who want to be paid. Carries a cheap calculator despite three company devices.',
    jobs: ['signed_for_the_shift', 'loading_slot', 'short_count'],
  },
  {
    id: 'yip',
    prefers: 'big',
    name: 'Yip Ka-chun',
    district: 'basin',
    affiliation: 'the Lantern Bay Racing Association',
    desc: 'Racing Integrity investigator at Lantern Course. Wants the original evidence, not a version that makes his case easier. Takes a stable hand as seriously as an owner.',
    jobs: ['first_across_the_line'],
  },
  {
    id: 'tang',
    prefers: 'street',
    name: 'Tang Wai-chiu',
    district: 'nightMarket',
    affiliation: 'the Silver Fan Circle',
    desc: 'Silver Fan collector at the third-floor mahjong parlour. Keeps a folding stool and has been covering some of his own collections out of pocket.',
    jobs: ['double_entry'],
  },
  {
    id: 'lui',
    name: 'Lui Shuk-ping',
    district: 'docks',
    affiliation: 'the Red Lanterns',
    desc: 'Red Lantern freight-yard steward. She can tell you which drivers already paid, but a job for her does not settle a debt with the Red Lanterns.',
    jobs: ['paid_at_the_gate'],
  },
  {
    id: 'edith',
    prefers: 'big',
    name: 'Edith Pryce',
    district: 'heights',
    affiliation: 'Morrow & Venn',
    desc: 'Estates administrator at Venn House. Gives everyone a copy of what they sign and never treats a claim as proof of ownership.',
    jobs: ['subject_to_inventory'],
  },
  {
    id: 'mok',
    prefers: 'street',
    name: 'Mok Wai-lun',
    district: 'oldTown',
    affiliation: 'Hoi-Sing Grid & Cable',
    desc: 'Restoration coordinator who knows which streets flood first. Can get a fault taken seriously, but cannot promise anyone can afford the next bill.',
    jobs: ['essential_load'],
  },
];
