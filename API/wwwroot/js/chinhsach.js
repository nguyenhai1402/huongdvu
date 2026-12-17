// ===== chinhsach.js - Các trang chính sách (do quản trị viên soạn ở mục "Banner và trang nội dung", viết bằng jQuery) =====
// Địa chỉ: chinhsach.html?p=giao-hang  (p là "đường dẫn" của trang). Cần nạp dulieu-mau.js trước file này.

khoiTaoDuLieuChung()
const duongDan = new URLSearchParams(window.location.search).get("p")
const trang = JH.get("contentPages", []).find(function (x) {
    return x.loai === "Trang chính sách" && x.duongDan === duongDan && x.trangThai === "Hiển thị"
})

// Đổi văn bản thành HTML an toàn: đoạn cách nhau bằng dòng trống; dòng bắt đầu bằng "- " là gạch đầu dòng
function vanBanThanhHtml(vb) {
    const thoat = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") }
    let html = ""
    $.each(vb.split(/\n\s*\n/), function (i, doan) {
        const dong = doan.split("\n").filter(function (d) { return d.trim() !== "" })
        const laDS = dong.length > 0 && dong.every(function (d) { return d.trim().indexOf("- ") === 0 })
        if (laDS) html += "<ul>" + dong.map(function (d) { return "<li>" + thoat(d.trim().slice(2)) + "</li>" }).join("") + "</ul>"
        else if (dong.length > 0) html += "<p>" + dong.map(thoat).join("<br>") + "</p>"
    })
    return html
}

if (!trang) {
    // trang không tồn tại hoặc đã bị ẩn
    $("#csTieuDeNav").text("Không tìm thấy")
    $("#csTieuDe").text("KHÔNG TÌM THẤY TRANG")
    $("#csNoiDung").html('<div class="empty-box">Trang bạn tìm không tồn tại hoặc đã bị ẩn.<br><a href="index.html">Về trang chủ</a></div>')
} else {
    document.title = trang.tieuDe
    $("#csTieuDeNav").text(trang.tieuDe)
    $("#csTieuDe").text(trang.tieuDe.toUpperCase())
    $("#csNoiDung").html(vanBanThanhHtml(trang.noiDung))
}
