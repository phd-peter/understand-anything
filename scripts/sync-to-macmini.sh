#!/usr/bin/env bash
set -euo pipefail

remote_host="${OWNIT_REMOTE_HOST:-peter@100.86.8.53}"
remote_dir="${OWNIT_REMOTE_DIR:-/Users/peter/Projects/Understand-Anything}"

rsync -az --delete --itemize-changes \
  --exclude='node_modules/' \
  --exclude='ownit-output/' \
  --exclude='.gstack-codex-txn/' \
  --exclude='.DS_Store' \
  ./ "${remote_host}:${remote_dir}/"

echo "Synced OwnIt to ${remote_host}:${remote_dir}"
