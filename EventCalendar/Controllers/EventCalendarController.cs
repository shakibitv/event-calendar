using EventCalendar.Data;
using EventCalendar.Models;
using Microsoft.AspNetCore.Mvc;

namespace EventCalendar.Controllers
{
    public class EventCalendarController : Controller
    {
        private readonly AppDbContext _db;

        public EventCalendarController(AppDbContext db)
        {
            _db = db;
        }

        // PAGE
        public IActionResult Index()
        {
            return View();
        }

        // GET EVENTS
        [HttpGet]
        public IActionResult GetEvents()
        {
            var events = _db.Calendars.Select(e => new
            {
                id = e.Id,
                title = e.Title,
                start = e.StartDate,
                end = e.EndDate,
                className = e.ClassName
            }).ToList();

            return Json(events);
        }

        // CREATE
        [HttpPost]
        public IActionResult Create(Calendar model)
        {
            model.Id = Guid.NewGuid();
            model.StartDate = model.StartDate.ToLocalTime();

            _db.Calendars.Add(model);
            _db.SaveChanges();

            return Json(new
            {
                id = model.Id,
                title = model.Title,
                startDate = model.StartDate,
                className = model.ClassName
            });
        }

        // UPDATE
        [HttpPost]
        public IActionResult Update(Calendar model)
        {
            var ev = _db.Calendars.FirstOrDefault(x => x.Id == model.Id);
            if (ev == null) return Json(false);

            ev.Title = model.Title;
            ev.StartDate = model.StartDate.ToLocalTime();
            ev.EndDate = model.EndDate?.ToLocalTime();
            ev.ClassName = model.ClassName;

            _db.SaveChanges();
            return Json(true);
        }

        [HttpDelete]
        public IActionResult Delete(Guid id)
        {
            var ev = _db.Calendars.FirstOrDefault(x => x.Id == id);
            if (ev == null) return Json(false);

            _db.Calendars.Remove(ev);
            _db.SaveChanges();
            return Json(true);
        }
    }
}
