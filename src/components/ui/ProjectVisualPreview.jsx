const ProjectVisualPreview = ({ type, title }) => {
  return (
    <div className={`project-preview project-preview--${type}`} aria-hidden="true">
      <div className="preview-grid-bg" />

      {type === "ai-health" && (
        <div className="preview-stage">
          <div className="preview-chip">AI RECORD ENGINE</div>
          <div className="preview-pulse-bars">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="preview-mini-line" />
        </div>
      )}

      {type === "github-search" && (
        <div className="preview-stage">
          <div className="preview-search-bar">
            <span className="preview-dot" />
            <span className="preview-bar-fill" />
          </div>
          <div className="preview-node-row">
            <span className="preview-node" />
            <span className="preview-connector" />
            <span className="preview-node active" />
            <span className="preview-connector" />
            <span className="preview-node" />
          </div>
        </div>
      )}

      {type === "movie-search" && (
        <div className="preview-stage">
          <div className="preview-film-strip">
            <span />
            <span className="active" />
            <span />
          </div>
          <div className="preview-rating-row">
            <span className="preview-chip">IMDB API</span>
            <span className="preview-stars">★ ★ ★ ★</span>
          </div>
        </div>
      )}

      {type === "crud-system" && (
        <div className="preview-stage">
          <div className="preview-table-rows">
            <div className="preview-row">
              <span className="r-badge">C</span>
              <span className="r-line" />
            </div>
            <div className="preview-row">
              <span className="r-badge active">R</span>
              <span className="r-line short" />
            </div>
            <div className="preview-row">
              <span className="r-badge">U / D</span>
              <span className="r-line" />
            </div>
          </div>
        </div>
      )}

      {type === "async-flow" && (
        <div className="preview-stage">
          <div className="preview-async-track">
            <span className="async-step">await</span>
            <span className="async-arrow">→</span>
            <span className="async-step active">resolve()</span>
            <span className="async-arrow">→</span>
            <span className="async-step">UI</span>
          </div>
        </div>
      )}

      {type === "wrist-watch" && (
        <div className="preview-stage">
          <div className="preview-watch-dial">
            <span className="watch-hand-hour" />
            <span className="watch-hand-min" />
            <span className="watch-center" />
          </div>
        </div>
      )}

      {type === "resume-builder" && (
        <div className="preview-stage">
          <div className="preview-doc-card">
            <div className="doc-header-bar" />
            <div className="doc-line" />
            <div className="doc-line short" />
            <div className="doc-footer-row">
              <span className="preview-chip">PDF EXPORT</span>
            </div>
          </div>
        </div>
      )}

      {type === "expense-tracker" && (
        <div className="preview-stage">
          <div className="preview-chart-bars">
            <span style={{ height: "16px" }} />
            <span style={{ height: "28px" }} />
            <span className="active" style={{ height: "38px" }} />
            <span style={{ height: "22px" }} />
            <span className="active" style={{ height: "32px" }} />
          </div>
          <span className="preview-chip">BUDGET · ANALYTICS</span>
        </div>
      )}

      {type === "tts-automation" && (
        <div className="preview-stage">
          <div className="preview-audio-wave">
            <span />
            <span className="tall" />
            <span />
            <span className="tall" />
            <span />
            <span className="tall" />
            <span />
          </div>
          <span className="preview-chip">TTS PIPELINE</span>
        </div>
      )}

      <span className="preview-caption">{title.toUpperCase()}</span>
    </div>
  );
};

export default ProjectVisualPreview;
