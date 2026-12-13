import { useMemo } from 'react'
import { buildEventView } from '../lib/eventView.js'
import { computeStarLayout } from '../lib/starLayout.js'
import EventDetailPanel from './EventDetailPanel.jsx'
import FilterRail from './FilterRail.jsx'
import TimelineStage from './TimelineStage.jsx'
import '../styles/timeline.css'

export { CATEGORY_COLORS, CATEGORY_GLOWS } from '../data/categories.js'
export { EVENT_METADATA } from '../data/eventMetadata.js'

function HistographyVisualization({
  events,
  viewMode,
  yearRange,
  onYearChange,
  onEventSelect,
  selectedEvent,
  activeCategories,
  onActiveCategoriesChange,
  searchQuery,
  onSearchQueryChange,
  searchScopes,
  onSearchScopesChange
}) {
  const view = useMemo(
    () => buildEventView({ events, yearRange, activeCategories, searchQuery, searchScopes, selectedEvent }),
    [activeCategories, events, searchQuery, searchScopes, selectedEvent, yearRange]
  )

  // Slots come from every event id, not the visible subset, so filtering a
  // category never reshuffles the constellation.
  const layout = useMemo(() => computeStarLayout(events.map((event) => event.id).sort((a, b) => a - b)), [events])

  return (
    <div className="histography-container">
      <div className="timeline-shell">
        <FilterRail
          view={view}
          yearRange={yearRange}
          searchQuery={searchQuery}
          searchScopes={searchScopes}
          activeCategories={activeCategories}
          selectedEvent={selectedEvent}
          onYearChange={onYearChange}
          onSearchQueryChange={onSearchQueryChange}
          onSearchScopesChange={onSearchScopesChange}
          onActiveCategoriesChange={onActiveCategoriesChange}
          onEventSelect={onEventSelect}
        />
        <TimelineStage viewMode={viewMode} layout={layout} view={view} selectedEvent={selectedEvent} onEventSelect={onEventSelect} />
      </div>

      {selectedEvent && <EventDetailPanel event={selectedEvent} relationshipGroups={view.relationshipGroups} onEventSelect={onEventSelect} />}
    </div>
  )
}

export default HistographyVisualization
