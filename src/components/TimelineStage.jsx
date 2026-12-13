import { CATEGORY_COLORS } from '../data/categories.js'
import { useCanvasInteraction } from '../hooks/useCanvasInteraction.js'
import { formatCategoryLabel } from '../lib/eventView.js'

function TimelineStage({ viewMode, layout, view, selectedEvent, onEventSelect }) {
  const {
    canvasRef,
    tooltip,
    exportUnavailable,
    handleExport,
    handleCanvasMouseMove,
    handleCanvasMouseLeave,
    handleCanvasClick,
    handleCanvasTouchStart,
    handleCanvasTouchMove,
    handleCanvasTouchEnd,
    handleCanvasTouchCancel,
    handleCanvasKeyDown
  } = useCanvasInteraction({
    viewMode,
    layout,
    visibleEvents: view.visibleEvents,
    startYear: view.startYear,
    endYear: view.endYear,
    selectedEvent,
    onEventSelect
  })

  return (
    <div className="timeline-stage">
      <div className="year-badge">
        {view.startYear} - {view.endYear}
      </div>

      <button type="button" className="export-png-button" onClick={handleExport}>
        Export PNG
      </button>
      {exportUnavailable && (
        <p className="export-unavailable" role="status">
          Image export isn&apos;t available in this browser.
        </p>
      )}

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {view.liveAnnouncement}
      </div>

      <div className="insights-panel" role="region" aria-label="Live timeline insights">
        {view.insightCards.map((card) => (
          <article key={card.label} className="insight-card">
            <p className="insight-label">{card.label}</p>
            <p className="insight-value">{card.value}</p>
            <p className="insight-detail">{card.detail}</p>
          </article>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        className="event-canvas"
        tabIndex={0}
        role="img"
        aria-label="Interactive visualization of curated historical events. Use arrow keys to move through points and Enter to open a selected event."
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        onClick={handleCanvasClick}
        onTouchStart={handleCanvasTouchStart}
        onTouchMove={handleCanvasTouchMove}
        onTouchEnd={handleCanvasTouchEnd}
        onTouchCancel={handleCanvasTouchCancel}
        onKeyDown={handleCanvasKeyDown}
      />

      {view.visibleEvents.length === 0 && (
        <div className="empty-state" role="status" aria-live="polite">
          <h3>No voices match this filter</h3>
          <p>Expand the year range, broaden search terms, or re-enable categories to continue the story.</p>
        </div>
      )}

      <div className="legend">
        {view.visibleCategories.map((category) => (
          <span key={category} className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: CATEGORY_COLORS[category] }}></span>
            {formatCategoryLabel(category)}
          </span>
        ))}
      </div>

      {tooltip && (
        <div
          className="hover-tooltip"
          style={{
            display: 'block',
            left: `${tooltip.left}px`,
            top: `${tooltip.top}px`
          }}
        >
          <strong>{tooltip.event.title}</strong>
          <p>{tooltip.event.year}</p>
          <p>{tooltip.event.description.substring(0, 100)}...</p>
        </div>
      )}
    </div>
  )
}

export default TimelineStage
