import { useState } from 'react';
import { CATEGORY_STYLES } from '../utils/constants';
import { cn, getImageUrl } from '../utils/helpers';

// Gradient tile with the category icon, shown when a report has no photo
export function CategoryPlaceholder({ category, iconSize = 56, className }) {
  const { icon: Icon, gradient } = CATEGORY_STYLES[category] || CATEGORY_STYLES.Others;

  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br',
        gradient,
        className
      )}
    >
      <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-white/25 blur-2xl" />
      <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute inset-6 rounded-[2rem] border border-white/20" />
      <Icon size={iconSize} strokeWidth={1.5} className="relative text-white drop-shadow-lg" />
    </div>
  );
}

// Report photo with automatic fallback to the category placeholder
export default function ItemImage({ report, iconSize, className }) {
  const [failed, setFailed] = useState(false);
  const src = getImageUrl(report?.image);

  if (!src || failed) {
    return <CategoryPlaceholder category={report?.category} iconSize={iconSize} className={className} />;
  }

  return (
    <img
      src={src}
      alt={report.itemName}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
