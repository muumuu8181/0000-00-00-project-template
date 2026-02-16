import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import rrulePlugin from '@fullcalendar/rrule';
import googleCalendarPlugin from '@fullcalendar/google-calendar';
import EventModal from './EventModal';
import SettingsModal from './SettingsModal';
import { parseICS, generateICS } from '../utils/icalHandler';

const CalendarView = () => {
  const [localEvents, setLocalEvents] = useState([
    {
      id: '1',
      title: '初期イベント',
      start: new Date().toISOString(),
      allDay: true
    }
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Settings
  const [settings, setSettings] = useState({
    googleApiKey: '',
    googleCalendarId: '',
    timeZone: 'local'
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Reminder Logic
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      localEvents.forEach(event => {
        if (event.extendedProps?.reminder && event.start) {
          const eventTime = new Date(event.start).getTime();
          const reminderTime = eventTime - (event.extendedProps.reminder * 60000);

          if (reminderTime <= now.getTime() && reminderTime > now.getTime() - 60000) {
            if (Notification.permission === 'granted') {
              new Notification(`リマインダー: ${event.title}`, {
                body: `${event.title} の時間です`
              });
            } else if (Notification.permission !== 'denied') {
              Notification.requestPermission();
            }
          }
        }
      });
    };

    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [localEvents]);

  const handleDateClick = (arg) => {
    setSelectedEvent({
      start: arg.date,
      allDay: arg.allDay
    });
    setIsModalOpen(true);
  };

  const handleEventClick = (arg) => {
    // If it's a Google Calendar event, we might not be able to edit it fully
    // Check source or ID
    const isGcal = arg.event.source && arg.event.source.id === 'google-cal';
    // Actually FullCalendar Google events have specific props.
    // For now, let's treat all as editable but GCal saving won't work without API write access (which we don't have here).

    setSelectedEvent({
        id: arg.event.id,
        title: arg.event.title,
        start: arg.event.start,
        end: arg.event.end,
        allDay: arg.event.allDay,
        extendedProps: arg.event.extendedProps,
        rrule: arg.event._def.recurringDef ? { freq: 'weekly' } : null
    });
    setIsModalOpen(true);
  };

  const handleSaveEvent = (formData) => {
    const newEvent = {
      id: formData.id || String(Date.now()),
      title: formData.title,
      start: formData.start,
      end: formData.end,
      allDay: formData.allDay,
      extendedProps: {
        description: formData.description,
        reminder: formData.reminder
      }
    };

    if (formData.rruleFreq !== 'none') {
        newEvent.rrule = {
            freq: formData.rruleFreq,
            dtstart: formData.start
        };
    }

    if (formData.id && localEvents.some(e => e.id === formData.id)) {
      setLocalEvents(localEvents.map(e => e.id === formData.id ? newEvent : e));
    } else {
      setLocalEvents([...localEvents, newEvent]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteEvent = (id) => {
    setLocalEvents(localEvents.filter(e => e.id !== id));
    setIsModalOpen(false);
  };

  const handleImportICS = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;
        const parsedEvents = parseICS(content);
        setLocalEvents(prev => [...prev, ...parsedEvents]);
        alert(`${parsedEvents.length} 件の予定をインポートしました`);
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleExportICS = () => {
    // Basic export: only local events
    if (localEvents.length === 0) {
        alert('エクスポートする予定がありません');
        return;
    }
    const content = generateICS(localEvents);
    const blob = new Blob([content], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calendar.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Event Sources configuration
  const eventSources = [
      { events: localEvents, color: '#3788d8' } // Local events blue
  ];

  if (settings.googleApiKey && settings.googleCalendarId) {
      eventSources.push({
          googleCalendarId: settings.googleCalendarId,
          className: 'gcal-event',
          color: '#d8374d' // Google events red
      });
  }

  return (
    <div style={{ height: '100%', padding: '10px', position: 'relative', display: 'flex', flexDirection: 'column' }}>

      <div className="calendar-controls" style={{marginBottom: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
         <button onClick={() => setIsSettingsOpen(true)} className="control-btn">⚙ 設定</button>
         <label className="control-btn import-label">
             📥 インポート
             <input type="file" accept=".ics" style={{display: 'none'}} onChange={handleImportICS} />
         </label>
         <button onClick={handleExportICS} className="control-btn">📤 エクスポート</button>
      </div>

      <div style={{flex: 1, overflow: 'hidden'}}>
        <FullCalendar
            plugins={[
            dayGridPlugin,
            timeGridPlugin,
            listPlugin,
            interactionPlugin,
            rrulePlugin,
            googleCalendarPlugin
            ]}
            googleCalendarApiKey={settings.googleApiKey}
            headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
            }}
            initialView='dayGridMonth'
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            eventSources={eventSources}
            timeZone={settings.timeZone}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            height="100%"
            locale="ja"
            buttonText={{
            today: '今日',
            month: '月',
            week: '週',
            day: '日',
            list: 'リスト'
            }}
        />
      </div>

      {isModalOpen && (
        <EventModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          initialData={selectedEvent}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onSave={(newSettings) => {
                setSettings(newSettings);
                setIsSettingsOpen(false);
            }}
            initialSettings={settings}
        />
      )}
    </div>
  );
};

export default CalendarView;
