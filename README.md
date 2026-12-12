# Tracking Students' Use of Interactive Learning Activities

<table align="right">
  <tr>
    <td align="center"><img src="images/elahe-javadi.png" width="100" alt="Dr. Elahe Javadi"><br><sub>Dr. Elahe Javadi</sub></td>
    <td align="center"><img src="images/hamideh-talafian.png" width="100" alt="Dr. Hamideh Talafian"><br><sub>Dr. Hamideh Talafian</sub></td>
    <td align="center"><img src="images/azimi.png" width="100" alt="Dr. Seyedehkhadijeh Azimi Asmaroud"><br><sub>Dr. Seyedehkhadijeh<br>Azimi Asmaroud</sub></td>
  </tr>
</table>

This project is an ongoing joint work of Dr. Elahe Javadi, Dr. Hamideh Talafian, and Dr. Seyedehkhadijeh Azimi Asmaroud. This GitHub repository is the joint work of Dr. Elahe Javadi and Dr. Hamideh Talafian.

- Dr. Elahe Javadi: GitHub [@elaheJ](https://github.com/elaheJ), [LinkedIn](https://www.linkedin.com/in/elahe-javadi-b2b110175/)
- Dr. Hamideh Talafian: GitHub [@htm5848](https://github.com/htm5848), [LinkedIn](https://www.linkedin.com/in/hamideh-talafian-95769178/)
- Dr. Seyedehkhadijeh Azimi Asmaroud: [LinkedIn](https://www.linkedin.com/in/seyedehkhadijeh-azimi-asmaroud-481b90b9/)

If you want to learn more, connect with us on LinkedIn.

Workshop materials for physics educators and education researchers.

You will use Claude Code to add logging to our Ghost Coin example, or any browser game you have created. Each player action becomes one row in your own Google Sheet. You do not need to know how to program.

The session takes 60 minutes. You can also work through it alone with the lab manual.

## Workflow for the workshop

![The workshop workflow. Start: your activity, one HTML file. Step 1, you set up the folder. Step 2, Claude adds the logging with Prompt 1. Step 3, you deploy the script. Step 4, Claude connects the page with Prompt 2. Step 5, you test it. Step 6, after the workshop, Claude publishes the page on GitHub with Prompt 4. End: a hosted activity with one link for the whole class.](images/workflow.png)

In this repo we use the Ghost Coin interactive game. Ghost Coin is a [SpookyQubits](https://spookyqubits.com/) game. Its source is at [spookyqubits/Ghosts_and_Gates](https://github.com/spookyqubits/Ghosts_and_Gates).

## Start here

1. Open the [TL;DR lab manual](Ghost_Coin_Sheets_TLDR_Lab_Manual.pdf). It has only the steps for today, on three pages. The full lab manual has the details: [Ghost_Coin_Sheets_Lab_Manual.pdf](Ghost_Coin_Sheets_Lab_Manual.pdf).
2. Download [starter.zip](starter.zip). Unzip it. Put the `starter` folder in a location of your choice on your computer.
3. Follow Part 1 to Part 6 of the lab manual.

## What you need

- A laptop with macOS 13 or later, or Windows 10 version 1809 or later.
- The Claude desktop app, signed in. Claude Code needs a paid Claude plan. The free plan does not include it.
- A Google account that can create a Google Sheet.
- A current browser. The files were tested in Chrome.

## How it works

| Part | File | What it does |
| --- | --- | --- |
| Game page | `ghost-coin-sheets.html` | Sends each card and each round result. |
| Web app | `Code.gs` | Receives the events at one web address. |
| Google Sheet | `events` tab | Stores one row for each event. |
| Web host, later | GitHub Pages | Serves the page to your students. It stores no logs. |

Claude Code writes the first two parts from one prompt. It edits files only. It does not run or test anything. You create the Sheet, run setup once, press Deploy, and test the page yourself.

## Why Google Sheets and Apps Script

We treat the Sheets logger as a minimum viable product (MVP). It is the smallest tool that records what students do in the game. Running it needs only a free Google account. Google hosts the script, and a Google Sheet holds the data. Instructors do not rent a server or maintain a database. Claude Code writes the script from a plain-language prompt. The instructor then pastes it, runs setup once, and deploys it. The table compares this setup with a regular web app such as PHP. The approach has limits. Google allows 30 simultaneous runs of the script. The permission screen asks for access to all of the owner's Sheets. A larger study may need a regular web app.

| | Regular web app (such as PHP) | Apps Script web app |
| --- | --- | --- |
| Server | You rent a server and keep it updated. | Google runs the server at no cost. |
| Data store | A database, such as MySQL. | A Google Sheet. |
| Finding the data | A config file holds the database address, user name, and password. | Setup saves the Sheet's ID. Google checks your permission instead of a password. |
| Access control | A database user can be limited to one database. | The permission covers all your Sheets. The code opens only the saved Sheet. |
| Updates | Upload the new file. It takes effect at once. | Deploy a new version. The URL runs the old version until you do. |

## What is in this repository

| File | Use |
| --- | --- |
| [Ghost_Coin_Sheets_Lab_Manual.pdf](Ghost_Coin_Sheets_Lab_Manual.pdf) | The step-by-step handout. A Word copy is included. |
| [Ghost_Coin_Sheets_TLDR_Lab_Manual.pdf](Ghost_Coin_Sheets_TLDR_Lab_Manual.pdf) | The TL;DR lab manual. Three pages with only the steps for today. A Word copy is included. |
| [Ghost_Coin_Sheets_Workshop.pdf](Ghost_Coin_Sheets_Workshop.pdf) | The 16 workshop slides. A PowerPoint copy with speaker notes is included. |
| [starter/ghost-coin.html](starter/ghost-coin.html) | The public Ghost Coin game. It stays unchanged. |
| [starter/ghost-coin-sheets.html](starter/ghost-coin-sheets.html) | A copy of the game. Claude adds the logging to this copy. |
| [starter/CLAUDE.md](starter/CLAUDE.md) | Your standing rules for Claude: privacy rules and the data columns. |
| [starter/PROMPT.md](starter/PROMPT.md) | The prompts, ready to copy. |
| [starter.zip](starter.zip) | The `starter` folder as one download. |
| [answer_key/](answer_key/) | A finished logging copy, its Apps Script, a version of the script with a report function, and 55 rows of made-up sample data. Use these if you get stuck. |

## Optional prompts

`starter/PROMPT.md` holds three prompts for after the workshop.

- Prompt 4 asks Claude to create a GitHub repository and publish your page with GitHub Pages.
- Prompt 5 asks Claude to write a dated report from a CSV file of your rows. Each run adds an entry.
- Prompt 6 asks Claude to add a report tab that counts inside your Sheet. Your rows stay in the Sheet.

## What the page records

One row per event. The three event types are `session_start`, `card_played`, and `round_resolved`.

The page does not ask for a name. Each page load gets a random session code. The full column list is on the last pages of the lab manual.

## Before you use it with students

- Tell students what the page records and who can see it.
- The web app address sits inside the page. Someone who finds it can send made-up rows. Do not use the rows for grades.
- Keep your Sheet private.
- Talk to your IRB and your FERPA office before you collect data for a study.
- Check your campus rules before you give real class data to an AI tool.
- Try the page with one class section before you rely on it.

Part 7 of the lab manual has the longer list. It also shows how to host your page on GitHub Pages, so one link collects a whole class.

## Status

The files were tested in Chrome against a stand-in for the Google Sheet. Work through the steps with made-up data before you use them in a class.

## Credits and reuse

Ghost Coin is a [SpookyQubits](https://spookyqubits.com/) game. Its source is at [spookyqubits/Ghosts_and_Gates](https://github.com/spookyqubits/Ghosts_and_Gates).

No license has been chosen for these materials yet. Ask before you publish a copy of the game. Activities you write yourself are yours to publish.
