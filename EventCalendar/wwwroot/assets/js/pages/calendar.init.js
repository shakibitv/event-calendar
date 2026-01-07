!function ($) {
    "use strict";

    var CalendarApp = function () {
        this.$body = $("body")
        this.$modal = $('#event-modal'),
            this.$calendar = $('#calendar'),
            this.$formEvent = $("#form-event"),
            this.$btnNewEvent = $("#btn-new-event"),
            this.$btnDeleteEvent = $("#btn-delete-event"),
            this.$btnSaveEvent = $("#btn-save-event"),
            this.$modalTitle = $("#modal-title"),
            this.$startTime = $("#start-time");
        this.$endTime = $("#end-time");
        this.$selectedDateText = $("#selected-date-text");
        this.$selectedDate = null;
        this.$calendarObj = null,
            this.$selectedEvent = null,
            this.$newEventData = null
    };

    CalendarApp.prototype.updateFromDrag = function (event, revertFunc) {

        $.post('/EventCalendar/Update', {
            Id: event.id,
            Title: event.title,
            StartDate: event.start.toISOString(),
            EndDate: event.end ? event.end.toISOString() : null,
            ClassName: event.classNames[0]
        }).fail(function () {
            alert('Update failed');
            revertFunc(); // rollback
        });
    };

    /* on click on event */
    CalendarApp.prototype.onEventClick = function (info) {
        this.$formEvent[0].reset();
        this.$formEvent.removeClass("was-validated");

        this.$newEventData = null;
        this.$btnDeleteEvent.show();
        this.$modalTitle.text('Edit Event');
        this.$modal.show();
        this.$selectedEvent = info.event;
        $("#sakib").val(this.$selectedEvent.title);
        $("#event-category").val(this.$selectedEvent.classNames[0]);

        let start = info.event.start;
        let end = info.event.end;

        if (!end) {
            end = new Date(start.getTime() + 60 * 60 * 1000);
        }

        this.$selectedDate = start;

        // show date text
        this.$selectedDateText.text(
            "Date: " + start.toLocaleDateString('en-GB', {
                weekday: 'long',
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            })
        );

        // set start time
        this.$startTime.val(
            String(start.getHours()).padStart(2, '0') + ':' +
            String(start.getMinutes()).padStart(2, '0')
        );

        // set end time
        this.$endTime.val(
            String(end.getHours()).padStart(2, '0') + ':' +
            String(end.getMinutes()).padStart(2, '0')
        );
    },

        /* on select */
        CalendarApp.prototype.onSelect = function (info) {
            this.$formEvent[0].reset();
            this.$formEvent.removeClass("was-validated");

            this.$selectedEvent = null;
            this.$newEventData = info;
            this.$btnDeleteEvent.hide();
            this.$modalTitle.text('Add New Event');


            let viewType = this.$calendarObj.view.type;
            if (viewType === 'dayGridMonth') {

                this.$selectedDate = info.date;

                let d = info.date;
                this.$selectedDateText.text(
                    "Date: " + d.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                    })
                );
            } else {
                let start = info.date;
                let end = info.end;

                if (!end) {
                    end = new Date(start.getTime() + 60 * 60 * 1000);
                }

                this.$selectedDate = start;

                // show date
                this.$selectedDateText.text(
                    "Date: " + start.toLocaleDateString('en-GB', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                    })
                );

                // set times FROM SLOT
                this.$startTime.val(
                    String(start.getHours()).padStart(2, '0') + ':' +
                    String(start.getMinutes()).padStart(2, '0')
                );

                this.$endTime.val(
                    String(end.getHours()).padStart(2, '0') + ':' +
                    String(end.getMinutes()).padStart(2, '0')
                );
            }

            this.$modal.show();
            this.$calendarObj.unselect();
        },

        /* Initializing */
        CalendarApp.prototype.init = function () {

            this.$modal = new bootstrap.Modal(document.getElementById('event-modal'), {
                keyboard: false
            });

            /*  Initialize the calendar  */
            var today = new Date($.now());

            var Draggable = FullCalendar.Draggable;
            var externalEventContainerEl = document.getElementById('external-events');

            // init dragable
            new Draggable(externalEventContainerEl, {
                itemSelector: '.external-event',
                eventData: function (eventEl) {
                    return {
                        title: eventEl.innerText,
                        className: $(eventEl).data('class')
                    };
                }
            });


            var $this = this;

            // cal - init
            $this.$calendarObj = new FullCalendar.Calendar($this.$calendar[0], {
                slotDuration: '00:15:00', /* If we want to split day time each 15minutes */
                slotMinTime: '08:00:00',
                slotMaxTime: '19:00:00',
                themeSystem: 'bootstrap',
                bootstrapFontAwesome: false,
                buttonText: {
                    today: 'Today',
                    month: 'Month',
                    week: 'Week',
                    day: 'Day',
                    list: 'List',
                    prev: 'Prev',
                    next: 'Next'
                },
                timeZone: 'local',
                //initialView: 'dayGridMonth',
                handleWindowResize: true,
                height: $(window).height() - 200,
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
                },
                //initialEvents: defaultEvents,
                events: "EventCalendar/GetEvents",
                editable: true,
                droppable: true, // this allows things to be dropped onto the calendar !!!
                // dayMaxEventRows: false, // allow "more" link when too many events
                selectable: true,

                eventDrop: function (info) {
                    $this.updateFromDrag(info.event, info.revert);
                },

                eventResize: function (info) {
                    $this.updateFromDrag(info.event, info.revert);
                },

                dateClick: function (info) { $this.onSelect(info); },
                eventClick: function (info) { $this.onEventClick(info); }
            });

            $this.$calendarObj.render();

            // on new event button click
            $this.$btnNewEvent.on('click', function (e) {
                $this.onSelect({ date: new Date(), allDay: true });
            });

            $this.$formEvent.on('submit', function (e) {
                e.preventDefault();
                var form = $this.$formEvent[0];

                function buildDateTime(date, time) {
                    return (
                        date.getFullYear() + '-' +
                        String(date.getMonth() + 1).padStart(2, '0') + '-' +
                        String(date.getDate()).padStart(2, '0') +
                        'T' + time + ':00'
                    );
                }


                if (form.checkValidity()) {

                    let startDateTime = buildDateTime($this.$selectedDate, $this.$startTime.val());
                    let endDateTime = buildDateTime($this.$selectedDate, $this.$endTime.val());

                    if ($this.$selectedEvent) {
                        // UPDATE
                        $.post('/EventCalendar/Update', {
                            Id: $this.$selectedEvent.id,
                            Title: $("#sakib").val(),
                            StartDate: startDateTime,
                            EndDate: endDateTime,
                            ClassName: $("#event-category").val()
                        }, function () {
                            $this.$selectedEvent.setStart(startDateTime);
                            $this.$selectedEvent.setEnd(endDateTime);
                            $this.$selectedEvent.setProp('title', $("#sakib").val());
                            $this.$selectedEvent.setProp('classNames', [$("#event-category").val()]);
                            $this.$modal.hide();
                        });
                    } else {

                        $.post('/EventCalendar/Create', {
                            Title: $("#sakib").val(),
                            StartDate: startDateTime,
                            EndDate: endDateTime,
                            ClassName: $("#event-category").val()
                        }, function (res) {
                            $this.$calendarObj.addEvent({
                                id: res.id,
                                title: res.title,
                                start: res.startDate,
                                end: res.endDate,
                                className: res.className
                            });
                            $this.$modal.hide();
                        });
                    }

                } else {
                    e.stopPropagation();
                    form.classList.add('was-validated');
                }
            });

            // delete event
            $this.$btnDeleteEvent.on('click', function () {

                if (!$this.$selectedEvent) return;

                var eventId = $this.$selectedEvent.id;

                $.ajax({
                    url: '/EventCalendar/Delete?id=' + eventId,
                    type: 'DELETE',
                    success: function (res) {
                        if (res === true) {
                            $this.$selectedEvent.remove(); // UI remove
                            $this.$selectedEvent = null;
                            $this.$modal.hide();
                        } else {
                            alert('Delete failed');
                        }
                    },
                    error: function () {
                        alert('Server error');
                    }
                });
            });
        },

        //init CalendarApp
        $.CalendarApp = new CalendarApp, $.CalendarApp.Constructor = CalendarApp

}(window.jQuery),

    //initializing CalendarApp
    function ($) {
        "use strict";
        $.CalendarApp.init()
    }(window.jQuery);
