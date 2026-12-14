// The owner must provision a dedicated, read-only Spotify authorisation.
// Never expose refresh/access tokens, local files, podcasts or playback context.
let token = "",
  expires = 0;
export async function GET() {
  const id = process.env.SPOTIFY_CLIENT_ID,
    secret = process.env.SPOTIFY_CLIENT_SECRET,
    refresh = process.env.SPOTIFY_REFRESH_TOKEN;
  const off = () =>
    new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  if (
    process.env.SHOW_SPOTIFY_PLAYBACK !== "true" ||
    !id ||
    !secret ||
    !refresh
  )
    return off();
  try {
    if (!token || Date.now() >= expires) {
      const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
        headers: {
          Authorization:
            "Basic " + Buffer.from(id + ":" + secret).toString("base64"),
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refresh,
        }),
      });
      if (!response.ok) return off();
      const credentials = await response.json();
      if (!credentials.access_token) return off();
      token = credentials.access_token;
      expires = Date.now() + 1000 * (credentials.expires_in - 90);
    }
    const res = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
        headers: { Authorization: "Bearer " + token },
      },
    );
    if (res.status === 401) token = "";
    if (res.status !== 200) return off();
    const data = await res.json(),
      song = data.item;
    if (
      !data.is_playing ||
      song?.type !== "track" ||
      song.is_local ||
      !/^\w{22}$/.test(song.id)
    )
      return off();
    return Response.json(
      {
        id: song.id,
        title: song.name,
        artist: song.artists
          .map((artist: { name: string }) => artist.name)
          .join(", "),
      },
      { headers: { "Cache-Control": "public, max-age=15, s-maxage=25" } },
    );
  } catch {
    return off();
  }
}
