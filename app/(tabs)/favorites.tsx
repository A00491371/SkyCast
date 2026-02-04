import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    SafeAreaView
} from 'react-native';
import axios from 'axios';
import { useFocusEffect } from 'expo-router';
import { getAllFavorites, deleteFavorite } from '../../lib/database';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface FavoriteItem {
    id: number;
    name: string;
    lat: number;
    lon: number;
}

interface WeatherFavorite extends FavoriteItem {
    temp?: number;
    code?: number;
    isLoading: boolean;
    hasError?: boolean;
}

export default function FavoritesScreen() {
    const [favorites, setFavorites] = useState<WeatherFavorite[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [])
    );

    const loadFavorites = async () => {
        setIsLoading(true);
        try {
            const saved: any[] = await getAllFavorites();

            const initialList: WeatherFavorite[] = saved.map(item => ({
                ...item,
                isLoading: true
            }));
            setFavorites(initialList);

            const withWeather = await Promise.all(
                initialList.map(async (item) => {
                    try {
                        const response = await axios.get(
                            `https://api.open-meteo.com/v1/forecast?latitude=${item.lat}&longitude=${item.lon}&current_weather=true`
                        );
                        return {
                            ...item,
                            temp: response.data.current_weather.temperature,
                            code: response.data.current_weather.weathercode,
                            isLoading: false
                        };
                    } catch (e) {
                        return { ...item, isLoading: false, hasError: true };
                    }
                })
            );

            setFavorites(withWeather);
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Failed to load favorites.');
        } finally {
            setIsLoading(false);
        }
    };

    const removeFavorite = async (id: number) => {
        try {
            await deleteFavorite(id);
            loadFavorites();
        } catch (e) {
            Alert.alert('Error', 'Failed to remove favorite.');
        }
    };

    const describeWeather = (code?: number) => {
        if (code === undefined) return '...';
        if (code === 0) return 'Clear';
        if (code <= 3) return 'Cloudy';
        if (code <= 48) return 'Fog';
        if (code <= 55) return 'Drizzle';
        if (code <= 65) return 'Rain';
        if (code <= 75) return 'Snow';
        if (code >= 95) return 'Storm';
        return 'Unknown';
    };

    const renderItem = ({ item }: { item: WeatherFavorite }) => (
        <View style={styles.card}>
            <View style={styles.infoSection}>
                <Text style={styles.cityText}>{item.name}</Text>
                <Text style={styles.coordText}>
                    {item.lat.toFixed(2)}, {item.lon.toFixed(2)}
                </Text>
            </View>

            <View style={styles.weatherSection}>
                {item.isLoading ? (
                    <ActivityIndicator size="small" color="#60a5fa" />
                ) : item.hasError ? (
                    <Text style={styles.errorText}>Error</Text>
                ) : (
                    <>
                        <Text style={styles.tempText}>{item.temp}°</Text>
                        <Text style={styles.descText}>{describeWeather(item.code)}</Text>
                    </>
                )}
            </View>

            <TouchableOpacity onPress={() => removeFavorite(item.id)} style={styles.deleteBtn}>
                <IconSymbol size={24} name="trash.fill" color="#ef4444" />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.header}>My Favorites</Text>

            {isLoading && favorites.length === 0 ? (
                <ActivityIndicator size="large" color="#60a5fa" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={<Text style={styles.emptyText}>No favorites yet.</Text>}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 20,
        color: '#e2e8f0',
    },
    list: {
        padding: 20,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#1e293b',
        borderRadius: 15,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#334155',
    },
    infoSection: {
        flex: 2,
    },
    cityText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#e2e8f0',
    },
    coordText: {
        fontSize: 12,
        color: '#64748b',
    },
    weatherSection: {
        flex: 1,
        alignItems: 'center',
    },
    tempText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#60a5fa',
    },
    descText: {
        fontSize: 12,
        color: '#94a3b8',
    },
    errorText: {
        color: '#f87171',
        fontSize: 12,
    },
    deleteBtn: {
        padding: 10,
        marginLeft: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: '#64748b',
        marginTop: 50,
    },
});
