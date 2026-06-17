import { useEffect, useRef, useState } from "react";
import AudioPlayer from "./components/AudioPlayer";
import SearchBar from "./components/SearchBar";
import SongGrid from "./components/SongGrid";
import Visualizer from "./components/Visualizer";
import { searchSongs } from "./services/itunes";
import type { Song } from "./types/Song";

function App() {
  const visualizerRef = useRef<HTMLElement>(null);

  const [songs, setSongs] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  const handleSearch = async (query: string) => {
    const results = await searchSongs(query);
    setSongs(results);
  };

  const handleSongSelect = (song: Song) => {
    setCurrentSong(song);
    setAudioUrl(song.previewUrl);
    setFileName(song.title);
  };

  useEffect(() => {
    if (!audioUrl) return;

    requestAnimationFrame(() => {
      visualizerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [audioUrl]);

  return (
    <div className="app">
      <SearchBar onSearch={handleSearch} />

      <AudioPlayer
        song={currentSong}
        setAudioUrl={(url) => {
          setCurrentSong(null);
          setAudioUrl(url);
        }}
        setFileName={setFileName}
      />

      <SongGrid
        songs={songs}
        selectedSongId={currentSong?.id ?? null}
        onSelect={handleSongSelect}
      />

      {audioUrl && (
        <section
          ref={visualizerRef}
          id="visualizer"
          className="visualizer-section"
          aria-label="Music visualizer"
        >
          <Visualizer key={audioUrl} audioUrl={audioUrl} fileName={fileName} />
        </section>
      )}
    </div>
  );
}

export default App;
