# Stormfall Royale - Update 5 changelog

205 changes in this update, grouped by area. Every line is a real change in the game code or assets.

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
29. Bots know how to rate and use the Tri-Burst Rifle.
30. Bots pick up Smoke Canisters and throw one to cover themselves when retreating at low health.

## Movement

31. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
32. Crouching lowers the camera smoothly instead of snapping
33. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
34. Crouching tightens weapon spread by 25%
35. Crouched footsteps are quieter and slower
36. You stay crouched automatically under a low ceiling instead of clipping into it
37. Slide: press crouch while sprinting for a burst of momentum
38. Slides keep their speed downhill and bleed it off on flat ground or uphill
39. Slides can be steered gently left and right
40. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
41. Slide camera dip, slight roll and an FOV kick
42. Slide scrape sound plus a dust trail that travels with you
43. Slide cooldown so slides can't be chained endlessly
44. Slide-jump: jumping out of a slide keeps the slide's momentum
45. Hitting a wall mid-slide scrubs speed instead of stopping dead
46. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
47. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
48. Mantle checks there is room and headroom on top before climbing
49. Mantle pose (reach up, knee up) and a climb sound
50. Coyote time: you can still jump for 0.12 s after running off an edge
51. Jump buffer: pressing jump just before you land still jumps
52. Variable jump height: tap Space for a short hop, hold it for a full jump
53. Air control is about 30% stronger
54. Jumping is blocked under a low ceiling (no more head-bonk jitter)
55. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
56. No fall damage when landing in water or after a launch pad / rift launch
57. Hard landings dip the camera
58. Landing sounds match the surface and get louder with impact speed
59. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
60. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Combat

61. Per-weapon camera recoil: each shot kicks the view up and sideways, and part of it springs back
62. Recoil is 30% lower while aiming and 25% lower while crouched
63. Short 0.22 s draw time after switching weapons before you can fire
64. Standing still, the first shot of single-bullet guns is pinpoint accurate
65. Shotgun pellets combine into one hit per target: one damage number, one hit marker
66. Close-range shotgun hits knock the target back
67. Bullet tracers are tinted by the weapon's rarity
68. Sniper tracers are thicker and longer and linger a little
69. Tracers fade out smoothly instead of blinking off
70. Shell casings eject from guns (red hulls for the pump shotgun)
71. Muzzle flash briefly lights up the surroundings (one pooled light, off on Low quality)
72. Muzzle flash gets a random rotation and size on every shot
73. Bullet impact marks on walls, builds and ground that fade after about 9 s
74. Impact sparks match the surface: bright sparks on metal, grey dust on stone, yellow on headshots
75. Enemy outlines flash red when you hit them
76. Hit marker turns yellow for headshots and becomes a big red X on eliminations
77. Hit marker shows a blue ring when you break someone's shield
78. Hit sound gets louder for bigger hits
79. Damage numbers: white for health, blue for shield, yellow for headshots, bigger for 100+
80. Quick follow-up hits on the same target stack into one rising number
81. Damage numbers pop in and float up with easing
82. Directional damage indicator: a red arc around the crosshair points at whoever hit you
83. The red damage flash scales with how hard you were hit
84. Shield break effect: blue shards and a glassy break sound
85. SHIELD BROKEN alert when your own shield breaks
86. Low health (under 30): pulsing red vignette and a heartbeat
87. Centre elimination banner with the victim's name, weapon and distance
88. Elimination streak callouts: Double, Triple, Quad and Rampage (within 10 s)
89. Kill feed shows HEADSHOT and the distance in metres
90. Assists: damage someone that another player finishes within 10 s to earn an assist
91. Crosshair bloom now shows the real current spread (moving, jumping, aiming, crouching)
92. Shotgun crosshair is a spread circle; pickaxe and items show a dot
93. Low ammo: the magazine count turns red at 25%
94. RELOAD / NO AMMO hint flashes under the crosshair when the magazine is empty
95. Auto-reload shortly after the magazine runs dry
96. Aim-down-sights zoom differs per weapon (rifle tighter, shotgun wider)
97. Sniper scope sways slightly; crouching steadies it
98. Explosions deal 80% less damage to anyone behind a wall
99. Explosion camera shake fades with distance
100. Balance: Pump Shotgun pellet damage 13 to 11.5, headshot multiplier 1.6 to 1.75
101. Balance: SMG damage 16 to 15 with slightly wider spread
102. Balance: Rifle fire rate 5.5 to 5.75 shots per second
103. Balance: Pistol damage 24 to 25, reload 1.6 to 1.5 s
104. Balance: Sniper reload 2.6 to 2.4 s
105. You can't fire in the middle of a ledge climb

## Building & editing

106. New build pieces pop into place with a quick scale bounce instead of appearing instantly.
107. Fresh pieces start at 35% health and fill up over time (wood 2 s, brick 3.5 s, metal 5 s), so material choice matters.
108. Damaged pieces darken in two stages so you can read their health at a glance.
109. Pieces shake briefly when they take a hit.
110. The build ghost is tinted by the material you have selected (wood, brick or metal).
111. The build ghost gently pulses so it is easier to see against busy backgrounds.
112. Looking steeply upward places the piece one level higher.
113. Holding fire in build mode places pieces a little faster (0.11 s to 0.09 s between pieces).
114. New floor edit: a drop-through hatch in the middle of a floor.
115. New wall edit: half wall (cycle Solid, Doorway, Window, Half wall).
116. Trying to edit a ramp now says ramps cannot be edited instead of a misleading message.
117. You can only edit your own builds, not other players' walls.
118. Editing has its own click-and-slide sound.
119. Switching material shows a toast with the material name and how many you have.
120. If your selected material runs out while building, it automatically switches to one you still have.
121. Placing wood, brick and metal now each sound different.
122. Breaking wood, brick and metal pieces now each sound different.
123. A small health bar with numbers appears under the crosshair when you aim at a build piece (with an arrow while it is still growing).
124. Placing a piece gives a short vibration on phones that support it.
125. Harvesting shows a floating "+N WOOD/STONE/METAL" number near the crosshair.
126. Harvest weak points: a glowing spot appears on whatever you hit; hitting it gives double materials and then it moves.
127. Weak-point hits play a bright chime and a cyan burst.
128. The pickaxe swings faster (0.44 s) and connects earlier in the swing.
129. A "FULL (999)" message shows when a material is maxed, and harvest stats only count what you actually gained.

## Items & loot

130. Light ammo pickups 24 to 30 rounds, shells 8 to 10
131. Floor loot beams are taller the rarer the item is.
132. Epic and legendary beams are wider than common ones.
133. Rare and better loot beams pulse and their ground rings breathe.
134. Epic and legendary loot gives off small rising sparkles.
135. Ammo piles get a short beam so they do not clutter the view.
136. Chest loot now fans out in a tidy arc toward whoever opened it.
137. Items pop out of an opened chest in a short arc before settling.
138. Chest loot no longer lands on a different floor level; it falls back closer to the chest.
139. Chest lids spring open with a small overshoot instead of snapping open.
140. Chests give a little hop when opened.
141. Opening a chest bursts particles in the chest's rarity color.
142. Unopened chests have small golden sparkles drifting up from them.
143. Unopened chests give off a soft hum you can hear when close.
144. The chest-open jingle gets longer and richer for rarer chests.
145. You can now hear bots opening chests nearby.
146. Picking up weapons, ammo, heals and gadgets each play their own sound.
147. Picking up loot gives a short vibration on phones that support it.
148. The pick-up prompt shows weapon damage, fire rate and magazine size.
149. When your inventory is full, the pick-up prompt says which item you would swap out.
150. Heal pick-up prompts show how much they heal or shield and how long they take.
151. New weapon: Tri-Burst Rifle, fires a 3-round burst per trigger pull, with its own original slate-and-teal model.
152. The Tri-Burst Rifle has its own firing sound, recoil and a closer aim-down-sights zoom.
153. New consumable: Shield Berries, +10 shield each in 1 second, stacks to 10.
154. New consumable: Hop Fizz, 20 seconds of low gravity with no fall damage.
155. A low-gravity timer shows at the top of the screen while Hop Fizz is active.
156. New gadget: Smoke Canister, throws a thick smoke cloud that lasts 14 seconds.
157. Smoke clouds block bots from spotting you through them.
158. 34 olive ammo boxes are placed around the island with ammo and sometimes a gadget.
159. Ammo boxes have their own original crate model with a hinged lid.

## Map & world

160. Each match now picks a time of day: Midday, Morning, Golden Hour or Overcast, each with its own sky, sun, light and fog colors.
161. The sun disc, sun direction and shadows follow the chosen time of day instead of being fixed.
162. Overcast matches hide the sun disc and bring the fog in closer.
163. Water highlights follow the time-of-day sun direction.
164. Lightning bolts strike along the storm wall near you, with thunder that arrives later the farther away it struck.
165. Close lightning (or being inside the storm) briefly flashes the scene.
166. Purple rain streaks fall around you while you are inside the storm.
167. Small flocks of birds circle over the island.
168. Grass tufts now grow around you on grassy ground (kept off roads and town plazas, off in low quality).
169. Patches of wildflowers appear in grassy areas around you.
170. 25 street lamps line the roads between locations, and their lamps glow at Golden Hour and in Overcast matches.
171. Wooden signposts with the location name stand at the edge of every named location.
172. An "ENTERING <location>" banner slides in when you walk or glide into a named location.
173. Sprinting on sand or snow kicks up little dust or snow puffs (for bots too).
174. Hitting a tree with the pickaxe shakes loose falling leaves.
175. New ping: press B or middle mouse (PING button on touch) to mark a spot, or the loot or chest you are looking at.
176. Pings show as a pulsing marker in the world with the item name and live distance, and vanish after 20 seconds (max 3).
177. Pings appear on the minimap as cyan diamonds.
178. New compass strip at the top of the screen with headings and degree ticks.
179. The compass shows markers for your pings, your map marker and the next safe zone when you are outside it.
180. A "SAFE ZONE ###m" readout shows how far you are from the next safe zone.
181. The minimap now shows a view cone for the direction you are facing.

## Models & animation

182. Eliminated characters shrink into a burst of sparks after about 2.5 s instead of vanishing at 8 s

## Lobby & menus

183. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
184. Patch notes have a search box to filter changes by word or area

## HUD & mobile

185. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
186. Key hints and the controls screen list crouch/slide, ledge climbing and short hops
187. Haptics: supported phones vibrate on damage, eliminations and the crouch button

## Audio

188. New stone, metal and snow footstep sounds
189. New elimination confirm sound
190. Bullet whiz sound when enemy shots pass close to your head
191. New sounds for eating berries, the Hop Fizz boing and the smoke canister hiss.
192. Distant sounds (gunfire, explosions, building) are now muffled with a low-pass filter so you can tell near from far.
193. A low storm rumble grows louder as you approach the storm wall and fills in when you are inside it.
194. You hear gentle water lapping when you are near the shore.
195. Insects chirp softly during Golden Hour matches.
196. Thunder sound for storm lightning.
197. New procedural lobby music: a four-chord loop with pads, bass, arpeggio and soft drums, generated live (no audio files).
198. Lobby music starts on your first click or key press and stops when the match begins.
199. Menu buttons give a soft tick when you hover them with a mouse.
200. The last five seconds before the storm moves are counted down with beeps.
201. New victory fanfare and a separate defeat sting at the end of a match.
202. Storm, water and insect ambience fade out when the match ends.
203. A chime plays when you enter a named location and when you ping.
204. Sound effects and music now run through separate volume channels (ready for the new volume sliders).
205. Vehicle engine and wind ambience now follow the sound effects volume.
