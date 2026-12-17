// ===== dulieu-mau.js - Dữ liệu mẫu DÙNG CHUNG cho web khách hàng và phân hệ quản trị =====
// (mã giảm giá, banner trang chủ, các trang chính sách). Được nạp vào localStorage ở lần mở đầu tiên.
// Lưu ý: localStorage dùng chung cho cả địa chỉ tenban.github.io nên mỗi khóa đều được kiểm tra cấu trúc, sai thì tạo lại.

// Mã giảm giá. loai: "phantram" (giảm theo %) hoặc "sotien" (giảm số tiền cố định)
const MA_GIAM_GIA_MAU = [
    { ma: "DUCHAITRIAN", loai: "phantram", giaTri: 10, donToiThieu: 0, ngayBatDau: "2025-01-01", ngayKetThuc: "2030-12-31", daKetThuc: false },
    { ma: "GIAM50K", loai: "sotien", giaTri: 50000, donToiThieu: 300000, ngayBatDau: "2025-01-01", ngayKetThuc: "2030-12-31", daKetThuc: false }
]

// Banner trang chủ và các trang chính sách. loai: "Banner" | "Trang chính sách"; trangThai: "Hiển thị" | "Ẩn"
// Banner: anh = đường dẫn ảnh, duongDan = liên kết khi bấm vào banner (có thể để trống)
// Trang chính sách: duongDan = tên trang không dấu (xem ở chinhsach.html?p=duongDan), noiDung = văn bản (đoạn cách nhau bằng dòng trống, dòng bắt đầu bằng "- " là gạch đầu dòng)
const TRANG_NOI_DUNG_MAU = [
    { id: "ND001", loai: "Banner", tieuDe: "Banner 1", anh: "img/img_main/banner-main1.webp", duongDan: "", noiDung: "", trangThai: "Hiển thị" },
    { id: "ND002", loai: "Banner", tieuDe: "Banner 2", anh: "img/img_main/banner-main2.webp", duongDan: "", noiDung: "", trangThai: "Hiển thị" },
    { id: "ND003", loai: "Banner", tieuDe: "Banner 3", anh: "img/img_main/banner-main2.webp", duongDan: "", noiDung: "", trangThai: "Hiển thị" },
    { id: "ND004", loai: "Trang chính sách", tieuDe: "Hướng dẫn mua hàng", anh: "", duongDan: "huong-dan-mua-hang", trangThai: "Hiển thị",
        noiDung: "Mua hàng trên website chỉ với vài bước đơn giản:\n\n- Bước 1: Chọn sản phẩm, chọn màu và kích thước rồi bấm \"Thêm vào giỏ\" hoặc \"Mua ngay\".\n- Bước 2: Vào giỏ hàng kiểm tra sản phẩm, số lượng và bấm \"Tiến hành đặt hàng\" (cần đăng nhập).\n- Bước 3: Nhập thông tin nhận hàng, mã giảm giá (nếu có) và chọn phương thức thanh toán: thanh toán khi nhận hàng (COD) hoặc VNPay.\n- Bước 4: Bấm \"Hoàn tất đơn hàng\". Bạn có thể theo dõi đơn ở mục \"Đơn hàng của tôi\"." },
    { id: "ND005", loai: "Trang chính sách", tieuDe: "Giao hàng và phí vận chuyển", anh: "", duongDan: "giao-hang", trangThai: "Hiển thị",
        noiDung: "Đơn hàng được giao qua các đơn vị vận chuyển đối tác.\n\n- Miễn phí vận chuyển cho đơn hàng từ 300.000đ.\n- Đơn hàng dưới 300.000đ: phí vận chuyển 25.000đ.\n\nSau khi đơn được xác nhận, bạn có thể xem mã vận đơn trong phần chi tiết đơn hàng." },
    { id: "ND006", loai: "Trang chính sách", tieuDe: "Chính sách đổi trả", anh: "", duongDan: "doi-tra", trangThai: "Hiển thị",
        noiDung: "Điều kiện đổi hàng:\n\n- Đổi trong vòng 7 ngày kể từ ngày nhận hàng.\n- Chỉ đổi cùng mã sản phẩm (đổi size hoặc đổi màu), sản phẩm còn nguyên nhãn mác.\n- Mỗi hóa đơn chỉ được đổi một lần.\n- Không áp dụng cho sản phẩm khuyến mãi, Special Price và nhóm Phụ kiện.\n\nĐể đổi hàng, vui lòng đăng nhập và liên hệ bộ phận CSKH ở trang \"Chính sách đổi hàng\"." },
    { id: "ND007", loai: "Trang chính sách", tieuDe: "Ưu đãi VIP member", anh: "", duongDan: "membership", trangThai: "Hiển thị",
        noiDung: "Chương trình thành viên có bốn hạng: BRONZE, SILVER, GOLD, PLATINUM.\n\n- Mỗi 10.000đ trên hàng nguyên giá được tích 1 điểm.\n- Hạng được nâng tự động khi đạt mức chi tiêu tương ứng.\n- Hạng bị hạ khi 12 tháng không phát sinh hóa đơn, và về BRONZE khi 24 tháng không giao dịch.\n\nKhi đặt hàng, hãy nhập số điện thoại thành viên để được hưởng ưu đãi." }
]

function docMangChung(khoa) {
    try {
        const v = JSON.parse(localStorage.getItem(khoa))
        return Array.isArray(v) ? v : []
    } catch (e) {
        return []
    }
}

function khoiTaoDuLieuChung() {
    const km = docMangChung("coupons")
    if (km.length === 0 || !km.every(function (x) { return x && x.ma && x.loai })) localStorage.setItem("coupons", JSON.stringify(MA_GIAM_GIA_MAU))
    const nd = docMangChung("contentPages")
    if (nd.length === 0 || !nd.every(function (x) { return x && x.id && x.loai })) localStorage.setItem("contentPages", JSON.stringify(TRANG_NOI_DUNG_MAU))
}
