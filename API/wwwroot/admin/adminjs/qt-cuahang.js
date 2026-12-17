// ===== qt-cuahang.js - Quản lý cửa hàng (UCQLCH01 đến 04, viết bằng jQuery + Bootstrap) =====
// Dữ liệu: stores (cùng danh sách web khách hàng dùng ở trang "Hệ thống cửa hàng"). Cần nạp ../js/stores.js

$(function () {
    if (!QT.batDau({ trang: "cuahang", tieuDe: "Quản lý cửa hàng", vaiTro: ["admin"] })) return

    const moiTrang = 10
    let trang = 1
    let idDangSua = ""
    const modalCH = new bootstrap.Modal("#modalCH")
    const modalXem = new bootstrap.Modal("#modalCHXem")

    function layCH() { return QT.get("stores", []) }

    // Ô lọc tỉnh/thành và quận/huyện (lấy từ chính danh sách cửa hàng, gồm cả cửa hàng đã ngừng)
    function napLoc() {
        const tinhDangChon = $("#chLocTinh").val(), quanDangChon = $("#chLocQuan").val()         // nhớ bộ lọc đang chọn để không bị đặt lại sau khi lưu
        const ds = layCH()
        const tinh = []
        ds.forEach(function (c) { if (tinh.indexOf(c.tinh) === -1) tinh.push(c.tinh) })
        $("#chLocTinh").html('<option value="">Tất cả</option>' + tinh.map(function (t) { return "<option>" + QT.html(t) + "</option>" }).join(""))
        if (tinhDangChon && tinh.indexOf(tinhDangChon) !== -1) $("#chLocTinh").val(tinhDangChon)
        napQuan()
        if (quanDangChon && $("#chLocQuan option[value='" + quanDangChon + "']").length > 0) $("#chLocQuan").val(quanDangChon)
        $("#dsTinh").html(tinh.map(function (t) { return '<option value="' + QT.html(t) + '">' }).join(""))
    }
    function napQuan() {
        const t = $("#chLocTinh").val(), quan = []
        layCH().forEach(function (c) { if ((!t || c.tinh === t) && quan.indexOf(c.quan) === -1) quan.push(c.quan) })
        $("#chLocQuan").html('<option value="">Tất cả</option>' + quan.map(function (q) { return "<option>" + QT.html(q) + "</option>" }).join(""))
    }

    // ---------- 1. Danh sách (UCQLCH01) ----------
    function danhSachLoc() {
        const hieu = $("#chLocHieu").val(), tinh = $("#chLocTinh").val(), quan = $("#chLocQuan").val(), tt = $("#chLocTT").val()
        return layCH().filter(function (c) {
            return (!hieu || c.thuongHieu === hieu) && (!tinh || c.tinh === tinh) && (!quan || c.quan === quan) && (tt === "" || String(c.hoatDong ? 1 : 0) === tt)
        })
    }
    function ve() {
        const ds = danhSachLoc()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#chBang").html('<tr><td colspan="6" class="text-center text-secondary py-4">Không tìm thấy cửa hàng</td></tr>')         // 3a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, c) {
                h += `<tr><td class="d-none d-md-table-cell">${QT.html(c.id)}</td>
                    <td><strong>${QT.html(c.ten)}</strong><br><small class="text-secondary">${QT.html(c.thuongHieu)} - ${QT.html(c.sdt)}</small></td>
                    <td class="d-none d-lg-table-cell small">${QT.html(c.diaChi)}</td><td class="d-none d-sm-table-cell">${QT.html(c.tinh)}<br><small class="text-secondary">${QT.html(c.quan)}</small></td>
                    <td><span class="tt ${c.hoatDong ? "tt-1" : "tt-4"}">${c.hoatDong ? "Hoạt động" : "Ngừng"}</span></td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-secondary" data-act="xem" data-id="${c.id}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="sua" data-id="${c.id}" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="xoa" data-id="${c.id}" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </td></tr>`
            })
            $("#chBang").html(h)
        }
        $("#chTong").text("Tổng " + ds.length + " cửa hàng")
        $("#chTrang").html(QT.phanTrangHtml(tongTrang, trang))
    }
    $("#chLocHieu, #chLocQuan, #chLocTT").on("change", function () { trang = 1; ve() })
    $("#chLocTinh").on("change", function () { napQuan(); trang = 1; ve() })
    $("#chTrang").on("click", "[data-trang]", function (e) { e.preventDefault(); trang = Number($(this).attr("data-trang")); ve() })
    $("#chBang").on("click", "[data-act]", function () {
        const id = $(this).attr("data-id"), act = $(this).attr("data-act")
        if (act === "xem") xem(id)
        if (act === "sua") moForm(id)
        if (act === "xoa") xoa(id)
    })

    // Chi tiết kèm tồn kho tại cửa hàng (dùng layTonKho trong stores.js, cùng số liệu khách thấy khi kiểm tra tồn kho)
    function xem(id) {
        const c = layCH().find(function (x) { return x.id === id })
        let dong = "", coHang = 0, tong = 0
        QT.get("products", []).filter(function (s) { return s.trangThai === "Xuất bản" && QT.tenDayDu(s.loaiId).indexOf(c.thuongHieu) === 0 }).forEach(function (s) {
            let tongSP = 0, chiTiet = []
            s.bienThe.forEach(function (b) {
                const sl = layTonKho(c.id, s.id, b.mau, b.size)
                tongSP += sl; chiTiet.push(b.size + ": " + sl)
            })
            tong += tongSP
            if (tongSP > 0) coHang++
            dong += `<tr><td>${QT.html(s.ten)}</td><td class="small">${QT.html(chiTiet.join(", "))}</td><td class="text-end">${tongSP}</td></tr>`
        })
        $("#chXemTieuDe").text(c.ten)
        $("#chChiTiet").html(`<p class="mb-1"><span class="tt ${c.hoatDong ? "tt-1" : "tt-4"}">${c.hoatDong ? "Hoạt động" : "Ngừng hoạt động"}</span> &nbsp; ${QT.html(c.thuongHieu)} - Mã ${QT.html(c.id)}</p>
            <p class="mb-1"><i class="fa-solid fa-location-dot"></i> ${QT.html(c.diaChi)}, ${QT.html(c.quan)}, ${QT.html(c.tinh)}</p>
            <p class="mb-3"><i class="fa-solid fa-phone"></i> ${QT.html(c.sdt)}</p>
            <h6 style="color:var(--qt-dam)">Tồn kho tại cửa hàng: ${coHang} sản phẩm còn hàng, tổng ${tong} chiếc</h6>
            <div class="table-responsive" style="max-height:300px"><table class="table table-sm mb-0"><thead><tr><th>Sản phẩm</th><th>Theo size</th><th class="text-end">Tổng</th></tr></thead><tbody>${dong || '<tr><td colspan="3" class="text-secondary">Chưa có dữ liệu tồn kho</td></tr>'}</tbody></table></div>`)
        modalXem.show()
    }

    // ---------- 2. Thêm / sửa (UCQLCH02, UCQLCH03) ----------
    function moForm(id) {
        idDangSua = id || ""
        $("#chLoi").text("")
        if (id) {
            const c = layCH().find(function (x) { return x.id === id })
            $("#chTieuDe").text("Sửa cửa hàng")
            $("#chTen").val(c.ten); $("#chHieu").val(c.thuongHieu); $("#chDiaChi").val(c.diaChi); $("#chTinh").val(c.tinh)
            $("#chQuan").val(c.quan); $("#chSdt").val(c.sdt); $("#chHoatDong").prop("checked", c.hoatDong)
        } else {
            $("#chTieuDe").text("Thêm cửa hàng")
            $("#chTen, #chDiaChi, #chTinh, #chQuan, #chSdt").val("")
            $("#chHieu").val("John Henry"); $("#chHoatDong").prop("checked", true)
        }
        modalCH.show()
    }
    $("#chThem").on("click", function () { moForm("") })
    // gợi ý quận/huyện theo tỉnh đang nhập
    $("#chTinh").on("input", function () {
        const t = $(this).val().trim(), quan = []
        layCH().forEach(function (c) { if (c.tinh === t && quan.indexOf(c.quan) === -1) quan.push(c.quan) })
        $("#dsQuan").html(quan.map(function (q) { return '<option value="' + QT.html(q) + '">' }).join(""))
    })

    $("#chLuu").on("click", function () {
        const ten = $("#chTen").val().trim(), hieu = $("#chHieu").val(), diaChi = $("#chDiaChi").val().trim()
        const tinh = $("#chTinh").val().trim(), quan = $("#chQuan").val().trim(), sdt = $("#chSdt").val().trim()
        const ds = layCH()
        let loi = ""
        if (ten === "" || diaChi === "" || tinh === "" || quan === "" || sdt === "") loi = "Vui lòng nhập đầy đủ tên, địa chỉ, tỉnh/thành, quận/huyện và số điện thoại."
        else if (!/^0\d{9,10}$/.test(sdt.replace(/\s+/g, ""))) loi = "Số điện thoại không hợp lệ (bắt đầu bằng 0, gồm 10 hoặc 11 số)."
        else if (ds.some(function (c) { return c.id !== idDangSua && (c.ten.toLowerCase() === ten.toLowerCase() || (c.diaChi.toLowerCase() === diaChi.toLowerCase() && c.tinh.toLowerCase() === tinh.toLowerCase())) })) loi = "Cửa hàng đã tồn tại (trùng tên hoặc trùng địa chỉ)."          // 5a
        if (loi) { $("#chLoi").text(loi); return }

        if (idDangSua === "") {
            const so = ds.reduce(function (m, c) { return Math.max(m, parseInt(c.id.replace(/\D/g, "")) || 0) }, 0) + 1
            ds.push({ id: "CH" + String(so).padStart(2, "0"), ten: ten, thuongHieu: hieu, tinh: tinh, quan: quan, diaChi: diaChi, sdt: sdt, hoatDong: $("#chHoatDong").is(":checked"), coTonKho: false })
            QT.thongBao("Thêm cửa hàng thành công")
        } else {
            $.extend(ds.find(function (c) { return c.id === idDangSua }), { ten: ten, thuongHieu: hieu, tinh: tinh, quan: quan, diaChi: diaChi, sdt: sdt, hoatDong: $("#chHoatDong").is(":checked") })
            QT.thongBao("Cập nhật cửa hàng thành công")
        }
        QT.set("stores", ds)
        modalCH.hide()
        napLoc(); ve()
    })

    // ---------- 3. Xóa (UCQLCH04) ----------
    function xoa(id) {
        const ds = layCH()
        const c = ds.find(function (x) { return x.id === id })
        // 4a: cửa hàng còn dữ liệu tồn kho thì không xóa (cửa hàng do quản trị thêm mới và chưa có tồn kho thì được xóa)
        if (c.coTonKho !== false) {
            QT.thongBao("Cửa hàng còn dữ liệu tồn kho nên không thể xóa. Hãy chuyển sang \"Ngừng hoạt động\".", "loi")
            return
        }
        QT.xacNhan("Xóa cửa hàng <strong>" + QT.html(c.ten) + "</strong>?", function () {
            QT.set("stores", ds.filter(function (x) { return x.id !== id }))
            QT.thongBao("Xóa cửa hàng thành công")
            napLoc(); ve()
        }, "Xóa cửa hàng")
    }

    napLoc()
    ve()
})
