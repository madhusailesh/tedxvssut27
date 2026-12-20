export const EVENT_INFO = {
  name: "TEDxVSSUT",
  tagline: "Dialects of Discovery",
  date: "TBD 2027",
  time: "9:00 AM - 5:00 PM",
  venue: "TBD",
} as const;

export const TICKET_TIERS = {
  "399": {
    id: "399",
    name: "Standard Pass",
    price: 399,
    description: "General seating + Access to all TEDx talks",
    perks: ["Access to all sessions", "Digital Certificate", "Event Entry Pass"],
  },
  "499": {
    id: "499",
    name: "Delegate Pass",
    price: 499,
    description: "Preferred seating + Event Kit included",
    perks: [
      "Access to all sessions",
      "TEDxVSSUT Delegate Kit",
      "Digital Certificate",
      "Refreshments",
    ],
  },
  "599": {
    id: "599",
    name: "VIP Pass",
    price: 599,
    description: "Front-row seating + Premium Kit & Networking",
    perks: [
      "Front-row reserved seating",
      "Premium Delegate Kit",
      "Networking with speakers",
      "Lunch & Refreshments",
    ],
  },
} as const;

export type TicketTierKey = keyof typeof TICKET_TIERS;