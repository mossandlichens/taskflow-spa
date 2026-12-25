export interface Release {
  version: string;
  ref: string;
  tags: string[];
  unfinished: string[];
}

export function checkRelease({ version, ref, tags, unfinished }: Release): string[] {
  const problems = unfinished.map((change) => `The change "${change}" is not finished.`);
  if (!/^\d+\.\d+\.\d+$/.test(version)) problems.push(`"${version}" is not a version like 1.0.0.`);
  if (tags.includes(`v${version}`)) problems.push(`Version ${version} exists already.`);
  if (ref !== 'refs/heads/main') problems.push('A release is made only from main.');
  return problems;
}
