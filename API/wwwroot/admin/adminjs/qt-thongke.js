// ===== qt-thongke.js - Thống kê và báo cáo (UCTKBC01 đến 04, viết bằng jQuery) =====
// Doanh thu tính trên đơn ĐÃ GIAO. Tất cả số liệu lấy từ orders, products, stores (không cần máy chủ).
// Biểu đồ là các thanh ngang vẽ bằng HTML và CSS (không dùng thư viện), chỉ dùng màu chủ đạo.

$(function () {
    if (!QT.batDau({ trang: "thongke", tieuDe: "Thống kê và báo cáo", vaiTro: ["admin"] })) return

    let tab = "dt"

    // Khoảng thời gian mặc định: 30 ngày gần nhất
    const hom = new Date().toISOString().slice(0, 10)
    const dau = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)
    $("#tkTu").val(dau); $("#tkDen").val(hom)
    $("#spDM").html('<option value="">Tất cả danh mục</option>' + QT.optionLoai(""))
    $("#tonDM").html('<option value="">Tất cả danh mục</option>' + QT.optionLoai(""))
    $("#tonKho").html('<option value="">Kho online (toàn hệ thống)</option>' + QT.get("stores", []).map(function (c) { return '<option value="' + c.id + '">' + QT.html(c.ten) + "</option>" }).join(""))

    // Thanh ngang. mau: "chinh" hoặc "dam"
    function cot(nhan, giaTri, max, chu) {
        const pt = max > 0 ? Math.round(giaTri * 100 / max) : 0
        return `<div class="qt-bar"><span class="nhan" title="${QT.html(nhan)}">${QT.html(nhan)}</span><div class="thanh"><div style="width:${pt}%"></div></div><span class="so">${chu}</span></div>`
    }
    // Ngày dùng để tính: đơn đã giao lấy ngày giao, các đơn khác lấy ngày đặt
    function ngayCuaDon(o, laGiao) { return (laGiao && o.ngayGiao ? o.ngayGiao : o.ngayDat).slice(0, 10) }
    function donTrongKhoang(laGiao) {
        const tu = $("#tkTu").val(), den = $("#tkDen").val()
        return QT.get("orders", []).filter(function (o) {
            const n = ngayCuaDon(o, laGiao)
            return n >= tu && n <= den
        })
    }
    function khoaNhom(ngay, kieu) { return kieu === "nam" ? ngay.slice(0, 4) : (kieu === "thang" ? ngay.slice(0, 7) : ngay) }
    function dinhDangKhoa(k) {
        if (k.length === 10) return k.slice(8) + "/" + k.slice(5, 7) + "/" + k.slice(0, 4)
        return k.length === 7 ? k.slice(5) + "/" + k.slice(0, 4) : k
    }

    // ---------- 1. Doanh thu (UCTKBC01) ----------
    function veDoanhThu() {
        const kieu = $("#tkNhom").val()
        const don = donTrongKhoang(true).filter(function (o) { return o.trangThai === "Đã giao" })
        if (don.length === 0) { $("#khuDoanhThu").html('<p class="text-secondary mb-0">Không có đơn hàng đã giao trong khoảng thời gian này.</p>'); return }          // 4a
        const nhom = {}
        don.forEach(function (o) {
            const k = khoaNhom(ngayCuaDon(o, true), kieu)
            nhom[k] = nhom[k] || { so: 0, tien: 0, giam: 0, ship: 0 }
            nhom[k].so++; nhom[k].tien += o.tongTien; nhom[k].giam += o.tienGiam; nhom[k].ship += o.phiShip
        })
        const khoa = Object.keys(nhom).sort()
        const tong = { so: 0, tien: 0, giam: 0, ship: 0 }
        khoa.forEach(function (k) { tong.so += nhom[k].so; tong.tien += nhom[k].tien; tong.giam += nhom[k].giam; tong.ship += nhom[k].ship })
        const max = Math.max.apply(null, khoa.map(function (k) { return nhom[k].tien }))
        let bang = "", bieuDo = ""
        khoa.forEach(function (k) {
            bang += `<tr><td>${dinhDangKhoa(k)}</td><td class="text-end">${nhom[k].so}</td><td class="text-end">${QT.money(nhom[k].giam)}</td><td class="text-end d-none d-sm-table-cell">${QT.money(nhom[k].ship)}</td><td class="text-end fw-semibold">${QT.money(nhom[k].tien)}</td></tr>`
            bieuDo += cot(dinhDangKhoa(k), nhom[k].tien, max, QT.money(nhom[k].tien))
        })
        $("#khuDoanhThu").html(`<div class="row g-3 mb-3">
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${QT.money(tong.tien)}</div><div class="nhan">Tổng doanh thu</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${tong.so}</div><div class="nhan">Số đơn đã giao</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${QT.money(tong.tien / tong.so)}</div><div class="nhan">Giá trị trung bình mỗi đơn</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${QT.money(tong.giam)}</div><div class="nhan">Tổng tiền giảm giá</div></div></div></div>
            <h2>Doanh thu theo ${{ ngay: "ngày", thang: "tháng", nam: "năm" }[kieu]}</h2>${bieuDo}
            <div class="table-responsive mt-3"><table class="table table-sm"><thead><tr><th>Kỳ</th><th class="text-end">Số đơn</th><th class="text-end">Giảm giá</th><th class="text-end d-none d-sm-table-cell">Phí ship</th><th class="text-end">Doanh thu</th></tr></thead><tbody>${bang}</tbody>
            <tfoot><tr class="fw-bold"><td>Tổng</td><td class="text-end">${tong.so}</td><td class="text-end">${QT.money(tong.giam)}</td><td class="text-end d-none d-sm-table-cell">${QT.money(tong.ship)}</td><td class="text-end">${QT.money(tong.tien)}</td></tr></tfoot></table></div>`)
    }

    // ---------- 2. Đơn hàng (UCTKBC02) ----------
    function veDonHang() {
        const don = donTrongKhoang(false)
        if (don.length === 0) { $("#khuDonHang").html('<p class="text-secondary mb-0">Không có đơn hàng nào được đặt trong khoảng thời gian này.</p>'); return }
        const dem = {}, pt = {}
        ;["Chờ xác nhận", "Đã xác nhận", "Đang giao", "Đã giao", "Đã hủy"].forEach(function (t) { dem[t] = 0 })
        don.forEach(function (o) { dem[o.trangThai] = (dem[o.trangThai] || 0) + 1; pt[o.phuongThuc] = (pt[o.phuongThuc] || 0) + 1 })
        let b1 = "", b2 = ""
        Object.keys(dem).forEach(function (t) { b1 += cot(t, dem[t], don.length, dem[t] + " (" + Math.round(dem[t] * 100 / don.length) + "%)") })
        Object.keys(pt).forEach(function (t) { b2 += cot(t, pt[t], don.length, pt[t] + " đơn") })
        const huy = dem["Đã hủy"], giao = dem["Đã giao"]
        $("#khuDonHang").html(`<div class="row g-3 mb-3">
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${don.length}</div><div class="nhan">Tổng số đơn đặt</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${Math.round(giao * 100 / don.length)}%</div><div class="nhan">Tỷ lệ giao thành công</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${Math.round(huy * 100 / don.length)}%</div><div class="nhan">Tỷ lệ hủy</div></div></div>
                <div class="col-6 col-md-3"><div class="qt-kpi"><div class="so">${dem["Chờ xác nhận"]}</div><div class="nhan">Đang chờ xác nhận</div></div></div></div>
            <div class="row g-4"><div class="col-lg-6"><h2>Theo trạng thái</h2>${b1}</div><div class="col-lg-6"><h2>Theo phương thức thanh toán</h2>${b2}</div></div>`)
    }

    // ---------- 3. Sản phẩm bán chạy (UCTKBC03) ----------
    function veSanPham() {
        const kieu = $("#spKieu").val(), top = Number($("#spTop").val()), dm = $("#spDM").val()
        const cacLoai = dm ? QT.idCon(dm) : null
        const dsSP = QT.get("products", [])
        const don = donTrongKhoang(true).filter(function (o) { return o.trangThai === "Đã giao" })
        const nhom = {}
        don.forEach(function (o) {
            o.sanPham.forEach(function (s) {
                const sp = dsSP.find(function (x) { return x.id === s.id })
                if (cacLoai && (!sp || cacLoai.indexOf(sp.loaiId) === -1)) return          // lọc theo danh mục
                const k = kieu === "sp" ? s.id : s.id + "|" + s.mau + "|" + s.size
                nhom[k] = nhom[k] || { ten: s.ten + (kieu === "bt" ? " (" + s.mau + " / " + s.size + ")" : ""), sl: 0, tien: 0 }
                nhom[k].sl += s.soLuong; nhom[k].tien += s.gia * s.soLuong
            })
        })
        const ds = Object.keys(nhom).map(function (k) { return nhom[k] }).sort(function (a, b) { return b.sl - a.sl }).slice(0, top)
        if (ds.length === 0) { $("#spKetQua").html('<p class="text-secondary mb-0">Không có sản phẩm nào được bán trong khoảng thời gian và danh mục đã chọn.</p>'); return }        // 4a
        const max = ds[0].sl
        let bang = ""
        $.each(ds, function (i, x) { bang += `<tr><td>${i + 1}</td><td>${QT.html(x.ten)}</td><td class="text-end">${x.sl}</td><td class="text-end">${QT.money(x.tien)}</td></tr>` })
        $("#spKetQua").html(ds.map(function (x) { return cot(x.ten, x.sl, max, x.sl + " sp") }).join("") +
            `<div class="table-responsive mt-3"><table class="table table-sm"><thead><tr><th>#</th><th>${kieu === "sp" ? "Sản phẩm" : "Biến thể"}</th><th class="text-end">Số lượng bán</th><th class="text-end">Doanh thu</th></tr></thead><tbody>${bang}</tbody></table></div>`)
    }

    // ---------- 4. Tồn kho (UCTKBC04) ----------
    function veTonKho() {
        const dm = $("#tonDM").val(), kho = $("#tonKho").val(), muc = Number($("#tonMuc").val()), chiCanh = $("#tonLoc").val() === "canh"
        const cacLoai = dm ? QT.idCon(dm) : null
        let bang = "", dem = 0, het = 0, canh = 0
        QT.get("products", []).forEach(function (sp) {
            if (cacLoai && cacLoai.indexOf(sp.loaiId) === -1) return
            sp.bienThe.forEach(function (bt) {
                const ton = kho ? layTonKho(kho, sp.id, bt.mau, bt.size) : bt.tonKho        // kho cửa hàng hoặc kho online
                const laHet = ton === 0, laCanh = ton <= muc
                dem++; if (laHet) het++; else if (laCanh) canh++
                if (chiCanh && !laCanh) return
                bang += `<tr><td>${QT.html(sp.ten)}</td><td>${QT.html(bt.mau)} / ${QT.html(bt.size)}</td><td class="text-end fw-semibold">${ton}</td><td>${laHet ? '<span class="tt tt-2">Hết hàng</span>' : (laCanh ? '<span class="tt tt-3">Sắp hết</span>' : '<span class="tt tt-5">Còn hàng</span>')}</td></tr>`
            })
        })
        if (dem === 0) { $("#tonKetQua").html('<p class="text-secondary mb-0">Không có dữ liệu tồn kho.</p>'); return }
        $("#tonKetQua").html(`<div class="row g-3 mb-3">
                <div class="col-4"><div class="qt-kpi"><div class="so">${dem}</div><div class="nhan">Biến thể</div></div></div>
                <div class="col-4"><div class="qt-kpi"><div class="so">${canh}</div><div class="nhan">Sắp hết (≤ ${muc})</div></div></div>
                <div class="col-4"><div class="qt-kpi"><div class="so">${het}</div><div class="nhan">Hết hàng</div></div></div></div>
            <div class="table-responsive" style="max-height:480px"><table class="table table-sm table-hover"><thead><tr><th>Sản phẩm</th><th>Biến thể</th><th class="text-end">Tồn</th><th>Tình trạng</th></tr></thead><tbody>${bang || '<tr><td colspan="4" class="text-secondary">Không có biến thể nào cần cảnh báo</td></tr>'}</tbody></table></div>`)
    }

    // ---------- Điều khiển ----------
    function hienTab() {
        $("#khuDoanhThu").toggle(tab === "dt"); $("#khuDonHang").toggle(tab === "dh"); $("#khuSanPham").toggle(tab === "sp"); $("#khuTonKho").toggle(tab === "tk")
        $("#tkLocThoiGian").toggle(tab !== "tk"); $("#khungNhom").toggle(tab === "dt")
    }
    function xem() {
        $("#tkLoi").text("")
        if (tab !== "tk") {
            if ($("#tkTu").val() === "" || $("#tkDen").val() === "") { $("#tkLoi").text("Vui lòng chọn khoảng thời gian."); return }
            if ($("#tkTu").val() > $("#tkDen").val()) { $("#tkLoi").text("Ngày bắt đầu không được sau ngày kết thúc."); return }          // 2a
        }
        if (tab === "dt") veDoanhThu()
        if (tab === "dh") veDonHang()
        if (tab === "sp") veSanPham()
        if (tab === "tk") veTonKho()
    }
    $("#tkTab").on("click", "[data-tab]", function (e) {
        e.preventDefault()
        $("#tkTab .nav-link").removeClass("active"); $(this).addClass("active")
        tab = $(this).attr("data-tab")
        hienTab(); xem()
    })
    $("#tkXem").on("click", xem)
    $("#tkNhom").on("change", xem)
    $("#spDM, #spKieu, #spTop").on("change", xem)
    $("#tonDM, #tonKho, #tonMuc, #tonLoc").on("change input", xem)

    hienTab()
    xem()
})
