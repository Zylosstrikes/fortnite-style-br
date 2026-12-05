# Stormfall Royale - Update 5 changelog

369 changes in this update, grouped by area. Every line is a real change in the game code or assets.

## Bugs & stability

1. Lobby panels (locker, quests, career, patch notes) can now be scrolled with a finger on phones
2. Accuracy stat no longer goes over 100% with shotguns (one hit per target per shot)
3. Damage dealt and damage taken stats no longer count overkill damage beyond the target's remaining health.
4. Fixed: hotbar icons didn't refresh after changing the colour-blind mode mid-match.
5. Fixed: the ping key clashed with the emote wheel; ping is now L (or middle mouse).
6. Fixed: changing graphics quality reset the overcast fog distance chosen by the time of day.
7. Fixed: sitting on the pause screen or using a frame limit could make auto-quality drop for no reason.

## Bots

8. New Bot Difficulty setting (Easy / Normal / Hard), saved between sessions
9. Bots start each match sloppier and sharpen over about 7 minutes (difficulty ramp)
10. Bot aim error is larger at every distance (0.35 m base plus more per metre)
11. Bot weapon spread multiplier raised
12. Bot damage lowered (0.55-0.70x instead of 0.70-0.90x)
13. Bot damage also ramps up with match time and difficulty
14. Bots take longer to react when they first spot someone (0.6-1.5 s, scaled by skill)
15. Bots react even slower when shot from behind
16. A bot's first two shots after spotting you are much less accurate
17. Bots fire automatic weapons in bursts with short pauses
18. Bot aim now trails moving targets instead of leading them perfectly
19. Bot headshot chance cut from 18% to 6%, and only the best bots try
20. Bots turn slower in fights and must face you more precisely before shooting
21. Bots shooting on the move are less accurate
22. Bots miss more against sliding or airborne targets and aim lower at crouched ones
23. Long-range bot sniper shots are less accurate
24. Bot build spam capped (about 4 pieces per 20 s on Normal) with longer cooldowns
25. Bots throw dynamite half as often
26. Bots strafe-jump far less
27. Landing grace: bots hold fire on anyone who landed less than 3 s ago
28. Bots lose track of targets who slip into a bush
29. Low-health bots back off, break line of sight and heal instead of trading shots
30. Bots crouch while healing
31. Bots head for the safe zone earlier (30 s before the storm moves)
32. Bots occasionally slide when closing distance (movement only, no accuracy bonus)
33. Stuck bots can climb low ledges thanks to mantling
34. Bots know how to rate and use the Tri-Burst Rifle.
35. Bots pick up Smoke Canisters and throw one to cover themselves when retreating at low health.
36. Some bots now wear random back items.

## Movement

37. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
38. Crouching lowers the camera smoothly instead of snapping
39. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
40. Crouching tightens weapon spread by 25%
41. Crouched footsteps are quieter and slower
42. You stay crouched automatically under a low ceiling instead of clipping into it
43. Slide: press crouch while sprinting for a burst of momentum
44. Slides keep their speed downhill and bleed it off on flat ground or uphill
45. Slides can be steered gently left and right
46. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
47. Slide camera dip, slight roll and an FOV kick
48. Slide scrape sound plus a dust trail that travels with you
49. Slide cooldown so slides can't be chained endlessly
50. Slide-jump: jumping out of a slide keeps the slide's momentum
51. Hitting a wall mid-slide scrubs speed instead of stopping dead
52. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
53. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
54. Mantle checks there is room and headroom on top before climbing
55. Mantle pose (reach up, knee up) and a climb sound
56. Coyote time: you can still jump for 0.12 s after running off an edge
57. Jump buffer: pressing jump just before you land still jumps
58. Variable jump height: tap Space for a short hop, hold it for a full jump
59. Air control is about 30% stronger
60. Jumping is blocked under a low ceiling (no more head-bonk jitter)
61. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
62. No fall damage when landing in water or after a Bounce Pad or sky crystal launch
63. Hard landings dip the camera
64. Landing sounds match the surface and get louder with impact speed
65. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
66. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Combat

67. Per-weapon camera recoil: each shot kicks the view up and sideways, and part of it springs back
68. Recoil is 30% lower while aiming and 25% lower while crouched
69. Short 0.22 s draw time after switching weapons before you can fire
70. Standing still, the first shot of single-bullet guns is pinpoint accurate
71. Shotgun pellets combine into one hit per target: one damage number, one hit marker
72. Close-range shotgun hits knock the target back
73. Bullet tracers are tinted by the weapon's rarity
74. Sniper tracers are thicker and longer and linger a little
75. Tracers fade out smoothly instead of blinking off
76. Shell casings eject from guns (red hulls for the pump shotgun)
77. Muzzle flash briefly lights up the surroundings (one pooled light, off on Low quality)
78. Muzzle flash gets a random rotation and size on every shot
79. Bullet impact marks on walls, builds and ground that fade after about 9 s
80. Impact sparks match the surface: bright sparks on metal, grey dust on stone, yellow on headshots
81. Enemy outlines flash red when you hit them
82. Hit marker turns yellow for headshots and becomes a big red X on eliminations
83. Hit marker shows a blue ring when you break someone's shield
84. Hit sound gets louder for bigger hits
85. Damage numbers: white for health, blue for shield, yellow for headshots, bigger for 100+
86. Quick follow-up hits on the same target stack into one rising number
87. Damage numbers pop in and float up with easing
88. Directional damage indicator: a red arc around the crosshair points at whoever hit you
89. The red damage flash scales with how hard you were hit
90. Shield break effect: blue shards and a glassy break sound
91. SHIELD BROKEN alert when your own shield breaks
92. Low health (under 30): pulsing red vignette and a heartbeat
93. Centre elimination banner with the victim's name, weapon and distance
94. Elimination streak callouts: Double, Triple, Quad and Rampage (within 10 s)
95. Kill feed shows HEADSHOT and the distance in metres
96. Assists: damage someone that another player finishes within 10 s to earn an assist
97. Crosshair bloom now shows the real current spread (moving, jumping, aiming, crouching)
98. Shotgun crosshair is a spread circle; pickaxe and items show a dot
99. Low ammo: the magazine count turns red at 25%
100. RELOAD / NO AMMO hint flashes under the crosshair when the magazine is empty
101. Auto-reload shortly after the magazine runs dry
102. Aim-down-sights zoom differs per weapon (rifle tighter, shotgun wider)
103. Sniper scope sways slightly; crouching steadies it
104. Explosions deal 80% less damage to anyone behind a wall
105. Explosion camera shake fades with distance
106. Balance: Pump Shotgun pellet damage 13 to 11.5, headshot multiplier 1.6 to 1.75
107. Balance: SMG damage 16 to 15 with slightly wider spread
108. Balance: Rifle fire rate 5.5 to 5.75 shots per second
109. Balance: Pistol damage 24 to 25, reload 1.6 to 1.5 s
110. Balance: Sniper reload 2.6 to 2.4 s
111. You can't fire in the middle of a ledge climb

## Building & editing

112. New build pieces pop into place with a quick scale bounce instead of appearing instantly.
113. Fresh pieces start at 35% health and fill up over time (wood 2 s, brick 3.5 s, metal 5 s), so material choice matters.
114. Damaged pieces darken in two stages so you can read their health at a glance.
115. Pieces shake briefly when they take a hit.
116. The build ghost is tinted by the material you have selected (wood, brick or metal).
117. The build ghost gently pulses so it is easier to see against busy backgrounds.
118. Looking steeply upward places the piece one level higher.
119. Holding fire in build mode places pieces a little faster (0.11 s to 0.09 s between pieces).
120. New floor edit: a drop-through hatch in the middle of a floor.
121. New wall edit: half wall (cycle Solid, Doorway, Window, Half wall).
122. Trying to edit a ramp now says ramps cannot be edited instead of a misleading message.
123. You can only edit your own builds, not other players' walls.
124. Editing has its own click-and-slide sound.
125. Switching material shows a toast with the material name and how many you have.
126. If your selected material runs out while building, it automatically switches to one you still have.
127. Placing wood, brick and metal now each sound different.
128. Breaking wood, brick and metal pieces now each sound different.
129. A small health bar with numbers appears under the crosshair when you aim at a build piece (with an arrow while it is still growing).
130. Placing a piece gives a short vibration on phones that support it.
131. Harvesting shows a floating "+N WOOD/STONE/METAL" number near the crosshair.
132. Harvest weak points: a glowing spot appears on whatever you hit; hitting it gives double materials and then it moves.
133. Weak-point hits play a bright chime and a cyan burst.
134. The pickaxe swings faster (0.44 s) and connects earlier in the swing.
135. A "FULL (999)" message shows when a material is maxed, and harvest stats only count what you actually gained.

## Items & loot

136. Light ammo pickups 24 to 30 rounds, shells 8 to 10
137. Floor loot beams are taller the rarer the item is.
138. Epic and legendary beams are wider than common ones.
139. Rare and better loot beams pulse and their ground rings breathe.
140. Epic and legendary loot gives off small rising sparkles.
141. Ammo piles get a short beam so they do not clutter the view.
142. Chest loot now fans out in a tidy arc toward whoever opened it.
143. Items pop out of an opened chest in a short arc before settling.
144. Chest loot no longer lands on a different floor level; it falls back closer to the chest.
145. Chest lids spring open with a small overshoot instead of snapping open.
146. Chests give a little hop when opened.
147. Opening a chest bursts particles in the chest's rarity color.
148. Unopened chests have small golden sparkles drifting up from them.
149. Unopened chests give off a soft hum you can hear when close.
150. The chest-open jingle gets longer and richer for rarer chests.
151. You can now hear bots opening chests nearby.
152. Picking up weapons, ammo, heals and gadgets each play their own sound.
153. Picking up loot gives a short vibration on phones that support it.
154. The pick-up prompt shows weapon damage, fire rate and magazine size.
155. When your inventory is full, the pick-up prompt says which item you would swap out.
156. Heal pick-up prompts show how much they heal or shield and how long they take.
157. New weapon: Tri-Burst Rifle, fires a 3-round burst per trigger pull, with its own original slate-and-teal model.
158. The Tri-Burst Rifle has its own firing sound, recoil and a closer aim-down-sights zoom.
159. New consumable: Shield Berries, +10 shield each in 1 second, stacks to 10.
160. New consumable: Hop Fizz, 20 seconds of low gravity with no fall damage.
161. A low-gravity timer shows at the top of the screen while Hop Fizz is active.
162. New gadget: Smoke Canister, throws a thick smoke cloud that lasts 14 seconds.
163. Smoke clouds block bots from spotting you through them.
164. 34 olive ammo boxes are placed around the island with ammo and sometimes a gadget.
165. Ammo boxes have their own original crate model with a hinged lid.
166. New: drop the item you are holding with K (the pickaxe can't be dropped).
167. Quick heal: press J to use the best heal for your situation (shield items when health is full).
168. Drag one hotbar slot onto another to swap them.

## Map & world

169. Each match now picks a time of day: Midday, Morning, Golden Hour or Overcast, each with its own sky, sun, light and fog colors.
170. The sun disc, sun direction and shadows follow the chosen time of day instead of being fixed.
171. Overcast matches hide the sun disc and bring the fog in closer.
172. Water highlights follow the time-of-day sun direction.
173. Lightning bolts strike along the storm wall near you, with thunder that arrives later the farther away it struck.
174. Close lightning (or being inside the storm) briefly flashes the scene.
175. Purple rain streaks fall around you while you are inside the storm.
176. Small flocks of birds circle over the island.
177. Grass tufts now grow around you on grassy ground (kept off roads and town plazas, off in low quality).
178. Patches of wildflowers appear in grassy areas around you.
179. 25 street lamps line the roads between locations, and their lamps glow at Golden Hour and in Overcast matches.
180. Wooden signposts with the location name stand at the edge of every named location.
181. An "ENTERING <location>" banner slides in when you walk or glide into a named location.
182. Sprinting on sand or snow kicks up little dust or snow puffs (for bots too).
183. Hitting a tree with the pickaxe shakes loose falling leaves.
184. New ping: press L or middle mouse (PING button on touch) to mark a spot, or the loot or chest you are looking at.
185. Pings show as a pulsing marker in the world with the item name and live distance, and vanish after 20 seconds (max 3).
186. Pings appear on the minimap as cyan diamonds.
187. New compass strip at the top of the screen with headings and degree ticks.
188. The compass shows markers for your pings, your map marker and the next safe zone when you are outside it.
189. A "SAFE ZONE ###m" readout shows how far you are from the next safe zone.
190. The minimap now shows a view cone for the direction you are facing.
191. The minimap zooms out while you ride the bus, skydive or drive, and back in on foot.
192. The full map now has a legend (you, places, vehicles, campfires, supply drops, trucks, pings, waypoint, bus route).
193. The full map has a lettered grid (A-J, 1-10).
194. The full map shows which grid square you are in and how far your waypoint is.
195. The map legend also lists sky crystals.
196. The full map now fits short screens (smaller map, legend hidden on very short screens).

## Models & animation

197. Eliminated characters shrink into a burst of sparks after about 2.5 s instead of vanishing at 8 s
198. New back item: Trail Satchel (canvas pack with a bedroll; its flap bounces when you run).
199. New back item: Twin Rocket Pack (decorative; its flames flare while skydiving and sprinting).
200. New back item: Paper Wings (fold back on the ground, spread and flap while gliding).
201. New back item: Dome Shell (a patterned shell that sways as you run).
202. New back item: Pocket Banner (a little flag that ripples faster when you move or fall).
203. Picking a back item hides the outfit's built-in backpack so they don't overlap.
204. Characters bank into turns while sprinting.
205. Characters flinch away from the side they were hit from.
206. Idle characters breathe (slight chest and head motion).
207. Bots turn their head toward the enemy they are tracking.
208. Badly hurt characters (under 25 health) hunch forward.
209. Knees give a little on hard landings.
210. Hard landings kick up a puff of dust.
211. Guns eject shell casings (red shotgun shells, brass for the rest).
212. A wisp of smoke drifts from the muzzle after shots.
213. The glider pops open with a springy overshoot.
214. Skydivers wobble in the wind.
215. Vehicles roll into turns.
216. Vehicle front wheels steer.
217. Fast vehicles kick up dust coloured by the ground (sand, snow or dirt).
218. Healing shows rising sparkles (green for health, blue for shields).
219. Reloading drops the empty magazine.
220. Pickaxe swings leave a short white streak.
221. Switched-to items pop into the hand.
222. The bus bobs, sways and leaves a puffy trail.

## Lobby & menus

223. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
224. Patch notes have a search box to filter changes by word or area
225. Settings are now split into tabs: Controls, Graphics, Audio, HUD, Game and Accessibility, shared by the lobby and pause menus.
226. New graphics preset setting: Auto (adapts to your device), Low (for phones and older laptops), Medium or High.
227. New field-of-view slider (60° to 95°); sprinting and sliding widen it relative to your choice.
228. New camera shake slider (0% turns off explosion and impact shake).
229. New FPS counter option that also shows the current quality level.
230. New volume sliders for master, lobby music and sound effects.
231. New aim-down-sights sensitivity slider (also scales scoped sensitivity).
232. New time-of-day choice: random each match or always Midday, Morning, Golden Hour or Overcast.
233. "Reset to defaults" button in settings.
234. Typing in settings dropdowns no longer triggers game hotkeys.
235. Quests are now real: 3 daily and 3 weekly quests picked from a pool of 20, with live progress bars and XP rewards.
236. Daily quests refresh each day and weekly quests each week, and the panel shows when they reset.
237. Completing a quest during a match pops a "QUEST COMPLETE +XP" message right away.
238. Quest XP is added to your end-of-match XP as its own line.
239. Assists now earn 10 XP each at the end of a match.
240. Career tab now shows 23 real stats saved on this device: matches, wins, win rate, top 10s, eliminations, K/D, assists, damage, accuracy, headshots, chests, materials, builds, distance, time survived and more.
241. Career tracks personal bests (most eliminations, most damage, best placement, longest elimination) and your favourite weapon.
242. Career stats can be reset from the Career tab.
243. The match summary adds headshots, assists, chests opened and longest elimination.
244. The match summary shows "NEW PERSONAL BEST" badges when you beat a career record.
245. The match summary lists your quests with how much progress this match added.
246. The end screen scrolls on short screens instead of cutting off.
247. Your pings show on the full island map with their labels.
248. New option: touch auto-fire, which shoots while the crosshair is on an enemy.
249. New option: touch button size (Small, Normal, Large, Extra large).
250. New option: crosshair colour (white, green, yellow, cyan, magenta).
251. New option: crosshair size.
252. New option: aim as a toggle (click right mouse once to aim, again to stop).
253. New option: auto-sprint when moving forward (Shift walks instead).
254. Pause menu shows players alive, your elims and match time.
255. Controls screen updated with drop, ping, emote wheel, patch notes, half-wall and floor-hatch edits.
256. New graphics option: frame-rate limit (Unlimited, 60 or 30 FPS).
257. New graphics option: render resolution slider (50-100%).
258. New option: show draw calls and triangles next to the FPS counter.
259. New BACK tab in the locker to pick a back item (or none, or the outfit's own pack); the preview turns around to show it.
260. New daily quest: Weak Spot (hit 20 weak points while harvesting).
261. New daily quest: Party Crasher (smash a supply piñata).
262. New daily quest: Up We Go (get launched by a Bounce Pad or sky crystal twice).
263. New daily quest: Now You See Me (throw 2 Smoke Canisters).
264. New daily quest: Renovator (edit your builds 5 times).
265. New daily quest: Road Trip (drive 400 m in a vehicle).
266. New weekly quest: Piñata Party (smash 3 supply piñatas).
267. Career now tracks distance driven, piñatas smashed and build edits.
268. Patch notes highlight the words you search for.
269. Patch notes have area chips: tap an area to show only its changes.
270. Esc closes the lobby panels (locker, quests, career, settings, patch notes).
271. New HUD option: minimap size (Small, Normal, Large).
272. New HUD option: show or hide the compass.
273. New HUD option: show or hide the kill feed.
274. Press Enter to start a match from the lobby, or to play again from the end screen.

## HUD & mobile

275. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
276. Key hints and the controls screen list crouch/slide, ledge climbing and short hops
277. Haptics: supported phones vibrate on damage, eliminations and the crouch button
278. New HUD size slider (75% to 130%) for the minimap, top bar, health, hotbar and materials.
279. Key hints can be turned off in settings.
280. Damage numbers can be turned off in settings.
281. Phone vibration can be turned on or off in settings.
282. New PING touch button on mobile.
283. Long-press a hotbar slot (touch or mouse) to drop that item.
284. Small messages now stack (up to three) instead of replacing each other.
285. Health and shield bars show a white trail of the damage you just took, which drains after a moment.
286. Health and shield bars glow while you heal or rest at a campfire.
287. The ALIVE counter pops whenever a player is eliminated.
288. The ELIMS counter pops when you get an elimination.
289. Announcements when 25, 10, 5 and 3 players are left, and "FINAL TWO!" at the end.
290. Storm timer turns red and pulses while the storm is moving or about to move.
291. Spectating now shows a banner with the player's name, their elims and how to switch.
292. Height above the ground and fall speed are shown while skydiving and gliding.
293. A countdown shows how long until the bus leaves the island.
294. Speed readout (km/h) while driving a vehicle.
295. A circular progress ring around the crosshair shows reload progress.
296. Crosshair turns red when it is over an enemy.
297. Fullscreen button in the pause menu on phones and tablets.
298. The game pauses itself when you switch to another tab or app.
299. Phones keep the screen awake during a match.
300. Ammo count turns orange when the magazine is low and flashes red when empty.
301. Weapon info says OUT OF AMMO and names the ammo you need when you have none left.
302. Health number turns red at 25 or below.
303. Switching items briefly shows the item name in its rarity colour.
304. Material counters bounce when you gather materials.
305. Item name popup moved up so it no longer covers the key hints.
306. Hold Tab (or tap the ALIVE counter on touch) for a scoreboard of the top eliminators, their damage and who is out.

## Audio

307. New stone, metal and snow footstep sounds
308. New elimination confirm sound
309. Bullet whiz sound when enemy shots pass close to your head
310. New sounds for eating berries, the Hop Fizz boing and the smoke canister hiss.
311. Distant sounds (gunfire, explosions, building) are now muffled with a low-pass filter so you can tell near from far.
312. A low storm rumble grows louder as you approach the storm wall and fills in when you are inside it.
313. You hear gentle water lapping when you are near the shore.
314. Insects chirp softly during Golden Hour matches.
315. New procedural lobby music: a four-chord loop with pads, bass, arpeggio and soft drums, generated live (no audio files).
316. Lobby music starts on your first click or key press and stops when the match begins.
317. Menu buttons give a soft tick when you hover them with a mouse.
318. The last five seconds before the storm moves are counted down with beeps.
319. New victory fanfare and a separate defeat sting at the end of a match.
320. Storm, water and insect ambience fade out when the match ends.
321. A chime plays when you enter a named location and when you ping.
322. Sound effects and music now run through separate volume channels (ready for the new volume sliders).
323. Vehicle engine and wind ambience now follow the sound effects volume.
324. Hitting an enemy's shield plays its own brighter hit sound.
325. Smashing a supply piñata plays a paper-pop and confetti sound.
326. Bounce Pads make a springy boing.

## Performance

327. Particles are updated in a single pass instead of being removed one by one, cutting stutter in big fights.
328. Particles too far away to see are no longer spawned.
329. The particle limit now scales with the graphics quality.
330. Changing quality only recompiles materials when shadows are actually switched on or off (shorter hitch).
331. New battery saver option: 30 FPS, slightly lower resolution and fewer effects.
332. The pause and controls screens redraw at 10 FPS to save power.
333. Low-end phones (little memory or few CPU cores) now start on LOW quality.
334. The minimap redraws at half rate on LOW and MEDIUM quality.
335. The compass only redraws when you turn (or a ping/waypoint changes).
336. Street lamps cast shadows only on HIGH quality; signposts skip shadows on LOW.
337. Fewer storm rain streaks on LOW and MEDIUM quality.
338. Birds animate at half rate on LOW quality.
339. Bots far from you look for enemies less often and skip out-of-range players with a cheaper check.
340. The old supply-drop model file is no longer downloaded (about 85 KB less to load).

## Accessibility

341. New colour-blind modes (Deuteranopia, Protanopia, Tritanopia) that switch rarity colours on loot, beams, icons and the HUD to an easier-to-tell palette.
342. New sound subtitles: captions like "[Gunfire — left, 40m]" for gunfire, footsteps, explosions, chests, building and thunder.
343. New visual sound cues: coloured dots around the crosshair point toward nearby gunfire (red), footsteps (white), chests (gold) and building (blue).
344. New option: reduce flashes and shaking (softer lightning, damage vignette and camera shake).
345. New option: mono audio.
346. New option: larger text for messages, captions and the kill feed.
347. New option: high-contrast HUD with darker panels behind text.
348. With subtitles on, announcer messages (storm, supply drops, players left) are captioned too.
349. Buttons and settings show a clear yellow outline when reached with the keyboard.
350. Settings tabs can be switched with the arrow keys and are announced to screen readers.
351. Settings sliders, dropdowns and hotbar slots now have screen-reader labels.
352. Sound subtitles also caption piñatas and Bounce Pads.

## Originality

353. The 100-health-and-shield super drink is now the Mega Tonic.
354. The health-and-shield bottle is now the Fizz Flask.
355. The small shield drink is now the Mini Shield Vial.
356. The big shield drink is now the Shield Canteen.
357. The assault rifle is now the Dune Striker Rifle ("Striker" on the hotbar).
358. The launch trap is now the Bounce Pad (with its own message).
359. The south-west lagoon on the map is now Drowsy Bay.
360. The industrial town is now Dustbowl Yard.
361. Winning now shows STORM CHAMPION on the end screen and in the XP breakdown.
362. The drop vehicle is now called the Sky Bus everywhere (jump hints and help).
363. Supply drops are now Supply Piñatas (incoming alert, smash prompt and map label).
364. New Supply Piñata model: a smiling paper star with coloured fringe under a striped balloon (it slowly spins as it falls).
365. The Sky Bus is repainted sunset orange and cream.
366. The Sky Bus now hangs from a striped blimp with tail fins and a spinning tail fan instead of a hot-air balloon.
367. The winner's crown is now the Champion Crown with a storm-star gem crest.
368. Six emotes have new original names (Beep Boop, Star Jumps, Quick Jabs, Tick Tock, Pumped, Big Stomp).
369. Launch crystals are called sky crystals in messages, help and the lobby info.
