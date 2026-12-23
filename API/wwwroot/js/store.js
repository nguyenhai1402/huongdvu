// ===== store.js - Phần dùng chung cho phân hệ khách hàng =====
// Viết bằng jQuery. Thứ tự nạp: jquery -> store.js -> jsforall.js -> file js của từng trang
// Lưu ý: file này viết dạng object JH chứa nhiều hàm (để các trang gọi chung JH.money(), JH.user()...)
// Lưu trữ: localStorage (accounts, loggedInUser, cart, wishlist_<email>, orders)

const JH = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
    // Định dạng tiền Việt: dấu chấm ngăn cách hàng nghìn, hàng triệu. Ví dụ 1505731 -> 1.505.731
    so(n) { return String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, "."); },
    money(n) { return this.so(n) + "đ"; },
    toNum(s) { return parseInt(String(s).replace(/[^0-9]/g, "")) || 0; },
    user() { return this.get("loggedInUser", null); },

    // ---- Thông báo nhỏ góc màn hình ----
    toast(msg) {
        const $t = $('<div class="jh-toast"></div>').text(msg).appendTo("body");
        setTimeout(function () { $t.addClass("show"); }, 10);
        setTimeout(function () { $t.removeClass("show"); setTimeout(function () { $t.remove(); }, 300); }, 2200);
    },

    // ---- Bắt buộc đăng nhập (đặt hàng, yêu thích) ----
    requireLogin() {
        if (this.user()) return true;
        alert("Vui lòng đăng nhập để sử dụng chức năng này.");
        $(".form-dangnhap").addClass("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return false;
    },

    // ---- Giỏ hàng: mỗi dòng {key,id,ten,mau,size,gia,soLuong,anh,link} ----
    cart() { return this.get("cart", []); },
    addToCart(item) {
        const cart = this.cart();
        item.key = item.id + "|" + item.mau + "|" + item.size;
        const found = cart.find(function (c) { return c.key === item.key; });
        if (found) found.soLuong += item.soLuong; else cart.push(item);
        this.set("cart", cart); this.refresh(); this.luuGio();
    },

    // ---- Yêu thích: lưu theo email người dùng ----
    // ---- Đồng bộ với server (chỉ khi đã đăng nhập; khách chưa đăng nhập giữ giỏ trên trình duyệt) ----
    goi(method, url, data) {
        return $.ajax({ method: method, url: "/api" + url, contentType: "application/json",
            data: data === undefined ? undefined : JSON.stringify(data), headers: { Authorization: "Bearer " + localStorage.getItem("token") } });
    },
    apDungGio(kq) {
        this.set("cart", kq.items);
        if (kq.dieuChinh) this.toast("Giỏ hàng đã được cập nhật theo tồn kho hiện có");
        this.refresh();
    },
    taiGio(xong) {
        const ketThuc = function () { if (xong) xong(); };
        if (!this.user()) { ketThuc(); return; }
        this.goi("GET", "/gio-hang").then(
            function (kq) { try { JH.apDungGio(kq); } catch (e) { console.error("Lỗi áp dụng giỏ hàng", e); } ketThuc(); },
            function (x) { console.error("Tải giỏ hàng lỗi", x.status, x.responseText); ketThuc(); });
    },
    luuGio(xong) {
        const ketThuc = function () { if (xong) xong(); };
        if (!this.user()) { ketThuc(); return; }
        const items = this.cart().map(function (c) { return { anh: c.id, mau: c.mau, size: c.size, soLuong: c.soLuong }; });
        this.goi("PUT", "/gio-hang", { items: items }).then(
            function (kq) { try { JH.apDungGio(kq); } catch (e) { console.error("Lỗi áp dụng giỏ hàng", e); } ketThuc(); },
            function (x) {
                console.error("Lưu giỏ hàng lỗi", x.status, x.responseText);
                JH.toast("Không lưu được giỏ hàng lên máy chủ (mã lỗi " + x.status + ")");
                ketThuc();
            });
    },
    setCart(cart, xong) { this.set("cart", cart); this.refresh(); this.luuGio(xong); },
    taiYeuThich(xong) {
        const ketThuc = function () { if (xong) xong(); };
        if (!this.user()) { ketThuc(); return; }
        this.goi("GET", "/yeu-thich").then(
            function (ds) { try { JH.set(JH.wishKey(), ds); JH.refresh(); } catch (e) { console.error("Lỗi áp dụng yêu thích", e); } ketThuc(); },
            function (x) { console.error("Tải yêu thích lỗi", x.status, x.responseText); ketThuc(); });
    },
    wishKey() { const u = this.user(); return u ? "wishlist_" + u.email : null; },
    wishlist() { const k = this.wishKey(); return k ? this.get(k, []) : []; },
    toggleWish(p) {                       // p = {id,ten,gia,anh,link}; trả về true nếu vừa thêm
        if (!this.requireLogin()) return null;
        let list = this.wishlist();
        const has = list.some(function (x) { return x.id === p.id; });
        list = has ? list.filter(function (x) { return x.id !== p.id; }) : list.concat(p);
        this.set(this.wishKey(), list); this.refresh();
        const yc = has ? this.goi("DELETE", "/yeu-thich?anh=" + encodeURIComponent(p.id)) : this.goi("POST", "/yeu-thich", { anh: p.id });
        yc.fail(function (x) {
            console.error("Lưu yêu thích lỗi", x.status, x.responseText);
            JH.toast(x.status === 404 ? "Sản phẩm này không có trong cửa hàng" : "Không lưu được yêu thích lên máy chủ (mã lỗi " + x.status + ")");
            JH.taiYeuThich();        // đồng bộ lại với server để không hiện sai
        });
        this.toast(has ? "Đã bỏ khỏi yêu thích" : "Đã thêm vào yêu thích ♥");
        return !has;
    },

    // ---- Cập nhật icon + số đếm trên header và trạng thái trái tim ----
    refresh() {
        const n = this.cart().reduce(function (s, c) { return s + c.soLuong; }, 0);
        $("#cartBadge").text(n);
        $("#wishBadge").text(this.wishlist().length);
        const ids = this.wishlist().map(function (x) { return x.id; });
        $("[data-wid]").each(function () {
            const on = ids.includes($(this).attr("data-wid"));
            const $heart = $(this).is("i") ? $(this) : $(this).find("i");
            $heart.attr("class", (on ? "fa-solid" : "fa-regular") + " fa-heart" + (on ? " liked" : ""));
        });
    },

    // Sản phẩm bị quản trị ẩn hoặc xóa? (dữ liệu "products" và "deletedProducts" do phân hệ quản trị tạo ra)
    daAn(id) {
        if (this.get("deletedProducts", []).indexOf(id) !== -1) return true;
        const sp = this.get("products", []).find(function (s) { return s.id === id; });
        return !!sp && sp.trangThai === "Ẩn";
    },
    // Gỡ khỏi trang các thẻ sản phẩm đã bị ẩn / xóa
    anTheDaAn() {
        $(".product-item").each(function () {
            const id = $(this).find(".item-top img").attr("src");
            if (id && JH.daAn(id)) $(this).remove();
        });
    },

    // Trừ tồn kho biến thể khi khách đặt hàng (dữ liệu "products" do trang quản trị tạo; chưa có thì bỏ qua).
    // Trả về danh sách đã trừ [{idSP, idBT, sl}] để lưu vào đơn và hoàn lại khi đơn bị hủy.
    truTon(items, maDon) {
        const ds = this.get("products", null);
        if (!ds) return [];
        const log = this.get("inventoryLog", []), daTru = [];
        items.forEach(function (it) {
            const sp = ds.find(function (s) { return s.id === it.id; });
            if (!sp) return;
            const bt = sp.bienThe.find(function (b) { return b.mau.toLowerCase() === String(it.mau).toLowerCase() && b.size.toLowerCase() === String(it.size).toLowerCase(); });
            if (!bt) return;
            const tru = Math.min(bt.tonKho, it.soLuong);           // không trừ quá số đang có
            if (tru <= 0) return;
            log.push({ id: "LS" + Date.now() + daTru.length, idSP: sp.id, idBT: bt.id, tenSP: sp.ten, sku: bt.sku, tonTruoc: bt.tonKho, soLuongDoi: -tru,
                tonSau: bt.tonKho - tru, lyDo: "Bán hàng - đơn " + maDon, nguoi: "Hệ thống", thoiGian: new Date().toISOString() });
            bt.tonKho -= tru;
            daTru.push({ idSP: sp.id, idBT: bt.id, sl: tru });
        });
        this.set("products", ds);
        this.set("inventoryLog", log);
        return daTru;
    },
    // Hoàn lại tồn kho của đơn (khi hủy). Chỉ hoàn đúng phần đã trừ, và chỉ hoàn một lần.
    hoanTon(order, nguoi) {
        if (!order.tonDaTru || order.tonDaTru.length === 0) return;
        const ds = this.get("products", null);
        if (!ds) return;
        const log = this.get("inventoryLog", []);
        order.tonDaTru.forEach(function (x, i) {
            const sp = ds.find(function (s) { return s.id === x.idSP; });
            const bt = sp && sp.bienThe.find(function (b) { return b.id === x.idBT; });
            if (!bt) return;
            log.push({ id: "LS" + Date.now() + i, idSP: sp.id, idBT: bt.id, tenSP: sp.ten, sku: bt.sku, tonTruoc: bt.tonKho, soLuongDoi: x.sl,
                tonSau: bt.tonKho + x.sl, lyDo: "Hoàn tồn - hủy đơn " + order.maDon, nguoi: nguoi || "Hệ thống", thoiGian: new Date().toISOString() });
            bt.tonKho += x.sl;
        });
        order.tonDaTru = [];
        this.set("products", ds);
        this.set("inventoryLog", log);
    },

    // ---- Mã giảm giá (do trang quản trị quản lý, lưu ở "coupons") ----
    layMaGiam() {
        if (typeof khoiTaoDuLieuChung === "function") khoiTaoDuLieuChung();
        return this.get("coupons", []);
    },
    // Trạng thái của một mã tại thời điểm hiện tại: "Đang hoạt động" | "Chờ hiệu lực" | "Đã kết thúc"
    trangThaiMa(m) {
        const hom = new Date().toISOString().slice(0, 10);
        if (m.daKetThuc || hom > m.ngayKetThuc) return "Đã kết thúc";
        return hom < m.ngayBatDau ? "Chờ hiệu lực" : "Đang hoạt động";
    },

    // ---- Banner trang chủ: lấy từ mục "Banner và trang nội dung" của trang quản trị ----
    // Chỉ chạy ở thẻ có thuộc tính data-nguon="banner" (trang chủ). Không có banner nào đang hiển thị thì giữ nguyên ảnh có sẵn trong HTML.
    napBanner() {
        const $khung = $('.banner-container-img[data-nguon="banner"]');
        if ($khung.length === 0) return;
        if (typeof khoiTaoDuLieuChung === "function") khoiTaoDuLieuChung();
        const ds = this.get("contentPages", []).filter(function (x) { return x.loai === "Banner" && x.trangThai === "Hiển thị" && x.anh; });
        if (ds.length === 0) return;
        $khung.html(ds.map(function (b, i) { return '<img src="' + b.anh + '" alt="' + String(b.tieuDe).replace(/"/g, "") + '" class="banner-' + (i + 1) + '"' + (b.duongDan ? ' data-link="' + b.duongDan + '" style="cursor:pointer"' : "") + ">"; }).join(""));
        $(".banner-container .dot").html(ds.map(function (b, i) { return '<i class="fa-solid fa-circle' + (i === 0 ? " active" : "") + '" style="color: #ebecf0;"></i>'; }).join(""));
        $khung.on("click", "img[data-link]", function () { window.location.href = $(this).attr("data-link"); });
    },

    // Phí vận chuyển: miễn phí từ 300.000đ, dưới mức đó 25.000đ
    SHIP_FREE: 300000, SHIP_FEE: 25000,
    shipFee(sub) { return sub >= this.SHIP_FREE || sub === 0 ? 0 : this.SHIP_FEE; },

    // Gắn trái tim cho các thẻ .product-item (gọi lại được khi trang vẽ thẻ động)
    bindCards(root) {
        $(root || document).find(".product-item").each(function () {
            const $card = $(this);
            const $heart = $card.find(".item-icon .fa-heart");
            if ($heart.length === 0 || $heart.attr("data-wid") || $card.find(".item-top img").length === 0) return;
            $heart.attr("data-wid", JH.cardData($card).id).css("cursor", "pointer");
            $heart.on("click", function () { JH.toggleWish(JH.cardData($card)); });
        });
        JH.refresh();
    },

    // Đọc thông tin 1 thẻ sản phẩm (.product-item) trên trang danh sách
    cardData($card) {
        const $img = $card.find(".item-top img");
        return {
            id: $img.attr("src"),
            ten: $card.find(".item-bottom-describle p").first().text().trim(),
            gia: this.toNum($card.find(".item-bottom-last p").first().text()),
            anh: $img.attr("src"),
            link: $card.find(".item-top a").attr("href") || ""
        };
    }
};

JH.napBanner()     // dựng lại banner trước khi jsforall.js chạy slider
JH.anTheDaAn()    // chạy ngay (trước các file sắp xếp/phân trang) để thẻ đã ẩn không lọt vào danh sách

// Tự định dạng lại giá đang hiển thị (thẻ sản phẩm, giá ở trang chi tiết) thành dạng 1.505.731
// kể cả khi trong HTML bạn ghi giá thô như 900000 hay 900,000 (ví dụ khi thêm sản phẩm mới).
// Chỉ sửa phần chữ là số, giữ nguyên chữ "đ" nằm trong thẻ <span>.
function chuanHoaGia(selector) {
    $(selector).each(function () {
        $(this).contents().filter(function () {
            return this.nodeType === 3 && /\d/.test(this.nodeValue)     // nodeType 3 = đoạn chữ thuần
        }).each(function () {
            this.nodeValue = JH.so(JH.toNum(this.nodeValue))
        })
    })
}

$(function () {
    // 0. Chuẩn hóa giá hiển thị
    chuanHoaGia(".item-bottom-last > p, .product-detail-right .price")

    // 1. Chèn icon Yêu thích + Giỏ hàng vào header (không cần sửa HTML từng trang)
    $(".header-mid-last").prepend(
        '<div class="hd-icon"><a href="yeuthich.html" title="Yêu thích"><i class="fa-regular fa-heart"></i><span class="hd-badge" id="wishBadge">0</span></a></div>' +
        '<div class="hd-icon"><a href="giohang.html" title="Giỏ hàng"><i class="fa-solid fa-cart-shopping"></i><span class="hd-badge" id="cartBadge">0</span></a></div>');

    // 2. Menu người dùng (hiện khi rê chuột vào tên): thêm link tài khoản + đơn hàng + nút đăng xuất
    $("#logoutOption").html('<a href="taikhoan.html">Tài khoản của tôi</a><a href="donhang.html">Đơn hàng của tôi</a><span id="btnLogout">Đăng xuất</span>');

    // Đồng bộ giỏ hàng và yêu thích từ server khi đã đăng nhập
    if (JH.user()) { JH.taiGio(); JH.taiYeuThich(); }
    // 3. Gắn trái tim cho mọi thẻ sản phẩm
    JH.bindCards();

    // 4. Tìm kiếm trên header -> timkiem.html?q=...
    function timKiem() {
        const q = $(".header-mid-search input").val().trim();
        if (q) location.href = "timkiem.html?q=" + encodeURIComponent(q);
    }
    $(".header-mid-search input").on("keydown", function (e) { if (e.key === "Enter") timKiem(); });
    $(".header-mid-search a").on("click", function (e) { e.preventDefault(); timKiem(); });
});
