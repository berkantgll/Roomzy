using Microsoft.AspNetCore.Mvc;

namespace RapidApi.Web.Controllers;

public class StayController : Controller
{
    [HttpGet]
    public IActionResult Results() => View();

    [HttpGet]
    public IActionResult Detail() => View();
}
