import { MinusCircle, PlusCircle } from "lucide-react";

import { cn, formatCurrency } from "@/lib/utils";
import { Input } from "../ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

const sanitizeCurrencyInput = (rawInput: string): string => {
  let val = rawInput;

  // Remove all non-numeric characters except '.'
  val = val.replace(/[^\d.]/g, '');

  // Handle multiple decimal points: keep only the first one
  const parts = val.split('.');
  if (parts.length > 2) {
    val = parts[0] + '.' + parts.slice(1).join('');
  }

  // Limit to 2 decimal places
  if (parts.length === 2 && parts[1].length > 2) {
    val = `${parts[0]}.${parts[1].substring(0, 2)}`;
  }

  return val;
};

type AmountInputProps = {
  value?: string;
  onChange: (value?: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export const AmountInput = ({
  value = "",
  onChange,
  placeholder,
  disabled,
}: AmountInputProps) => {
  const isNegative = value.startsWith('-');
  const displayedValue = isNegative ? value.substring(1) : value;

  const toggleSign = () => {
    const newValue = isNegative ? displayedValue : `-${displayedValue}`;
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitizedValue = sanitizeCurrencyInput(e.target.value);

    if (sanitizedValue === "" || sanitizedValue === "0") {
      onChange(undefined);
    } else {
      onChange((isNegative ? '-' : '') + sanitizedValue);
    }
  };

  return (
    <div className="relative">
      <Tooltip>
        <TooltipTrigger
          type="button"
          onClick={toggleSign}
          className={cn(
            "absolute left-1 top-1 flex items-center justify-center rounded-md bg-slate-400 p-1.5 transition hover:bg-slate-500",
            !isNegative && "bg-emerald-500 hover:bg-emerald-700",
            isNegative && "bg-red-500 hover:bg-red-600"
          )}
        >
          {!isNegative && <PlusCircle className="size-4 text-white" />}
          {isNegative && <MinusCircle className="size-4 text-white" />}
        </TooltipTrigger>
        <TooltipContent>
          Use [-] for expenses and [+] for income
        </TooltipContent>
      </Tooltip>

      <Input
        value={displayedValue}
        onChange={handleInputChange}
        placeholder={placeholder}
        disabled={disabled}
        type="text"
        className="pl-10"
      />
    </div>
  );
};
