const path = require('path');
const {getFileCommitDate} = require('@docusaurus/utils');

function collectDocSources(allContent) {
  const sources = new Set();
  const docsPlugins = allContent['docusaurus-plugin-content-docs'] || {};

  for (const content of Object.values(docsPlugins)) {
    for (const version of content.loadedVersions || []) {
      for (const doc of version.docs || []) {
        if (typeof doc.source === 'string' && doc.source.startsWith('@site/')) {
          sources.add(doc.source);
        }
      }
    }
  }

  return [...sources];
}

module.exports = function docLastUpdatedPlugin(context) {
  return {
    name: 'aqara-doc-last-updated',
    async allContentLoaded({allContent, actions}) {
      if (process.env.NODE_ENV !== 'production') {
        actions.setGlobalData({timestamps: {}});
        return;
      }

      const timestamps = {};
      await Promise.all(
        collectDocSources(allContent).map(async (source) => {
          const relativePath = source.slice('@site/'.length);
          const filePath = path.join(context.siteDir, relativePath);
          try {
            const result = await getFileCommitDate(filePath, {
              age: 'newest',
              includeAuthor: false,
            });
            timestamps[source] = result.timestamp;
          } catch (error) {
            console.warn(
              `[doc-last-updated] No git time for ${relativePath}: ${error.message}`,
            );
          }
        }),
      );

      actions.setGlobalData({timestamps});
    },
  };
};
