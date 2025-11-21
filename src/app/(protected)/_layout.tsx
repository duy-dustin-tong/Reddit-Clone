import { Redirect, Slot, Stack, router } from 'expo-router'
import { useAuth } from '@clerk/clerk-expo'
import { View } from 'react-native';
import { AntDesign, Feather, Entypo, MaterialIcons } from '@expo/vector-icons';

export default function AppLayout() {
  const { isSignedIn } = useAuth()

  if (!isSignedIn) {
    return <Redirect href={'../(auth)/sign-in'} />
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name='post/[id]' 
        options={{ 
          headerTitle: '', 
          headerStyle: { backgroundColor: '#FF5700'},
          animation: 'slide_from_bottom',
          
          headerLeft: () => <AntDesign name='close' size={24} color='white' onPress={() => router.back()} />,
          headerRight: () => 
            <View style={{ flexDirection: 'row', gap: 10}}>
              <Entypo name='trash' size={24} color='white' />
              <AntDesign name='search' size={24} color='white' />
              <MaterialIcons name='sort' size={24} color='white' />
              <Entypo name='dots-three-horizontal' size={24} color='white' />
            </View>
        }}
      />

      <Stack.Screen name="groupSelector" options={{ headerShown: false}} />
    </Stack>
  )
}