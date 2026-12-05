# Stormfall Royale - Update 5 changelog

236 changes in this update, grouped by area. Every line is a real change in the game code or assets.

## Bugs & stability

1. Lobby panels (locker, quests, career, patch notes) can now be scrolled with a finger on phones
2. Accuracy stat no longer goes over 100% with shotguns (one hit per target per shot)
3. Damage dealt and damage taken stats no longer count overkill damage beyond the target's remaining health.

## Bots

4. New Bot Difficulty setting (Easy / Normal / Hard), saved between sessions
5. Bots start each match sloppier and sharpen over about 7 minutes (difficulty ramp)
6. Bot aim error is larger at every distance (0.35 m base plus more per metre)
7. Bot weapon spread multiplier raised
8. Bot damage lowered (0.55-0.70x instead of 0.70-0.90x)
9. Bot damage also ramps up with match time and difficulty
10. Bots take longer to react when they first spot someone (0.6-1.5 s, scaled by skill)
11. Bots react even slower when shot from behind
12. A bot's first two shots after spotting you are much less accurate
13. Bots fire automatic weapons in bursts with short pauses
14. Bot aim now trails moving targets instead of leading them perfectly
15. Bot headshot chance cut from 18% to 6%, and only the best bots try
16. Bots turn slower in fights and must face you more precisely before shooting
17. Bots shooting on the move are less accurate
18. Bots miss more against sliding or airborne targets and aim lower at crouched ones
19. Long-range bot sniper shots are less accurate
20. Bot build spam capped (about 4 pieces per 20 s on Normal) with longer cooldowns
21. Bots throw dynamite half as often
22. Bots strafe-jump far less
23. Landing grace: bots hold fire on anyone who landed less than 3 s ago
24. Bots lose track of targets who slip into a bush
25. Low-health bots back off, break line of sight and heal instead of trading shots
26. Bots crouch while healing
27. Bots head for the safe zone earlier (30 s before the storm moves)
28. Bots occasionally slide when closing distance (movement only, no accuracy bonus)
29. Stuck bots can climb low ledges thanks to mantling
30. Bots know how to rate and use the Tri-Burst Rifle.
31. Bots pick up Smoke Canisters and throw one to cover themselves when retreating at low health.

## Movement

32. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
33. Crouching lowers the camera smoothly instead of snapping
34. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
35. Crouching tightens weapon spread by 25%
36. Crouched footsteps are quieter and slower
37. You stay crouched automatically under a low ceiling instead of clipping into it
38. Slide: press crouch while sprinting for a burst of momentum
39. Slides keep their speed downhill and bleed it off on flat ground or uphill
40. Slides can be steered gently left and right
41. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
42. Slide camera dip, slight roll and an FOV kick
43. Slide scrape sound plus a dust trail that travels with you
44. Slide cooldown so slides can't be chained endlessly
45. Slide-jump: jumping out of a slide keeps the slide's momentum
46. Hitting a wall mid-slide scrubs speed instead of stopping dead
47. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
48. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
49. Mantle checks there is room and headroom on top before climbing
50. Mantle pose (reach up, knee up) and a climb sound
51. Coyote time: you can still jump for 0.12 s after running off an edge
52. Jump buffer: pressing jump just before you land still jumps
53. Variable jump height: tap Space for a short hop, hold it for a full jump
54. Air control is about 30% stronger
55. Jumping is blocked under a low ceiling (no more head-bonk jitter)
56. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
57. No fall damage when landing in water or after a launch pad / rift launch
58. Hard landings dip the camera
59. Landing sounds match the surface and get louder with impact speed
60. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
61. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Combat

62. Per-weapon camera recoil: each shot kicks the view up and sideways, and part of it springs back
63. Recoil is 30% lower while aiming and 25% lower while crouched
64. Short 0.22 s draw time after switching weapons before you can fire
65. Standing still, the first shot of single-bullet guns is pinpoint accurate
66. Shotgun pellets combine into one hit per target: one damage number, one hit marker
67. Close-range shotgun hits knock the target back
68. Bullet tracers are tinted by the weapon's rarity
69. Sniper tracers are thicker and longer and linger a little
70. Tracers fade out smoothly instead of blinking off
71. Shell casings eject from guns (red hulls for the pump shotgun)
72. Muzzle flash briefly lights up the surroundings (one pooled light, off on Low quality)
73. Muzzle flash gets a random rotation and size on every shot
74. Bullet impact marks on walls, builds and ground that fade after about 9 s
75. Impact sparks match the surface: bright sparks on metal, grey dust on stone, yellow on headshots
76. Enemy outlines flash red when you hit them
77. Hit marker turns yellow for headshots and becomes a big red X on eliminations
78. Hit marker shows a blue ring when you break someone's shield
79. Hit sound gets louder for bigger hits
80. Damage numbers: white for health, blue for shield, yellow for headshots, bigger for 100+
81. Quick follow-up hits on the same target stack into one rising number
82. Damage numbers pop in and float up with easing
83. Directional damage indicator: a red arc around the crosshair points at whoever hit you
84. The red damage flash scales with how hard you were hit
85. Shield break effect: blue shards and a glassy break sound
86. SHIELD BROKEN alert when your own shield breaks
87. Low health (under 30): pulsing red vignette and a heartbeat
88. Centre elimination banner with the victim's name, weapon and distance
89. Elimination streak callouts: Double, Triple, Quad and Rampage (within 10 s)
90. Kill feed shows HEADSHOT and the distance in metres
91. Assists: damage someone that another player finishes within 10 s to earn an assist
92. Crosshair bloom now shows the real current spread (moving, jumping, aiming, crouching)
93. Shotgun crosshair is a spread circle; pickaxe and items show a dot
94. Low ammo: the magazine count turns red at 25%
95. RELOAD / NO AMMO hint flashes under the crosshair when the magazine is empty
96. Auto-reload shortly after the magazine runs dry
97. Aim-down-sights zoom differs per weapon (rifle tighter, shotgun wider)
98. Sniper scope sways slightly; crouching steadies it
99. Explosions deal 80% less damage to anyone behind a wall
100. Explosion camera shake fades with distance
101. Balance: Pump Shotgun pellet damage 13 to 11.5, headshot multiplier 1.6 to 1.75
102. Balance: SMG damage 16 to 15 with slightly wider spread
103. Balance: Rifle fire rate 5.5 to 5.75 shots per second
104. Balance: Pistol damage 24 to 25, reload 1.6 to 1.5 s
105. Balance: Sniper reload 2.6 to 2.4 s
106. You can't fire in the middle of a ledge climb

## Building & editing

107. New build pieces pop into place with a quick scale bounce instead of appearing instantly.
108. Fresh pieces start at 35% health and fill up over time (wood 2 s, brick 3.5 s, metal 5 s), so material choice matters.
109. Damaged pieces darken in two stages so you can read their health at a glance.
110. Pieces shake briefly when they take a hit.
111. The build ghost is tinted by the material you have selected (wood, brick or metal).
112. The build ghost gently pulses so it is easier to see against busy backgrounds.
113. Looking steeply upward places the piece one level higher.
114. Holding fire in build mode places pieces a little faster (0.11 s to 0.09 s between pieces).
115. New floor edit: a drop-through hatch in the middle of a floor.
116. New wall edit: half wall (cycle Solid, Doorway, Window, Half wall).
117. Trying to edit a ramp now says ramps cannot be edited instead of a misleading message.
118. You can only edit your own builds, not other players' walls.
119. Editing has its own click-and-slide sound.
120. Switching material shows a toast with the material name and how many you have.
121. If your selected material runs out while building, it automatically switches to one you still have.
122. Placing wood, brick and metal now each sound different.
123. Breaking wood, brick and metal pieces now each sound different.
124. A small health bar with numbers appears under the crosshair when you aim at a build piece (with an arrow while it is still growing).
125. Placing a piece gives a short vibration on phones that support it.
126. Harvesting shows a floating "+N WOOD/STONE/METAL" number near the crosshair.
127. Harvest weak points: a glowing spot appears on whatever you hit; hitting it gives double materials and then it moves.
128. Weak-point hits play a bright chime and a cyan burst.
129. The pickaxe swings faster (0.44 s) and connects earlier in the swing.
130. A "FULL (999)" message shows when a material is maxed, and harvest stats only count what you actually gained.

## Items & loot

131. Light ammo pickups 24 to 30 rounds, shells 8 to 10
132. Floor loot beams are taller the rarer the item is.
133. Epic and legendary beams are wider than common ones.
134. Rare and better loot beams pulse and their ground rings breathe.
135. Epic and legendary loot gives off small rising sparkles.
136. Ammo piles get a short beam so they do not clutter the view.
137. Chest loot now fans out in a tidy arc toward whoever opened it.
138. Items pop out of an opened chest in a short arc before settling.
139. Chest loot no longer lands on a different floor level; it falls back closer to the chest.
140. Chest lids spring open with a small overshoot instead of snapping open.
141. Chests give a little hop when opened.
142. Opening a chest bursts particles in the chest's rarity color.
143. Unopened chests have small golden sparkles drifting up from them.
144. Unopened chests give off a soft hum you can hear when close.
145. The chest-open jingle gets longer and richer for rarer chests.
146. You can now hear bots opening chests nearby.
147. Picking up weapons, ammo, heals and gadgets each play their own sound.
148. Picking up loot gives a short vibration on phones that support it.
149. The pick-up prompt shows weapon damage, fire rate and magazine size.
150. When your inventory is full, the pick-up prompt says which item you would swap out.
151. Heal pick-up prompts show how much they heal or shield and how long they take.
152. New weapon: Tri-Burst Rifle, fires a 3-round burst per trigger pull, with its own original slate-and-teal model.
153. The Tri-Burst Rifle has its own firing sound, recoil and a closer aim-down-sights zoom.
154. New consumable: Shield Berries, +10 shield each in 1 second, stacks to 10.
155. New consumable: Hop Fizz, 20 seconds of low gravity with no fall damage.
156. A low-gravity timer shows at the top of the screen while Hop Fizz is active.
157. New gadget: Smoke Canister, throws a thick smoke cloud that lasts 14 seconds.
158. Smoke clouds block bots from spotting you through them.
159. 34 olive ammo boxes are placed around the island with ammo and sometimes a gadget.
160. Ammo boxes have their own original crate model with a hinged lid.

## Map & world

161. Each match now picks a time of day: Midday, Morning, Golden Hour or Overcast, each with its own sky, sun, light and fog colors.
162. The sun disc, sun direction and shadows follow the chosen time of day instead of being fixed.
163. Overcast matches hide the sun disc and bring the fog in closer.
164. Water highlights follow the time-of-day sun direction.
165. Lightning bolts strike along the storm wall near you, with thunder that arrives later the farther away it struck.
166. Close lightning (or being inside the storm) briefly flashes the scene.
167. Purple rain streaks fall around you while you are inside the storm.
168. Small flocks of birds circle over the island.
169. Grass tufts now grow around you on grassy ground (kept off roads and town plazas, off in low quality).
170. Patches of wildflowers appear in grassy areas around you.
171. 25 street lamps line the roads between locations, and their lamps glow at Golden Hour and in Overcast matches.
172. Wooden signposts with the location name stand at the edge of every named location.
173. An "ENTERING <location>" banner slides in when you walk or glide into a named location.
174. Sprinting on sand or snow kicks up little dust or snow puffs (for bots too).
175. Hitting a tree with the pickaxe shakes loose falling leaves.
176. New ping: press B or middle mouse (PING button on touch) to mark a spot, or the loot or chest you are looking at.
177. Pings show as a pulsing marker in the world with the item name and live distance, and vanish after 20 seconds (max 3).
178. Pings appear on the minimap as cyan diamonds.
179. New compass strip at the top of the screen with headings and degree ticks.
180. The compass shows markers for your pings, your map marker and the next safe zone when you are outside it.
181. A "SAFE ZONE ###m" readout shows how far you are from the next safe zone.
182. The minimap now shows a view cone for the direction you are facing.

## Models & animation

183. Eliminated characters shrink into a burst of sparks after about 2.5 s instead of vanishing at 8 s

## Lobby & menus

184. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
185. Patch notes have a search box to filter changes by word or area
186. Settings are now split into tabs: Controls, Graphics, Audio, HUD, Game and Accessibility, shared by the lobby and pause menus.
187. New graphics preset setting: Auto (adapts to your device), Low (for phones and older laptops), Medium or High.
188. New field-of-view slider (60° to 95°); sprinting and sliding widen it relative to your choice.
189. New camera shake slider (0% turns off explosion and impact shake).
190. New FPS counter option that also shows the current quality level.
191. New volume sliders for master, lobby music and sound effects.
192. New aim-down-sights sensitivity slider (also scales scoped sensitivity).
193. New time-of-day choice: random each match or always Midday, Morning, Golden Hour or Overcast.
194. "Reset to defaults" button in settings.
195. Typing in settings dropdowns no longer triggers game hotkeys.
196. Quests are now real: 3 daily and 3 weekly quests picked from a pool of 20, with live progress bars and XP rewards.
197. Daily quests refresh each day and weekly quests each week, and the panel shows when they reset.
198. Completing a quest during a match pops a "QUEST COMPLETE +XP" message right away.
199. Quest XP is added to your end-of-match XP as its own line.
200. Assists now earn 10 XP each at the end of a match.
201. Career tab now shows 23 real stats saved on this device: matches, wins, win rate, top 10s, eliminations, K/D, assists, damage, accuracy, headshots, chests, materials, builds, distance, time survived and more.
202. Career tracks personal bests (most eliminations, most damage, best placement, longest elimination) and your favourite weapon.
203. Career stats can be reset from the Career tab.
204. The match summary adds headshots, assists, chests opened and longest elimination.
205. The match summary shows "NEW PERSONAL BEST" badges when you beat a career record.
206. The match summary lists your quests with how much progress this match added.
207. The end screen scrolls on short screens instead of cutting off.
208. Your pings show on the full island map with their labels.

## HUD & mobile

209. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
210. Key hints and the controls screen list crouch/slide, ledge climbing and short hops
211. Haptics: supported phones vibrate on damage, eliminations and the crouch button
212. New HUD size slider (75% to 130%) for the minimap, top bar, health, hotbar and materials.
213. Key hints can be turned off in settings.
214. Damage numbers can be turned off in settings.
215. Phone vibration can be turned on or off in settings.
216. New PING touch button on mobile.

## Audio

217. New stone, metal and snow footstep sounds
218. New elimination confirm sound
219. Bullet whiz sound when enemy shots pass close to your head
220. New sounds for eating berries, the Hop Fizz boing and the smoke canister hiss.
221. Distant sounds (gunfire, explosions, building) are now muffled with a low-pass filter so you can tell near from far.
222. A low storm rumble grows louder as you approach the storm wall and fills in when you are inside it.
223. You hear gentle water lapping when you are near the shore.
224. Insects chirp softly during Golden Hour matches.
225. New procedural lobby music: a four-chord loop with pads, bass, arpeggio and soft drums, generated live (no audio files).
226. Lobby music starts on your first click or key press and stops when the match begins.
227. Menu buttons give a soft tick when you hover them with a mouse.
228. The last five seconds before the storm moves are counted down with beeps.
229. New victory fanfare and a separate defeat sting at the end of a match.
230. Storm, water and insect ambience fade out when the match ends.
231. A chime plays when you enter a named location and when you ping.
232. Sound effects and music now run through separate volume channels (ready for the new volume sliders).
233. Vehicle engine and wind ambience now follow the sound effects volume.

## Accessibility

234. New colour-blind modes (Deuteranopia, Protanopia, Tritanopia) that switch rarity colours on loot, beams, icons and the HUD to an easier-to-tell palette.
235. New sound subtitles: captions like "[Gunfire — left, 40m]" for gunfire, footsteps, explosions, chests, building and thunder.
236. New visual sound cues: coloured dots around the crosshair point toward nearby gunfire (red), footsteps (white), chests (gold) and building (blue).
