import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TelaGastos from './src/screens/TelaGastos';
import TelaLivros from './src/screens/TelaLivros';
import TelaDiario from './src/screens/TelaDiario';
import { FontAwesome } from '@expo/vector-icons';
import { ComponentProps, useEffect, useState } from 'react';
import { setupDatabase } from './src/database/setupDb';
import { ActivityIndicator, View } from 'react-native';

const Tab = createBottomTabNavigator();

export default function App() {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        async function prepare() {
            try {
                await setupDatabase();
                setIsReady(true);
            } catch (e) {
                console.warn(e);
            }
        }
        prepare();
    }, []);

    if (!isReady) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#a6d6e8" />
            </View>
        );
    }
    return(
        <SafeAreaProvider>
            <NavigationContainer>
                <Tab.Navigator screenOptions={({ route }) => ({
                    tabBarIcon: ({ color, size }) => {
                        let iconName: ComponentProps<typeof FontAwesome>['name'] = 'address-book';

                        if(route.name === "Carteira" ) {
                            iconName = 'money';
                        } else if (route.name === "Livros") {
                            iconName = 'book';
                        } else if (route.name === "Diario") {
                            iconName = 'pencil';
                        }

                        return <FontAwesome name={iconName} size={size} color={color} />;
                    },
                    tabBarActiveTintColor: "#a6d6e8",
                    tabBarInactiveTintColor: "gray",
                    headerShown: false,
                })}>
                    <Tab.Screen name="Carteira" component={TelaGastos} />
                    <Tab.Screen name="Livros" component={TelaLivros} />
                    <Tab.Screen name="Diario" component={TelaDiario} />
                </Tab.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    )
}