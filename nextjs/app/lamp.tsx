// A railway signal. globals.css lights the lens and shows the rings inside .lit.
export function Lamp() {
  return (
    <svg className="lamp" viewBox="0 0 320 400" aria-hidden="true">
      <g className="halo">
        <circle cx="160" cy="150" r="1150" fill="#fff8e6" />
        <circle cx="160" cy="150" r="780" fill="#fff0cc" />
        <circle cx="160" cy="150" r="480" fill="#ffe5a8" />
        <circle cx="160" cy="150" r="250" fill="#ffd469" />
      </g>
      <path d="M144 270h32v112h-32Z" fill="#535c66" />
      <path d="M96 376h128v24H96Z" fill="#1b1f24" />
      <circle cx="160" cy="150" r="146" fill="#1b1f24" />
      <circle className="lens" cx="160" cy="150" r="84" />
      <g className="rings" fill="none" strokeWidth="5">
        <circle cx="160" cy="150" r="58" />
        <circle cx="160" cy="150" r="32" />
      </g>
      <path d="M62 150a98 98 0 0 1 196 0" fill="none" stroke="#535c66" strokeWidth="16" />
    </svg>
  );
}
