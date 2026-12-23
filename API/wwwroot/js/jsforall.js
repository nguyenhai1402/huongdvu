// ===== jsforall.js - Phần chung của mọi trang khách hàng (viết bằng jQuery) =====

// Ẩn hiện header khi scroll
let vitribandau = $(window).scrollTop()
// Lưu lại vị trí trc khi cuộn của trang

$(window).on("scroll", function () {
    const vitrihientai = $(window).scrollTop()

    if (vitribandau > vitrihientai) {
        // Kéo lên: hiện header
        $("header").removeClass("hidden")
    } else {
        // Kéo xuống: ẩn header
        $("header").addClass("hidden")
    }

    vitribandau = vitrihientai
})
// end ẩn hiện header

// JS hiển thị menu đăng nhập
// (.first() vì trong .login có nhiều thẻ p, chỉ thẻ p đầu tiên là icon người)
$(".login p").first().on("click", function () {
    $(".form-dangnhap").toggleClass("active")
})
// end JS hiển thị menu đăng nhập
$(".form-dangnhap .close").on("click", function () {
    $(".form-dangnhap").removeClass("active")
})


//banner động
const $bannerContain = $(".banner-container-img")
const $anhBanner = $(".banner-container-img > img")
const $dotBanner = $(".dot > i")

$anhBanner.each(function (index) {
    $(this).css("left", index * 100 + "%")

    // ấn vào chấm tròn sẽ dịch banner theo vị trí tương ứng
    // (nếu không có chấm thứ index thì $dotBanner.eq(index) rỗng, không báo lỗi)
    $dotBanner.eq(index).on("click", function () {
        handleBanner(index)
    })
})
let indexBanner = 0
let bannerQuantity = $anhBanner.length

function navigationBanner() {
    indexBanner++;
    if (indexBanner >= bannerQuantity) {
        indexBanner = 0
    }
    handleBanner(indexBanner)
}
function handleBanner(index) {
    $bannerContain.css("left", "-" + index * 100 + "%")
    $(".dot .active").removeClass("active")
    $dotBanner.eq(index).addClass("active")
}
//  Mỗi 3 giây banner sẽ cuộn sang ngang 1 lần (chỉ chạy khi trang có banner)
if ($bannerContain.length > 0) setInterval(navigationBanner, 3000)


//đăng nhập
$("#buttonlogin").on("click", function () {
    const email = $("#loginEmail").val().trim();
    const password = $("#loginPassword").val();
    $.ajax({
        method: "POST", url: "/api/tai-khoan/dang-nhap", contentType: "application/json",
        data: JSON.stringify({ email: email, matKhau: password })
    }).done(function (kq) {
        const phan = kq.hoTen.trim().split(" ");
        const ten = phan.pop();
        // Giữ cấu trúc cũ (không có mật khẩu) để các trang chưa chuyển sang API vẫn chạy
        const accounts = JSON.parse(localStorage.getItem("accounts")) || [];
        let user = accounts.find(function (a) { return a.email === kq.email });
        if (!user) {
            user = { id: kq.email, email: kq.email, vaiTro: "customer", trangThai: "active", diaChi: [] };
            accounts.push(user);
        }
        user.ho = phan.join(" ");
        user.ten = ten;
        delete user.password;
        localStorage.setItem("accounts", JSON.stringify(accounts));
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        localStorage.setItem("token", kq.token);
        // Gộp giỏ hàng của khách chưa đăng nhập vào giỏ đã lưu trên server rồi mới tải lại trang
        const gioKhach = (JSON.parse(localStorage.getItem("cart")) || []).map(function (c) { return { anh: c.id, mau: c.mau, size: c.size, soLuong: c.soLuong }; });
        if (gioKhach.length === 0) { localStorage.removeItem("cart"); location.reload(); return; }
        $.ajax({ method: "POST", url: "/api/gio-hang/gop", contentType: "application/json", data: JSON.stringify({ items: gioKhach }),
            headers: { Authorization: "Bearer " + kq.token } }).always(function () { location.reload(); });
    }).fail(function (x) {
        alert((x.responseJSON && x.responseJSON.message) || "Không đăng nhập được.");
    });
});

// HIỂN THỊ TÊN NẾU ĐÃ ĐĂNG NHẬP
$(function () {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (user) {
        $("#usernameDisplay").text(user.ten);
        $(".user-info").show();
        $(".login").hide();
    }
});

// ĐĂNG XUẤT
// (dùng .on("click", "#btnLogout", ...) vì nút này do store.js tạo ra sau khi trang tải xong)
$("#logoutOption").on("click", "#btnLogout", function () {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("token");
    localStorage.removeItem("cart");       // giỏ thuộc về tài khoản, không để người sau thấy
    $(".user-info").hide();
    $(".login").show();
    alert("Đăng xuất thành công")
    JH.refresh();
    // Đang ở trang bắt buộc đăng nhập thì về trang chủ
    if ($(".can-dang-nhap").length > 0) window.location.href = "index.html";
});


// chức năng ẩn hiện các danh mục
$(".menu-toggle").on("click", function () {
    $(".header-bottom").toggleClass("active");
});


// Đặt khoảng trống phía trên trang đúng bằng chiều cao của header.
// (header đang cố định nên không chiếm chỗ; chiều cao header đổi theo từng cỡ màn hình nên phải đo lại mỗi lần đổi kích thước)
function canLeTheoHeader() {
    if ($("header").length === 0) return
    const chieuCao = $("header").outerHeight()
    $("body").css("padding-top", chieuCao + "px")
    // ghi thêm vào biến CSS --header-h để css (ví dụ chiều cao banner) dùng được
    document.documentElement.style.setProperty("--header-h", chieuCao + "px")
}
canLeTheoHeader()
$(window).on("load resize", canLeTheoHeader)
// Chiều cao header còn đổi sau khi trang tải xong (ảnh logo tải muộn, hiện tên người dùng, mở menu...)
// nên dùng ResizeObserver: trình duyệt tự gọi lại hàm mỗi khi header đổi kích thước (cách làm hơi khác thường, chỉ dùng ở đây)
if ($("header").length > 0 && window.ResizeObserver) {
    new ResizeObserver(canLeTheoHeader).observe($("header")[0])
}
