// ===== timkiem.js - Kết quả tìm kiếm (viết bằng jQuery), đọc từ PRODUCTS trong products.js =====

// bỏ dấu tiếng Việt để gõ "ao polo" vẫn tìm ra "Áo Polo"
function boDau(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
}

const q = (new URLSearchParams(location.search).get("q") || "").trim()
$("#kqTitle").text(q ? 'KẾT QUẢ TÌM KIẾM: "' + q + '"' : "TÌM KIẾM SẢN PHẨM")
$(".header-mid-search input").val(q)

function esc(s) { return $("<div>").text(s == null ? "" : s).html().replace(/"/g, "&quot;") }
function theSP(p) {
    const link = "chitietsanpham.html?id=" + encodeURIComponent(p.id)
    return `
    <div class="product-item">
        <div class="item-top"><a href="${link}"><img src="${esc(p.anh)}" alt=""></a></div>
        <div class="item-bottom">
            <div class="item-bottom-describle"><p>${esc(p.ten)}</p></div>
            <div class="item-bottom-last">
                <p class="price">${JH.so(p.gia)}<span>đ</span></p>
                <div class="item-icon"><i class="fa-regular fa-heart"></i><a href="${link}"><i class="fa-solid fa-cart-shopping"></i></a></div>
            </div>
        </div>
    </div>`
}

// Phân trang: mỗi trang 2 dòng sản phẩm (cần nạp phantrang.js trước file này)
const soDongMoiTrang = 2
let trangTK = 1

function veKetQua() {
    if (!q) {
        $("#kqBox").html('<div class="empty-box">Hãy nhập từ khóa vào ô tìm kiếm.</div>')
        return
    }
    // vẽ tạm lưới rỗng để đo số cột, mỗi trang = số cột x 2 dòng
    $("#kqBox").html('<p class="search-info"></p><div class="product-container" id="kqGrid"></div>')
    const moiTrang = laySoCot("#kqGrid") * soDongMoiTrang
    $.getJSON("/api/khach/san-pham", { tuKhoa: q, trang: trangTK, soLuong: moiTrang }).done(function (kq) {
        if (kq.tong === 0) {
            $("#kqBox").html('<div class="empty-box">Không tìm thấy sản phẩm phù hợp với từ khóa của bạn.</div>')
            return
        }
        const tongTrang = Math.ceil(kq.tong / moiTrang)
        if (trangTK > tongTrang) { trangTK = tongTrang; veKetQua(); return }
        $(".search-info").text("Tìm thấy " + kq.tong + " sản phẩm")
        $("#kqGrid").html(kq.ds.map(theSP).join(""))
        $("#kqBox").append(htmlPhanTrang(tongTrang, trangTK))
        JH.bindCards($("#kqBox"))      // gắn trái tim cho các thẻ vừa vẽ
    })
}

ganPhanTrang("#kqBox", function (trang) {
    trangTK = trang
    veKetQua()
    $("html, body").animate({ scrollTop: 0 }, 300)
})
// đổi kích thước màn hình thì số cột đổi theo
let cotCuTK = 0
$(window).on("resize", function () {
    if ($("#kqGrid").length > 0 && laySoCot("#kqGrid") !== cotCuTK) {
        cotCuTK = laySoCot("#kqGrid")
        veKetQua()
    }
})

veKetQua()
cotCuTK = $("#kqGrid").length > 0 ? laySoCot("#kqGrid") : 0
