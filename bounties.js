/*
  One Piece bounty data — anime only (through episode 1180, Elbaph arc).

  HOW TO EDIT
  - Each bounty is B(amount, episode, options).
      amount  : berries (number)
      episode : anime episode where the bounty is revealed/updated
      options : { year, approx, note, alive, img }
        year   : Sea Circle year the bounty was issued. Defaults to 1522 (before the
                 timeskip, ep < 517) or 1524 (after it).
        approx : true when the reveal episode is an estimate. Shown as "≈" on the site.
        note   : short extra text shown on the poster card.
        alive  : true for "Only Alive" bounties.
        img    : custom image path. Default is images/<id>_<amount>.jpg (see IMAGE_CHECKLIST.csv).
  - Crews are listed in popularity order; members appear in the dropdown in this order.
  - Affiliations reflect the latest anime events (Egghead / early Elbaph).
*/
(function () {
  function B(amount, ep, o) { return Object.assign({ amount: amount, ep: ep }, o || {}); }
  var A = { approx: true };
  function a(o) { return Object.assign({ approx: true }, o); }

  window.BOUNTY_DATA = {
    latestEpisode: 1180,
    storyYears: {               // episode ranges that take place in each main story year
      1522: [1, 516],
      1524: [517, 1180]
    },

    // [name, firstEp, lastEp, color]
    arcs: [
      ["Romance Dawn", 1, 3, "#2E6F95"],
      ["Orange Town", 4, 8, "#4F8FB5"],
      ["Syrup Village", 9, 18, "#2E6F95"],
      ["Baratie", 19, 30, "#4F8FB5"],
      ["Arlong Park", 31, 44, "#2E6F95"],
      ["Loguetown", 45, 53, "#4F8FB5"],
      ["Warship Island (filler)", 54, 61, "#9DB9CC"],
      ["Reverse Mountain", 62, 63, "#C48A2C"],
      ["Whisky Peak", 64, 67, "#DDA94F"],
      ["Little Garden", 68, 77, "#C48A2C"],
      ["Drum Island", 78, 91, "#DDA94F"],
      ["Alabasta", 92, 130, "#C48A2C"],
      ["Post-Alabasta (filler)", 131, 135, "#E6CC98"],
      ["Goat Island (filler)", 136, 143, "#A7D3E8"],
      ["Jaya", 144, 152, "#3E9CC9"],
      ["Skypiea", 153, 195, "#6DB7DC"],
      ["G-8 (filler)", 196, 206, "#A7D3E8"],
      ["Long Ring Long Land", 207, 219, "#2F8A5F"],
      ["Ocean's Dream (filler)", 220, 224, "#9CC9B0"],
      ["Foxy's Return (filler)", 225, 228, "#9CC9B0"],
      ["Water 7", 229, 263, "#4BA97A"],
      ["Enies Lobby", 264, 312, "#2F8A5F"],
      ["Post-Enies Lobby", 313, 325, "#4BA97A"],
      ["Ice Hunter (filler)", 326, 336, "#B9A6D6"],
      ["Thriller Bark", 337, 381, "#7457A8"],
      ["Spa Island (filler)", 382, 384, "#B9A6D6"],
      ["Sabaody Archipelago", 385, 405, "#B23A3A"],
      ["Amazon Lily", 406, 421, "#D06060"],
      ["Impel Down", 422, 456, "#B23A3A"],
      ["Marineford", 457, 489, "#8E2424"],
      ["Post-War", 490, 516, "#D06060"],
      ["Return to Sabaody", 517, 522, "#1F9A9A"],
      ["Fish-Man Island", 523, 574, "#3CBDBD"],
      ["Z's Ambition (filler)", 575, 578, "#F2B48A"],
      ["Punk Hazard", 579, 625, "#D9702B"],
      ["Caesar Retrieval (filler)", 626, 628, "#F2B48A"],
      ["Dressrosa", 629, 746, "#E88A3F"],
      ["Silver Mine (filler)", 747, 750, "#EBB3C9"],
      ["Zou", 751, 779, "#C2507F"],
      ["Marine Rookie (filler)", 780, 782, "#EBB3C9"],
      ["Whole Cake Island", 783, 877, "#D9729E"],
      ["Levely", 878, 891, "#6E6FB8"],
      ["Wano Country", 892, 1085, "#43448F"],
      ["Egghead", 1086, 1155, "#C9A227"],
      ["Elbaph", 1156, 1180, "#A8851A"]
    ],

    crews: [
      { name: "Straw Hat Pirates", members: [
        { id: "luffy", name: "Monkey D. Luffy", wiki: "Monkey_D._Luffy", bounties: [
          B(30e6, 45), B(100e6, 151), B(300e6, 320), B(400e6, 517, a({ year: 1522, note: "Raised after Marineford; first seen after the timeskip." })),
          B(500e6, 746), B(1.5e9, 878), B(3e9, 1086) ] },
        { id: "zoro", name: "Roronoa Zoro", wiki: "Roronoa_Zoro", bounties: [
          B(60e6, 151), B(120e6, 320), B(320e6, 746), B(1.111e9, 1086) ] },
        { id: "nami", name: "Nami", wiki: "Nami", bounties: [
          B(16e6, 320), B(66e6, 746), B(366e6, 1086) ] },
        { id: "usopp", name: "Usopp", wiki: "Usopp", bounties: [
          B(30e6, 320, { note: "Issued to his alias, Sogeking." }), B(200e6, 746), B(500e6, 1086) ] },
        { id: "sanji", name: "Sanji", wiki: "Sanji", bounties: [
          B(77e6, 320), B(177e6, 746), B(330e6, 878, { alive: true, note: "Raised once his Vinsmoke lineage came out." }), B(1.032e9, 1086) ] },
        { id: "chopper", name: "Tony Tony Chopper", wiki: "Tony_Tony_Chopper", bounties: [
          B(50, 320, { note: "The Marines mistook him for the crew's pet." }), B(100, 746), B(1000, 1086) ] },
        { id: "robin", name: "Nico Robin", wiki: "Nico_Robin", bounties: [
          B(79e6, 278, a({ year: 1502, note: "Issued when she was 8, after Ohara." })), B(80e6, 320), B(130e6, 746), B(930e6, 1086) ] },
        { id: "franky", name: "Franky", wiki: "Franky", bounties: [
          B(44e6, 320), B(94e6, 746), B(394e6, 1086) ] },
        { id: "brook", name: "Brook", wiki: "Brook", bounties: [
          B(33e6, 381, a({ year: 1472, note: "From his Rumbar Pirates days." })), B(83e6, 746), B(383e6, 1086) ] },
        { id: "jinbe", name: "Jinbe", wiki: "Jinbe", bounties: [
          B(438e6, 878), B(1.1e9, 1086) ] }
      ]},

      { name: "Red Hair Pirates", members: [
        { id: "shanks", name: "Shanks", wiki: "Shanks", bounties: [ B(4.048e9, 958, A) ] }
      ]},

      { name: "Heart Pirates", members: [
        { id: "law", name: "Trafalgar D. Water Law", wiki: "Trafalgar_D._Water_Law", bounties: [
          B(200e6, 392, A), B(440e6, 590, A), B(500e6, 746), B(3e9, 1086) ] }
      ]},

      { name: "Whitebeard Pirates", members: [
        { id: "whitebeard", name: "Edward Newgate (Whitebeard)", wiki: "Edward_Newgate", bounties: [
          B(5.046e9, 958, a({ year: 1522, note: "Revealed long after his death at Marineford." })) ] },
        { id: "marco", name: "Marco", wiki: "Marco", bounties: [ B(1.374e9, 958, A) ] },
        { id: "ace", name: "Portgas D. Ace", wiki: "Portgas_D._Ace", bounties: [ B(550e6, 459, A) ] }
      ]},

      { name: "Cross Guild", members: [
        { id: "buggy", name: "Buggy", wiki: "Buggy", bounties: [ B(15e6, 425, A), B(3.189e9, 1089, A) ] },
        { id: "mihawk", name: "Dracule Mihawk", wiki: "Dracule_Mihawk", bounties: [ B(3.59e9, 1089, A) ] },
        { id: "crocodile", name: "Crocodile", wiki: "Crocodile", bounties: [
          B(81e6, 88, a({ note: "Former bounty, before he became a Warlord." })), B(1.965e9, 1089, A) ] }
      ]},

      { name: "Revolutionary Army", members: [
        { id: "sabo", name: "Sabo", wiki: "Sabo", bounties: [ B(602e6, 1088, A) ] }
      ]},

      { name: "Blackbeard Pirates", members: [
        { id: "blackbeard", name: "Marshall D. Teach (Blackbeard)", wiki: "Marshall_D._Teach", bounties: [
          B(2.247e9, 958, A), B(3.996e9, 1086, A) ] }
      ]},

      { name: "Beasts Pirates", members: [
        { id: "kaido", name: "Kaido", wiki: "Kaidou", bounties: [ B(4.611e9, 958, A) ] },
        { id: "king", name: "King", wiki: "King", bounties: [ B(1.39e9, 1000, A) ] },
        { id: "queen", name: "Queen", wiki: "Queen", bounties: [ B(1.32e9, 1000, A) ] },
        { id: "jack", name: "Jack", wiki: "Jack", bounties: [ B(1e9, 752, A) ] },
        { id: "whoswho", name: "Who's-Who", wiki: "Who's-Who", bounties: [ B(546e6, 982, A) ] },
        { id: "blackmaria", name: "Black Maria", wiki: "Black_Maria", bounties: [ B(480e6, 982, A) ] },
        { id: "sasaki", name: "Sasaki", wiki: "Sasaki", bounties: [ B(472e6, 982, A) ] },
        { id: "ulti", name: "Ulti", wiki: "Ulti", bounties: [ B(400e6, 982, A) ] },
        { id: "pageone", name: "Page One", wiki: "Page_One", bounties: [ B(290e6, 982, A) ] },
        { id: "hawkins", name: "Basil Hawkins", wiki: "Basil_Hawkins", bounties: [ B(249e6, 392, A), B(320e6, 878) ] },
        { id: "apoo", name: "Scratchmen Apoo", wiki: "Scratchmen_Apoo", bounties: [ B(198e6, 392, A), B(350e6, 878) ] }
      ]},

      { name: "Big Mom Pirates", members: [
        { id: "bigmom", name: "Charlotte Linlin (Big Mom)", wiki: "Charlotte_Linlin", bounties: [ B(4.388e9, 958, A) ] },
        { id: "katakuri", name: "Charlotte Katakuri", wiki: "Charlotte_Katakuri", bounties: [ B(1.057e9, 878, A) ] },
        { id: "smoothie", name: "Charlotte Smoothie", wiki: "Charlotte_Smoothie", bounties: [ B(932e6, 878, A) ] },
        { id: "cracker", name: "Charlotte Cracker", wiki: "Charlotte_Cracker", bounties: [ B(860e6, 806, A) ] },
        { id: "snack", name: "Charlotte Snack", wiki: "Charlotte_Snack", bounties: [ B(600e6, 847, a({ note: "Former bounty." })) ] }
      ]},

      { name: "Kid Pirates", members: [
        { id: "kid", name: "Eustass Kid", wiki: "Eustass_Kid", bounties: [ B(315e6, 392, A), B(470e6, 878), B(3e9, 1086) ] },
        { id: "killer", name: "Killer", wiki: "Killer", bounties: [ B(162e6, 392, A), B(200e6, 878) ] }
      ]},

      { name: "Roger Pirates", members: [
        { id: "roger", name: "Gol D. Roger", wiki: "Gol_D._Roger", bounties: [
          B(5.564e9, 958, a({ year: 1500, note: "His bounty at the time of his execution." })) ] }
      ]},

      { name: "Straw Hat Grand Fleet", members: [
        { id: "bartolomeo", name: "Bartolomeo", wiki: "Bartolomeo", bounties: [ B(150e6, 636, A), B(200e6, 878, A) ] },
        { id: "cavendish", name: "Cavendish", wiki: "Cavendish", bounties: [ B(280e6, 633, A) ] },
        { id: "ideo", name: "Ideo", wiki: "Ideo", bounties: [ B(150e6, 637, A) ] },
        { id: "chinjao", name: "Don Chinjao", wiki: "Don_Chinjao", bounties: [ B(542e6, 640, a({ note: "Former bounty from his pirate days." })) ] }
      ]},

      { name: "Kuja Pirates", members: [
        { id: "hancock", name: "Boa Hancock", wiki: "Boa_Hancock", bounties: [
          B(80e6, 409, a({ note: "Former bounty, before she became a Warlord." })), B(1.659e9, 1089, A) ] }
      ]},

      { name: "Donquixote Pirates", members: [
        { id: "doflamingo", name: "Donquixote Doflamingo", wiki: "Donquixote_Doflamingo", bounties: [
          B(340e6, 700, a({ note: "Former bounty, before he became a Warlord." })) ] }
      ]},

      { name: "Bonney Pirates", members: [
        { id: "bonney", name: "Jewelry Bonney", wiki: "Jewelry_Bonney", bounties: [ B(140e6, 392, A), B(320e6, 878) ] }
      ]},

      { name: "Fire Tank Pirates", members: [
        { id: "bege", name: "Capone Bege", wiki: "Capone_Bege", bounties: [ B(138e6, 392, A), B(350e6, 878) ] }
      ]},

      { name: "Fallen Monk Pirates", members: [
        { id: "urouge", name: "Urouge", wiki: "Urouge", bounties: [ B(108e6, 392, A) ] }
      ]},

      { name: "SWORD (Marines)", members: [
        { id: "drake", name: "X Drake", wiki: "X_Drake", bounties: [ B(222e6, 392, a({ note: "Issued while he posed as a pirate captain." })) ] }
      ]},

      { name: "Thriller Bark Pirates", members: [
        { id: "moria", name: "Gecko Moria", wiki: "Gecko_Moria", bounties: [
          B(320e6, 339, a({ note: "Former bounty, before he became a Warlord." })) ] }
      ]},

      { name: "Giant Warrior Pirates", members: [
        { id: "dorry", name: "Dorry", wiki: "Dorry", bounties: [ B(100e6, 71, a({ year: 1422, note: "Issued about a century before the story." })) ] },
        { id: "brogy", name: "Brogy", wiki: "Brogy", bounties: [ B(100e6, 71, a({ year: 1422, note: "Issued about a century before the story." })) ] }
      ]},

      { name: "Caribou Pirates", members: [
        { id: "caribou", name: "Caribou", wiki: "Caribou", bounties: [ B(210e6, 525, A) ] },
        { id: "coribou", name: "Coribou", wiki: "Coribou", bounties: [ B(190e6, 525, A) ] }
      ]},

      { name: "Independent", members: [
        { id: "weevil", name: "Edward Weevil", wiki: "Edward_Weevil", bounties: [ B(480e6, 878, A) ] }
      ]},

      { name: "Bellamy Pirates", members: [
        { id: "bellamy", name: "Bellamy", wiki: "Bellamy", bounties: [ B(55e6, 146, A) ] }
      ]},

      { name: "Foxy Pirates", members: [
        { id: "foxy", name: "Foxy", wiki: "Foxy", bounties: [ B(24e6, 207, A) ] }
      ]},

      { name: "East Blue Pirates", members: [
        { id: "arlong", name: "Arlong", wiki: "Arlong", bounties: [ B(20e6, 37, A) ] },
        { id: "krieg", name: "Don Krieg", wiki: "Don_Krieg", bounties: [ B(17e6, 20, A) ] },
        { id: "kuro", name: "Kuro", wiki: "Kuro", bounties: [ B(16e6, 13, a({ year: 1519, note: "Issued before he faked his death." })) ] }
      ]}
    ]
  };
})();
