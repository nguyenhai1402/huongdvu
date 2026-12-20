// ===== cactrangbanhang.js - Trang danh mục (sanphamchonam, sanphamchonu): lấy sản phẩm từ API, lọc, sắp xếp, phân trang =====
const soSPMoiTrang = 12
let trangHienTai = 1
let tongTrangHT = 1
let kieuSapXep = "moi-nhat"
// Mỗi trang gắn với một thương hiệu; có thể mở danh mục con bằng ?dm=john-henry/ao-nam/ao-polo
const duongDanDM = new URLSearchParams(location.search).get("dm") || (/sanphamchonu/.test(location.pathname) ? "freelancer" : "john-henry")
const $danhSach = $(".product-boy-girl .product-container")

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

// Thanh lọc theo giá và size (chèn bằng JS, không cần sửa HTML)
$(".product-boy-girl").before(`
    <div class="loc-sp" style="display:flex;gap:12px;flex-wrap:wrap;margin:12px 0">
        <select id="locGia" style="padding:6px 10px">
            <option value="-">Tất cả mức giá</option><option value="-500000">Dưới 500.000đ</option>
            <option value="500000-1000000">500.000đ - 1.000.000đ</option><option value="1000000-">Trên 1.000.000đ</option>
        </select>
        <select id="locSize" style="padding:6px 10px">
            <option value="">Tất cả kích thước</option><option>S</option><option>M</option><option>L</option><option>XL</option><option>FREESIZE</option>
        </select>
    </div>`)

function tai() {
    const gia = ($("#locGia").val() || "-").split("-")
    $.getJSON("/api/khach/san-pham", {
        danhMuc: duongDanDM, giaTu: gia[0], giaDen: gia[1], size: $("#locSize").val(),
        sapXep: kieuSapXep, trang: trangHienTai, soLuong: soSPMoiTrang
    }).done(function (kq) {
        tongTrangHT = Math.max(1, Math.ceil(kq.tong / soSPMoiTrang))
        if (trangHienTai > tongTrangHT) { trangHienTai = tongTrangHT; tai(); return }
        $(".product-main-header p span").first().text(kq.tong)
        $danhSach.html(kq.ds.length ? kq.ds.map(theSP).join("") : '<p style="padding:24px">Không có sản phẩm phù hợp.</p>')
        JH.bindCards($danhSach)          // gắn trái tim cho các thẻ vừa vẽ
        veSoTrang()
    }).fail(function () {
        $danhSach.html('<p style="padding:24px">Không tải được danh sách sản phẩm, vui lòng thử lại.</p>')
    })
}

// Vẽ các số trang ở thanh phân trang
function veSoTrang() {
    let html = ""
    for (let i = 1; i <= tongTrangHT; i++) {
        html += '<p class="trang' + (i === trangHienTai ? " active" : "") + '" data-trang="' + i + '">' + i + "</p>"
    }
    $(".product-navpage p").remove()
    $(".product-navpage a").first().after(html)
}

$(".product-navpage").on("click", ".trang", function () {
    trangHienTai = Number($(this).attr("data-trang"))
    tai()
    $("html, body").animate({ scrollTop: 150 }, 300)
})
$(".product-navpage a").first().on("click", function (e) {
    e.preventDefault()
    if (trangHienTai > 1) { trangHienTai--; tai() }
})
$(".product-navpage a").last().on("click", function (e) {
    e.preventDefault()
    if (trangHienTai < tongTrangHT) { trangHienTai++; tai() }
})

$("#locGia, #locSize").on("change", function () { trangHienTai = 1; tai() })

// Sắp xếp theo lựa chọn trong menu "Sắp xếp theo"
$(".sapxep li").on("click", function () {
    const kieu = $(this).text().trim()
    kieuSapXep = { "Giá cao đến thấp": "gia-giam", "Giá thấp đến cao": "gia-tang", "Mới nhất": "moi-nhat", "Cũ nhất": "cu-nhat" }[kieu] || "moi-nhat"
    trangHienTai = 1
    tai()
    $(".sapxep p").first().html("Sắp xếp: " + kieu + ' <i class="fa fa-chevron-right"></i>')
})

tai()
