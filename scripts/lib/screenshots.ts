/** Tells whether a commit of this repository holds a file. */
export type HasFile = (commit: string, path: string) => boolean;

const pictureSavedAsLink =
  /^\[([^[\]]*\w[^[\]]*)\]\(`+ *(https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/blob\/([0-9a-f]{40})\/(docs\/screenshots\/[\w-]+\.png)\?raw=true) *`+\)(?=\r?$)/gm;

/**
 * Some tools save a picture as a link with its address in backticks, which shows nothing. This turns such a
 * line back into a picture, but only when the picture is committed in this repository's own screenshots.
 */
export function restoreScreenshots(text: string, repository: string, hasFile: HasFile): string {
  return text.replaceAll(
    pictureSavedAsLink,
    (line: string, words: string, address: string, owner: string, commit: string, path: string) =>
      owner === repository && hasFile(commit, path) ? `![${words}](${address})` : line,
  );
}
