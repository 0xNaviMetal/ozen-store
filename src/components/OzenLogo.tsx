interface OzenLogoProps {
  inverted?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function OzenLogo({
  inverted = false,
  showTagline = false,
  size = 'md',
}: OzenLogoProps) {
  const imgSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const wordmarkSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div dir="ltr" className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/ozen-logo.png"
        alt="OZEN"
        className={`${imgSize} rounded-full object-cover border border-[#C6A355]/50 shadow-sm`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif-editorial tracking-[0.22em] font-medium ${wordmarkSize} ${
            inverted ? 'text-white' : 'text-[#1A1714]'
          }`}
        >
          OZEN
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[9px] tracking-[0.22em] uppercase ${
              inverted ? 'text-white/80' : 'text-[#676869]'
            }`}
          >
            Confidence · Style · Quality
          </span>
        )}
      </div>
    </div>
  );
}
