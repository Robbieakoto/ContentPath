import { Platform } from '../types';

export const addEventToGoogleCalendar = async (title: string, date: number, platform: Platform) => {
  const tokensStr = localStorage.getItem('google_calendar_tokens');
  if (!tokensStr) {
    throw new Error('Google Calendar not connected');
  }

  const tokens = JSON.parse(tokensStr);
  
  const startDate = new Date(date);
  const endDate = new Date(date + 60 * 60 * 1000); // 1 hour duration

  const event = {
    summary: `Post to ${platform}: ${title}`,
    description: `Scheduled post for ${platform}`,
    start: {
      dateTime: startDate.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
    end: {
      dateTime: endDate.toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  };

  const response = await fetch('/api/calendar/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tokens, event }),
  });

  if (!response.ok) {
    throw new Error('Failed to add event to Google Calendar');
  }

  return response.json();
};
