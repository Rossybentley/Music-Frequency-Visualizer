import type { Song } from "../types/Song";

type Props = {
  queue: Song[];
  onSelect: (song: Song) => void;
};

function Queue({ queue, onSelect }: Props) {
  return (
    <div className="queue">
      <h3>Queue</h3>

      {queue.map((song) => (
        <div key={song.id} onClick={() => onSelect(song)}>
          {song.title}
        </div>
      ))}
    </div>
  );
}

export default Queue;
