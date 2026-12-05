# Stormfall Royale - Update 5 changelog

280 changes in this update, grouped by area. Every line is a real change in the game code or assets.

## Bugs & stability

1. Lobby panels (locker, quests, career, patch notes) can now be scrolled with a finger on phones
2. Accuracy stat no longer goes over 100% with shotguns (one hit per target per shot)
3. Damage dealt and damage taken stats no longer count overkill damage beyond the target's remaining health.
4. Fixed: hotbar icons didn't refresh after changing the colour-blind mode mid-match.
5. Fixed: the ping key clashed with the emote wheel; ping is now L (or middle mouse).

## Bots

6. New Bot Difficulty setting (Easy / Normal / Hard), saved between sessions
7. Bots start each match sloppier and sharpen over about 7 minutes (difficulty ramp)
8. Bot aim error is larger at every distance (0.35 m base plus more per metre)
9. Bot weapon spread multiplier raised
10. Bot damage lowered (0.55-0.70x instead of 0.70-0.90x)
11. Bot damage also ramps up with match time and difficulty
12. Bots take longer to react when they first spot someone (0.6-1.5 s, scaled by skill)
13. Bots react even slower when shot from behind
14. A bot's first two shots after spotting you are much less accurate
15. Bots fire automatic weapons in bursts with short pauses
16. Bot aim now trails moving targets instead of leading them perfectly
17. Bot headshot chance cut from 18% to 6%, and only the best bots try
18. Bots turn slower in fights and must face you more precisely before shooting
19. Bots shooting on the move are less accurate
20. Bots miss more against sliding or airborne targets and aim lower at crouched ones
21. Long-range bot sniper shots are less accurate
22. Bot build spam capped (about 4 pieces per 20 s on Normal) with longer cooldowns
23. Bots throw dynamite half as often
24. Bots strafe-jump far less
25. Landing grace: bots hold fire on anyone who landed less than 3 s ago
26. Bots lose track of targets who slip into a bush
27. Low-health bots back off, break line of sight and heal instead of trading shots
28. Bots crouch while healing
29. Bots head for the safe zone earlier (30 s before the storm moves)
30. Bots occasionally slide when closing distance (movement only, no accuracy bonus)
31. Stuck bots can climb low ledges thanks to mantling
32. Bots know how to rate and use the Tri-Burst Rifle.
33. Bots pick up Smoke Canisters and throw one to cover themselves when retreating at low health.

## Movement

34. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
35. Crouching lowers the camera smoothly instead of snapping
36. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
37. Crouching tightens weapon spread by 25%
38. Crouched footsteps are quieter and slower
39. You stay crouched automatically under a low ceiling instead of clipping into it
40. Slide: press crouch while sprinting for a burst of momentum
41. Slides keep their speed downhill and bleed it off on flat ground or uphill
42. Slides can be steered gently left and right
43. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
44. Slide camera dip, slight roll and an FOV kick
45. Slide scrape sound plus a dust trail that travels with you
46. Slide cooldown so slides can't be chained endlessly
47. Slide-jump: jumping out of a slide keeps the slide's momentum
48. Hitting a wall mid-slide scrubs speed instead of stopping dead
49. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
50. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
51. Mantle checks there is room and headroom on top before climbing
52. Mantle pose (reach up, knee up) and a climb sound
53. Coyote time: you can still jump for 0.12 s after running off an edge
54. Jump buffer: pressing jump just before you land still jumps
55. Variable jump height: tap Space for a short hop, hold it for a full jump
56. Air control is about 30% stronger
57. Jumping is blocked under a low ceiling (no more head-bonk jitter)
58. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
59. No fall damage when landing in water or after a launch pad / rift launch
60. Hard landings dip the camera
61. Landing sounds match the surface and get louder with impact speed
62. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
63. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Combat

64. Per-weapon camera recoil: each shot kicks the view up and sideways, and part of it springs back
65. Recoil is 30% lower while aiming and 25% lower while crouched
66. Short 0.22 s draw time after switching weapons before you can fire
67. Standing still, the first shot of single-bullet guns is pinpoint accurate
68. Shotgun pellets combine into one hit per target: one damage number, one hit marker
69. Close-range shotgun hits knock the target back
70. Bullet tracers are tinted by the weapon's rarity
71. Sniper tracers are thicker and longer and linger a little
72. Tracers fade out smoothly instead of blinking off
73. Shell casings eject from guns (red hulls for the pump shotgun)
74. Muzzle flash briefly lights up the surroundings (one pooled light, off on Low quality)
75. Muzzle flash gets a random rotation and size on every shot
76. Bullet impact marks on walls, builds and ground that fade after about 9 s
77. Impact sparks match the surface: bright sparks on metal, grey dust on stone, yellow on headshots
78. Enemy outlines flash red when you hit them
79. Hit marker turns yellow for headshots and becomes a big red X on eliminations
80. Hit marker shows a blue ring when you break someone's shield
81. Hit sound gets louder for bigger hits
82. Damage numbers: white for health, blue for shield, yellow for headshots, bigger for 100+
83. Quick follow-up hits on the same target stack into one rising number
84. Damage numbers pop in and float up with easing
85. Directional damage indicator: a red arc around the crosshair points at whoever hit you
86. The red damage flash scales with how hard you were hit
87. Shield break effect: blue shards and a glassy break sound
88. SHIELD BROKEN alert when your own shield breaks
89. Low health (under 30): pulsing red vignette and a heartbeat
90. Centre elimination banner with the victim's name, weapon and distance
91. Elimination streak callouts: Double, Triple, Quad and Rampage (within 10 s)
92. Kill feed shows HEADSHOT and the distance in metres
93. Assists: damage someone that another player finishes within 10 s to earn an assist
94. Crosshair bloom now shows the real current spread (moving, jumping, aiming, crouching)
95. Shotgun crosshair is a spread circle; pickaxe and items show a dot
96. Low ammo: the magazine count turns red at 25%
97. RELOAD / NO AMMO hint flashes under the crosshair when the magazine is empty
98. Auto-reload shortly after the magazine runs dry
99. Aim-down-sights zoom differs per weapon (rifle tighter, shotgun wider)
100. Sniper scope sways slightly; crouching steadies it
101. Explosions deal 80% less damage to anyone behind a wall
102. Explosion camera shake fades with distance
103. Balance: Pump Shotgun pellet damage 13 to 11.5, headshot multiplier 1.6 to 1.75
104. Balance: SMG damage 16 to 15 with slightly wider spread
105. Balance: Rifle fire rate 5.5 to 5.75 shots per second
106. Balance: Pistol damage 24 to 25, reload 1.6 to 1.5 s
107. Balance: Sniper reload 2.6 to 2.4 s
108. You can't fire in the middle of a ledge climb

## Building & editing

109. New build pieces pop into place with a quick scale bounce instead of appearing instantly.
110. Fresh pieces start at 35% health and fill up over time (wood 2 s, brick 3.5 s, metal 5 s), so material choice matters.
111. Damaged pieces darken in two stages so you can read their health at a glance.
112. Pieces shake briefly when they take a hit.
113. The build ghost is tinted by the material you have selected (wood, brick or metal).
114. The build ghost gently pulses so it is easier to see against busy backgrounds.
115. Looking steeply upward places the piece one level higher.
116. Holding fire in build mode places pieces a little faster (0.11 s to 0.09 s between pieces).
117. New floor edit: a drop-through hatch in the middle of a floor.
118. New wall edit: half wall (cycle Solid, Doorway, Window, Half wall).
119. Trying to edit a ramp now says ramps cannot be edited instead of a misleading message.
120. You can only edit your own builds, not other players' walls.
121. Editing has its own click-and-slide sound.
122. Switching material shows a toast with the material name and how many you have.
123. If your selected material runs out while building, it automatically switches to one you still have.
124. Placing wood, brick and metal now each sound different.
125. Breaking wood, brick and metal pieces now each sound different.
126. A small health bar with numbers appears under the crosshair when you aim at a build piece (with an arrow while it is still growing).
127. Placing a piece gives a short vibration on phones that support it.
128. Harvesting shows a floating "+N WOOD/STONE/METAL" number near the crosshair.
129. Harvest weak points: a glowing spot appears on whatever you hit; hitting it gives double materials and then it moves.
130. Weak-point hits play a bright chime and a cyan burst.
131. The pickaxe swings faster (0.44 s) and connects earlier in the swing.
132. A "FULL (999)" message shows when a material is maxed, and harvest stats only count what you actually gained.

## Items & loot

133. Light ammo pickups 24 to 30 rounds, shells 8 to 10
134. Floor loot beams are taller the rarer the item is.
135. Epic and legendary beams are wider than common ones.
136. Rare and better loot beams pulse and their ground rings breathe.
137. Epic and legendary loot gives off small rising sparkles.
138. Ammo piles get a short beam so they do not clutter the view.
139. Chest loot now fans out in a tidy arc toward whoever opened it.
140. Items pop out of an opened chest in a short arc before settling.
141. Chest loot no longer lands on a different floor level; it falls back closer to the chest.
142. Chest lids spring open with a small overshoot instead of snapping open.
143. Chests give a little hop when opened.
144. Opening a chest bursts particles in the chest's rarity color.
145. Unopened chests have small golden sparkles drifting up from them.
146. Unopened chests give off a soft hum you can hear when close.
147. The chest-open jingle gets longer and richer for rarer chests.
148. You can now hear bots opening chests nearby.
149. Picking up weapons, ammo, heals and gadgets each play their own sound.
150. Picking up loot gives a short vibration on phones that support it.
151. The pick-up prompt shows weapon damage, fire rate and magazine size.
152. When your inventory is full, the pick-up prompt says which item you would swap out.
153. Heal pick-up prompts show how much they heal or shield and how long they take.
154. New weapon: Tri-Burst Rifle, fires a 3-round burst per trigger pull, with its own original slate-and-teal model.
155. The Tri-Burst Rifle has its own firing sound, recoil and a closer aim-down-sights zoom.
156. New consumable: Shield Berries, +10 shield each in 1 second, stacks to 10.
157. New consumable: Hop Fizz, 20 seconds of low gravity with no fall damage.
158. A low-gravity timer shows at the top of the screen while Hop Fizz is active.
159. New gadget: Smoke Canister, throws a thick smoke cloud that lasts 14 seconds.
160. Smoke clouds block bots from spotting you through them.
161. 34 olive ammo boxes are placed around the island with ammo and sometimes a gadget.
162. Ammo boxes have their own original crate model with a hinged lid.
163. New: drop the item you are holding with K (the pickaxe can't be dropped).

## Map & world

164. Each match now picks a time of day: Midday, Morning, Golden Hour or Overcast, each with its own sky, sun, light and fog colors.
165. The sun disc, sun direction and shadows follow the chosen time of day instead of being fixed.
166. Overcast matches hide the sun disc and bring the fog in closer.
167. Water highlights follow the time-of-day sun direction.
168. Lightning bolts strike along the storm wall near you, with thunder that arrives later the farther away it struck.
169. Close lightning (or being inside the storm) briefly flashes the scene.
170. Purple rain streaks fall around you while you are inside the storm.
171. Small flocks of birds circle over the island.
172. Grass tufts now grow around you on grassy ground (kept off roads and town plazas, off in low quality).
173. Patches of wildflowers appear in grassy areas around you.
174. 25 street lamps line the roads between locations, and their lamps glow at Golden Hour and in Overcast matches.
175. Wooden signposts with the location name stand at the edge of every named location.
176. An "ENTERING <location>" banner slides in when you walk or glide into a named location.
177. Sprinting on sand or snow kicks up little dust or snow puffs (for bots too).
178. Hitting a tree with the pickaxe shakes loose falling leaves.
179. New ping: press L or middle mouse (PING button on touch) to mark a spot, or the loot or chest you are looking at.
180. Pings show as a pulsing marker in the world with the item name and live distance, and vanish after 20 seconds (max 3).
181. Pings appear on the minimap as cyan diamonds.
182. New compass strip at the top of the screen with headings and degree ticks.
183. The compass shows markers for your pings, your map marker and the next safe zone when you are outside it.
184. A "SAFE ZONE ###m" readout shows how far you are from the next safe zone.
185. The minimap now shows a view cone for the direction you are facing.
186. The minimap zooms out while you ride the bus, skydive or drive, and back in on foot.
187. The full map now has a legend (you, places, vehicles, campfires, supply drops, trucks, pings, waypoint, bus route).

## Models & animation

188. Eliminated characters shrink into a burst of sparks after about 2.5 s instead of vanishing at 8 s

## Lobby & menus

189. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
190. Patch notes have a search box to filter changes by word or area
191. Settings are now split into tabs: Controls, Graphics, Audio, HUD, Game and Accessibility, shared by the lobby and pause menus.
192. New graphics preset setting: Auto (adapts to your device), Low (for phones and older laptops), Medium or High.
193. New field-of-view slider (60° to 95°); sprinting and sliding widen it relative to your choice.
194. New camera shake slider (0% turns off explosion and impact shake).
195. New FPS counter option that also shows the current quality level.
196. New volume sliders for master, lobby music and sound effects.
197. New aim-down-sights sensitivity slider (also scales scoped sensitivity).
198. New time-of-day choice: random each match or always Midday, Morning, Golden Hour or Overcast.
199. "Reset to defaults" button in settings.
200. Typing in settings dropdowns no longer triggers game hotkeys.
201. Quests are now real: 3 daily and 3 weekly quests picked from a pool of 20, with live progress bars and XP rewards.
202. Daily quests refresh each day and weekly quests each week, and the panel shows when they reset.
203. Completing a quest during a match pops a "QUEST COMPLETE +XP" message right away.
204. Quest XP is added to your end-of-match XP as its own line.
205. Assists now earn 10 XP each at the end of a match.
206. Career tab now shows 23 real stats saved on this device: matches, wins, win rate, top 10s, eliminations, K/D, assists, damage, accuracy, headshots, chests, materials, builds, distance, time survived and more.
207. Career tracks personal bests (most eliminations, most damage, best placement, longest elimination) and your favourite weapon.
208. Career stats can be reset from the Career tab.
209. The match summary adds headshots, assists, chests opened and longest elimination.
210. The match summary shows "NEW PERSONAL BEST" badges when you beat a career record.
211. The match summary lists your quests with how much progress this match added.
212. The end screen scrolls on short screens instead of cutting off.
213. Your pings show on the full island map with their labels.
214. New option: touch auto-fire, which shoots while the crosshair is on an enemy.
215. New option: touch button size (Small, Normal, Large, Extra large).
216. New option: crosshair colour (white, green, yellow, cyan, magenta).
217. New option: crosshair size.
218. New option: aim as a toggle (click right mouse once to aim, again to stop).
219. New option: auto-sprint when moving forward (Shift walks instead).
220. Pause menu shows players alive, your elims and match time.
221. Controls screen updated with drop, ping, emote wheel, patch notes, half-wall and floor-hatch edits.

## HUD & mobile

222. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
223. Key hints and the controls screen list crouch/slide, ledge climbing and short hops
224. Haptics: supported phones vibrate on damage, eliminations and the crouch button
225. New HUD size slider (75% to 130%) for the minimap, top bar, health, hotbar and materials.
226. Key hints can be turned off in settings.
227. Damage numbers can be turned off in settings.
228. Phone vibration can be turned on or off in settings.
229. New PING touch button on mobile.
230. Long-press a hotbar slot (touch or mouse) to drop that item.
231. Small messages now stack (up to three) instead of replacing each other.
232. Health and shield bars show a white trail of the damage you just took, which drains after a moment.
233. Health and shield bars glow while you heal or rest at a campfire.
234. The ALIVE counter pops whenever a player is eliminated.
235. The ELIMS counter pops when you get an elimination.
236. Announcements when 25, 10, 5 and 3 players are left, and "FINAL TWO!" at the end.
237. Storm timer turns red and pulses while the storm is moving or about to move.
238. Spectating now shows a banner with the player's name, their elims and how to switch.
239. Height above the ground and fall speed are shown while skydiving and gliding.
240. A countdown shows how long until the bus leaves the island.
241. Speed readout (km/h) while driving a vehicle.
242. A circular progress ring around the crosshair shows reload progress.
243. Crosshair turns red when it is over an enemy.
244. Fullscreen button in the pause menu on phones and tablets.
245. The game pauses itself when you switch to another tab or app.
246. Phones keep the screen awake during a match.
247. Ammo count turns orange when the magazine is low and flashes red when empty.
248. Weapon info says OUT OF AMMO and names the ammo you need when you have none left.
249. Health number turns red at 25 or below.
250. Switching items briefly shows the item name in its rarity colour.
251. Material counters bounce when you gather materials.

## Audio

252. New stone, metal and snow footstep sounds
253. New elimination confirm sound
254. Bullet whiz sound when enemy shots pass close to your head
255. New sounds for eating berries, the Hop Fizz boing and the smoke canister hiss.
256. Distant sounds (gunfire, explosions, building) are now muffled with a low-pass filter so you can tell near from far.
257. A low storm rumble grows louder as you approach the storm wall and fills in when you are inside it.
258. You hear gentle water lapping when you are near the shore.
259. Insects chirp softly during Golden Hour matches.
260. New procedural lobby music: a four-chord loop with pads, bass, arpeggio and soft drums, generated live (no audio files).
261. Lobby music starts on your first click or key press and stops when the match begins.
262. Menu buttons give a soft tick when you hover them with a mouse.
263. The last five seconds before the storm moves are counted down with beeps.
264. New victory fanfare and a separate defeat sting at the end of a match.
265. Storm, water and insect ambience fade out when the match ends.
266. A chime plays when you enter a named location and when you ping.
267. Sound effects and music now run through separate volume channels (ready for the new volume sliders).
268. Vehicle engine and wind ambience now follow the sound effects volume.
269. Hitting an enemy's shield plays its own brighter hit sound.

## Accessibility

270. New colour-blind modes (Deuteranopia, Protanopia, Tritanopia) that switch rarity colours on loot, beams, icons and the HUD to an easier-to-tell palette.
271. New sound subtitles: captions like "[Gunfire — left, 40m]" for gunfire, footsteps, explosions, chests, building and thunder.
272. New visual sound cues: coloured dots around the crosshair point toward nearby gunfire (red), footsteps (white), chests (gold) and building (blue).
273. New option: reduce flashes and shaking (softer lightning, damage vignette and camera shake).
274. New option: mono audio.
275. New option: larger text for messages, captions and the kill feed.
276. New option: high-contrast HUD with darker panels behind text.
277. With subtitles on, announcer messages (storm, supply drops, players left) are captioned too.
278. Buttons and settings show a clear yellow outline when reached with the keyboard.
279. Settings tabs can be switched with the arrow keys and are announced to screen readers.
280. Settings sliders, dropdowns and hotbar slots now have screen-reader labels.
