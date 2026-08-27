export interface Trip {
  id: string;
  title: string;
  description: string;
  location: string;
  image: string;
  date: string;
}

export const dummyTrips: Trip[] = [
  {
    id: '1',
    title: 'Santorini Escape',
    description: 'Whitewashed houses, blue domes, and stunning sunsets over the Aegean Sea.',
    location: 'Santorini, Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80',
    date: 'Aug 10 – Aug 18, 2025',
  },
  {
    id: '2',
    title: 'Tokyo Lights',
    description: 'Lost in the neon glow of Shibuya and the serenity of ancient temples.',
    location: 'Tokyo, Japan',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    date: 'Sep 2 – Sep 14, 2025',
  },
  {
    id: '3',
    title: 'Safari Dreams',
    description: 'Witnessing the great migration across the golden Maasai Mara plains.',
    location: 'Maasai Mara, Kenya',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80',
    date: 'Oct 5 – Oct 12, 2025',
  },
  {
    id: '4',
    title: 'Patagonia Trek',
    description: 'Raw wilderness, glaciers, and wind-swept peaks at the end of the world.',
    location: 'Torres del Paine, Chile',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
    date: 'Nov 20 – Dec 1, 2025',
  },
  {
    id: '5',
    title: 'Bali Serenity',
    description: 'Rice terraces, temple ceremonies, and tropical jungle adventures.',
    location: 'Ubud, Bali',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    date: 'Dec 15 – Dec 25, 2025',
  },
];
