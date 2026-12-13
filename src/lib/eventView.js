import { EVENT_METADATA, MOVEMENT_LABELS, REGION_LABELS } from '../data/eventMetadata.js'

export const SEARCH_SCOPE_LABELS = {
  title: 'Title',
  person: 'Person',
  movement: 'Movement',
  place: 'Place'
}

export const ALL_SEARCH_SCOPES = Object.keys(SEARCH_SCOPE_LABELS)

const titleCase = (value) =>
  value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

export const formatCategoryLabel = titleCase

export const formatTagLabel = (tag, labels) => labels[tag] ?? titleCase(tag)

const decadeLabel = (year) => `${Math.floor(year / 10) * 10}s`

const sharesTag = (sourceTags, targetTags) => {
  if (sourceTags.length === 0 || targetTags.length === 0) {
    return false
  }

  const sourceSet = new Set(sourceTags)
  return targetTags.some((tag) => sourceSet.has(tag))
}

const matchesSearch = (event, query, scopes) => {
  const metadata = EVENT_METADATA[event.id]

  if (scopes.has('title') && `${event.title} ${event.description} ${event.wikiLink}`.toLowerCase().includes(query)) {
    return true
  }

  if (scopes.has('person') && metadata.people.some((person) => person.toLowerCase().includes(query))) {
    return true
  }

  if (scopes.has('movement') && metadata.movements.some((tag) => formatTagLabel(tag, MOVEMENT_LABELS).toLowerCase().includes(query))) {
    return true
  }

  if (scopes.has('place')) {
    const placeMatches = metadata.places.some((place) => place.toLowerCase().includes(query))
    const regionMatches = metadata.regions.some((tag) => formatTagLabel(tag, REGION_LABELS).toLowerCase().includes(query))
    if (placeMatches || regionMatches) {
      return true
    }
  }

  return false
}

const buildRelationshipGroups = (selectedEvent, events, eventsById) => {
  const selectedMetadata = EVENT_METADATA[selectedEvent.id]

  const influencedByEvents = selectedMetadata.influencedBy
    .map((id) => eventsById.get(id))
    .filter(Boolean)
    .sort((a, b) => a.date - b.date)

  const sameMovementEvents = events
    .filter((event) => event.id !== selectedEvent.id && sharesTag(selectedMetadata.movements, EVENT_METADATA[event.id].movements))
    .sort((a, b) => a.date - b.date)

  const sameRegionEvents = events
    .filter((event) => event.id !== selectedEvent.id && sharesTag(selectedMetadata.regions, EVENT_METADATA[event.id].regions))
    .sort((a, b) => a.date - b.date)

  return [
    { key: 'influencedBy', label: 'Influenced by', events: influencedByEvents },
    { key: 'sameMovement', label: 'Same movement', events: sameMovementEvents },
    { key: 'sameRegion', label: 'Same region', events: sameRegionEvents }
  ]
}

const buildInsightCards = (visibleEvents, searchMatchCount) => {
  if (visibleEvents.length === 0) {
    return [
      { label: 'Events In View', value: '0', detail: 'No events match current filters' },
      { label: 'Leading Category', value: 'None', detail: 'Try re-enabling categories' },
      { label: 'Peak Decade', value: 'N/A', detail: 'Adjust year range or search' },
      { label: 'Time Coverage', value: '0 years', detail: 'Expand the visible year range' }
    ]
  }

  const categoryCounts = {}
  const decadeCounts = {}

  visibleEvents.forEach((event) => {
    categoryCounts[event.category] = (categoryCounts[event.category] ?? 0) + 1
    const decade = Math.floor(event.date / 10) * 10
    decadeCounts[decade] = (decadeCounts[decade] ?? 0) + 1
  })

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]
  const topDecade = Object.entries(decadeCounts).sort((a, b) => b[1] - a[1])[0]
  const earliestYear = visibleEvents[0].date
  const latestYear = visibleEvents[visibleEvents.length - 1].date

  return [
    {
      label: 'Events In View',
      value: String(visibleEvents.length),
      detail: `${searchMatchCount} match search/range`
    },
    {
      label: 'Leading Category',
      value: formatCategoryLabel(topCategory[0]),
      detail: `${topCategory[1]} events in view`
    },
    {
      label: 'Peak Decade',
      value: decadeLabel(Number(topDecade[0])),
      detail: `${topDecade[1]} events cluster here`
    },
    {
      label: 'Time Coverage',
      value: `${latestYear - earliestYear} years`,
      detail: `${earliestYear} to ${latestYear}`
    }
  ]
}

export function buildEventView({ events, yearRange, activeCategories, searchQuery, searchScopes, selectedEvent }) {
  const [startYear, endYear] = yearRange
  const query = searchQuery.trim().toLowerCase()
  const allCategories = Array.from(new Set(events.map((event) => event.category)))
  const eventsById = new Map(events.map((event) => [event.id, event]))

  const yearEvents = events.filter((event) => event.date >= startYear && event.date <= endYear).sort((a, b) => a.date - b.date)
  const scopes = new Set(searchScopes)
  const searchEvents = query ? yearEvents.filter((event) => matchesSearch(event, query, scopes)) : yearEvents

  const activeSet = new Set(activeCategories)
  const visibleEvents = searchEvents.filter((event) => activeSet.has(event.category))
  const visibleCategories = Array.from(new Set(visibleEvents.map((event) => event.category)))

  const dates = events.map((event) => event.date)
  const minYear = Math.min(...dates)
  const maxYear = Math.max(...dates)

  let liveAnnouncement = `${visibleEvents.length} event${visibleEvents.length === 1 ? '' : 's'} in view`
  if (query) liveAnnouncement += ', filtered by search'
  if (activeCategories.length !== allCategories.length) liveAnnouncement += ', filtered by category'

  const searchCounts = {}
  searchEvents.forEach((event) => {
    searchCounts[event.category] = (searchCounts[event.category] ?? 0) + 1
  })
  const categoryStats = allCategories.map((category) => ({
    category,
    count: searchCounts[category] ?? 0
  }))

  return {
    minYear,
    maxYear,
    startYear,
    endYear,
    allCategories,
    visibleEvents,
    visibleCategories,
    categoryStats,
    insightCards: buildInsightCards(visibleEvents, searchEvents.length),
    relationshipGroups: selectedEvent ? buildRelationshipGroups(selectedEvent, events, eventsById) : [],
    liveAnnouncement
  }
}
