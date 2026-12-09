import type { BusinessHoursMap } from '../types/domain';
import { DEFAULT_BUSINESS_HOURS } from './constants';

export interface LiveBusinessStatus {
  isOpen: boolean;
  statusLabel: 'OPEN' | 'CLOSED';
  dayName: keyof BusinessHoursMap;
  istTimeFormatted: string;
  todayHoursLabel: string;
  detailMessage: string;
}

const DAYS_OF_WEEK: Array<keyof BusinessHoursMap> = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.parseInt(hStr || '0', 10);
  const m = Number.parseInt(mStr || '0', 10);
  return h * 60 + m;
}

export function getLiveBusinessStatus(
  now: Date = new Date(),
  hoursConfig: BusinessHoursMap = DEFAULT_BUSINESS_HOURS,
): LiveBusinessStatus {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Monday';
  const hourPart = Number.parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10) % 24;
  const minutePart = Number.parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10);

  const dayName = (DAYS_OF_WEEK.includes(weekdayPart as keyof BusinessHoursMap)
    ? weekdayPart
    : 'Monday') as keyof BusinessHoursMap;

  const currentMinutes = hourPart * 60 + minutePart;
  const daySchedule = hoursConfig[dayName] ?? DEFAULT_BUSINESS_HOURS[dayName];

  const istTimeFormatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  if (daySchedule.closed || dayName === 'Sunday') {
    return {
      isOpen: false,
      statusLabel: 'CLOSED',
      dayName,
      istTimeFormatted,
      todayHoursLabel: daySchedule.closed ? 'CLOSED' : daySchedule.label,
      detailMessage:
        dayName === 'Sunday'
          ? 'Closed on Sunday. Opens Monday at 11:00 AM IST.'
          : `Closed today (${dayName}).`,
    };
  }

  const openMinutes = parseTimeToMinutes(daySchedule.open);
  const closeMinutes = parseTimeToMinutes(daySchedule.close);
  const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;

  if (isOpen) {
    const minsRemaining = closeMinutes - currentMinutes;
    const hrs = Math.floor(minsRemaining / 60);
    const mins = minsRemaining % 60;
    const closingNote =
      hrs > 0
        ? `Open now · Closes in ${hrs}h ${mins}m (${daySchedule.label})`
        : `Open now · Closes in ${mins}m`;
    return {
      isOpen: true,
      statusLabel: 'OPEN',
      dayName,
      istTimeFormatted,
      todayHoursLabel: daySchedule.label,
      detailMessage: closingNote,
    };
  }

  if (currentMinutes < openMinutes) {
    return {
      isOpen: false,
      statusLabel: 'CLOSED',
      dayName,
      istTimeFormatted,
      todayHoursLabel: daySchedule.label,
      detailMessage: `Currently closed · Opens today at ${daySchedule.label.split('–')[0]?.trim() || '11:00 AM'} IST`,
    };
  }

  const nextDayIndex = (DAYS_OF_WEEK.indexOf(dayName) + 1) % 7;
  const nextDay = DAYS_OF_WEEK[nextDayIndex];
  const nextSchedule = hoursConfig[nextDay];
  const nextMessage = nextSchedule?.closed
    ? 'Closed for the day · Opens Monday at 11:00 AM IST'
    : `Closed for the day · Opens ${nextDay} at ${nextSchedule?.label.split('–')[0]?.trim() || '11:00 AM'} IST`;

  return {
    isOpen: false,
    statusLabel: 'CLOSED',
    dayName,
    istTimeFormatted,
    todayHoursLabel: daySchedule.label,
    detailMessage: nextMessage,
  };
}
