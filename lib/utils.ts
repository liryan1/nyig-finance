import { clsx, type ClassValue } from "clsx"
import { Session } from "next-auth";
import { twMerge } from "tailwind-merge"
import { eachDayOfInterval, format, isSameDay, subDays, isToday, differenceInDays, parse, parseISO } from "date-fns";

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
    if (dateInput.includes("T")) {
      date = parseISO(dateInput);
    } else {
      date = parse(dateInput, "yyyy-MM-dd", new Date());
    }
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



export function parseSeparatedText(text: string, requiredFields: string[]): Record<string, string>[] {
  const headers = ["date", "payee", "amount", "category"]
  const missingHeaders = requiredFields.filter(h => !headers.includes(h));
  if (missingHeaders.length > 0) {
    throw new Error(`Missing required columns: ${missingHeaders.join(", ")}`);
  }

  const lines = text.trim().split("\n");
  if (lines.length === 0) return [];

  const delimiter = [",", "\t", " "].find(d => lines[0].includes(d)) || ",";
  const data = lines.map(line => {
    const values = line.split(delimiter);
    return headers.reduce((obj, header, index) => {
      obj[header] = values[index]?.trim();
      return obj;
    }, {} as Record<string, string>);
  });

  return data;
}

