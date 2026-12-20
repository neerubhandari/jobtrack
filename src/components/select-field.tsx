"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** A labelled dropdown that submits its value with the form. */
export function SelectField({
  id,
  name,
  label,
  options,
  initial,
  placeholder,
}: {
  id: string;
  name: string;
  label: string;
  options: Record<string, string>;
  initial?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState(initial ?? "");

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        name={name}
        items={options}
        value={value || null}
        onValueChange={(next) => setValue(next ?? "")}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([key, text]) => (
            <SelectItem key={key} value={key}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
