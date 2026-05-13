import { getFeaturedPersonas } from './helpers'

export const featuredPersonas = getFeaturedPersonas()

export function getPersonaLabel(id) {
  return featuredPersonas.find((item) => item.id === id)?.name ?? 'Full Council'
}
