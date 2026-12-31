# Welcome artwork

The WebGL tour uses a 52° perspective camera and a second camera reflected across y = 0. Both widen on the way indoors on tall screens. The floor and lake sample that reflection. The gate, residence, doors and exhibits share the same world coordinates. Scroll positions and lens offsets are defined in `camera-path.ts`. The front threshold is at z = −430 and each room is 152 units deep.

`residence.ts` builds the roofs, gallery and doors. `joinery.ts` batches repeated geometry by finish. `exhibits.ts` defines the six displays in the same order as the links in `welcome.tsx`. When changing the art, check the camera at each stop and midway between stops, in portrait and landscape.

## Assets

The WebP composites are 3840 × 2160. I used built-in ImageGen for individual plates and procedural layers for gradients and lighting.

- `valley-dawn-4k.webp` and `valley-dusk-4k.webp` provide only the distant landscape in WebGL. The shoreline is at y = 1540.
- `lake-*-4k.webp` and `house-*-4k.webp` are flat exterior and interior posters for loading or unavailable WebGL. All contact links remain accessible in this mode.

## Beyond the rear doors

The writing room is at 0.85. The camera tracks across the landing, passes the mountain overlook at 1 and continues forward while the lake dissolves into Home. The native scroll limit is `scrollEnd`. The camera damper finishes the last part of the blend to `homeArrival` so the visitor needs no further gesture. Until then the Home content is inert behind the tour, and scrolling back returns to the rooms. The explicit skip control remains available from the start.

The two projected terrain meshes in `mountains.ts` use photographs of [Mount Fuji from Lake Shoji](https://commons.wikimedia.org/wiki/File:Mount_Fuji_from_Lake_Shoji_(15443819010).jpg) by hoge asdf (CC BY 2.0) and [Lake Towada](https://commons.wikimedia.org/wiki/File:Lake_Towada_-_Towada7032.jpg) by lumoplank (CC0). Run `node scripts/pack-lake.cjs <fuji.jpg> <towada.jpg>` with the 6000 × 4000 and 5184 × 3456 originals, respectively. The cropped textures are 4096 × 2395 and 4096 × 2160. Their alpha channels separate the ridgelines and trees from the original sky. Both light and dark themes share these textures. A reflected camera renders both banks from below lake level, and the compositor applies wind ripples in world coordinates. See [photo credits](../public/assets/residence/credits.txt).

Each bank uses its own roughness response, with fine relief derived from the local contrast of the photograph. The forest uses a 384 × 144 grid. Two filtered levels of the canopy texture drive broad crown and finer branch displacement along viewing rays. The shoreline stays anchored, and the same wind displacement and lighting run in the main and reflection passes. The flying cranes in `birds.ts` share one instanced mesh. Their feathers, necks and bodies use vertex colours, and the vertex shader bends the wings and rotates the normals together.

## Loading and recovery

The welcome view starts on a poster with native scrolling. Architectural scans replace one-pixel material swatches as they arrive. Idle callbacks prepare the exhibits individually, and jumping to an unprepared room builds it on demand. The mountain textures start loading at the entrance and upload separately during the walk. A lost WebGL context returns the tour to the poster until restoration. The renderer caps landscape output at 3840 × 2160 and portrait output at 2160 × 3840, with a maximum pixel ratio of 2.

Run `node scripts/verify-residence.mjs` to check texture dimensions, bird transforms, room geometry, doorway clearance and camera settling.

## Interior materials and marks

All six rooms share 4096 × 4096 [Wood Table 001](https://polyhaven.com/a/wood_table_001) textures from Poly Haven for the floors, beams, doors and alcove joinery. The WebP files preserve the scanned dimensions. On compact, touch and low-memory devices, the renderer keeps the 4K color texture and selects 1K normal and roughness maps to save GPU memory. Smaller hardware uses 1K [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) maps. These scans are CC0.

The six WebGL displays are indexed 3D meshes built in `armor.ts`, `garden.ts` and `atelier.ts`. Each static assembly shares a draw call, while each suspended crane has a separate pivot. The objects cast shadows and appear in the reflected camera. The exterior and interior loading posters also serve as the fallback when WebGL 2 is unavailable.

The six original 1254 × 1254 WebPs in `public/assets/residence` provide the colour artwork. The geometry follows measured features in that artwork. The shader layers the independent 4K grain, bump and roughness detail over the artwork. The texture coordinates are fixed to the mesh, with the frontal projection calibrated for each camera stop. At extreme side angles surfaces that were hidden in the originals can show stretched colour. Keep the camera inside the intended corridor. The hanging cranes have independent pivots, and the kettle steam and dust use additive particles. Reduced motion freezes the animation clock.

`craft-4k.jpg` holds three independent 4096 × 4096 material channels in a single 4:4:4 texture. The red channel carries metal detail from Metal Plate 02, green carries [Bark Willow](https://polyhaven.com/a/bark_willow) from Poly Haven (CC0), and blue is a procedurally generated weave. The shader uses these channels to vary color, roughness and bump according to the finish on each part. Regenerate the file with `node scripts/pack-residence.cjs <scan-directory>` using the original 4K JPG diffuse scans.

Run `node scripts/verify-residence.mjs` with Node 24 or later to check texture dimensions, geometry in both themes, camera continuity and settling at simulated frame rates.

The platform marks come from [Font Awesome Free Brands](https://fontawesome.com/license/free). The contact rooms use GitHub, LinkedIn, Instagram, Threads and X brand paths with a separate envelope symbol for email.

## ImageGen prompts

### Ridges

Photographic 2.35:1 wide landscape plate, the deep blue misty Japanese mountains with NO buildings and NO moon. Preserve these same atmospheric blue soft misty ridges and distant peaks in the center and lower center of the frame. Fade upward to dark hazy navy blue sky. No sea. Dense autumn cedar forests, red maple tree clusters on the far left, atmospheric soft detail mist in the valley. Clean uninterrupted mountain ridges, realistic. No houses, no text or people or lights. Cinematic realistic depth and clouds in valleys.

### Moon

Create a photorealistic 16:9 sky plate, tight zoom on JUST the large red moon and sky with the wispy clouds from this scene. Large pinkish-red lunar disc with intricately detailed craters, center of moon at 50% width and 48% height and diameter 65% of the frame HEIGHT. Some very fine silky streaks of mist across the bottom fifth of the moon. Rest of frame clear open deep navy blue twilight sky, fading to dark blue grey at bottom. NO landscape, NO land, trees, NO horizon, NO buildings. Clean and subtle. Full bleed. High detail.

### Estate at dusk

Create a new ultra-wide 2.35:1 cinema-scope photographic plate of ONLY the lower hillside area of this scenery; zoom WAY IN at lake level so the entire sky and moon are out of the frame. Atmospheric real photography in blue hour Japan. The UPPER HALF is misty blue gray layers of densely forested cedar mountains fading upward into empty blue slate fog right up to the top edge. NO sky, moon, sun, red leaves hanging from above or snow. Lower half shows a lush forest with a few red autumn maple trees and a grand Japanese samurai mansion on the far shore. The center of the mansion must be at the EXACT HORIZONTAL CENTER of the image. Mansion fills about 47% of total image width and approx 50% of the height from apex to base. Frontal symmetrical view exactly, shoji screens glowing warm amber, ornate dark tiled roof curving up at the ends, bronze ridge finial low stone foundation, lanterns and moss. Shoreline precisely at 96% height. Only a tiny narrow sliver of water along bottom. Exceptional photographic detail, fine tilework. No reflections, no torii gates, no text, statues, people or boats.

### Estate at dawn

Change ONLY the lighting and time of day to glowing golden sunrise in the mountains. Warm misty golden sunbeams shine from off frame upper RIGHT over the forest onto the roof. Luminous honey-colored mist, pine green trees, autumn foliage, delicate warm highlights on roof tiles. Do not include the sun itself. Match EXACTLY the geometry and composition of this wide plate, keep architecture, shapes, foliage and same precise waterline. High resolution photograph.

### Samurai alcove

Create a PORTRAIT vertical photograph of just the samurai armor alcove on the RIGHT of this scene. Center the armor and round moon window. Frontal symmetrical elevation. Top edge dark wood lintel, black wooden columns forming both left and right edges, floor begins EXACTLY at the very bottom edge, armor standing on a wide black lacquered dais with gold family crest on the front. Full red and black samurai armor with gold crescent on the kabuto. Very fine fabric, metal and threadwork and outstanding details and red maple. No text. Show entire helmet, boots, moon window and platform. Preserve reference lighting and realism. No bonsai or lamps, no other objects in the frame. Vertical 3:4 composition.
