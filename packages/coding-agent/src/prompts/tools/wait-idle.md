<system-notice>
Nothing new after {{waited}} of back-to-back waits.
Do independent work first. {% if endTurn %}Nothing left but an expected result or reply? End your turn.{% else %}Still blocked on your job or an owed reply? Use `wait` again.{% endif %}
Elapsed tails show only new complete lines; `read` their `src` for more. NEVER start a sleep or process-name poll.
Waiting on something no job of yours reports (a CI run, a deploy, a set time)? Start one async `bash` watcher with `timeout: 0` that exits once it holds (`until <check>; do sleep 60; done`), then {% if endTurn %}end your turn: its finish starts your next one{% else %}call `wait`: its finish ends the wait{% endif %}. NEVER ask the user to check back later instead.
</system-notice>
