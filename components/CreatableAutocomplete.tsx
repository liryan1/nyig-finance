"use client";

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
import { Spinner } from "./labels/Spinner";

interface CreatableAutocompleteProps {
  className?: string;
  value?: string;
  options: string[];
  placeholder?: string;
  commandEmptyText?: string;
  onValueChange: (value: string) => void;
  onCreate: (value: string) => void;
  isLoading?: boolean;
}

export function CreatableAutocomplete({
  className,
  options,
  value,
  placeholder,
  commandEmptyText,
  onValueChange,
  onCreate,
  isLoading,
}: CreatableAutocompleteProps) {
  const [open, setOpen] = useState(false);

  const handleSelectChange = (selected: string) => {
    onValueChange(selected);
    setOpen(false);
  };

  const handleInputChange = (input: string) => {
    onValueChange(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && value) {
      if (!options.some((option) => option.toLowerCase() === value.toLowerCase())) {
        onCreate(value);
      }
      setOpen(false);
    }
  };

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
            {value || placeholder || "Select"}
            {isLoading ? (
              <Spinner className="ml-2 h-4 w-4 shrink-0" />
            ) : (
              <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("p-0", className)}>
          <Command>
            <CommandInput
              value={value}
              onValueChange={handleInputChange}
              onKeyDown={handleKeyDown}
            />
            <CommandEmpty>{commandEmptyText ?? "No suggestions"}</CommandEmpty>
            <CommandGroup className="overflow-auto max-h-60">
              {options.map((option) => (
                <CommandItem
                  value={option}
                  key={option}
                  onSelect={() => handleSelectChange(option)}
                >
                  {option}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      option === value ? "opacity-100" : "opacity-0",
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