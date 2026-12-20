import type { InputHTMLAttributes } from "react";
import { cx } from "../cx";

export function TextField({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx("ds-text-field", className)} {...rest} />;
}
