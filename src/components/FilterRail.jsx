import { SEARCH_SCOPE_LABELS, formatCategoryLabel } from '../lib/eventView.js'

function FilterRail({
  view,
  yearRange,
  searchQuery,
  searchScopes,
  activeCategories,
  selectedEvent,
  onYearChange,
  onSearchQueryChange,
  onSearchScopesChange,
  onActiveCategoriesChange,
  onEventSelect
}) {
  const [startYear, endYear] = yearRange

  const toggleCategory = (category) => {
    onActiveCategoriesChange((previous) => {
      if (previous.includes(category)) {
        return previous.filter((item) => item !== category)
      }

      return [...previous, category]
    })
  }

  const toggleSearchScope = (scope) => {
    onSearchScopesChange((previous) => {
      if (previous.includes(scope)) {
        return previous.length === 1 ? previous : previous.filter((item) => item !== scope)
      }

      return [...previous, scope]
    })
  }

  const handleStartYearChange = (event) => {
    const nextStart = Number(event.target.value)
    onYearChange([Math.min(nextStart, endYear), endYear])
  }

  const handleEndYearChange = (event) => {
    const nextEnd = Number(event.target.value)
    onYearChange([startYear, Math.max(nextEnd, startYear)])
  }

  return (
    <aside className="category-rail" aria-label="Category and search controls">
      <h2 className="rail-title">Unheard Voices</h2>
      <p className="rail-range">
        {view.minYear}-{view.maxYear}
      </p>

      <div className="search-controls">
        <label className="search-label" htmlFor="event-search">
          Search
        </label>
        <div className="search-input-row">
          <input
            id="event-search"
            className="search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search events, people, movements, places"
          />
          {searchQuery.trim().length > 0 && (
            <button className="search-clear-btn" type="button" onClick={() => onSearchQueryChange('')}>
              Clear
            </button>
          )}
        </div>

        <div className="scope-grid" role="group" aria-label="Search scope">
          {Object.entries(SEARCH_SCOPE_LABELS).map(([scope, label]) => {
            const isActive = searchScopes.includes(scope)
            return (
              <button
                key={scope}
                type="button"
                className={`scope-chip ${isActive ? 'active' : ''}`}
                aria-pressed={isActive}
                onClick={() => toggleSearchScope(scope)}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="rail-groups">
        {view.categoryStats.map((item) => {
          const isActive = activeCategories.includes(item.category)
          return (
            <button
              key={item.category}
              type="button"
              className={`rail-category ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => toggleCategory(item.category)}
            >
              <span>{formatCategoryLabel(item.category)}</span>
              <span>{item.count}</span>
            </button>
          )
        })}
      </div>

      <div className="time-slider-container">
        <div className="slider-years">
          <div>Start {Math.floor(startYear)}</div>
          <div>End {Math.floor(endYear)}</div>
        </div>
        <label className="visually-hidden" htmlFor="start-year-slider">
          Start year
        </label>
        <input id="start-year-slider" type="range" min={view.minYear} max={endYear} value={startYear} onChange={handleStartYearChange} className="time-slider" />
        <label className="visually-hidden" htmlFor="end-year-slider">
          End year
        </label>
        <input
          id="end-year-slider"
          type="range"
          min={startYear}
          max={view.maxYear}
          value={endYear}
          onChange={handleEndYearChange}
          className="time-slider time-slider-secondary"
        />
      </div>

      <div className="events-count">{view.visibleEvents.length} events in view</div>

      <section className="event-browser" aria-label="Keyboard and screen reader event list">
        <h3 className="event-browser-title">Browse Events</h3>
        {view.visibleEvents.length === 0 ? (
          <p className="event-browser-empty">No events to browse with current filters.</p>
        ) : (
          <ul className="event-browser-list">
            {view.visibleEvents.map((event) => {
              const isSelected = selectedEvent?.id === event.id
              return (
                <li key={event.id}>
                  <button type="button" className={`event-browser-item ${isSelected ? 'active' : ''}`} onClick={() => onEventSelect(event)}>
                    <span className="event-browser-year">{event.year}</span>
                    <span className="event-browser-name">{event.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </aside>
  )
}

export default FilterRail
