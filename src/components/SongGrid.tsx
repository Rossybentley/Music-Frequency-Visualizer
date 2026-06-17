import type { Song } from "../types/Song";
import "../styles/SongGrid.css";

type Props = {
  songs: Song[];
  selectedSongId: number | null;
  onSelect: (song: Song) => void;
};

function SongGrid({ songs, selectedSongId, onSelect }: Props) {
  if (songs.length === 0) {
    return (
      <section className="results-section" aria-label="Search results">
        <div className="results-empty">
          <p>Search for a song to see results here.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="results-section" aria-label="Search results">
      <div className="results-header">
        <h2>Results</h2>
        <p className="results-count">
          {songs.length} {songs.length === 1 ? "track" : "tracks"}
        </p>
      </div>

      <div className="song-grid">
        {songs.map((song) => {
          const isSelected = song.id === selectedSongId;

          return (
            <button
              key={song.id}
              type="button"
              onClick={() => onSelect(song)}
              className={`song-card${isSelected ? " song-card--selected" : ""}`}
              aria-pressed={isSelected}
              aria-label={`Play ${song.title} by ${song.artist}`}
            >
              <div className="song-card__artwork-wrap">
                <img
                  className="song-card__artwork"
                  src={song.artwork}
                  alt=""
                  loading="lazy"
                />
                <div className="song-card__play-hint" aria-hidden="true">
                  <span className="song-card__play-icon">▶</span>
                </div>
              </div>

              <div className="song-card__meta">
                <h3 className="song-card__title">{song.title}</h3>
                <p className="song-card__artist">{song.artist}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default SongGrid;
