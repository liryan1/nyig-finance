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
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { useState } from "react";

interface AutocompleteProps {
  className?: string;
  value?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  commandEmptyText?: string;
  onValueChange?: (value: string) => void;
  isLoading?: boolean;
}

export function Autocomplete({
  className,
  options,
  value,
  placeholder,
  commandEmptyText,
  onValueChange,
  isLoading,
}: AutocompleteProps) {
  const [open, setOpen] = useState(false);

  const selectedOption = options.find((option) => option.value === value);

  const handleSelectChange = (selectedValue: string) => {
    onValueChange?.(selectedValue);
    setOpen(false);
  };

  const handleInputChange = (input: string) => {
    onValueChange?.(input);
  };

  const displayValue = selectedOption ? selectedOption.label : value;

  return (
    <div className={cn("block", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn("justify-between w-full font-normal", !value && "text-muted-foreground")}
            disabled={isLoading}
          >
            {displayValue || placeholder || "Select"}
            <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("p-0", className)}>
          <Command>
            <CommandInput
              value={value}
              onValueChange={handleInputChange}
              placeholder={placeholder || "Search..."}
            />
            <CommandEmpty>{commandEmptyText ?? "No suggestions"}</CommandEmpty>
            <CommandGroup className="overflow-auto max-h-60">
              {options.map((option) => (
                <CommandItem
                  value={option.label} // Use label for command item display and search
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
