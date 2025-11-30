"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { type DateRange } from "react-day-picker";

interface DateRangePickerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  displayLabel?: string;
  tempDateRange?: DateRange | undefined;
  defaultMonth?: Date;
  onSelect?: (range: DateRange | undefined) => void;
  onReset?: () => void;
  onApply?: () => void;
  isSelectDisabled?: boolean;
  isResetDisabled?: boolean;
  isApplyDisabled?: boolean;
}

export const DateRangePicker = ({
  open,
  onOpenChange,
  displayLabel,
  tempDateRange,
  defaultMonth,
  onSelect,
  onReset,
  onApply,
  isSelectDisabled,
  isResetDisabled,
  isApplyDisabled,
}: DateRangePickerProps) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-9 justify-between rounded-md border-input bg-transparent px-3 font-normal shadow-sm max-w-1/3",
            !displayLabel && "text-muted-foreground"
          )}
        >
          <span className="truncate">{displayLabel ?? "Select Date"}</span>
          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          className="px-1 pt-2 pb-1"
          autoFocus
          mode="range"
          defaultMonth={defaultMonth}
          selected={tempDateRange}
          onSelect={onSelect}
          numberOfMonths={2}
          disabled={isSelectDisabled}
        />
        {(onReset || onApply) && (
          <div className="grid grid-cols-2 gap-2 px-2 pb-2">
            {onReset && <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              disabled={isResetDisabled}
            >
              Reset
            </Button>}
            {onApply && <Button size="sm" onClick={onApply} disabled={isApplyDisabled}>
              Apply
            </Button>}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};