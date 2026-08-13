export const brand = {
  appName: "Lana Studio",
  modelName: "Lana v2",
  author: "Kirthan Ganesh",
  className: "11 B",
  school: "Padma School CBSE",
} as const;

export const creditLine = `${brand.author} · Class ${brand.className} · ${brand.school}`;
