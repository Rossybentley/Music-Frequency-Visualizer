import type { Song } from "../types/Song";

export async function searchSongs(query: string): Promise<Song[]> {
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=25`,
  );

  const data = await response.json();

  return data.results
    .filter(
      (track: { previewUrl?: string }) =>
        typeof track.previewUrl === "string" && track.previewUrl.length > 0,
    )
    .map(
      (track: {
        trackId: number;
        trackName: string;
        artistName: string;
        artworkUrl100: string;
        previewUrl: string;
      }) => ({
        id: track.trackId,
        title: track.trackName,
        artist: track.artistName,
        artwork: track.artworkUrl100,
        previewUrl: track.previewUrl,
      }),
    );
}
