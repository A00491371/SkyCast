# SkyCast - Weather Application

A modern React Native weather application built with Expo, featuring real-time weather data, location-based forecasts, and the ability to save favorite locations.

## Features

1.  **Current Location Weather**: Automatically detects your location and displays real-time weather conditions including temperature, wind speed, and weather description.
2.  **City Search**: Search for any city worldwide using the Open-Meteo Geocoding API and view its current weather.
3.  **Favorites Management**: Save up to 5 favorite locations for quick access. Each favorite displays live weather data.
4.  **Data Persistence**: All saved favorites are stored locally using SQLite and persist across app sessions.
5.  **Dark Theme**: Beautiful midnight-themed UI with smooth animations and modern design.

## Screenshots

<table>
<tr>
<td align="center">
<img src="assets/images/home-screen.jpeg" alt="Home Screen" width="250"/>
<br/>
<b>Home Screen</b>
<br/>
Current location weather
</td>
<td align="center">
<img src="assets/images/search-screen.jpeg" alt="Search Screen" width="250"/>
<br/>
<b>Search Screen</b>
<br/>
Search any city worldwide
</td>
<td align="center">
<img src="assets/images/saved-screen.jpeg" alt="Favorites Screen" width="250"/>
<br/>
<b>Favorites Screen</b>
<br/>
Manage saved locations
</td>
</tr>
</table>

## Setup Instructions

1.  **Clone the Repository**:
    ```bash
    git clone <repository-url>
    cd SkyCast
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run the Application**:
    *   **iOS Simulator**:
        ```bash
        npm run ios
        ```
    *   **Android Emulator**:
        ```bash
        npm run android
        ```
    *   **Physical Device (Expo Go)**:
        ```bash
        npm start
        ```
        Scan the QR code with Expo Go app on your device.

## Technical Details

*   **Weather API**: Uses [Open-Meteo API](https://open-meteo.com/) for weather forecasts and geocoding services. No API key required.
*   **Database**: SQLite database (`skycast.db`) for storing favorite locations with automatic schema creation.
*   **Location Services**: `expo-location` for accessing device GPS coordinates.
*   **Icons**: SF Symbols on iOS with Material Icons fallback for Android and web.

## Testing

This application has been tested on:
*   **iOS Simulator**: iPhone 15 Pro (iOS 17.0)
*   **Android Emulator**: Pixel 6 (API 33)
*   **Physical Devices**: Verified using Expo Go on both iOS and Android

## Project Structure

*   `app/(tabs)/` - Main application screens (Home, Search, Favorites)
*   `lib/database.ts` - SQLite database management module
*   `components/` - Reusable UI components

## Technologies Used

*   React Native with Expo SDK 54
*   TypeScript
*   Expo Router for navigation
*   Expo Location for GPS access
*   Expo SQLite for local storage
*   Axios for HTTP requests
*   Material Icons / SF Symbols
