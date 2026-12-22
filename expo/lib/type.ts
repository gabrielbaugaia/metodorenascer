// The text styles every screen picks from. Sans for everything read and every figure; the serif only in `title`.
export const typo = {
  title: "font-display text-[28px] leading-[34px] text-foreground",
  heading: "font-strong text-[17px] leading-[22px] text-foreground",
  body: "font-body text-[15px] leading-[20px] text-foreground",
  secondary: "font-body text-[15px] leading-[20px] text-muted-foreground",
  label: "font-medium text-[13px] leading-[18px] text-muted-foreground",
  figure: "font-strong text-[22px] leading-[28px] text-foreground",
  figureLarge: "font-strong text-[28px] leading-[34px] text-foreground",
} as const;
