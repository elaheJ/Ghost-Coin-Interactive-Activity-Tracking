# Prompts for the workshop

Copy one prompt at a time. Paste it into Claude Code and press Enter.

## Prompt 1: add the logging

```text
Read CLAUDE.md first. Then add automatic logging to the Ghost Coin game.

Goal: each card a player places and each round result is saved as one row
in my Google Sheet. Students do nothing extra.

1. Edit ghost-coin-sheets.html. It is a copy of the game. Leave
   ghost-coin.html unchanged.
2. In the copy, send game events to a Google Apps Script web app. Use the
   columns and event names in CLAUDE.md.
3. Write the Apps Script in a new file named Code.gs.
4. Add a short notice on the page that says game choices are recorded and
   no names are collected.
5. Do not run commands and do not test anything. Assume the game works.
   I will test it myself.
6. When you finish, give me numbered steps to paste Code.gs into my Google
   Sheet and deploy it as a web app. Then ask me for the web app URL.
```

## Prompt 2: connect your Sheet

Replace the address below with your own web app URL. It ends in `/exec`.

```text
Here is my web app URL:
https://script.google.com/macros/s/PASTE-YOURS-HERE/exec
Put it in ghost-coin-sheets.html as SHEET_URL. Change nothing else.
Do not run or test anything. I will test it myself.
```

## Prompt 3: check the data

Download the `events` tab as a CSV file first. Move the file into this folder.

```text
Read the CSV file I just added to this folder. You may list the files to
find it. It holds synthetic test data from Ghost Coin.
1. How many sessions and how many resolved rounds are there?
2. For Level 2, list each round's three cards in order, the outcome, and
   the winner.
3. In how many Level 2 rounds did Player A play ghost on turn 1 and on
   turn 3? How many of those rounds ended in Heads?
Show the session_id and round for each row you counted, so I can check
your answer in the Sheet.
```

## Prompt 4: publish the page (after the workshop)

Use this prompt when your page works and you want one web link for a class.
Claude creates the GitHub repository for you. Its README credits SpookyQubits
and links the Ghost Coin source. You sign in to GitHub once.

```text
Publish ghost-coin-sheets.html with GitHub Pages. I want you to create the
repository for me. For this task only, you may run commands. Before each
command, tell me in plain words what it does.

1. Check that SHEET_URL in the page holds my web app URL. Stop if it is
   not set.
2. Check that the GitHub command line tool, gh, is installed and signed in.
   If it is not, guide me one step at a time. I will type the sign-in
   command myself in the terminal pane.
3. Use gh to create a new public repository in my GitHub account. Name it
   my-activity. Add a README file so the main branch exists. If the name
   is taken, ask me for another name.
4. Rewrite that README. It must credit SpookyQubits as the maker of
   Ghost Coin. It must give this source:
   https://github.com/spookyqubits/Ghosts_and_Gates
   It must say that this copy adds activity logging.
5. Upload ghost-coin-sheets.html to the repository. Upload no other file.
   Do not turn this folder into a git repository.
6. Turn on GitHub Pages from the main branch.
7. Give me the web link to the page. Tell me how long to wait before it
   works.
Do not test the page. I will play one round from the link myself.
```

## Optional prompts: a running report

Use these after you have collected some rows. Both use the numbers listed
under "Report format" in `CLAUDE.md`.

### Prompt 5: a written report that grows

Download the `events` tab as a CSV file first. Move the file into this folder.
Run the prompt again whenever you download new data. Each run adds a dated entry.

```text
Read CLAUDE.md. Then read the CSV file of events in this folder. You may
list the files to find it. Run no other commands. If there are several
CSV files, ask me which one to use.

Update my running report in a file named report.md.
1. Create report.md if it does not exist.
2. Add a new entry at the top with today's date. Keep all earlier entries.
3. In the entry, give the numbers listed under "Report format" in
   CLAUDE.md. Use small tables.
4. Add two or three plain sentences on what changed since the last entry.
5. End with one question I could ask the class about a pattern you see.
For any count below 5, list the session_id and round behind it, so I can
check it in the Sheet.
```

### Prompt 6: a live report inside your Sheet

Claude adds a report function to `Code.gs`. You paste it into your Sheet once.
After that, the menu item updates the report whenever you choose. Your data
stays in the Sheet.

```text
Read CLAUDE.md. Add a report to my Google Sheet. Do not run commands.

1. Edit Code.gs. Do not change doPost or doGet.
2. Add a function named updateReport. It reads the events tab and writes
   the numbers listed under "Report format" in CLAUDE.md to a tab named
   report. Write plain numbers, not formulas.
3. Each time it runs, it also adds one row to a tab named report_log. The
   row holds the date and time, the rows, the sessions, the rounds
   started, and the rounds resolved.
4. Add a menu named Ghost Coin to the Sheet with one item, Update report.
5. Give me numbered steps to paste the new Code.gs into my Sheet and run
   the report once. Tell me whether I must deploy a new version.
```

## If no rows arrive

```text
No rows arrive in my Google Sheet when I play ghost-coin-sheets.html.
Help me find out why. Give me one check at a time and wait for my answer.
```

## Later: your own activity

Put your activity file in this folder first.

```text
Read CLAUDE.md. I have another activity in this folder named [file name].
Add the same Google Sheet logging to a copy of it. Before you edit, list
the student actions you plan to record and the columns you will use.
Wait for my approval.
```
