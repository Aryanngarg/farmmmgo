export default function Logo({ size = 32, showTagline = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <rect width="32" height="32" rx="10" fill="#E8F5E9" />
        <path
          d="M9 23C9 23 9.5 16 15 10.5C20.5 5 25 6 25 6C25 6 26 10.5 20.5 16C15 21.5 9 23 9 23Z"
          fill="#66A86B"
        />
        <path
          d="M13 19L19 13M19 13H15M19 13V17"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-bold text-xl tracking-tight text-[#1B2A1F]">
          Farm<span className="text-[#66A86B]">Go</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium text-[#6B7A6F] tracking-tight mt-0.5">
            Farm to vendor. Direct.
          </span>
        )}
      </div>
    </div>
  );
}
