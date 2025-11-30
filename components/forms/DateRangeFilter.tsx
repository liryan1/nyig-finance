"use client";

import { DateRangePicker } from "@/components/forms/DateRangePicker";
import useLocalStorage from "@/hooks/use-local-storage";
import { format, startOfDay, parse } from "date-fns";
import { createParser, useQueryStates } from "nuqs";
import { useEffect, useState } from "react";
import { type DateRange } from "react-day-picker";

const dateParser = createParser({
  parse: (value) => {
    const date = parse(value, "yyyy-MM-dd", new Date());
    if (isNaN(date.getTime())) return null;
    return startOfDay(date);
  },
  serialize: (value: Date) => {
    return format(value, "yyyy-MM-dd");
  },
});

export const DateRangeFilter = () => {
  const [open, setOpen] = useState(false);

  const [{ from, to }, setDateRange] = useQueryStates(
    {
      from: dateParser,
      to: dateParser,
    },
    {
      history: "push",
      shallow: false,
    }
  );

  const [storedDateRange, setStoredDateRange] = useLocalStorage<{
    from: string | null;
    to: string | null;
  }>("dateRange", { from: null, to: null });

  useEffect(() => {
    const formattedFrom = from ? format(from, "yyyy-MM-dd") : null;
    const formattedTo = to ? format(to, "yyyy-MM-dd") : null;

    // Priority to query string
    if (from || to) {
      if (
        formattedFrom !== storedDateRange.from ||
        formattedTo !== storedDateRange.to
      ) {
        setStoredDateRange({
          from: formattedFrom,
          to: formattedTo,
        });
      }
    } else if (storedDateRange.from || storedDateRange.to) {
      setDateRange({
        from: storedDateRange.from
          ? parse(storedDateRange.from, "yyyy-MM-dd", new Date())
          : null,
        to: storedDateRange.to
          ? parse(storedDateRange.to, "yyyy-MM-dd", new Date())
          : null,
      });
    }
  }, [from, to, storedDateRange, setDateRange, setStoredDateRange]);


  const [tempDateRange, setTempDateRange] = useState<DateRange | undefined>();

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setTempDateRange({
        from: from || undefined,
        to: to || undefined,
      });
    }
    setOpen(newOpen);
  };

  const onApply = () => {
    setDateRange({
      from: tempDateRange?.from || null,
      to: tempDateRange?.to || null,
    });
    setOpen(false);
  };

  const onReset = () => {
    setTempDateRange(undefined);
    setDateRange({ from: null, to: null });
    setOpen(false);
  };

  const getDisplayLabel = () => {
    if (from && to) {
      return `${format(from, "LLL dd, y")} - ${format(to, "LLL dd, y")}`;
    }
    if (from) {
      return format(from, "LLL dd, y");
    }
    return "Select Date";
  };

  return (
    <DateRangePicker
      open={open}
      onOpenChange={handleOpenChange}
      displayLabel={getDisplayLabel()}
      tempDateRange={tempDateRange}
      defaultMonth={tempDateRange?.from || from || new Date()}
      onSelect={setTempDateRange}
      onReset={onReset}
      onApply={onApply}
      isResetDisabled={!tempDateRange?.from}
      isApplyDisabled={!tempDateRange?.from || !tempDateRange?.to}
    />
  );
};