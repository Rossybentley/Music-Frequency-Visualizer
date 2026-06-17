import type { ChangeEvent } from "react";
import type { Song } from "../types/Song";

type Props = {
  song: Song | null;
  setAudioUrl: (url: string) => void;
  setFileName: (name: string) => void;
};
function AudioPlayer({ song, setAudioUrl, setFileName }: Props) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const url = URL.createObjectURL(file);

    setAudioUrl(url);
    setFileName(file.name);
  };

  return (
    <div>
      {song && (
        <p className="selected-song">
          Selected: {song.title} — {song.artist}
        </p>
      )}

      <div className="upload-container">
        <label htmlFor="audio-upload" className="upload-btn">
          🎵 Upload Local File
        </label>

        <input
          id="audio-upload"
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          hidden
        />
      </div>
    </div>
  );
}

export default AudioPlayer;
