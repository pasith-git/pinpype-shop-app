import dayjs from "@/helpers/dayjs.helper";

export function describeDays(days: number): string {
  if (days >= 365) {
    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? "s" : ""}`;
  } else if (days >= 30) {
    const months = Math.floor(days / 30);
    return `${months} month${months > 1 ? "s" : ""}`;
  } else {
    return `${days} day${days > 1 ? "s" : ""}`;
  }
}

export function generateYears(centerYear: number): number[] {
  const startYear = centerYear - 5;
  return Array.from({ length: 9 }, (_, index) => startYear + index);
}

export function generateMonths(year: number = dayjs().year(), format: string = "MMMM"): string[] {
  const months: string[] = [];
  for (let month = 0; month < 12; month++) {
    months.push(dayjs(new Date(year, month)).format(format));
  }
  return months;
}

export function isValidDate(value: any): boolean {
  const date = new Date(value);
  return !isNaN(date.getTime());
}

interface CalendarDay {
  day: number;
  type: "prev" | "current" | "next";
}

export const generateCalendarDays = (year: number, month: number): CalendarDay[] => {
  const daysInWeek = 7;
  const totalDays = 42;
  const startOfMonth = dayjs(`${year}-${month}-01`);
  const daysInMonth = startOfMonth.daysInMonth();
  const startDayOfWeek = startOfMonth.day();

  const prevMonth = startOfMonth.subtract(1, "month");
  const prevMonthDays = prevMonth.daysInMonth();

  const nextMonth = startOfMonth.add(1, "month");

  const calendar: CalendarDay[] = [];

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    calendar.push({ day: prevMonthDays - i, type: "prev" });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendar.push({ day, type: "current" });
  }

  const remainingDays = totalDays - calendar.length;
  for (let day = 1; day <= remainingDays; day++) {
    calendar.push({ day, type: "next" });
  }

  return calendar;
};
