export default function BrandLogo({ dark = false, showTagline = false }) {
  return (
    <span className="inline-flex select-none items-center gap-2.5 leading-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M11 8H24C30.8 8 35.5 12.1 35.5 18.2C35.5 23.6 31.8 27.4 26 28.4L18.5 29.7V40H11V8ZM18.5 14.2V23.2L24 22.3C26.7 21.8 28.2 20.3 28.2 18.2C28.2 15.8 26.5 14.2 23.5 14.2H18.5Z"
          fill={dark ? '#ffffff' : '#1c3025'}
        />
        <path
          d="M6 34.5C13.5 27.8 24.5 24.5 34.8 14.5L31.2 12.8L42.5 9L40.5 20.5L38.1 17.5C29 27.2 18.4 31.2 8.2 38.2C7.2 38.8 5.4 35.2 6 34.5Z"
          fill={dark ? '#9bd16d' : '#668c4b'}
        />
        <path
          d="M18.5 31.5C22.2 28.8 27.2 29.2 30.2 32.2L34.5 27.8C36 31.2 34.5 35.8 30.8 38.4C27.2 41 22.2 40.5 19.2 37.5L18.5 31.5Z"
          fill={dark ? '#6ea84b' : '#496a3f'}
          fillOpacity="0.92"
        />
      </svg>
      <span className="flex flex-col">
        <span
          className={`text-[21px] leading-none tracking-[-0.035em] ${
            dark ? 'text-white' : 'text-[#1c3025]'
          }`}
        >
          <span className="font-bold">Partner</span>
          <span className={dark ? 'font-bold text-[#9bd16d]' : 'font-bold text-[#668c4b]'}>
            Zee
          </span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[9px] font-medium tracking-[0.14em] uppercase ${
              dark ? 'text-white/65' : 'text-[#526756]'
            }`}
          >
            Partner · Promote · Earn
          </span>
        )}
      </span>
    </span>
  );
}
