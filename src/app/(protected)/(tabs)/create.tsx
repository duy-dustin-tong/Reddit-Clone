import { View, Text, Pressable, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { selectedgroupAtom } from '../../../atoms'; 
import { useAtom } from 'jotai';

export default function CreateScreen() {

    const [title, setTitle] = useState<string>('');
    const [bodyText, setBodyText] = useState<string>('');
    const [group, setGroup] = useAtom(selectedgroupAtom);

    const goBack = () =>{
        setTitle('');
        setBodyText('');
        setGroup(null);
        router.back();
    }

    return (
        <SafeAreaView style={{ backgroundColor: 'white', flex: 1, paddingHorizontal: 10 }}>
            {/* HEADER */}
            <View style={{flexDirection: 'row'}}>
                <AntDesign name='close' size={30} color='black' onPress={goBack} />
                
                <Pressable onPress={()=>console.error('Pressed')} style={{ marginLeft: 'auto'}}>
                    <Text style={styles.joinButton}>Post</Text>
                </Pressable>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex: 1}}>
                
                <ScrollView showsVerticalScrollIndicator={false}>

                    {/* COMMUNITY SELECTOR */}
                    <Link href={'groupSelector'} asChild>
                        <Pressable style={styles.communityContainer}>
                            {group ? (
                                <>
                                    <Image source={{ uri: group.image }} style={{ width: 20, height: 20, borderRadius: 10}} />
                                    <Text style={{ fontWeight: 'bold', alignSelf: 'center'}}>{group.name}</Text>
                                </>
                            ): (
                                <>
                                    <Text style={styles.rSlash}>r/</Text>
                                    <Text style={{ fontWeight: '600'}}>Select a community</Text>
                                </>
                            )}
                            
                        </Pressable>
                    </Link>
                    

                    {/* INPUTS */}
                    <TextInput 
                        placeholder='Title'
                        style={{ fontSize: 20, fontWeight: 'bold', paddingVertical: 20 }}
                        value={title}
                        onChangeText={(text)=> setTitle(text)}
                        multiline
                        scrollEnabled={false}
                    />

                    <TextInput 
                        placeholder='Body text (Optional)'
                        value={bodyText}
                        onChangeText={(text)=> setBodyText(text)}
                        multiline
                        scrollEnabled={false}
                    />

                </ScrollView>
                
                
            </KeyboardAvoidingView>
            
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    joinButton: {
        color: 'white', 
        backgroundColor: '#115BCA', 
        borderRadius: 10, 
        fontWeight: 'bold', 
        paddingVertical: 2, 
        paddingHorizontal: 7
    },

    rSlash: {
        backgroundColor: 'black',
        color: 'white',
        paddingVertical: 1,
        paddingHorizontal: 5,
        borderRadius: 10,
        fontWeight: 'bold'
    },

    communityContainer: {
        flexDirection: 'row',
        backgroundColor: '#EDEDED',
        padding: 10,
        borderRadius: 20,
        gap: 5,
        alignSelf: 'flex-start',
        marginVertical: 10
    }
})