import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import posts from '../../assets/data/posts.json';
import { formatDistanceToNowStrict } from 'date-fns';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Database, Tables } from '../types/database.types';
import { Link } from 'expo-router'
import DetailedPost from '../app/(protected)/post/[id]';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabase } from '../lib/supabase';
import { createUpvote, selectMyVote } from '../services/upvotesService';
import { useSession } from '@clerk/clerk-expo';
import { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { downloadImage } from '../utils/supabaseImages';
import SupabaseImage from './SupabaseImage';
type Post = Tables<'posts'> & {
    // user: Tables<'users'>;
    group: Tables<'groups'>;
    upvotes: {sum: number}[];
};

type PostListItemProps = {
    post: Post;
    isDetailedPost?: boolean;
}



export default function PostListItem({ post, isDetailedPost }: PostListItemProps){
    const supabase = useSupabase();
    const { session } = useSession();

    
    
    const queryClient = useQueryClient();
    const { mutate: upvote } = useMutation({
        mutationFn: (value: 1 | -1)=>createUpvote(post.id, value, supabase),
        onSuccess: (data)=> queryClient.invalidateQueries({queryKey: ['posts']})
    });
    
    const { data: myVote, isLoading} = useQuery({
        queryKey: ['posts', post.id, 'my vote'],
        queryFn: ()=>selectMyVote(post.id, session?.user.id, supabase)
    })

    

    const isUpvoted = myVote?.value===1;
    const isDownvoted = myVote?.value===-1;
    
    return(
        <Link href={`/post/${post.id}`} asChild>

            <Pressable style={{paddingHorizontal: 15, paddingVertical: 10, gap: 10}}>
                {/* POST HEADER */}
                <View>
                    
                    
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                        <View style={{ flexDirection: 'row', gap: 5 }}> 
                            <Image source={{ uri: post.group.image }} style={isDetailedPost ? styles.largeImage : styles.smallImage}/>
                            <View>
                                <Text style={{ fontWeight: 'bold'}}>{post.group.name}</Text>
                                {isDetailedPost && <Text style={{ color: 'grey' }}>{post.user?.name}</Text>}
                            </View>
                            
                            <Text style={{ color: 'grey' }}>{formatDistanceToNowStrict(new Date(post.created_at))}</Text>
                        </View>   
                        <View style={{marginLeft: 'auto'}}>
                            <Text style={styles.joinButtonText}>
                                Join
                            </Text>
                        </View>
                    </View>

                    

                    
                </View>

                {/* POST CONTENT */}
                <Text style={styles.title}>{post.title}</Text>
                {post.image && (
                    <SupabaseImage 
                        path={post.image}
                        bucket='images'
                        style={{width: '100%', aspectRatio: 4/3, borderRadius: 15}}
                    />
                )}
                
                {(!post.image || isDetailedPost) && post.description && (
                    <Text numberOfLines={isDetailedPost ? undefined : 4}>{post.description}</Text>
                )}
                

                {/* FOOTER */}
                <View style={{ flexDirection: "row" }}>
                    <View style={{ flexDirection: "row", gap: 10 }}>
                        <View style={[{ flexDirection: "row" }, styles.iconBox]}>
                        <MaterialCommunityIcons
                            onPress={()=>upvote(1)}
                            name= {isUpvoted? "arrow-up-bold":"arrow-up-bold-outline"}
                            size={19}
                            color= {isUpvoted? "darkorange" : "black"}
                        />
                        <Text
                            style={{
                                fontWeight: "500",
                                marginLeft: 5,
                                alignSelf: "center",
                            }}
                        >
                            {post.upvotes[0].sum || 0}
                        </Text>
                        <View
                            style={{
                                width: 1,
                                backgroundColor: "#D4D4D4",
                                height: 14,
                                marginHorizontal: 7,
                                alignSelf: "center",
                            }}
                        />
                        <MaterialCommunityIcons
                            onPress={()=>upvote(-1)}
                            name= {isDownvoted? "arrow-down-bold":"arrow-down-bold-outline"}
                            size={19}
                            color={isDownvoted? "blue":"black"}
                        />
                        </View>
                        <View style={[{ flexDirection: "row" }, styles.iconBox]}>
                        <MaterialCommunityIcons
                            name="comment-outline"
                            size={19}
                            color="black"
                        />
                        <Text
                            style={{
                                fontWeight: "500",
                                marginLeft: 5,
                                alignSelf: "center",
                            }}
                        >
                            {post.nr_of_comments?.[0].count}
                        </Text>
                        </View>
                    </View>
                    <View style={{ marginLeft: "auto", flexDirection: "row", gap: 10 }}>
                        <MaterialCommunityIcons
                            name="trophy-outline"
                            size={19}
                            color="black"
                            style={styles.iconBox}
                            />
                            <MaterialCommunityIcons
                            name="share-outline"
                            size={19}
                            color="black"
                            style={styles.iconBox}
                        />
                    </View>
                </View>

                <View style={{width: '100%', height: 1, backgroundColor: "#D4D4D4"}} />
            </Pressable>
          
        </Link>
    )
}

const styles = StyleSheet.create({
    joinButtonText: {
        backgroundColor: '#0d469b', 
        color: 'white', 
        paddingVertical: 2, 
        paddingHorizontal: 7, 
        borderRadius: 10, 
        fontWeight: 'bold'
    },

    smallImage:{
        width: 20, 
        height: 20, 
        borderRadius: 10
    },

    largeImage:{
        width: 30, 
        height: 30, 
        borderRadius: 15
    },

    title:{
        fontWeight: 'bold', 
        fontSize: 17, 
        letterSpacing: 0.5

    },

    iconBox:{
        borderWidth: 0.5,
        borderColor: "#D4D4D4",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    }

})