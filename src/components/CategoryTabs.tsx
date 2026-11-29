import { Armchair, BedDouble, Shapes, Sofa, Table2, type LucideIcon } from 'lucide-react';
import { masterConfig } from '../config/masterConfig';
import type { Category } from '../types/order';

interface CategoryTabsProps {
  activeCategory: Category;
  onChange: (category: Category) => void;
}

const categories: Array<{ id: Category; Icon: LucideIcon }> = [
  { id: 'sofa', Icon: Sofa },
  { id: 'armchair', Icon: Armchair },
  { id: 'mattress', Icon: BedDouble },
  { id: 'chair', Icon: Table2 },
  { id: 'other', Icon: Shapes },
];

export function CategoryTabs({ activeCategory, onChange }: CategoryTabsProps) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Категория мебели">
      {categories.map(({ id, Icon }) => (
        <button
          className={`category-tab ${activeCategory === id ? 'is-active' : ''}`}
          key={id}
          type="button"
          role="tab"
          aria-selected={activeCategory === id}
          onClick={() => onChange(id)}
        >
          <Icon size={19} strokeWidth={1.8} />
          <span>{masterConfig.categories[id].label}</span>
        </button>
      ))}
    </div>
  );
}
