// ===== qt-dangnhap.js - Đăng nhập quản trị (UCDNQT01, viết bằng jQuery) =====

khoiTaoDuLieuAdmin()
// PRE-2: đã đăng nhập rồi thì vào thẳng trang tổng quan
if (QT.nguoi()) window.location.href = "index.html"

function dangNhap() {
    const email = $("#dnEmail").val().trim()
    const matKhau = $("#dnMatKhau").val()
    $("#dnLoi").text("")

    // 5a: bỏ trống
    if (email === "" || matKhau === "") {
        $("#dnLoi").text("Vui lòng nhập email và mật khẩu.")
        return
    }
    $.ajax({
        method: "POST", url: "/api/tai-khoan/dang-nhap", contentType: "application/json",
        data: JSON.stringify({ email: email, matKhau: matKhau })
    }).done(function (kq) {
        if (kq.vaiTro === "KHACHHANG") {
            $("#dnLoi").text("Tài khoản này không có quyền quản trị.")
            return
        }
        sessionStorage.setItem("adminToken", kq.token)
        // Menu cũ dùng "admin" và "cskh" (cskh = Người bán)
        sessionStorage.setItem("adminSession", JSON.stringify({ id: kq.email, hoTen: kq.hoTen, email: kq.email, vaiTro: kq.vaiTro === "QUANTRI" ? "admin" : "cskh" }))
        window.location.href = "index.html"
    }).fail(function (x) {
        $("#dnLoi").text((x.responseJSON && x.responseJSON.message) || "Không đăng nhập được.")
    })
}

$("#dnNut").on("click", dangNhap)
$("#dnEmail, #dnMatKhau").on("keydown", function (e) { if (e.key === "Enter") dangNhap() })
// bấm vào dòng tài khoản mẫu thì tự điền
$(".tk-mau").on("click", function () {
    $("#dnEmail").val($(this).attr("data-email"))
    $("#dnMatKhau").val($(this).attr("data-mk"))
})
