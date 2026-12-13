import { describe, expect, it } from 'vitest'
import events from '../src/data/events.json'
import { ALL_SEARCH_SCOPES, buildEventView } from '../src/lib/eventView.js'

const viewFor = (overrides = {}) =>
  buildEventView({
    events,
    yearRange: [1712, 2025],
    activeCategories: [...new Set(events.map((event) => event.category))],
    searchQuery: '',
    searchScopes: ALL_SEARCH_SCOPES,
    selectedEvent: null,
    ...overrides
  })

describe('buildEventView', () => {
  it('applies the year range and category filter together', () => {
    const view = viewFor({ yearRange: [1950, 1970], activeCategories: ['civil_rights'] })

    expect(view.visibleEvents.length).toBeGreaterThan(0)
    for (const event of view.visibleEvents) {
      expect(event.date).toBeGreaterThanOrEqual(1950)
      expect(event.date).toBeLessThanOrEqual(1970)
      expect(event.category).toBe('civil_rights')
    }
    expect(view.startYear).toBe(1950)
    expect(view.endYear).toBe(1970)
  })

  it('searches the selected scopes only', () => {
    const byPerson = viewFor({ searchQuery: 'alicia garza', searchScopes: ['person'] })
    expect(byPerson.visibleEvents.map((event) => event.id)).toEqual([53])

    const byTitle = viewFor({ searchQuery: 'alicia garza', searchScopes: ['title'] })
    expect(byTitle.visibleEvents).toEqual([])

    const byPlace = viewFor({ searchQuery: 'minneapolis', searchScopes: ['place'] })
    expect(byPlace.visibleEvents.map((event) => event.id)).toEqual([57])
  })

  it('counts categories before the category filter and matches the insight count', () => {
    const view = viewFor({ yearRange: [2000, 2025], activeCategories: ['lgbtq'] })
    const eventsInRange = events.filter((event) => event.date >= 2000 && event.date <= 2025)
    const counted = view.categoryStats.reduce((total, item) => total + item.count, 0)

    expect(counted).toBe(eventsInRange.length)
    expect(view.visibleEvents.every((event) => event.category === 'lgbtq')).toBe(true)
    expect(view.insightCards[0].value).toBe(String(view.visibleEvents.length))
  })

  it('builds relationship groups from the selected event', () => {
    const selectedEvent = events.find((event) => event.id === 45)
    const view = viewFor({ selectedEvent })
    const influencedBy = view.relationshipGroups.find((group) => group.key === 'influencedBy')

    expect(influencedBy.events.map((event) => event.id)).toEqual([38, 41])
  })

  it('announces the active filters', () => {
    const view = viewFor({ yearRange: [1950, 1970], activeCategories: ['civil_rights'], searchQuery: 'voting' })

    expect(view.liveAnnouncement).toContain('filtered by search')
    expect(view.liveAnnouncement).toContain('filtered by category')
  })
})
