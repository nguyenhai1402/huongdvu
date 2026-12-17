// ===== qt-doihang.js - Quản lý đổi hàng (UCQLDOI01 đến 04, viết bằng jQuery + Bootstrap) =====
// Quy trình: Chờ duyệt -> Đã duyệt -> Đã nhận hàng -> Đã gửi hàng đổi (hoặc Từ chối).
// Dữ liệu: exchangeRequests (yêu cầu), doiHangLienHe (thông tin khách để lại ở web khách hàng).

$(function () {
    if (!QT.batDau({ trang: "doihang", tieuDe: "Quản lý đổi hàng", vaiTro: ["admin", "cskh"] })) return

    const moiTrang = 10
    const HAN_DOI = 7                       // chỉ đổi trong 7 ngày kể từ ngày nhận hàng
    let trang = 1
    let maDangXem = ""
    let donTao = null                       // đơn đang được dùng để tạo yêu cầu
    let idLienHe = ""                       // thông tin khách để lại đang được xử lý (nếu tạo từ tab 2)
    const modalTao = new bootstrap.Modal("#modalTao")
    const modalYC = new bootstrap.Modal("#modalYC")

    function layYC() { return QT.get("exchangeRequests", []) }
    function layDon(ma) { return QT.get("orders", []).find(function (o) { return o.maDon === ma }) }
    function motYC() { return layYC().find(function (y) { return y.maYC === maDangXem }) }
    function capNhat(y) {
        const ds = layYC()
        ds[ds.findIndex(function (x) { return x.maYC === y.maYC })] = y
        QT.set("exchangeRequests", ds)
    }
    function timSP(id) { return QT.get("products", []).find(function (s) { return s.id === id }) }

    // Kiểm tra điều kiện đổi hàng của một dòng hàng. Trả về danh sách kết quả {ok, noiDung}
    function kiemTraDieuKien(don, dong, bienTheMoi, boQuaYC) {
        const kq = []
        const ngay = don.ngayGiao || don.ngayDat
        const soNgay = (Date.now() - new Date(ngay).getTime()) / (24 * 3600 * 1000)
        const sp = timSP(dong.id)
        kq.push({ ok: don.trangThai === "Đã giao", noiDung: "Đơn hàng đã giao" })
        kq.push({ ok: soNgay <= HAN_DOI, noiDung: "Trong " + HAN_DOI + " ngày kể từ ngày nhận hàng (đã " + Math.floor(soNgay) + " ngày)" })
        const phuKien = /mũ|nón|cà vạt|mắt kính|thắt lưng|quần lót|bóp|ví/i.test(dong.ten)
        kq.push({ ok: !(sp ? sp.khongKM : phuKien), noiDung: "Không thuộc nhóm khuyến mãi, Special Price hoặc Phụ kiện" })
        const daDoi = layYC().some(function (y) { return y.maDon === don.maDon && y.trangThai !== "Từ chối" && y.maYC !== boQuaYC })
        kq.push({ ok: !daDoi, noiDung: "Hóa đơn chưa đổi lần nào" })
        if (bienTheMoi) kq.push({ ok: bienTheMoi.tonKho >= dong.soLuong, noiDung: "Biến thể đổi sang còn hàng (tồn " + bienTheMoi.tonKho + ")" })
        return kq
    }

    // ---------- 1. Danh sách yêu cầu (UCQLDOI01) ----------
    function danhSachLoc() {
        const tuKhoa = $("#ycTim").val().trim().toLowerCase()
        const tt = $("#ycLocTT").val(), tu = $("#ycTu").val(), den = $("#ycDen").val()
        return layYC().filter(function (y) {
            const ngay = y.ngayTao.slice(0, 10)
            if (tuKhoa && y.maYC.toLowerCase().indexOf(tuKhoa) === -1 && y.maDon.toLowerCase().indexOf(tuKhoa) === -1 && y.hoTen.toLowerCase().indexOf(tuKhoa) === -1) return false
            if (tt && y.trangThai !== tt) return false
            if (tu && ngay < tu) return false
            if (den && ngay > den) return false
            return true
        }).sort(function (a, b) { return new Date(b.ngayTao) - new Date(a.ngayTao) })
    }
    function ve() {
        const ds = danhSachLoc()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#ycBang").html('<tr><td colspan="6" class="text-center text-secondary py-4">Không tìm thấy yêu cầu đổi hàng</td></tr>')       // 4a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, y) {
                h += `<tr><td><strong>${y.maYC}</strong></td><td class="d-none d-md-table-cell small">${QT.ngayGio(y.ngayTao)}</td><td>${QT.html(y.maDon)}</td>
                    <td class="d-none d-sm-table-cell">${QT.html(y.hoTen)}</td><td>${QT.nhanDon(y.trangThai)}</td>
                    <td class="text-end"><button class="btn btn-sm btn-outline-primary" data-ma="${y.maYC}"><i class="fa-solid fa-eye"></i><span class="d-none d-md-inline"> Xem</span></button></td></tr>`
            })
            $("#ycBang").html(h)
        }
        $("#ycTong").text("Tổng " + ds.length + " yêu cầu")
        $("#ycTrang").html(QT.phanTrangHtml(tongTrang, trang))
        veLienHe()
    }
    $("#ycTim").on("input", function () { trang = 1; ve() })
    $("#ycLocTT, #ycTu, #ycDen").on("change", function () { trang = 1; ve() })
    $("#ycTrang").on("click", "[data-trang]", function (e) { e.preventDefault(); trang = Number($(this).attr("data-trang")); ve() })
    $("#ycBang").on("click", "[data-ma]", function () { maDangXem = $(this).attr("data-ma"); veChiTiet(); modalYC.show() })

    // Chuyển tab
    $("#dtTab").on("click", "[data-tab]", function (e) {
        e.preventDefault()
        $("#dtTab .nav-link").removeClass("active")
        $(this).addClass("active")
        $("#tabYC").toggle($(this).attr("data-tab") === "yc")
        $("#tabLH").toggle($(this).attr("data-tab") === "lh")
    })

    // ---------- 2. Thông tin khách để lại ----------
    function veLienHe() {
        const ds = QT.get("doiHangLienHe", []).slice().sort(function (a, b) { return new Date(b.ngayGui) - new Date(a.ngayGui) })
        const cho = ds.filter(function (x) { return x.trangThai === "Chờ CSKH liên hệ" }).length
        $("#dtDemLH").text(cho > 0 ? cho : "").toggle(cho > 0)
        if (ds.length === 0) { $("#lhBang").html('<tr><td colspan="6" class="text-center text-secondary py-4">Chưa có thông tin khách để lại</td></tr>'); return }
        let h = ""
        $.each(ds, function (i, x) {
            h += `<tr><td class="small">${QT.ngayGio(x.ngayGui)}</td><td>${QT.html(x.maDon)}</td><td>${QT.html(x.hoTen)}<br><small class="text-secondary">${QT.html(x.sdt)}</small></td>
                <td class="small">${QT.html(x.sanPham)}<br>Đổi sang: ${QT.html(x.doiSang)}<br><span class="text-secondary">${QT.html(x.lyDo)}</span></td>
                <td><span class="tt ${x.trangThai === "Chờ CSKH liên hệ" ? "tt-3" : "tt-5"}">${QT.html(x.trangThai)}</span></td>
                <td class="text-end">${x.trangThai === "Chờ CSKH liên hệ" ? '<button class="btn btn-sm btn-outline-primary" data-lh="' + x.id + '">Tạo yêu cầu</button>' : (x.maYC ? "<small>" + x.maYC + "</small>" : "")}</td></tr>`
        })
        $("#lhBang").html(h)
    }
    $("#lhBang").on("click", "[data-lh]", function () {
        const idLH = $(this).attr("data-lh")
        const x = QT.get("doiHangLienHe", []).find(function (l) { return l.id === idLH })
        moFormTao(x.maDon, x)
    })

    // ---------- 3. Tạo yêu cầu (UCQLDOI02) ----------
    function moFormTao(maDon, lienHe) {
        idLienHe = lienHe ? lienHe.id : ""
        donTao = null
        $("#taoMa").val(maDon || "")
        $("#taoDon").html(""); $("#taoLoi").text("")
        $("#taoLuu").prop("disabled", true)
        modalTao.show()
        if (maDon) $("#taoTim").click()
        if (lienHe) setTimeout(function () { $("#taoLyDo").val(lienHe.lyDo) }, 50)
    }
    $("#ycTao").on("click", function () { moFormTao("", null) })

    $("#taoTim").on("click", function () {
        $("#taoLoi").text("")
        const ma = $("#taoMa").val().trim()
        const don = layDon(ma)
        if (!don) { $("#taoDon").html(""); $("#taoLoi").text("Không tìm thấy đơn hàng có mã \"" + ma + "\"."); $("#taoLuu").prop("disabled", true); return }
        if (don.trangThai !== "Đã giao") { $("#taoDon").html(""); $("#taoLoi").text("Đơn hàng đang ở trạng thái \"" + don.trangThai + "\", chỉ đơn Đã giao mới được đổi hàng."); $("#taoLuu").prop("disabled", true); return }
        donTao = don
        let dong = ""
        $.each(don.sanPham, function (i, s) {
            dong += `<tr><td><input type="radio" name="taoDong" value="${i}" ${i === 0 ? "checked" : ""}></td><td>${QT.html(s.ten)}<br><small class="text-secondary">${QT.html(s.mau)} / ${QT.html(s.size)}</small></td><td class="text-end">${s.soLuong}</td></tr>`
        })
        $("#taoDon").html(`<p class="mb-1"><strong>${QT.html(don.nguoiNhan.hoTen)}</strong> - ${QT.html(don.nguoiNhan.sdt)} - đơn ${QT.html(don.maDon)} ${QT.nhanDon(don.trangThai)}</p>
            <div class="table-responsive"><table class="table table-sm align-middle"><thead><tr><th></th><th>Dòng hàng cần đổi</th><th class="text-end">SL</th></tr></thead><tbody>${dong}</tbody></table></div>
            <div class="row g-2"><div class="col-md-6"><label class="form-label">Đổi sang biến thể (cùng sản phẩm) *</label><select class="form-select" id="taoBienThe"></select></div>
            <div class="col-md-6"><label class="form-label">Lý do đổi hàng *</label><input type="text" class="form-control" id="taoLyDo"></div></div>`)
        napBienThe()
        $("#taoLuu").prop("disabled", false)
    })
    function dongDangChon() { return donTao.sanPham[Number($("input[name=taoDong]:checked").val())] }
    // Liệt kê biến thể của cùng sản phẩm (trừ biến thể đang có)
    function napBienThe() {
        const d = dongDangChon()
        const sp = timSP(d.id)
        if (!sp) { $("#taoBienThe").html('<option value="">(Không tìm thấy sản phẩm trong dữ liệu quản trị)</option>'); return }
        let h = '<option value="">Chọn biến thể...</option>'
        sp.bienThe.forEach(function (b) {
            if (b.mau.toLowerCase() === String(d.mau).toLowerCase() && b.size.toLowerCase() === String(d.size).toLowerCase()) return
            h += '<option value="' + b.id + '">' + QT.html(b.mau + " / " + b.size) + " (tồn " + b.tonKho + ")</option>"
        })
        $("#taoBienThe").html(h)
    }
    $("#taoDon").on("change", "input[name=taoDong]", napBienThe)

    $("#taoLuu").on("click", function () {
        const d = dongDangChon()
        const sp = timSP(d.id)
        const idBT = $("#taoBienThe").val(), lyDo = $("#taoLyDo").val().trim()
        // 6a: kiểm tra điều kiện đổi hàng trước (quá 7 ngày, khuyến mãi/Phụ kiện, đã đổi một lần)
        const loiDK = kiemTraDieuKien(donTao, d, null, "").filter(function (k) { return !k.ok })
        if (loiDK.length > 0) { $("#taoLoi").html(loiDK.map(function (k) { return "&bull; Không đạt: " + QT.html(k.noiDung) }).join("<br>")); return }
        if (!sp || idBT === "") { $("#taoLoi").text("Vui lòng chọn biến thể muốn đổi sang."); return }
        if (lyDo === "") { $("#taoLoi").text("Vui lòng nhập lý do đổi hàng."); return }
        // 6b: biến thể đổi sang phải còn đủ hàng
        const moi = sp.bienThe.find(function (b) { return b.id === idBT })
        if (moi.tonKho < d.soLuong) { $("#taoLoi").text("Biến thể " + moi.mau + " / " + moi.size + " không đủ hàng (tồn " + moi.tonKho + ", cần " + d.soLuong + ")."); return }
        const ds = layYC()
        const so = ds.reduce(function (m, y) { return Math.max(m, parseInt(y.maYC.replace(/\D/g, "")) || 0) }, 0) + 1
        const yc = { maYC: "YC" + String(so).padStart(3, "0"), ngayTao: new Date().toISOString(), maDon: donTao.maDon, emailKhach: donTao.emailKhach,
            hoTen: donTao.nguoiNhan.hoTen, sdt: donTao.nguoiNhan.sdt, idSP: sp.id, tenSP: d.ten, soLuong: d.soLuong,
            bienTheCu: { mau: d.mau, size: d.size }, bienTheMoi: { id: moi.id, mau: moi.mau, size: moi.size, sku: moi.sku },
            lyDo: lyDo, trangThai: "Chờ duyệt", maVanDon: "", lyDoTuChoi: "", ngayXuLy: "", lichSu: [] }
        QT.ghiLichSu(yc, "Chờ duyệt", "Tạo yêu cầu đổi hàng")
        ds.push(yc)
        QT.set("exchangeRequests", ds)
        if (idLienHe) {                          // đánh dấu thông tin khách để lại đã được xử lý
            const lh = QT.get("doiHangLienHe", [])
            const x = lh.find(function (l) { return l.id === idLienHe })
            if (x) { x.trangThai = "Đã tạo yêu cầu"; x.maYC = yc.maYC }
            QT.set("doiHangLienHe", lh)
        }
        modalTao.hide()
        QT.thongBao("Tạo yêu cầu thành công (" + yc.maYC + ")")
        ve()
    })

    // ---------- 4. Chi tiết, duyệt/từ chối, cập nhật tiến trình ----------
    function veChiTiet() {
        const y = motYC()
        const don = layDon(y.maDon)
        const sp = timSP(y.idSP)
        const moi = sp && sp.bienThe.find(function (b) { return b.id === y.bienTheMoi.id })
        const dong = don && don.sanPham.find(function (s) { return s.id === y.idSP && String(s.size).toLowerCase() === String(y.bienTheCu.size).toLowerCase() })
        let kt = ""
        if (don && dong) {
            kt = kiemTraDieuKien(don, dong, moi, y.maYC).map(function (k) {
                return '<li class="small" style="color:' + (k.ok ? "#333" : "var(--qt-chinh)") + '">' + (k.ok ? "&#10003; " : "&#10007; ") + QT.html(k.noiDung) + "</li>"
            }).join("")
        }
        let ls = ""
        $.each((y.lichSu || []).slice().reverse(), function (i, l) { ls += `<li class="small"><strong>${QT.html(l.trangThai)}</strong> - ${QT.ngayGio(l.thoiGian)} - ${QT.html(l.nguoi)}${l.ghiChu ? ": " + QT.html(l.ghiChu) : ""}</li>` })
        $("#ycTieuDe").html("Yêu cầu " + y.maYC + " &nbsp;" + QT.nhanDon(y.trangThai))
        $("#ycNoiDung").html(`
            <div class="row g-3">
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Đơn hàng gốc</h6>
                    <p class="mb-1">Mã đơn: <strong>${QT.html(y.maDon)}</strong></p>
                    <p class="mb-1">Khách: ${QT.html(y.hoTen)} - ${QT.html(y.sdt)}</p>
                    <p class="mb-1">Ngày nhận hàng: ${don ? QT.html((don.ngayGiao || don.ngayDat).slice(0, 10)) : "?"}</p>
                    <p class="mb-0">Ngày tạo yêu cầu: ${QT.ngayGio(y.ngayTao)}</p></div>
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Nội dung đổi</h6>
                    <p class="mb-1">${QT.html(y.tenSP)} (SL ${y.soLuong})</p>
                    <p class="mb-1">${QT.html(y.bienTheCu.mau)} / ${QT.html(y.bienTheCu.size)} &rarr; <strong>${QT.html(y.bienTheMoi.mau)} / ${QT.html(y.bienTheMoi.size)}</strong></p>
                    <p class="mb-1">Lý do: ${QT.html(y.lyDo)}</p>
                    ${y.maVanDon ? "<p class='mb-1'>Mã vận đơn hàng đổi: <strong>" + QT.html(y.maVanDon) + "</strong></p>" : ""}
                    ${y.lyDoTuChoi ? "<p class='mb-1'>Lý do từ chối: " + QT.html(y.lyDoTuChoi) + "</p>" : ""}
                    ${y.ngayXuLy ? "<p class='mb-0 small text-secondary'>Ngày xử lý: " + QT.ngayGio(y.ngayXuLy) + "</p>" : ""}</div>
            </div>
            <div class="row g-3 mt-1">
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Kết quả kiểm tra điều kiện</h6><ul class="list-unstyled mb-0">${kt || '<li class="small text-secondary">Không đối chiếu được đơn hàng gốc</li>'}</ul></div>
                <div class="col-md-6"><h6 style="color:var(--qt-dam)">Tiến trình</h6><ul class="ps-3 mb-0">${ls}</ul></div>
            </div>
            <div id="ycHanhDong" class="mt-3"></div>`)
        let nut = ""
        if (y.trangThai === "Chờ duyệt") nut += '<button class="btn btn-primary" data-act="duyet"><i class="fa-solid fa-check"></i> Duyệt</button><button class="btn btn-outline-primary" data-act="tuchoi"><i class="fa-solid fa-xmark"></i> Từ chối</button>'
        if (y.trangThai === "Đã duyệt") nut += '<button class="btn btn-primary" data-act="nhan"><i class="fa-solid fa-box-archive"></i> Đã nhận hàng</button>'
        if (y.trangThai === "Đã nhận hàng") nut += '<button class="btn btn-primary" data-act="gui"><i class="fa-solid fa-truck"></i> Đã gửi hàng đổi</button>'
        nut += '<button class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>'
        $("#ycNut").html(nut)
    }

    $("#ycNut").on("click", "[data-act]", function () {
        const act = $(this).attr("data-act")
        const y = motYC()
        const khung = (tieuDe, noi, nutLuu) => `<div class="border rounded p-3" style="background:var(--qt-nhat)"><h6>${tieuDe}</h6>${noi}<div class="qt-loi mt-2" id="hdLoi"></div><div class="mt-2"><button class="btn btn-primary btn-sm" id="${nutLuu}">Lưu</button> <button class="btn btn-outline-secondary btn-sm" id="hdBo">Quay lại</button></div></div>`
        if (act === "duyet") {           // UCQLDOI03
            const don = layDon(y.maDon), sp = timSP(y.idSP)
            const dong = don && don.sanPham.find(function (s) { return s.id === y.idSP })
            const loi = don && dong ? kiemTraDieuKien(don, dong, sp && sp.bienThe.find(function (b) { return b.id === y.bienTheMoi.id }), y.maYC).filter(function (k) { return !k.ok }) : []
            if (loi.length > 0) { $("#ycHanhDong").html(khung("Cảnh báo", "<p class='mb-0'>Yêu cầu không đủ điều kiện: " + loi.map(function (k) { return QT.html(k.noiDung) }).join("; ") + ". Nên chọn \"Từ chối\".</p>", "hdXN").replace('<button class="btn btn-primary btn-sm" id="hdXN">Lưu</button> ', "")); return }       // 2a
            y.trangThai = "Đã duyệt"; y.ngayXuLy = new Date().toISOString()
            QT.ghiLichSu(y, "Đã duyệt", "Duyệt yêu cầu đổi hàng")
            capNhat(y); QT.thongBao("Đã duyệt yêu cầu đổi hàng"); veChiTiet(); ve()
        }
        if (act === "tuchoi") $("#ycHanhDong").html(khung("Từ chối yêu cầu", '<label class="form-label">Lý do từ chối *</label><textarea class="form-control" id="tcLyDo" rows="2"></textarea>', "tcLuu"))
        if (act === "nhan") $("#ycHanhDong").html(khung("Xác nhận đã nhận hàng khách gửi về", '<label class="form-label">Tình trạng hàng nhận về</label><input class="form-control" id="nhanGhiChu" placeholder="Ví dụ: còn nguyên nhãn mác">', "nhanLuu"))
        if (act === "gui") $("#ycHanhDong").html(khung("Gửi hàng đổi cho khách", '<label class="form-label">Mã vận đơn hàng đổi *</label><input class="form-control" id="guiMa">', "guiLuu"))
    })
    $("#ycNoiDung").on("click", "#hdBo", function () { $("#ycHanhDong").html("") })

    $("#ycNoiDung").on("click", "#tcLuu", function () {
        const lyDo = $("#tcLyDo").val().trim()
        if (lyDo === "") { $("#hdLoi").text("Vui lòng nhập lý do từ chối."); return }
        const y = motYC()
        y.trangThai = "Từ chối"; y.lyDoTuChoi = lyDo; y.ngayXuLy = new Date().toISOString()
        QT.ghiLichSu(y, "Từ chối", lyDo)
        capNhat(y); QT.thongBao("Đã từ chối yêu cầu"); veChiTiet(); ve()
    })
    $("#ycNoiDung").on("click", "#nhanLuu", function () {
        const y = motYC()
        y.trangThai = "Đã nhận hàng"; y.ngayXuLy = new Date().toISOString()
        QT.ghiLichSu(y, "Đã nhận hàng", $("#nhanGhiChu").val().trim())
        capNhat(y); QT.thongBao("Đã cập nhật: đã nhận hàng"); veChiTiet(); ve()
    })
    // Gửi hàng đổi: tồn kho biến thể cũ +SL (hàng về kho), biến thể mới -SL (hàng gửi đi)
    $("#ycNoiDung").on("click", "#guiLuu", function () {
        const ma = $("#guiMa").val().trim()
        if (ma === "") { $("#hdLoi").text("Vui lòng nhập mã vận đơn hàng đổi."); return }        // 4a
        const y = motYC()
        const dsSP = QT.get("products", [])
        const sp = dsSP.find(function (s) { return s.id === y.idSP })
        const cu = sp && sp.bienThe.find(function (b) { return b.mau.toLowerCase() === y.bienTheCu.mau.toLowerCase() && b.size.toLowerCase() === y.bienTheCu.size.toLowerCase() })
        const moi = sp && sp.bienThe.find(function (b) { return b.id === y.bienTheMoi.id })
        if (!moi || moi.tonKho < y.soLuong) { $("#hdLoi").text("Biến thể đổi sang không đủ tồn kho (cần " + y.soLuong + ")."); return }
        const log = QT.get("inventoryLog", [])
        const ghi = function (bt, delta, lyDo, i) {
            log.push({ id: "LS" + Date.now() + i, idSP: sp.id, idBT: bt.id, tenSP: sp.ten, sku: bt.sku, tonTruoc: bt.tonKho, soLuongDoi: delta, tonSau: bt.tonKho + delta,
                lyDo: lyDo, nguoi: QT.nguoi().hoTen, thoiGian: new Date().toISOString() })
            bt.tonKho += delta
        }
        if (cu) ghi(cu, y.soLuong, "Đổi hàng " + y.maYC + " (nhận hàng về)", 0)
        ghi(moi, -y.soLuong, "Đổi hàng " + y.maYC + " (gửi hàng đổi)", 1)
        QT.set("products", dsSP); QT.set("inventoryLog", log)
        y.trangThai = "Đã gửi hàng đổi"; y.maVanDon = ma; y.ngayXuLy = new Date().toISOString()
        QT.ghiLichSu(y, "Đã gửi hàng đổi", "Mã vận đơn " + ma + "; đã điều chỉnh tồn kho 2 biến thể")
        capNhat(y); QT.thongBao("Đã gửi hàng đổi, tồn kho đã được điều chỉnh"); veChiTiet(); ve()
    })

    ve()
})
