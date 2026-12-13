// The shop's catalogue. A real shop would read it from its database.
export const products = [
  {
    id: 'mug',
    name: 'NotifyHub mug',
    description: 'Holds coffee while your notifications go out.',
    price: 12,
    emoji: '☕',
  },
  {
    id: 'hoodie',
    name: 'Hoodie',
    description: 'Warm, soft, and it never misses a message.',
    price: 45,
    emoji: '🧥',
  },
  {
    id: 'stickers',
    name: 'Sticker pack',
    description: 'Ten bells for your laptop.',
    price: 4,
    emoji: '🔔',
  },
];

export const findProduct = (id) => products.find((p) => p.id === id);
