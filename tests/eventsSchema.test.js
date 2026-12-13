import { describe, expect, it } from 'vitest'
import events from '../src/data/events.json'
import { CATEGORY_COLORS, CATEGORY_GLOWS, EVENT_METADATA } from '../src/components/HistographyVisualization.jsx'
import { MOVEMENT_LABELS, REGION_LABELS } from '../src/data/eventMetadata.js'

// Guards the dataset against malformed contributions. The visualization and
// URL deep-linking both assume these invariants hold.

const MIN_YEAR = 1700
const MAX_YEAR = 2026

describe('events.json dataset', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(events)).toBe(true)
    expect(events.length).toBeGreaterThan(0)
  })

  it('has unique integer ids', () => {
    const ids = events.map((event) => event.id)
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index)
    expect(duplicates, `duplicate ids: ${duplicates.join(', ')}`).toEqual([])
    for (const event of events) {
      expect(typeof event.id, `event id must be a number: ${JSON.stringify(event.id)}`).toBe('number')
    }
  })

  it('has non-empty titles and descriptions', () => {
    for (const event of events) {
      expect(typeof event.title === 'string' && event.title.trim().length > 0, `bad title on event ${event.id}`).toBe(true)
      expect(typeof event.description === 'string' && event.description.trim().length > 0, `bad description on event ${event.id} (${event.title})`).toBe(true)
    }
  })

  it('has dates within 1700-2026 matching the display year', () => {
    for (const event of events) {
      expect(Number.isInteger(event.date), `date must be an integer year on event ${event.id}`).toBe(true)
      expect(event.date >= MIN_YEAR && event.date <= MAX_YEAR, `date ${event.date} out of range on event ${event.id} (${event.title})`).toBe(true)
      // Display year may carry an approximation prefix like "c. 1730".
      const yearDigits = String(event.year).replace(/^c\.\s*/, '')
      expect(event.year, `year field must be a string on event ${event.id}`).toBeTypeOf('string')
      expect(yearDigits, `year "${event.year}" disagrees with date ${event.date} on event ${event.id}`).toBe(String(event.date))
    }
  })

  it('uses consistent snake_case categories from a stable set', () => {
    const validCategories = new Set(['arts', 'civil_rights', 'disability', 'indigenous', 'labor', 'lgbtq', 'resistance', 'science', 'women'])
    for (const event of events) {
      expect(
        validCategories.has(event.category),
        `unknown category "${event.category}" on event ${event.id} (${event.title}); ` + 'add it to this test and the UI legend together'
      ).toBe(true)
    }
  })

  it('stores Wikipedia article titles (not URLs) in wikiLink', () => {
    // wikiLink holds the article TITLE; the detail view builds
    // https://en.wikipedia.org/wiki/<title> from it.
    for (const event of events) {
      expect(typeof event.wikiLink === 'string' && event.wikiLink.trim().length > 0, `wikiLink must be a non-empty article title on event ${event.id}`).toBe(
        true
      )
      expect(event.wikiLink.startsWith('http'), `wikiLink should be a title, not a URL, on event ${event.id}: ${event.wikiLink}`).toBe(false)
    }
  })

  it('has EVENT_METADATA for every event id', () => {
    // Search scopes, related-events, and tags silently return nothing when
    // an id is missing from the map — this drift happened once already.
    const missing = events.map((event) => event.id).filter((id) => !(id in EVENT_METADATA))
    expect(missing, `events missing metadata: ${missing.join(', ')}`).toEqual([])
  })

  it('has no metadata entries for ids that are not events', () => {
    const eventIds = new Set(events.map((event) => event.id))
    const orphans = Object.keys(EVENT_METADATA).filter((id) => !eventIds.has(Number(id)))
    expect(orphans, `metadata for ids with no event: ${orphans.join(', ')}`).toEqual([])
  })

  it('keys the metadata to the event it describes', () => {
    // The dataset went from 22 events to 60 and the ids were renumbered, so
    // the first 22 metadata entries pointed at the wrong events for months.
    // These pairs are the guard: one known person per event, spread across
    // both halves of the id range.
    const known = [
      [1, null],
      [2, 'Nanny of the Maroons'],
      [6, 'Toussaint Louverture'],
      [11, 'Frederick Douglass'],
      [14, 'Harriet Tubman'],
      [17, 'Kate Sheppard'],
      [21, 'Yuri Kochiyama'],
      [23, 'Zora Neale Hurston'],
      [48, 'Disability Rights Movement'],
      [58, null]
    ]
    for (const [id, person] of known) {
      const title = events.find((event) => event.id === id).title
      const people = EVENT_METADATA[id].people
      if (person === null) {
        expect(people, `event ${id} (${title}) should not claim a person`).toEqual([])
        continue
      }
      expect(people, `event ${id} is "${title}" but its metadata names ${people.join(', ') || 'nobody'}`).toContain(person)
    }
  })

  it('labels every movement and region tag it uses', () => {
    // An unlabelled tag renders raw in the detail panel and never matches a
    // search scope, so the tag maps and the data have to move together.
    for (const [id, metadata] of Object.entries(EVENT_METADATA)) {
      expect(metadata.regions.length, `event ${id} has no region`).toBeGreaterThan(0)
      expect(metadata.movements.length, `event ${id} has no movement`).toBeGreaterThan(0)
      for (const movement of metadata.movements) {
        expect(MOVEMENT_LABELS[movement], `event ${id} uses unlabelled movement "${movement}"`).toBeTruthy()
      }
      for (const region of metadata.regions) {
        expect(REGION_LABELS[region], `event ${id} uses unlabelled region "${region}"`).toBeTruthy()
      }
      for (const target of metadata.influencedBy) {
        expect(
          events.some((event) => event.id === target),
          `event ${id} says it was influenced by ${target}, which is not an event`
        ).toBe(true)
      }
    }
  })

  it('has a color and glow for every category in the dataset', () => {
    // New categories must land here AND in the UI maps together; the fallback
    // teal makes several categories visually indistinguishable.
    const categories = [...new Set(events.map((event) => event.category))]
    for (const category of categories) {
      expect(CATEGORY_COLORS[category], `no color for ${category}`).toBeTruthy()
      expect(CATEGORY_GLOWS[category], `no glow for ${category}`).toBeTruthy()
    }
  })
})
