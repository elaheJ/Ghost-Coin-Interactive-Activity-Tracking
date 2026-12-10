# Prompts for the workshop

Copy one prompt at a time. Paste it into Claude Code and press Enter.

## Prompt 1: add the logging

```text
Read CLAUDE.md first. Then add automatic logging to the Ghost Coin game.

Goal: each card a player places and each round result is saved as one row
in my Google Sheet. Students do nothing extra.

1. Make a copy of ghost-coin.html named ghost-coin-sheets.html. Leave the
   original unchanged.
2. In the copy, send game events to a Google Apps Script web app. Use the
   columns and event names in CLAUDE.md.
3. Write the Apps Script in a new file named Code.gs.
4. Add a short notice on the page that says game choices are recorded and
   no names are collected.
5. When you finish, give me numbered steps to paste Code.gs into my Google
   Sheet and deploy it as a web app. Then ask me for the web app URL.
```

## Prompt 2: connect your Sheet

Replace the address below with your own web app URL. It ends in `/exec`.

```text
Here is my web app URL:
https://script.google.com/macros/s/PASTE-YOURS-HERE/exec
Put it in ghost-coin-sheets.html as SHEET_URL. Change nothing else.
```

## Prompt 3: check the data

Download the `events` tab as a CSV file first. Move the file into this folder.

```text
Read the CSV file I just added to this folder. It holds synthetic test
data from Ghost Coin.
1. How many sessions and how many resolved rounds are there?
2. For Level 2, list each round's three cards in order, the outcome, and
   the winner.
3. In how many Level 2 rounds did Player A play ghost on turn 1 and on
   turn 3? How many of those rounds ended in Heads?
Show the session_id and round for each row you counted, so I can check
your answer in the Sheet.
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
