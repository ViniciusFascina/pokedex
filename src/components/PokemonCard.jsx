import { formatPokemonId, capitalize } from '../utils/format'
import { TYPE_COLORS, TYPE_LABELS_PT } from '../utils/pokemonTypes'

function PokemonCard({ pokemon, displayName, onSelect, onToggleFavorite }) {
  const sprite = pokemon.sprites?.other?.['official-artwork']?.front_default ?? pokemon.sprites?.front_default

  // Mantido para uma futura reativação do botão de favoritar no card.
  // eslint-disable-next-line no-unused-vars
  function handleToggleFavorite(event) {
    event.stopPropagation()
    onToggleFavorite(pokemon.id)
  }

  return (
    <div className="pokemon-card">
      <button type="button" className="pokemon-card__main" onClick={() => onSelect(pokemon)}>
        <span className="pokemon-card__id">{formatPokemonId(pokemon.id)}</span>
        {sprite ? (
          <img src={sprite} alt={displayName} loading="lazy" />
        ) : (
          <div className="pokemon-card__no-sprite">Sem imagem</div>
        )}
        <strong className="pokemon-card__name">{capitalize(displayName)}</strong>
        <div className="pokemon-card__types">
          {pokemon.types.map(({ type }) => (
            <span
              key={type.name}
              className="type-badge"
              style={{ backgroundColor: TYPE_COLORS[type.name] ?? '#777' }}
            >
              {TYPE_LABELS_PT[type.name] ?? type.name}
            </span>
          ))}
        </div>
      </button>
    </div>
  )
}

export default PokemonCard
