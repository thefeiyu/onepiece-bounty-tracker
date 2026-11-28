# Images

The site looks for one image per bounty in this folder, named `<character>_<amount>.jpg`
(for example `luffy_3000m.jpg` = Luffy's ฿3,000,000,000 bounty, `chopper_50.jpg` = ฿50).

The full list of expected filenames, with the episode and wiki page for each, is in
`../IMAGE_CHECKLIST.csv`.

What to use for each file:
1. The official bounty poster for that bounty, if one was shown.
2. If no poster exists, a screenshot of the character from that bounty's episode or later
   (never from before it).

Good sources: the character's page and "Bounties" page on the One Piece Wiki
(onepiece.fandom.com). Check the image's usage terms before publishing your site.

Until a file is added, the poster shows "No image yet" with the filename it expects.
To use a different filename or format (.png, .webp), set `img` on that bounty in data/bounties.js.
