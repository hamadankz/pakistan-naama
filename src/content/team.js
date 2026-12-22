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
    { name: "Ashiq", role: "Reporter" },
    { name: "Fatima Javed", role: "Reporter" },
  ] },
  { dept: "Photography & Media", people: [
    { name: "Javeria Tariq", role: "Photography & Media", as: ["Javeria"] },
    { name: "Mymnah Faraz", role: "Photography & Media", as: ["Mymnah"] },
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
