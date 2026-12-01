# HSK Panda — Chuyển hosting sang Cloudflare Pages (không đổi giao diện V45b)

> **Trạng thái:** đã chuẩn bị bản build an toàn. Cloudflare Pages phải được liên kết với tài khoản Cloudflare của chủ dự án.
> **Không chuyển DNS, không bật payOS, không thay đổi thanh toán hoặc khóa API ở bước này.**

## 1. Thiết kế hệ thống

- GitHub `thanhhochub-commits/HSK`: nguồn mã và kiểm thử. Tiếp tục giữ GitHub Pages làm bản dự phòng.
- Cloudflare Pages Free: phân phối HTML, CSS, JS, SVG, tài liệu từ vựng và giao diện V45b.
- Supabase dự án `HSK`: Auth, quyền Pro, Edge Functions và dữ liệu máy chủ. Kiểm tra trạng thái dự án trước khi thử đăng nhập.
- AI: các chức năng cơ bản chạy trong trình duyệt; mô hình WebGPU là lựa chọn bật thủ công.
- payOS: **tắt trong cấu hình trình duyệt** (`paymentsEnabled: false`) cho đến khi kiểm tra luồng thanh toán theo domain mới.

Không sử dụng VPS, không cấu hình secrets hoặc máy chủ riêng cho trang tĩnh này.

## 2. Kết nối GitHub → Cloudflare Pages (bắt buộc thực hiện trong tài khoản chủ sở hữu)

1. Truy cập https://dash.cloudflare.com/ và đăng nhập hoặc tạo tài khoản Free.
2. Vào **Workers & Pages → Create application → Pages → Connect to Git** (giao diện có thể thay đổi tên).
3. Kết nối GitHub và cấp quyền cho **đúng repository `thanhhochub-commits/HSK`**. Không cần cấp quyền toàn bộ repository.
4. Chọn repository HSK và nhánh production `main` (sau khi PR chuẩn bị Cloudflare được merge).
5. Điền cấu hình:

   | Trường | Giá trị |
   |---|---|
   | Framework preset | None / No framework |
   | Root directory | `/` hoặc để mặc định |
   | Build command | `node tools/build-cloudflare-pages.mjs` |
   | Build output directory | `dist` |
   | Environment variables | Không cần cho frontend |
   | Production branch | `main` |

6. Bấm **Save and Deploy**. Cloudflare cấp URL cụ thể dạng `https://<tên-thực-tế>.pages.dev`. **Không đoán URL trước khi hệ thống cấp.**
7. Truy cập trang thử nghiệm, kiểm tra các route `#home`, `#roadmap`, `#vocab`, `#flashcards`, `#tutor`, `#settings`.

Tài liệu chính thức:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/configuration/custom-domains/

## 3. Những thứ KHÔNG được tự đổi khi chưa có pages.dev URL thật

**Supabase Auth Redirect URL.** Vào https://supabase.com/dashboard/project/ylljdozgrfjtukfobzml/auth/url-configuration để thêm URL cụ thể như `https://<tên-thực-tế>.pages.dev/**`. Giữ URL GitHub Pages cũ trong allow-list khi đang chuyển đổi. Chỉ cập nhật Site URL mặc định sau khi luồng đăng nhập trên host mới được kiểm thử.

**Edge Functions CORS.** Các hàm sau đang cố định origin GitHub `https://thanhhochub-commits.github.io`:

- `supabase/functions/hsk-create-checkout/index.ts`
- `supabase/functions/hsk-guest-checkout/index.ts`
- `supabase/functions/hsk-guest-status/index.ts`
- `supabase/functions/hsk-plan-checkout/index.ts`
- `supabase/functions/hsk-plan-status/index.ts`
- `supabase/functions/hsk-payment-status/index.ts`

Trước khi kích hoạt auth/checkout trên host mới, sửa các hàm cho phép **danh sách origin chính xác** (GitHub cũ + pages.dev thật + tên miền chính thức sau này), phản hồi CORS bằng chính origin được phép. **Không dùng dấu `*` cho thanh toán hoặc yêu cầu kèm thông tin xác thực**.

**payOS return/cancel URL.** Hàm `hsk-plan-checkout` cố định `HOME=ORIGIN+"/HSK/"`. Khi chuyển host, chỉ chọn URL đích từ origin đã được cho phép, không sử dụng giá trị redirect tùy ý do người dùng gửi.

**Không tạo đơn thanh toán thật trong quá trình kiểm thử**. Tài liệu thanh toán hiện hành vẫn yêu cầu xác minh đầu-cuối.

## 4. Dữ liệu học: khác origin nghĩa là khác localStorage

Dữ liệu tiến độ trên `thanhhochub-commits.github.io` **không tự chuyển** sang `*.pages.dev`. Trước khi rời trang cũ:

1. Mở HSK Panda cũ → **Cài đặt → Xuất dữ liệu / Sao lưu**, tải bản sao.
2. Mở Cloudflare Pages mới → **Cài đặt → Nhập dữ liệu**, kiểm tra lại số từ đã học và tiến độ.
3. Giữ bản sao cục bộ ít nhất đến khi đã đối chiếu được hai trang.

Không xóa dữ liệu hoặc đặt lại tiến độ từ website cũ. Việc sao lưu/nhập chỉ là cách chuyển tạm thời; đồng bộ giữa nhiều thiết bị cần thiết kế và kiểm thử riêng.

## 5. Kiểm thử trước khi chuyển traffic

- [ ] GitHub Actions `Cloudflare Pages | Validate HSK Panda V45b` PASS.
- [ ] Trang `*.pages.dev` có đúng giao diện V45b, không phải thiết kế V46.
- [ ] Ảnh gấu trúc, font tiếng Trung và danh sách từ vựng hiển thị đúng.
- [ ] Desktop 1440px và mobile 390/320px không tràn ngang.
- [ ] Dữ liệu sau nhập khớp số từ đã học và cấp HSK.
- [ ] Supabase trạng thái `ACTIVE_HEALTHY`, các đường Auth redirect đã được cho phép.
- [ ] Thử đăng ký/đăng nhập (không dùng dữ liệu cá nhân thật khi chưa hoàn thiện chính sách).
- [ ] Edge Functions trả header CORS đúng cho origin Cloudflare.
- [ ] Chưa bật `paymentsEnabled` nếu chưa kiểm thử payOS end-to-end.
- [ ] Giữ GitHub Pages cũ làm fallback; không đổi DNS khi chưa thông qua toàn bộ mục trên.

## 6. Tên miền riêng

Có thể dùng `*.pages.dev` miễn phí trong giai đoạn kiểm thử. Mua `.com` / `.vn` sau khi chốt tên thương hiệu và kiểm tra giá gia hạn. Tên miền là một khoản phí theo năm; **không làm tăng công suất server**.

## 7. Build an toàn

`node tools/build-cloudflare-pages.mjs` tạo `dist/` chỉ gồm website và các tài nguyên được tham chiếu, không đóng gói `.github`, `supabase`, `tools`, SQL và tài liệu GitHub vào nội dung phục vụ công khai.

`node tools/verify-cloudflare-pages.mjs` xác minh tất cả liên kết asset, thiết kế V45b, trạng thái khóa thanh toán và sự vắng mặt của các tệp server.

**Không lưu secret key, service_role hoặc khóa payOS trong repo, Cloudflare Pages client JS hoặc tệp dist.**
