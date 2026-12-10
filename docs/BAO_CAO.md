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
| Unit | `src/lib/todo.test.js` | 31 | `createTask` (biên 0/1/100/101 ký tự UTF-16), `toggleTask`, `countRemaining`, `filterTasks`, `removeTask`, `loadTasks`/`saveTasks` (phân biệt `missing`/`corrupt`/`inaccessible`, lọc phần tử `null` hoặc sai kiểu `id`/`title`/`done`, giữ nguyên bản gốc không ghi đè, cảnh báo khi ghi lỗi) |
| Giao diện | `src/App.test.jsx` | 19 | Thêm, lỗi tên sai, hoàn thành, trạng thái rỗng, lọc, xóa, đọc lại từ localStorage, giữ nguyên dữ liệu hỏng không tự ghi đè, cảnh báo lưu thất bại, kiểm tra xung đột đa tab và đồng bộ sự kiện `storage`, giữ focus bàn phím sau khi xóa hoặc hoàn thành trong bộ lọc |
| E2E | `e2e/*.spec.js` | 7 | `todo.spec.js` (1), `loc.spec.js` (1), `luu-tru.spec.js` (1), `da-tab.spec.js` (1: hai tab cùng mở không ghi đè mất việc của nhau), `giao-dien.spec.js` (3: tương phản viền control >= 3:1 và placeholder >= 4,5:1, focus sau xóa, focus sau hoàn thành trong `Chưa xong`) |

Kết quả chạy thật trên máy (Node `v24.24.0`, khớp `engines: 24.x`):

- `npm test`: 50 test pass, 2 file (31 unit + 19 giao diện).
- `npm run test:e2e`: 7 test pass, 5 file (Playwright tự build và preview, chạy trên Chromium thật).
- `npm run build`: thành công, `dist/assets/index-BNXq3_m0.js` 224.46 kB (gzip 70.63 kB), CSS 2.92 kB.

Cải tiến toàn vẹn lưu trữ, tương phản và điều hướng bàn phím sau audit:

- Lưu trữ (`src/lib/todo.js`, `src/App.jsx`): tách rõ trạng thái `missing`, `ok`, `corrupt`, `inaccessible`; kiểm tra từng phần tử (`id` chuỗi khác rỗng, `title` chuỗi không toàn khoảng trắng, `done` kiểu `boolean`); không tự ghi đè dữ liệu hỏng trong `localStorage` khóa `todos`; so sánh snapshot gốc trước khi ghi để phát hiện xung đột giữa hai tab và nghe sự kiện `storage` khi tab chưa có thay đổi chưa lưu; hiện cảnh báo tiếng Việt khi `setItem` thất bại (như `QuotaExceededError`).
- Khả năng tiếp cận (`src/index.css`, `src/App.css`, `src/App.jsx`): dùng `--control-line: #767670` cho viền ô nhập, nút lọc và nút `Xóa` (tương phản 4,57:1 trên nền trắng, 4,19:1 trên nền trang `#f6f5f2`), placeholder dùng `--muted` `#63636b` (5,95:1 trên nền trắng); đưa focus về checkbox hàng còn lại hoặc ô nhập khi xóa hàng hay khi hoàn thành làm hàng rời bộ lọc `Chưa xong`/`Đã xong`. Giới hạn đã biết: `createTask` đếm độ dài bằng `.length` (đơn vị UTF-16), chưa tách theo grapheme cluster Unicode.

Ảnh kết quả chạy lệnh (ảnh dựng từ file log trong `artifacts/local/`, **không phải** ảnh chụp cửa sổ terminal):

![Kết quả chạy npm test dựng từ artifacts/local/npm-test.log](images/01-npm-test.png)

![Kết quả chạy npm run test:e2e dựng từ artifacts/local/npm-test-e2e.log](images/02-npm-test-e2e.png)

Ảnh chụp giao diện render thật trên Chromium:

![Giao diện Todo ở trạng thái bình thường trên desktop 1280x800](images/14-ui-desktop-1280.png)

![Giao diện Todo ở độ rộng mobile 390x844](images/15-ui-mobile-390.png)

![Cảnh báo tiếng Việt khi localStorage có phần tử null mà không ghi đè dữ liệu gốc](images/16-ui-loi-luu-tru.png)

![Vòng focus nằm trên checkbox hàng còn lại sau khi xóa bằng bàn phím](images/17-focus-sau-xoa.png)

Ảnh đợt dựng trước đó (`06`–`09`, bản trước khi tăng tương phản viền/placeholder):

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

Nhánh sửa lỗi sau audit (`fix/luu-tru-toan-ven`) cũng đi qua pull request, chờ CI xanh và merge vào `main`. PR #4 (`thu-loi`) đã đóng, không merge.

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
| Bản production hiện tại | deployment của commit `209eda3`, Environment `Production`, badge `Current`, Duration 5s, branch `main` |

Thực nghiệm đổi tiêu đề trang của đề:

1. Mở PR #7 từ nhánh `pr/tieu-de-trang-23520804`, chỉ đổi một dòng trong `index.html`: `<title>Việc cần làm</title>` thành `<title>Việc cần làm | IE104 23520804</title>`. Commit `9838993`, sau đó merge `main` vào nhánh (commit `8105e5d`) để đáp ứng điều kiện nhánh phải cập nhật với `main`.
2. CI xanh trước khi merge tại head `8105e5d`: run [48575666560](https://github.com/pckienuit/ie104-todo-23520804/actions/runs/48575666560), `unit-and-build` 14s, `e2e` 1m4s, run kết luận Success.
3. Vercel bot gắn link preview [ie104-todo-23520804-git-pr-tieu-929aaa-phan-chi-kiens-projects.vercel.app](https://ie104-todo-23520804-git-pr-tieu-929aaa-phan-chi-kiens-projects.vercel.app) ngay trong PR #7 (deployment `7ayppjupmLki6a3QLLjaAZNdza6A`, trạng thái Ready). Bản preview trả `document.title` là `Việc cần làm | IE104 23520804`, trong khi bản production lúc đó vẫn là `Việc cần làm`.
4. Merge bằng `gh pr merge 7 --merge --match-head-commit 8105e5d...`, GitHub đọc lại `mergedAt = 2026-12-10T15:13:51Z`, merge commit `209eda3`.
5. Vercel tạo deployment mới cho commit `209eda3` ở Environment `Production`, trạng thái `Ready`, Duration 5s, gắn domain `ie104-todo-23520804.vercel.app` và đặt làm bản `Current`.

Số đo thời gian từ lúc merge đến lúc production cập nhật:

| Mốc | Giá trị | Nguồn |
| --- | --- | --- |
| `mergedAt` của PR #7 | 2026-12-10T15:13:51Z | `gh pr view 7 --json mergedAt` |
| Vercel báo check `Vercel` success cho commit `209eda3` | 2026-12-10T15:14:00Z | `gh api .../commits/209eda3.../status` (status context `Vercel`) |
| Chênh lệch | 9 giây | hai mốc trên |
| Thời gian build của chính deployment | 5 giây | trang Deployment Details trên Vercel |

Tôi cũng tự gọi HTTP vào domain production để xác nhận, nhưng script ghi mẫu chỉ còn đúng một mẫu trước merge (`2026-12-10T22:12:06+07:00`, tiêu đề cũ) rồi dừng vì lỗi tiến trình, nên cửa sổ quan sát độc lập chỉ là khoảng `15:12:06Z` đến `15:17:12Z`, không dùng để tính số đo. Con số 9 giây ở trên là chênh lệch giữa hai dấu thời gian thật của GitHub và Vercel, không phải số ước lượng.

Ảnh và tệp bằng chứng:

![Source của bản preview PR #7 trong Chromium: title mới, deployment id dpl_7aypjpupmLki6a3QLLjaAZNdza6A](images/20-vercel-preview-tieu-de-moi.png)

![Source của bản production sau merge trong Chromium: title mới](images/21-vercel-production-tieu-de-sau-merge.png)

![Trang Deployment Details của commit 209eda3: Production, Current, Duration 5s, branch main](images/22-vercel-deployment-production.png)

![Actions run 48575666560 của PR #7: unit-and-build và e2e xanh trước khi merge](images/23-actions-pr7-xanh.png)

![Giao diện production render thật sau merge](images/24-vercel-ui-production.png)

Tệp thô trong `artifacts/vercel/`: `prod-truoc-merge.html` (title `Việc cần làm`), `prod-sau-merge.html` (title `Việc cần làm | IE104 23520804`), `prod-sau-merge.headers` (HTTP/2 200, `server: Vercel`), `poll-production.jsonl` (mẫu duy nhất trước merge), `branch-protection.json`.

Hai điểm cần biết khi mở link: bản preview đang bật Vercel Authentication mặc định nên gọi không kèm phiên đăng nhập sẽ trả 302 về trang đăng nhập Vercel, còn bản production mở công khai HTTP 200; và ảnh `20`, `21` là ảnh chụp trang view-source trong Chromium, không có thanh địa chỉ, nên tiêu đề được đối chiếu thêm bằng hai tệp HTML thô ở trên.

Ghi chú trạng thái trung thực: phần Vercel (nhập repo, build `npm run build` ra `dist`, Production Branch `main`, preview, production, số đo sau merge) đã hoàn tất và có bằng chứng đọc lại từ GitHub, Vercel và HTTP thật. Các thay đổi mã nguồn sau audit tiếp tục đi qua pull request riêng và không nằm trong phần này; báo cáo không khẳng định gì thêm về đồng bộ đa tab ngoài những gì đã ghi ở Phần 1.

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

- Bộ số liệu và ảnh mới ở Phần 1 (`50` Vitest test, `7` E2E test, `build`) được chạy thật trên máy với Node `v24.24.0` (khớp `engines: 24.x` trong `package.json` và môi trường Node 24 của GitHub Actions); các lượt chạy trước đó trên máy dùng Node hệ thống `v26.8.2`.
- Các ảnh `01`, `02`, `03`, `10`, `11`, `12` là ảnh dựng lại từ nội dung file log/JSON/CLI thật trong `artifacts/` và `docs/evidence/`, **không phải** ảnh chụp cửa sổ terminal hay giao diện web GitHub.
- Các ảnh `06`–`09` và `14`–`17` là ảnh chụp giao diện ứng dụng render thật trên Chromium; các ảnh `04`, `05`, `13` là ảnh chụp giao diện web GitHub.
- Các ảnh `18`–`24` chụp ngày 10/12/2026 từ trình duyệt đã đăng nhập: `18` và `19` là giao diện web GitHub (PR #4 lúc mở lại và trang Settings -> Branches), `20`, `21`, `24` là Chromium render trang thật (hai ảnh view-source và một ảnh giao diện production), `22` là dashboard Vercel, `23` là trang Actions của run 48575666560.
- Số đo Phần 4 dùng dấu thời gian đọc lại từ GitHub và Vercel; script tự gọi HTTP chỉ giữ được một mẫu trước merge nên khoảng quan sát riêng không dùng để tính số đo, đã ghi rõ ngay trong mục Phần 4.
- Không có số liệu log nào được sửa tay; mọi kết quả sai/thiếu đều ghi rõ hiện trạng.