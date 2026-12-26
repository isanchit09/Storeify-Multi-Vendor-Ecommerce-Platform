import {
  Coffee,
  Frame,
  Headphones,
  Package,
  Shirt,
  Sofa,
  Sparkles,
  Sprout,
  Trees,
} from 'lucide-react';
import { CATEGORY_ICON_NAMES } from '../../lib/constants';

const ICONS = {
  sofa: Sofa,
  shirt: Shirt,
  trees: Trees,
  coffee: Coffee,
  sprout: Sprout,
  sparkles: Sparkles,
  headphones: Headphones,
  frame: Frame,
  package: Package,
};

export function CategoryIcon({ category, icon, className = 'h-5 w-5' }) {
  const key = icon || CATEGORY_ICON_NAMES[category] || 'package';
  const Icon = ICONS[key] || Package;
  return <Icon className={className} strokeWidth={1.6} />;
}
