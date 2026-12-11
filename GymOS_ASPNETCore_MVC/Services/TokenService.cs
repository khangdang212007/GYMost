using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
namespace GymOS.Services;
public class TokenService(IConfiguration config) {
 public string Create(Guid uid, Guid gymId, string role, bool member=false) { var key=new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Secret"]!)); var creds=new SigningCredentials(key,SecurityAlgorithms.HmacSha256); var claims=new[]{new Claim("uid",uid.ToString()),new Claim("gymId",gymId.ToString()),new Claim("role",role),new Claim(ClaimTypes.Role,role)}; return new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken(claims:claims,expires:DateTime.UtcNow.Add(member?TimeSpan.FromDays(30):TimeSpan.FromHours(12)),signingCredentials:creds)); }
}
