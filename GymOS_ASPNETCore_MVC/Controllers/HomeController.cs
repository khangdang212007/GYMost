using Microsoft.AspNetCore.Mvc;
namespace GymOS.Controllers;
public class HomeController : Controller { public IActionResult Index()=>View(); public IActionResult Error()=>Content("Đã xảy ra lỗi trong ứng dụng GymOS."); }
