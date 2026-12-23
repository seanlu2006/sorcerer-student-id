#!/bin/zsh
# Usage: ./run-claude.sh [resume]
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
P='/goal 依照 GOAL.md 做完這個小型網頁遊戲，直到 GOAL.md 的四項完成條件全部成立，且 build、lint、test 和 Playwright 的實際輸出都已貼在對話裡。先讀 GOAL.md 和 PROGRESS.md（如果有）。最多 40 輪就停，並把剩下的事寫進 PROGRESS.md。'
A=(); [[ "$1" == resume ]] && A=(--continue)
exec caffeinate -i claude -p "$P" "${A[@]}" --model claude-opus-5-6 --effort xhigh --permission-mode bypassPermissions --strict-mcp-config \
 --allowedTools "Read,Edit,Write,Glob,Grep,Bash(npm *),Bash(npx vite *),Bash(npx tsc *),Bash(npx vitest *),Bash(npx playwright *),Bash(node *),Bash(git init*),Bash(git add *),Bash(git commit *),Bash(git status*),Bash(git diff*),Bash(git log*),Bash(ls *),Bash(mkdir *)" \
 --disallowedTools "Bash(git push*),Bash(npm publish*),WebFetch,WebSearch" \
 --output-format stream-json --verbose >> claude-run.log 2>&1
