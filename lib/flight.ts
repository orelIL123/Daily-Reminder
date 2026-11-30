/** Where a garment was on screen when the shopper tapped it — the product view flies the picture from here. */
export type FlightOrigin = { rect: DOMRect; src: string; /** the side the piece was showing — the product view opens on it */ view?: 'front' | 'back' };
