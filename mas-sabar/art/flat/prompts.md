# Outline-free Mas Sabar (v5)

`type.jpg` was made in an image tool from Prompt 1, with `art/cartoon/type.png` attached. `diam.jpg` (hands still), `minyak.jpg` (sniffing) and `pasrah.jpg` (cheek on fist) came from the follow-up prompts. All four line up to the pixel, so they share one head and one typing hand.

**1. Typing**
> Redraw the man in the attached picture as a polished 2D flat illustration for an adult animated series. Keep the same person and pose, but change the drawing style. CHARACTER: Mas Sabar, an Indonesian call centre worker, about 30. Exhausted, deadpan, slightly depressed. Short straight black hair with a choppy fringe, medium moustache, heavy dark eye bags, half-closed eyes, small flat closed mouth. Normal human head and neck proportions, with slumped shoulders. Grey hoodie with white drawstrings, large dark headset with a microphone near his mouth, and a dark lanyard with a white ID badge that reads exactly "SABAR". STYLE: NO black outlines and no line art. Build every form only from flat shapes and clean, sharp-edged shadows. Use 3 or 4 tones per area, soft matte texture, and slightly angular shapes in the hair and clothing folds. Greyscale only, with dim night-office lighting. No glossy 3D, no photorealism, no anime. POSE: Seated, body turned three-quarters to the left side of the picture, looking left. The arm nearest to us bends across the front, with the hand relaxed, palm down, fingers slightly curved as if typing. Natural hand with four fingers and a thumb. FRAMING: Square picture, top of the hair to the waist, whole head, both shoulders and the near elbow inside the frame. BACKGROUND: One flat, solid bright green (#00B140). No shadow on the green. No desk, chair, keyboard, monitor or any text except the badge.

**2-4.** "Same man, same style, same size and position in the frame, same green background. Change only the pose:"
- 2: he rests his cheek on his closed fist, elbow propped on an invisible table, other forearm flat in front of him.
- 3: he holds a tiny amber medicated oil bottle with a cream cap just under his nose and sniffs it, eyes gently closed.
- 4: both hands lie flat and still in front of him, shoulders dropped, staring straight at the viewer.

`tools/cartoon/flat.py` (uses `key.py`) cuts the drawing into the layers in `public/flat/`. `src/v5/Flat.jsx` puts them in the office and draws eyelids, pupils and mouth live. `src/v5/Motion.jsx` is the movement test.
