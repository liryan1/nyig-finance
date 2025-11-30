import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Spinner } from "../labels/Spinner";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

const RIGHT_ICON_CN = "ml-2 h-4 w-4 shrink-0 opacity-50";

export interface Dropdown {
  label: string;
  value: string;
}

interface SearchSelectProps {
  className?: string;
  value?: string;
  options: Dropdown[];
  placeholder?: string;
  onValueChange?: (value: string) => void;
  isLoading?: boolean;
}

export function SearchSelect({
  className,
  options,
  value,
  placeholder,
  onValueChange,
  isLoading,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);

  const handleSelectChange = (value: string) => {
    if (onValueChange) {
      onValueChange(value);
    }
    setOpen(false);
  };

  return (
    <div className={cn("block", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild disabled={isLoading}>
          <Button
            variant="outline"
            role="combobox"
            className={cn("justify-between w-full font-normal", !value && "text-muted-foreground")}
          >
            {value
              ? options.find((item) => item.value === value)?.label
              : (placeholder ?? "Select")}
            {isLoading ? (
              <Spinner className={RIGHT_ICON_CN} />
            ) : (
              <ChevronsUpDownIcon className={RIGHT_ICON_CN} />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("p-0", className)}>
          <Command>
            <CommandInput />
            <CommandEmpty>Not found.</CommandEmpty>
            <CommandGroup className="overflow-auto max-h-60">
              {options.map((option) => (
                <CommandItem
                  value={option.label}
                  key={option.value}
                  onSelect={() => handleSelectChange(option.value)}
                >
                  {option.label}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      option.value === value ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
