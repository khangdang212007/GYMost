using GymOS.Data; using GymOS.Models; using GymOS.Services; using Microsoft.AspNetCore.Mvc; using Microsoft.EntityFrameworkCore;
namespace GymOS.Controllers;
[ApiController, Route("api/v1/auth")]
public class AuthController(GymDbContext db, TokenService tokens) : ControllerBase {
 public record RegisterDto(string GymName,string Slug,string Name,string Email,string Password);
 public record LoginDto(string GymSlug,string Email,string Password);
 public record MemberLoginDto(string GymSlug,string Phone,string Password);
 public record ActivateDto(string GymSlug,string Phone,Guid QrCode,string Password);
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto x)
    {
        // 1. Kiểm tra dữ liệu đầu vào
        if (x == null ||
            string.IsNullOrWhiteSpace(x.GymName) ||
            string.IsNullOrWhiteSpace(x.Slug) ||
            string.IsNullOrWhiteSpace(x.Name) ||
            string.IsNullOrWhiteSpace(x.Email) ||
            string.IsNullOrWhiteSpace(x.Password))
        {
            return BadRequest(new
            {
                error = "Vui lòng nhập đầy đủ thông tin"
            });
        }
        // 2. Chuẩn hóa dữ liệu
        var gymName = x.GymName.Trim();
        var slug = x.Slug.Trim().ToLowerInvariant();
        var name = x.Name.Trim();
        var email = x.Email.Trim().ToLowerInvariant();
        var password = x.Password;

        // 3. Kiểm tra độ dài và định dạng
        if (gymName.Length < 2 ||
            name.Length < 2 ||
            password.Length < 8 ||
            !System.Text.RegularExpressions.Regex.IsMatch(
                slug, "^[a-z0-9-]{3,30}$"))
        {
            return BadRequest(new
            {
                error = "validation_error",
                message = "Tên phòng gym, tên Admin, mật khẩu hoặc slug không hợp lệ"
            });
        }
        // 4. Kiểm tra email
        if (!new System.ComponentModel.DataAnnotations.EmailAddressAttribute()
            .IsValid(email))
        {
            return BadRequest(new
            {
                error = "Email không hợp lệ"
            });
        }
        // 5. Kiểm tra slug đã tồn tại
        if (await db.Gyms.AnyAsync(g => g.Slug == slug))
        {
            return Conflict(new
            {
                error = "slug_taken",
                message = "Mã phòng gym đã tồn tại"
            });
        }
        // 6. Tạo phòng gym
        var gym = new Gym
        {
            Name = gymName,
            Slug = slug
        };
        // 7. Tạo tài khoản Admin
        var user = new User
        {
            GymId = gym.Id,
            Gym = gym,
            Email = email,
            Name = name,
            Role = "OWNER",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password)
        };
        // 8. Lưu database
        db.Gyms.Add(gym);
        db.Users.Add(user);
        await db.SaveChangesAsync();
        // 9. Trả về token
        return StatusCode(201, new
        {
            token = tokens.Create(user.Id, gym.Id, user.Role)
        });
    }
    [HttpPost("login")] public async Task<IActionResult> Login(LoginDto x){var gym=await db.Gyms.SingleOrDefaultAsync(g=>g.Slug==x.GymSlug);var u=gym==null?null:await db.Users.SingleOrDefaultAsync(u=>u.GymId==gym.Id&&u.Email==x.Email.ToLower());if(u==null||!BCrypt.Net.BCrypt.Verify(x.Password,u.PasswordHash))return Unauthorized(new{error="invalid_credentials"});return Ok(new{token=tokens.Create(u.Id,gym!.Id,u.Role)});}
 [HttpPost("member/login")] public async Task<IActionResult> MemberLogin(MemberLoginDto x){var phone=NormalizePhone(x.Phone);var gym=await db.Gyms.SingleOrDefaultAsync(g=>g.Slug==x.GymSlug);var m=gym==null?null:await db.Members.SingleOrDefaultAsync(m=>m.GymId==gym.Id&&m.Phone==phone);if(m?.PasswordHash==null||!BCrypt.Net.BCrypt.Verify(x.Password,m.PasswordHash))return Unauthorized(new{error="invalid_credentials"});return Ok(new{token=tokens.Create(m.Id,gym!.Id,"MEMBER",true)});}
 [HttpPost("member/activate")] public async Task<IActionResult> Activate(ActivateDto x){if(x.Password.Length<8)return BadRequest(new{error="validation_error"});var phone=NormalizePhone(x.Phone);var gym=await db.Gyms.SingleOrDefaultAsync(g=>g.Slug==x.GymSlug);var m=gym==null?null:await db.Members.SingleOrDefaultAsync(m=>m.GymId==gym.Id&&m.Phone==phone&&m.QrCode==x.QrCode);if(m==null)return Unauthorized(new{error="invalid_activation"});if(m.PasswordHash!=null)return Conflict(new{error="already_activated"});m.PasswordHash=BCrypt.Net.BCrypt.HashPassword(x.Password);await db.SaveChangesAsync();return Ok(new{token=tokens.Create(m.Id,gym!.Id,"MEMBER",true)});}
 public static string NormalizePhone(string s)=>System.Text.RegularExpressions.Regex.Replace(s,@"[\s.\-]","");
}