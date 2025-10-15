#!/usr/bin/env node

/**
 * Script pour corriger les tableaux de styles dans les fichiers React Native
 * Remplace les patterns style={[obj1, obj2]} par style={{...obj1, ...obj2}}
 */

const fs = require("fs");
const path = require("path");
const glob = require("glob");

// Pattern pour détecter les tableaux de styles
const styleArrayPattern = /style=\{\[([^\]]+)\]\}/g;

// Fonction pour corriger un tableau de styles
function fixStyleArray(match, content) {
  // Extraire les objets du tableau
  const objects = content.split(",").map((obj) => obj.trim());

  if (objects.length === 1) {
    // Un seul objet, pas besoin de fusionner
    return `style={${objects[0]}}`;
  }

  // Fusionner les objets avec l'opérateur spread
  const mergedStyle = `{...${objects.join(", ...")}}`;
  return `style={${mergedStyle}}`;
}

// Fonction pour traiter un fichier
function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const originalContent = content;

    // Remplacer les tableaux de styles
    const fixedContent = content.replace(styleArrayPattern, fixStyleArray);

    // Si le contenu a changé, sauvegarder
    if (originalContent !== fixedContent) {
      fs.writeFileSync(filePath, fixedContent, "utf8");
      console.log(`✅ Corrigé: ${filePath}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error(
      `❌ Erreur lors du traitement de ${filePath}:`,
      error.message
    );
    return false;
  }
}

// Fonction principale
function main() {
  console.log("🔍 Recherche des tableaux de styles...\n");

  // Patterns de fichiers à traiter
  const patterns = [
    "app/**/*.{ts,tsx}",
    "shared/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "utils/**/*.{ts,tsx}",
    "hooks/**/*.{ts,tsx}",
  ];

  let totalFiles = 0;
  let fixedFiles = 0;

  patterns.forEach((pattern) => {
    const files = glob.sync(pattern, { cwd: __dirname + "/.." });

    files.forEach((file) => {
      const fullPath = path.join(__dirname, "..", file);
      totalFiles++;

      if (processFile(fullPath)) {
        fixedFiles++;
      }
    });
  });

  console.log(`\n📊 Résumé:`);
  console.log(`   Fichiers traités: ${totalFiles}`);
  console.log(`   Fichiers corrigés: ${fixedFiles}`);

  if (fixedFiles > 0) {
    console.log(
      "\n✨ Correction terminée! Vérifiez les modifications avant de commiter."
    );
  } else {
    console.log("\n🎉 Aucun tableau de styles problématique trouvé!");
  }
}

// Exécuter le script
if (require.main === module) {
  main();
}

module.exports = { fixStyleArray, processFile };
