# Dry-run generation

Optional local generate that prints notes and must not write under `release-notes/`.

## Drive

Preconditions: `AI_API_KEY`, `config/team-config.yml`, `config/voice.md`, `DRY_RUN=true`.

```bash
cd action
find ../release-notes -type f | sort > /tmp/rn-before.txt
npm run dev
find ../release-notes -type f | sort > /tmp/rn-after.txt
diff /tmp/rn-before.txt /tmp/rn-after.txt
```

Empty diff required. Without `AI_API_KEY`, report the missing secret; do not fake output.
