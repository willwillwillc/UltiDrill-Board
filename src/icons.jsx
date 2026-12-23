// Toolbar icons (24-unit box), matching the agreed mockup.
const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

export const icons = {
  lock: (on) => (
    <svg viewBox="0 0 24 24" {...S}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d={on ? "M8 11V8a4 4 0 0 1 8 0v3" : "M8 11V8a4 4 0 0 1 7.5-2"} />
    </svg>
  ),
  hand: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6L8 14" />
    </svg>
  ),
  select: (
    <svg viewBox="0 0 24 24">
      <path d="M6 4l12 7-5.5 1.5L10 18z" fill="currentColor" />
    </svg>
  ),
  cone: (
    <svg viewBox="0 0 24 24">
      <path d="M12 4L19 19H5z" fill="#f28c28" stroke="#c2620a" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  red: (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8" fill="#e03131" stroke="#a51111" strokeWidth="1.5" />
    </svg>
  ),
  green: (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8" fill="#2f9e44" stroke="#1b6b2c" strokeWidth="1.5" />
    </svg>
  ),
  mark: (
    <svg viewBox="0 0 24 24" {...S} strokeWidth="2">
      <path d="M7 7H17L12 14.5Z" />
      <path d="M2 8.6H8.1M15.9 8.6H22" />
    </svg>
  ),
  disc: (
    <svg viewBox="0 0 24 24">
      <path
        d="M2.5 14.5C2.5 12.2 4 11.3 7 11Q12 10.5 17 11C20 11.3 21.5 12.2 21.5 14.5Q21.5 15.4 20.6 15.4H3.4Q2.5 15.4 2.5 14.5Z"
        fill="#f1f3f5"
        stroke="#868e96"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  ),
  row: (
    <svg viewBox="0 0 28 24">
      <g fill="#e03131" stroke="#a51111" strokeWidth="1">
        <circle cx="4" cy="12" r="3.2" />
        <circle cx="10.7" cy="12" r="3.2" />
        <circle cx="17.3" cy="12" r="3.2" />
        <circle cx="24" cy="12" r="3.2" />
      </g>
    </svg>
  ),
  throw: (
    <svg viewBox="0 0 24 24" {...S} strokeWidth="2">
      <path d="M3 19C7 9 13 7 19 6" strokeDasharray="3.2 3" />
      <path d="M15 3.5L19.5 6 16.5 10" />
    </svg>
  ),
  cut: (
    <svg viewBox="0 0 24 24" {...S} strokeWidth="2">
      <path d="M3 19C7 9 13 7 19 6" />
      <path d="M15 3.5L19.5 6 16.5 10" />
    </svg>
  ),
  zone: (
    <svg viewBox="0 0 24 24">
      <path d="M4 7L18 4L20 17L6 20Z" fill="#4a90e2" fillOpacity="0.55" />
    </svg>
  ),
  pen: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M14.5 5.5l4 4L8 20H4v-4z" />
      <path d="M12.5 7.5l4 4" />
    </svg>
  ),
  eraser: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M15 4l5 5-9 9H7l-3-3z" />
      <path d="M9.5 8.5l5 5M10 20h10" />
    </svg>
  ),
  text: (
    <svg viewBox="0 0 24 24" {...S}>
      <path d="M5 20L12 4l7 16M8 14h8" />
    </svg>
  ),
  rectangle: (
    <svg viewBox="0 0 24 24" {...S}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  ),
  ellipse: (
    <svg viewBox="0 0 24 24" {...S}>
      <circle cx="12" cy="12" r="8" />
    </svg>
  ),
  line: (
    <svg viewBox="0 0 24 24" {...S} strokeWidth="2">
      <path d="M4 12h16" />
    </svg>
  ),
  more: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  ),
};
