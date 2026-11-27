param([Parameter(ValueFromRemainingArguments=$true)][string[]]$QcutArgs)
$env:QIAOMU_FFMPEG=(Get-Command ffmpeg -ErrorAction Stop).Source
$env:QIAOMU_FFPROBE=(Get-Command ffprobe -ErrorAction Stop).Source
& node "$env:USERPROFILE/.codex/skills/qiaomu-cut/scripts/qcut.js" @QcutArgs
exit $LASTEXITCODE
