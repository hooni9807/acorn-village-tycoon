# 도토리 마을 아트 제작 기록

마을과 농장 그림 8종은 내장 이미지 생성 도구(image_gen)로 만들었습니다. 저장소 안의 경로를 기준으로 적었습니다. 마을과 농장 배경, 첫인사 외의 파일은 투명 배경입니다. `public/sprites.js`는 스프라이트 시트에서 필요한 영역을 골라 그립니다. 바탕화면 아이콘 `public/acorn.ico`는 게임의 도토리 아이콘을 사용합니다.

`public/art/collect-burst.png`는 [pixelfx](https://github.com/patch-gg/pixelfx)의 pickups/collect-burst 효과를 렌더링했습니다. 배포 조건은 [MIT 라이선스](public/art/pixelfx-license.txt)에 있습니다. [Jua](https://github.com/google/fonts/tree/main/ofl/jua)는 WOFF2로 변환했으며 [글꼴 라이선스](public/Jua-OFL.txt)를 함께 제공합니다.

## 플레이어와 주민의 걸음걸이

`public/actors.js`에서 동물 10종과 항구 동행의 얼굴, 무늬, 팔다리, 꼬리를 SVG 경로로 직접 그립니다. 옆모습과 뒷모습은 별도 경로를 사용하며, `public/actors.css`에서 양발의 디딤과 팔의 흔들림을 반 주기씩 엇갈리게 합니다. `public/art/crystal-cave.svg`는 수정 던전 전용으로 그린 배경입니다.

## 최종 생성 프롬프트

### `public/art/meadow.png`

```text
Use case: stylized-concept. Asset type: full bleed 16:9 landscape environment tile map for a cozy high-end pixel art village management game. Generate ONLY the beautiful playable meadow environment. Aerial 3/4 overhead orthographic old-school garden RPG view looking down at the grass, NO horizon or sky. A very large sunny empty spring apple-green grassy woodland clearing occupies most of the image, especially the central 70% width and 75% height, with a SINGLE straight warm light honey sandy footpath crossing horizontally from edge to edge at exactly the vertical midpoint, 8% height, little pebbles. Continuous grass on either side of that road. Exactly at the FAR LEFT along the edge (x 5-11%) is a winding narrow sparkling turquoise creek, descending a tiny waterfall near upper left then running down the left margin with a charming horizontal wooden bridge where the path crosses. Richly detailed borders on all four edges with layers of lush round deciduous trees and leafy bushes, darker teal shadows, a few pink cherry blossom trees and cream dogwood trees, tree stumps, tiny mushrooms, fireflies, clusters of little white daisy and peach flower pixels, a few small rocks, short stretches of wooden picket fences on periphery. Subtle dappled sunlight. Center must remain VERY open, clean, light low contrast grass, a few scattered tiny grass blades. Deliberate graphic shapes, meticulous hand-placed chunky square pixels in clusters, reminiscent of a beautifully art directed 32-bit farm RPG at 640x360 enlarged with nearest neighbor. Sunlight from upper left, colorful jewel greens, turquoise shadow, mint and buttery gold light. Heartwarming, slightly whimsical. No buildings whatsoever, no additional paths, no large objects in center, no objects interrupting path, no characters, no lettering, no UI, no grid, no plots, no watermark. Wide horizontal format.
```

### `public/art/shops.png`

```text
Use case: stylized-concept. Production sprite sheet for a cozy woodland tycoon game on a TRANSPARENT background. Landscape canvas 3:2. Precisely SIX isolated miniatures in an aligned grid of 3 columns by 2 rows, each centered in its own equal square cell with ample transparent gutter all around. No borders or gridlines. Absolutely no text. Every sprite is separate, fully visible and disconnected. Straight on from front slightly top down, see the front and roof, no side walls, orthographic. Professional richly shaded hand drawn chunky 32-bit pixel art like a beautiful classic farming game, distinct large pixel clusters, crisp dark plum brown pixel outlines, charming, round, handcrafted, high silhouette readability when tiny, warm afternoon sunlight, vibrant harmonious colors. Art direction oak wood beams, glowing windows, whimsical, botanicals, flower pots by stairs. No ground plane except a tiny tuft of grass at each base.
Top row left: an acorn seller's rustic market stall with red and vanilla striped scalloped awning and a giant acorn roof sign, trays of browns and golden acorns and produce overflowing.
Top row middle: a cottage garden full to bursting with magenta coral and yellow flowers inside low white picket fence with a rose arch trellis in back.
Top row right: a cute substantial cafe cottage with a steep teal turquoise tiled roof, a giant coffee cup sign, chimney, yellow striped awning and a table.
Bottom row left: honey shop cottage with a round golden beehive shaped roof, and tiny bees.
Bottom row middle: a tall beautiful timber observation tower with violet tiled roof and a gold telescope, tiny pennant flag.
Bottom row right: empty building site with ONLY low wooden pegs, ropes, short log stack, tufts of grass and a blank wooden construction sign in the center showing crossed hammer and saw icon.
Keep sprite footprints equally wide, 80% of each square. No people, no backdrop, no landscapes, no typography, no extra floating items. Transparent alpha.
```

### `public/art/welcome.png`

```text
Use case: illustration-story. A very wide panoramic 2.5:1 storybook pixel art header illustration for a cozy village simulation game's welcome dialog. A single irresistibly cute fluffy orange squirrel village ranger with giant curled tail, round cream cheeks and white belly, glossy black eyes, tiny open smiling mouth, pink cheeks, teal scarf and a little brown acorn cap with a green sprout. Facing the viewer and waving with one paw, holding a golden acorn in the other. Centered portrait fills the middle third of the banner, upper body peeking above a wooden fence in a gorgeous, lush sunny countryside, with a tiny red-roof timber cottage on the left, river glimmering and a small wooden bridge on the right, rolling green hills, daisies, blue sky, puffy clouds and sunbeams through the framing oak branches, golden leaf motes. Looks like a premium hand-pixeled 32bit cozy RPG opening. Very clear bold graphic silhouette, crisp dark brown pixel outline, chunky visible square pixels, vibrant grass green, teal shadows and warm amber. Whimsical cheerful spring afternoon. Edge to edge. Keep ears 10% away from top edge. No text, no buttons or UI, no logo or watermark, no speech bubble, no borders.
```

### `public/art/orchard.png`

```text
Use case: stylized-concept. A game sprite atlas with a transparent background, landscape 3:2. Exactly SIX well-separated individual pixel art sprites in 3 columns and 2 rows. Each square cell 512x512 of 1536x1024 with a single centered subject and transparent padding. Each subject is a matching growth stage of a miniature magical oak tree farm plot. Charming sunny classic farming RPG. See front and top surface looking slightly down, directly from front, NOT isometric. All six sprites have the SAME wide oblong raised oval farm bed of rich chocolate soil edged with round stones, tiny grass tufts and tiny white flowers at their baseline. Lush, detailed, clean hand placed chunky pixels with warm dark brown outlines and vibrant green leaves.
Upper left: JUST an empty wide soil bed with little ridges, nothing planted.
Upper middle: one small two-leaf bright green sprout emerging from a large golden acorn in the soil bed.
Upper right: one young sapling with a slender stem and two small clusters of green leaves on soil bed.
Lower left: a stout medium oak tree with a thick trunk and round crown with lush green foliage but NO nuts on a soil bed.
Lower middle: a gorgeously full, lush round oak tree heavy with many large, very visible bright golden orange acorns with brown caps, stout gnarled trunk on soil bed.
Lower right: overgrown soil bed covered in grass and a short rustic wooden picket fence across it with a big golden padlock.
Keep full silhouettes well separated, empty space between, no grid lines, no text, no background, no ground beyond each oval. Transparent.
```

### `public/art/icons.png`

```text
Use case: stylized-concept. A square 4x4 item sprite sheet with perfectly transparent alpha, 16 isolated iconic highly legible item icons for an original cozy forest farm tycoon game. Perfectly aligned exactly FOUR columns and FOUR rows, one isolated icon in the center of each equal square. No grid lines or tiles. 15% padding per icon. Each icon fills its own cell. Each asset simple, instantly recognizable at 40 pixels, thick crispy dark cocoa pixel outlines, meticulously hand placed pixels in graphic clusters. Chunky and charming 32-bit retro game inventory pixel art. Warm rich colors, golden accents, highlights upper left, punchy saturation, nice volumetric shading. Rows are as follows left to right:
row 1) shiny gold coin embossed with a star; plump golden acorn brown cap two green leaves; single chocolate chip cookie; yellow sun with small rays.
row 2) potted two leaf seedling; parchment scroll with red wax seal; cute red roof bakery oven with two loaves of bread; wicker basket full of fruit and veggies.
row 3) hammer and wrench crossed; round gold compass with red needle and blue face; closed green diary with gold clasp; traditional red post box with letter sticking out.
row 4) tiny blue roof cottage; green and gold medal with star; orange squirrel ranger head with acorn cap and teal scarf; small wooden treasure chest full of gold.
Maintain perfect separation of all sixteen items. Transparent background with NO frames, NO letters, no text, no numbers, no UI.
```

### `public/art/friends.png`

```text
Use case: stylized-concept. Production pixel art game character sprite sheet on transparent background. SIX separate and different cute woodland animal villagers, one per cell, exactly 3 columns and 2 rows, on a widescreen 3:2 canvas. Each full body in a simple walk pose, facing RIGHT, slightly turned towards us so we see both eyes and both feet. Cute chibi silhouettes, big round heads, short limbs, inviting bright eyes, blush. Premium 32 bit farming RPG sprite art, crisp chunky pixels, deep cocoa outline, warm sunlight from upper left, colorful. Clear graphic readability when reduced to 50 pixels. NO shadows, no background, no surroundings or props except what they hold.
Top row left: fluffy orange squirrel with a curved tail, cute little acorn cap with sprout and teal scarf.
Top row middle: ivory bunny girl with pink ears, rose dress holding a basket of carrots.
Top row right: cheerful russet fox with orange coat, white-tipped tail, dark blue overalls and a straw hat.
Bottom row left: cute round brown bear in a mint apron with a loaf of bread.
Bottom row middle: bright little yellow chick wearing a light blue scarf.
Bottom row right: white and black calf with a yellow bell and a tiny red backpack.
Six independent sprites well separated by transparent margins. Centered in each cell, 10% padding each. No grids, no labels, no text, no lines separating them.
```

### `public/art/decor.png`

```text
Use case: stylized-concept. A horizontal 3:2 game sprite atlas, transparent alpha, six independent isolated props, three columns by two rows in exact even grid with 10% transparent padding in each cell, no borders. Premium hand-pixelled retro woodland farming RPG pixel art, bright warm sunlight, clean dark brown outlines, high contrast golden glow. Chunky pixel clusters, readable silhouettes, charming. Straight front view slightly from above, no ground or backdrop, no lettering.
Top left: colorful wooden planter box bursting with small pink and white and yellow flowers.
Top middle: rustic oak arrow road signpost pointing to right decorated with green vines and a carved acorn medallion, absolutely no text.
Top right: enchanted tall black iron Victorian street lantern on a pole, lit glowing golden yellow light inside and a leafy vine, romantic.
Bottom left: cute floating bright red and cream striped round hot air balloon carrying a tiny gold present with red ribbon instead of basket. Golden gleams.
Bottom middle: charming small gypsy market caravan with two big wooden wheels, sage green canvas canopy, sells produce from the open counter, little pennants.
Bottom right: beautiful golden straw scarecrow with a cheerful smile, straw sunhat, blue overalls, patches and red scarf.
Sprites must be totally separate, clear space between them, no grid signs no watermark. Alpha background.
```

### `public/art/farm.png`

```text
Use case: stylized-concept. Background map for a cozy pixel-art farming simulation game for growing acorn trees. Wide 16:9 aerial 3/4 overhead orthographic top down view looking at the ground, NO horizon or sky. A welcoming serene EMPTY level soft spring green grass clearing occupying the central 74% width and 72% height. A SINGLE STRAIGHT narrow sandy golden dirt footpath crosses from left to right edge going horizontally at EXACTLY the vertical midpoint of the whole picture, height 8%. Tiny pebbles. Entire middle must remain wide open grass with no objects, just a few tiny clovers and little blades. Borders ONLY at the FAR edges, beautiful rustic farm fences and bundles of hay; far left edge a barn with a red roof and wooden rain barrel partly cropped off; far right edge a small windmill tower amid golden wheat; uppermost and bottommost 12% of frame wooden fences and clusters of rich oak tree canopies with thick leaves, foreground framing sunflowers in corners, golden wheat and tiny daisies. Light and airy. Very detailed, deliberate pixel clusters, distinct chunky square pixels, gorgeous professional hand-placed classic 32-bit countryside RPG scene 640x360 enlarged, gentle warm morning sunlight from left, apple greens and yellow gold, soft teal shadows; no large marks on central grass. Keep all middle EMPTY for gameplay objects to be added. No characters, no buildings in central area, no trees in central grass, no plots or soil beds in the clearing, no other roads, no UI, no logos, no lettering or text. Edge to edge.
```

## 별빛 항구

내장 이미지 생성 도구(image_gen)로 항구 배경 1종과 투명 스프라이트 시트 2종을 만들었습니다. `public/art/firework-burst.png`는 [pixelfx](https://github.com/patch-gg/pixelfx)의 explosions/firework-burst 효과를 렌더링했습니다. [MIT 라이선스](public/art/pixelfx-license.txt)를 함께 제공합니다.

### `public/art/harbor.png`

```text
Use case: illustration-story. Make a stunning very wide 3:1 panoramic location illustration for a premium Korean pixel art woodland village game. A sunny golden late afternoon at a whimsical miniature seaport called the starlight harbor. Richly detailed classical farming RPG 32-bit pixel art, visible crisp square pixels, hand-placed highlights in clusters, bold plum outlines, warm orange highlights with deep teal shadows. Charming wooden fishing sailboat with a large striped cream and vermilion sail and golden star pennant on the left, moored to a wooden pier with barrels and baskets in foreground left, a very cute tiny brown otter sailor waving from the boat. Sparkling turquoise water in middle, lush islands with pink flowers on horizon, puffy clouds and distant seagulls, tall ivory-and-red candy-striped lighthouse glowing on a grassy rocky bluff in right third next to a small village with green teal roofs. Beautiful inviting sunlight. Rich saturated colors. Landscape wide format, edge-to-edge. No letters, no text, no logos or interface elements.
```

### `public/art/voyage.png`

```text
Use case: stylized-concept. Original pixel art production asset sheet for a premium cozy harbor tycoon farming RPG on fully transparent alpha. 3:2 landscape sheet 1536x1024. Exactly SIX separate game item sprites, 3 columns by 2 rows, one centered in each equal square cell. Each sprite has at least 10% transparent margin on all sides. No grid lines. Clean bold dark cocoa outline, saturated rich colors, warm sunlight, clearly visible chunky square pixels as if 64px icons, highly readable at small sizes, charming and detailed, 32bit pixel art. Clear empty space between each subject.
TOP row: left, a little wooden sailboat with cream red striped sail and yellow pennant; center, an isolated tiny lush tropical coral island with a palm and pink corals; right, a tiny isolated golden island with amber crystals and an autumn tree.
BOTTOM row: left, an isolated dark blue mystical moon island with a giant glowing golden crescent ornament and purple night pine trees; middle, a cute red roof white lighthouse shining bright gold light; right, a colorful carnival booth with a blue white striped canopy golden star pennant and a red ticket.
No people, typography, numbers, backgrounds, checkerboard or shading outside each sprite. Transparent.
```

### `public/art/haven.png`

```text
Use case: stylized-concept. Character sprite atlas for a woodland harbor village game, transparent background. Landscape canvas ratio 3:2, exactly six isolated different VERY cute baby animal chibi sprites in 3 columns and 2 rows. Each animal centered in its own equal square with 12% transparent margin all around, silhouettes fully separated. All facing to the right in three-quarter view, both eyes visible. Clear, rich, warm 32 bit pixel art with visible chunky pixels, thick dark cocoa outlines. Adorable big glossy eyes, rosy cheeks.
Upper row left: playful chestnut brown sea otter holding a pink seashell, teal scarf. Middle: snowy white plump seal pup with a blue sailor hat. Right: little spiky hedgehog with apple on spines.
Lower row left: pretty golden honey-colored fawn with little twig antlers, white spots and green leaf scarf. Middle: baby lavender owl with crescent forehead and golden stars on wings. Right: fluffy arctic fox with icy blue tail, dark blue starry cape and golden brooch.
No shadows or scenery. No lettering, no numbers, no labels or frames, no lines separating the animals. No ground. Transparent alpha.
```

## 수호단 원화

수호단을 위해 이미지 생성 도구로 픽셀 아트 시트 세 장을 만들었습니다. 게임은 각 시트의 칸을 배경 위치로 선택하고, 전투 효과와 결계는 CSS와 웹 애니메이션으로 그립니다.

`public/art/guardians.png`에는 숲의 나무 거인, 얼음 게, 여왕벌, 그림자 늑대, 불꽃 용왕, 다람쥐 기사를 가로 3칸과 세로 2칸으로 배치했습니다. `public/art/arenas.png`는 숲 사원과 빙굴, 화산의 가로 풍경을 위에서부터 담았습니다. 황금 수림과 보랏빛 협곡은 색조를 바꿔 표시합니다. `public/art/arms.png`에는 무기와 방어구, 전투 도구를 가로 4칸과 세로 3칸으로 담았습니다.

## 로그인 화면

`public/art/valley.png`와 `public/art/title.png`는 이 게임을 위해 이미지 생성 도구로 제작했습니다. 오른편에는 도토리를 안은 다람쥐와 참나무집을 그리고 왼편 하늘에는 로고를 놓을 자리를 남겼어요. 제목은 도토리 두 알, 참나무 잎과 초록 리본을 곁들인 투명 한글 로고입니다.

## 숲속 축제

`public/art/festival.png`는 네 장의 장면을 2행 2열로 배열한 새 픽셀 아트입니다. 요리사 다람쥐와 산딸기 파이, 숲속 고가 철도의 토끼 기관사, 산호섬으로 출항하는 수달, 달빛 문과 마법사 올빼미를 그렸습니다. 노을 낚시 대회는 기존 연못 캔버스와 계절 팔레트를 사용합니다.

## 수정 던전과 장비 제작소

수정 동굴 배경과 광맥은 직접 작성한 SVG입니다. `public/art/crystal-cave.svg` 위에 `vein.svg`를 세 곳 배치하고, 모험 광장과 대기실에서도 같은 광맥을 표시합니다. 대기실은 캐릭터의 실제 의상과 준비 상태를 함께 표시합니다.

`sun-blade.svg`와 `ember.svg`에는 불꽃과 태양의 금빛을, `moon-mail.svg`와 `scale.svg`에는 달과 푸른 비늘을 사용했습니다. 장비 미리보기의 빛 효과와 움직임은 `public/workshop.css`에서 제어하며 기기의 동작 줄이기 설정을 따릅니다.

## 갈림길과 이동 장면

`public/art/roads`의 WebP는 기존 그림을 작게 잘라 만든 파일입니다. 항구, 전투 배경, 축제, 로그인, 마을 그림에서 장면 배경을 가져왔고, 풀밭과 흙길, 참나무는 마을, 농장, 재배 그림에서 잘랐습니다. `snow.webp`는 마을 언덕 그림의 풀과 흙을 눈 색으로 바꾼 것이고, `cave.webp`는 전투 배경의 푸른 빙굴입니다. 던전의 몬스터와 보물, 눈썰매, 온천, 동굴 입구, 별점 카드도 `public/realm.js`에 직접 작성한 SVG입니다. 세계수, 황금 도토리, 갈매기, 박쥐, 달, 구름, 나비와 떠다니는 잎은 직접 작성한 SVG입니다.

## 원정과 토벌 일러스트

`public/art/expedition/`에 이미지 생성 도구로 만든 원본 시트를 개별 WebP로 분리했다. `boss-0`부터 `boss-10`은 boss.mjs 순서, `arena-0`부터 `arena-5`는 원정 순서, `gear-0`부터 `gear-57`은 Raid.gear 순서다. 전리품은 Raid.trophies의 키를 쓴다. 수호자 시트의 보물 상자는 제외했다.

### 생성 프롬프트

Original high-end Korean fantasy RPG monster sprite atlas. Landscape 3:2, EXACTLY 3 columns 2 rows, six independent full-body boss illustrations on transparent alpha. Each centered in its equal square cell with comfortable 9% clear padding on ALL sides. No overlap, no shadow, no text, no UI. Gorgeous collectible JRPG hand-painted cel art, thick dark aubergine contour, bold compact powerful silhouettes, larger heads, expressive fierce eyes, vivid luminous facets, rich jewel colors, polished gold trim, crisp high contrast highlights, intricate yet readable at 100px. Front facing combat poses. Row major: 1 massive volcanic obsidian idol with eight detached lava stone fists in fan and glowing furnace heart, gold temple crown. 2 turquoise ocean hydra with exactly three long dragon necks and three roaring heads, white fins. 3 pale silver haired gothic vampire sorceress black and ruby dress with bat wings and scarlet crescent staff. Bottom row: 4 pink haired rose dryad empress in giant blooming magenta rose skirt with emerald thorn tendrils and gold crown. 5 colossal obsidian armored meteor tyrant knight with burning orange comet mane, blazing star visor and amethyst pauldrons. 6 ethereal lavender haired dream queen with huge lilac and blue butterfly wings, gold moons and flowing star gown.

Original high-end Korean fantasy RPG monster sprite atlas. Landscape 3:2, EXACTLY 3 columns 2 rows, six independent full-body boss illustrations on transparent alpha. Each centered in its equal square cell with comfortable 9% clear padding on ALL sides. No overlap, no shadow, no text, no UI. Gorgeous collectible JRPG hand-painted cel art, thick dark aubergine contour, bold compact powerful silhouettes, larger heads, expressive fierce eyes, vivid luminous facets, rich jewel colors, polished gold trim, crisp high contrast highlights, intricate yet readable at 100px. Front facing combat poses. Row major: 1 ancient oak stump king with green leafy crown, moss beard, wooden root fists. 2 armored blue glacier crab with huge crystalline ice claws. 3 golden honeybee queen with black stripes, fluffy collar, crown, translucent wings and stinger. Bottom row: 4 snarling indigo shadow wolf with violet spectral mane. 5 red and gold fire dragon king with horns, flame wings. 6 golden acorn shaped royal treasure chest.

Original fantasy RPG inventory sprite atlas on transparent alpha. Exact square 4 columns x 4 rows perfectly evenly spaced. 16 separate objects, one centered in each square with generous 12% empty padding per side. No text, no frames, no background, no particles or shadows. Premium Korean JRPG hand painted chunky cel shaded loot icons, thick very dark aubergine outline, rich jewel colors, bright gold filigree, crisp specular highlights, magical facets, bold readable silhouettes at 48px. Weapons diagonal up-right. Empty wearable gear without wearer. EXACT order: 1 silver blue dawn sword, red lotus battleaxe, green pine recurve bow, blue moon crystal staff. Row 2 green leaf leather cuirass, silver fortress plate armor, violet star cloak, blazing sunrise gold sword. Row 3 silver moon scale armor, world tree branch staff, green leaf cape, acorn earring. Row 4 mist turquoise harpoon, sunset coral scale vest, pearl necklace, emerald vine bow.

Original fantasy RPG inventory sprite atlas on transparent alpha. Exact square 4 columns x 4 rows perfectly evenly spaced. 16 separate objects, one centered in each square with generous 12% empty padding per side. No text, no frames, no background, no particles or shadows. Premium Korean JRPG hand painted chunky cel shaded loot icons, thick very dark aubergine outline, rich jewel colors, bright gold filigree, crisp specular highlights, magical facets, bold readable silhouettes at 48px. Weapons diagonal up-right. Empty wearable gear without wearer. EXACT order: 1 moss green hood, raspberry earring, giant amethyst geode hammer, miner hardhat with headlamp. Row 2 purple ore leather belt, golden wheat sickle, farmer straw hat, sun medal. Row 3 cast iron frying pan, teal cafe apron, coffee cup medal, pink coral pirate cutlass. Row 4 navy captain tricorne, gold anchor necklace, colorful festival hand cannon, red festival tailcoat.

Original fantasy RPG inventory sprite atlas on transparent alpha. Exact square 4 columns x 4 rows perfectly evenly spaced. 16 separate objects, one centered in each square with generous 12% empty padding per side. No text, no frames, no background, no particles or shadows. Premium Korean JRPG hand painted chunky cel shaded loot icons, thick very dark aubergine outline, rich jewel colors, bright gold filigree, crisp specular highlights, magical facets, bold readable silhouettes at 48px. Weapons diagonal up-right. Empty wearable gear without wearer. EXACT order: 1 red ribbon ring, cyan rune greatsword, cyan rune plate armor, cyan rune ring. Row 2 violet star crystal ball, purple astrologer pointed hat, golden crescent earring, ice spear. Row 3 blue fur winter coat, snowflake badge, peach hot springs folding fan, white rolled towel turban. Row 4 jade spa stone belt, obsidian lava temple helmet, quad blade molten battleaxe, turquoise sea dragon necklace.

Original fantasy RPG inventory sprite atlas on transparent alpha. Exact square 4 columns x 4 rows perfectly evenly spaced. 16 separate objects, one centered in each square with generous 12% empty padding per side. No text, no frames, no background, no particles or shadows. Premium Korean JRPG hand painted chunky cel shaded loot icons, thick very dark aubergine outline, rich jewel colors, bright gold filigree, crisp specular highlights, magical facets, bold readable silhouettes at 48px. Weapons diagonal up-right. Empty wearable gear without wearer. EXACT order: 1 turquoise sea dragon trident, vampire crimson moon ring, ruby crescent bat staff, pink rose thorn belt. Row 2 rose thorn bow, black meteor orange star plate armor, flaming meteor greatsword, lavender butterfly earring. Row 3 lilac butterfly crystal orb, gold constellation expedition medal, glowing lava rock heart, turquoise dragon scale. Row 4 crimson crescent moon shard, pink rose thorn, fiery meteor core, vial of lavender butterfly dust.

A game asset background atlas. EXACT grid TWO columns THREE rows of six equally sized seamless edge-to-edge 16:9 landscape illustrations; overall image slightly portrait. No gaps, no borders, no text. Six distinct premium hand painted fantasy RPG boss arenas for a beautiful Korean storybook game. NO characters NO creatures. Beautiful painterly cel shaded scenery, atmospheric perspective with elegant shapes and jewel colors. Each image is a side view with a broad EMPTY horizontal platform at the bottom, central open space softly lit from behind for character placement, detailed dark framing elements at left and right. Top left volcanic basalt stepped temple with lava rivers and burning braziers. Top right turquoise cliffside waterfalls cascading into a grotto at dawn. Middle left gothic spires and red moon through carved cathedral windows. Middle right overgrown ruined palace with giant thorny pink roses in sunset garden. Bottom left meteor shower over floating shattered castle in deep indigo sky with fire and gold. Bottom right ethereal moonlit lilac garden full of luminous blue butterflies and giant wisteria, glittering lake.

Remove the entire white background, all grid lines and shadows. Cut out these six game sprites on true fully transparent alpha zero, clean isolated icons, no backdrop. Preserve the six full original designs and exact 3 columns by 2 rows grid arrangement, leave clear padding between cutouts.

## 원정 공격 연출

public/art/expedition/strike-0.webp ~ strike-5.webp는 보스 원화에서 만든 공격 자세다. 생성 지시문은 아래와 같다.

Create the ATTACK KEYFRAME of this exact 3 columns x 2 rows fantasy game sprite atlas. Redraw all six characters in dramatically different action poses attacking LEFT toward the viewer's left, same identities and armor, same order and size. Isolated cutouts, fully transparent alpha zero background, absolutely no panels or lettering. Keep each body inside its own square with margins. Top left lava titan flings one gigantic foreshortened fist forward to left, other seven fists pulled back. Top middle hydra all three necks lunge to the left jaws open roaring and shooting short jets of blue water. Top right vampire queen swings scarlet crescent staff left with wings flaring and hair flying right. Bottom left rose queen thrusts thorny vines and both hands left. Bottom middle meteor knight swings one huge flaming star gauntlet toward left as cape trails right. Bottom right butterfly queen floating horizontally casting with both hands extended left, wings raised high, hair trailing. Clean edges, true transparent space, no ground.

Remove all white backing and soft shadows. Output isolated sprite cutouts on fully transparent alpha zero background. Preserve all six exact attacking characters in their 3x2 grid, keep a little clear margin between the figures, absolutely no white matte. No props, no backdrop, transparent PNG.

타격 시트 6종은 [PixelFX](https://github.com/patch-gg/pixelfx)의 fire/flame-pillar, water/splash, shadow/dark-explosion, nature/thorns, fire/fire-ring, arcane/mana-burst 효과를 --sheet --no-actor --fps 24 옵션으로 내보냈다. 라이선스는 public/art/expedition/PIXELFX-LICENSE.txt에 있다.

## 무기별 전투 효과

public/art/skills/<장비 번호>.webp는 [PixelFX](https://github.com/patch-gg/pixelfx)의 투명 시트를 16fps로 출력해 게임 크기로 포장했다. 라이선스는 같은 폴더의 LICENSE.txt에 있다. 손동작, 공격 궤적, 기술별 연출은 public/weapon-fx.js에서 그린다.

- 0 — holy/sunburst
- 1 — melee/spin-slash
- 2 — nature/leaf-storm
- 3 — ice/snowflake-burst
- 7 — fire/fire-ring
- 9 — nature/healing-bloom
- 12 — water/splash
- 15 — nature/spore-burst
- 18 — melee/hammer-smash
- 21 — holy/feather-burst
- 24 — explosions/small-explosion
- 27 — melee/double-slash
- 30 — explosions/firework-burst
- 33 — arcane/magic-circle-cast
- 36 — arcane/mana-burst
- 39 — ice/ice-shatter
- 42 — explosions/smoke-bomb
- 46 — fire/flame-pillar
- 48 — lightning/zap-hit
- 50 — shadow/dark-explosion
- 52 — nature/thorns
- 54 — explosions/dirt-explosion
- 56 — holy/heal-aoe

## 강화 광채

장비별 광채는 gear-light.js의 SVG와 CSS로 그린다. 강화 성공 순간의 art/skills/forge-burst.png는 [PixelFX](https://github.com/patch-gg/pixelfx)의 pickups/collect-burst를 24fps로 내보냈다. 라이선스는 같은 폴더의 LICENSE.txt에 있다.

## 장비 창고 일러스트

public/art/expedition/ — leaf, pearl, sap, core, wheat, syrup, coral, ribbon, rune, star, frost, steam, vault, anvil, satchel, coins (.webp)

A professional game asset atlas, exactly FOUR columns and FOUR rows in a square, 16 individual inventory icons, each centered in its own equally sized square. TRUE TRANSPARENT ALPHA around each object. No backdrop, no frames, no ground, no UI text, no boxes except the specified chest, no numbers, no floating particles. Clean generous clear space 12% on all four sides of every cell. Premium hand painted high-end Korean fantasy roleplaying game item art for a cozy acorn village, bold chunky cel-shaded dark aubergine ink contours, warm honey gold filigree, luminous saturated jewel facets, bright white polished edge highlights and strong silhouette readable when very small. Each a single distinct iconic object. EXACT row-major order:
Row 1: single magical GOLD oak leaf with emerald veins; one iridescent pearl nestled in an open aqua shell; big translucent emerald sap droplet enclosing a tiny glowing leaf; rugged dark bronze geode rock split open with a cluster of bright cyan crystal shards.
Row 2: small tied sheaf of golden wheat; miniature round glass bottle of amber acorn syrup with acorn stopper; bright pink branching coral with starfish; gorgeous red festival ribbon bow with gold trim.
Row 3: dark slate rune tablet with cyan carved spiral glyph; gold four point celestial star crystal with violet center; exquisite six point blue snowflake crystal; smooth stacked jade hot spring pebbles with three curling wisps of pastel steam.
Row 4: closed treasure chest with gold oak leaf trim and glowing aqua acorn lock; small angled artisan hammer with gold trim and blue gem on steel anvil; warm leather satchel with acorn clasp; cluster of shining gold acorn coins.

### 전투 상점과 강화소

OpenAI ImageGen · `public/art/expedition/{potion,tonic,dew,stone,shard,coin,merchant,swords,market}.webp` · 3×3 시트에서 분리 후 WebP로 변환.

Square 3 by 3 RPG inventory sprite sheet. Exactly nine single icons in nine equal square cells, perfect grid with 3 columns and 3 rows. TRUE fully transparent alpha zero blank background, absolutely no frames, shadows, lettering or UI. Keep 12 percent empty space around each icon on EVERY side, objects centered and equal visual weight. Beautiful premium hand-painted Korean fantasy RPG icons for a cozy acorn village, chunky dark aubergine outlines, rich jewel colors, warm honey gold filigree, crisp faceted highlights and clear bold silhouettes at tiny size. Row one: round glass flask of crimson raspberry healing potion with cork, pink berry and leaves; angular blazing orange courage elixir bottle with golden flame crest and wing handles; elegant teardrop glass vial of glowing sky-blue dew with silver white lily and tiny pearl stopper. Row two: glorious violet amethyst upgrade crystal with a golden upward chevron carved on it; glowing emerald green shield-shaped protection gemstone in ornate gold rim with a white star; elaborate circular gold coin with embossed acorn. Row three: charming smiling cinnamon squirrel merchant bust wearing purple velvet merchant cap with gold acorn brooch and cream scarf; pair of crossed short silver swords with red gemstone hilts; handsome small purple-roofed shop with striped gold awning and oak leaf sign. Transparent cutouts.

### 월드 보스 6종

OpenAI ImageGen · `public/art/expedition/boss-11.webp` ~ `boss-16.webp` · 투명 시트에서 분리한 512px WebP.

Professional ultra polished Korean dark fantasy martial arts action RPG boss character sprite sheet, transparent PNG landscape 1536x1024. SIX full body isolated character cutouts, three columns and two rows of equal square cells exactly, each subject contained within its cell with transparent gaps at every boundary, no overlap or cropped extremities. NO text NO interface NO logos NO ground NO backgrounds. All are intimidating adult endgame supervillains, incredibly powerful, dramatic poses viewed from below facing left three-quarter, very different silhouettes, chunky readable proportions 4 heads tall, crisp dark exterior contours, masterful painterly high contrast cel shading, metal sparkles, luminous rim light, saturated glowing magic contained close to bodies, beautiful premium Korean RPG character art. CLEAR SPACING. 
Top left: EMERALD NECROMANCER, gaunt floating death sorcerer, black tattered hood with skull mask, burning green eyes, bony hands, vertical skull staff of green ghost flame, two tiny spectral skulls around shoulders, triangular ragged cape.
Top middle: CRIMSON BLOOD DEMON warlord from murim wuxia, pale handsome adult male villain with wild long flowing white hair, red eyes, dark red armor and huge curved crimson crescent saber slashing in an arc of red energy around his body, charging.
Top right: DEEP BLUE STORM SHOGUN, massive navy samurai in intricate plate armor, huge crescent moon kabuto helmet, fierce oni mask, icy blue lightning on long horizontal katana in low sword stance.
Bottom left: OCHRE SHAOLIN GRANDMASTER, bald colossal muscular bronze-skinned senior monk, thick white eyebrows, long white beard, saffron robes over one shoulder, giant dark wooden prayer beads, one huge foreshortened glowing golden open palm aimed at viewer, floating stone fragments, no weapon.
Bottom middle: IVORY SOLAR VALKYRIE, fierce adult female celestial knight in gleaming fully covering white gold armor, tall raised golden sun spear, white feather wings spread upwards in V, gold sun halo.
Bottom right: VIOLET VOID EMPEROR, towering hulking black armored tyrant on hovering obsidian throne, spiked black crown and closed helmet, violet eyes, enormous angular pauldrons, hands on armrests, purple-black eclipse with luminous violet rim behind him, majestic final boss. Black and purple. No repeating faces, costumes, silhouettes. True alpha transparent between and around each of six icons.

### 월드 보스 공격 자세

OpenAI ImageGen · 기존 월드 보스 시트를 참조해 제작한 `public/art/expedition/world-strike-0.webp` ~ `world-strike-5.webp`.

Create a second ANIMATION SPRITE SHEET for the 6 original characters in reference, in NEW powerful full body striking poses. Transparent landscape PNG exact THREE columns and TWO rows, 1536 x 1024, 512x512 square invisible cells. Each sprite MUST occupy only 78 percent of its cell, padding at all sides including center gutters, clean TRANSPARENT BACKGROUND. All six attack toward screen LEFT. Keep reference clothing and identity and detailed premium Korean dark RPG rendering, same order. No scenery, NO background haze, no words, no separate projectiles. Top left: hooded skull necromancer hunches and aims emerald flaming skull staff diagonally down LEFT, bony hand grasping out. Top center: white haired red armored blood demon swordsman deep twisting horizontal lunge with curved red saber extended LEFT in a finishing slash, hair trailing right. Top right: horned navy samurai in lightning armor lunging LEFT with bright blue katana in overhead downward chop. Bottom left: massive bald elderly shaolin abbot yellow robes and beads, deep horse stance thrusting huge open golden palm to LEFT, other arm drawn back. Bottom center: winged white gold female solar valkyrie in downward diagonal dive aiming her holy spear to lower LEFT wings swept back up. Bottom right: dark violet armored eclipse emperor risen from throne, arm lifted summoning a tiny black hole above clawed gauntlet, purple cape flares. Make each entirely visible and completely separated.

### 마을 메뉴

OpenAI ImageGen · `public/art/dock/` · 하단 메뉴 아이콘 6종. `art/compact/`는 기존 PNG 17종을 같은 해상도의 WebP로 변환한 배포용 파일입니다.

Generate a high-end set of six hand painted original whimsical Korean acorn village tycoon RPG toolbar icons, transparent landscape PNG 1536x1024, exact 3 columns 2 rows equal square cells, each object isolated and centered with 14% completely empty transparent padding on every side. Bold chunky dark warm brown contour lines, sophisticated saturated jewel colors, soft bevels and crisp large highlights upper left, lush cozy forest theme. Quick readability at tiny 40px, no tiny clutter. Top row: (1) a single round caramel acorn-shaped cottage with crimson shingle roof, chimney and luminous yellow round window, (2) small patch of rich earthen farmland with a large sprouting bright green twin leaf sapling and a golden acorn, (3) folded old parchment treasure map with a bright red map location pin and turquoise winding river. Bottom row (4) inviting market stall with striped ruby awning, golden coins, violet potion bottle, (5) closed teal leather ledger with a brass acorn clasp and diagonal golden quill pen, (6) two adorable forest squirrel faces together, one chestnut and one ivory, a small green chat bubble floating between their heads. No text, no letters, no UI frame, no tiles or badges, NO ground shadows. True alpha transparent background.

### 생활 모드 초월 장비

OpenAI ImageGen · 4×3 시트 3장에서 `public/art/expedition/asc-{0..2}-{0..11}.webp` 36종으로 분리.

Transparent landscape sprite atlas of exactly TWELVE isolated TRANSCENDENT equipment icons in 4 COLUMNS and 3 ROWS, equal invisible square cells. 4 across, 3 down. Original Korean fantasy forest RPG, premium hand painted legendary loot with intricate faceted crystal details, polished bright colors, celestial golden ornament filigree, chunky bold dark brown outlines, cute stylized strong iconic silhouettes at tiny size. Each object centered within its cell and full object never cut off, 14 percent completely transparent margins. No backgrounds, no light haze, no borders, NO text, no people. Long weapons point diagonally up right with grips at lower left. Top row left to right: jade world tree staff crowned by golden acorn; turquoise mist pearl fishing trident; emerald thorn bow; massive violet quartz mining hammer. Middle row: golden wheat scythe; black enchanted frying pan with coffee bean crest and orange fire; coral pirate cutlass; magenta carnival fireworks hand cannon. Last row: blue ancient rune greatsword; purple astral crystal orb; ice crystal spear; red hot spring folding fan.

Transparent landscape sprite atlas of exactly TWELVE isolated TRANSCENDENT equipment icons in 4 COLUMNS and 3 ROWS, equal invisible square cells. 4 across, 3 down. Original Korean fantasy forest RPG, premium hand painted legendary loot with intricate faceted crystal details, polished bright colors, celestial golden ornament filigree, chunky bold dark brown outlines, cute stylized strong iconic silhouettes at tiny size. Each object centered within its cell and full object never cut off, 14 percent completely transparent margins. No backgrounds, no light haze, no borders, NO text, no people.  Top row left to right: emerald world tree leaf cape; blue orange fish scale vest; forest hood; purple crystal miner helmet. Middle row: golden wheat straw hat; espresso cafe battle apron; coral admiral hat; magenta festival coat. Last row: blue runic plate chest armor; purple wizard hat; frost fur coat; steaming red and ivory turban.

Transparent landscape sprite atlas of exactly TWELVE isolated TRANSCENDENT equipment icons in 4 COLUMNS and 3 ROWS, equal invisible square cells. 4 across, 3 down. Original Korean fantasy forest RPG, premium hand painted legendary loot with intricate faceted crystal details, polished bright colors, celestial golden ornament filigree, chunky bold dark brown outlines, cute stylized strong iconic silhouettes at tiny size. Each object centered within its cell and full object never cut off, 14 percent completely transparent margins. No backgrounds, no light haze, no borders, NO text, no people.  Top row left to right: pair of green golden acorn earrings; pink pearl necklace; red berry earrings; violet gemstone belt. Middle row: golden sun medal pin; espresso cup medal pin; turquoise anchor necklace; magenta ribbon ring. Last row: blue rune ring; purple crescent earrings; ice snowflake badge; red volcanic gemstone belt.

### 영구 특별 아이템

OpenAI ImageGen · `public/art/expedition/asc-seal-0.webp` ~ `asc-seal-11.webp`.

Landscape transparent sprite sheet with TWELVE distinct collectible magical relics for a high quality cozy Korean acorn village RPG. Four columns three rows exactly, equally spaced square cells. Floating isolated collectible charms, one per cell, clear transparent margins at least 14% all around EACH illustration. No letters, text, interface, borders or ground. Deep warm brown ink contour lines, polished luminous precious stones, chiseled gold ornaments and color coded highlights, strong iconic silhouettes, magical rich jewel colors, hand painted cute extremely readable. Top row, left to right: (1) lime glowing sprouting seed heart, (2) celestial turquoise pearl with crescent, (3) a tiny forest spirit inside a leafy green flame, (4) brass deep mine compass with bright blue crystal needle. Middle row: (5) golden wheat sheaf crest, (6) golden miniature hand crank coffee roaster spilling coffee beans, (7) coral and blue ocean lantern, (8) violet carnival firework medal. Bottom row: (9) ancient royal purple dungeon key, (10) navy and gold starry astrolabe pocket watch, (11) pair of ice crystal wings, (12) steaming red volcanic incense burner. Transparent background.

- `public/art/expedition/crest-1.webp` – `crest-10.webp`: original transparent ascension emblems generated with OpenAI ImageGen, sliced and encoded as WebP.
