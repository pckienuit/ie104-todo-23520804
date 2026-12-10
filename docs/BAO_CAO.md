# Báo cáo bài thực hành deploy - IE104.R11

## Thông tin

| Trường | Giá trị |
| --- | --- |
| Họ tên | Phan Chí Kiên |
| MSSV | 23520804 |
| Repo GitHub | https://github.com/pckienuit/ie104-todo-23520804 (public) |
| Website production | https://ie104-todo-23520804.vercel.app |
| Ứng dụng | Todo Vite + React 19, dữ liệu trong localStorage khóa `todos` |
| Phạm vi làm | Phần bắt buộc 1-4. Không làm mở rộng A/B (Firebase) |

## Phần 1: website và ba mức test

Chức năng theo bảng F1-F6 của đề: thêm việc (F1), đánh dấu hoàn thành (F2), xóa (F3), lọc (F4), đếm việc còn lại (F5), lưu trữ (F6). Nhãn giao diện giữ đúng đề: `Tên công việc`, `Thêm`, `Còn N việc`, `Xóa`, `Tất cả`, `Chưa xong`, `Đã xong`, checkbox có `aria-label` là tên việc.

| Mức | Thư mục | Số test | Nội dung |
| --- | --- | --- | --- |
| Unit | `src/lib/todo.test.js` | 37 | `createTask` (biên 0/1/100/101 ký tự UTF-16, id không trùng khi tạo liên tiếp trong cùng mili giây, hai tab thiếu `randomUUID` cùng thời điểm vẫn ra id khác, báo lỗi khi trình duyệt không có nguồn ngẫu nhiên), `toggleTask` đặt trạng thái đích thay vì đảo trạng thái, `countRemaining`, `filterTasks`, `removeTask`, `loadTasks`/`saveTasks` (phân biệt `missing`/`corrupt`/`inaccessible`, lọc phần tử `null` hoặc sai kiểu `id`/`title`/`done`, trùng id coi cả snapshot là hỏng, giữ nguyên bản gốc không ghi đè, `setItem` hoặc serialize lỗi trả `ok: false`) |
| Giao diện | `src/App.test.jsx` | 25 | Thêm, lỗi tên sai, hoàn thành, trạng thái rỗng, lọc, xóa, đọc lại từ localStorage, dữ liệu hỏng không tự ghi đè, cảnh báo lưu thất bại, xung đột và đồng bộ sự kiện `storage`, submit và checkbox từ DOM cũ, sự kiện `sessionStorage` không thay cảnh báo, `localStorage.clear()`, trùng ID, giữ focus bàn phím sau khi xóa hoặc hoàn thành trong bộ lọc |
| E2E | `e2e/*.spec.js` | 10 | `todo.spec.js` (1), `loc.spec.js` (1), `luu-tru.spec.js` (1), `da-tab.spec.js` (1: hai tab cùng mở không ghi đè mất việc của nhau), `giao-dien.spec.js` (3: tương phản viền control >= 3:1 và placeholder >= 4,5:1, focus sau xóa, focus sau hoàn thành trong `Chưa xong`), `toan-ven.spec.js` (3: DOM cũ sau sự kiện `storage`, trùng ID, dữ liệu hỏng giữ bản nháp) |

Kết quả chạy thật trên máy (Node `v24.24.0`, khớp `engines: 24.x`), trên head `64ea46203abcfc487853a239d1a61e2204f08851` của PR #9 (đã merge thành `1342011`):

- `npm test`: 62 test pass, 2 file (37 unit + 25 giao diện).
- `npm run test:e2e`: 10 test pass, 6 file (Playwright tự build và preview, chạy trên Chromium thật).
- `npm run build`: thành công, `dist/assets/index-CopeUcNe.js` 225.90 kB (gzip 71.08 kB), CSS 2.92 kB.
- CI tại đúng head đó: run [48584836929](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48584836929), `unit-and-build` pass 11s, `e2e` pass 52s.

Ảnh chụp cửa sổ terminal thật của lần chạy tại head `133e1e2` (head PR #11, sau đó merge thành `decbe3c`), Node `v24.24.0`, chạy bằng `xterm` trên desktop rồi chụp cửa sổ, không dựng lại từ log:

![Cửa sổ xterm: npm test trả 62 test pass trong 2 tệp, EXIT=0, tại head 133e1e2, Node v24.24.0](images/27-terminal-npm-test-62.png)

![Cửa sổ xterm: npm run test:e2e trả 10 test pass, EXIT=0, tại head 133e1e2, Node v24.24.0](images/28-terminal-npm-test-e2e-10.png)

Con số tách theo tệp của lần chạy này, đọc từ JSON reporter: `src/lib/todo.test.js` 37 test, `src/App.test.jsx` 25 test. Log đầy đủ của hai lần chạy nằm trong `artifacts/local/pr11-vitest.log` và `artifacts/local/pr11-e2e.log`, kèm `artifacts/local/pr11-vitest.json` (62 test, 2 tệp).

Ảnh dựng lại từ log của lần chạy tại head `64ea462` (cùng số 62/10), giữ làm bản ghi lịch sử chứ **không phải** ảnh chụp cửa sổ terminal:

![Kết quả npm test 62 test, dựng từ log chạy tại head 64ea462](images/25-pr9-vitest-62.png)

![Kết quả npm run test:e2e 10 test, dựng từ log chạy tại head 64ea462](images/26-pr9-e2e-10.png)

Ảnh log của lần chạy trước bản sửa PR #9 (50 Vitest + 7 E2E), giữ làm mốc lịch sử, **không phải** kết quả hiện tại:

![Kết quả npm test 50 test của lần chạy trước, dựng từ artifacts/local/npm-test.log](images/01-npm-test.png)

![Kết quả npm run test:e2e 7 test của lần chạy trước, dựng từ artifacts/local/npm-test-e2e.log](images/02-npm-test-e2e.png)

Cải tiến toàn vẹn lưu trữ, tương phản và điều hướng bàn phím sau audit:

- Lưu trữ (`src/lib/todo.js`, `src/App.jsx`): tách rõ trạng thái `missing`, `ok`, `corrupt`, `inaccessible`; kiểm tra từng phần tử (`id` chuỗi khác rỗng, `title` chuỗi không toàn khoảng trắng, `done` kiểu `boolean`); không tự ghi đè dữ liệu hỏng trong `localStorage` khóa `todos`; so sánh snapshot gốc trước khi ghi để phát hiện xung đột giữa hai tab và nghe sự kiện `storage` khi tab chưa có thay đổi chưa lưu; hiện cảnh báo tiếng Việt khi `setItem` thất bại (như `QuotaExceededError`).
- Khả năng tiếp cận (`src/index.css`, `src/App.css`, `src/App.jsx`): dùng `--control-line: #767670` cho viền ô nhập, nút lọc và nút `Xóa` (tương phản 4,57:1 trên nền trắng, 4,19:1 trên nền trang `#f6f5f2`), placeholder dùng `--muted` `#63636b` (5,95:1 trên nền trắng); đưa focus về checkbox hàng còn lại hoặc ô nhập khi xóa hàng hay khi hoàn thành làm hàng rời bộ lọc `Chưa xong`/`Đã xong`. Giới hạn đã biết: `createTask` đếm độ dài bằng `.length` (đơn vị UTF-16), chưa tách theo grapheme cluster Unicode.

Ba lỗi còn lại do review độc lập phát hiện, sửa trong PR #9 (`src/App.jsx`, `src/lib/todo.js`, kèm 5 test mới):

| Mã | Sửa |
| --- | --- |
| P1 | Checkbox dùng `event.target.checked` và `toggleTask(tasks, id, done)` đặt trạng thái đích theo ID. Thao tác trên DOM cũ không còn đảo ngược việc tab khác vừa hoàn thành; focus tính theo trạng thái đích. |
| P2 | Bỏ nhánh `Date.now` cộng số thứ tự. Thiếu `crypto.randomUUID` thì sinh 16 byte bằng `crypto.getRandomValues`; không có nguồn ngẫu nhiên thì ném lỗi tiếng Việt chỉ cách cập nhật trình duyệt. |
| `storageArea` | Lọc `event.storageArea` trước nhánh có thay đổi chưa lưu, nên `sessionStorage.clear()` không thay cảnh báo quota; `localStorage.clear()` vẫn đồng bộ danh sách; truy cập `localStorage` bọc `try/catch`. |

Giới hạn: đồng bộ đa tab chỉ **best effort**, không nguyên tử giữa `getItem()` và `setItem()`; so sánh snapshot phát hiện thay đổi đã xảy ra trước lúc đọc, không khóa khoảng giữa đọc và ghi, và không thêm Web Locks để giữ phạm vi sửa nhỏ. Trùng id khiến cả snapshot bị từ chối: người dùng thấy danh sách trống kèm cảnh báo, dữ liệu gốc vẫn còn nguyên.

Ảnh chụp giao diện render thật trên Chromium:

![Giao diện Todo ở trạng thái bình thường trên desktop 1280x800](images/14-ui-desktop-1280.png)

![Giao diện Todo ở độ rộng mobile 390x844](images/15-ui-mobile-390.png)

![Cảnh báo tiếng Việt khi localStorage có phần tử null mà không ghi đè dữ liệu gốc](images/16-ui-loi-luu-tru.png)

![Vòng focus nằm trên checkbox hàng còn lại sau khi xóa bằng bàn phím](images/17-focus-sau-xoa.png)

Ảnh đợt dựng trước đó (`06`-`09`, bản trước khi tăng tương phản viền/placeholder):

![Giao diện desktop bản trước](images/06-ui-desktop.png)

![Giao diện mobile bản trước](images/07-ui-mobile.png)

![Trạng thái báo lỗi nhập tên công việc](images/08-ui-loi.png)

![Trạng thái bộ lọc không khớp việc nào](images/09-ui-loc-rong.png)

## Phần 2: GitHub Actions

Workflow `.github/workflows/ci.yml`: chạy khi có `pull_request` và khi `push` lên `main`. Hai job:

- `unit-and-build` trên `ubuntu-latest`: `actions/checkout@v6`, `actions/setup-node@v6` với Node 24 và `cache: npm`, rồi `npm ci`, `npm test`, `npm run build`.
- `e2e` có `needs: unit-and-build`: `npm ci`, `npx playwright install --with-deps chromium`, `npm run test:e2e`.

Kết quả thật:

- Lần chạy đầu trên `main` (run 48553541761, commit 1413f24): cả hai job xanh, 1m52s.
- Lần chạy đầu tiên trên `main` sau khi merge PR #9 (run [48587124437](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48587124437), commit `1342011`): `unit-and-build` và `e2e` đều success.
- PR thử CI đỏ (#4, nhánh `thu-loi`, run 48556374625): sửa 3 kỳ vọng `Còn 1 việc` thành `Còn 2 việc` tại `src/App.test.jsx:14,73,92`. Kết quả `unit-and-build` fail sau 13s, `e2e` bị skip vì `needs`, run kết luận Failure: 3 fail / 33 pass trên 36 test. Dòng log chỉ ra lỗi:

```
FAIL  src/App.test.jsx > thêm việc mới và cập nhật bộ đếm
TestingLibraryElementError: Unable to find an element with the text: Còn 2 việc.
     14|   expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()
```

PR #4 đã đóng, không merge. Ảnh Actions xanh trên `main` và Actions đỏ là ảnh chụp giao diện GitHub:

![Actions xanh trên main](images/04-ci-xanh-main.png)

![Trang tóm tắt Actions của run đỏ, không phải trang PR](images/05-actions-run-do.png)

![Log lỗi CI dựng từ file artifacts/ci/run-thu-loi.log](images/03-ci-do-log.png)

Ảnh chụp trang pull request #4 lúc còn mở, sau khi mở lại PR ngày 10/12/2026 để chụp lại bằng chứng (nhãn `chup-lai-bang-chung`): lần chạy mới tại head `e6ffd73` là run 48574027269, `unit-and-build` fail sau 9s, `e2e` skipped; nút merge bị khóa và GitHub báo nhánh chưa cập nhật với `main`. PR được đóng lại ngay sau khi chụp, không merge.

![Trang PR #4 khi đang mở: check đỏ, e2e skipped, nút Merge pull request bị khóa](images/18-pr4-do-merge-khoa.png)

Ghi chú có thật: lần chạy CI của PR #2 (run 48555066900) job `e2e` fail ngay ở bước `npx playwright install --with-deps chromium` với thông báo `E: Unable to locate package fonts-unifont` và các gói font khác. Log chỉ cho thấy repository gói của máy ảo không tìm thấy các gói đó; log không nêu nguyên nhân (kết nối mạng, trạng thái image hay nguồn gói), nên báo cáo không khẳng định nguyên nhân. Tôi bấm "Re-run failed jobs", lần chạy lại xanh (e2e 33s). Vì vậy PR #2 có hai lần chạy job e2e trong lịch sử Actions.

## Phần 3: pull request, bảo vệ nhánh main, merge

Cấu hình bảo vệ `main` đọc lại qua API (`gh api repos/pckienuit/ie104-todo-23520804/branches/main/protection`, dữ liệu gốc `artifacts/vercel/branch-protection.json`), và ảnh dưới đây là ảnh chụp trực tiếp trang `Settings -> Branches -> Branch protection rule` trên web GitHub trong trình duyệt đã đăng nhập:

![Trang Settings -> Branches của repo: rule main, bắt buộc unit-and-build và e2e, chặn cả admin](images/19-github-settings-branches.png)

| Thiết lập | Giá trị đọc lại |
| --- | --- |
| Yêu cầu pull request | có, `required_approving_review_count: 0` |
| Status check bắt buộc | `unit-and-build`, `e2e` (`strict: true`, tức nhánh phải cập nhật với main) |
| Áp dụng cho cả admin | `enforce_admins.enabled: true` |
| Force push / xóa nhánh | đều tắt |

Ba pull request chức năng ban đầu đã merge (mỗi cái một chức năng, một nhánh, code kèm test, CI xanh trước khi merge), và ba nhánh remote `feature/*` đã được xóa sau khi đối chiếu tip của từng nhánh khớp head PR và đã nằm trong lịch sử `main`:

| PR | Nhánh | Nội dung | Merge commit | Thời điểm merge |
| --- | --- | --- | --- | --- |
| #1 | `feature/loc-cong-viec` (đã xóa) | F4 lọc với `filterTasks` + 3 nút lọc, 5 unit + 2 giao diện | 177888e | 2026-12-10T13:16:18Z |
| #2 | `feature/xoa-cong-viec` (đã xóa) | F3 xóa với `removeTask` + nút `Xóa`, 4 unit + 2 giao diện | 0a1ca5d | 2026-12-10T13:23:38Z |
| #3 | `feature/luu-tru` (đã xóa) | F6 lưu localStorage khóa `todos` + 2 E2E mới, 5 unit + 1 giao diện | 80c7400 | 2026-12-10T13:26:26Z |

Các pull request sau đó cũng merge qua đúng quy trình, trừ PR #4 (`thu-loi`) đã đóng:

| PR | Nhánh | Nội dung | Merge commit | Thời điểm merge |
| --- | --- | --- | --- | --- |
| #6 | `fix/luu-tru-toan-ven` | F6-01..03: chặn mất bản nháp, từ chối snapshot trùng id, gộp submit từ DOM cũ | 5a08070 | 2026-12-10T15:01:21Z |
| #7 | `pr/tieu-de-trang-23520804` | đổi `<title>` cho thực nghiệm Phần 4 | 209eda3 | 2026-12-10T15:13:51Z |
| #8 | `docs/vercel-phan4-23520804` | bằng chứng Vercel Phần 4 và ảnh GitHub còn thiếu | 3f46e55 | 2026-12-10T15:30:53Z |
| #9 | `fix/ba-lo-hong-toan-ven-23520804` | P1, P2, `storageArea` (mục Phần 1) | 1342011 | 2026-12-10T15:59:56Z |

PR #9 được review độc lập duyệt ở đúng head `64ea462` rồi merge vào `main` thành `1342011`; số test và bản build ở Phần 1 chạy trên đúng head đó.

![Danh sách pull request trên web GitHub sau khi đóng PR #4](images/13-danh-sach-pr.png)

Thử merge PR #4 khi CI đỏ, GitHub chặn thật:

```
X Pull request #4 is not mergeable: the base branch policy prohibits the merge.
```

(`mergeStateStatus: BLOCKED` với `unit-and-build: FAILURE`). Ảnh dưới đây là ảnh dựng từ output CLI `artifacts/ci/merge-bi-chan.txt`; ảnh chụp nút merge bị khóa trên web GitHub nằm ở mục Phần 2 (`images/18-pr4-do-merge-khoa.png`).

![Output CLI bị chặn merge dựng từ artifacts/ci/merge-bi-chan.txt](images/12-merge-bi-chan.png)

Thử push thẳng lên `main` (commit tài liệu nhỏ, đã hủy commit này ngay sau khi chụp):

```
remote: error: GH006: Protected branch update failed for refs/heads/main.
remote: - Changes must be made through a pull request.
remote: - 2 of 2 required status checks are expected.
To https://github.com/pckienuit/ie104-todo-23520804.git
 ! [remote rejected] main -> main (protected branch hook declined)
error: failed to push some refs to 'https://github.com/pckienuit/ie104-todo-23520804.git'
```

![Output CLI bị từ chối push thẳng lên main dựng từ artifacts/ci/push-thang-main.txt](images/11-push-thang-bi-tu-choi.png)

## Phần 4: deploy Vercel

Repo `pckienuit/ie104-todo-23520804` được nối trực tiếp với Vercel qua Vercel for GitHub; mỗi lần `main` đổi thì Vercel tự build và deploy bản mới, mỗi pull request có một bản preview riêng.

| Mục | Giá trị đọc lại |
| --- | --- |
| Link production | https://ie104-todo-23520804.vercel.app |
| Link preview của PR đổi tiêu đề (#7) | https://ie104-todo-23520804-git-pr-tieu-929aaa-phan-chi-kiens-projects.vercel.app |
| Tài khoản, gói | `phan-chi-kiens-projects`, gói Hobby |
| Repo đã nối | `pckienuit/ie104-todo-23520804`, trạng thái "Connected" trên `Settings -> Git` |
| Framework, build | Vite (Vercel tự nhận), Build Command `npm run build`, Output Directory `dist`, Root `./` |
| Production Branch | `main` (`Settings -> Environments`: hàng Production theo dõi nhánh `main`) |
| Deploy production đầu tiên | 2026-12-10, trang "Deployed to Production" báo 8 giây, deployment `ie104-todo-23520804-o8xpwod7k-phan-chi-kiens-projects.vercel.app` |
| Bản production hiện tại | deployment của commit `decbe3c` (merge PR #11); trước đó là `1342011` (merge PR #9), và trước nữa là bản production trong thực nghiệm PR #7, commit `209eda3`, Environment `Production`, Duration 5s, branch `main` |

Thực nghiệm đổi tiêu đề trang của đề, lần đầu ở PR #7 (giữ nguyên làm mốc lịch sử; lần đo trực tiếp tiêu đề nằm ở mục "Đo trực tiếp tiêu đề bằng một vòng merge mới (PR #11)" bên dưới):

1. Mở PR #7 từ nhánh `pr/tieu-de-trang-23520804`, chỉ đổi một dòng trong `index.html`: `<title>Việc cần làm</title>` thành `<title>Việc cần làm | IE104 23520804</title>`. Commit `9838993`, sau đó merge `main` vào nhánh (commit `8105e5d`) để đáp ứng điều kiện nhánh phải cập nhật với `main`.
2. CI xanh trước khi merge tại head `8105e5d`: run [48575666560](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48575666560), `unit-and-build` 14s, `e2e` 1m4s, run kết luận Success.
3. Vercel bot gắn link preview [ie104-todo-23520804-git-pr-tieu-929aaa-phan-chi-kiens-projects.vercel.app](https://ie104-todo-23520804-git-pr-tieu-929aaa-phan-chi-kiens-projects.vercel.app) ngay trong PR #7 (deployment `7ayppjupmLki6a3QLLjaAZNdza6A`, trạng thái Ready). Bản preview trả `document.title` là `Việc cần làm | IE104 23520804`, trong khi bản production lúc đó vẫn là `Việc cần làm`.
4. Merge bằng `gh pr merge 7 --merge --match-head-commit 8105e5d...`, GitHub đọc lại `mergedAt = 2026-12-10T15:13:51Z`, merge commit `209eda3`.
5. Vercel tạo deployment mới cho commit `209eda3` ở Environment `Production`, trạng thái `Ready`, Duration 5s, gắn domain `ie104-todo-23520804.vercel.app` và đặt làm bản `Current`.

Số đo thời gian từ lúc merge đến lúc production cập nhật (PR #7):

| Mốc | Giá trị | Nguồn |
| --- | --- | --- |
| `mergedAt` của PR #7 | 2026-12-10T15:13:51Z | `gh pr view 7 --json mergedAt` |
| Vercel báo check `Vercel` success cho commit `209eda3` | 2026-12-10T15:14:00Z | `gh api .../commits/209eda3.../status` (status context `Vercel`) |
| Chênh lệch | 9 giây | hai mốc trên |
| Thời gian build của chính deployment | 5 giây | trang Deployment Details trên Vercel |

Con số 9 giây này là chênh lệch giữa hai dấu thời gian của nhà cung cấp (GitHub và Vercel), không phải thời gian một trình duyệt thật nhìn thấy bản mới; lần đo độc lập cho PR #7 thất bại nên không có số đo quan sát cho lần đó.

Đo độc lập cho lần merge PR #9 (quan sát bằng trình duyệt, không dùng dấu thời gian của Vercel):

Script `observe_prod_cdp_23520804.mjs` mở trang production qua CDP, mỗi khoảng 5 giây ghi lại thời điểm bắt đầu request, HTTP status và tên file JS trong HTML trả về, làm mới cache mỗi mẫu. Có 7 mẫu bắt đầu trước `mergedAt` và đều trả asset cũ `assets/index-BNXq3_m0.js`; mẫu thứ 8 cũng trả asset cũ nhưng bắt đầu sau `mergedAt` 4,850 giây, nên được tính là mẫu sau merge chứ không phải mẫu trước merge.

| Mốc | Giá trị | Nguồn |
| --- | --- | --- |
| `mergedAt` PR #9 | 2026-12-10T15:59:56Z | `gh pr view 9 --json mergedAt` |
| Mẫu cuối còn asset cũ, bắt đầu request | 2026-12-10T16:00:00.850Z (+4,850 giây sau merge) | `unix 1796918400.850`, HTTP 200, `index-BNXq3_m0.js` |
| Mẫu đầu có asset mới, bắt đầu request | 2026-12-10T16:00:05.919Z (+9,919 giây sau merge) | `unix 1796918405.919`, HTTP 200, `index-CopeUcNe.js` |
| Khoảng giữa hai mẫu | 5,069 giây | `window_s` trong dòng `type=result` |
| Lúc ghi kết quả | 2026-12-10T16:00:06Z | trường `iso_utc` cắt xuống còn giây |

Vì mốc ghi kết quả bị cắt phần lẻ giây, chặn trên chắc chắn đúng là 2026-12-10T16:00:07Z, tức 11,00 giây sau merge. Kết luận: bản production đổi sang bundle mới trong khoảng **4,85 đến 11,00 giây** sau `mergedAt`. Đây là khoảng, không phải con số chính xác: mẫu cũ được ghi nhận ở thời điểm bắt đầu request nên bản mới có thể đã lên ngay sau đó, còn mẫu mới chỉ chứng minh bản mới đã có trước lúc request đó kết thúc. Khoảng này cũng gồm độ trễ mạng và thời gian tải trang, và mỗi mốc chỉ chính xác tới giây.

Bản ghi thô của lần đo: `artifacts/vercel/poll-production-pr9-cdp.jsonl` (10 dòng: 7 mẫu asset cũ bắt đầu trước merge, 1 mẫu asset cũ bắt đầu sau merge, 1 mẫu asset mới và 1 dòng `type=result`; không chứa cookie, token hay header xác thực). Log của các lần đo hỏng trước đó không được trộn vào tệp này.

Ảnh và tệp bằng chứng:

![Source của bản preview PR #7 trong Chromium: title mới, deployment id dpl_7ayppjupmLki6a3QLLjaAZNdza6A](images/20-vercel-preview-tieu-de-moi.png)

![Source của bản production sau merge trong Chromium: title mới](images/21-vercel-production-tieu-de-sau-merge.png)

![Trang Deployment Details của commit 209eda3: Production, Current, Duration 5s, branch main](images/22-vercel-deployment-production.png)

![Actions run 48575666560 của PR #7: unit-and-build và e2e xanh trước khi merge](images/23-actions-pr7-xanh.png)

![Giao diện production render thật sau merge](images/24-vercel-ui-production.png)

### Đo trực tiếp tiêu đề bằng một vòng merge mới (PR #11)

Hai lần đo trên chưa đủ theo cách đọc sát đề: PR #7 chỉ còn một mẫu HTTP trước merge và con số 9 giây là chênh lệch dấu thời gian của GitHub với Vercel; PR #9 quan sát được lúc đổi bundle nhưng tiêu đề không đổi trong lần đó. Vì vậy làm lại một vòng riêng: chỉ đổi tiêu đề, observer chạy trước khi merge.

1. Nhánh `pr/tieu-de-ten-23520804` tách từ `main` tại `1342011`, chỉ đổi một dòng trong `index.html`: `<title>Việc cần làm | IE104 23520804</title>` thành `<title>Việc cần làm | Phan Chí Kiên 23520804</title>`. `git diff --stat`: 1 file changed, 1 insertion(+), 1 deletion(-), `git diff --check` sạch. Commit `133e1e2`, PR [#11](https://github.com/pckienuit/ie104-todo-23520804/pull/11).
2. CI xanh đúng head `133e1e2`: run [48593914998](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48593914998), `unit-and-build` và `e2e` đều Success; check `Vercel` Success; `mergeStateStatus: CLEAN`.
3. Preview của PR: `https://ie104-todo-23520804-git-pr-tieu-f3e1d2-phan-chi-kiens-projects.vercel.app`, trả tiêu đề mới, HTTP 200.
4. Trước khi merge, chụp hai trang bằng Thorium thật qua CDP 9222. Hai ảnh dưới là bản in do chính trình duyệt dựng, header in kèm `document.title` và URL của tab:

![Preview PR #11 trước merge: tiêu đề mới, header in ghi URL preview](images/29-preview-pr11-in-title-url.png)

![Production trước merge: tiêu đề cũ, header in ghi URL production](images/30-production-truoc-merge-in-title-url.png)

5. Observer `Deployment_Observation_23520804/observe_title.mjs` là script anh em tối giản của `observe_prod_cdp_23520804.mjs`: cùng bám tab thật qua CDP 9222, nhưng đọc `<title>` thay vì tên asset. Mỗi khoảng 5 giây nó fetch `https://ie104-todo-23520804.vercel.app/?cb=<unix_ms>` với `cache: 'no-store'`, ghi UTC mili giây lúc bắt đầu request và lúc đọc xong body, mốc monotonic, HTTP status, `x-vercel-id`, `age` và tiêu đề. Không dùng curl vì curl bị WAF Vercel trả 403 challenge; trình duyệt thật qua được checkpoint nên fetch cùng origin trả 200.
6. Toàn bộ vòng merge chạy trong một tiến trình foreground: chờ observer đủ 2 mẫu cũ HTTP 200, merge `gh pr merge 11 --merge --match-head-commit 133e1e2...`, đọc lại `mergedAt`, rồi chờ observer thấy tiêu đề mới. Không tắt hay mở lại trình duyệt, không đọc cookie/token, không sửa WAF.

| Mốc (UTC) | Giá trị | So với `mergedAt` |
| --- | --- | ---: |
| GitHub `mergedAt` PR #11, merge commit `decbe3c` | 2026-12-10T16:45:48Z | 0 s |
| Mẫu cũ cuối: bắt đầu / đọc xong body, HTTP 200, tiêu đề cũ | 16:45:55.909Z / 16:45:55.987Z | +7,909 / +7,987 s |
| Mẫu mới đầu: bắt đầu / đọc xong body, HTTP 200, tiêu đề mới | 16:46:00.990Z / 16:46:01.534Z | +12,990 / +13,534 s |
| Vercel báo check `Vercel` success cho `decbe3c` | 2026-12-10T16:45:57Z | +9 s |

Kết luận theo khoảng: production còn trả tiêu đề cũ ở mốc +7,99 giây và đã trả tiêu đề mới trước +13,53 giây. `mergedAt` của GitHub chỉ chính xác tới giây và nhịp lấy mẫu là 5 giây, nên cận dưới chắc chắn là +6,91 giây (mốc bắt đầu mẫu cũ cuối trừ 1 giây dung sai) và cận trên là +13,53 giây. Khoảng **6,91 đến 13,53 giây** này tính từ `mergedAt`, gồm độ trễ mạng, thời gian tải HTML và nhịp lấy mẫu; không phải SLA và không phải thời gian render xong giao diện.

Bản ghi thô của lần đo này: `artifacts/vercel/poll-title-pr11-cdp.jsonl` (5 mẫu và 1 dòng `type=result`; 2 mẫu cũ trước merge, 2 mẫu cũ sau merge, 1 mẫu mới; không có cookie/token), SHA-256 `5edfca768078a14767d111deee983d853399748644492368a59fd468ea18ee75`.

7. Sau merge, production trả tiêu đề mới (cùng cách in, header có tiêu đề và URL), và CI trên `main` xanh:

![Production sau merge: tiêu đề mới, header in ghi URL production](images/31-production-sau-merge-in-title-url.png)

CI `main` tại `decbe3c`: run [48596812566](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48596812566), Success.

Ba số đo không thay thế nhau: PR #7 là chênh lệch dấu thời gian GitHub với Vercel (9 giây, không có quan sát trình duyệt); PR #9 là cửa sổ quan sát lúc đổi bundle (4,85 đến 11,00 giây, tiêu đề không đổi); PR #11 là cửa sổ quan sát lúc đổi tiêu đề (6,91 đến 13,53 giây).

Tệp thô trong `artifacts/vercel/`: `prod-truoc-merge.html` (title `Việc cần làm`), `prod-sau-merge.html` (title `Việc cần làm | IE104 23520804`), `prod-sau-merge.headers` (HTTP/2 200, `server: Vercel`), `poll-production.jsonl` (mẫu duy nhất trước merge của PR #7), `poll-production-pr9-cdp.jsonl` (toàn bộ 10 dòng của lần quan sát PR #9), `poll-title-pr11-cdp.jsonl` (6 dòng của lần quan sát tiêu đề PR #11), `branch-protection.json`.

Hai điểm cần biết khi mở link: bản preview đang bật Vercel Authentication mặc định nên gọi không kèm phiên đăng nhập sẽ trả 302 về trang đăng nhập Vercel, còn bản production mở công khai HTTP 200; và ảnh `20`, `21` là ảnh chụp trang view-source trong Chromium, không có thanh địa chỉ, nên tiêu đề được đối chiếu thêm bằng hai tệp HTML thô ở trên.

Ghi chú trạng thái trung thực: phần Vercel (nhập repo, build `npm run build` ra `dist`, Production Branch `main`, preview, production, số đo sau merge) đã hoàn tất và có bằng chứng đọc lại từ GitHub, Vercel, HTTP và cửa sổ quan sát bằng trình duyệt thật. Bản sửa cuối cùng (PR #9) đã merge thành `1342011`; PR #11 chỉ đổi một dòng tiêu đề và đã merge thành `decbe3c`. Báo cáo chỉ khẳng định đồng bộ đa tab ở mức best effort như ghi tại Phần 1.

## Mở rộng A và B: không chọn

Không làm Firebase Crashlytics (A) và Firebase Analytics (B). Lý do: đề xếp hai phần này vào phần mở rộng, và project Firebase cho Crashlytics web cần gói Blaze có gắn tài khoản thanh toán. Báo cáo này chỉ trình bày phần bắt buộc.

## Vấn đáp

**1. Trong `ci.yml`, dòng nào quyết định khi nào workflow chạy? Bỏ `needs` thì sao?**

Khối `on:` quyết định: `pull_request` (mọi pull request) và `push: branches: [main]` (chỉ khi main thay đổi). Với `needs: unit-and-build`, nếu `unit-and-build` fail thì job `e2e` bị skip nên tiết kiệm thời gian máy ảo runner (không cài Playwright/Chromium cho code đã hỏng), đổi lại khi cả hai job đều đậu thì tổng thời gian chạy tính từ lúc mở PR kéo dài bằng tổng thời gian hai job nối tiếp. Nếu bỏ `needs: unit-and-build`, hai job chạy song song ngay từ đầu: tổng thời gian chờ khi cả hai job đậu sẽ ngắn hơn (xấp xỉ thời gian của job chậm hơn), nhưng khi `unit-and-build` lỗi thì `e2e` vẫn chạy và tốn thêm phút runner.

**2. Vì sao dùng `npm ci` mà không dùng `npm install` trên GitHub Actions?**

`npm ci` cài đúng phiên bản đã khóa trong `package-lock.json`, xóa `node_modules` trước khi cài nên kết quả lặp lại được giữa các lần chạy; `npm install` có thể cập nhật lockfile và cài phiên bản mới hơn, làm CI khác máy local. Vì vậy `package-lock.json` phải được commit, và trong repo này nó có trong commit đầu tiên.

**3. Bản preview khác bản production thế nào, ai dùng bản nào?**

Preview sinh ra cho mỗi lần push lên nhánh không phải main và mỗi pull request, mỗi bản một link riêng, dùng để người viết code và người review kiểm tra thay đổi trước khi merge. Production sinh ra khi main thay đổi, tức sau khi merge, là bản người dùng thật dùng. Vì main chỉ nhận code đã qua CI, production luôn là code đã qua test.

**4. Nếu CI đỏ nhưng vẫn merge được thì cấu hình nào sai?**

Thiếu status check bắt buộc, hoặc tên check cấu hình không khớp tên job thật (`unit-and-build`, `e2e`), hoặc quy tắc không áp dụng cho admin và người merge là admin. Trong bài này `enforce_admins` bật và hai check đúng tên, nên PR #4 bị chặn với `mergeStateStatus: BLOCKED`.

**5. Vì sao test xanh mà website vẫn crash khi chạy thật? Crashlytics cho biết gì?**

Test chỉ kiểm những tình huống mình nghĩ tới, với dữ liệu mình tạo ra; người dùng thật hoặc dữ liệu cũ có thể rơi vào ca chưa được kiểm. Ví dụ thực tế trong bài này: ngay cả khi `loadTasks()` đã bọc `JSON.parse` trong `try/catch`, nếu chỉ kiểm tra `Array.isArray(parsed)` mà không kiểm tra từng phần tử, một mảng chứa `null` vẫn lọt qua và làm render ném `Cannot read properties of null (reading 'done')` (trang trắng), hoặc `done: "false"` bị hiểu thành đã xong; ngoài ra nếu `useEffect` chạy ngay lúc mount thì còn tự ghi đè dữ liệu hỏng bằng `[]`. Crashlytics (nếu bật) ghi lại lỗi chưa được bắt kèm stack, phiên bản code (mã commit), trình duyệt và thời điểm, nhờ đó biết lỗi xảy ra ở bản deploy nào và trong hoàn cảnh nào. Dù không chọn phần mở rộng A, bản sửa sau audit đã kiểm tra schema từng phần tử (`id`, `title`, `done`), phân biệt `missing`/`corrupt`/`inaccessible`, giữ nguyên dữ liệu gốc không tự ghi đè, hiện cảnh báo tiếng Việt khi đọc/ghi lỗi hoặc xung đột đa tab, và bổ sung test hồi quy ở cả 3 mức.

**6. Lỗi crash khác lỗi đã bắt (handled) thế nào?**

Crash là lỗi không được bắt, làm chương trình dừng; với React là lỗi ném ra lúc render không có error boundary, cả giao diện bị gỡ, người dùng thấy trang trắng. Lỗi đã bắt là lỗi được `try/catch` hoặc error boundary xử lý, trang vẫn chạy tiếp; muốn biết nó xảy ra thì phải chủ động gửi về Crashlytics (ví dụ `recordError`). Trong bài này lỗi tên quá dài là lỗi đã bắt: hiện `role="alert"`, `aria-invalid`, `aria-describedby` và không thêm việc.

**7. Vì sao không gửi tên công việc lên Analytics?**

Tên công việc là nội dung do người dùng nhập, có thể chứa thông tin cá nhân (tên người, số điện thoại, địa chỉ). Analytics chỉ cần số liệu tổng hợp để hiểu hành vi, nên chỉ gửi con số và mã phân loại như `title_length`, `reason` (`empty`, `too_long`), `filter` (`all`, `active`, `done`), `was_done`. Gửi nội dung đi là thu thập dữ liệu cá nhân ngoài mục đích và làm tăng rủi ro lộ dữ liệu.

## Ghi chú trung thực về môi trường đo

- Bộ số liệu ở Phần 1 (`62` Vitest test, `10` E2E test, `build`) chạy thật trên máy với Node `v24.24.0` (khớp `engines: 24.x` trong `package.json` và môi trường Node 24 của GitHub Actions): lần chạy có ảnh cửa sổ terminal `27`, `28` ở head `133e1e2`, lần chạy trước đó ở head `64ea462` (head PR #9 được merge). Các lượt chạy đầu trên máy dùng nhầm Node hệ thống `v26.8.2` nên đã chạy lại bằng Node 24.
- Các ảnh `01`, `02` là ảnh dựng lại từ log của lần chạy trước bản sửa PR #9 (`50` Vitest, `7` E2E), giữ làm mốc lịch sử. Ảnh `03`, `10`, `11`, `12` là ảnh dựng lại từ nội dung file log/JSON/CLI thật trong `artifacts/` và `docs/evidence/`. Tất cả các ảnh dựng này **không phải** ảnh chụp cửa sổ terminal hay giao diện web GitHub.
- Các ảnh `06`-`09` và `14`-`17` là ảnh chụp giao diện ứng dụng render thật trên Chromium; các ảnh `04`, `05`, `13` là ảnh chụp giao diện web GitHub.
- Các ảnh `18`-`24` chụp ngày 10/12/2026 từ trình duyệt đã đăng nhập: `18` và `19` là giao diện web GitHub (PR #4 lúc mở lại và trang Settings -> Branches), `20`, `21`, `24` là Chromium render trang thật (hai ảnh view-source và một ảnh giao diện production), `22` là dashboard Vercel, `23` là trang Actions của run 48575666560.
- Ảnh `25`, `26` là ảnh dựng lại từ log của lần chạy `62` Vitest và `10` E2E tại head `64ea462`; phần log giữ nguyên văn, chỉ lược dòng `RUN` chứa đường dẫn máy, và ảnh có ghi rõ đây là ảnh dựng chứ không phải ảnh chụp cửa sổ terminal. Ảnh `27`, `28` là ảnh chụp cửa sổ `xterm` thật của lần chạy tại head `133e1e2` (cùng số `62` và `10`), chụp nguyên cửa sổ, không dựng lại. Ảnh `29`-`31` là bản in do Thorium dựng qua CDP 9222; header in có `document.title` và URL của tab, phần thân là giao diện render thật.
- Số đo Phần 4 tách làm ba: PR #7 chỉ có chênh lệch dấu thời gian GitHub và Vercel (9 giây), không có quan sát trình duyệt; PR #9 có cửa sổ quan sát CDP liên tục lúc đổi bundle và chỉ kết luận theo khoảng `4,85` đến `11,00` giây; PR #11 có cửa sổ quan sát CDP liên tục lúc đổi tiêu đề, observer chạy trước merge, và chỉ kết luận theo khoảng `6,91` đến `13,53` giây. Không dùng con số trung gian nào làm độ trễ chính xác.
- CI của PR #10 tại head `bc3f313` có một lần đỏ ở job `e2e`: image runner chuyển sang Ubuntu 26.04 nên `npx playwright install --with-deps chromium` không cài được các gói font (`fonts-unifont`, `xfonts-cyrillic`, ...), lỗi ở bước cài trình duyệt chứ không phải ở test. Chạy lại đúng workflow đó (run 48598878784) thì cả `unit-and-build` và `e2e` đều pass; không sửa `ci.yml`.
- Không có số liệu log nào được sửa tay; mọi kết quả sai/thiếu đều ghi rõ hiện trạng.