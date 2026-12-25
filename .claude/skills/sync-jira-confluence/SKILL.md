---
name: sync-jira-confluence
description: Keep the TaskFlow Jira issues, epic, release, goal and Confluence pages in step with the work, including the screenshot on every finished issue. Use when work starts, changes, is blocked, is ready for review or finishes, and when a new issue is needed.
---

# Keep Jira and Confluence in step

Uses the Atlassian connector. The process and the templates are on the page "Jira process and templates"
in the Confluence space `TASKFLOW`. Read it first: it is the source, and this skill only lists the steps.

## Limits

- Change only the Jira project `TAS`, its release and its goal, and the Confluence space `TASKFLOW`.
- Never delete an issue, a comment, a page or an attachment.
- Never copy text from Jira or Confluence into this public repository. Write only issue keys here.
- Shakthi is the only author. No comment, page or issue credits a tool or is signed by one.
- If the connector cannot be reached, say exactly what is out of date. Do not say that it was updated.

## When something happens

| Moment                                 | Status                  | Comment                                                          |
| -------------------------------------- | ----------------------- | ---------------------------------------------------------------- |
| Work starts, before the first edit     | In Progress             | Started                                                          |
| The approach or scope changes          | No change               | Changed                                                          |
| Work cannot continue                   | No change, flag added   | Blocked                                                          |
| The blocker is gone                    | No change, flag removed | Unblocked, in one line                                           |
| The work is pushed and its checks pass | In Review               | Ready for review, with a screenshot here and in the pull request |
| Checks or review send it back          | In Progress             | Changed                                                          |
| The pull request merges                | Done                    | Done, with a new screenshot if the result changed                |

1. Find the issue. If there is none, create it from the template, with its epic, assignee, labels,
   release, dates and a link to its Confluence page.
2. Move it and comment, using the wording of the template. Name the branch after the issue, such as
   `feature/TAS-33-delete-a-task`.
3. Update everything it affects **in the same step**:
   - the epic, when this is its first issue to start or its last to finish
   - the start or due date, when the work does not match it, and with it the epic and the page "Delivery
     steps and backlog"
   - the release and the goal, when the release date moves or is at risk
   - the counts on the page "Jira backlog", when an issue is added or moved
   - any page that describes what changed, or that names the status
4. Check that the issue is in the right column of the board, and not in its backlog list.

## A screenshot on every finished issue

An issue does not move to Done without one.

- **Something on screen:** the finished feature in the running app. Show light and dark for theme work,
  and phone and desktop for layout work.
- **Nothing on screen:** the checks or tests that prove it works.
- **A bug:** the same place before and after the fix.
- Only made-up tasks may be visible. No names, email addresses, keys or other browser tabs.
- Name the file by its key and content, such as `TAS-33-delete-confirmation.png`.
- Use the file from `docs/screenshots/` when the pull request shows the same thing. Say in one sentence
  what it shows, for people who cannot see it.

To put it in the comment:

1. Call `uploadAttachmentToJiraIssue` with `issueIdOrKey` and an absolute `filePath`.
2. Run the `curl` command it returns within two minutes. It works once. Keep `data.id` from the answer,
   and the `collection` from step 1.
3. Add the comment with `contentFormat: html`, and put this where the picture belongs:
   ```html
   <figure
     data-type="media-single"
     data-layout="center"
     data-width="80"
     data-width-type="percentage"
   >
     <div
       data-type="media"
       data-media-type="file"
       data-id="ID"
       data-collection="COLLECTION"
       data-alt="FILE NAME"
     ></div>
   </figure>
   ```
4. Do not attach the file separately as well, or it appears twice.
5. Read the issue again to confirm that the attachment is there. If the upload failed, leave the issue in
   In Review and say in a comment that the screenshot is missing.

## Finish

Say which issues, pages, dates and goal you changed, and what you could not change.
