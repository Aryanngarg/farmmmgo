import { Star } from 'lucide-react';

export default function Stars({ rating = 0, count, onRate, interactive = false, size = 15 }) {
  const roundedRating = Math.round(rating * 10) / 10;

  if (interactive && onRate) {
    return (
      <div className="flex items-center gap-2 py-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRate(star)}
            className="p-1 hover:scale-115 active:scale-95 transition-all text-[#F9A825]"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              size={size + 6}
              className={`${
                star <= rating
                  ? 'fill-[#F9A825] text-[#F9A825]'
                  : 'text-[#E3EADF] fill-transparent'
              }`}
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B2A1F]">
      <Star size={size} className="fill-[#F9A825] text-[#F9A825]" />
      <span>{roundedRating > 0 ? roundedRating.toFixed(1) : 'New'}</span>
      {count != null && count > 0 && (
        <span className="text-[#6B7A6F] font-normal text-[11px]">({count})</span>
      )}
    </div>
  );
}
