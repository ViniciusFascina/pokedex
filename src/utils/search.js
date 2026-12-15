// Prioriza nome exato; só tenta por número se o termo for todo dígitos,
// assim "150" não casa com um nome que por acaso comece com números.
export function findCatalogMatch(catalog, term) {
  return (
    catalog.find((entry) => entry.name === term) ||
    (/^\d+$/.test(term) ? catalog.find((entry) => entry.id === Number(term)) : undefined)
  )
}
