export default function BrandLogo({ dark = false }) {
  return (
    <span
      className={`inline-flex select-none items-baseline text-[21px] leading-none tracking-[-0.035em] ${
        dark ? 'text-white' : 'text-[#142423]'
      }`}
    >
      <span className="font-medium opacity-90">Grow</span>
      <span className="font-bold">Partner</span>
    </span>
  );
}
