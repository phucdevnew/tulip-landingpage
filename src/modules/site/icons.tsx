import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 18, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

export const ChevronLeft = (props: IconProps) => (
  <Icon {...props}>
    <path d="M15 6l-6 6 6 6" />
  </Icon>
);

export const ChevronRight = (props: IconProps) => (
  <Icon {...props}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
);

export const Search = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.8" {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);

export const Menu = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.9" {...props}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </Icon>
);

export const Close = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.9" {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const Check = (props: IconProps) => (
  <Icon size={16} strokeWidth="2.4" {...props}>
    <path d="m5 12 5 5 9-10" />
  </Icon>
);

export const Crown = (props: IconProps) => (
  <Icon size={15} fill="#FFFFFF" stroke="#5A1F4E" strokeWidth="1.7" {...props}>
    <path d="M3 8.5l4.6 3.6L12 5l4.4 7.1L21 8.5 19.2 18H4.8L3 8.5Z" />
    <path d="M5 21h14" />
  </Icon>
);

export const Mail = (props: IconProps) => (
  <Icon size={15} strokeWidth="1.8" {...props}>
    <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
  </Icon>
);

export const Phone = (props: IconProps) => (
  <Icon size={15} strokeWidth="1.8" {...props}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z" />
  </Icon>
);

export const Pin = (props: IconProps) => (
  <Icon size={15} strokeWidth="1.8" {...props}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Icon>
);

export const Chat = (props: IconProps) => (
  <Icon strokeWidth="1.8" {...props}>
    <path d="M4 5h16v11H8l-4 4V5Z" />
  </Icon>
);

export const Layers = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.7" {...props}>
    <path d="M12 4 3 9l9 5 9-5-9-5ZM3 14l9 5 9-5" />
  </Icon>
);

export const Shield = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.7" {...props}>
    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);

export const Scissors = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.7" {...props}>
    <path d="M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.1 7.9 20 18M8.1 16.1 20 6" />
  </Icon>
);

export const Wand = (props: IconProps) => (
  <Icon size={20} strokeWidth="1.7" {...props}>
    <path d="M4 20 13.5 10.5M16.16 3.38Q16.50 2.60 16.84 3.38L17.68 5.35Q17.85 5.74 18.28 5.78L20.40 5.98Q21.26 6.05 20.61 6.62L19.01 8.03Q18.69 8.31 18.78 8.73L19.25 10.81Q19.44 11.65 18.70 11.21L16.87 10.12Q16.50 9.90 16.13 10.12L14.30 11.21Q13.56 11.65 13.75 10.81L14.22 8.73Q14.31 8.31 13.99 8.03L12.39 6.62Q11.74 6.05 12.60 5.98L14.72 5.78Q15.15 5.74 15.32 5.35ZM5 6.5v2M4 7.5h2M19.5 15.5v2M18.5 16.5h2" />
  </Icon>
);
