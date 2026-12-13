// Public X search, 13 December 2026. The original embeds retain images,
// conversation context and current counters. Likes below are a snapshot.
export const editions = [
  {
    name: "Most liked",
    items: [
      ["2096690095575233000", "Thank you Tibo !!", 758, "6 Sep 2026"],
      [
        "2108646490109624342",
        "Put the reset in the bag bro please. It’s not available in the EU!!!",
        701,
        "9 Oct 2026",
      ],
      ["2080543799558746147", "Yes please", 326, "24 Jul 2026"],
      [
        "2109874673031008597",
        "Please put a banked reset in the bag too 🙏",
        257,
        "13 Oct 2026",
      ],
      ["1545383308741181441", "Pinned reply to @javroar", 251, "8 Jul 2022"],
      ["2098126550554091988", "Thank you Tibo .", 212, "10 Sep 2026"],
    ],
  },
  {
    name: "Meme replies",
    items: [
      [
        "2109874673031008597",
        "Please put a banked reset in the bag too 🙏",
        257,
        "13 Oct 2026",
      ],
      [
        "2118270601651532153",
        "How Clav felt after the tweet",
        128,
        "5 Nov 2026",
      ],
      ["2096690095575233000", "Thank you Tibo !!", 758, "6 Sep 2026"],
      [
        "2091410398725452013",
        "We’re on a generational run!!!",
        145,
        "23 Aug 2026",
      ],
      ["2114782100570484781", "My reply to @OpenAI", 110, "26 Oct 2026"],
    ],
  },
  {
    name: "Posts",
    items: [
      ["748226883075006464", "Download a Bear!", 28, "29 Jun 2016"],
      [
        "2095967556079177869",
        "@claudeai just gave a free reset!!!!! Build something great",
        7,
        "4 Sep 2026",
      ],
      ["1213534279130439680", "2020 is my year !", 6, "4 Jan 2020"],
      [
        "2113241053595853077",
        "The Office is hands down the best series ever!",
        5,
        "22 Oct 2026",
      ],
      ["1667285814454239233", "The Weeknd hands down!!", 5, "9 Jun 2023"],
    ],
  },
  {
    name: "Off duty",
    items: [
      ["1213534279130439680", "2020 is my year !", 6, "4 Jan 2020"],
      [
        "1269993284761382914",
        "Can’t wait for this year to end !",
        5,
        "8 Jun 2020",
      ],
      [
        "1716540745442558021",
        "I FINALLY MET LEWIS HAMILTON!!",
        5,
        "23 Oct 2023",
      ],
      [
        "2111498115601912246",
        "A 10£ note fell on the London tube and nobody on the tube wanted to pick it up. People just left it there. I love London xx",
        2,
        "17 Oct 2026",
      ],
      [
        "2113241053595853077",
        "The Office is hands down the best series ever!",
        5,
        "22 Oct 2026",
      ],
    ],
  },
] as const;

export function pagesOf(index: number) {
  const rows = editions[index].items;
  return index === 3 ? rows.filter((_, i) => i !== 1) : rows;
}

// Two posts share the same paper in Off duty. Prefer that spread for both.
export const posts = Array.from(
  new Map(
    editions.flatMap(({ items, name }, issue) =>
      items.map(([id, label, likes, date], page) => {
        const index = issue === 3 && page > 0 ? page - 1 : page;
        return [
          id,
          {
            label,
            kind: "X post",
            detail: name + " · " + date + " · " + likes + " likes",
            action: "/x#" + (issue + 1) + "-" + (index + 1),
          },
        ] as const;
      }),
    ),
  ).values(),
);
