import type { ComponentProps } from "react";
import { groupDigits, onlyDigits } from "../format";
import { Field } from "./Field";

type Props = Omit<ComponentProps<typeof Field>, "value" | "onChange" | "type" | "suffix"> & {
  /** Chiffres seuls (« 15000 ») ; l'affichage est groupé (« 15 000 »). */
  value: string;
  onChange?: (digits: string) => void;
};

export function AmountField({ value, onChange, ...rest }: Props) {
  return (
    <Field
      {...rest}
      suffix="Ar"
      inputMode="numeric"
      autoComplete="off"
      value={groupDigits(value)}
      onChange={(e) => onChange?.(onlyDigits(e.target.value))}
    />
  );
}