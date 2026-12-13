import { EVENT_METADATA, MOVEMENT_LABELS, REGION_LABELS } from '../data/eventMetadata.js'
import { formatCategoryLabel, formatTagLabel } from '../lib/eventView.js'

function EventDetailPanel({ event, relationshipGroups, onEventSelect }) {
  const metadata = EVENT_METADATA[event.id]
  const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(event.wikiLink.replaceAll(' ', '_'))}`

  return (
    <div className="event-detail-panel" role="dialog" aria-modal="true" aria-labelledby="event-detail-title">
      <button className="close-btn" type="button" aria-label="Close event details" onClick={() => onEventSelect(null)}>
        ×
      </button>
      <h2 id="event-detail-title">{event.title}</h2>
      <p className="year">{event.year}</p>
      <p className="category">{formatCategoryLabel(event.category)}</p>
      <p className="description">{event.description}</p>

      {(metadata.movements.length > 0 || metadata.regions.length > 0) && (
        <div className="event-meta-pills" role="group" aria-label="Event tags">
          {metadata.movements.map((movement) => (
            <span key={movement} className="meta-pill">
              {formatTagLabel(movement, MOVEMENT_LABELS)}
            </span>
          ))}
          {metadata.regions.map((region) => (
            <span key={region} className="meta-pill region">
              {formatTagLabel(region, REGION_LABELS)}
            </span>
          ))}
        </div>
      )}

      <div className="related-events" role="region" aria-label="Related events">
        {relationshipGroups.map((group) => (
          <section key={group.key} className="related-group">
            <h3>{group.label}</h3>
            {group.events.length === 0 ? (
              <p className="related-empty">No linked events available.</p>
            ) : (
              <ul className="related-list">
                {group.events.slice(0, 4).map((relatedEvent) => (
                  <li key={`${group.key}-${relatedEvent.id}`}>
                    <button type="button" onClick={() => onEventSelect(relatedEvent)}>
                      <span>{relatedEvent.year}</span>
                      <span>{relatedEvent.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <a className="source-link" href={wikiUrl} target="_blank" rel="noreferrer">
        Open source reference
      </a>
    </div>
  )
}

export default EventDetailPanel
