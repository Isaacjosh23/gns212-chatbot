export interface IconProps {
  className?: string;
}

export const Icons = {
  Checked: "checked",
  Close: "close",
  Copy: "copy",
  EyeClose: "eye-close",
  EyeOpen: "eye-open",
  Google: "google",
  Menu: "menu",
  MenuDots: "menu-dots",
} as const;

export type Icons = (typeof Icons)[keyof typeof Icons];
