// =====================================================================
//  YOUR SITE CONTENT — this is the only file you need to edit.
// =====================================================================

// Bunny Stream library address: Bunny > Stream > your library > API > "CDN Hostname"
// Looks like: vz-1234abcd-567.b-cdn.net
const BUNNY_HOST = "vz-7fe9ee2a-e40.b-cdn.net";

// Photolog: your Cloudinary "Cloud name" (see README). Photos tagged "photolog" appear automatically.
const PHOTOLOG_CLOUD = "udfmgcur";
const PHOTOLOG_TAG = "Photolog";

// Text at the top left
const INFO = {
  name: "Alexander Hu-Haines",
  role: "Director/Creative Director",
  location: "Based in London, working worldwide",
  email: "alexander@huhaines.com",
  instagram: "https://www.instagram.com/huhaines"
};

// Sections and films, in the order they appear.
//   title = shown in the list on the left and in the play bar
//   bunny = the Video ID from Bunny Stream (leave "" until uploaded: it still shows in
//           the list on the left but no video appears until you add the ID)
//   crop  = true shows the film in the wide 2.6:1 crop
//   poster = optional own still, e.g. "media/vorem-poster.jpg" (otherwise Bunny's thumbnail)
//   photos = for a photo series instead of a video: a list of image files in the media folder,
//            shown as large as possible, one on top of another, e.g.
//            photos: ["media/pano-01.jpg", "media/pano-02.jpg"]
//   error  = show a grey box with this message instead of a video, e.g. error: "An error has occurred."
//   layout  = "feature" puts the first photo large and the rest side by side underneath
//   caption = optional lines of small text under the photos, e.g. ["Line one", "Line two"]
const SECTIONS = [
  {
    name: "Commissions",
    films: [
      { title: "Fimiguerrero - Too High (Dir) (2026)", bunny: "b56316f3-7d46-4bd1-a858-ff1f4c34f8ed", poster: "media/thumbs/fimi.jpg", preview: "media/previews/fimi.mp4" },
      { title: "Edward Skeletrix - Skeletrix Melodies 29 (Dir/CD) (2026)", bunny: "18e1f53e-1076-4fe4-9420-f5633cb80f04", poster: "media/thumbs/edward.jpg", preview: "media/previews/edward.mp4" },
      { title: "Photography series (Co-Dir w/ 020baby) (2026)",
        // first photo large, the rest side by side in a row underneath
        photos: ["media/020baby-01.jpg", "media/020baby-02.jpg", "media/020baby-03.jpg", "media/020baby-04.jpg"],
        layout: "feature",
        caption: ["Untitled", "Photographed & Styled by 020baby & Alexander Hu-Haines"] },
      { title: "Mayvi x Umru - Levels (Dir) (2026)", bunny: "8631334a-98bd-4a55-951c-efb7ca296565", poster: "media/thumbs/mayvi-2.jpg", preview: "media/previews/mayvi.mp4" },
      { title: "Photographic memory - Born7:7 (Dir) (2025)", bunny: "be1f3d48-5311-4c1b-9724-bf734fdf654e", poster: "media/thumbs/photographic-memory.jpg", preview: "media/previews/photographic-memory.mp4" },
      { title: "Mowalola x Jordan bts (Dir) (2026)", bunny: "ce8a78cf-a32f-4820-ad4b-31af130d239d", poster: "media/thumbs/mowalola.jpg", preview: "media/previews/mowalola-2.mp4" },
      { title: "Vorem - No money (Dir) (2025)", bunny: "5fb5135a-e8f4-46f3-b3c8-d9ccf7f2e2f0", poster: "media/thumbs/vorem.jpg", preview: "media/previews/vorem.mp4", crop: true },
      { title: "The twins - Turmeric (Dir) (2025)", bunny: "d0041d1b-2f7e-4f53-9b97-05479d08b57c", poster: "media/thumbs/twins.jpg", preview: "media/previews/twins-3.mp4" },
      { title: "Sixzino - Loser (Dir) (2026)", bunny: "d0264cf9-a614-47a5-b730-d8b799015a85", poster: "media/thumbs/loser.jpg", preview: "media/previews/loser-2.mp4" },
      { title: "Sixzino - Monster (Dir) (2026)", bunny: "651be512-1b12-4e9b-8353-8fb6a12bc4a3", poster: "media/thumbs/monster.jpg", preview: "media/previews/monster-3.mp4" },
      { title: "Sixzino - The Truth (Dir) (2026)", bunny: "a5fd8f3f-87d3-4155-8d17-9007d934ecf0", poster: "media/thumbs/truth-2.jpg", preview: "media/previews/truth-2.mp4" },
      { title: "Saska - Life (Co-Dir w/ 020baby) (2026)", bunny: "6c439cc5-6425-4e7e-be8c-b8b28809c7ce", poster: "media/thumbs/saska.jpg", preview: "media/previews/saska.mp4" }
    ]
  },
  {
    name: "Works",
    films: [
      { title: "Self pano portrait (2026)",
        photos: ["media/pano-self-portrait-01.jpg", "media/pano-self-portrait-02.jpg"],
        caption: ["Self pano portrait (2026)", "Live a little.. Not a lot", "essentials of essentials"] }
    ]
  },
  {
    name: "Archive",
    films: [
      { title: "Im heading out trailer (2021)", bunny: "9ed847f8-6440-4636-a9dc-c104b893071a", poster: "media/thumbs/heading-out.jpg", preview: "media/previews/heading-out-2.mp4" },
      { title: "Life by Blackberry (2021)", bunny: "0cd9c14d-7371-40d5-aedc-cb8b38fbb3e1", poster: "media/thumbs/blackberry.jpg", preview: "media/previews/blackberry.mp4" }
    ]
  },
  {
    name: "Photolog",
    photolog: true
  }
];
