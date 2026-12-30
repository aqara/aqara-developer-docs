const fs = require('fs/promises');
const path = require('path');
const {generateLlmsArtifacts} = require('./generator.cjs');

async function listLlmsFiles(rootDir, currentDir = rootDir) {
  const entries = await fs.readdir(currentDir, {withFileTypes: true});
  const files = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        return listLlmsFiles(rootDir, absolutePath);
      }
      return entry.name === 'llms.txt'
        ? [path.relative(rootDir, absolutePath)]
        : [];
    }),
  );
  return files.flat();
}

async function copyLocalizedLlmsIntoZhOutput(siteDir, outDir) {
  const sourceRoot = path.join(siteDir, 'static', 'zh');
  const targetRoot = path.basename(outDir) === 'zh' ? outDir : path.join(outDir, 'zh');
  const filesToCopy = await listLlmsFiles(sourceRoot);

  await Promise.all(
    filesToCopy.map(async (relativePath) => {
      const sourcePath = path.join(sourceRoot, relativePath);
      const targetPath = path.join(targetRoot, relativePath);
      await fs.mkdir(path.dirname(targetPath), {recursive: true});
      await fs.copyFile(sourcePath, targetPath);
    }),
  );
}

module.exports = function llmsGeneratorPlugin(context) {
  return {
    name: 'aqara-llms-generator',
    async loadContent() {
      await generateLlmsArtifacts(context.siteDir);
      return null;
    },
    async postBuild({outDir}) {
      await copyLocalizedLlmsIntoZhOutput(context.siteDir, outDir);
    },
  };
};
