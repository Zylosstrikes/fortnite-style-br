# Stormfall Royale - Update 5 changelog

62 changes in this update, grouped by area. Every line is a real change in the game code or assets.

## Bugs & stability

1. Lobby panels (locker, quests, career, patch notes) can now be scrolled with a finger on phones

## Bots

2. New Bot Difficulty setting (Easy / Normal / Hard), saved between sessions
3. Bots start each match sloppier and sharpen over about 7 minutes (difficulty ramp)
4. Bot aim error is larger at every distance (0.35 m base plus more per metre)
5. Bot weapon spread multiplier raised
6. Bot damage lowered (0.55-0.70x instead of 0.70-0.90x)
7. Bot damage also ramps up with match time and difficulty
8. Bots take longer to react when they first spot someone (0.6-1.5 s, scaled by skill)
9. Bots react even slower when shot from behind
10. A bot's first two shots after spotting you are much less accurate
11. Bots fire automatic weapons in bursts with short pauses
12. Bot aim now trails moving targets instead of leading them perfectly
13. Bot headshot chance cut from 18% to 6%, and only the best bots try
14. Bots turn slower in fights and must face you more precisely before shooting
15. Bots shooting on the move are less accurate
16. Bots miss more against sliding or airborne targets and aim lower at crouched ones
17. Long-range bot sniper shots are less accurate
18. Bot build spam capped (about 4 pieces per 20 s on Normal) with longer cooldowns
19. Bots throw dynamite half as often
20. Bots strafe-jump far less
21. Landing grace: bots hold fire on anyone who landed less than 3 s ago
22. Bots lose track of targets who slip into a bush
23. Low-health bots back off, break line of sight and heal instead of trading shots
24. Bots crouch while healing
25. Bots head for the safe zone earlier (30 s before the storm moves)
26. Bots occasionally slide when closing distance (movement only, no accuracy bonus)
27. Stuck bots can climb low ledges thanks to mantling

## Movement

28. Crouch on V (hold, or switch to toggle in Settings) for a slow, careful walk
29. Crouching lowers the camera smoothly instead of snapping
30. Crouch pose layered over every animation: bent knees, lowered hips, slight forward lean
31. Crouching tightens weapon spread by 25%
32. Crouched footsteps are quieter and slower
33. You stay crouched automatically under a low ceiling instead of clipping into it
34. Slide: press crouch while sprinting for a burst of momentum
35. Slides keep their speed downhill and bleed it off on flat ground or uphill
36. Slides can be steered gently left and right
37. Slide pose: lean back, lead leg out, free arm out for balance, gun arm held level
38. Slide camera dip, slight roll and an FOV kick
39. Slide scrape sound plus a dust trail that travels with you
40. Slide cooldown so slides can't be chained endlessly
41. Slide-jump: jumping out of a slide keeps the slide's momentum
42. Hitting a wall mid-slide scrubs speed instead of stopping dead
43. Shooting while sliding (1.35x) or in the air (1.5x) is less accurate
44. Mantle: jump at a ledge up to about 2.3 m high to climb onto it
45. Mantle checks there is room and headroom on top before climbing
46. Mantle pose (reach up, knee up) and a climb sound
47. Coyote time: you can still jump for 0.12 s after running off an edge
48. Jump buffer: pressing jump just before you land still jumps
49. Variable jump height: tap Space for a short hop, hold it for a full jump
50. Air control is about 30% stronger
51. Jumping is blocked under a low ceiling (no more head-bonk jitter)
52. Fall damage starts from a higher drop (about 11.5 m) and scales a little gentler
53. No fall damage when landing in water or after a launch pad / rift launch
54. Hard landings dip the camera
55. Landing sounds match the surface and get louder with impact speed
56. Footsteps change per surface: grass, sand, wood, stone, metal, snow and water
57. Sprint turns off while crouch-walking so the sprint FOV no longer fakes speed

## Lobby & menus

58. New PATCH NOTES button in the lobby (or press P) showing this numbered changelog
59. Patch notes have a search box to filter changes by word or area

## HUD & mobile

60. Touch CROUCH button: tap to crouch, tap while sprinting to slide (label switches to SLIDE)
61. Key hints and the controls screen list crouch/slide, ledge climbing and short hops

## Audio

62. New stone, metal and snow footstep sounds
