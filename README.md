# Movie Discovery

A React Native app for iOS and Android to browse trending movies, search and filter by genre, view details, and keep a watchlist and favourites. All movie data is fetched live from TMDB.

## Run the app

Requirements:

- Node 22.11 or newer
- React Native environment set up as in the [official guide](https://reactnative.dev/docs/set-up-your-environment) (Xcode for iOS, Android Studio for Android)

Steps:

1. Install dependencies.

   ```sh
   npm install
   cd ios && bundle install && bundle exec pod install && cd ..
   ```

2. Add your TMDB API key. Get a free key at [themoviedb.org](https://www.themoviedb.org/) under **Settings > API**. Use the short **API Key**, not the long "API Read Access Token".

   ```sh
   cp src/config.local.example.ts src/config.local.ts
   ```

   ```ts
   // src/config.local.ts (git-ignored, never commit it)
   export const TMDB_API_KEY_LOCAL = 'your-api-key';
   ```

3. Start Metro, then run the app in a second terminal.

   ```sh
   npm start
   npm run ios       # or: npm run android
   ```

4. Run the tests.

   ```sh
   npm test
   ```

Without a key the app still opens, and shows an error with a retry button.

## Architecture

Plain React Native with TypeScript. No navigation library or state library is needed for 4 screens.

```
App.tsx               Providers, tab state, and which screen is shown
src/
  api/tmdb.ts         All TMDB requests in one place
  config.ts           API settings; reads the key from config.local.ts
  context/
    GenresProvider    Loads genres once, maps ids to names
    LibraryProvider   Watchlist and favourites, loaded and saved on device
  theme/
    ThemeProvider     Light and dark colours, theme toggle
    fonts.ts          Font names
  storage/            On-device storage for saved movies
  screens/            Home, Search (Explore), Details, Saved
  components/         Bottom nav, poster, rating badge, icons, states
  utils/format.ts     Dates, runtime, rating and genre formatting
  assets/fonts/       Sora and Plus Jakarta Sans (OFL licence)
```

- **Navigation:** `App.tsx` keeps the active tab and the selected movie in state. A selected movie opens Details over the tabs; Back clears it.
- **Data flow:** screens call `api/tmdb.ts` and handle loading, error, and empty states themselves. Shared data (theme, genres, saved movies) comes from React context.
- **UI:** a glass style with blurred colour glows, built with `react-native-svg` for icons and gradients. Every screen supports light and dark mode.
- **Saved movies:** the watchlist and favourites are saved on the device with AsyncStorage (`src/storage/libraryStorage.ts`), so they survive restarts. They are not synced between devices and are removed if the app is uninstalled.

## API

[The Movie Database (TMDB) API v3](https://developer.themoviedb.org/docs), with the API key sent as a query parameter.

| Endpoint | Used for |
| --- | --- |
| `GET /trending/movie/week` | Home: featured movie and trending list |
| `GET /movie/popular` | Explore: default results |
| `GET /search/movie` | Explore: search by title |
| `GET /discover/movie` | Explore: filter by genre |
| `GET /genre/movie/list` | Genre names and filter chips |
| `GET /movie/{id}` | Details: runtime, genres, languages |

Images come from `https://image.tmdb.org/t/p/`.

This product uses the TMDB API but is not endorsed or certified by TMDB.
