import { View, Text, Pressable, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { selectedgroupAtom } from '../../../atoms'; 
import { useAtom } from 'jotai';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSupabase } from '../../../lib/supabase';
import { Database, TablesInsert } from '../../../types/database.types';
import { SupabaseClient } from '@supabase/supabase-js';

type InsertPost = TablesInsert<'posts'>;

const insertPost = async(post: InsertPost, supabase: SupabaseClient<Database>)=>{
    const { data, error } = await supabase
    .from('posts')
    .insert(post)
    .select()
    .single();
    if(error) throw error;
    else return data;
}

export default function CreateScreen() {

    const [title, setTitle] = useState<string>('');
    const [bodyText, setBodyText] = useState<string>('');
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
        mutationFn: ()=>{
            if(!group) throw Error('please select group');
            if(!title) throw Error('title is missing');
            
            return insertPost({ 
                title, 
                description: bodyText,
                group_id: group.id,
                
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
    
    

    return (
        <SafeAreaView style={{ backgroundColor: 'white', flex: 1, paddingHorizontal: 10 }}>
            {/* HEADER */}
            <View style={{flexDirection: 'row'}}>
                <AntDesign name='close' size={30} color='black' onPress={goBack} />
                
                <Pressable 
                    onPress={()=>mutate()} 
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