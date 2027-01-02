// Export local uniquement. Usage avec Node et sharp : node outils/blender/preparer_logo.cjs dossier-des-originaux
// Trois illustrations carrées validées séparément : logo.png, adaptatif.png et visage.png.
const path = require('node:path');
const sharp = require('sharp');
const dossier = process.argv[2];
const sortie = path.resolve(__dirname, '../../images/icones');

async function exporter(source, nom, taille, format) {
  const image = sharp(path.join(dossier, source + '.png')).removeAlpha().resize(taille, taille);
  if (format === 'webp') image.webp({ quality: 80, effort: 6 });
  else if (taille >= 64) image.png({ palette: true, colours: 256, dither: 0.35, effort: 10 });
  else image.png({ compressionLevel: 9 });
  const fichier = nom + '-' + taille + '.' + format;
  const resultat = await image.toFile(path.join(sortie, fichier));
  console.log(fichier, resultat.size);
}

async function preparer() {
  for (const taille of [16, 32, 64]) await exporter('visage', 'favori', taille, 'png');
  for (const taille of [180, 192]) await exporter('logo', 'ma-ferme', taille, 'png');
  await exporter('logo', 'ma-ferme', 512, 'webp');
  // Le champ déborde autour du dessin afin de préserver le titre sous un masque rond.
  await exporter('adaptatif', 'ma-ferme-adaptatif', 512, 'webp');
}
preparer().catch((erreur) => { console.error(erreur); process.exitCode = 1; });
