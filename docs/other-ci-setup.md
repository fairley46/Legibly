# Using Legibly with Any CI System

Legibly's core action is a Node.js script. If your CI system isn't GitHub Actions, GitLab CI, or Bitbucket Pipelines, you can still use Legibly by calling it directly.

## How it works

Run `node action/dist/index.js` in your pipeline with these environment variables set:

| Variable | Required | Description |
|----------|----------|-------------|
| `AI_API_KEY` | Yes | Anthropic / OpenAI / Copilot API key |
| `BRANCH` | Yes | Current branch name (e.g. `main`) |
| `SHA` | Yes | Full commit SHA (git context) |
| `GH_SHA` | Yes | Commit SHA used in note filenames (may match `SHA`) |
| `DEPLOY_ENVIRONMENT` | Yes | `production`, `staging`, or `hotfix` |
| `REPO_URL` | No | Repository URL — context only |

## Plain shell job

```bash
cd action
npm ci
npm run build
export AI_API_KEY=…
export BRANCH=main
export SHA=…
export GH_SHA="$SHA"
export DEPLOY_ENVIRONMENT=production
node dist/index.js
cd ..
git add release-notes/
git diff --cached --quiet || git commit -m "chore: generated release notes"
git push
```

## Example: Azure DevOps

```yaml
- task: NodeTool@0
  inputs:
    versionSpec: '20.x'

- script: |
    cd action && npm ci && npm run build
    export BRANCH=$(Build.SourceBranchName)
    export SHA=$(Build.SourceVersion)
    export GH_SHA=$(Build.SourceVersion)
    export DEPLOY_ENVIRONMENT=production
    export REPO_URL=$(Build.Repository.Uri)
    node dist/index.js
  env:
    AI_API_KEY: $(AI_API_KEY)
```

## Example: CircleCI

```yaml
- run:
    name: Generate release notes
    command: |
      cd action && npm ci && npm run build
      export BRANCH=$CIRCLE_BRANCH
      export SHA=$CIRCLE_SHA1
      export GH_SHA=$CIRCLE_SHA1
      export DEPLOY_ENVIRONMENT=production
      node dist/index.js
    environment:
      AI_API_KEY: << pipeline.parameters.ai_api_key >>
```

## Notes

- PR/MR description enrichment is not available in generic mode. Legibly uses commit messages only.
- Commit-back stays in your job: add `release-notes/`, commit, push with your CI credentials. Do not force-push.
- Personas, brand voice, and Jira integration work the same as on GitHub Actions.
