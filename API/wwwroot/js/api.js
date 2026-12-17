// Hàm gọi API dùng chung (nạp sau jQuery)
const API = {
    goi(method, url, data) {
        const token = location.pathname.startsWith("/admin/") ? sessionStorage.getItem("adminToken") : localStorage.getItem("token")
        return $.ajax({
            method: method,
            url: "/api/" + url,
            contentType: "application/json",
            data: data === undefined ? undefined : JSON.stringify(data),
            headers: token ? { Authorization: "Bearer " + token } : {}
        })
    },
    get(url) { return this.goi("GET", url) },
    post(url, data) { return this.goi("POST", url, data) },
    put(url, data) { return this.goi("PUT", url, data) },
    xoa(url) { return this.goi("DELETE", url) }
}
