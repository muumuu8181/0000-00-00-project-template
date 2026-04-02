import ICAL from 'ical.js';

export const parseICS = (icsContent) => {
  try {
    const jcalData = ICAL.parse(icsContent);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents('vevent');

    return vevents.map(vevent => {
      const event = new ICAL.Event(vevent);
      return {
        id: event.uid,
        title: event.summary,
        start: event.startDate.toJSDate(),
        end: event.endDate ? event.endDate.toJSDate() : null,
        allDay: event.startDate.isDate,
        extendedProps: {
            description: event.description
        }
      };
    });
  } catch (error) {
    console.error("Error parsing ICS:", error);
    return [];
  }
};

export const generateICS = (events) => {
  let icsContent = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//My Calendar App//EN\r\n";

  events.forEach(event => {
    icsContent += "BEGIN:VEVENT\r\n";
    icsContent += `UID:${event.id}\r\n`;
    icsContent += `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z\r\n`;

    const formatDate = (date, isAllDay) => {
        if (!date) return '';
        const d = new Date(date);
        // Basic ISO conversion without timezone adjustment (using UTC)
        const iso = d.toISOString().replace(/[-:]/g, '').split('.')[0];
        return isAllDay ? iso.substring(0, 8) : iso + 'Z';
    };

    if (event.start) {
        const startStr = formatDate(event.start, event.allDay);
        icsContent += `DTSTART${event.allDay ? ';VALUE=DATE' : ''}:${startStr}\r\n`;
    }

    if (event.end) {
        const endStr = formatDate(event.end, event.allDay);
        icsContent += `DTEND${event.allDay ? ';VALUE=DATE' : ''}:${endStr}\r\n`;
    }

    icsContent += `SUMMARY:${event.title}\r\n`;

    if (event.extendedProps?.description) {
        icsContent += `DESCRIPTION:${event.extendedProps.description}\r\n`;
    }

    icsContent += "END:VEVENT\r\n";
  });

  icsContent += "END:VCALENDAR";
  return icsContent;
};
