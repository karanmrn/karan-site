export const featured = [
  {
    name: "Pubmaxxing",
    category: "UK · Web app",
    summary: "A map of UK pubs and what they charge for a pint.",
    detail:
      "I built it for the group chat. Check the price of a round, pick a few pubs and send everyone the route.",
    url: "https://pubmaxxing.com",
    action: "Try Pubmaxxing",
  },
  {
    name: "Evie",
    category: "Swift · macOS preview",
    summary: "A voice assistant with a memory that stays on your Mac.",
    detail:
      "I wanted to pick up a conversation the next day without explaining everything again. Evie stores that context locally. This is an early Mac preview.",
    url: "https://github.com/karanmrn/Evie",
    action: "View on GitHub",
  },
  {
    name: "kstack",
    category: "Open source · AI agents",
    summary: "The skills I use to run coding agents across my Macs.",
    detail:
      "When a test fails, I want to know if my change broke it. Here’s how one kstack skill compares two runs.",
    url: "https://github.com/karanmrn/kstack",
    action: "View on GitHub",
  },
];

export function projectLink(name: string) {
  return "/projects#" + name.toLowerCase();
}
