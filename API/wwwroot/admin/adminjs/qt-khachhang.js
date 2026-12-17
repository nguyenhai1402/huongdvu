// ===== qt-khachhang.js - Quản lý khách hàng (UCQLKH01 đến 03, viết bằng jQuery + Bootstrap) =====
// Dữ liệu: accounts (tài khoản khách, do web khách hàng tạo), memberCards (thẻ thành viên), orders (đơn hàng của khách).

$(function () {
    if (!QT.batDau({ trang: "khachhang", tieuDe: "Quản lý khách hàng", vaiTro: ["admin", "cskh"] })) return

    const moiTrang = 10
    let trang = 1
    let emailDangXem = ""
    const modalKH = new bootstrap.Modal("#modalKH")

    function layKH() { return QT.get("accounts", []) }
    function motKH() { return layKH().find(function (a) { return a.email === emailDangXem }) }
    function capNhatKH(a) {
        const ds = layKH()
        ds[ds.findIndex(function (x) { return x.email === a.email })] = a
        QT.set("accounts", ds)
        // đang đăng nhập ở web khách thì cập nhật luôn bản sao đăng nhập
        const dn = QT.get("loggedInUser", null)
        if (dn && dn.email === a.email) QT.set("loggedInUser", a)
    }
    function maKH(a, i) { return a.id || ("KH" + String(i + 1).padStart(3, "0")) }
    function theCua(a) { return a.sdt ? QT.timThe(a.sdt) : null }
    function donCua(a) { return QT.get("orders", []).filter(function (o) { return o.emailKhach === a.email }).sort(function (x, y) { return new Date(y.ngayDat) - new Date(x.ngayDat) }) }

    // ---------- 1. Danh sách + tìm kiếm + lọc (UCQLKH01) ----------
    function danhSachLoc() {
        const tuKhoa = $("#khTim").val().trim().toLowerCase()
        const tt = $("#khLocTT").val(), hang = $("#khLocHang").val()
        return layKH().map(function (a, i) { return { a: a, ma: maKH(a, i) } }).filter(function (x) {
            const a = x.a, the = theCua(a)
            const ten = ((a.ho || "") + " " + (a.ten || "")).toLowerCase()
            if (tuKhoa && ten.indexOf(tuKhoa) === -1 && String(a.sdt || "").indexOf(tuKhoa) === -1 && a.email.toLowerCase().indexOf(tuKhoa) === -1) return false
            if (tt && (a.trangThai || "active") !== tt) return false
            if (hang === "none" && the) return false
            if (hang && hang !== "none" && (!the || the.hang !== hang)) return false
            return true
        })
    }
    function ve() {
        const ds = danhSachLoc()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#khBang").html('<tr><td colspan="8" class="text-center text-secondary py-4">Không tìm thấy khách hàng</td></tr>')       // 4a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, x) {
                const a = x.a, the = theCua(a), khoa = a.trangThai === "locked"
                h += `<tr><td class="d-none d-md-table-cell">${QT.html(x.ma)}</td><td><strong>${QT.html(((a.ho || "") + " " + (a.ten || "")).trim())}</strong></td>
                    <td class="d-none d-lg-table-cell">${QT.html(a.sdt || "")}</td><td class="d-none d-md-table-cell small">${QT.html(a.email)}</td>
                    <td class="d-none d-lg-table-cell small">${a.ngayTao ? new Date(a.ngayTao).toLocaleDateString("vi-VN") : "-"}</td>
                    <td><span class="tt ${khoa ? "tt-4" : "tt-1"}">${khoa ? "Bị khóa" : "Hoạt động"}</span></td>
                    <td>${the ? '<span class="tt tt-3">' + the.hang + "</span>" : '<span class="text-secondary small">Chưa có</span>'}</td>
                    <td class="text-end"><button class="btn btn-sm btn-outline-primary" data-email="${QT.html(a.email)}"><i class="fa-solid fa-eye"></i><span class="d-none d-md-inline"> Xem</span></button></td></tr>`
            })
            $("#khBang").html(h)
        }
        $("#khTong").text("Tổng " + ds.length + " khách hàng")
        $("#khTrang").html(QT.phanTrangHtml(tongTrang, trang))
    }
    $("#khTim").on("input", function () { trang = 1; ve() })
    $("#khLocTT, #khLocHang").on("change", function () { trang = 1; ve() })
    $("#khTrang").on("click", "[data-trang]", function (e) { e.preventDefault(); trang = Number($(this).attr("data-trang")); ve() })
    $("#khBang").on("click", "[data-email]", function () { emailDangXem = $(this).attr("data-email"); veChiTiet(); modalKH.show() })

    // ---------- 2. Chi tiết ----------
    function veChiTiet() {
        const a = motKH()
        const khoa = a.trangThai === "locked"
        const the = theCua(a)
        let dc = ""
        $.each(a.diaChi || [], function (i, d) { dc += `<li class="small">${QT.html(d.hoTen)} - ${QT.html(d.sdt)} - ${QT.html(d.diaChi)} ${d.macDinh ? '<span class="tt tt-3">Mặc định</span>' : ""}</li>` })
        let dh = ""
        $.each(donCua(a), function (i, o) { dh += `<tr><td>${QT.html(o.maDon)}</td><td class="small">${new Date(o.ngayDat).toLocaleDateString("vi-VN")}</td><td class="text-end">${QT.money(o.tongTien)}</td><td>${QT.nhanDon(o.trangThai)}</td></tr>` })
        let tv
        if (the) {
            let ls = ""
            $.each((the.lichSu || []).slice().reverse().slice(0, 5), function (i, l) { ls += `<li class="small">${QT.ngayGio(l.thoiGian)} - ${QT.html(l.nguoi)}: ${QT.html(l.noiDung)}</li>` })
            tv = `<table class="table table-sm mb-2"><tbody>
                <tr><th style="width:42%">Mã thẻ</th><td>${the.maThe}</td></tr><tr><th>Số điện thoại thẻ</th><td>${QT.html(the.sdt)}</td></tr>
                <tr><th>Hạng</th><td><span class="tt tt-3">${the.hang}</span></td></tr><tr><th>Điểm tích lũy</th><td>${the.diemTichLuy}</td></tr>
                <tr><th>Tổng chi tiêu</th><td>${QT.money(the.tongChiTieu)}</td></tr><tr><th>Ngày hết hạn</th><td>${QT.html(the.ngayHetHan)}</td></tr>
                <tr><th>Hóa đơn gần nhất</th><td>${the.ngayHoaDonGanNhat ? new Date(the.ngayHoaDonGanNhat).toLocaleDateString("vi-VN") : "Chưa có"}</td></tr></tbody></table>
                <ul class="ps-3 mb-0">${ls}</ul>`
        } else {
            tv = a.sdt ? '<p class="text-secondary mb-2">Khách chưa có thẻ thành viên.</p><button class="btn btn-outline-primary btn-sm" data-act="cap"><i class="fa-solid fa-id-card"></i> Cấp thẻ thành viên</button>'
                : '<p class="text-secondary mb-0">Khách chưa có số điện thoại nên không cấp thẻ được.</p>'
        }
        $("#khTieuDe").html(QT.html(((a.ho || "") + " " + (a.ten || "")).trim()) + " &nbsp;" + '<span class="tt ' + (khoa ? "tt-4" : "tt-1") + '">' + (khoa ? "Bị khóa" : "Hoạt động") + "</span>")
        $("#khNoiDung").html(`
            <div class="row g-3">
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Thông tin cá nhân</h6>
                    <p class="mb-1">Email: <strong>${QT.html(a.email)}</strong></p><p class="mb-1">Điện thoại: ${QT.html(a.sdt || "-")}</p>
                    <p class="mb-1">Giới tính: ${QT.html(a.gioiTinh || "-")} &nbsp; Ngày sinh: ${QT.html(a.ngaySinh || "-")}</p>
                    <p class="mb-1">Ngày đăng ký: ${a.ngayTao ? QT.ngayGio(a.ngayTao) : "-"}</p>
                    ${khoa && a.lyDoKhoa ? '<p class="qt-loi mb-1">Lý do khóa: ' + QT.html(a.lyDoKhoa) + "</p>" : ""}
                    <h6 class="mt-3" style="color:var(--qt-dam)">Sổ địa chỉ</h6><ul class="ps-3 mb-0">${dc || '<li class="small text-secondary">Chưa có địa chỉ</li>'}</ul></div>
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Thẻ thành viên</h6>${tv}</div>
            </div>
            <h6 class="mt-3" style="color:var(--qt-dam)">Đơn hàng đã đặt</h6>
            <div class="table-responsive"><table class="table table-sm mb-0"><thead><tr><th>Mã đơn</th><th>Ngày</th><th class="text-end">Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>${dh || '<tr><td colspan="4" class="text-secondary">Chưa có đơn hàng</td></tr>'}</tbody></table></div>
            <div id="khHanhDong" class="mt-3"></div>`)
        let nut = ""
        nut += khoa ? '<button class="btn btn-primary" data-act="khoa"><i class="fa-solid fa-lock-open"></i> Mở khóa</button>' : '<button class="btn btn-outline-primary" data-act="khoa"><i class="fa-solid fa-lock"></i> Khóa tài khoản</button>'
        if (the) nut += '<button class="btn btn-primary" data-act="diem"><i class="fa-solid fa-star"></i> Cập nhật điểm</button>'
        nut += '<button class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>'
        $("#khNut").html(nut)
    }

    // ---------- 3. Khóa / mở khóa (UCQLKH02) ----------
    $("#modalKH").on("click", "[data-act]", function () {
        const act = $(this).attr("data-act")
        const a = motKH()
        const the = theCua(a)
        const $v = $("#khHanhDong")
        const dongForm = '<div class="qt-loi mt-2" id="hdLoi"></div><div class="mt-2"><button class="btn btn-primary btn-sm" id="@@">Xác nhận</button> <button class="btn btn-outline-secondary btn-sm" id="hdBo">Hủy</button></div></div>'
        if (act === "khoa") {
            const dangKhoa = a.trangThai === "locked"
            $v.html('<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>' + (dangKhoa ? "Mở khóa tài khoản" : "Khóa tài khoản") + '</h6><label class="form-label">Lý do *</label><textarea class="form-control" id="khLyDo" rows="2"></textarea>' + dongForm.replace("@@", "khLuuKhoa"))
        }
        if (act === "cap") {
            // Cấp thẻ mới (hạng BRONZE, hết hạn sau 1 năm). Số thẻ lấy theo số điện thoại của khách.
            const ds = QT.get("memberCards", [])
            const so = ds.reduce(function (m, t) { return Math.max(m, parseInt(t.maThe.replace(/\D/g, "")) || 0) }, 0) + 1
            const het = new Date(); het.setFullYear(het.getFullYear() + 1)
            ds.push({ maThe: "TV" + String(so).padStart(5, "0"), sdt: a.sdt, hang: "BRONZE", diemTichLuy: 0, tongChiTieu: 0, ngayHetHan: het.toISOString().slice(0, 10), ngayHoaDonGanNhat: "", donDaTinh: [], lichSu: [{ thoiGian: new Date().toISOString(), nguoi: QT.nguoi().hoTen, noiDung: "Cấp thẻ thành viên" }] })
            QT.set("memberCards", ds)
            QT.thongBao("Đã cấp thẻ thành viên")
            veChiTiet(); ve()
        }
        if (act === "diem") {          // UCQLKH03
            let opts = ""
            donCua(a).filter(function (o) { return o.trangThai === "Đã giao" && (the.donDaTinh || []).indexOf(o.maDon) === -1 }).forEach(function (o) {
                opts += '<option value="' + o.maDon + '">' + o.maDon + " - " + QT.money(o.tamTinh) + " (+" + Math.floor(o.tamTinh / 10000) + " điểm)</option>"
            })
            $v.html(`<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>Cập nhật điểm thẻ ${the.maThe}</h6>
                <div class="form-check"><input class="form-check-input" type="radio" name="diemKieu" id="dK1" value="don" ${opts ? "checked" : "disabled"}><label class="form-check-label" for="dK1">Tính điểm từ đơn đã giao (1 điểm cho mỗi 10.000đ)</label></div>
                <select class="form-select form-select-sm mb-2 mt-1" id="diemDon" ${opts ? "" : "disabled"}>${opts || "<option>Không có đơn đã giao chưa tính điểm</option>"}</select>
                <div class="form-check"><input class="form-check-input" type="radio" name="diemKieu" id="dK2" value="tay" ${opts ? "" : "checked"}><label class="form-check-label" for="dK2">Điều chỉnh thủ công</label></div>
                <div class="row g-2 mt-1"><div class="col-5"><input type="number" class="form-control form-control-sm" id="diemSo" placeholder="Số điểm (+ hoặc -)"></div><div class="col-7"><input class="form-control form-control-sm" id="diemLyDo" placeholder="Lý do *"></div></div>` + dongForm.replace("@@", "khLuuDiem"))
        }
    })
    $("#khNoiDung").on("click", "#hdBo", function () { $("#khHanhDong").html("") })

    $("#khNoiDung").on("click", "#khLuuKhoa", function () {
        const lyDo = $("#khLyDo").val().trim()
        if (lyDo === "") { $("#hdLoi").text("Vui lòng nhập lý do."); return }
        const a = motKH()
        const khoa = a.trangThai !== "locked"
        a.trangThai = khoa ? "locked" : "active"
        a.lyDoKhoa = khoa ? lyDo : ""
        a.lichSuTaiKhoan = (a.lichSuTaiKhoan || []).concat({ thoiGian: new Date().toISOString(), nguoi: QT.nguoi().hoTen, hanhDong: khoa ? "Khóa" : "Mở khóa", lyDo: lyDo })
        capNhatKH(a)
        QT.thongBao(khoa ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản")
        veChiTiet(); ve()
    })

    $("#khNoiDung").on("click", "#khLuuDiem", function () {
        const a = motKH()
        const ds = QT.get("memberCards", [])
        const the = ds.find(function (t) { return t.sdt === a.sdt })
        if (!the) { $("#hdLoi").text("Không tìm thấy thẻ thành viên."); return }          // 3a
        const cu = the.hang
        let noiDung
        if ($("input[name=diemKieu]:checked").val() === "don") {
            const o = QT.get("orders", []).find(function (x) { return x.maDon === $("#diemDon").val() })
            const diem = Math.floor(o.tamTinh / 10000)
            the.diemTichLuy += diem
            the.tongChiTieu += Math.max(0, o.tamTinh - o.tienGiam)
            the.ngayHoaDonGanNhat = new Date().toISOString()
            the.donDaTinh = (the.donDaTinh || []).concat(o.maDon)
            noiDung = "Tính điểm đơn " + o.maDon + ": +" + diem + " điểm, chi tiêu +" + QT.money(Math.max(0, o.tamTinh - o.tienGiam))
        } else {
            const so = Number($("#diemSo").val()), lyDo = $("#diemLyDo").val().trim()
            if (!Number.isInteger(so) || so === 0 || lyDo === "") { $("#hdLoi").text("Nhập số điểm nguyên khác 0 và lý do điều chỉnh."); return }
            if (the.diemTichLuy + so < 0) { $("#hdLoi").text("Điểm sau điều chỉnh không được âm."); return }
            the.diemTichLuy += so
            noiDung = "Điều chỉnh " + (so > 0 ? "+" : "") + so + " điểm. Lý do: " + lyDo
        }
        the.hang = QT.xetHang(the)                           // tự động nâng hoặc hạ hạng
        if (the.hang !== cu) noiDung += ". Hạng " + cu + " -> " + the.hang
        the.lichSu = (the.lichSu || []).concat({ thoiGian: new Date().toISOString(), nguoi: QT.nguoi().hoTen, noiDung: noiDung })
        ds[ds.findIndex(function (t) { return t.maThe === the.maThe })] = the
        QT.set("memberCards", ds)
        QT.thongBao("Cập nhật điểm thành công")
        veChiTiet(); ve()
    })

    ve()
})
