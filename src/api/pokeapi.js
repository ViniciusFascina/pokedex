const BASE_URL = 'https://pokeapi.co/api/v2'

function parseIdFromUrl(url) {
  const segments = url.split('/').filter(Boolean)
  return Number(segments[segments.length - 1])
}

async function requestJson(url, { signal } = {}) {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    const error = new Error(`Falha ao consultar a PokéAPI (status ${response.status}).`)
    error.status = response.status
    throw error
  }
  return response.json()
}

export async function fetchPokemonDetail(idOrName, { signal } = {}) {
  return requestJson(`${BASE_URL}/pokemon/${idOrName}`, { signal })
}

// Uma linha por espécie nacional (sem formas alternativas como mega/gmax/regional),
// usada como catálogo para listagem, filtro por tipo e ordenação no cliente.
export async function fetchSpeciesCatalog({ signal } = {}) {
  const data = await requestJson(`${BASE_URL}/pokemon-species?limit=100000`, { signal })
  return data.results.map((item) => ({ id: parseIdFromUrl(item.url), name: item.name }))
}

// A forma padrão de uma espécie sempre recebe o mesmo ID numérico da espécie
// (formas alternativas ficam com IDs >= 10001), por isso o filtro por ID elimina duplicatas.
export async function fetchTypeMemberIds(typeName, { signal } = {}) {
  const data = await requestJson(`${BASE_URL}/type/${typeName}`, { signal })
  return new Set(data.pokemon.map((entry) => parseIdFromUrl(entry.pokemon.url)))
}
