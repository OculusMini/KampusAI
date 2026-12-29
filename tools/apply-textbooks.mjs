// User-provided textbook supplements. Stable routes preserve student progress.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const spec = JSON.parse(fs.readFileSync(path.join(root, "curriculum/textbooks/lessons.json"), "utf8"));
const marker = "\n/* KAMPUSAI TEXTBOOK ADDITIONS — tools/apply-textbooks.mjs */";
const courses = new Map();
for (const file of fs.readdirSync(path.join(root, "js/data/content")).filter(file => file.endsWith(".js"))) {
  const rel = "js/data/content/" + file;
  const source = fs.readFileSync(path.join(root, rel), "utf8").split(marker)[0];
  const ctx = {App: {data: {}}};
  vm.runInNewContext(source, ctx, {filename: rel});
  for (const [key, units] of Object.entries(ctx.App.data.content || {})) courses.set(key, {rel, source, units});
}
const unitNames = {
  "meb-trigonometri": ["Ders kitabı · Trigonometrik fonksiyonlar", "Textbook · Trigonometric functions"],
  "meb-ustel-log": ["Ders kitabı · Üstel ve logaritmik fonksiyonlar", "Textbook · Exponential and logarithmic functions"],
  "meb-fonksiyon": ["Ders kitabı · Fonksiyonlarda işlemler", "Textbook · Function operations"],
  "meb-nicelik": ["Temel Matematik · Nicelikler ve değişimler", "Basic mathematics · Quantities and change"],
  "meb-geometri": ["Temel Matematik · Geometrik şekiller", "Basic mathematics · Geometric shapes"],
  "meb-veri": ["Temel Matematik · İstatistiksel araştırma", "Basic mathematics · Statistical inquiry"],
  "meb-yuzyil": ["Ders kitabı · 20. yüzyıl başlarında Osmanlı ve dünya", "Textbook · Ottoman Empire and the world in the early 20th century"],
  "meb-temel": ["Temel Matematik · Sayılar, veri ve geometri", "Basic mathematics · Numbers, data and geometry"]
};
const additions = new Map();
for (const book of spec.books) {
  const courseKey = book.grade + "/" + book.subject;
  const target = courses.get(courseKey);
  if (!target) throw Error("Unknown course " + courseKey);
  for (const section of book.sections) for (const id of section.targets) {
    const [unit, outcome] = id.split("/");
    const existing = target.units.find(u => u.id === unit);
    if (existing?.outcomes.some(o => o.id === outcome)) continue;
    const unitName = unitNames[unit];
    if (!existing && !unitName) throw Error("Unknown unit " + courseKey + "/" + unit);
    const lesson = {
      id: outcome,
      code: "",
      title: {tr: section.heading, en: section.heading},
      provenance: {authorship: "original-summary-user-supplied-textbook", officialOutcome: false, textbookId: book.id, pages: section.pages},
      content: {
        anlatim: "# " + section.heading + "\n\n" + section.explanation + "\n\n## Üzerinde düşün\n\n" + section.review +
          "\n\n## Kaynaktan çalış\n\nKitabındaki şekil, grafik veya örneği bu anlatımla birlikte incele. Gözlenen bilgiyle kendi çıkarımını ayır ve gerekçeni metindeki bilgilerle destekle.\n\n" +
          "> MEB · " + book.title + " · PDF sayfaları " + section.pages + ".",
        ornekler: [{soru: "Bu bölümdeki kavramlar birbiriyle nasıl ilişkilidir?", cozum: section.explanation}],
        ozet: [section.explanation.split(". ")[0] + ".", section.review]
      }
    };
    const rows = additions.get(target.rel) || [];
    if (rows.some(x => x.unit === unit && x.lesson.id === outcome)) throw Error("Duplicate " + courseKey + "/" + id);
    rows.push({key: courseKey, unit, unitName: unitName ? {tr: unitName[0], en: unitName[1]} : existing.name, lesson});
    additions.set(target.rel, rows);
  }
}
for (const target of courses.values()) {
  const rows = additions.get(target.rel);
  const output = rows ? target.source + marker + "\n(function () {\n  const additions = " + JSON.stringify(rows, null, 2) +
    ";\n  additions.forEach(({key, unit, unitName, lesson}) => {\n    const units = App.data.content[key];\n" +
    "    let parent = units.find(row => row.id === unit);\n" +
    "    if (!parent) { parent = {id: unit, name: unitName, outcomes: []}; units.push(parent); }\n" +
    "    if (!parent.outcomes.some(row => row.id === lesson.id)) parent.outcomes.push(lesson);\n  });\n})();\n" : target.source;
  if (fs.readFileSync(path.join(root, target.rel), "utf8") !== output) fs.writeFileSync(path.join(root, target.rel), output);
}
const grades = new Map();
for (const book of spec.books) {
  if (!grades.has(book.grade)) grades.set(book.grade, {sources: {}, topics: {}});
  const result = grades.get(book.grade);
  result.sources[book.id] = {title: book.title, isbn: book.isbn, file: book.file, sha256: book.sha256};
  for (const section of book.sections) for (const id of section.targets) {
    const key = book.grade + "/" + book.subject + "/" + id;
    if (result.topics[key]) throw Error("Duplicate topic " + key);
    result.topics[key] = {source: book.id, pages: section.pages, heading: section.heading, explanation: section.explanation, review: section.review,
      ...(section.figure ? {figure: section.figure} : {})};
  }
}
for (const [grade, value] of grades) {
  const rows = Object.entries(value.topics).map(([key, topic]) => "    " + JSON.stringify(key) + ": " + JSON.stringify(topic));
  fs.writeFileSync(path.join(root, "js/data/textbook-" + grade + ".js"),
    "// User-provided MEB textbooks. Generated by tools/apply-textbooks.mjs.\nApp.data.textbook" + grade + " = {\n  sources: " +
    JSON.stringify(value.sources, null, 2) + ",\n  topics: {\n" + rows.join(",\n") + "\n  }\n};\n");
}
console.log(JSON.stringify({books: spec.books.length, newLessons: [...additions.values()].reduce((n, rows) => n + rows.length, 0),
  topics: [...grades.values()].reduce((n, value) => n + Object.keys(value.topics).length, 0)}));
