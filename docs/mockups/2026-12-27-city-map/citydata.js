// Lantern Bay's ground plan for the mockups: x 0-360, y 0-410, north up.
const CITY = {
  ironPeak: { name: 'Iron Peak', zh: '鐵山頂', side: 'The island summit', turf: '#8a93a6', locked: true, plate: [184, 50],
    pts: [[128,30],[170,14],[222,20],[244,46],[232,74],[186,84],[140,72],[116,52]], teaser: "Not open to your crew yet. You'll need a name on the gate list." },
  heights: { name: 'Glass Heights', zh: '玻璃山', side: 'Island side, on the ridge', turf: '#3de8d8', who: 'Veridian-Apex ground', plate: [288, 120],
    pts: [[244,46],[290,50],[326,78],[332,116],[310,140],[258,138],[236,112],[232,74]], jobs: [['Exit Interview', 5, 3400]], heat: 2 },
  basin: { name: 'Basin', full: 'The Basin', zh: '鑊底', side: 'Island side, in the bowl', turf: '#ff9a3d', who: 'Racing Association ground', plate: [170, 113],
    pts: [[116,52],[140,72],[186,84],[232,74],[236,112],[216,146],[158,152],[112,138],[92,104]], jobs: [], heat: 0 },
  oldTown: { name: 'Old Town', zh: '舊城', side: 'Island side', turf: '#f2d541', who: 'Brass Anchor turf', plate: [100, 172], hall: 6, home: true,
    pts: [[92,104],[112,138],[158,152],[174,186],[160,222],[112,232],[62,218],[36,180],[48,132]], jobs: [['Herbal Run', 3, 1200], ['Eviction Notice', 6, 1850]], heat: 1 },
  nightMarket: { name: 'Night Market', zh: '夜光街', side: 'Island side', turf: '#b48cff', who: 'Silver Fan turf', plate: [244, 170], hall: 3, raid: 'FRI',
    pts: [[158,152],[216,146],[236,112],[258,138],[310,140],[322,172],[300,212],[244,228],[196,232],[160,222],[174,186]], jobs: [['Mahjong Ledger', 4, 2100]], heat: 4 },
  amberReach: { name: 'Amber Reach', full: 'The Amber Reach', zh: '琥珀坊', side: 'The harbour crossing', turf: '#c98a4a', locked: true, plate: [204, 279],
    pts: [[162,264],[204,252],[244,260],[250,284],[212,302],[168,292]], teaser: 'Not open to your crew yet. Big money moves here, and someone has to vouch for you first.' },
  docks: { name: 'Docks', full: 'The Docks', zh: '霧港', side: 'Mainland side', turf: '#ff3d5f', who: 'Red Lantern turf', plate: [102, 366],
    pts: [[4,318],[34,314],[34,296],[52,296],[52,314],[92,315],[92,292],[112,292],[112,316],[150,317],[150,300],[168,300],[168,318],[204,322],[214,338],[210,404],[4,404]], jobs: [['Container 409', 2, 2600]], heat: 6 },
  silt: { name: 'Silt', full: 'The Silt', zh: '泥灘', side: 'Mainland side, on the mudflats', turf: '#7f9a86', locked: true, plate: [288, 366],
    pts: [[214,338],[236,326],[268,331],[300,322],[330,329],[358,324],[358,404],[210,404]], teaser: 'Open a third hall and the Ferryman will introduce you.' },
};
const KEYS = Object.keys(CITY);
// Sample crews: who (indexes into FACES), where they are, the hall they left from.
const CREWS = [
  { at: 'docks', from: 'oldTown', who: [0, 1], call: true, job: 'Warehouse Lift', day: 'day 2 of 3', d: [0, -37] },
  { at: 'basin', from: 'oldTown', who: [2], job: 'Stable Turnover', day: 'day 1 of 2', d: [-46, 4] },
  { at: 'heights', from: 'nightMarket', who: [3, 4], job: 'Office Data Pull', day: 'day 1 of 4', d: [20, -33] },
];
