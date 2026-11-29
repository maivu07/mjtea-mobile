// Replace these with the real MJtea details
export const STORE = {
  name: 'MJtea',
  address: '[Street address], Helsinki',
  latitude: 60.1699,
  longitude: 24.9384,
  phone: '+358000000000',
  email: 'hello@mjtea.example',
  openingHours: 'Mon to Fri 8:00 to 18:00, Sat 10:00 to 16:00',
};

export const STORAGE_KEYS = {
  cart: 'mjtea.cart',
  favorites: 'mjtea.favorites',
  faceId: 'mjtea.faceIdEnabled',
  avatar: (uid: string) => `mjtea.avatar.${uid}`,
};
