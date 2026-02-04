import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Keyboard,
    Alert,
    ScrollView,
    SafeAreaView
} from 'react-native';
import axios from 'axios';
import { useFocusEffect } from 'expo-router';
import { addFavorite, getAllFavorites, setupDatabase } from '../../lib/database';

interface WeatherInfo {
    temp: number;
    windSpeed: number;
    code: number;
}

interface LocationResult {
    name: string;
    lat: number;
    lon: number;
    country?: string;
}

export default function SearchScreen() {
    const [searchText, setSearchText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [weatherInfo, setWeatherInfo] = useState<WeatherInfo | null>(null);
    const [locationResult, setLocationResult] = useState<LocationResult | null>(null);
    const [favoriteCount, setFavoriteCount] = useState(0);

    useFocusEffect(
        useCallback(() => {
            updateFavoriteCount();
        }, [])
    );

    const updateFavoriteCount = async () => {
        try {
            await setupDatabase();
            const favorites = await getAllFavorites();
            setFavoriteCount(favorites.length);
        } catch (e) {
            console.error(e);
        }
    };

    const performSearch = async () => {
        if (!searchText.trim()) return;

        Keyboard.dismiss();
        setIsLoading(true);
        setWeatherInfo(null);
        setLocationResult(null);

        try {
            // Geocoding
            const geoRes = await axios.get(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchText)}&count=1&language=en&format=json`
            );

            if (!geoRes.data.results || geoRes.data.results.length === 0) {
                Alert.alert('Not Found', 'City not found.');
                setIsLoading(false);
                return;
            }

            const found = geoRes.data.results[0];
            const loc = {
                name: found.name,
                lat: found.latitude,
                lon: found.longitude,
                country: found.country
            };
            setLocationResult(loc);

            // Weather
            const weatherRes = await axios.get(
                `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current_weather=true`
            );
            setWeatherInfo({
                temp: weatherRes.data.current_weather.temperature,
                windSpeed: weatherRes.data.current_weather.windspeed,
                code: weatherRes.data.current_weather.weathercode,
            });

        } catch (error) {
            Alert.alert('Error', 'Failed to fetch data.');
        } finally {
            setIsLoading(false);
        }
    };

    const saveFavorite = async () => {
        if (!locationResult) return;

        if (favoriteCount >= 5) {
            Alert.alert('Limit Reached', 'Maximum 5 favorites allowed.');
            return;
        }

        try {
            await addFavorite(locationResult.name, locationResult.lat, locationResult.lon);
            Alert.alert('Success', `${locationResult.name} added to favorites!`);
            updateFavoriteCount();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Could not save.');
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
                <Text style={styles.title}>Find Weather</Text>

                <View style={styles.searchBox}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter city name"
                        placeholderTextColor="#64748b"
                        value={searchText}
                        onChangeText={setSearchText}
                        onSubmitEditing={performSearch}
                    />
                    <TouchableOpacity style={styles.searchBtn} onPress={performSearch}>
                        <Text style={styles.searchBtnText}>Search</Text>
                    </TouchableOpacity>
                </View>

                {isLoading && <ActivityIndicator size="large" color="#60a5fa" style={{ marginTop: 20 }} />}

                {weatherInfo && locationResult && (
                    <View style={styles.resultCard}>
                        <Text style={styles.cityName}>{locationResult.name}, {locationResult.country}</Text>
                        <Text style={styles.tempDisplay}>{weatherInfo.temp}°C</Text>
                        <Text style={styles.condition}>{describeWeather(weatherInfo.code)}</Text>
                        <Text style={styles.windInfo}>Wind: {weatherInfo.windSpeed} km/h</Text>

                        <TouchableOpacity
                            style={[styles.saveBtn, favoriteCount >= 5 && styles.disabledBtn]}
                            onPress={saveFavorite}
                            disabled={favoriteCount >= 5}
                        >
                            <Text style={styles.saveBtnText}>
                                {favoriteCount >= 5 ? 'Favorites Full (5/5)' : 'Add to Favorites'}
                            </Text>
                        </TouchableOpacity>
                        <Text style={styles.countText}>Favorites: {favoriteCount}/5</Text>
                    </View>
                )}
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
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#e2e8f0',
    },
    searchBox: {
        flexDirection: 'row',
        width: '100%',
        marginBottom: 20,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#334155',
        padding: 12,
        borderRadius: 10,
        marginRight: 10,
        backgroundColor: '#1e293b',
        color: '#e2e8f0',
    },
    searchBtn: {
        backgroundColor: '#3b82f6',
        padding: 12,
        borderRadius: 10,
        justifyContent: 'center',
    },
    searchBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    resultCard: {
        marginTop: 20,
        padding: 25,
        backgroundColor: '#1e293b',
        borderRadius: 20,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#334155',
    },
    cityName: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#e2e8f0',
    },
    tempDisplay: {
        fontSize: 56,
        fontWeight: 'bold',
        color: '#60a5fa',
    },
    condition: {
        fontSize: 18,
        color: '#cbd5e1',
        marginBottom: 10,
    },
    windInfo: {
        fontSize: 16,
        marginBottom: 20,
        color: '#94a3b8',
    },
    saveBtn: {
        backgroundColor: '#10b981',
        paddingVertical: 14,
        paddingHorizontal: 35,
        borderRadius: 30,
        marginBottom: 10,
    },
    disabledBtn: {
        backgroundColor: '#475569',
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    countText: {
        fontSize: 12,
        color: '#64748b',
    },
});
