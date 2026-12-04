// Name pools for a job's extras (2026-12-03): the unnamed people a job declares (`extras: { holder: 'she' }`) get a name from these,
// drawn once per run (core/extras.js), so "the stallholder" is Mrs. Wong on one run and Rosa Reyes on the next. Passing people, never
// canon: none of these names may be a canon person or share a canon surname (tests/extras.test.js checks against data/cast.js and
// the clients). Content only. Every name below is Claude's placeholder for the owner to rewrite (drafts/writing-tasks.md "Name pools").
//
// By district, then by the pronoun the job's text uses: `she` and `he` lists, and `they` (names that read without a title). Lantern Bay
// is Cantonese at its base with Filipino, South Asian, African and European communities on top (WORLD.md); a district's mix follows who
// lives and works there. A pool needs at least six names in each list, so a job with three extras still has room to draw.

/** @type {Record<string, { she: string[], he: string[], they: string[] }>} */
export const EXTRA_NAMES = {
  oldTown: {
    she: ['Mrs. Wong', 'Ah Ling', 'Auntie Bik', 'Mrs. Cheng', 'Granny Yeung', 'Sze-wan', 'Mrs. Lam', 'Ah Mui'],
    he: ['Mr. Lam', 'Ah Keung', 'Uncle Kam', 'Mr. Yeung', 'Wai-ming', 'Old Chiu', 'Mr. Ng', 'Ah Sing'],
    they: ['Ah Chun', 'Lam Hoi', 'Ng Ka-lok', 'Yeung Tsz-ching', 'Cheng Hiu', 'Sunny Ng'],
  },
  docks: {
    she: ['Joy Santos', 'Mrs. Abad', 'Rosa Reyes', 'Ah Kiu', 'Mrs. Tam', 'Marites Cruz', 'Auntie Sim', 'Lorna Villa'],
    he: ['Benny Ocampo', 'Mr. Tam', 'Ah Sing', 'Rafael Cruz', 'Uncle Kei', 'Big Lok', 'Nestor Abad', 'Mr. Shum'],
    they: ['Sam Reyes', 'Kit Tam', 'Jun Santos', 'Shum Wing', 'Ali Villa', 'Lok Sim'],
  },
  nightMarket: {
    she: ['Priya Nair', 'Mrs. Siddiqui', 'Ah Mui', 'Mrs. Ng', 'Lourdes Garcia', 'Auntie Kwai', 'Farah Qureshi', 'Mrs. Kwong'],
    he: ['Mr. Nair', 'Ah Wing', 'Uncle Bashir', 'Mr. Kwong', 'Imran Qureshi', 'Fat Kei', 'Danilo Garcia', 'Mr. Ng'],
    they: ['Jo Nair', 'Ah Yan', 'Kwong Pak', 'Sami Siddiqui', 'Lee Garcia', 'Ng Chi'],
  },
  heights: {
    she: ['Ms. Lindqvist', 'Ms. Yeung', 'Grace Mensah', 'Ms. Cheng', 'Dr. Halloran', 'Vivian Yau', 'Ms. Adeyemi', 'Ms. Sham'],
    he: ['Mr. Adeyemi', 'Mr. Hartmann', 'Mr. Lam', 'Kelvin Yau', 'Dr. Okafor', 'Mr. Sham', 'Jonas Lindqvist', 'Mr. Cheng'],
    they: ['Morgan Yau', 'Ari Mensah', 'Sham Lok-yi', 'Robin Halloran', 'Cheng Wai', 'Kim Hartmann'],
  },
  basin: {
    she: ['Mrs. Kirwan', 'Ah Bo', 'Mrs. Yau', 'Nadia Farouk', 'Auntie Sui', 'Mrs. Tsang', 'Bernadette Ruiz', 'Ah Hing'],
    he: ['Mr. Tsang', 'Paddy Kirwan', 'Ah Lok', 'Uncle Fai', 'Mr. Yau', 'Omar Farouk', 'Old Sui', 'Carlos Ruiz'],
    they: ['Lee Tsang', 'Sunny Yau', 'Kirwan Jo', 'Farouk Sami', 'Ruiz Kit', 'Tsang Hoi'],
  },
};

/** The pronouns a job's extra may be written with. */
export const EXTRA_PRONOUNS = ['she', 'he', 'they'];
