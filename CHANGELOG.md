# Stormfall Royale - Update 5 changelog

113 changes in this update, grouped by area. Every line is a real change in the game code or assets.

## Bugs & stability

1. Lobby panels (locker, quests, career, patch notes) can now be scrolled with a finger on phones
2. Accuracy stat no longer goes over 100% with shotguns (one hit per target per shot)

## Bots

3. New Bot Difficulty setting (Easy / Normal / Hard), saved between sessions
4. Bots start each match sloppier and sharpen over about 7 minutes (difficulty ramp)
5. Bot aim error is larger at every distance (0.35 m base plus more per metre)
6. Bot weapon spread multiplier raised
7. Bot damage lowered (0.55-0.70x instead of 0.70-0.90x)
8. Bot damage also ramps up with match time and difficulty
9. Bots take longer to react when they first spot someone (0.6-1.5 s, scaled by skill)
10. Bots react even slower when shot from behind
11. A bot's first two shots after spotting you are much less accurate
12. Bots fire automatic weapons in bursts with short pauses
13. Bot aim now trails moving targets instead of leading them perfectly
14. Bot headshot chance cut from 18% to 6%, and only the best bots try
15. Bots turn slower in fights and must face you more precisely before shooting
16. Bots shooting on the move are less accurate
17. Bots miss more against sliding or airborne targets and aim lower at crouched ones
18. Long-range bot sniper shots are less accurate
19. Bot build spam capped (about 4 pieces per 20 s on Normal) with longer cooldowns
20. Bots throw dynamite half as often
21. Bots strafe-jump far less
22. Landing grace: bots hold fire on anyone who landed less than 3 s ago
23. Bots lose track of targets who slip into a bush
24. Low-health bots back off, break line of sight and heal instead of trading shots
25. Bots crouch while healing
26. Bots head for the safe zone earlier (30 s before the storm moves)
27. Bots occasionally slide when closing distance (movement only, no accuracy bonus)
28. Stuck bots can climb low ledges thanks to mantling

## Movement

29. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
30. Crouching lowers the camera smoothly instead of snapping
31. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
32. Crouching tightens weapon spread by 25%
33. Crouched footsteps are quieter and slower
34. You stay crouched automatically under a low ceiling instead of clipping into it
35. Slide: press crouch while sprinting for a burst of momentum
36. Slides keep their speed downhill and bleed it off on flat ground or uphill
37. Slides can be steered gently left and right
38. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
39. Slide camera dip, slight roll and an FOV kick
40. Slide scrape sound plus a dust trail that travels with you
41. Slide cooldown so slides can't be chained endlessly
42. Slide-jump: jumping out of a slide keeps the slide's momentum
43. Hitting a wall mid-slide scrubs speed instead of stopping dead
44. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
45. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
46. Mantle checks there is room and headroom on top before climbing
47. Mantle pose (reach up, knee up) and a climb sound
48. Coyote time: you can still jump for 0.12 s after running off an edge
49. Jump buffer: pressing jump just before you land still jumps
50. Variable jump height: tap Space for a short hop, hold it for a full jump
51. Air control is about 30% stronger
52. Jumping is blocked under a low ceiling (no more head-bonk jitter)
53. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
54. No fall damage when landing in water or after a launch pad / rift launch
55. Hard landings dip the camera
56. Landing sounds match the surface and get louder with impact speed
57. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
58. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Combat

59. Per-weapon camera recoil: each shot kicks the view up and sideways, and part of it springs back
60. Recoil is 30% lower while aiming and 25% lower while crouched
61. Short 0.22 s draw time after switching weapons before you can fire
62. Standing still, the first shot of single-bullet guns is pinpoint accurate
63. Shotgun pellets combine into one hit per target: one damage number, one hit marker
64. Close-range shotgun hits knock the target back
65. Bullet tracers are tinted by the weapon's rarity
66. Sniper tracers are thicker and longer and linger a little
67. Tracers fade out smoothly instead of blinking off
68. Shell casings eject from guns (red hulls for the pump shotgun)
69. Muzzle flash briefly lights up the surroundings (one pooled light, off on Low quality)
70. Muzzle flash gets a random rotation and size on every shot
71. Bullet impact marks on walls, builds and ground that fade after about 9 s
72. Impact sparks match the surface: bright sparks on metal, grey dust on stone, yellow on headshots
73. Enemy outlines flash red when you hit them
74. Hit marker turns yellow for headshots and becomes a big red X on eliminations
75. Hit marker shows a blue ring when you break someone's shield
76. Hit sound gets louder for bigger hits
77. Damage numbers: white for health, blue for shield, yellow for headshots, bigger for 100+
78. Quick follow-up hits on the same target stack into one rising number
79. Damage numbers pop in and float up with easing
80. Directional damage indicator: a red arc around the crosshair points at whoever hit you
81. The red damage flash scales with how hard you were hit
82. Shield break effect: blue shards and a glassy break sound
83. SHIELD BROKEN alert when your own shield breaks
84. Low health (under 30): pulsing red vignette and a heartbeat
85. Centre elimination banner with the victim's name, weapon and distance
86. Elimination streak callouts: Double, Triple, Quad and Rampage (within 10 s)
87. Kill feed shows HEADSHOT and the distance in metres
88. Assists: damage someone that another player finishes within 10 s to earn an assist
89. Crosshair bloom now shows the real current spread (moving, jumping, aiming, crouching)
90. Shotgun crosshair is a spread circle; pickaxe and items show a dot
91. Low ammo: the magazine count turns red at 25%
92. RELOAD / NO AMMO hint flashes under the crosshair when the magazine is empty
93. Auto-reload shortly after the magazine runs dry
94. Aim-down-sights zoom differs per weapon (rifle tighter, shotgun wider)
95. Sniper scope sways slightly; crouching steadies it
96. Explosions deal 80% less damage to anyone behind a wall
97. Explosion camera shake fades with distance
98. Balance: Pump Shotgun pellet damage 13 to 11.5, headshot multiplier 1.6 to 1.75
99. Balance: SMG damage 16 to 15 with slightly wider spread
100. Balance: Rifle fire rate 5.5 to 5.75 shots per second
101. Balance: Pistol damage 24 to 25, reload 1.6 to 1.5 s
102. Balance: Sniper reload 2.6 to 2.4 s
103. You can't fire in the middle of a ledge climb

## Items & loot

104. Light ammo pickups 24 to 30 rounds, shells 8 to 10

## Models & animation

105. Eliminated characters shrink into a burst of sparks after about 2.5 s instead of vanishing at 8 s

## Lobby & menus

106. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
107. Patch notes have a search box to filter changes by word or area

## HUD & mobile

108. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
109. Key hints and the controls screen list crouch/slide, ledge climbing and short hops
110. Haptics: supported phones vibrate on damage, eliminations and the crouch button

## Audio

111. New stone, metal and snow footstep sounds
112. New elimination confirm sound
113. Bullet whiz sound when enemy shots pass close to your head
