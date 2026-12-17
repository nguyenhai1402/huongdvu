// ===== qt-noidung.js - Quản lý nội dung: bài viết blog (UCQLND01 đến 04) và banner, trang chính sách (UCQLND05) =====
// Dữ liệu: posts (bài viết, web khách đọc ở blog.html), contentPages (banner trang chủ và trang chính sách ở chinhsach.html).

$(function () {
    if (!QT.batDau({ trang: "noidung", tieuDe: "Quản lý nội dung", vaiTro: ["admin"] })) return

    const moiTrang = 10
    let trang = 1
    let idBV = ""            // bài viết đang sửa
    let idTR = ""            // banner/trang đang sửa
    const modalBV = new bootstrap.Modal("#modalBV"), modalXem = new bootstrap.Modal("#modalBVXem"), modalTR = new bootstrap.Modal("#modalTR")

    // Chuyển giữa hai tab
    $("#ndTab").on("click", "[data-tab]", function (e) {
        e.preventDefault()
        $("#ndTab .nav-link").removeClass("active"); $(this).addClass("active")
        $("#tabBV").toggle($(this).attr("data-tab") === "bv"); $("#tabTR").toggle($(this).attr("data-tab") === "tr")
    })

    // ================= BÀI VIẾT =================
    function layBV() { return QT.get("posts", []) }
    function nhanBV(tt) { return '<span class="tt ' + { "Đang đăng": "tt-1", "Nháp": "tt-3", "Đã gỡ": "tt-4" }[tt] + '">' + tt + "</span>" }

    function locBV() {
        const tk = $("#bvTim").val().trim().toLowerCase(), cm = $("#bvLocCM").val(), tt = $("#bvLocTT").val()
        return layBV().filter(function (b) {
            return (!tk || b.tieuDe.toLowerCase().indexOf(tk) !== -1) && (!cm || b.chuyenMuc === cm) && (!tt || b.trangThai === tt)
        }).sort(function (a, b) { return new Date(b.ngayDang) - new Date(a.ngayDang) })
    }
    function veBV() {
        const ds = locBV()
        const tongTrang = Math.max(1, Math.ceil(ds.length / moiTrang))
        if (trang > tongTrang) trang = tongTrang
        const batDau = (trang - 1) * moiTrang
        if (ds.length === 0) {
            $("#bvBang").html('<tr><td colspan="6" class="text-center text-secondary py-4">Không tìm thấy bài viết</td></tr>')       // 3a
        } else {
            let h = ""
            $.each(ds.slice(batDau, batDau + moiTrang), function (i, b) {
                const dang = b.trangThai === "Đang đăng"
                h += `<tr><td class="d-none d-md-table-cell">${QT.html(b.id)}</td><td><strong>${QT.html(b.tieuDe.length > 70 ? b.tieuDe.slice(0, 70) + "..." : b.tieuDe)}</strong></td>
                    <td class="d-none d-sm-table-cell">${QT.html(b.chuyenMuc)}</td><td class="d-none d-lg-table-cell small">${new Date(b.ngayDang).toLocaleDateString("vi-VN")}</td><td>${nhanBV(b.trangThai)}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-secondary" data-act="xem" data-id="${b.id}" title="Xem"><i class="fa-solid fa-eye"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="sua" data-id="${b.id}" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-sm btn-outline-secondary" data-act="dang" data-id="${b.id}" title="${dang ? "Gỡ bài" : "Đăng bài"}"><i class="fa-solid ${dang ? "fa-toggle-on" : "fa-toggle-off"}"></i></button>
                        <button class="btn btn-sm btn-outline-primary" data-act="xoa" data-id="${b.id}" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                    </td></tr>`
            })
            $("#bvBang").html(h)
        }
        $("#bvTong").text("Tổng " + ds.length + " bài viết")
        $("#bvTrang").html(QT.phanTrangHtml(tongTrang, trang))
    }
    $("#bvTim").on("input", function () { trang = 1; veBV() })
    $("#bvLocCM, #bvLocTT").on("change", function () { trang = 1; veBV() })
    $("#bvTrang").on("click", "[data-trang]", function (e) { e.preventDefault(); trang = Number($(this).attr("data-trang")); veBV() })
    $("#bvBang").on("click", "[data-act]", function () {
        const id = $(this).attr("data-id"), act = $(this).attr("data-act")
        if (act === "xem") xemBV(id)
        if (act === "sua") moFormBV(id)
        if (act === "dang") doiTrangThaiBV(id)
        if (act === "xoa") xoaBV(id)
    })

    function xemBV(id) {
        const b = layBV().find(function (x) { return x.id === id })
        $("#bvXemTieuDe").text(b.tieuDe)
        $("#bvXemND").html(`<p class="text-secondary small">${QT.html(b.chuyenMuc)} - ${QT.ngayGio(b.ngayDang)} - ${nhanBV(b.trangThai)}</p><p><em>${QT.html(b.moDau)}</em></p><hr>${b.noiDung}`)
        modalXem.show()
    }

    // Văn bản thường -> HTML (đoạn cách nhau bằng dòng trống). Nếu đã là HTML thì giữ nguyên
    function thanhHtml(vb) {
        if (/<[a-z][\s\S]*>/i.test(vb)) return vb
        const doan = vb.split(/\n\s*\n/).filter(function (d) { return d.trim() !== "" }).map(function (d) { return '<p class="subtext">' + QT.html(d.trim()).replace(/\n/g, "<br>") + "</p>" })
        return '<div class="phan-hai">' + doan.join("") + "</div>"
    }
    function moFormBV(id) {
        idBV = id || ""
        $("#bvLoi").text("")
        if (id) {
            const b = layBV().find(function (x) { return x.id === id })
            $("#bvTieuDe").text("Sửa bài viết")
            $("#bvTen").val(b.tieuDe); $("#bvCM").val(b.chuyenMuc); $("#bvAnh").val(b.anh); $("#bvTT").val(b.trangThai); $("#bvMoDau").val(b.moDau); $("#bvND").val(b.noiDung)
        } else {
            $("#bvTieuDe").text("Thêm bài viết")
            $("#bvTen, #bvAnh, #bvMoDau, #bvND").val(""); $("#bvCM").val("Xu hướng"); $("#bvTT").val("Nháp")
        }
        modalBV.show()
    }
    $("#bvThem").on("click", function () { moFormBV("") })

    $("#bvLuu").on("click", function () {
        const ten = $("#bvTen").val().trim(), cm = $("#bvCM").val(), nd = $("#bvND").val().trim()
        const ds = layBV()
        let loi = ""
        if (ten === "" || nd === "") loi = "Vui lòng nhập tiêu đề và nội dung bài viết."
        else if (ds.some(function (b) { return b.id !== idBV && b.tieuDe.toLowerCase() === ten.toLowerCase() })) loi = "Đã có bài viết cùng tiêu đề."
        if (loi) { $("#bvLoi").text(loi); return }

        const anh = $("#bvAnh").val().trim() || "img/img_blog/blog-2.1.webp"
        let moDau = $("#bvMoDau").val().trim()
        if (moDau === "") moDau = nd.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160) + "..."
        const tt = $("#bvTT").val()
        if (idBV === "") {
            const so = ds.reduce(function (m, b) { return Math.max(m, parseInt(b.id.replace(/\D/g, "")) || 0) }, 0) + 1
            ds.push({ id: "BV" + String(so).padStart(2, "0"), tieuDe: ten, chuyenMuc: cm, ngayDang: new Date().toISOString(), moDau: moDau, anh: anh, noiDung: thanhHtml(nd), trangThai: tt })
            QT.thongBao(tt === "Đang đăng" ? "Đã đăng bài viết" : "Đã lưu bài viết")
        } else {
            const b = ds.find(function (x) { return x.id === idBV })
            if (tt === "Đang đăng" && b.trangThai !== "Đang đăng") b.ngayDang = new Date().toISOString()       // đăng lần đầu / đăng lại: cập nhật thời gian đăng
            $.extend(b, { tieuDe: ten, chuyenMuc: cm, anh: anh, moDau: moDau, noiDung: thanhHtml(nd), trangThai: tt })
            QT.thongBao("Cập nhật bài viết thành công")
        }
        QT.set("posts", ds)
        modalBV.hide()
        veBV()
    })

    // Đăng hoặc gỡ bài
    function doiTrangThaiBV(id) {
        const ds = layBV()
        const b = ds.find(function (x) { return x.id === id })
        const dang = b.trangThai === "Đang đăng"
        QT.xacNhan((dang ? "Gỡ" : "Đăng") + " bài viết <strong>" + QT.html(b.tieuDe) + "</strong>?" + (dang ? "<br>Khách hàng sẽ không còn thấy bài này." : ""), function () {
            if (!dang) b.ngayDang = new Date().toISOString()
            b.trangThai = dang ? "Đã gỡ" : "Đang đăng"
            QT.set("posts", ds)
            QT.thongBao(dang ? "Đã gỡ bài viết" : "Đã đăng bài viết")
            veBV()
        })
    }
    function xoaBV(id) {
        const ds = layBV()
        const b = ds.find(function (x) { return x.id === id })
        QT.xacNhan("Xóa bài viết <strong>" + QT.html(b.tieuDe) + "</strong>? Thao tác này không thể hoàn tác.", function () {
            QT.set("posts", ds.filter(function (x) { return x.id !== id }))
            QT.thongBao("Xóa bài viết thành công")
            veBV()
        }, "Xóa bài viết")
    }

    // ================= BANNER VÀ TRANG CHÍNH SÁCH =================
    function layTR() { return QT.get("contentPages", []) }
    function veTR() {
        const loai = $("#trLocLoai").val()
        const ds = layTR().filter(function (x) { return !loai || x.loai === loai })
        if (ds.length === 0) { $("#trBang").html('<tr><td colspan="5" class="text-center text-secondary py-4">Chưa có nội dung nào</td></tr>'); return }
        let h = ""
        $.each(ds, function (i, x) {
            const hien = x.trangThai === "Hiển thị"
            h += `<tr><td><strong>${QT.html(x.tieuDe)}</strong></td><td class="d-none d-sm-table-cell">${QT.html(x.loai)}</td>
                <td class="d-none d-md-table-cell small">${x.loai === "Banner" ? QT.html(x.anh) : "chinhsach.html?p=" + QT.html(x.duongDan)}</td>
                <td><span class="tt ${hien ? "tt-1" : "tt-4"}">${x.trangThai}</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary" data-act="sua" data-id="${x.id}" title="Sửa"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-sm btn-outline-secondary" data-act="an" data-id="${x.id}" title="${hien ? "Ẩn" : "Hiển thị"}"><i class="fa-solid ${hien ? "fa-toggle-on" : "fa-toggle-off"}"></i></button>
                    <button class="btn btn-sm btn-outline-primary" data-act="xoa" data-id="${x.id}" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                </td></tr>`
        })
        $("#trBang").html(h)
    }
    $("#trLocLoai").on("change", veTR)
    $("#trBang").on("click", "[data-act]", function () {
        const id = $(this).attr("data-id"), act = $(this).attr("data-act")
        const ds = layTR(), x = ds.find(function (y) { return y.id === id })
        if (act === "sua") moFormTR(id)
        if (act === "an") { x.trangThai = x.trangThai === "Hiển thị" ? "Ẩn" : "Hiển thị"; QT.set("contentPages", ds); QT.thongBao("Đã cập nhật hiển thị"); veTR() }
        if (act === "xoa") QT.xacNhan("Xóa <strong>" + QT.html(x.tieuDe) + "</strong>?", function () { QT.set("contentPages", ds.filter(function (y) { return y.id !== id })); QT.thongBao("Xóa thành công"); veTR() }, "Xóa nội dung")
    })

    // Form đổi theo loại: banner cần ảnh + liên kết; trang chính sách cần đường dẫn + nội dung
    function doiLoaiTR() {
        const laBanner = $("#trLoai").val() === "Banner"
        $("#trKhungAnh").toggle(laBanner); $("#trKhungND").toggle(!laBanner)
        $("#trNhanDD").text(laBanner ? "Liên kết khi bấm vào banner (có thể để trống)" : "Đường dẫn trang * (chữ thường không dấu, gạch ngang)")
        $("#trGhiChuDD").text(laBanner ? "" : "Ví dụ: giao-hang. Trang xem ở chinhsach.html?p=giao-hang")
    }
    $("#trLoai").on("change", doiLoaiTR)
    function moFormTR(id) {
        idTR = id || ""
        $("#trLoi").text("")
        if (id) {
            const x = layTR().find(function (y) { return y.id === id })
            $("#trTieuDe").text("Sửa nội dung")
            $("#trLoai").val(x.loai).prop("disabled", true); $("#trTen").val(x.tieuDe); $("#trAnh").val(x.anh); $("#trDD").val(x.duongDan); $("#trND").val(x.noiDung); $("#trTT").val(x.trangThai)
        } else {
            $("#trTieuDe").text("Thêm nội dung")
            $("#trLoai").val("Banner").prop("disabled", false); $("#trTen, #trAnh, #trDD, #trND").val(""); $("#trTT").val("Hiển thị")
        }
        doiLoaiTR()
        modalTR.show()
    }
    $("#trThem").on("click", function () { moFormTR("") })

    $("#trLuu").on("click", function () {
        const loai = $("#trLoai").val(), ten = $("#trTen").val().trim(), anh = $("#trAnh").val().trim(), dd = $("#trDD").val().trim(), nd = $("#trND").val().trim()
        const ds = layTR()
        let loi = ""
        if (ten === "") loi = "Vui lòng nhập tiêu đề."
        else if (loai === "Banner" && anh === "") loi = "Vui lòng nhập đường dẫn ảnh banner."
        else if (loai === "Trang chính sách" && !/^[a-z0-9-]+$/.test(dd)) loi = "Đường dẫn trang chỉ gồm chữ thường không dấu, số và gạch ngang."
        else if (loai === "Trang chính sách" && ds.some(function (x) { return x.id !== idTR && x.loai === loai && x.duongDan === dd })) loi = "Đường dẫn \"" + dd + "\" đã được trang khác dùng."          // 6a
        else if (loai === "Trang chính sách" && nd === "") loi = "Vui lòng nhập nội dung trang."
        if (loi) { $("#trLoi").text(loi); return }

        const du = { loai: loai, tieuDe: ten, anh: loai === "Banner" ? anh : "", duongDan: dd, noiDung: loai === "Banner" ? "" : nd, trangThai: $("#trTT").val() }
        if (idTR === "") {
            const so = ds.reduce(function (m, x) { return Math.max(m, parseInt(x.id.replace(/\D/g, "")) || 0) }, 0) + 1
            ds.push($.extend({ id: "ND" + String(so).padStart(3, "0") }, du))
            QT.thongBao("Thêm thành công, nội dung sẽ hiển thị trên website")
        } else {
            $.extend(ds.find(function (x) { return x.id === idTR }), du)
            QT.thongBao("Cập nhật thành công, nội dung sẽ hiển thị trên website")
        }
        QT.set("contentPages", ds)
        modalTR.hide()
        veTR()
    })

    veBV()
    veTR()
})
