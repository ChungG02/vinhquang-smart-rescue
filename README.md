# Vinh Quang Smart Rescue — v1.0.0

Hệ thống cứu hộ ô tô độc lập, gồm giao diện khách hàng trên website Vinh Quang, API Hono, D1, R2 private và Dashboard React. Bản nâng cấp giai đoạn 2 giữ các bản sửa UI/GPS/điều phối đã chạy ở giai đoạn 1.

## Nâng cấp từ v0.1 (Windows)

Bản patch dựa trên `ChungG02/vinhquang-smart-rescue` nhánh `develop/v0.1` commit `2f4d5a0484bf97943c8168bad16674bb2a3b1b24` và `ChungG02/vinh-quang-motors` nhánh `main` commit `a525bb40f751a4e6b32f1c20cda03051c6434d7e`. Hai ZIP chỉ chứa file mới hoặc thay đổi, không chứa `.dev.vars`, lockfile hay dữ liệu cá nhân. Không tạo lại D1.

1. Tạo nhánh `develop/v1.0` từ `develop/v0.1` của Smart Rescue. Giải nén patch Smart Rescue vào thư mục gốc. Giữ `DEMO_MODE=true`.
2. Tạo R2 bucket private `vinhquang-smart-rescue-media` trên Cloudflare Dashboard (nếu đã có thì dùng lại). Có thể dùng `pnpm exec wrangler r2 bucket create vinhquang-smart-rescue-media`; nếu CLI thêm binding tự động, chỉ giữ `RESCUE_MEDIA` trỏ tới bucket này. Không bật public development URL hoặc custom domain public. Binding đã có trong patch. `HOTLINE` để trống nếu chưa có số cứu hộ được xác nhận. `SLA_MINUTES=5` là ngưỡng cảnh báo đề xuất, chỉnh theo vận hành.
3. Trong project Smart Rescue:

```powershell
pnpm test
pnpm run db:remote
pnpm run deploy
```

Migration `0002_smart_features.sql` chỉ thêm 3 cột đội và 3 bảng mới; không xóa yêu cầu, đội hoặc lịch sử cũ. Dùng `pnpm run db:local` trước `pnpm run dev` nếu test Local. Không cần đổi secrets hay cài dependencies mới nếu đang sử dụng lockfile hiện tại. Nếu secrets trước đó đã bị lộ, thay mới cả mật khẩu và proxy secret, đồng bộ proxy secret giữa 2 Worker, rồi đăng nhập lại.

4. Khi `/api/health` của Smart Rescue trả version `1.0.0`, giải nén patch website vào repository Vinh Quang. Không đụng `wrangler.jsonc`, `Base.astro`, WordPress Routing, chatbot, seed hay CMS. Giữ flag cứu hộ đã thiết lập và deploy môi trường demo đã được phép.

```powershell
pnpm run typecheck
pnpm run deploy
```

Không chạy migration cứu hộ tại project Vinh Quang. Backend phải nâng cấp trước frontend để các API mới tồn tại. Website cũ vẫn dùng API giai đoạn 1 tương thích với backend mới sau migration. Nếu rollback backend, giữ schema mới và rollback frontend trước.

## Các tính năng

| Chức năng | Hành vi |
|---|---|
| Ảnh sự cố | JPEG/PNG/WebP đầu vào <=12 MB, nén qua canvas thành JPEG <=600 KiB. Gửi yêu cầu trước, upload ảnh riêng; lỗi ảnh không làm mất yêu cầu. Mỗi yêu cầu một ảnh, retry không ghi đè. R2 private, staff có phiên mới đọc được. |
| Âm báo | Nhân viên bấm Bật âm báo để cấp quyền Web Audio; chỉ phát khi có yêu cầu pending mới trong mẫu Dashboard, không phát lặp qua mỗi polling. Không phải push notification khi đóng Dashboard. |
| Điều phối thông minh | Admin cập nhật tọa độ thực tế đội; chỉ gợi ý đội hoạt động, không bận, vị trí trong 8 giờ. Khoảng cách đường chim bay; nhân viên quyết định, không tự phân công. Không phải GPS trực tiếp của xe cứu hộ. |
| SLA | Cảnh báo pending từ ngưỡng 5 phút (cấu hình 1–60). Nút đưa tới yêu cầu chờ lâu nhất trong danh sách tải về. |
| GPS | High accuracy, chọn mẫu tốt nhất tối đa 12 giây, dừng khi sai số <=50 m, khi kéo ghim, đóng popup hoặc gửi thành công. Sai số >100 m được cảnh báo. Không tự xác nhận địa chỉ hoặc giả tọa độ. |
| Tracking | Mã yêu cầu và token owner như cũ. Link mới chỉ đọc 24 giờ, token ngẫu nhiên băm SHA-256, nằm trong fragment URL và được xóa khi widget xử lý; chỉ xem tiến độ, không đọc tọa độ/phone khách, không hủy/gửi ảnh/đánh giá, không lộ số đội qua API share. Chỉ chia sẻ với người tin cậy. |
| Đánh giá | Sau completed, chủ yêu cầu gửi một đánh giá 1–5 sao và góp ý <=500 ký tự. Dashboard xem kết quả. |
| Báo cáo | 7/30/90 ngày theo ngày tạo yêu cầu giờ Việt Nam, số hoàn thành/hủy, phản hồi TB, % SLA trong nhóm đã tiếp nhận, phân bố sự cố, đánh giá, biểu đồ theo ngày có dữ liệu và CSV số lượng theo ngày (không PII). |
| Ngôn ngữ | Widget VI/EN, nhãn, timeline, lỗi phổ biến, map UI. Dashboard nội bộ tiếng Việt. Website hiện chỉ cấu hình vi; không tự thêm locale cho CMS. |
| Hotline | Dùng số `HOTLINE` đã được xác minh, lưu session sau khi tải cấu hình; có thể truyền hotline công khai tĩnh ngay cả khi backend chưa kết nối bằng biến build `PUBLIC_RESCUE_HOTLINE` (Astro) hoặc `VITE_RESCUE_HOTLINE` (Vite). Không dùng số giả. |
| Bảo mật | Origin, Service Binding secret, anti-spam/Turnstile live, rate limit, bounded JSON, RBAC, session HttpOnly, version locking và private media; endpoint mở rộng giữ nguyên quyền owner/staff. |

Demo không điều phối cứu hộ thật. ETA do nhân viên nhập, không đo đường bộ. Không hứa GPS chính xác tuyệt đối; phải xác nhận ghim. Không bật `DEMO_MODE=false` cho khách thật trước khi hotline, nhân sự trực, Turnstile và privacy/retention được phê duyệt. Đặt lifecycle ảnh R2 theo chính sách công ty (ví dụ 30 ngày nếu được phê duyệt); ảnh hết hạn hiển thị không khả dụng, dữ liệu D1 không tự bị xóa. Bộ kiểm tra ảnh phía server kiểm tra kích thước/base64/JPEG signature; không có quét malware hoặc giải mã JPEG hoàn chỉnh trên Worker. Không tải ảnh nhạy cảm không cần thiết. Không dùng OSM public tile như dịch vụ không giới hạn; theo https://operations.osmfoundation.org/policies/tiles/ và dùng nhà cung cấp phù hợp khi vận hành thật.

## QA/QC

22/22 test Node + SQLite adapter PASS trong môi trường tạo patch (11 hồi quy và 11 mới). R2 kiểm thử thông qua adapter in-memory mô phỏng, không phải bucket Cloudflare thật. Kiểm tra cú pháp JSX/TS, mock render trạng thái trống/login/đánh giá và mock proxy route/secret/body cap cũng PASS. Npm registry không truy cập được ở môi trường tạo patch nên chưa chạy được Vite/Astro build hoặc Cloudflare deploy v1.0 thực. Không đánh đồng kết quả code test với nghiệm thu Production.

Kiểm thử demo trên máy của bạn: tạo đội + tọa độ thực tế demo, bật âm báo, gửi yêu cầu + ảnh từ website, xem yêu cầu/ảnh trên Dashboard, gợi ý đội, cập nhật các trạng thái, mở link chỉ đọc ở cửa sổ ẩn danh, gửi đánh giá, báo cáo và CSV. Thử GPS từ chối, kéo ghim, sai số cao, 360x800 và 1440x900. Kiểm tra trực tiếp API ảnh không có session trả 401; link chỉ đọc không hủy được. Tất cả dữ liệu phải là demo, không gọi số thật. Dùng Auto Web Testing cho UI/responsive/SEO công khai; không dùng scan thông thường để tạo yêu cầu hoặc truy cập staff login, cần E2E riêng.

Script tùy chọn `scripts/e2e-demo.mjs` chạy với Playwright của Auto Web Testing đã cài, chỉ cho phép demo. Nó tạo đội và yêu cầu test thật trong database demo, không xóa sau test. Cấu hình PowerShell:

```powershell
$env:PLAYWRIGHT_ROOT = 'D:\PAT\auto-web-testing-v0.1'
$env:SR_E2E_ALLOW_DEMO = '1'
$env:SR_STAFF_URL = 'https://vinhquang-smart-rescue.chungg02.workers.dev'
$env:SR_CUSTOMER_URL = 'https://vinhquang.chungg02.workers.dev'
$env:SR_E2E_PASSWORD = Read-Host 'Mật khẩu admin demo'
node scripts/e2e-demo.mjs
Remove-Item Env:SR_E2E_PASSWORD
```

Script đã được kiểm tra cú pháp, chưa được chạy browser E2E thực tại môi trường đóng gói. Nếu muốn chỉ test Local thì dùng hai URL `http://localhost:8788` (bỏ SR_CUSTOMER_URL hoặc đặt cùng SR_STAFF_URL). Dùng Playwright Chromium đã cài; không chạy trên hệ thống nhận cứu hộ thật.
