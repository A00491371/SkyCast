import { SafeAreaView, StyleSheet, Text } from 'react-native';

export default function FavoritesScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>My Favorites</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#e2e8f0',
    },
});
