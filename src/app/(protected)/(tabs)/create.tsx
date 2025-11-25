import { View, Text, Pressable, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image, Alert, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign, Feather } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { selectedgroupAtom } from '../../../atoms'; 
import { useAtom } from 'jotai';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSupabase } from '../../../lib/supabase';
import { Database } from '../../../types/database.types';
import { SupabaseClient } from '@supabase/supabase-js';
import { insertPost } from '../../../services/postService';
import * as ImagePicker from "expo-image-picker"
import { uploadImage } from '../../../utils/supabaseImages';

export default function CreateScreen() {

    const [title, setTitle] = useState<string>('');
    const [bodyText, setBodyText] = useState<string>('');
    const [image, setImage] = useState<string | null>(null);

    const [group, setGroup] = useAtom(selectedgroupAtom);

    const queryClient = useQueryClient();

    const supabase = useSupabase();

    const goBack = () =>{
        setTitle('');
        setBodyText('');
        setGroup(null);
        router.back();
    }

    const { mutate, isPending } = useMutation({
        mutationFn: (imagePath: string | undefined)=>{
            if(!group) throw Error('please select group');
            if(!title) throw Error('title is missing');
            
            return insertPost({ 
                title, 
                description: bodyText,
                group_id: group.id,
                image: imagePath,
            }, supabase);
        },
        onSuccess: (data) => {
            console.log(data),

            queryClient.invalidateQueries({queryKey: ['posts']});

            goBack();
        },
        onError: (error) => {
            console.log(error);
            Alert.alert('failed to insert post', error.message);
        }
    })

    
    const onPostClick = async() =>{
        let imagePath = image ? await uploadImage(image, supabase) : undefined;
        mutate(imagePath);
    }
    
    const pickImage = async () => {
        // No permissions request is necessary for launching the image library.
        // Manually request permissions for videos on iOS when `allowsEditing` is set to `false`
        // and `videoExportPreset` is `'Passthrough'` (the default), ideally before launching the picker
        // so the app users aren't surprised by a system dialog after picking a video.
        // See "Invoke permissions for videos" sub section for more details.
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission required', 'Permission to access the media library is required.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
        });

        console.log(result);

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    // return (
    //     <View style={styles.container}>
    //     <Button title="Pick an image from camera roll" onPress={pickImage} />
    //     {image && <Image source={{ uri: image }} style={styles.image} />}
    //     </View>
    // );
    

    return (
        <SafeAreaView style={{ backgroundColor: 'white', flex: 1, paddingHorizontal: 10 }}>
            {/* HEADER */}
            <View style={{flexDirection: 'row'}}>
                <AntDesign name='close' size={30} color='black' onPress={goBack} />
                
                <Pressable 
                    onPress={()=>onPostClick()} 
                    style={{ marginLeft: 'auto'}} 
                    disabled={isPending}
                >
                    <Text style={styles.joinButton}>
                        {isPending ? 'Posting...' : 'Post'}
                    </Text>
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

                    {!!image && (
                        <View style={{ paddingBottom: 20 }}>
                            <AntDesign 
                                name='close'
                                size={25}
                                color='white'
                                onPress={()=>setImage(null)}
                                position= 'absolute'
                                zIndex= {100}
                                right= {10}
                                top= {10}
                                padding= {5}
                                backgroundColor= '#00000090'
                                //backgroundColor: 'red',
                                borderRadius= {20}
                            />
                            <Image source={{ uri: image }} style={{ width: '100%', aspectRatio: 1}} />
                        </View>
                        
                    )}

                    <TextInput 
                        placeholder='Body text (Optional)'
                        value={bodyText}
                        onChangeText={(text)=> setBodyText(text)}
                        multiline
                        scrollEnabled={false}
                    />

                </ScrollView>

                {/* FOOTER */}
                <View style={{flexDirection: 'row', gap: 20, padding: 10}}>
                    <Feather name='link' size={20} color='black' />
                    <Feather name='image' size={20} color='black' onPress={pickImage}/>
                    <Feather name='youtube' size={20} color='black' />
                    <Feather name='list' size={20} color='black' />

                </View>
                
                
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
    },

    image:{

    },

    container:{

    }
})