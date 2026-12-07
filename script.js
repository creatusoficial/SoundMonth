const form = document.getElementById("recapForm");
const demoBtn = document.getElementById("demoBtn");
const recapSection = document.getElementById("recapSection");
const storyCard = document.getElementById("storyCard");
const storyBody = document.getElementById("storyBody");
const cardCounter = document.getElementById("cardCounter");
const cardMonthFooter = document.getElementById("cardMonthFooter");
const prevCardBtn = document.getElementById("prevCardBtn");
const nextCardBtn = document.getElementById("nextCardBtn");
const openPlaylistBtn = document.getElementById("openPlaylistBtn");
const copyListBtn = document.getElementById("copyListBtn");
const statusMsg = document.getElementById("statusMsg");

const themes = ["theme-crimson", "theme-violet", "theme-sunset", "theme-neon"];

let cards = [];
let currentIndex = 0;
let currentTracks = [];
let currentMonth = "December 2026";

function extractYouTubeId(url) {
  if (!url) return null;
  const cleanUrl = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/
  ];
  for (const regex of patterns) {
    const match = cleanUrl.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

function buildPlaylistUrl(tracks) {
  const ids = tracks
    .map((t) => extractYouTubeId(t.url))
    .filter(Boolean);

  if (ids.length === 0) return null;
  return `https://www.youtube.com/watch_videos?video_ids=${ids.join(",")}`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function buildCards(month, artist, vibe, tracks) {
  const leadTrack = tracks[0] || { title: "Your Top Song", url: "" };
  const listItemsHtml = tracks
    .map((track, idx) => `<li>#${idx + 1} · ${escapeHtml(track.title)}</li>`)
    .join("");

  return [
    {
      theme: themes[0],
      html: `
        <span class="story-kicker">Your Monthly Sound</span>
        <h2 class="story-headline">${escapeHtml(month)}</h2>
        <p class="story-sub">${escapeHtml(vibe || "Every replay tells a story.")}</p>
      `
    },
    {
      theme: themes[1],
      html: `
        <span class="story-kicker">#1 Track on Repeat</span>
        <h2 class="story-headline">${escapeHtml(leadTrack.title)}</h2>
        <p class="story-sub">Your most replayed sound this month.</p>
      `
    },
    {
      theme: themes[2],
      html: `
        <span class="story-kicker">Top ${tracks.length} Rotation</span>
        <h2 class="story-headline">Heavy Rotation</h2>
        <ul class="top-list">${listItemsHtml}</ul>
      `
    },
    {
      theme: themes[3],
      html: `
        <span class="story-kicker">Artist Spotlight</span>
        <h2 class="story-headline">${escapeHtml(artist)}</h2>
        <p class="story-sub">SoundMonth · ${escapeHtml(month)}</p>
      `
    }
  ];
}

function renderCard(index) {
  if (!cards.length) return;
  currentIndex = (index + cards.length) % cards.length;
  const card = cards[currentIndex];

  themes.forEach((t) => storyCard.classList.remove(t));
  storyCard.classList.add(card.theme);
  storyBody.innerHTML = card.html;
  cardCounter.textContent = `${currentIndex + 1} / ${cards.length}`;
  cardMonthFooter.textContent = currentMonth;
}

function collectTracksFromForm() {
  const rows = [1, 2, 3, 4, 5];
  const tracks = [];

  for (const num of rows) {
    const title = document.getElementById(`t${num}Title`).value.trim();
    const url = document.getElementById(`t${num}Url`).value.trim();
    if (title) {
      tracks.push({ title, url });
    }
  }
  return tracks;
}

function updatePlaylistButton(tracks) {
  const playlistUrl = buildPlaylistUrl(tracks);
  if (playlistUrl) {
    openPlaylistBtn.href = playlistUrl;
    openPlaylistBtn.classList.remove("disabled");
    statusMsg.textContent = "Playlist ready with 1 tap on YouTube.";
  } else {
    openPlaylistBtn.href = "#";
    openPlaylistBtn.classList.add("disabled");
    statusMsg.textContent = "Tip: add YouTube links to enable the 1-tap playlist.";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  currentMonth = document.getElementById("monthInput").value.trim() || "Monthly Recap";
  const artist = document.getElementById("artistInput").value.trim() || "Top Artist";
  const vibe = document.getElementById("vibeInput").value.trim();
  currentTracks = collectTracksFromForm();

  if (!currentTracks.length) {
    currentTracks = [{ title: "My Favorite Track", url: "" }];
  }

  cards = buildCards(currentMonth, artist, vibe, currentTracks);
  recapSection.classList.remove("hidden");
  renderCard(0);
  updatePlaylistButton(currentTracks);
  recapSection.scrollIntoView({ behavior: "smooth" });
});

demoBtn.addEventListener("click", () => {
  document.getElementById("monthInput").value = "December 2026";
  document.getElementById("artistInput").value = "Jonas Brothers";
  document.getElementById("vibeInput").value = "Late Night Pop & Summer Vibes";

  const sample = [
    { title: "Sucker", url: "https://youtu.be/CnAmeh0-Eabo" },
    { title: "No Time to Talk", url: "" },
    { title: "Loved You Better", url: "" },
    { title: "Adiós", url: "" },
    { title: "Tú sin yo", url: "" }
  ];

  sample.forEach((item, idx) => {
    const n = idx + 1;
    document.getElementById(`t${n}Title`).value = item.title;
    document.getElementById(`t${n}Url`).value = item.url;
  });

  form.dispatchEvent(new Event("submit"));
});

prevCardBtn.addEventListener("click", () => renderCard(currentIndex - 1));
nextCardBtn.addEventListener("click", () => renderCard(currentIndex + 1));

copyListBtn.addEventListener("click", async () => {
  if (!currentTracks.length) return;
  const lines = currentTracks.map((t, i) =>
    `${i + 1}. ${t.title}${t.url ? ` - ${t.url}` : ""}`
  );
  const text = `SoundMonth (${currentMonth})\n${lines.join("\n")}`;

  try {
    await navigator.clipboard.writeText(text);
    statusMsg.textContent = "Tracklist copied to clipboard.";
  } catch {
    statusMsg.textContent = "Could not auto-copy on this browser.";
  }
});
