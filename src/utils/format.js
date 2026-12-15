export function formatPokemonId(id) {
  return `#${String(id).padStart(3, '0')}`
}

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatLabel(text) {
  return text.split('-').map(capitalize).join(' ')
}

export function formatHeight(decimetres) {
  return `${(decimetres / 10).toFixed(1)} m`
}

export function formatWeight(hectograms) {
  return `${(hectograms / 10).toFixed(1)} kg`
}
