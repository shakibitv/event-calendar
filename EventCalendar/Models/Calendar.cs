namespace EventCalendar.Models
{
    public class Calendar
    {
        public Guid Id { get; set; }
        public string Title { get; set; }
        public DateTimeOffset StartDate { get; set; }
        public DateTimeOffset? EndDate { get; set; }
        public string ClassName { get; set; }
    }
}
