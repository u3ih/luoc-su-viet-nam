<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Hướng dẫn cho AI agent — Lược sử Việt Nam

File này dành cho AI agent (Claude Code, Cursor, Copilot, Codex…) và cả người đóng góp code. Đọc hết trước khi sửa bất cứ thứ gì. Khi quy tắc ở đây mâu thuẫn với thói quen chung của bạn, **làm theo file này**.

## 1. Dự án là gì

Web kể chuyện lịch sử Việt Nam bằng cảnh 3D tương tác. Cuộn trang thì máy quay bay qua các phân cảnh; người xem có thể tự tay tác động vào cảnh (ví dụ kéo cho nước triều rút). Đây là dự án cộng đồng: nhiều người cùng viết chương, nên **tính nhất quán và khả năng tái sử dụng quan trọng hơn sự khéo léo riêng lẻ**.

- **Chỉ có frontend.** Next.js 16 (App Router) xuất file tĩnh ra `out/` (`output: "export"`), deploy lên Vercel qua GitHub. Đừng chuyển về chế độ server/ISR hay bật `cacheComponents`: bot quét cả nghìn trang sẽ ăn hết hạn mức ISR Reads. Không có backend, database hay API route. Đừng thêm.
- **Stack:** Next.js 16 · React 19 (React Compiler bật) · TypeScript strict · Three.js (thuần, không React Three Fiber) · GSAP (ScrollTrigger, SplitText) · Lenis · Blender 5 (Python) để làm model · gltf-transform.
- **Ngôn ngữ:** giao diện, nội dung và comment trong code viết bằng **tiếng Việt có dấu**. Tên biến/hàm bằng tiếng Anh; tên đạo cụ/asset có thể dùng tiếng Việt không dấu (`thuyen_ngo`, `bui_tre`).

## 2. Bản đồ thư mục

```
content/                         NỘI DUNG — mỗi chương một thư mục, tên thư mục = slug (KHÔNG đánh số)
  bach-dang-938/
    story.md                     lời kể (Markdown, đọc trên GitHub) — NGUỒN DUY NHẤT của chữ; cuối có "## Ôn tập"
    story.en.md                  bản dịch tiếng Anh, cùng id phân cảnh → /en/chapter/<slug>
    scene.config.ts              keyframe máy quay + tham số, khớp theo id phân cảnh
    scene.ts                     SceneSetup: dựng cảnh 3D của chương
    terrain.ts, actors/*.ts      thành phần riêng của chương
  _mau/                          mẫu chương tối giản (chép để tạo chương mới)
  lo-trinh.md                    lộ trình: mọi sự kiện lịch sử theo thời gian + toạ độ, địa chỉ (trang /lo-trinh)
  lo-trinh.en.md, hanh-trinh.en.md  chữ tiếng Anh của lộ trình, hành trình (khớp theo sort / id) → /en, /en/roadmap
  hanh-trinh.md                  hành trình chọn sẵn (chuỗi chương theo chủ đề) ở trang chủ
  nhan-vat.md                    nhân vật xuất hiện ở nhiều chương → "Cùng nhân vật" cuối chương
  phuong-phap.md                 trang /phuong-phap (cách viết, chọn nguồn, giới hạn)
  registry.generated.ts          TỰ SINH bởi scripts/gen-content.mjs — không sửa tay
  README.md                      đặc tả định dạng story.md (đọc trước khi sửa nội dung)

src/
  app/                           route: / (trang chủ), /chuong/[slug], /chuong/[slug]/ban-chu (bản chữ, không 3D), /lo-trinh (bản đồ),
                                 /dong-gop (việc cần giúp), /phuong-phap, /en, /en/roadmap, /en/chapter/[slug] (bản tiếng Anh); sitemap, robots, manifest,
                                 llms.txt, llms-full.txt (GEO), tim-kiem.json, en/search.json (chỉ mục tìm nhanh), icon.svg / apple-icon.png / favicon.ico
  core/                          BỘ KHUNG DÙNG CHUNG cho mọi chương
    types.ts                     kiểu dữ liệu: ChapterText, Beat, Keyframe, SceneConfig, MOOD
    shot.ts                      shot(): dựng keyframe cho scene.config.ts (không import three)
    content/                     parse story.md, lo-trinh.md (server-only), nạp chương, link GitHub, JSON-LD (seo.ts), llms.ts
    engine/                      Engine (render loop, camera spline, chất lượng thích ứng), assets (GLB), World/Actor
    world/                       thành phần cảnh tái sử dụng: sky, water, terrain, dust, props, grass, birds, foliage, rocks, atmosphere
    story/store.ts               trạng thái chung UI ↔ engine (t, inputs, signals)
    story/progress.ts            tiến độ xem từng chương — chỉ lưu localStorage trên máy người xem
    audio/                       giọng kể (file mp3 thu sẵn, dự phòng Web Speech; speakable.ts đổi số → chữ), âm thanh nền tổng hợp
    ui/                          component React dùng chung: StoryShell, Hero, BeatSection, ornaments…
  site.config.ts                 tên miền, repo GitHub, lộ trình chương

blender/
  lib/vn.py                      thư viện dựng model + BẢNG MÀU chung
  assets/<ten>.py                mỗi file sinh một model (hàm build())
  sources/<ten>.blend            model làm tay (tuỳ chọn)
  previews/                      ảnh xem trước tự render
public/models/<ten>.glb          model đã tối ưu (artifact — commit vào repo)
public/geo/                      dữ liệu bản đồ: Natural Earth (biên giới, bờ biển), OSM (34 tỉnh, 3.321 xã) — xem README trong đó
public/anh/                      ảnh chia sẻ từng chương — TỰ SINH lúc build bởi scripts/gen-og.mjs, không commit
vercel.json                      redirect (static export không hỗ trợ `redirects` trong next.config.ts)
scripts/                         gen-content.mjs, gen-og.mjs, build-assets.mjs, geo-osm.mjs, geo-dia-chi.mjs
```

## 3. Lệnh

| Lệnh | Khi nào |
|---|---|
| `pnpm dev` | chạy local (tự sinh registry trước) |
| `pnpm content` | sau khi thêm/đổi tên thư mục chương hoặc `slug` |
| `pnpm content --check` | CI: báo lỗi nếu registry lỗi thời |
| `pnpm typecheck` | kiểm tra kiểu |
| `pnpm check-ui` | kiểm tra design system: không import thẳng `next/link`/`next/image`/hoa văn, không viết `<a>`, `<img>`, `<svg>`, lớp `.btn`/`.chip`/`.kicker` bằng tay (chạy tự động trước `pnpm build`) |
| `pnpm og [slug…]` | dựng ảnh chia sẻ `public/anh/<slug>.png` từ `story.md` (tự chạy trước `pnpm build`) |
| `pnpm build` | build production; **kiểm tra khớp id ↔ keyframe** và lỗi định dạng story.md |
| `pnpm check-story [slug…]` | kiểm tra nhanh story.md / story.en.md (định dạng, ôn tập, id bản dịch) mà không build; `--no-quiz` liệt kê chương chưa có ôn tập |
| `pnpm check-links` | mở thử mọi link nguồn (lo-trinh.md + mục nguồn của chương); chạy hằng tuần trên GitHub Actions |
| `pnpm assets [ten…]` | dựng lại model từ Blender (cần Blender 5.x cài sẵn, hoặc đặt `BLENDER_BIN`) |
| `pnpm tts --lang en [slug…]` | giọng kể tiếng Anh (Kokoro-82M chạy trên máy, cài theo đầu `scripts/tts.mjs`) cho `story.en.md` → `public/audio/<slug>/en/` |
| `GOOGLE_TTS_API_KEY=… pnpm tts [slug…]` | tạo giọng kể mp3 (Google Cloud TTS, giọng neural vi-VN) cho phân cảnh có chữ đã đổi → `public/audio/<slug>/`. Khoá API chỉ đặt trong biến môi trường, không commit. `pnpm tts --dry` để xem phần cần tạo |
| `pnpm geo` | tải lại ranh giới tỉnh/xã từ OpenStreetMap (cache `.geo-cache/`) và ghi lại địa chỉ hiện nay vào `lo-trinh.md`. Hiếm khi cần — chỉ khi địa giới hành chính đổi |

**Trước khi báo xong việc, bắt buộc chạy `pnpm typecheck && pnpm build`.** Nếu có sửa cảnh hay giao diện, mở trình duyệt xem thật (desktop và khổ điện thoại 390px) và nói rõ bạn đã kiểm tra những gì, chưa kiểm tra những gì.

## 4. Quy tắc bất biến

1. **Chữ chỉ nằm trong `story.md`.** Không viết lời kể vào file `.ts` hay `.tsx`. Component nhận chữ qua props từ `ChapterText`.
2. **Mỗi `id` phân cảnh có đúng một keyframe** trong `scene.config.ts`. Đổi `id` thì sửa cả hai nơi. **Không đánh số chương:** thư mục chương trùng `slug`, thứ tự theo `sortYear` trong frontmatter; không viết "Chương I/II…" trong lời kể hay giao diện.
3. **Code chung nằm trong `src/core/`; code riêng của chương nằm trong `content/<chương>/`.** Một chương không được import từ thư mục chương khác. Nếu hai chương cần cùng một thứ, hãy đưa nó vào `src/core/world` hoặc `src/core/ui`.
4. **`src/core` không biết chương cụ thể nào.** Không viết `if (slug === "bach-dang-938")` trong core. Hành vi riêng của chương phải đi qua API `World` (`world.resolve`, `world.signal`, `world.beat`).
5. **Không sửa tay `registry.generated.ts`.** Chạy `pnpm content`.
6. **Model 3D đi qua pipeline Blender.** Không thêm file `.glb` tải từ nguồn ngoài nếu chưa rõ giấy phép. Model mới thì viết `blender/assets/<ten>.py` dùng bảng màu `PALETTE`, chạy `pnpm assets <ten>`, rồi commit cả `.py`, `.glb` và ảnh preview.
7. **Không thêm backend, API route, cơ sở dữ liệu, tracking hay cookie.** (Route `llms.txt`, `sitemap`, `robots`, `tim-kiem.json` chỉ dựng sẵn lúc build từ file nội dung — không phải backend.) Tiến độ xem chương chỉ lưu `localStorage` trên máy người xem, không gửi đi đâu. Ngoại lệ duy nhất: Vercel Web Analytics và Speed Insights (`@vercel/analytics`, `@vercel/speed-insights` trong `src/app/layout.tsx`) — không dùng cookie, không định danh người xem. Không thêm dịch vụ theo dõi nào khác, không gửi sự kiện tuỳ biến chứa dữ liệu cá nhân.
8. **Nội dung lịch sử:** không bịa sự kiện, số liệu hay lời thoại của nhân vật lịch sử. Mọi chi tiết phải có nguồn trong "Nguồn tham khảo". Diễn ý thì ghi `(diễn ý)`. Không chép dài bản dịch hiện đại. Nếu không chắc một chi tiết, **hỏi lại hoặc ghi chú TODO cần thẩm định**, đừng đoán.
   **Quy tắc quan trọng nhất — nguồn và tính khách quan** (đứng trên mọi quy tắc khác về nội dung):
   - **Xác minh nguồn:** chỉ dùng tài liệu chính thống — chính sử (Đại Việt sử ký toàn thư, Khâm định Việt sử thông giám cương mục, Đại Nam thực lục…), sách giáo trình, công trình của học giả/sử gia uy tín, kho lưu trữ quốc gia, bảo tàng, di sản UNESCO.
   - **Trích dẫn rõ ràng:** mỗi chương có "Nguồn tham khảo" ở cuối `story.md`; mỗi sự kiện trong `lo-trinh.md` phải có `nguon:` (link đọc được bản đầy đủ, 1–3 link http/https, cách nhau bằng dấu cách). `pnpm build` báo lỗi nếu thiếu. Link phải mở được và đúng chủ đề — không đoán URL.
   - **Trung lập, khách quan:** lịch sử có nhiều cách diễn giải thì trình bày sự thật, ghi rõ chỗ các nguồn khác nhau (niên đại, địa điểm, số liệu). Không dùng quan điểm cực đoan, từ ngữ kích động, định kiến hay đánh giá chính trị. Truyền thuyết/giai thoại phải gọi đúng là truyền thuyết (`truyen-thuyet`), không viết như sử.
   - **Chủ đề nhạy cảm** (chiến tranh, chính trị, ranh giới lãnh thổ, chủ quyền biển đảo, quan hệ với các nước và dân tộc khác): chọn từ ngữ cẩn trọng, tránh từ gán nhãn (vd. "bình định", "tằm ăn dâu"), dựa vào văn bản pháp lý/quy chuẩn chính thức và nguồn chính thống; mục có dấu hiệu nhạy cảm đặt `status: draft` hoặc ghi TODO cần thẩm định cho tới khi có người duyệt.
9. **Hình ảnh lịch sử, văn hoá (hoa văn trống đồng, trang phục, kiến trúc, thuyền, vũ khí…) phải đúng hiện vật.** Không tự cách điệu theo trí nhớ. Đối chiếu tư liệu có nguồn (bảo tàng, ảnh hiện vật, bản dập) — số lượng, thứ tự, hướng của từng mô-típ. Nếu không vẽ lại chính xác được thì dùng hình có sẵn có giấy phép rõ (public domain / CC), ghi nguồn và giấy phép trong comment cạnh chỗ dùng. Ví dụ: mặt trống Ngọc Lũ trong `ornaments/DongSonDrum.tsx` dùng hình `public/hoa-van/mat-trong-ngoc-lu.svg`.

## 5. Kiến trúc cảnh 3D

### Dòng chảy dữ liệu

```
story.md ──parse(server)──► ChapterText ─┐
scene.config.ts ────────────► SceneConfig ┴─► StoryShell (client)
                                                 ├─ UI: Hero, BeatSection, Timeline…  (đọc story.t, ghi story.inputs)
                                                 └─ SceneStage ─► createEngine(keyframes) ─► scene.ts setup(world)
```

- `story.t` là vị trí liên tục theo phân cảnh (ví dụ 2.4 = giữa phân cảnh 2 và 3), tính từ vị trí cuộn trang.
- Mỗi frame, Engine làm lần lượt:
  1. Nội suy keyframe theo `t`: máy quay đi theo spline Catmull-Rom, tham số nội suy tuyến tính và hơi dừng quanh mỗi keyframe.
  2. Gọi các hàm `world.resolve(fn)` để chương chỉnh tham số mục tiêu.
  3. Làm mượt (`damp`) toàn bộ tham số.
  4. Gọi `actor.update(ctx)` cho từng actor.
  5. Render.

### API cho `scene.ts`

```ts
const setup: SceneSetup = async (world) => {
  world.quality            // tier "low" | "mid" | "high": terrainSeg, waterSeg, dust, density, shadows
  world.mood               // màu trời / nắng hiện tại (cho shader nước…)
  world.add(actor)         // Actor = { object?: Object3D; update?(ctx); dispose?() }
  world.resolve((target, ctx) => { … })  // chỉnh tham số trước khi làm mượt (logic tương tác)
  world.signal("battle", 0.8)            // phát tín hiệu cho UI/âm thanh (story.signals)
  world.beat("nuoc-rut")                 // id → chỉ số phân cảnh (so với ctx.t)
};
```

`ctx` gồm: `t`, `time`, `dt`, `now`, `params` (tham số đã làm mượt), `inputs` (giá trị tương tác đã làm mượt), `completedAt[key]`, `camera`, `pixelScale`.

### Thành phần có sẵn (`src/core/world`) — dùng lại trước khi viết mới

| Hàm | Dùng cho |
|---|---|
| `createTerrain({ bounds, segments, height, colorize })` | địa hình từ hàm độ cao; `colorize` nhận thêm `slope` (0 phẳng → 1 dựng đứng); `wetLevel` làm sẫm dải đất ướt ven nước |
| `createHeightTexture(height, bounds)` | bản đồ độ cao cho shader nước |
| `createWater({ heightTex, bounds, level, sky, wakes? })` | mặt nước có bọt ven bờ, phản chiếu trời, vảy vàng sơn mài; `wakes` = mảng `[x, z, vx, vz]` để vẽ sóng đuôi thuyền |
| `createDust(count, center, extent)` | bụi vàng lơ lửng |
| `createProps(model, placements, { quality, … })` | rải hàng loạt model Blender (chia ô + LOD, tự dùng `.lite.glb`); `sway` cho cây lay theo gió, `tint` cho mỗi bản sao lệch màu nhẹ, `maxDistance` để ẩn ô xa |
| `createChunked({ variants, material, instances, quality })` | chia ô + LOD cho đạo cụ tự dựng (xem `world/instancing.ts`) |
| `bakeModelLod(name, quality)` | `{ full, lite }` theo bậc chất lượng (thuyền, cọc… tự quản InstancedMesh) |
| `createGrass({ count, area, accept, height, base, tip })` | cỏ, lau sậy procedural lay theo gió (một draw call) |
| `createBirds({ flocks, perFlock, center, radius, altitude })` | đàn chim bay vòng, vỗ cánh |
| `createFoliage({ kind: "tree" \| "bush" \| "palm", count, area, accept })` | cây rừng, bụi, dừa dựng bằng code — phủ kín đồi xa |
| `createRocks({ count, area, accept })` | đá tảng có rêu ven bờ, sườn dốc |
| `createSmoke`, `createMist`, `createRanges` (`world/atmosphere.ts`) | khói bếp, sương là là mặt nước, dãy núi xa nhiều lớp theo màu trời |
| `scatter(count, rand, area, accept, minDist)` | sinh vị trí rải theo luật |
| `bakeModel(name, { filter, recenter, smooth })` + `getPropMaterial()` | tự làm InstancedMesh có cập nhật mỗi frame (thuyền, cọc…) |
| `createFires({ sites, lit, glow })` (`world/fire.ts`) | đống lửa, đuốc, lửa hiệu — bật dần theo `order` khi `lit` tăng (lửa khởi nghĩa lan, trại giặc bừng cháy) |
| `createCrowd({ groups, height, progress, visible, fall? })` (`world/crowd.ts`) | đoàn người, đoàn quân nhìn từ xa (chấm dáng người, không vẽ trang phục/cờ hiệu) đi theo đường gấp khúc, giữ đội hình; `drop` rải dấu vết dọc đường, `mortal` + `fall` cho ngã xuống, `glow` cho ánh sáng huyền thoại — một draw call |
| `createGlows({ count, color, size, place, visible })` + `timedPath(points, times)` (`world/glows.ts`) | đốm sáng tự do (một draw call): `place(i, ctx, out)` đặt vị trí + độ sáng từng frame; dùng cho nhân vật huyền thoại, điểm hiện vật, dấu mốc — chỉ là ánh sáng, không vẽ hình. `timedPath` đi theo mốc giây |
| `createBeatClock(world, ids)` (`world/beat-clock.ts`) | đồng hồ riêng từng phân cảnh: `elapsed(id)` giây kể từ khi cuộn tới, `near(id)` độ hiện — để hoạt cảnh diễn trong lúc người xem dừng đọc |
| `cameraClearance(config.keyframes)` (`world/clearance.ts`) | `nearCam`, `clearOfCam` — không rải cây/đá sát máy quay hay chắn tia nhìn |
| `addLandscape(world, opts)` (`world/landscape.ts`) | cả phong cảnh sông–đồi trong một lệnh: đất, nước, bụi, cây rừng, bụi cây, cỏ, lau sậy, chim, sương, núi xa; mật độ/LOD theo `world.quality`; trả `{ nearCam, clearOfCam }` để chương tự rải thêm đạo cụ riêng. Chương nào có địa hình sông–đồi thì dùng, đừng chép lại (xem `content/dong-son/scene.ts`). Thêm cỏ/lúa riêng thì giữ dưới ~1.500 khóm ở bậc low: nhiều hơn là cảnh gần mặt đất tụt từ 60 xuống ~28 fps khi đo giả lập điện thoại |
| `createRivers(rivers, wiggle)` (`world/rivers.ts`) | `riverDist`, `bankDist` cho sông dạng đường gấp khúc — dùng trong `terrain.ts` thay vì tự viết lại |
| `shot(focus, az, dist, camH, side)` (`core/shot.ts`) | dựng `cam`/`look`/`focus` cho keyframe: chủ thể rơi vào nửa màn hình không có chữ, màn dọc nhìn thẳng vào chủ thể |
| `createVietnamMap` (`world/vietnam-map.ts`) | bản đồ Việt Nam 3D của trang /lo-trinh (chỉ địa lý; nhãn, mốc là HTML trong `ui/HistoryMap.tsx`) |
| `createStakeField({ lines, height, top, built, toward })` (`world/stakes.ts`) | bãi cọc ngầm dưới lòng sông (model `coc`), trồi dần theo `built` 0 → 1, mũi nghiêng về phía thuyền địch — trận Bạch Đằng 981, 1288 |
| `createWalls({ walls, height, built, wear, colors })` (`world/walls.ts`) | vòng thành khép kín (thành đất Cổ Loa, thành đá Tây Đô): dải mặt cắt hình thang theo đường tim `at(a)`, đắp lên theo `built` 0 → 1, mòn theo `wear`, `gates` để trống cửa thành; vệt sáng chạy quanh thành (`traceHead`/`traceOn`). Chỉ dựng khối tường theo mặt bằng, không vẽ chi tiết kiến trúc |
| `mulberry32(seed)` | số ngẫu nhiên có seed — **luôn dùng thay `Math.random`** để cảnh lần nào cũng giống nhau |

### Hiệu năng — ngân sách bắt buộc

**Hiệu năng trên điện thoại là ưu tiên số một**, trên cả độ đẹp. Đo trước và sau mọi thay đổi về cảnh (xem "Đo" bên dưới).

- Đạo cụ rải hàng loạt đi qua `createChunked` (`world/instancing.ts`, đã dùng sẵn trong `createProps` / `createFoliage` / `createGrass` / `createRocks`): chia ô theo mặt đất để frustum culling loại ô ngoài khung nhìn, ô xa đổi sang hình lite, ô quá xa (`maxDistance`) ẩn hẳn. Một InstancedMesh trải cả bản đồ thì không bao giờ bị loại và GPU vẽ cả nghìn cây sau lưng máy quay. Không tạo `Mesh` riêng cho từng bản sao.
- **Mỗi đạo cụ có bản lite.** Model Blender: dùng `lod(đầy_đủ, lite)` / `LITE` trong script (xem `blender/README.md`), `pnpm assets` dựng thêm `<ten>.lite.glb` và ghi `public/models/lite.json`. Khối procedural: tham số `lite` (khối 12 mặt thay khối 80 mặt, ít khối lá hơn). Một asset mới chưa xong khi chưa có đường lite.
- Bậc chất lượng (`engine/quality.ts`): `high` / `mid` / `low` — mật độ, bản lite, khoảng LOD, tầm vẽ, shader rẻ (`cheapShaders`: trời ít lớp mây, nước một lớp gợn, đất bỏ nhiễu theo điểm ảnh, tắt sương), số vệt sóng thuyền, bóng đổ. Mật độ rải nhân với `world.quality.density`; tham số nào tốn điểm ảnh thì có nhánh rẻ cho `cheapShaders`.
- **Bộ điều tốc** (Engine): chỉ đo khung "bận" (đang cuộn, máy quay đang trôi). Chậm thì hạ độ phân giải; đã chạm đáy mà vẫn chậm thì nhớ bậc thấp hơn 7 ngày trong `localStorage` (`lsvn-quality`), áp từ lần mở sau. `?quality=high|mid|low` ghim bậc và tắt bộ điều tốc — dùng để xem bản điện thoại trên máy tính.
- **Cảnh đứng yên vẽ 30 fps** (`quality.idleFps`): hết cuộn 1,5 s, máy quay đã tới chỗ, tham số đã đứng → nước, gió, thuyền dập dềnh vẫn chạy nhưng nửa số khung. Bóng đổ được cache: vẽ lại mỗi khung khi bận, mỗi 3 khung khi đứng yên.
- Khi màn mở đầu còn che canvas, engine không vẽ. Script dựng cảnh gọi `await world.yield()` giữa các bước nặng để màn mở đầu không đứng hình. Shader được biên dịch trước khi mở màn (song song nếu driver có `KHR_parallel_shader_compile`, từng nhóm một nếu không).
- Kết quả nướng model được cache theo tên + tuỳ chọn (`bakeModel`; có `filter` thì đặt `filterId`). Vật liệu dùng chung (`getPropMaterial`, `getSwayMaterial`) — không tạo vật liệu riêng cho từng loại cây.
- Không cấp phát object trong `update()`: tạo sẵn `Vector3`/`Matrix4` ở ngoài rồi tái sử dụng.
- Chỉ cập nhật `instanceMatrix` khi giá trị thật sự đổi (xem `actors/stakes.ts`).
- Bóng đổ chỉ bật khi `quality.shadows`; cây rừng / bụi ở xa không cần đổ bóng.
- Model GLB < 100 KB mỗi file sau tối ưu. Tổng model của một chương < 1 MB.

**Đo** (Playwright + Chrome, dev server hoặc `pnpm build && pnpm start`): giả lập iPhone (390×844, cảm ứng) với CPU chậm ×4 qua CDP `Emulation.setCPUThrottlingRate`, GPU yếu bằng `--use-angle=swiftshader`; đếm draw call và số đỉnh mỗi lần vẽ bằng cách bọc `drawArraysInstanced` / `drawElements…`, đo fps khi đứng yên và khi đang cuộn, long task lúc dựng cảnh. Số đo ngày 2026-10-16, bản production, điện thoại giả lập (CPU ×4): bốn chương mới 21–50 draw call, 0,17–0,45 triệu đỉnh, 60 fps khi cuộn và khi đứng yên, long task lớn nhất 95–150 ms; trang `/lo-trinh` (bản đồ) dựng xong dưới 1 s, long task lớn nhất ~150 ms, 22 MB heap, desktop 5 draw call/khung và chỉ vẽ khi kéo/phóng. Số đo Bạch Đằng: điện thoại (low, CPU ×4) 51–62 draw call, 0,52–0,69 triệu đỉnh mỗi lần vẽ, 60 fps khi cuộn, dựng xong sau 0,9 s, long task lớn nhất 70 ms; điện thoại GPU phần mềm + CPU ×6: 29–40 fps (trước tối ưu 6–7 fps); desktop (high, có bóng đổ) 143–158 draw call, 3,4–4,9 triệu đỉnh.
- Không dùng `backdrop-filter` hay `mix-blend-mode` phủ lên canvas.
- Three.js chỉ được import trong `src/core/engine`, `src/core/world` và `content/*/scene.ts` hoặc `actors`, tức những file chỉ nạp phía client. Không import trong server component.

### Toạ độ & đơn vị

1 đơn vị ≈ 1 mét. Trục Y hướng lên. Model Blender: mũi thuyền hướng `-Y` trong Blender, thành `+Z` trong three.js. Gốc toạ độ đặt ở chân vật thể (hoặc ở đường mớn nước với thuyền).

## 6. Giao diện (`src/core/ui`)

- **Design system "sơn mài hiện đại" — đọc `src/core/ui/DESIGN.md` trước khi sửa giao diện**, xem trực tiếp ở `/thiet-ke`. Cổ ở chất liệu (then, son, vàng kim, serif, hoa văn Đông Sơn), mới ở bố cục (lưới thoáng, bo mềm, ít viền, mỗi vùng một nút son).
  - **Token** trong `globals.css`: màu theo vai trò (`--text`, `--text-muted`, `--accent`, `--surface-1`, `--surface-veil`, `--border`…), cỡ chữ `--fs-*`, khoảng cách `--s-1…9`, `--section-y`, khung `--gutter`/`--content`, bo góc `--r-*`, bóng `--shadow-1/2`, thời lượng `--dur-*`. Không viết mã màu lẻ, không đặt khoảng cách lẻ khi đã có bậc.
  - **Component nền** chỉ import qua **một cửa** `@/core/ui`: `Link`, `useNavigate`, `Button` (`primary`/`default`/`quiet`, `sm`, `block`), `Chip` (`on`, `count`, `icon`), `ChipRow`, `Segmented`, `SearchField`, `Field` + `Input`/`Select`, `Card` (`plain`/`lacquer`/`veil`, `interactive` + `data-cover`), `SectionHead`, `Disclosure`, `Tag`, `Kicker`, `Icon`, `Image`, hoa văn `DongSonBand`, `DongSonDrum`, `Seal`, `Star`.
  - **Không** import thẳng từ next cho giao diện (`next/link`, `next/image`, hook của `next/navigation`…), không viết `<a>`, `<img>`, `<svg>`, `<details>`, `<select>`, `<input type="search">`, lớp `.btn`/`.chip`/`.kicker` ngoài `base/` và `ornaments/`. `pnpm check-ui` (chạy trong `prebuild`) báo lỗi nếu vi phạm. Ngoại lệ lớp khung: `next/dynamic`, `next/font`, `next/og`, `notFound`. Thiếu kiểu nào thì thêm biến thể vào component nền, đừng viết tay.
  - `index.ts` chỉ export component nền nhẹ; component tính năng (`StoryShell`, `HistoryMap`, `TopBar`…) import theo đường dẫn file để trang không kéo theo mã không dùng.
  - Chữ tiêu đề lớn ánh vàng: mixin `gold-text` trong `styles/_mixins.scss`; ô nhập: mixin `control`.

- Component tính năng: `StoryShell` (khung trang chương), `Hero`, `BeatSection`, `SliderInteraction`, `IntroOverlay`, `TopBar`, `Timeline`, `ChapterEnd`, `Quiz` (ôn tập), `ReadingView` (bản chữ), `SceneStage`, `HistoryMap` (bản đồ lộ trình), `ReadProgress` (nhãn tiến độ xem) — hoa văn lấy từ `@/core/ui` (xem trên).
- **Chữ giao diện theo ngôn ngữ** nằm trong `src/core/ui/i18n.ts` (`uiText(lang)`, `href.chapter/text/home`). Không viết cứng chữ giao diện trong component trang chương; thêm khoá vào cả `vi` và `en`.
- **Cuối chương:** ôn tập (người xem tắt được, nhớ trong `localStorage` qua `story/prefs.ts`), chương kế theo hành trình (`?hanh-trinh=<id>`) hoặc theo thời gian, "Cùng nhân vật / Cùng nơi chốn" (`content/related.ts`). Đang nghe kể thì hết chương đếm ngược 12 s rồi sang chương sau và tự kể tiếp.
- **Tìm nhanh** (`SearchButton` trên mọi `TopBar`, phím `/` hoặc Ctrl/⌘ K): hộp `SearchDialog` tìm không dấu theo tên chương, năm, nhân vật (mọi tên gọi trong `nhan-vat.md`), tỉnh thành. Chỉ mục do `core/content/search.ts` dựng thành JSON tĩnh, chỉ tải khi mở hộp.
- **Link tới phân cảnh:** `/chuong/<slug>#<id phân cảnh>` mở đúng phân cảnh (nút "Chia sẻ" trong `BeatSection` tạo link này), `#tiep` mở phân cảnh xa nhất đã xem (`ContinueButton`, kết quả tìm); đổi `id` phân cảnh là hỏng link đã chia sẻ. `StoryShell` tự nhảy khi màn mở đầu còn che — không đặt thuộc tính `id` lên `.beat`.
- **`Link` chỉ tải trước khi người xem rê chuột, chạm hoặc focus** — đừng bật lại tải trước theo khung nhìn: mỗi trang tốn thêm ~250 KB.
- **Trình chiếu** (nút trên `TopBar`, chỉ màn rộng): lớp `html.is-presenting` phóng chữ, ← → hoặc bấm vào cảnh để chuyển phân cảnh, Esc thoát. **Báo sai sót:** mỗi phân cảnh có link mở mẫu issue `bao-sai-su-lieu.yml` điền sẵn chương + đoạn chữ (`reportUrl` trong `content/links.ts`). Cảnh chậm hoặc không dựng được thì hiện gợi ý đọc bản chữ.
- **Bố cục khi có nhiều chương/sự kiện:** trang chủ (`src/app/ChapterBrowser.tsx`) gom chương theo thời kỳ của `lo-trinh.md` (`src/core/content/eras.ts`: chương thuộc thời kỳ có sự kiện trỏ tới nó bằng `chuong:`), có ô tìm không dấu, chip lọc thời kỳ, hai kiểu xem (thẻ / dòng thời gian); thanh công cụ dính khi cuộn, bỏ dính trên điện thoại. Thẻ chương gọn: cả thẻ là một link (tên chương phủ thẻ), "Bản chữ" là link chữ nhỏ; mỗi thời kỳ hiện sẵn 8 thẻ, còn lại sau nút "Xem thêm" (ẩn bằng `hidden`, HTML server vẫn đủ chữ). Nút chính đầu trang chủ (`ContinueButton`) mở lại chương đang xem dở theo tiến độ trong `localStorage`. Trang `/lo-trinh` (`RoadmapExplorer.tsx`) có thêm ô tìm, lọc "chỉ sự kiện đã có chương" (chỉ hiện khi còn sự kiện chưa có chương), thanh nhảy thời kỳ dính + đếm số sự kiện, mục sự kiện dùng `content-visibility: auto`; trên điện thoại ô năm, tỉnh thu vào nút "Năm, tỉnh"; địa danh (tên xưa, trước 2025, hiện nay) của mỗi sự kiện thu trong `Disclosure`. Trang chủ, lộ trình có `TopBar scrolls`. Trang không có cảnh 3D phía sau dùng `<TopBar scrolls />` để thanh trên cuộn theo trang thay vì đè lên nội dung. Thêm thời kỳ mới thì thêm tiêu đề `##` trong `lo-trinh.md`, không sửa code.
- **Điều hướng trong chương:** `Timeline` vừa là dòng thời gian bên phải (màn rộng: nút lên/xuống + số thứ tự phân cảnh) vừa là thanh dưới đáy trên điện thoại (lùi · tên phân cảnh · tới) — trên điện thoại `.beat` chừa đáy cho thanh này. Phím tắt trong `StoryShell`: ↓/PageDown/J/Space tới, ↑/PageUp/K/Shift+Space lùi, Home/End. Nút "Bắt đầu" ở Hero cuộn sang phân cảnh 1; tên chương hiện trên `TopBar` khi đã qua phần mở đầu. Cuối chương (`ChapterEnd`): thẻ chương tiếp theo, link chương trước (`Chapter.prev`), "Xem lại từ đầu".
- **Chuyển trang kiểu điện ảnh:** `Link` nền khép màn then từ chỗ bấm với mặt trống ở giữa, nối liền màn mở đầu của chương mới (`base/iris.ts`). Hiệu ứng 3D chỉ bằng CSS transform/GSAP: thẻ chữ hiện dần và nhích lên nhẹ (`reveal.ts`), tiêu đề chương trồi lên theo từng từ (`Hero.tsx`), thẻ chương nghiêng theo chuột (`useTilt`), mặt trống nghiêng 3D ở đầu trang chủ (`src/app/HomeDrum.tsx`). Hiệu ứng chữ giữ nhẹ: không lật từng ký tự, không vệt sáng lặp trên chữ. Mọi hiệu ứng đều tắt khi `prefers-reduced-motion`.
- Hook: `useSmoothScroll` (Lenis + ScrollTrigger; `<SmoothScroll />` cho trang server như trang chủ), `useNarration` (giọng kể + báo đọc xong để tự cuộn), `useAmbient`, `useProgress`, `useTilt`.
- **Giọng kể:** ưu tiên mp3 trong `public/audio/<slug>/` (`<id>.mp3`, `<id>.xong.mp3` cho lời sau tương tác), do `pnpm tts` tạo hoặc người thật thu. `core/content/audio.ts` tự gắn file vào phân cảnh nếu `manifest.json` còn khớp mã băm câu chữ; sửa `story.md` thì nhớ chạy lại `pnpm tts`, nếu không trang tự quay về giọng máy của trình duyệt (giọng "Linh" mặc định của macOS đọc rời rạc từng tiếng).
- **Nghe kể = tự cuộn:** bật giọng kể thì kể xong phân cảnh nào trang tự cuộn sang phân cảnh sau; gặp tương tác thì chờ người xem, quá 6 s thì máy tự kéo giúp. Máy không có giọng tiếng Việt thì vẫn tự cuộn theo thời gian đọc ước lượng.
- **Import GSAP từ `@/core/ui/gsap`**, không import thẳng từ `"gsap"`, để plugin được đăng ký đúng một lần. Viết animation trong `useGSAP` để tự dọn khi unmount. Luôn bọc bằng `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`.
- **SplitText với tiếng Việt:** khi dùng `mask`, phải đặt class (`wordsClass: "sw"`, `linesClass: "sl"`, `charsClass: "sc"`). CSS trong `ui.css` nới vùng clip để không cắt dấu (ạ, ặ, ỗ…).
- **Style mới viết bằng SCSS Modules** đặt cạnh component: `TenComponent.module.scss`, import `css from "./TenComponent.module.scss"`, dùng `className={css.ten}`. Tên class được băm theo file nên không đè lẫn nhau. Mixin dùng chung (`phone`, `motion-ok`, `progress-track`) ở `src/core/ui/styles/_mixins.scss`. Lớp toàn cục có sẵn (`.btn`, `.chip`, `.kicker`, `.band`) thì dùng qua `:global(.chip)` hoặc ghép chuỗi class.
- `src/core/ui/ui.css` là CSS toàn cục cũ (BEM, `.khoi__phan--bien-the`) — đang chuyển dần sang module; sửa nhỏ thì được, đừng thêm khối mới vào đó.
- Màu lấy từ token vai trò trong `globals.css` (`--text`, `--accent`, `--surface-1`…; bảng gốc `--then`, `--son`, `--vang`, `--giay` vẫn còn). Không viết mã màu lẻ.
- Thẩm mỹ: tông sơn mài (nền then, vàng kim, đỏ son), hoa văn trống đồng Đông Sơn, con dấu son. Chuyển động chậm, mượt, ease `expo.out` / `power3.out`. Tránh hiệu ứng "công nghệ" (neon, glitch).
- Trợ năng: mọi nút có nhãn; tương tác dùng `<input type="range">` thật; tôn trọng `prefers-reduced-motion`; chữ luôn có trong HTML render từ server.

## 7. Công thức thường gặp

### Thêm chương mới

1. Chọn sự kiện trong `content/lo-trinh.md`. `cp -r content/_mau content/<slug>` — tên thư mục trùng `slug` trong frontmatter, ghi `sortYear` để chương tự vào đúng chỗ theo thời gian. Thêm `chuong: <slug>` vào dòng sự kiện tương ứng trong `lo-trinh.md`.
2. Viết `story.md` theo `content/README.md`. Mỗi phân cảnh có `<!-- id: … | kicker: … -->`.
3. Viết `scene.config.ts`: mỗi `id` một keyframe. Khối chữ nằm bên phải ở phân cảnh chẵn (0, 2, 4…), bên trái ở phân cảnh lẻ; đặt `look` sao cho chủ thể nằm ở nửa màn hình còn lại, và ghi `focus` (toạ độ chủ thể) để màn dọc trên điện thoại nhìn thẳng vào chủ thể.
4. Viết `scene.ts`: bắt đầu từ mẫu, dùng lại thành phần trong `src/core/world`. **Mỗi phân cảnh phải có hoạt cảnh minh hoạ đúng lời kể** (đoàn người, lửa lan, thuyền đi…), chạy theo `createBeatClock` trong lúc người xem dừng đọc — xem `content/co-loa/scene.ts`.
5. `pnpm content && pnpm typecheck && pnpm build`, rồi `pnpm dev` để xem `/chuong/<slug>`.
6. Để `status: draft` cho tới khi nội dung được thẩm định.

### Thêm tương tác cho một phân cảnh

1. Trong `story.md`: thêm `interaction: <key>@<ngưỡng>` vào dòng chú thích, kèm khối `> [!IMPORTANT]`.
2. Trong `scene.ts`: đọc `ctx.inputs.<key>` (0..1) bên trong `world.resolve` để đổi tham số mục tiêu, và dùng `ctx.completedAt.<key>` để kích hoạt diễn biến sau khi người xem hoàn thành. Xem `content/bach-dang-938/scene.ts`.

### Thêm model Blender

1. Tạo `blender/assets/<ten>.py` có hàm `build()`, dùng `vn.mat("<khoá màu>")`, `vn.loft`, `vn.tube`, `vn.blob`, `vn.paint`…
2. Thêm màu mới (nếu cần) vào `PALETTE` trong `blender/lib/vn.py`. Giữ tông trầm, ấm.
3. `pnpm assets <ten>`, rồi xem `blender/previews/<ten>.png`.
4. Dùng trong cảnh: `createProps("<ten>", …)` hoặc `bakeModel("<ten>")`.

### Thêm thành phần cảnh dùng chung

Viết hàm `createX(options): Actor` trong `src/core/world/x.ts`. Mọi giá trị riêng của chương phải đi qua `options`. Thêm một dòng vào bảng ở mục 5 của file này.

## 8. Không được làm

- Thêm thư viện lớn khi đã có công cụ tương đương (ví dụ React Three Fiber, Framer Motion, Tailwind, thư viện state). Cần thêm thì nêu lý do trong PR.
- Đổi API trong `src/core` mà không cập nhật mọi chương đang dùng.
- Xoá hoặc đổi nghĩa tham số trong `scene.config.ts` của chương khác.
- Commit `blender/.raw/`, `.next/`, `node_modules/`.
- Viết nội dung lịch sử không có nguồn, hoặc "làm cho hay hơn" bằng chi tiết bịa.
- Bỏ qua lỗi build bằng `// @ts-ignore` hay `any` khi chưa hiểu nguyên nhân.

## 9. Commit & PR

- Mỗi PR làm một việc rõ ràng: một chương, một tính năng core, hoặc một sửa nội dung.
- Commit theo Conventional Commits, mô tả bằng tiếng Việt: `feat(chuong-02): thêm phân cảnh dời đô`, `fix(core/ui): không cắt dấu tiếng Việt`, `content(bach-dang): bổ sung nguồn`.
- PR sửa nội dung lịch sử phải liệt kê nguồn đã dùng.
- Điền đủ checklist trong `.github/PULL_REQUEST_TEMPLATE.md`.
