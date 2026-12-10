# Báo cáo bài thực hành deploy - IE104.R11

## Thông tin

| Trường | Giá trị |
| --- | --- |
| Họ tên | Phan Chí Kiên |
| MSSV | 23520804 |
| Repo GitHub | https://github.com/pckienuit/ie104-todo-23520804 (public) |
| Website production | Chưa có, xem mục "Phần 4" bên dưới (đang chờ đăng nhập Vercel) |
| Ứng dụng | Todo Vite + React 19, dữ liệu trong localStorage khóa `todos` |
| Phạm vi làm | Phần bắt buộc 1-4. Không làm mở rộng A/B (Firebase) |

## Phần 1: website và ba mức test

Chức năng theo bảng F1-F6 của đề: thêm việc (F1), đánh dấu hoàn thành (F2), xóa (F3), lọc (F4), đếm việc còn lại (F5), lưu trữ (F6). Nhãn giao diện giữ đúng đề: `Tên công việc`, `Thêm`, `Còn N việc`, `Xóa`, `Tất cả`, `Chưa xong`, `Đã xong`, checkbox có `aria-label` là tên việc.

| Mức | Thư mục | Số test | Nội dung |
| --- | --- | --- | --- |
| Unit | `src/lib/todo.test.js` | 27 | `createTask` (biên 0/1/100/101 ký tự), `toggleTask`, `countRemaining`, `filterTasks`, `removeTask`, `loadTasks`/`saveTasks` |
| Giao diện | `src/App.test.jsx` | 9 | Thêm, lỗi tên sai, hoàn thành, trạng thái rỗng, lọc, xóa, đọc lại từ localStorage |
| E2E | `e2e/*.spec.js` | 3 | `todo.spec.js` (thêm, hoàn thành), `loc.spec.js` (lọc), `luu-tru.spec.js` (tải lại trang vẫn còn dữ liệu) |

Kết quả chạy thật trên máy:

- `npm test`: 36 test pass, 2 file.
- `npm run test:e2e`: 3 test pass (Chromium thật do Playwright tự build và preview).
- `npm run build`: thành công, `dist/assets/index-*.js` 221.57 kB.

Ảnh: `docs/images/01-npm-test.png`, `docs/images/02-npm-test-e2e.png`, giao diện thật ở `06-ui-desktop.png` (1280x800), `07-ui-mobile.png` (390x844), trạng thái lỗi `08-ui-loi.png`, bộ lọc không khớp `09-ui-loc-rong.png`.

## Phần 2: GitHub Actions

Workflow `.github/workflows/ci.yml`: chạy khi có `pull_request` và khi `push` lên `main`. Hai job:

- `unit-and-build` trên `ubuntu-latest`: `actions/checkout@v6`, `actions/setup-node@v6` với Node 24 và `cache: npm`, rồi `npm ci`, `npm test`, `npm run build`.
- `e2e` có `needs: unit-and-build`: `npm ci`, `npx playwright install --with-deps chromium`, `npm run test:e2e`.

Kết quả thật:

- Lần chạy đầu trên `main` (run 48553541761, commit 1413f24): cả hai job xanh, 1m52s.
- PR thử CI đỏ (#4, nhánh `thu-loi`, run 48556374625): sửa kỳ vọng test từ `Còn 1 việc` thành `Còn 2 việc` trong `src/App.test.jsx`. Kết quả `unit-and-build` fail sau 13s, `e2e` bị skip vì `needs`, run kết luận Failure. Dòng log chỉ ra lỗi:

```
FAIL  src/App.test.jsx > thêm việc mới và cập nhật bộ đếm
TestingLibraryElementError: Unable to find an element with the text: Còn 2 việc.
     14|   expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()
```

PR #4 đã đóng, không merge. Ảnh: `04-ci-xanh-main.png` (run xanh trên main), `05-actions-run-do.png` (run đỏ), `03-ci-do-log.png` (log lỗi).

Ghi chú có thật: lần chạy CI của PR #2 (run 48555066900) job `e2e` fail ngay ở bước `npx playwright install --with-deps chromium` vì máy ảo Ubuntu 26.04 lúc đó không truy cập được kho gói của Ubuntu (`E: Unable to locate package fonts-unifont`), không phải lỗi code. Tôi bấm "Re-run failed jobs", lần chạy lại xanh (e2e 33s). Vì vậy PR #2 có hai lần chạy job e2e trong lịch sử Actions.

## Phần 3: pull request, bảo vệ nhánh main, merge

Cấu hình bảo vệ `main` (đọc lại bằng `gh api repos/pckienuit/ie104-todo-23520804/branches/main/protection`, ảnh `10-branch-protection.png`, dữ liệu gốc `docs/evidence/branch-protection.json`):

| Thiết lập | Giá trị đọc lại |
| --- | --- |
| Yêu cầu pull request | có, `required_approving_review_count: 0` |
| Status check bắt buộc | `unit-and-build`, `e2e` (`strict: true`, tức nhánh phải cập nhật với main) |
| Áp dụng cho cả admin | `enforce_admins.enabled: true` |
| Force push / xóa nhánh | đều tắt |

Ba pull request chức năng đã merge (mỗi cái một chức năng, một nhánh, code kèm test, CI xanh trước khi merge):

| PR | Nhánh | Nội dung | Merge commit | Thời điểm merge |
| --- | --- | --- | --- | --- |
| #1 | `feature/loc-cong-viec` | F4 lọc với `filterTasks` + 3 nút lọc, 5 unit + 2 giao diện | 177888e | 2026-12-10T13:16:18Z |
| #2 | `feature/xoa-cong-viec` | F3 xóa với `removeTask` + nút `Xóa`, 4 unit + 2 giao diện | 0a1ca5d | 2026-12-10T13:23:38Z |
| #3 | `feature/luu-tru` | F6 lưu localStorage khóa `todos` + 2 E2E mới, 5 unit + 1 giao diện | 80c7400 | 2026-12-10T13:26:26Z |

PR #4 (`thu-loi`) đóng, không merge. Ảnh danh sách PR: `13-danh-sach-pr.png`.

Thử merge PR #4 khi CI đỏ, GitHub chặn thật:

```
X Pull request #4 is not mergeable: the base branch policy prohibits the merge.
```

(`mergeStateStatus: BLOCKED` với `unit-and-build: FAILURE`). Ảnh `12-merge-bi-chan.png`.

Thử push thẳng lên `main` (commit tài liệu nhỏ, đã hủy commit này ngay sau khi chụp):

```
remote: error: GH006: Protected branch update failed for refs/heads/main.
remote: - Changes must be made through a pull request.
remote: - 2 of 2 required status checks are expected.
To https://github.com/pckienuit/ie104-todo-23520804.git
 ! [remote rejected] main -> main (protected branch hook declined)
error: failed to push some refs to 'https://github.com/pckienuit/ie104-todo-23520804.git'
```

Ảnh `11-push-thang-bi-tu-choi.png`, nguyên văn trong `artifacts/ci/push-thang-main.txt`.

## Phần 4: deploy Vercel

Chưa hoàn thành, đang bị chặn ở bước đăng nhập Vercel. Trạng thái thật đã kiểm:

- Máy chưa có Vercel CLI (`vercel: command not found`), không có `~/.vercel`, không có `~/.config/vercel`, không có token Vercel trong biến môi trường.
- Trình duyệt trên máy mở `https://vercel.com/dashboard` thì bị chuyển tới trang đăng nhập (`/login?next=%2Fdashboard`), tức chưa có phiên đăng nhập. Trình duyệt cũng chưa đăng nhập GitHub (trang GitHub hiện nút "Sign in"), nên không thể dùng "Continue with GitHub" mà không nhập tài khoản.
- Vì vậy chưa có link preview và chưa có link production để đưa vào báo cáo, và cũng chưa đo được thời gian từ lúc merge đến lúc production cập nhật.

Việc còn lại, làm sau khi có phiên đăng nhập Vercel (gói Hobby, đăng nhập bằng GitHub):

1. Add New - Project, chọn repo `pckienuit/ie104-todo-23520804`, giữ lệnh `npm run build`, thư mục `dist`.
2. Settings - Git, kiểm tra Production Branch là `main`.
3. Mở link `*.vercel.app`, thêm vài việc để kiểm tra bản thật.
4. Mở một PR đổi tiêu đề trang trong `index.html`, lấy link preview Vercel xuất hiện trong PR, so với bản production.
5. Merge, bấm giờ từ lúc merge đến lúc bản production đổi tiêu đề, ghi con số đo được vào báo cáo.

Phần GitHub (1-3) đã xong nên khi Vercel được nối, mỗi lần `main` thay đổi là production tự cập nhật, mỗi PR có preview riêng.

## Mở rộng A và B: không chọn

Không làm Firebase Crashlytics (A) và Firebase Analytics (B). Lý do: đề xếp hai phần này vào phần mở rộng, và project Firebase cho Crashlytics web cần gói Blaze có gắn tài khoản thanh toán. Báo cáo này chỉ trình bày phần bắt buộc.

## Vấn đáp

**1. Trong `ci.yml`, dòng nào quyết định khi nào workflow chạy? Bỏ `needs` thì sao?**

Khối `on:` quyết định: `pull_request` (mọi pull request) và `push: branches: [main]` (chỉ khi main thay đổi). Bỏ `needs: unit-and-build` thì job `e2e` chạy song song ngay từ đầu, không chờ unit test và build; như vậy E2E vẫn tốn máy ảo để chạy dù code không build được, và thời gian phản hồi PR lâu hơn vì E2E là job chậm nhất.

**2. Vì sao dùng `npm ci` mà không dùng `npm install` trên GitHub Actions?**

`npm ci` cài đúng phiên bản đã khóa trong `package-lock.json`, xóa `node_modules` trước khi cài nên kết quả lặp lại được giữa các lần chạy; `npm install` có thể cập nhật lockfile và cài phiên bản mới hơn, làm CI khác máy local. Vì vậy `package-lock.json` phải được commit, và trong repo này nó có trong commit đầu tiên.

**3. Bản preview khác bản production thế nào, ai dùng bản nào?**

Preview sinh ra cho mỗi lần push lên nhánh không phải main và mỗi pull request, mỗi bản một link riêng, dùng để người viết code và người review kiểm tra thay đổi trước khi merge. Production sinh ra khi main thay đổi, tức sau khi merge, là bản người dùng thật dùng. Vì main chỉ nhận code đã qua CI, production luôn là code đã qua test.

**4. Nếu CI đỏ nhưng vẫn merge được thì cấu hình nào sai?**

Thiếu status check bắt buộc, hoặc tên check cấu hình không khớp tên job thật (`unit-and-build`, `e2e`), hoặc quy tắc không áp dụng cho admin và người merge là admin. Trong bài này `enforce_admins` bật và hai check đúng tên, nên PR #4 bị chặn với `mergeStateStatus: BLOCKED`.

**5. Vì sao test xanh mà website vẫn crash khi chạy thật? Crashlytics cho biết gì?**

Test chỉ kiểm những tình huống mình nghĩ tới, với dữ liệu mình tạo ra; người dùng thật tạo ra dữ liệu và cách dùng chưa được test. Ví dụ kinh điển của đề: `loadTasks()` đọc `localStorage` bằng `JSON.parse`, nếu giá trị bị sửa thành dữ liệu hỏng thì trang trắng, mà không test nào ghi dữ liệu hỏng nên toàn bộ test vẫn xanh. Crashlytics (nếu bật) ghi lại lỗi chưa được bắt kèm stack, phiên bản code (mã commit), trình duyệt và thời điểm, nhờ đó biết lỗi xảy ra ở bản deploy nào và trong hoàn cảnh nào. Trong bài này tôi không chọn phần mở rộng A, nhưng đã đặt `loadTasks()` trong `try/catch` trả `[]` để dữ liệu hỏng không làm trắng trang, và có unit test cho đúng trường hợp đó.

**6. Lỗi crash khác lỗi đã bắt (handled) thế nào?**

Crash là lỗi không được bắt, làm chương trình dừng; với React là lỗi ném ra lúc render không có error boundary, cả giao diện bị gỡ, người dùng thấy trang trắng. Lỗi đã bắt là lỗi được `try/catch` hoặc error boundary xử lý, trang vẫn chạy tiếp; muốn biết nó xảy ra thì phải chủ động gửi về Crashlytics (ví dụ `recordError`). Trong bài này lỗi tên quá dài là lỗi đã bắt: hiện `role="alert"`, `aria-invalid`, `aria-describedby` và không thêm việc.

**7. Vì sao không gửi tên công việc lên Analytics?**

Tên công việc là nội dung do người dùng nhập, có thể chứa thông tin cá nhân (tên người, số điện thoại, địa chỉ). Analytics chỉ cần số liệu tổng hợp để hiểu hành vi, nên chỉ gửi con số và mã phân loại như `title_length`, `reason` (`empty`, `too_long`), `filter` (`all`, `active`, `done`), `was_done`. Gửi nội dung đi là thu thập dữ liệu cá nhân ngoài mục đích và làm tăng rủi ro lộ dữ liệu.

## Ghi chú trung thực về môi trường đo

- Máy local dùng Node v26.8.2, trong khi CI và `engines` của `package.json` là Node 24.x. Các số test/build ở mục Phần 1 là đo trên Node 26; CI chạy lại toàn bộ trên Node 24 và xanh.
- Ảnh `01`, `02`, `03`, `10`, `11`, `12` là ảnh chụp nội dung output của lệnh thật, xuất từ chính file log/JSON đã lưu trong `artifacts/` và `docs/evidence/`; không có số liệu nào được viết lại bằng tay.
- Mạng của máy khi làm bài chập chờn ở bước phân giải tên miền GitHub (nhiều lệnh `gh`/`git` phải chạy lại). Không có lệnh nào được sửa kết quả; chỉ chạy lại cho tới khi kết nối được.