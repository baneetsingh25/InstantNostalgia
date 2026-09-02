export interface SamplePhoto {
  id: string
  title: string
  url: string
  caption: string
  filmStockId: string
  date: string
}

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'sample-1',
    title: 'Vintage Yellow Cruiser',
    url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1000&auto=format&fit=crop',
    caption: "Summer '98 Roadtrip",
    filmStockId: 'sepia-70s',
    date: '14/07/1998',
  },
  {
    id: 'sample-2',
    title: 'Kyoto Coffee Corner',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000&auto=format&fit=crop',
    caption: 'Morning Brew, Kyoto',
    filmStockId: 'original',
    date: '12/10/2023',
  },
  {
    id: 'sample-3',
    title: 'Late Night Diner',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop',
    caption: 'Diner Nights & Neon',
    filmStockId: 'disposable-90s',
    date: '03/11/1995',
  },
  {
    id: 'sample-4',
    title: 'Morning Forest Mist',
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=1000&auto=format&fit=crop',
    caption: 'Deep in the PNW Fog',
    filmStockId: 'bw-silver',
    date: '28/09/2022',
  },
  {
    id: 'sample-5',
    title: 'Vinyl & Turntable',
    url: 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=1000&auto=format&fit=crop',
    caption: 'Sunday Spin on 33 RPM',
    filmStockId: 'cinestill',
    date: '18/04/2021',
  },
]
