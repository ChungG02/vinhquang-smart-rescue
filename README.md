# Vinh Quang Smart Rescue — v0.1.0

Giai đoạn 1: hệ thống độc lập nhận và điều phối cứu hộ, với Customer Rescue UI, Staff Dashboard, API Hono và D1 thực. Link demo khách hàng `/`, Dashboard `/dashboard`. Hai giao diện bám bố cục mẫu: đỏ cho khách hàng, xanh navy cho Dashboard, 5 thẻ thống kê, danh sách + bản đồ. Không dùng ảnh mẫu để giả lập bản đồ/số liệu; dữ liệu lấy từ yêu cầu thực trong database demo.

## 1. Khởi tạo (Windows / PowerShell)

Yêu cầu Node >=22.12, pnpm, Cloudflare account. Giải nén vào thư mục riêng `D:\PAT\vinhquang-smart-rescue` (không chép đè repo Vinh Quang).

```powershell
pnpm install
pnpm exec wrangler login
pnpm exec wrangler d1 create vinhquang-smart-rescue-db
```

Copy **database_id** được Cloudflare trả về vào `wrangler.jsonc`, thay `REPLACE_WITH_D1_DATABASE_ID`. Không tạo DB lần thứ hai nếu đã có. Database này là DB demo riêng, tuyệt đối không dùng database EmDash. Chưa cần tạo R2 ở giai đoạn 1, vì ảnh sự cố thuộc giai đoạn 2.

```powershell
Copy-Item .dev.vars.example .dev.vars
```

Đặt `ADMIN_PASSWORD` dài >=16 ký tự, `RESCUE_PROXY_SECRET` ngẫu nhiên >=32 ký tự (không dùng chuỗi mẫu). `ADMIN_USER` mặc định `admin`. Không commit `.dev.vars` hoặc token. Có thể tạo secret random bằng `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```powershell
pnpm run db:local
pnpm test
pnpm run build
pnpm run check:worker
pnpm run dev
```

Customer demo `http://localhost:8788/`, Dashboard `http://localhost:8788/dashboard`. Dev dùng D1 local. `pnpm run dev` build frontend trước khi khởi động Wrangler; nếu sửa JSX/CSS, dừng và chạy lại. Khi `pnpm install` thành công, commit `pnpm-lock.yaml`.

## 2. Thử luồng nghiệp vụ

1. Đăng nhập Dashboard với `admin` và mật khẩu local. Vào Đội cứu hộ, tạo một đội với số điện thoại công việc **dữ liệu demo**. Có thể tạo tài khoản dispatcher tại Cài đặt.
2. Mở cửa sổ riêng tới `/`, nhấn nút CỨU HỘ 24/7. Cho phép GPS hoặc chọn điểm trên bản đồ và nhập địa chỉ/mốc nhận biết. Không sử dụng tọa độ/số điện thoại thật khi thử.
3. Chọn sự cố, nhập số thử nghiệm, xác nhận đồng ý chia sẻ dữ liệu, gửi. Mã CH được tạo từ dữ liệu thật, không phải số cố định trong ảnh mẫu.
4. Dashboard tự làm mới khoảng 5 giây. Chọn yêu cầu, chọn đội, ETA tùy chọn (nhân viên nhập), nhấn Tiếp nhận & phân công.
5. Cập nhật Đang di chuyển, Đã đến, Hoàn thành. Popup theo dõi tự cập nhật khoảng 6 giây; khi tab ẩn giảm polling, khi terminal/đóng popup thì dừng. Nhân viên có thể mở Google Maps chỉ đường theo tọa độ hoặc gọi số khách qua `tel:`. Không thực hiện cuộc gọi thật trong demo.
6. Chọn yêu cầu đã hoàn thành để xem lịch sử. Khách có thể hủy khi trạng thái pending; sau khi tiếp nhận, liên hệ nhân viên. Refresh tab giữ token theo dõi trong sessionStorage, đóng tab có thể mất token (tracking link đa thiết bị thuộc giai đoạn 2).
7. Chạy thêm test từ chối GPS, GPS sai số lớn, kéo ghim, gửi hai lần, sai token, hai điều phối viên tranh tiếp nhận. Không phải luồng cứu hộ thật.

## 3. Deploy link demo độc lập

Giữ `DEMO_MODE` là `true`. Tạo secrets Worker mới (khác CMS, khác Auto Web Testing):

```powershell
pnpm run db:remote
pnpm exec wrangler secret put ADMIN_PASSWORD
pnpm exec wrangler secret put RESCUE_PROXY_SECRET
pnpm run deploy
```

Nếu Worker chưa tồn tại, Wrangler có thể hỏi tạo; hoặc deploy ban đầu với secrets chưa cấu hình, API ghi/đăng nhập fail closed, sau đó put secrets. Dùng URL **thực tế** Wrangler in ra; dự kiến `https://vinhquang-smart-rescue.<workers-subdomain>.workers.dev` và `/dashboard`. Không dùng `pnpm deploy` (xung đột lệnh tích hợp pnpm). Chỉ chia sẻ tài khoản test qua kênh riêng. Không gửi secret vào chat hoặc commit Git.

Demo không yêu cầu API key bản đồ, mặc định OSM standard tile chỉ dành cho thử nghiệm tương tác lưu lượng thấp, có attribution; tuân thủ https://operations.osmfoundation.org/policies/tiles/. Không bulk download/prefetch. Khi đưa vào vận hành thật, cấu hình tile provider có điều khoản phù hợp và đánh giá việc chia sẻ viewport vị trí với nhà cung cấp. Không sử dụng public Nominatim để tra dữ liệu riêng tư. Địa chỉ giai đoạn 1 do khách xác nhận thủ công; tọa độ là dữ liệu từ GPS hoặc điểm người dùng chọn.

## 4. Kiến trúc và bảo mật

- `worker/index.mjs`: Hono router + static assets. API cùng origin. `worker/api.mjs`: xử lý API, kiểm tra quyền và nghiệp vụ. `worker/core.mjs`: validate, hash, transition, bounded JSON.
- `src/CustomerRescue.jsx`: React island dùng chung với website Vinh Quang; `src/Dashboard.jsx`: giao diện điều phối; `src/shared.jsx`: Leaflet, helper API, polling; `src/rescue.css` scoped, `src/dashboard.css` chỉ dùng worker mới. Dùng CSS trực tiếp để kiểm soát bố cục mẫu, Hono ESM và SQL D1 chuẩn thay vì Drizzle để giữ câu lệnh atomic dễ kiểm chứng. Không thay đổi kiến trúc hai Worker đã thống nhất.
- `migrations/0001_core.sql`: staff_users, sessions, rescue_teams, rescue_requests, rescue_status_history, audit_logs, rate_limits. Trạng thái và history cập nhật cùng trigger SQLite; version optimistic locking; không cấp cùng một đội cho hai yêu cầu đang xử lý. Pending -> accepted -> on_the_way -> arrived -> completed. Staff có thể hủy pending/accepted. Tạo đội và tài khoản bằng UI; không seed số liệu giả.
- Bootstrap admin dùng secret, thành viên băm scrypt; token phiên 256 bit băm SHA-256, cookie HttpOnly/SameSite/Secure trên HTTPS, 8 giờ. Đổi secret quản trị hoặc vô hiệu hóa tài khoản thu hồi phiên tương ứng. Admin quản lý tài khoản/đội; dispatcher điều phối, xem dữ liệu phục vụ nghiệp vụ. Không hiển thị password hash hoặc tracking hash.
- Customer gửi token ngẫu nhiên để theo dõi và retry idempotent trong phiên form. DB chỉ lưu hash token. API tracking trả trạng thái/đội/ETA/lịch sử, không trả phone/GPS của khách. Origin + JSON + size cap + rate limit; IP/phone rate limit dùng HMAC. Không ghi log payload. Số điện thoại, địa chỉ, tọa độ thật nằm trong D1 có giới hạn truy cập (không mã hóa trường ở application layer).
- Service Binding cho website chính: proxy chỉ forward 4 route khách hàng, dùng secret riêng ở server hai bên, không forward cookie staff hay request headers tùy ý.
- `DEMO_MODE=true` cho phép khách thử ở worker riêng. `DEMO_MODE=false` yêu cầu proxy secret, Turnstile site/secret và hotline cấu hình; không bật cho khách thật ở giai đoạn 1. Trước khi live cần chính sách retention/xóa dữ liệu, xác thực hotline/đội trực, chống spam và cấu hình Turnstile theo hostname thực tế, QA browser end-to-end, quy trình vận hành và quyền riêng tư. Không mô phỏng ETA/vị trí xe cứu hộ như dữ liệu thật; chỉ ETA nhập tay.

## 5. Kết quả kiểm tra tại môi trường đóng gói

`node --test tests/*.test.mjs`: 11/11 PASS. Test gọi HTTP Request/Response handler thật với SQLite in-memory giả lập D1, gồm validation, login/RBAC, retry, tracking token, flow 5 trạng thái, version conflict, đội bận, hủy, logout, rate limit và chặn chế độ live khi thiếu cấu hình. Log ở `tests/verification.txt`. Cú pháp 4 file JSX và proxy TypeScript qua TypeScript transpiler. Registry npm không truy cập được tại môi trường đóng gói nên không chạy được `vite build`, `wrangler dev`, browser UI hay Cloudflare deploy tại đây. Không có link demo đã deploy. Thực hiện mục 1–3 để xác nhận trên máy thật.

## 6. Phạm vi giai đoạn 2

Upload ảnh sự cố private R2, thông báo âm thanh, giám sát phản hồi, gợi ý đội gần nhất (vị trí đội thực), tracking link an toàn, đa ngôn ngữ, feedback, báo cáo nâng cao, chính sách lưu giữ, bảo mật/Turnstile và E2E nghiệm thu. Hotline và ETA chỉ hiển thị khi đã có cấu hình/thông tin thật. Logo Dashboard hiện là chữ thương hiệu + biểu tượng xe vector tự vẽ; dùng logo thương hiệu chính thức ở giai đoạn hoàn thiện khi cung cấp asset. Vị trí nút cứu hộ bên trái để không chồng lên chatbot sẵn có.
