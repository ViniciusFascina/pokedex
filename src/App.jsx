import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchPokemonDetail, fetchSpeciesCatalog, fetchTypeMemberIds } from './api/pokeapi'
import { findCatalogMatch } from './utils/search'
import SearchBar from './components/SearchBar'
import FilterBar from './components/FilterBar'
import PokemonCard from './components/PokemonCard'
import PokemonDetail from './components/PokemonDetail'
import Feedback from './components/Feedback'
import { GENERATIONS } from './utils/generations'
import './App.css'

const PAGE_SIZE = 20
const FAVORITES_STORAGE_KEY = 'pokedex:favoritos'

function loadStoredFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set()
  }
}

function sortEntries(entries, sortOption) {
  const sorted = [...entries]
  switch (sortOption) {
    case 'numero-desc':
      return sorted.sort((a, b) => b.id - a.id)
    case 'nome-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    case 'nome-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name, 'pt-BR'))
    case 'numero-asc':
    default:
      return sorted.sort((a, b) => a.id - b.id)
  }
}

function App() {
  const [catalog, setCatalog] = useState([])
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true)
  const [catalogError, setCatalogError] = useState(null)

  const [selectedType, setSelectedType] = useState('')
  const [typeMemberIds, setTypeMemberIds] = useState(null)
  const [isLoadingTypeFilter, setIsLoadingTypeFilter] = useState(false)
  const [typeFilterError, setTypeFilterError] = useState(null)
  const typeFilterCache = useRef(new Map())

  const [selectedGeneration, setSelectedGeneration] = useState('')

  const [sortOption, setSortOption] = useState('numero-asc')

  const [favorites, setFavorites] = useState(loadStoredFavorites)
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [detailsById, setDetailsById] = useState({})
  const [extraDisplayNames, setExtraDisplayNames] = useState({})
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [detailsError, setDetailsError] = useState(null)
  const fetchedIdsRef = useRef(new Set())

  const [searchTerm, setSearchTerm] = useState('')
  const [searchResult, setSearchResult] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)

  const [selectedId, setSelectedId] = useState(null)

  const loadMoreSentinelRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(favorites)))
  }, [favorites])

  const loadCatalog = useCallback((options = {}) => {
    setIsLoadingCatalog(true)
    setCatalogError(null)
    fetchSpeciesCatalog(options)
      .then((entries) => setCatalog(entries))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setCatalogError('Não foi possível carregar a lista de Pokémon agora. Tente novamente.')
      })
      .finally(() => setIsLoadingCatalog(false))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadCatalog({ signal: controller.signal })
    return () => controller.abort()
  }, [loadCatalog])

  const loadTypeMembers = useCallback((type, options = {}) => {
    const cached = typeFilterCache.current.get(type)
    if (cached) {
      setTypeMemberIds(cached)
      setTypeFilterError(null)
      return
    }
    setIsLoadingTypeFilter(true)
    setTypeFilterError(null)
    fetchTypeMemberIds(type, options)
      .then((ids) => {
        typeFilterCache.current.set(type, ids)
        setTypeMemberIds(ids)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setTypeFilterError('Não foi possível filtrar por esse tipo agora. Tente novamente.')
      })
      .finally(() => setIsLoadingTypeFilter(false))
  }, [])

  useEffect(() => {
    if (!selectedType) {
      setTypeMemberIds(null)
      setTypeFilterError(null)
      return undefined
    }
    const controller = new AbortController()
    loadTypeMembers(selectedType, { signal: controller.signal })
    return () => controller.abort()
  }, [selectedType, loadTypeMembers])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [selectedType, selectedGeneration, sortOption, showOnlyFavorites])

  const catalogNameById = useMemo(() => {
    const map = new Map()
    catalog.forEach((entry) => map.set(entry.id, entry.name))
    return map
  }, [catalog])

  const getDisplayName = useCallback(
    (id) => catalogNameById.get(id) ?? extraDisplayNames[id] ?? String(id),
    [catalogNameById, extraDisplayNames],
  )

  const sortedEntries = useMemo(() => {
    let entries = catalog
    if (selectedType) {
      entries = typeMemberIds ? entries.filter((entry) => typeMemberIds.has(entry.id)) : []
    }
    if (selectedGeneration) {
      const generation = GENERATIONS.find((item) => item.value === selectedGeneration)
      if (generation) {
        entries = entries.filter((entry) => entry.id >= generation.from && entry.id <= generation.to)
      }
    }
    if (showOnlyFavorites) {
      entries = entries.filter((entry) => favorites.has(entry.id))
    }
    return sortEntries(entries, sortOption)
  }, [catalog, selectedType, typeMemberIds, selectedGeneration, showOnlyFavorites, favorites, sortOption])

  const visibleEntries = useMemo(
    () => sortedEntries.slice(0, visibleCount),
    [sortedEntries, visibleCount],
  )
  const hasMore = visibleCount < sortedEntries.length

  const loadMissingDetails = useCallback((entries, options = {}) => {
    const idsToFetch = entries.map((entry) => entry.id).filter((id) => !fetchedIdsRef.current.has(id))
    if (idsToFetch.length === 0) return
    idsToFetch.forEach((id) => fetchedIdsRef.current.add(id))
    setIsLoadingDetails(true)
    setDetailsError(null)
    Promise.all(idsToFetch.map((id) => fetchPokemonDetail(id, options)))
      .then((results) => {
        setDetailsById((prev) => {
          const next = { ...prev }
          results.forEach((result) => {
            next[result.id] = result
          })
          return next
        })
      })
      .catch((error) => {
        idsToFetch.forEach((id) => fetchedIdsRef.current.delete(id))
        if (error.name === 'AbortError') return
        setDetailsError('Não foi possível carregar os Pokémon agora. Verifique sua conexão e tente novamente.')
      })
      .finally(() => setIsLoadingDetails(false))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadMissingDetails(visibleEntries, { signal: controller.signal })
    return () => controller.abort()
  }, [visibleEntries, loadMissingDetails])

  useEffect(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) {
      setSearchResult(null)
      setSearchError(null)
      setIsSearching(false)
      return undefined
    }

    const controller = new AbortController()
    setIsSearching(true)
    setSearchError(null)

    const timeoutId = setTimeout(async () => {
      try {
        const catalogMatch = findCatalogMatch(catalog, term)
        const query = catalogMatch ? catalogMatch.id : term
        const pokemon = await fetchPokemonDetail(query, { signal: controller.signal })
        setSearchResult(pokemon)
        setDetailsById((prev) => (prev[pokemon.id] ? prev : { ...prev, [pokemon.id]: pokemon }))
        if (!catalogMatch) {
          setExtraDisplayNames((prev) => ({ ...prev, [pokemon.id]: pokemon.name }))
        }
      } catch (error) {
        if (error.name === 'AbortError') return
        setSearchResult(null)
        setSearchError(
          error.status === 404
            ? 'Nenhum Pokémon encontrado com esse nome ou número.'
            : 'Não foi possível buscar agora. Tente novamente.',
        )
      } finally {
        setIsSearching(false)
      }
    }, 400)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [searchTerm, catalog])

  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE)
  }, [])

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current
    if (!sentinel || !hasMore) return undefined

    const observer = new IntersectionObserver(
      ([sentinelEntry]) => {
        if (sentinelEntry.isIntersecting && !isLoadingDetails) {
          handleLoadMore()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isLoadingDetails, handleLoadMore])

  const isSearchActive = searchTerm.trim().length > 0
  const renderableEntries = visibleEntries.filter((entry) => detailsById[entry.id])
  const selectedPokemon = selectedId != null ? detailsById[selectedId] : null

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-lens" aria-hidden="true" />
        <h1>Pokédex</h1>
      </header>

      <main className="app__main">
        <SearchBar value={searchTerm} onChange={setSearchTerm} />

        {isSearchActive ? (
          <section className="app__results">
            {isSearching && <Feedback tone="info" message="Buscando..." />}
            {searchError && <Feedback tone="erro" message={searchError} />}
            {searchResult && (
              <div className="pokemon-grid pokemon-grid--single">
                <PokemonCard
                  pokemon={searchResult}
                  displayName={getDisplayName(searchResult.id)}
                  onSelect={() => setSelectedId(searchResult.id)}
                />
              </div>
            )}
          </section>
        ) : (
          <section className="app__results">
            <FilterBar
              selectedType={selectedType}
              onTypeChange={setSelectedType}
              selectedGeneration={selectedGeneration}
              onGenerationChange={setSelectedGeneration}
              sortOption={sortOption}
              onSortChange={setSortOption}
              showOnlyFavorites={showOnlyFavorites}
              onToggleShowOnlyFavorites={setShowOnlyFavorites}
              favoriteCount={favorites.size}
            />

            {catalogError && <Feedback tone="erro" message={catalogError} onRetry={() => loadCatalog()} />}

            {!catalogError && isLoadingCatalog && (
              <Feedback tone="info" message="Carregando lista de Pokémon..." />
            )}

            {!isLoadingCatalog && !catalogError && (
              <>
                {typeFilterError && (
                  <Feedback
                    tone="erro"
                    message={typeFilterError}
                    onRetry={() => loadTypeMembers(selectedType)}
                  />
                )}

                {isLoadingTypeFilter && <Feedback tone="info" message="Carregando Pokémon desse tipo..." />}

                {!isLoadingTypeFilter && !typeFilterError && (
                  <>
                    {sortedEntries.length === 0 && showOnlyFavorites && (
                      <Feedback
                        tone="info"
                        message="Você ainda não tem favoritos. Toque na estrela de um Pokémon para adicionar."
                      />
                    )}

                    {sortedEntries.length === 0 && !showOnlyFavorites && (
                      <Feedback tone="info" message="Nenhum Pokémon encontrado para esse filtro." />
                    )}

                    {detailsError && (
                      <Feedback
                        tone="erro"
                        message={detailsError}
                        onRetry={() => loadMissingDetails(visibleEntries)}
                      />
                    )}

                    {renderableEntries.length > 0 && (
                      <div className="pokemon-grid">
                        {renderableEntries.map((entry) => (
                          <PokemonCard
                            key={entry.id}
                            pokemon={detailsById[entry.id]}
                            displayName={entry.name}
                            onSelect={() => setSelectedId(entry.id)}
                          />
                        ))}
                      </div>
                    )}

                    {!detailsError && hasMore && renderableEntries.length > 0 && (
                      <div ref={loadMoreSentinelRef} className="app__load-more-sentinel">
                        {isLoadingDetails && <Feedback tone="info" message="Carregando mais Pokémon..." />}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </section>
        )}
      </main>

      {selectedPokemon && (
        <PokemonDetail
          pokemon={selectedPokemon}
          displayName={getDisplayName(selectedPokemon.id)}
          isFavorite={favorites.has(selectedPokemon.id)}
          onClose={() => setSelectedId(null)}
          onToggleFavorite={toggleFavorite}
        />
      )}
    </div>
  )
}

export default App
