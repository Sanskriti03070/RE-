export const calculateRisk = (row) => {
  let score = 0;

  if (row["How stressed do you feel?"] === "High") score += 2;
  if (row["Do you feel lonely?"] === "Yes") score += 2;
  if (row["Are you satisfied with life?"] === "No") score += 2;

  if (score >= 4) return "At Risk";
  if (score >= 2) return "Moderate";
  return "Healthy";
};