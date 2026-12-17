// ===== qt-donhang.js - Quản lý đơn hàng (UCQLDH01 đến 05, viết bằng jQuery + Bootstrap) =====
// Dòng trạng thái: Chờ xác nhận -> Đã xác nhận -> Đang giao -> Đã giao; hủy được khi chưa giao xong.
// Cả Quản trị viên và Nhân viên CSKH đều dùng trang này.

$(function () {
    if (!QT.batDau({ trang: "donhang", tieuDe: "Quản lý đơn hàng", vaiTro: ["admin", "cskh"] })) return

    const moiTrang = 10
    const DON_VI_VC = ["Ninja Van", "Giao Hàng Nhanh", "Giao Hàng Tiết Kiệm", "Viettel Post", "J&T Express"]
    let trang = 1
    let maDangXem = ""
    const modalDon = new bootstrap.Modal("#modalDon")

    function layDon() { return QT.get("orders", []) }
    function luuDon(ds) { QT.set("orders", ds) }
    function motDon() { return layDon().find(function (o) { return o.maDon === maDangXem }) }
    // Lưu lại một đơn đã sửa
    function capNhat(o) {
        const ds = layDon()
        ds[ds.findIndex(function (x) { return x.maDon === o.maDon })] = o
        luuDon(ds)
    }

    // ---------- 1. Danh sách + tìm kiếm + lọc (UCQLDH01) ----------
    function danhSachLoc() {
        const tuKhoa = $("#dhTim").val().trim().toLowerCase()
        const tt = $("#dhLocTT").val(), tu = $("#dhTu").val(), den = $("#dhDen").val()
        return layDon().filter(function (o) {
            const ngay = o.ngayDat.slice(0, 10)
            if (tuKhoa && o.maDon.toLowerCase().indexOf(tuKhoa) === -1 && o.nguoiNhan.hoTen.toLowerCase().indexOf(tuKhoa) === -1 && String(o.nguoiNhan.sdt).indexOf(tuKhoa) === -1) return false
            if (tt && o.trangThai !== tt) return false
            if (tu && ngay < tu) return false
            if (den && ngay > den) return false
            return true
        }).sort(function (a, b) { return new Date(b.ngayDat) - new Date(a.ngayDat) })      // mới nhất trước
    }
    function ve() {
        const ds = danhSachLoc()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#dhBang").html('<tr><td colspan="7" class="text-center text-secondary py-4">Không tìm thấy đơn hàng</td></tr>')       // 4a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, o) {
                h += `<tr>
                    <td><strong>${QT.html(o.maDon)}</strong></td>
                    <td class="d-none d-md-table-cell small">${QT.ngayGio(o.ngayDat)}</td>
                    <td class="d-none d-sm-table-cell">${QT.html(o.nguoiNhan.hoTen)}<br><small class="text-secondary">${QT.html(o.nguoiNhan.sdt)}</small></td>
                    <td class="text-end">${QT.money(o.tongTien)}</td>
                    <td class="d-none d-lg-table-cell small">${QT.html(o.phuongThuc)}<br><span class="text-secondary">${QT.html(o.thanhToan)}</span></td>
                    <td>${QT.nhanDon(o.trangThai)}</td>
                    <td class="text-end"><button class="btn btn-sm btn-outline-primary" data-ma="${QT.html(o.maDon)}"><i class="fa-solid fa-eye"></i><span class="d-none d-md-inline"> Xem</span></button></td></tr>`
            })
            $("#dhBang").html(h)
        }
        $("#dhTong").text("Tổng " + ds.length + " đơn hàng")
        $("#dhTrang").html(QT.phanTrangHtml(tongTrang, trang))
    }
    $("#dhTim").on("input", function () { trang = 1; ve() })
    $("#dhLocTT, #dhTu, #dhDen").on("change", function () { trang = 1; ve() })
    $("#dhTrang").on("click", "[data-trang]", function (e) {
        e.preventDefault()
        trang = Number($(this).attr("data-trang"))
        ve()
    })
    $("#dhBang").on("click", "[data-ma]", function () {
        maDangXem = $(this).attr("data-ma")
        veChiTiet()
        modalDon.show()
    })

    // ---------- 2. Chi tiết đơn ----------
    function veChiTiet() {
        const o = motDon()
        $("#dhTieuDe").html("Đơn hàng " + QT.html(o.maDon) + " &nbsp;" + QT.nhanDon(o.trangThai))
        let dong = ""
        $.each(o.sanPham, function (i, s) {
            dong += `<tr><td>${QT.html(s.ten)}<br><small class="text-secondary">${QT.html(s.mau)} / ${QT.html(s.size)}</small></td><td class="text-end">${s.soLuong}</td><td class="text-end">${QT.money(s.gia)}</td><td class="text-end">${QT.money(s.gia * s.soLuong)}</td></tr>`
        })
        let vc = ""
        if (o.vanChuyen) {
            vc = `<p class="mb-1"><strong>Đơn vị vận chuyển:</strong> ${QT.html(o.vanChuyen.donVi)} &nbsp; <strong>Mã vận đơn:</strong> ${QT.html(o.vanChuyen.maVanDon)}</p>
                  <p class="mb-1"><strong>Ngày giao dự kiến:</strong> ${QT.html(o.vanChuyen.ngayDuKien)} ${o.ngayGiao ? "&nbsp; <strong>Ngày giao thực tế:</strong> " + QT.html(o.ngayGiao.slice(0, 10)) : ""}</p>`
        }
        const the = o.sdtThanhVien ? QT.timThe(o.sdtThanhVien) : null
        const tv = o.sdtThanhVien ? "SĐT thành viên: <strong>" + QT.html(o.sdtThanhVien) + "</strong> " + (the ? "(thẻ " + the.maThe + ", hạng " + the.hang + ")" : "(chưa có thẻ trong hệ thống)") : "Khách không nhập SĐT thành viên"
        let ls = ""
        $.each((o.lichSu || []).slice().reverse(), function (i, l) {
            ls += `<li class="small"><strong>${QT.html(l.trangThai)}</strong> - ${QT.ngayGio(l.thoiGian)} - ${QT.html(l.nguoi)}${l.ghiChu ? ": " + QT.html(l.ghiChu) : ""}</li>`
        })
        let gc = ""
        $.each(o.ghiChuNoiBo || [], function (i, g) { gc += `<li class="small">${QT.ngayGio(g.thoiGian)} - ${QT.html(g.nguoi)}: ${QT.html(g.noiDung)}</li>` })
        $("#dhNoiDung").html(`
            <div class="row g-3">
                <div class="col-md-6">
                    <h6 style="color:var(--qt-dam)">Người nhận</h6>
                    <p class="mb-1"><strong>${QT.html(o.nguoiNhan.hoTen)}</strong> - ${QT.html(o.nguoiNhan.sdt)}</p>
                    <p class="mb-1">${QT.html(o.nguoiNhan.email)}</p>
                    <p class="mb-1">${QT.html(o.nguoiNhan.diaChi)}</p>
                    <p class="mb-1 small text-secondary">Ngày đặt: ${QT.ngayGio(o.ngayDat)}</p>
                    <p class="mb-0 small">${tv}</p>
                </div>
                <div class="col-md-6">
                    <h6 style="color:var(--qt-dam)">Thanh toán</h6>
                    <p class="mb-1">${QT.html(o.phuongThuc)} - <strong>${QT.html(o.thanhToan)}</strong></p>
                    ${o.trangThai === "Đã hủy" && o.thanhToan === "Đã thanh toán" ? '<p class="qt-loi mb-1">Đơn đã thanh toán trực tuyến: cần hoàn tiền cho khách.</p>' : ""}
                    ${vc}
                    ${o.lyDoHuy ? '<p class="mb-0"><strong>Lý do hủy:</strong> ' + QT.html(o.lyDoHuy) + "</p>" : ""}
                </div>
            </div>
            <div class="table-responsive mt-3"><table class="table table-sm align-middle mb-2">
                <thead><tr><th>Sản phẩm</th><th class="text-end">SL</th><th class="text-end">Đơn giá</th><th class="text-end">Thành tiền</th></tr></thead><tbody>${dong}</tbody>
                <tfoot class="small">
                    <tr><td colspan="3" class="text-end">Tạm tính</td><td class="text-end">${QT.money(o.tamTinh)}</td></tr>
                    <tr><td colspan="3" class="text-end">Phí vận chuyển</td><td class="text-end">${o.phiShip === 0 ? "Miễn phí" : QT.money(o.phiShip)}</td></tr>
                    <tr><td colspan="3" class="text-end">Giảm giá ${o.maGiamGia ? "(mã " + QT.html(o.maGiamGia) + ")" : ""}</td><td class="text-end">-${QT.money(o.tienGiam)}</td></tr>
                    <tr class="fw-bold"><td colspan="3" class="text-end">Tổng cộng</td><td class="text-end" style="color:var(--qt-chinh)">${QT.money(o.tongTien)}</td></tr>
                </tfoot></table></div>
            <div class="row g-3">
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Lịch sử xử lý</h6><ul class="ps-3 mb-0">${ls || '<li class="small text-secondary">Chưa có</li>'}</ul></div>
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Ghi chú nội bộ</h6><ul class="ps-3 mb-2">${gc || '<li class="small text-secondary">Chưa có ghi chú</li>'}</ul>
                    <div class="input-group input-group-sm"><input type="text" class="form-control" id="dhGhiChu" placeholder="Thêm ghi chú..."><button class="btn btn-outline-primary" id="dhThemGhiChu">Lưu ghi chú</button></div></div>
            </div>
            <div id="dhHanhDong" class="mt-3"></div>`)

        // Các nút thao tác theo trạng thái hiện tại
        let nut = ""
        if (o.trangThai === "Chờ xác nhận") nut += '<button class="btn btn-primary" data-act="xacnhan"><i class="fa-solid fa-check"></i> Xác nhận đơn hàng</button>'
        if (o.trangThai === "Đã xác nhận") nut += '<button class="btn btn-primary" data-act="giao"><i class="fa-solid fa-truck"></i> Giao cho đơn vị vận chuyển</button>'
        if (o.trangThai === "Đang giao") nut += '<button class="btn btn-primary" data-act="dagiao"><i class="fa-solid fa-box-open"></i> Cập nhật trạng thái</button>'
        if (["Chờ xác nhận", "Đã xác nhận", "Đang giao"].indexOf(o.trangThai) !== -1) nut += '<button class="btn btn-outline-primary" data-act="huy"><i class="fa-solid fa-ban"></i> Hủy đơn</button>'
        nut += '<button class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>'
        $("#dhNut").html(nut)
    }

    // Ghi chú nội bộ (3a: không liên hệ được khách thì ghi chú, đơn giữ nguyên trạng thái)
    $("#dhNoiDung").on("click", "#dhThemGhiChu", function () {
        const nd = $("#dhGhiChu").val().trim()
        if (nd === "") return
        const o = motDon()
        o.ghiChuNoiBo = (o.ghiChuNoiBo || []).concat({ thoiGian: new Date().toISOString(), nguoi: QT.nguoi().hoTen, noiDung: nd })
        capNhat(o)
        veChiTiet()
        QT.thongBao("Đã lưu ghi chú")
    })

    // ---------- 3. Các thao tác ----------
    $("#dhNut").on("click", "[data-act]", function () {
        const act = $(this).attr("data-act")
        const o = motDon()
        const $v = $("#dhHanhDong")
        if (act === "xacnhan") xacNhan(o)
        if (act === "giao") {
            $v.html(`<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>Thông tin vận chuyển</h6><div class="row g-2">
                <div class="col-md-4"><label class="form-label">Đơn vị vận chuyển *</label><select class="form-select" id="vcDonVi"><option value="">Chọn...</option>${DON_VI_VC.map(function (d) { return "<option>" + d + "</option>" }).join("")}</select></div>
                <div class="col-md-4"><label class="form-label">Mã vận đơn *</label><input class="form-control" id="vcMa"></div>
                <div class="col-md-4"><label class="form-label">Ngày giao dự kiến *</label><input type="date" class="form-control" id="vcNgay"></div></div>
                <div class="qt-loi mt-2" id="hdLoi"></div>
                <div class="mt-2"><button class="btn btn-primary btn-sm" id="vcLuu">Lưu</button> <button class="btn btn-outline-secondary btn-sm" id="hdBo">Hủy</button></div></div>`)
        }
        if (act === "dagiao") {
            $v.html(`<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>Cập nhật kết quả giao hàng</h6><div class="row g-2">
                <div class="col-md-5"><label class="form-label">Kết quả</label><input class="form-control" value="Đã giao" disabled></div>
                <div class="col-md-5"><label class="form-label">Ngày giao thực tế *</label><input type="date" class="form-control" id="dgNgay" value="${new Date().toISOString().slice(0, 10)}"></div></div>
                <p class="small text-secondary mt-2 mb-0">Giao không thành công, khách từ chối nhận: hãy chọn "Hủy đơn".</p>
                <div class="qt-loi mt-2" id="hdLoi"></div>
                <div class="mt-2"><button class="btn btn-primary btn-sm" id="dgLuu">Lưu</button> <button class="btn btn-outline-secondary btn-sm" id="hdBo">Hủy</button></div></div>`)
        }
        if (act === "huy") {
            $v.html(`<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>Hủy đơn hàng</h6>
                <label class="form-label">Lý do hủy *</label><textarea class="form-control" id="huyLyDo" rows="2"></textarea>
                <div class="qt-loi mt-2" id="hdLoi"></div>
                <div class="mt-2"><button class="btn btn-primary btn-sm" id="huyLuu">Xác nhận hủy</button> <button class="btn btn-outline-secondary btn-sm" id="hdBo">Quay lại</button></div></div>`)
        }
    })
    $("#dhNoiDung").on("click", "#hdBo", function () { $("#dhHanhDong").html("") })

    // UCQLDH02: xác nhận đơn
    function xacNhan(o) {
        o.trangThai = "Đã xác nhận"
        QT.ghiLichSu(o, "Đã xác nhận", "Xác nhận đơn hàng")
        capNhat(o)
        QT.thongBao("Xác nhận đơn hàng thành công")
        veChiTiet(); ve()
    }

    // UCQLDH03: giao cho đơn vị vận chuyển
    $("#dhNoiDung").on("click", "#vcLuu", function () {
        const donVi = $("#vcDonVi").val(), ma = $("#vcMa").val().trim(), ngay = $("#vcNgay").val()
        if (donVi === "" || ma === "" || ngay === "") { $("#hdLoi").text("Vui lòng chọn đơn vị vận chuyển, nhập mã vận đơn và ngày giao dự kiến."); return }       // 7a
        const o = motDon()
        o.vanChuyen = { donVi: donVi, maVanDon: ma, ngayDuKien: ngay }
        o.trangThai = "Đang giao"
        QT.ghiLichSu(o, "Đang giao", donVi + " - mã vận đơn " + ma)
        capNhat(o)
        QT.thongBao("Đã chuyển đơn cho đơn vị vận chuyển")
        veChiTiet(); ve()
    })

    // UCQLDH04: đã giao thành công
    $("#dhNoiDung").on("click", "#dgLuu", function () {
        const ngay = $("#dgNgay").val()
        if (ngay === "") { $("#hdLoi").text("Vui lòng nhập ngày giao thực tế."); return }
        const o = motDon()
        o.trangThai = "Đã giao"
        o.ngayGiao = ngay + "T12:00:00.000Z"          // đổi hàng dựa vào ngày này để tính hạn 7 ngày
        let ghiChu = "Giao hàng thành công ngày " + ngay
        if (o.phuongThuc !== "VNPay") { o.thanhToan = "Đã thanh toán"; ghiChu += "; đã thu tiền COD" }     // POST-2
        const diem = QT.congDiemDon(o)             // cộng điểm thành viên nếu đơn có SĐT thành viên và thẻ tồn tại
        if (diem) ghiChu += "; " + diem
        QT.ghiLichSu(o, "Đã giao", ghiChu)
        capNhat(o)
        QT.thongBao("Cập nhật trạng thái thành công" + (diem ? ". " + diem : ""))
        veChiTiet(); ve()
    })

    // UCQLDH05: hủy đơn, hoàn tồn kho
    $("#dhNoiDung").on("click", "#huyLuu", function () {
        const lyDo = $("#huyLyDo").val().trim()
        if (lyDo === "") { $("#hdLoi").text("Vui lòng nhập lý do hủy."); return }
        const o = motDon()
        if (["Chờ xác nhận", "Đã xác nhận", "Đang giao"].indexOf(o.trangThai) === -1) { $("#hdLoi").text("Đơn hàng đã giao hoặc đã hủy, không thể hủy."); return }        // 1a
        o.trangThai = "Đã hủy"
        o.lyDoHuy = lyDo
        QT.ghiLichSu(o, "Đã hủy", lyDo)
        hoanTonKho(o)
        capNhat(o)
        QT.thongBao("Hủy đơn hàng thành công")
        veChiTiet(); ve()
    })
    // Hoàn lại tồn kho các biến thể trong đơn (chỉ phần đã trừ lúc đặt hàng, và chỉ hoàn một lần)
    function hoanTonKho(o) {
        if (!o.tonDaTru || o.tonDaTru.length === 0) return
        const sp = QT.get("products", []), log = QT.get("inventoryLog", [])
        o.tonDaTru.forEach(function (x, i) {
            const p = sp.find(function (s) { return s.id === x.idSP })
            const bt = p && p.bienThe.find(function (b) { return b.id === x.idBT })
            if (!bt) return
            log.push({ id: "LS" + Date.now() + i, idSP: p.id, idBT: bt.id, tenSP: p.ten, sku: bt.sku, tonTruoc: bt.tonKho, soLuongDoi: x.sl, tonSau: bt.tonKho + x.sl,
                lyDo: "Hoàn tồn - hủy đơn " + o.maDon, nguoi: QT.nguoi().hoTen, thoiGian: new Date().toISOString() })
            bt.tonKho += x.sl
        })
        o.tonDaTru = []
        QT.set("products", sp)
        QT.set("inventoryLog", log)
    }

    ve()
})
