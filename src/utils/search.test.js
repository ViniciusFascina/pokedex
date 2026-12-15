import { describe, expect, it } from 'vitest'
import { findCatalogMatch } from './search'

const catalog = [
  { id: 25, name: 'pikachu' },
  { id: 150, name: 'mewtwo' },
  { id: 1, name: 'bulbasaur' },
]

describe('findCatalogMatch', () => {
  it('finds an entry by exact name', () => {
    expect(findCatalogMatch(catalog, 'mewtwo')).toEqual({ id: 150, name: 'mewtwo' })
  })

  it('finds an entry by numeric id', () => {
    expect(findCatalogMatch(catalog, '25')).toEqual({ id: 25, name: 'pikachu' })
  })

  it('does not match a name that happens to start with digits', () => {
    expect(findCatalogMatch(catalog, '1a')).toBeUndefined()
  })

  it('returns undefined when nothing in the catalog matches', () => {
    expect(findCatalogMatch(catalog, 'ditto')).toBeUndefined()
    expect(findCatalogMatch(catalog, '9999')).toBeUndefined()
  })
})
