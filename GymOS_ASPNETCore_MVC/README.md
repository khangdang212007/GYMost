# GymOS – ASP.NET Core MVC

Dự án đã được chuyển từ Node.js/Express + Prisma sang **ASP.NET Core 8 MVC + C# + Entity Framework Core + PostgreSQL**. Giao diện HTML/CSS/JavaScript và phần Tập luyện cũ được giữ trong `wwwroot` để tiếp tục sử dụng, còn backend API được viết lại bằng MVC Controllers.

## 1. Yêu cầu
- .NET 8 SDK
- PostgreSQL 14+
- Visual Studio 2022 (workload ASP.NET and web development) hoặc VS Code

## 2. Cấu trúc
```
GymOS_ASPNETCore_MVC/
├── Controllers/       # Home, Auth, Members, Ops
├── Data/              # GymDbContext (EF Core)
├── Models/            # Entity classes
├── Services/          # JWT TokenService
├── Views/Home/        # Razor MVC view
├── wwwroot/           # CSS, JS và assets giao diện gốc
├── Program.cs
├── appsettings.json
└── GymOS.csproj
```

## 3. Cấu hình database
Mở `appsettings.json`, sửa `DefaultConnection` cho đúng tài khoản PostgreSQL và thay `Jwt:Secret` bằng chuỗi bí mật ngẫu nhiên dài ít nhất 32 ký tự.

Ví dụ:
```
Host=localhost;Port=5432;Database=gymos;Username=postgres;Password=mat_khau_cua_ban
```

## 4. Tạo database và chạy
Mở Terminal tại thư mục dự án:
```
dotnet restore
dotnet tool install --global dotnet-ef --version 8.0.11
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```
Mở URL được in trong Terminal (thường là `https://localhost:7xxx` hoặc `http://localhost:5xxx`).

## 5. API giữ prefix cũ
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/member/login`
- `POST /api/v1/auth/member/activate`
- `GET /api/v1/me`
- `GET/POST /api/v1/members`
- `GET /api/v1/members/{id}`
- `POST /api/v1/members/{id}/password`
- `GET/POST /api/v1/plans`
- `POST /api/v1/members/{id}/memberships`
- `GET/POST /api/v1/checkins`
- `GET/POST /api/v1/classes`
- `POST /api/v1/classes/{id}/bookings`
- `GET /health`

API dùng JWT Bearer như phiên bản Node. `gymId` lấy từ claim trong token, không lấy từ request body để tránh truy cập chéo dữ liệu giữa các phòng gym.

## 6. Lưu ý chuyển đổi
- Prisma schema đã được chuyển thành các entity EF Core và cấu hình quan hệ/index trong `GymDbContext`.
- Các API Auth, Members, Plans, Memberships, Check-ins, Classes và Bookings đã được viết lại.
- UI cũ được đặt trong `wwwroot`; trang `/` và `/admin` dùng MVC HomeController + Razor view.
- Nhật ký/giáo án tập luyện vẫn lưu localStorage như phiên bản nguồn; chưa đồng bộ dữ liệu tập luyện lên PostgreSQL.
- Đây là bản chuyển đổi nền tảng. Cần chạy migration và kiểm thử luồng đăng nhập, phân quyền, thanh toán và đặt lớp trên môi trường của bạn trước khi triển khai thật.
