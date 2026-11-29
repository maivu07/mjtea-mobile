# MJtea

MJtea is a mobile ordering app for a small shop that sells milk tea, coffee, tea and pastries. Users can log in, browse the menu, customise their drink, place a pickup order and see their order history. The app was made as the course project for Mobile Programming at Haaga-Helia.

## Features

- Email login and registration with Firebase Authentication, plus password reset
- Optional Face ID or fingerprint unlock when the app is opened again
- Home screen with a drink suggestion based on the local weather (OpenWeatherMap)
- MJ Points: 1 point for every euro spent, calculated from the order history
- Menu with categories, search and favourites
- Product page where the user picks size, sugar level, ice level and toppings, and the price updates right away
- Cart that is saved on the phone, so it is still there after closing the app
- Pickup orders saved in Cloud Firestore, order history and "Order again"
- Profile with a photo from the camera or the photo library
- Map that shows the store, the distance from the user and a button for directions
- Call or email the store straight from the app

## Technologies

- React Native, Expo SDK 58, TypeScript
- Expo Router (stack and tab navigation, protected routes)
- Firebase Authentication and Cloud Firestore
- OpenWeatherMap REST API (fetch)
- AsyncStorage for the cart, favourites, Face ID setting and profile photo

### Device and Expo APIs

| API | Used for |
| --- | --- |
| expo-local-authentication | Face ID or fingerprint unlock |
| expo-image-picker | Profile photo from camera or library |
| expo-haptics | Vibration when adding to cart and placing an order |
| expo-location | Local weather and distance to the store |
| react-native-maps | Store map |
| expo-linking | Calling, email and directions |

## Project structure

```
src/
  app/          screens and navigation (Expo Router)
    (tabs)/     Home, Menu, Orders, Profile
    product/    product detail page
  components/   reusable UI parts (buttons, chips, cards)
  constants/    colours, store details, storage keys
  context/      app state: auth, cart, favourites, security
  data/         menu and toppings
  services/     Firebase, orders, weather, biometrics
  types/        TypeScript types
  utils/        price calculation and error messages
```

## How to run

1. Install packages: `npm install`
2. Copy `.env.example` to `.env` and fill in the Firebase config and an OpenWeatherMap API key
3. In Firebase, turn on Email/Password login and create a Firestore database. The rules are in `firestore.rules`
4. Start the app: `npx expo start`, then open it in Expo Go or the iOS simulator

Note: in Expo Go on iPhone, Face ID falls back to the phone passcode. It works fully in a development build.
