export function getArticleBlocks(content) {
  if (!content) return [];

  const innerContent = content
    .replace(/^<article[^>]*>/i, "")
    .replace(/<\/article>\s*$/i, "")
    .trim();

  if (!innerContent) return [];

  const sectionMatches = [...innerContent.matchAll(/<section[\s\S]*?<\/section>/gi)].map(
    (match) => match[0]
  );

  if (!sectionMatches.length) {
    const elementMatches = innerContent.match(
      /<(p|ul|ol|blockquote|h2|h3)[^>]*>[\s\S]*?<\/\1>/gi
    );

    if (!elementMatches?.length) {
      return [innerContent];
    }

    const chunkSize = 3;
    const chunks = [];

    for (let index = 0; index < elementMatches.length; index += chunkSize) {
      chunks.push(elementMatches.slice(index, index + chunkSize).join(""));
    }

    return chunks;
  }

  const blocks = [];
  const firstSectionIndex = innerContent.indexOf(sectionMatches[0]);
  const introContent = innerContent.slice(0, firstSectionIndex).trim();

  if (introContent) {
    blocks.push(introContent);
  }

  return blocks.concat(sectionMatches);
}
