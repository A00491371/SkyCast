import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import axios from 'axios';

interface WeatherInfo {
  temp: number;
  windSpeed: number;
  code: number;
}

export default function HomeScreen() {
  const [position, setPosition] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [weatherInfo, setWeatherInfo] = useState<WeatherInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        setIsLoading(false);
        return;
      }

      let currentPosition = await Location.getCurrentPositionAsync({});
      setPosition(currentPosition);
      await loadWeather(currentPosition.coords.latitude, currentPosition.coords.longitude);
    })();
  }, []);

  const loadWeather = async (lat: number, lon: number) => {
    try {
      const response = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
      );
      setWeatherInfo({
        temp: response.data.current_weather.temperature,
        windSpeed: response.data.current_weather.windspeed,
        code: response.data.current_weather.weathercode,
      });
    } catch (err) {
      setError('Failed to load weather data');
    } finally {
      setIsLoading(false);
    }
  };

  const describeWeather = (code: number) => {
    if (code === 0) return 'Clear';
    if (code <= 3) return 'Partly Cloudy';
    if (code <= 48) return 'Foggy';
    if (code <= 55) return 'Drizzle';
    if (code <= 65) return 'Rainy';
    if (code <= 75) return 'Snowy';
    if (code >= 95) return 'Thunderstorm';
    return 'Unknown';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.header}>My Location</Text>

        {isLoading ? (
          <ActivityIndicator size="large" color="#60a5fa" />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : weatherInfo ? (
          <View style={styles.weatherCard}>
            <Text style={styles.tempText}>{weatherInfo.temp}°C</Text>
            <Text style={styles.conditionText}>{describeWeather(weatherInfo.code)}</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailText}>Wind: {weatherInfo.windSpeed} km/h</Text>
            </View>
            <Text style={styles.coordsText}>
              {position?.coords.latitude.toFixed(2)}, {position?.coords.longitude.toFixed(2)}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#e2e8f0',
  },
  weatherCard: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: '#334155',
  },
  tempText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  conditionText: {
    fontSize: 20,
    marginBottom: 20,
    color: '#cbd5e1',
  },
  detailRow: {
    marginBottom: 15,
  },
  detailText: {
    fontSize: 16,
    color: '#94a3b8',
  },
  errorText: {
    color: '#f87171',
    fontSize: 16,
  },
  coordsText: {
    marginTop: 10,
    fontSize: 12,
    color: '#64748b',
  },
});
