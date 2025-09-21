import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import advancedFormat from "dayjs/plugin/advancedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import customParseFormat from "dayjs/plugin/customParseFormat";
import isBetween from "dayjs/plugin/isBetween";
import duration from "dayjs/plugin/duration";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";

dayjs.extend(customParseFormat);
dayjs.extend(relativeTime);
dayjs.extend(advancedFormat);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);
dayjs.extend(duration);
dayjs.extend(isSameOrAfter);

type DateInput = {
  startDate: Date;
  endDate: Date;
  middleDate?: Date | null;
};

export const filterBetweenDates = ({ middleDate, startDate, endDate }: DateInput) => {
  const currentDate = middleDate ? dayjs(middleDate) : dayjs();

  return currentDate.isBetween(dayjs(startDate), dayjs(endDate), "day", "[]");
};

export default dayjs;
