import { useEffect, useState } from 'react'
import { formatPokemonId, formatLabel, formatHeight, formatWeight } from '../utils/format'
import { TYPE_COLORS, TYPE_LABELS_PT, STAT_LABELS_PT } from '../utils/pokemonTypes'
import { extractDominantColors } from '../utils/colorPalette'

const MAX_STAT = 180

const STAT_SHORT_LABELS_PT = {
  hp: 'PS',
  attack: 'ATQ',
  defense: 'DEF',
  'special-attack': 'ATQ.E',
  'special-defense': 'DEF.E',
  speed: 'VEL',
}

function PokemonDetail({ pokemon, displayName, isFavorite, onClose, onToggleFavorite }) {
  const [palette, setPalette] = useState(null)
  const [copiedHex, setCopiedHex] = useState(null)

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

  useEffect(() => {
    setPalette(null)
    if (!sprite) return

    const controller = new AbortController()
    extractDominantColors(sprite, { signal: controller.signal })
      .then((colors) => setPalette(colors))
      .catch((error) => {
        if (error.name !== 'AbortError') setPalette([])
      })

    return () => controller.abort()
  }, [sprite])

  async function handleCopyColor(hex) {
    if (!navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedHex(hex)
      setTimeout(() => setCopiedHex((current) => (current === hex ? null : current)), 1200)
    } catch {
      // clipboard write denied or unavailable; leave UI unchanged
    }
  }

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="pokedex-device" onClick={(event) => event.stopPropagation()}>
        <div className="pokedex-device__panel pokedex-device__panel--left">
          <div className="pokedex-device__top-row">
            <div className="pokedex-device__lens" aria-hidden="true">
              <span className="pokedex-device__lens-shine" />
            </div>
            <div className="pokedex-device__leds" aria-hidden="true">
              <span className="pokedex-device__led pokedex-device__led--red" />
              <span className="pokedex-device__led pokedex-device__led--yellow" />
              <span className="pokedex-device__led pokedex-device__led--green" />
            </div>
          </div>

          <div className="pokedex-device__screen-bezel">
            <div className="pokedex-device__screen-dots" aria-hidden="true">
              <span />
              <span />
            </div>
            <div className="pokedex-device__screen">
              {sprite ? (
                <img src={sprite} alt={displayName} className="pokedex-device__sprite" />
              ) : (
                <span className="pokedex-device__no-sprite">Sem imagem</span>
              )}
            </div>
            <div className="pokedex-device__screen-foot" aria-hidden="true">
              <span className="pokedex-device__screen-indicator" />
              <div className="pokedex-device__screen-lines">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>

          <div className="pokedex-device__controls" aria-hidden="true">
            <span className="pokedex-device__joystick" />
            <div className="pokedex-device__pills">
              <span className="pokedex-device__pill pokedex-device__pill--red" />
              <span className="pokedex-device__pill pokedex-device__pill--blue" />
            </div>
            <span className="pokedex-device__dpad" />
          </div>
        </div>

        <div className="pokedex-device__hinge" aria-hidden="true" />

        <div className="pokedex-device__panel pokedex-device__panel--right">
          <div className="pokedex-device__id-screen">
            <span className="pokedex-device__id-tag">{formatPokemonId(pokemon.id)}</span>
            <h2 className="pokedex-device__name">{formatLabel(displayName)}</h2>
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
          </div>

          <ul className="pokedex-device__stat-grid">
            {pokemon.stats.map(({ stat, base_stat: value }) => (
              <li key={stat.name} title={STAT_LABELS_PT[stat.name] ?? stat.name}>
                <span
                  className="pokedex-device__stat-fill"
                  style={{ height: `${Math.min(100, (value / MAX_STAT) * 100)}%` }}
                  aria-hidden="true"
                />
                <span className="pokedex-device__stat-label">{STAT_SHORT_LABELS_PT[stat.name] ?? stat.name}</span>
                <span className="pokedex-device__stat-value">{value}</span>
              </li>
            ))}
          </ul>

          <div className="pokedex-device__measurements">
            <div className="pokedex-device__measure-btn">
              <dt>Altura</dt>
              <dd>{formatHeight(pokemon.height)}</dd>
            </div>
            <div className="pokedex-device__measure-btn">
              <dt>Peso</dt>
              <dd>{formatWeight(pokemon.weight)}</dd>
            </div>
          </div>

          <div className="pokedex-device__action-row">
            <button
              type="button"
              className="pokedex-device__gold-btn"
              aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(pokemon.id)}
            >
              {isFavorite ? '★' : '☆'}
            </button>
            <div className="pokedex-device__rect-buttons">
              <span className="pokedex-device__rect-label" aria-hidden="true">Dados</span>
              <button type="button" className="pokedex-device__rect-btn" onClick={onClose}>
                Fechar
              </button>
            </div>
          </div>

          <div className="pokedex-device__scroll-content">
            <h3>Habilidades</h3>
            <ul className="pokedex-device__abilities">
              {pokemon.abilities.map(({ ability, is_hidden: isHidden }) => (
                <li key={ability.name}>
                  {formatLabel(ability.name)}
                  {isHidden && <span className="pokedex-device__hidden-tag"> (oculta)</span>}
                </li>
              ))}
            </ul>

            <h3>Paleta de cores</h3>
            {palette === null && <p className="pokedex-device__palette-status">Extraindo cores da arte...</p>}
            {palette?.length === 0 && (
              <p className="pokedex-device__palette-status">Não foi possível extrair as cores desta arte.</p>
            )}
            {palette && palette.length > 0 && (
              <ul className="pokedex-device__palette">
                {palette.map(({ hex, percentage }) => (
                  <li key={hex}>
                    <button
                      type="button"
                      className="pokedex-device__swatch"
                      style={{ backgroundColor: hex }}
                      onClick={() => handleCopyColor(hex)}
                      aria-label={`Copiar cor ${hex}`}
                    >
                      {copiedHex === hex && <span className="pokedex-device__swatch-copied">Copiado!</span>}
                    </button>
                    <span className="pokedex-device__swatch-hex">{hex}</span>
                    <span className="pokedex-device__swatch-share">{percentage}%</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PokemonDetail
