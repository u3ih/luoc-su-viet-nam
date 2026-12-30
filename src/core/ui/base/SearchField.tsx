"use client";

import { useId, type ComponentProps } from "react";
import Icon from "./Icon";
import css from "./SearchField.module.scss";

type Props = {
  /** Nhãn cho trình đọc màn hình (và hiện trên ô nếu `showLabel`). */
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  showLabel?: boolean;
  className?: string;
  /** Thuộc tính thêm cho ô nhập (vd. vai trò combobox). */
  inputProps?: Omit<ComponentProps<"input">, "id" | "type" | "value" | "onChange" | "placeholder">;
};

/** Ô tìm kiếm: bo tròn, kính lúp bên trái, cỡ chữ 16px trên điện thoại để Safari iOS không tự phóng to. */
export default function SearchField({ label, placeholder, value, onChange, showLabel, className, inputProps }: Props) {
  const id = useId();
  return (
    <div className={`${css.field} ${className ?? ""}`}>
      <label htmlFor={id} className={showLabel ? css.label : css.sr}>
        {label}
      </label>
      <span className={css.box}>
        <Icon name="search" size={16} className={css.icon} />
        <input {...inputProps} id={id} type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.currentTarget.value)} />
      </span>
    </div>
  );
}
