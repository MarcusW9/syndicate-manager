# The game's fight sounds

Every file here is made by `scripts/audio/` (`node scripts/audio/render.mjs`) and is the project's own work, except for the recordings mixed into some of them, below. The music in `src/ui/music/` is the project's own entirely.

**The recordings: CC BY 4.0 (credit required).** 24 recordings from the Oculus Audio Pack 01, in Meta's Open Sound repository (https://github.com/facebookincubator/meta-open-sound, `corpora/oculus-audio-pack/`). The pack carries its own license, Creative Commons Attribution 4.0 International: free to use, change and ship in a paid game, as long as the credit goes with it. The game credits them in Save › Credits (`ui/settings.js`). Keep that credit while any of these files ship.

Credit line, as the pack's ATTRIBUTION.md gives it:

> "Oculus Audio Pack 01" by Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), licensed under CC BY 4.0.

Changes made (CC BY asks for them to be noted): the recordings (kept in `docs/mockups/2026-12-11-fight-sound/sounds/`) are repitched, filtered, layered with made sounds, given a room and mastered; none ships on its own. Which sound uses which is in `scripts/audio/sfx.mjs` (`rec('name')`). Short name, then the original file:

- `bones`: `GOREBone_BonesBreaking_OS_01.ogg`
- `casing1`: `BLLTShel_ShellCasingConcrete_OS_01.ogg`
- `casing2`: `BLLTShel_ShellCasingMetal_OS_01.ogg`
- `deep1`: `DSGNImpt_ImpactCreepyReverb_OS_01.ogg`
- `gear`: `CLOTHMvmt_MovementWithGear_OS_01.ogg`
- `glass`: `GLASBrk_WindowPaneSmallBreak_OS_01.ogg`
- `grunt1`: `VOXMale_Male01Hurt_OS_03.ogg`
- `grunt2`: `VOXMale_Male02Hurt_OS_02.ogg`
- `harder1`: `FGHTImpt_PunchHarder_OS_02.ogg`
- `harder2`: `FGHTImpt_PunchHarder_OS_03.ogg`
- `hardest`: `FGHTImpt_PunchHardest_OS_01.ogg`
- `kick1`: `FGHTImpt_Kick_OS_01.ogg`
- `kick2`: `FGHTImpt_Kick_OS_03.ogg`
- `metal1`: `METLImpt_MetalHitSurface_OS_01.ogg`
- `metal2`: `METLImpt_MetalHitSurface_OS_05.ogg`
- `punch1`: `FGHTImpt_PunchRegular_OS_01.ogg`
- `punch2`: `FGHTImpt_PunchRegular_OS_03.ogg`
- `punch3`: `FGHTImpt_PunchRegular_OS_05.ogg`
- `step1`: `FEETHmn_ShoeConcreteRun_OS_01.ogg`
- `step2`: `FEETHmn_ShoeConcreteRun_OS_02.ogg`
- `whm1`: `WHSH_WhooshMedium_OS_01.ogg`
- `whs1`: `WHSH_WhooshSmall_OS_01.ogg`
- `whs2`: `WHSH_WhooshSmall_OS_03.ogg`
- `wooddrop`: `WOODImpt_LargeWoodDrop_OS_01.ogg`
