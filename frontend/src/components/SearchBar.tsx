import type { Category } from '../types/category.ts'

export function SearchBar({
  value,
  onChange,
  categoryId,
  categories,
  onCategoryChange,
}: {
  value: string
  onChange: (value: string) => void
  categoryId: string
  categories: Category[]
  onCategoryChange: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input
        className="input w-full"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Название блюда"
        aria-label="Поиск по названию"
      />
      <select
        className="select w-full sm:w-56"
        value={categoryId}
        onChange={(event) => onCategoryChange(event.target.value)}
        aria-label="Категория"
      >
        <option value="">Все категории</option>
        {categoryId && !categories.some((category) => String(category.id) === categoryId) && (
          <option value={categoryId}>Категория {categoryId}</option>
        )}
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  )
}
