using EventCalendar.Models;
using Microsoft.EntityFrameworkCore;

namespace EventCalendar.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Calendar> Calendars { get; set; }
    }
}
