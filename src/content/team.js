// The whole team, for the Team page (#/team). Roles as in the roles docket / Issue 03.
// Photos: src/assets/images/team/<name in lowercase with dashes>.jpg (e.g. "Amna Billoo" -> amna-billoo.jpg); no photo shows an initial.
// `as`: other ways the person's name is written in the issues' credits (so their work is listed under them).
export const TEAM = [
  { dept: "Editors", people: [
    { name: "Fatima Akbar Khan", role: "Editor-in-Chief", as: ["Fatima"], lead: true },
    { name: "Kashaf Shahid", role: "Deputy Editor", as: ["Kashaf"], lead: true },
    { name: "Amna Billoo", role: "Sub-Editor and Writer" },
    { name: "Insiya Bakali", role: "Sub-Editor" },
    { name: "Hussain Mehdi", role: "Sub-Editor", as: ["Hussain"] },
  ] },
  { dept: "Writers", people: [
    { name: "Fatima Zahid", role: "Writer" },
    { name: "Natalia Anwar Malik", role: "Writer", as: ["Natalia"] },
    { name: "Mashal Irfan", role: "Writer" },
    { name: "Subhan Ali", role: "Writer" },
    { name: "Alesha Mushtaq", role: "Writer", as: ["Alesha"] },
  ] },
  { dept: "Reporters", people: [
    { name: "Alizay Khanzada", role: "Reporter" },
    { name: "Minahil Khan", role: "Reporter" },
    { name: "Ashiq Hussain", role: "Reporter", as: ["Ashiq"] },
    { name: "Fatima Javed", role: "Reporter" },
  ] },
  { dept: "Photography & Media", people: [
    { name: "Javeria Tariq", role: "Photography & Media", as: ["Javeria"] },
    // `work`: a contribution list the person sent themselves; shown instead of the lines read from the credits.
    { name: "Mymnah Faraz", role: "Photography & Media", as: ["Mymnah"], work: [
      { issue: "Issue 01", area: "Photography", text: "photographs of food and food places around campus" },
      { issue: "Issue 02", area: "Photography", text: "photographs for the Kartarpur article" },
      { issue: "Issue 03", area: "Photography", text: "photographs for the running article" },
      { issue: "All issues", area: "Content collection", text: "collected photos across all three issues to go with the articles" },
    ] },
    { name: "Jahangeer Khan", role: "Photography & Media" },
  ] },
  { dept: "Social Media", people: [
    { name: "Yumna Junaid", role: "Social Media" },
    { name: "Khadija Sajid", role: "Social Media" },
    { name: "Zaynab Fateh", role: "Social Media", as: ["Zainab Tiwana", "Zaynab Tiwana"] },
  ] },
  { dept: "Website", people: [
    { name: "Muhammad Hamdan", role: "Website" },
    { name: "M. Suleman Khan", role: "Website", as: ["Suleman Khan"] },
  ] },
];

// Shown under the Website team on the Team page, in their own words.
export const WEBSITE_STORY = {
  title: "How we made this website",
  steps: [
    "We made a simple website using HTML, CSS and a little JavaScript.",
    "First, we planned the layout and decided what content each section would have.",
    "Then we wrote the HTML to build the structure, including the headings, text, images and links.",
    "After that, we used CSS for the colours, fonts and spacing, and JavaScript for small interactive features.",
    "Finally, we tested the pages on a phone and a laptop, fixed the errors and published it online.",
  ],
};
