# BanHang - Phần 1
1. Mở `Database/01_nen_tang.sql` bằng SSMS và bấm Execute.
2. Nếu SQL Server không phải `.\SQLEXPRESS`, sửa `Server=` trong `API/appsettings.json`.
3. Chép NỘI DUNG web vào `API/wwwroot` (index.html nằm ngay trong wwwroot; thư mục js gộp chung).
   Không chép `.git` và file báo cáo .docx, vì mọi file trong wwwroot đều tải được từ trình duyệt.
4. Tại thư mục chứa BanHang.sln: `dotnet run --project API`
5. Mở http://localhost:5000/api/he-thong/kiem-tra (thấy "BanHang" là đã nối được database),
   http://localhost:5000/swagger và http://localhost:5000/
