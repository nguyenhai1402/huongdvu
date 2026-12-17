// ===== qt-khuyenmai.js - Quản lý mã giảm giá (UCQLKM01 đến 04, viết bằng jQuery + Bootstrap) =====
// Dữ liệu: coupons. Web khách hàng (trang thanh toán) đọc đúng danh sách này.

$(function () {
    if (!QT.batDau({ trang: "khuyenmai", tieuDe: "Quản lý khuyến mãi", vaiTro: ["admin"] })) return

    const moiTrang = 10
    let trang = 1
    let maDangSua = ""            // rỗng = đang thêm mới
    const modalKM = new bootstrap.Modal("#modalKM")
    const modalXem = new bootstrap.Modal("#modalKMXem")

    function layMa() { return QT.get("coupons", []) }
    function hom() { return new Date().toISOString().slice(0, 10) }
    // Trạng thái theo thời gian: Đang hoạt động | Chờ hiệu lực | Đã kết thúc
    function trangThai(m) {
        if (m.daKetThuc || hom() > m.ngayKetThuc) return "Đã kết thúc"
        return hom() < m.ngayBatDau ? "Chờ hiệu lực" : "Đang hoạt động"
    }
    function nhan(tt) { return '<span class="tt ' + { "Đang hoạt động": "tt-1", "Chờ hiệu lực": "tt-3", "Đã kết thúc": "tt-4" }[tt] + '">' + tt + "</span>" }
    // Các đơn đã dùng mã này (không tính đơn đã hủy)
    function donDaDung(ma) {
        return QT.get("orders", []).filter(function (o) { return String(o.maGiamGia || "").toUpperCase() === ma && o.trangThai !== "Đã hủy" })
    }
    function giaTriChu(m) { return m.loai === "phantram" ? m.giaTri + "%" : QT.money(m.giaTri) }

    // ---------- 1. Danh sách (UCQLKM01) ----------
    function danhSachLoc() {
        const tuKhoa = $("#kmTim").val().trim().toUpperCase(), tt = $("#kmLocTT").val()
        return layMa().filter(function (m) {
            return (!tuKhoa || m.ma.indexOf(tuKhoa) !== -1) && (!tt || trangThai(m) === tt)
        })
    }
    function ve() {
        const ds = danhSachLoc()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#kmBang").html('<tr><td colspan="7" class="text-center text-secondary py-4">Không tìm thấy mã giảm giá</td></tr>')          // 3a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, m) {
                h += `<tr><td><strong>${QT.html(m.ma)}</strong><br><small class="text-secondary d-sm-none">Giảm ${giaTriChu(m)}</small></td><td class="d-none d-sm-table-cell">${giaTriChu(m)}</td>
                    <td class="d-none d-md-table-cell text-end">${m.donToiThieu > 0 ? QT.money(m.donToiThieu) : "Không"}</td>
                    <td class="d-none d-lg-table-cell small">${QT.html(m.ngayBatDau)} &rarr; ${QT.html(m.ngayKetThuc)}</td>
                    <td class="text-end d-none d-sm-table-cell">${donDaDung(m.ma).length}</td><td>${nhan(trangThai(m))}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-secondary" data-act="xem" data-ma="${QT.html(m.ma)}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="sua" data-ma="${QT.html(m.ma)}" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="xoa" data-ma="${QT.html(m.ma)}" title="Xóa hoặc kết thúc"><i class="fa-solid fa-trash"></i></button>
                    </td></tr>`
            })
            $("#kmBang").html(h)
        }
        $("#kmTong").text("Tổng " + ds.length + " mã giảm giá")
        $("#kmTrang").html(QT.phanTrangHtml(tongTrang, trang))
    }
    $("#kmTim").on("input", function () { trang = 1; ve() })
    $("#kmLocTT").on("change", function () { trang = 1; ve() })
    $("#kmTrang").on("click", "[data-trang]", function (e) { e.preventDefault(); trang = Number($(this).attr("data-trang")); ve() })
    $("#kmBang").on("click", "[data-act]", function () {
        const ma = $(this).attr("data-ma"), act = $(this).attr("data-act")
        if (act === "xem") xem(ma)
        if (act === "sua") moForm(ma)
        if (act === "xoa") xoa(ma)
    })

    function xem(ma) {
        const m = layMa().find(function (x) { return x.ma === ma })
        const don = donDaDung(ma)
        let ds = ""
        $.each(don, function (i, o) { ds += "<li class='small'>" + QT.html(o.maDon) + " - " + QT.html(o.nguoiNhan.hoTen) + " - giảm " + QT.money(o.tienGiam) + "</li>" })
        $("#kmChiTiet").html(`<h5>${QT.html(m.ma)} ${nhan(trangThai(m))}</h5>
            <p class="mb-1">Giảm: <strong>${giaTriChu(m)}</strong> &nbsp; Đơn tối thiểu: ${m.donToiThieu > 0 ? QT.money(m.donToiThieu) : "Không"}</p>
            <p class="mb-2">Thời gian: ${QT.html(m.ngayBatDau)} &rarr; ${QT.html(m.ngayKetThuc)}</p>
            <h6 style="color:var(--qt-dam)">Đã dùng ${don.length} lần</h6><ul class="ps-3 mb-0">${ds || "<li class='small text-secondary'>Chưa có đơn nào dùng mã này</li>"}</ul>`)
        modalXem.show()
    }

    // ---------- 2. Thêm / sửa (UCQLKM02, UCQLKM03) ----------
    function moForm(ma) {
        maDangSua = ma || ""
        $("#kmLoi").text("")
        const $tatCa = $("#kmMa, #kmLoai, #kmGiaTri, #kmToiThieu, #kmBatDau")
        $tatCa.prop("disabled", false)
        $("#kmGhiChu").text("")
        if (ma) {
            const m = layMa().find(function (x) { return x.ma === ma })
            $("#kmTieuDe").text("Sửa mã giảm giá")
            $("#kmMa").val(m.ma); $("#kmLoai").val(m.loai); $("#kmGiaTri").val(m.giaTri); $("#kmToiThieu").val(m.donToiThieu)
            $("#kmBatDau").val(m.ngayBatDau); $("#kmKetThuc").val(m.ngayKetThuc)
            if (donDaDung(ma).length > 0) {              // 2a: mã đã được dùng thì chỉ sửa được ngày kết thúc
                $tatCa.prop("disabled", true)
                $("#kmGhiChu").text("Mã đã được sử dụng nên chỉ được sửa ngày kết thúc.")
            }
            $("#kmMa").prop("disabled", true)               // không đổi tên mã khi sửa
        } else {
            $("#kmTieuDe").text("Thêm mã giảm giá")
            $("#kmMa").val(""); $("#kmLoai").val("phantram"); $("#kmGiaTri").val(""); $("#kmToiThieu").val(0)
            $("#kmBatDau").val(hom()); $("#kmKetThuc").val("")
        }
        modalKM.show()
    }
    $("#kmThem").on("click", function () { moForm("") })

    $("#kmLuu").on("click", function () {
        const ma = $("#kmMa").val().trim().toUpperCase()
        const loai = $("#kmLoai").val(), giaTri = Number($("#kmGiaTri").val()), toiThieu = Number($("#kmToiThieu").val() || 0)
        const batDau = $("#kmBatDau").val(), ketThuc = $("#kmKetThuc").val()
        const ds = layMa()
        let loi = ""
        if (!/^[A-Z0-9_-]{3,20}$/.test(ma)) loi = "Mã gồm 3 đến 20 ký tự chữ không dấu, số, gạch ngang hoặc gạch dưới."
        else if (maDangSua === "" && ds.some(function (m) { return m.ma === ma })) loi = "Mã \"" + ma + "\" đã tồn tại."
        else if (!(giaTri > 0) || !Number.isInteger(giaTri)) loi = "Giá trị giảm phải là số nguyên lớn hơn 0."
        else if (loai === "phantram" && giaTri > 100) loi = "Giảm theo phần trăm không được vượt quá 100%."
        else if (toiThieu < 0) loi = "Đơn tối thiểu không được âm."
        else if (loai === "sotien" && toiThieu > 0 && giaTri > toiThieu) loi = "Số tiền giảm không được lớn hơn đơn hàng tối thiểu."
        else if (batDau === "" || ketThuc === "") loi = "Vui lòng chọn ngày bắt đầu và ngày kết thúc."
        else if (ketThuc < batDau) loi = "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu."
        if (loi) { $("#kmLoi").text(loi); return }

        if (maDangSua === "") {
            ds.push({ ma: ma, loai: loai, giaTri: giaTri, donToiThieu: toiThieu, ngayBatDau: batDau, ngayKetThuc: ketThuc, daKetThuc: false })
            QT.thongBao("Thêm mã giảm giá thành công")
        } else {
            const m = ds.find(function (x) { return x.ma === maDangSua })
            if (donDaDung(maDangSua).length > 0) m.ngayKetThuc = ketThuc
            else $.extend(m, { loai: loai, giaTri: giaTri, donToiThieu: toiThieu, ngayBatDau: batDau, ngayKetThuc: ketThuc })
            if (ketThuc >= hom()) m.daKetThuc = false
            QT.thongBao("Cập nhật mã giảm giá thành công")
        }
        QT.set("coupons", ds)
        modalKM.hide()
        ve()
    })

    // ---------- 3. Xóa hoặc kết thúc (UCQLKM04) ----------
    function xoa(ma) {
        const ds = layMa()
        const m = ds.find(function (x) { return x.ma === ma })
        const n = donDaDung(ma).length
        if (n > 0) {                 // 3a: mã đã được dùng thì không xóa mà kết thúc
            if (m.daKetThuc) { QT.thongBao("Mã này đã kết thúc rồi.", "loi"); return }
            QT.xacNhan("Mã <strong>" + QT.html(ma) + "</strong> đã được dùng " + n + " lần nên không thể xóa. Chuyển sang trạng thái <strong>đã kết thúc</strong>?", function () {
                m.daKetThuc = true
                QT.set("coupons", ds)
                QT.thongBao("Đã chuyển mã sang trạng thái đã kết thúc")
                ve()
            }, "Kết thúc mã giảm giá")
            return
        }
        QT.xacNhan("Xóa mã giảm giá <strong>" + QT.html(ma) + "</strong>? Mã sẽ không còn dùng được.", function () {
            QT.set("coupons", ds.filter(function (x) { return x.ma !== ma }))
            QT.thongBao("Xóa mã giảm giá thành công")
            ve()
        }, "Xóa mã giảm giá")
    }

    ve()
})
