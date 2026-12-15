import { useEffect } from 'react'
import { formatPokemonId, capitalize, formatLabel, formatHeight, formatWeight } from '../utils/format'
import { TYPE_COLORS, TYPE_LABELS_PT, STAT_LABELS_PT } from '../utils/pokemonTypes'

const MAX_STAT = 180

function PokemonDetail({ pokemon, displayName, isFavorite, onClose, onToggleFavorite }) {
  useEffect(() => {
    document.body.classList.add('no-scroll')
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.classList.remove('no-scroll')
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const sprite = pokemon.sprites?.other?.['official-artwork']?.front_default ?? pokemon.sprites?.front_default

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-screen" onClick={(event) => event.stopPropagation()}>
        <div className="detail-screen__bezel">
          <span className="detail-screen__id">{formatPokemonId(pokemon.id)}</span>
          <div className="detail-screen__bezel-actions">
            <button
              type="button"
              className="detail-screen__favorite"
              aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(pokemon.id)}
            >
              {isFavorite ? '★' : '☆'}
            </button>
            <button type="button" className="detail-screen__close" onClick={onClose} aria-label="Fechar">
              Fechar
            </button>
          </div>
        </div>

        <div className="detail-screen__body">
          {sprite && <img src={sprite} alt={displayName} className="detail-screen__sprite" />}
          <h2>{capitalize(displayName)}</h2>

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

          <dl className="detail-screen__measurements">
            <div>
              <dt>Altura</dt>
              <dd>{formatHeight(pokemon.height)}</dd>
            </div>
            <div>
              <dt>Peso</dt>
              <dd>{formatWeight(pokemon.weight)}</dd>
            </div>
          </dl>

          <h3>Status base</h3>
          <ul className="detail-screen__stats">
            {pokemon.stats.map(({ stat, base_stat: value }) => (
              <li key={stat.name}>
                <span className="detail-screen__stat-label">{STAT_LABELS_PT[stat.name] ?? stat.name}</span>
                <div className="detail-screen__stat-bar">
                  <div
                    className="detail-screen__stat-fill"
                    style={{ width: `${Math.min(100, (value / MAX_STAT) * 100)}%` }}
                  />
                </div>
                <span className="detail-screen__stat-value">{value}</span>
              </li>
            ))}
          </ul>

          <h3>Habilidades</h3>
          <ul className="detail-screen__abilities">
            {pokemon.abilities.map(({ ability, is_hidden: isHidden }) => (
              <li key={ability.name}>
                {formatLabel(ability.name)}
                {isHidden && <span className="detail-screen__hidden-tag"> (oculta)</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default PokemonDetail
