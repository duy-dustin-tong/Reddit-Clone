import { View, Text, ScrollView, FlatList, TextInput, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import posts from '../../../../assets/data/posts.json';
import PostListItem from '../../../components/PostListItem';
import comments from '../../../../assets/data/comments.json'
import CommentListItem from '../../../components/CommentListItem';
import { useState, useRef, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { deletePostById, fetchPostById } from '../../../services/postService';
import { fetchComments, insertComment } from '../../../services/commentService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabase } from '../../../lib/supabase';
import { router, Stack } from 'expo-router';
import { AntDesign, Feather, Entypo, MaterialIcons } from '@expo/vector-icons';

export default function DetailedPost() {
    const supabase = useSupabase();
    const { id } = useLocalSearchParams<{id: string}>();
    const queryClient = useQueryClient();

    const [replyToId, setReplyToId] = useState<string | null>(null);

    const { data: post, isLoading, error} = useQuery({
        queryKey: ['posts', id],
        queryFn: () => fetchPostById(id, supabase),
        staleTime: 10000
    })

    const { data: comments } = useQuery({
        queryKey:['comments', { postId: id }],
        queryFn:()=>fetchComments(id, supabase)

    })

    const { mutate: remove } = useMutation({
        mutationFn: ()=>deletePostById(id, supabase),
        onSuccess: ()=>{
            router.back();
            queryClient.invalidateQueries({queryKey: ['posts']});
        },
        onError: (error)=> Alert.alert('Error', error.message) 
    })

    const { mutate: createComment } = useMutation({
        mutationFn:()=> insertComment({comment, post_id: id, parent_id: replyToId }, supabase),
        onSuccess:(data)=>{
            setComment('');
            setReplyToId(null);
            queryClient.invalidateQueries({queryKey: ['comments', { postId: id }]});
            queryClient.invalidateQueries({queryKey: ['comments', { parentId: replyToId }]});
        }
    })

    const detailedPost = post;
    
    const [comment, setComment] = useState<string>('');
    const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
    const insets = useSafeAreaInsets();
    const inputRef = useRef<TextInput | null>(null);


    const handleReplyButtonPressed = useCallback((commentId: string) =>{
        console.log(commentId);
        setReplyToId(commentId);
        inputRef.current?.focus();
    },[])

    

    if(isLoading) return <ActivityIndicator />;
    if(error || !post) return <Text>post not found</Text>
    
    // return (<View><PostListItem post={detailedPost} isDetailedPost={true} /></View>);

    return(
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
            style={{ flex: 1 }}
            keyboardVerticalOffset={insets.top+10}
        >   
            <Stack.Screen 
                options={{ 
                
                    headerRight: () =>(
                        <View style={{ flexDirection: 'row', gap: 10}}>
                            <Entypo onPress={()=>remove()} name='trash' size={24} color='white' />
                            <AntDesign name='search' size={24} color='white' />
                            <MaterialIcons name='sort' size={24} color='white' />
                            <Entypo name='dots-three-horizontal' size={24} color='white' />
                        </View>
                    ),

                    animation: 'slide_from_bottom',
                }}
            />

            <FlatList
                data={comments}
                renderItem={({item})=> <CommentListItem comment={item} depth={0} handleReplyButtonPressed={handleReplyButtonPressed}/>} 
                // renderItem={({item})=><></>}
                ListHeaderComponent={<PostListItem post={detailedPost} isDetailedPost = {true} />}   
            />
            {/* <View><PostListItem post={detailedPost} isDetailedPost={true} /></View> */}


            <View 
                style={{ 
                    paddingBottom: insets.bottom,
                    borderBottomWidth: 1, 
                    borderBottomColor: 'lightgray', 
                    padding: 10,
                    backgroundColor: "white",
                    borderRadius: 10,
                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: -3,
                    },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 4,
                }}
            >
                <TextInput 
                    ref={inputRef}
                    placeholder='Join the conversation'
                    style={{ backgroundColor: '#E4E4E4', padding: 5, borderRadius: 5}}
                    value={comment}
                    onChangeText={(text) => setComment(text)}
                    multiline
                    onFocus={()=> setIsInputFocused(true)}
                    onBlur={()=> setIsInputFocused(false)}
                />
                {isInputFocused && (
                    <Pressable 
                        onPress={()=>createComment()}
                        style={{ 
                            backgroundColor: '#0d469b', 
                            borderRadius: 15, 
                            marginLeft: 'auto', 
                            marginTop: 15
                        }}
                    >
                        <Text 
                            style={{ 
                                color: 'white', 
                                paddingVertical: 5, 
                                paddingHorizontal: 10, 
                                fontWeight: 'bold'
                            }}
                        >
                            Reply
                        </Text>
                    </Pressable>
                )}
                
                
            </View>

            
        </KeyboardAvoidingView>
    )
}