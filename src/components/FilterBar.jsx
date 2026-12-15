import { TYPE_LABELS_PT } from '../utils/pokemonTypes'
import { GENERATIONS } from '../utils/generations'

const TYPE_OPTIONS = Object.entries(TYPE_LABELS_PT).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))

const SORT_OPTIONS = [
  { value: 'numero-asc', label: 'Número (crescente)' },
  { value: 'numero-desc', label: 'Número (decrescente)' },
  { value: 'nome-asc', label: 'Nome (A-Z)' },
  { value: 'nome-desc', label: 'Nome (Z-A)' },
]

function FilterBar({
  selectedType,
  onTypeChange,
  selectedGeneration,
  onGenerationChange,
  sortOption,
  onSortChange,
  showOnlyFavorites,
  onToggleShowOnlyFavorites,
  favoriteCount,
}) {
  return (
    <div className="filter-bar">
      <label className="filter-bar__field">
        <span>Tipo</span>
        <select value={selectedType} onChange={(event) => onTypeChange(event.target.value)}>
          <option value="">Todos os tipos</option>
          {TYPE_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="filter-bar__field">
        <span>Geração</span>
        <select value={selectedGeneration} onChange={(event) => onGenerationChange(event.target.value)}>
          <option value="">Todas as gerações</option>
          {GENERATIONS.map((generation) => (
            <option key={generation.value} value={generation.value}>
              {generation.label}
            </option>
          ))}
        </select>
      </label>

      <label className="filter-bar__field">
        <span>Ordenar por</span>
        <select value={sortOption} onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="filter-bar__favorites-toggle"
        aria-pressed={showOnlyFavorites}
        onClick={() => onToggleShowOnlyFavorites(!showOnlyFavorites)}
      >
        {showOnlyFavorites ? '★' : '☆'} Somente favoritos ({favoriteCount})
      </button>
    </div>
  )
}

export default FilterBar
