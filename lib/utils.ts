import { clsx, type ClassValue } from "clsx"
import { Session } from "next-auth";
import { twMerge } from "tailwind-merge"
import { eachDayOfInterval, format, isSameDay, subDays, isToday, differenceInDays, parse } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isUserAdmin = (session?: Session | null) => {
  return (
    session?.user?.role === "ADMIN"
  );
};

export const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format(amount);

export function formatPercentage(
  value: number,
  options: { addPrefix?: boolean } = { addPrefix: false }
) {
  const result = new Intl.NumberFormat("en-US", {
    style: "percent",
  }).format(value / 100);

  if (options.addPrefix && value > 0) return `+${result}`;

  return result;
}

interface Period {
  from?: Date | string;
  to?: Date | string;
}

export function formatDateRange(period?: Period) {
  const defaultTo = new Date();
  const defaultFrom = subDays(defaultTo, 30);

  let fromDate: Date | null = null;
  let toDate: Date | null = null;

  if (period?.from) {
    fromDate = typeof period.from === "string" ? parse(period.from, "yyyy-MM-dd", new Date()) : period.from;
  }
  if (period?.to) {
    toDate = typeof period.to === "string" ? parse(period.to, "yyyy-MM-dd", new Date()) : period.to;
  }


  if (!fromDate) {
    return `${format(defaultFrom, "LLL dd")} - ${format(
      defaultTo,
      "LLL dd, y"
    )}`;
  }

  if (toDate) {
    return `${format(fromDate, "LLL dd")} - ${format(
      toDate,
      "LLL dd, y"
    )}`;
  }

  return format(fromDate, "LLL dd, y");
}


export function fillMissingDays(
  activeDays: {
    date: Date;
    income: number;
    expenses: number;
  }[],
  startDate: Date,
  endDate: Date
) {
  if (activeDays.length === 0) return [];

  const allDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const transactionsByDay = allDays.map((day) => {
    const found = activeDays.find((d) => isSameDay(d.date, day));

    if (found) return found;
    else {
      return {
        date: day,
        income: 0,
        expenses: 0,
      };
    }
  });

  return transactionsByDay;
}

export function getRelativeDate(dateInput: Date | string): string {
  let date: Date | null = null;
  if (typeof dateInput === "string") {
    // outsmart the retarded date fns parser
    const input = dateInput.includes("T") ? dateInput.slice(0, dateInput.indexOf("T")) : dateInput
    date = parse(input, "yyyy-MM-dd", new Date());
  } else {
    date = dateInput;
  }

  if (!date || isNaN(date.getTime())) {
    return "Invalid Date";
  }

  const today = new Date();

  if (isToday(date)) {
    return "today";
  }

  if (isSameDay(date, subDays(today, 1))) {
    return "yesterday";
  }

  const daysDifference = differenceInDays(today, date);

  if (daysDifference > 1 && daysDifference <= 7) {
    return `${daysDifference} days ago`;
  }

  return format(date, "yyyy/MM/dd");
}