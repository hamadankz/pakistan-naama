// ISSUE 01 · PHOTOS — the media team's café photos for the coffee story.
// They come from the Google Drive folder shared in the group on 23 October 2026 (added to the site in December 2026).
// File names: src/assets/images/issue1/cafes/c-NN.jpg (NN = the photo's place in that Drive folder).
// To add a photo: put it in that folder, then add a line to `photos` below.

const P = (n, cap) => ({ id: `c-${n}`, src: `images/issue1/cafes/c-${n}.jpg`, cap, credit: "Photo: media team" });

const ISSUE_01_PHOTOS = {
  title: "Lahore's Cafés, in Pictures",
  dek: "The media team's photos from the cafés behind this issue's main story.",
  by: "the media team",

  // Gallery order. Café names are only given where a sign or cup shows them.
  photos: [
    P("09", "Outdoor tables at Third Culture Coffee"),
    P("10", "A game of Jenga by the café window"),
    P("24", "“Coffee is the most important meal of the day”"),
    P("02", "Pastries under glass at the counter"),
    P("16", "A latte, an iced drink and a laptop"),
    P("28", "Armchairs under the Artisan neon sign"),
    P("14", "The front of Third Culture Coffee"),
    P("08", "Two iced matchas"),
    P("04", "Adding a line to the café's message wall"),
    P("05", "Coffee and craft supplies on one table"),
    P("13", "Polaroids and tote bags behind the counter"),
    P("12", "Iced coffees from Third Culture Coffee"),
    P("18", "A black coffee, flowers and a tissue box"),
    P("31", "Sticky notes on the Bunker Discussion Forum wall"),
    P("21", "An exposed-brick wall"),
    P("26", "A mirror, flowers and a wall of old signs"),
    P("27", "A pour-over bar and a coffee flavour wheel"),
    P("01", "A hot cup and an iced coffee by the window"),
    P("25", "Matcha, a cappuccino, a doughnut and a pastry"),
    P("32", "Toasted sandwiches and iced coffees"),
    P("33", "Chalkboard menus, sticky notes and a coffee machine"),
    P("34", "Iced drinks, dessert and a slice of loaf cake"),
    P("03", "Paintings and an easel in the café's art corner"),
    P("06", "A stuffed cat keeps a seat at the table"),
    P("07", "A café's glass front"),
    P("15", "Decorating a cup with stickers and gems"),
    P("17", "An iced matcha among the plants"),
    P("19", "Friends by the window"),
    P("22", "An iced coffee on a yellow book"),
    P("29", "A quiet, minimal café"),
    P("30", "“Choose yourself”: a painted card held up to a mural"),
  ],

  // A 3-second clip from the same folder, shown after the photos.
  clip: { src: "video/issue1-cafe-counter.mp4", cap: "Behind the counter (a 3-second clip)", credit: "Video: media team" },

  // The photo at the top of a story (also on its page in the book).
  covers: { "main-story": "c-10", "report-1": "c-02" },

  // Photos inside a story, placed right after the paragraph that starts with these words.
  inline: {
    "main-story": [
      { after: "Walk down any commercial lane", photo: "c-24" },
      { after: "The numbers on the menu", photo: "c-16" },
      { after: "For many students, the café", photo: "c-05" },
      { after: "None of this makes coffee the villain", photo: "c-31" },
    ],
  },
};

export default ISSUE_01_PHOTOS;
