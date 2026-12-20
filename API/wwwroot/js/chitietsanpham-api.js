// ===== chitietsanpham-api.js - Đổ dữ liệu sản phẩm từ API (?id=SP001) vào trang chi tiết, rồi mới nạp chitietsanpham.js =====
(function () {
    const id = new URLSearchParams(location.search).get("id")
    const esc = function (s) { return $("<div>").text(s == null ? "" : s).html().replace(/"/g, "&quot;") }
    function nap() {
        const s = document.createElement("script")
        s.src = "js/chitietsanpham.js"
        document.body.appendChild(s)
    }
    if (!id) { nap(); return }       // mở không có ?id thì vẫn hiện nội dung tĩnh như cũ

    $.getJSON("/api/khach/san-pham/" + encodeURIComponent(id)).done(function (sp) {
        const nu = sp.thuongHieu === "Freelancer"
        const mau = sp.bienThe.length ? sp.bienThe[0].mau : ""
        const thuTu = ["XS", "S", "M", "L", "XL", "XXL", "FREESIZE"]
        const cacSize = sp.bienThe.filter(function (b) { return b.mau === mau })
            .sort(function (a, b) { return thuTu.indexOf(a.size) - thuTu.indexOf(b.size) })

        document.title = sp.ten
        $(".product-main-container").attr("data-thuonghieu", sp.thuongHieu)
        $(".product-nav a").eq(1).attr("href", nu ? "sanphamchonu.html" : "sanphamchonam.html")
            .find("p").text(nu ? "Thời trang dành cho nữ" : "Thời trang dành cho nam")
        $(".product-nav p").last().text(sp.ten)
        $(".left-item").html(sp.hinhAnh.map(function (a) { return '<img src="' + esc(a.url) + '" alt="">' }).join(""))
        $(".product-detail-right .title").first().text(sp.ten)
        $(".product-detail-right .sub-title").first().text("SKU: " + sp.sku)
        $(".product-detail-right .price").first().html(JH.so(sp.gia) + "<span>đ</span>")
        $(".color span").first().text(mau)
        $(".size > ul").first().html(cacSize.map(function (b) {
            return "<li" + (b.tonKho === 0 ? ' class="run-out"' : "") + ">" + esc(b.size) + "</li>"
        }).join(""))
        if (sp.moTa) $(".nav-detail").first().html("<p>" + esc(sp.moTa) + "</p>")
        nap()
    }).fail(function () {
        $(".product-detail-container").html('<p style="padding:60px 0;text-align:center">Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng bán.</p>')
    })
})()
