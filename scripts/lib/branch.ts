const branchPattern = /^(?:feature|task|bug|chore)\/TAS-\d+(?:-[a-z0-9]+)+$/;

export function checkBranchName(branch: string): string[] {
  if (branchPattern.test(branch)) return [];
  return [
    `The branch "${branch}" must look like "feature/TAS-33-delete-a-task". Types: feature, task, bug, chore.`,
  ];
}
