# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** macOS
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):** v24.11.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy mock API ở chế độ chậm (`npm run api:cham` trong thư mục `officemart_admin`) và mở trang danh sách `/products` khi dùng hook `src/ai/useProductSearch_ai.js`.
2. Nhập từ khoá `ban` vào ô tìm kiếm (hoặc truy cập `/products?q=ban`) để gửi request `GET /api/products?q=ban` (server giả lập trả chậm 2,5 giây với từ khoá bắt đầu bằng `ban`).
3. Ngay sau khi request `ban` được gửi (trước khi hết 2,5 giây), đổi từ khoá sang `chuot` (hoặc xoá trắng ô tìm kiếm) để gửi request thứ hai `GET /api/products?q=chuot` (chỉ mất 0,1 giây).
4. Đợi khoảng 3 giây để cả hai request hoàn tất và quan sát bảng sản phẩm.
```

Kết quả hiển thị:

```text
Sau 0,1 giây bảng hiển thị đúng các sản phẩm của từ khoá `chuot`, nhưng khoảng 2,4 giây sau đó bảng bị đổi sang hiển thị danh sách sản phẩm của từ khoá `ban` (Bàn phím, Bàn làm việc...), dù ô tìm kiếm và URL hiện tại đang là `q=chuot`.
```

Kết quả đúng:

```text
Bảng sản phẩm phải hiển thị đúng danh sách khớp với tham số tìm kiếm/lọc hiện tại (`q=chuot`), bỏ qua hoặc huỷ kết quả của request cũ (`q=ban`) khi đã có request mới hơn.
```

#### b) Vì sao hook hiển thị sai

Hook `src/ai/useProductSearch_ai.js` không sử dụng `AbortController` để huỷ request cũ và không kiểm tra response có bị lỗi thời hay không trước khi gọi `setData`/`setTotal` (lỗi race condition). Khi request trước mất nhiều thời gian hơn request sau (`q=ban` trễ 2,5 giây so với `q=chuot` trễ 0,1 giây), response cũ trả về sau sẽ ghi đè state bằng dữ liệu cũ.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết custom hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang." | Hook `useProductSearch` trong `src/ai/useProductSearch_ai.js` gọi `api.get('/products', { params })` trong `useEffect`. | Sửa (hoàn thiện tại `src/hooks/useProductSearch.js`) | Hook ban đầu không có `AbortController` nên bị race condition với `api:cham`, thiếu hàm `reload` sau khi xoá và chưa dùng `getErrorMessage`. | Chạy test mô phỏng request `q=ban` chậm (2,5s) trước request `q=chuot` nhanh (0,1s): `AbortController` huỷ request cũ, UI giữ nguyên kết quả `q=chuot`. |
| 2 | "Hoàn thiện đồng bộ bộ lọc, tìm kiếm, phân trang với URL và xử lý các trường hợp biên." | Cơ chế `useSearchParams` (`parsePage`, lọc `status` hợp lệ, debounce `q` 400ms, bỏ tham số rỗng/`page=1`, tự đưa `page > totalPages` về trang cuối) trong `src/pages/ProductListPage.jsx` và `src/components/Pagination.jsx`. | Giữ | Đảm bảo mở URL trực tiếp, nhấn Back/Forward trình duyệt và xử lý trường hợp biên hoạt động nhất quán, không gọi API thừa. | Chạy kiểm thử tự động với `MemoryRouter` cho các URL `?q=%20%20`, `?page=-3`, `?page=999`, chuyển trang và đổi filter đều đồng bộ URL và dữ liệu đúng. |

## Ghi chú (không tính điểm)

- Từ khoá tìm kiếm chỉ có khoảng trắng (ví dụ `?q=%20%20%20` hoặc gõ toàn dấu cách): `trim()` trước khi đồng bộ lên URL và gửi API; tham số rỗng được xoá khỏi URL.
- Tham số `page` không hợp lệ (`page=-3`, `page=abc`, `page=1.5`): hàm `parsePage` chuẩn hoá về trang `1`.
- Tham số `page` vượt quá tổng số trang (`page=999`) hoặc sau khi xoá sản phẩm cuối cùng ở trang cuối: tự động cập nhật URL về `totalPages` (`replace: true`).
- Tham số `status` không hợp lệ trên URL: bỏ qua và coi như tất cả trạng thái (`''`).
- Chuyển từ trang sửa `/products/:id/edit` sang `/products/new`: reset toàn bộ state form và lỗi về giá trị mặc định.
