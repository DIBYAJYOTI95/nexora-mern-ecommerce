import React from 'react';
import { Star } from 'lucide-react';

export default function Rating({ value = 4.5, count, size = 'sm', showLabel = true }) {
  const stars = [1, 2, 3, 4, 5];
  const sizeClasses = size === 'lg' ? 'w-5 h-5' : size === 'xs' ? 'w-3 h-3' : 'w-4 h-4';

  return (
    <div className="flex items-center gap-1.5 text-amber-400">
      <div className="flex items-center">
        {stars.map((star) => (
          <Star
            key={star}
            className={`${sizeClasses} ${
              value >= star
                ? 'fill-amber-400 text-amber-400'
                : value >= star - 0.5
                ? 'fill-amber-400/50 text-amber-400'
                : 'text-slate-600'
            }`}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-300 ml-1">
          {Number(value).toFixed(1)}
          {count !== undefined && <span className="text-slate-400 font-normal ml-1">({count})</span>}
        </span>
      )}
    </div>
  );
}
