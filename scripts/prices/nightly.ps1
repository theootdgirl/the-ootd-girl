# Nightly price and stock check from the owner's PC (ADR 0011, amended).
# Run by the Windows scheduled task "OOTD nightly price check" at 02:30 IST.
# Myntra blocks GitHub's servers, so this runs at home and pushes the result;
# the push deploys the site.
#
# It works in its own git worktree (local-private/prices-worktree, ignored by
# git), so it never touches whatever is open in D:\OOTD. It only ever commits
# src/data/prices.json. Log: local-private/prices-nightly.log
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$wt = Join-Path $repo 'local-private\prices-worktree'
$log = Join-Path $repo 'local-private\prices-nightly.log'
New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
function Write-Log($msg) { Add-Content -Path $log -Value "$(Get-Date -Format s) $msg" }

try {
  # Lowest priority so it never slows the PC.
  (Get-Process -Id $PID).PriorityClass = 'Idle'
  if (-not (Test-Path (Join-Path $wt '.git'))) {
    git -C $repo fetch -q origin main
    git -C $repo worktree add -q --detach $wt origin/main
  }
  git -C $wt fetch -q origin main
  git -C $wt checkout -q --detach origin/main
  git -C $wt reset -q --hard origin/main

  Push-Location $wt
  try {
    $out = node scripts/prices/check.mjs 2>&1 | Out-String
    Write-Log $out.Trim()
    git diff --quiet -- src/data/prices.json
    if ($LASTEXITCODE -eq 0) { Write-Log 'No price or stock changes.'; return }
    git add src/data/prices.json
    git commit -q -m 'Daily price and stock check'
    git push -q origin HEAD:main
    if ($LASTEXITCODE -ne 0) { throw 'push failed' }
    Write-Log 'Pushed the price check; the site will redeploy.'
  } finally { Pop-Location }
} catch {
  Write-Log "FAILED: $_"
  exit 1
}
