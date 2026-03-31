const fs = require("fs");
const csv = require("csv-parser");

const results = [];

fs.createReadStream("data.csv")
  .pipe(csv())
  .on("data", (data) => {
    const cleaned = {};

    Object.keys(data).forEach((key) => {
      let newKey = key
        .trim()
        .replace(/“|”/g, '"')
        .replace(/\s+/g, " ");

      if (newKey === "Email" || newKey.includes("Column")) return;

      cleaned[newKey] = data[key];
    });

    results.push(cleaned);
  })
  .on("end", () => {
    fs.writeFileSync(
      "surveyData.js",
      `const surveyData = ${JSON.stringify(results, null, 2)};\n\nexport default surveyData;`
    );
    console.log("✅ Cleaned file generated");
  });