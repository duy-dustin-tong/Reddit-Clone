import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import PostListItems from '../../../components/PostListItem'
// import posts from '../../../../assets/data/posts.json';
import { useState, useEffect } from 'react';
import { useSupabase } from '../../../lib/supabase';
import { Tables } from '../../../types/database.types';
import { useQuery } from '@tanstack/react-query';
import { fetchPosts } from '../../../services/postService';



export default function HomeScreen() {
    const supabase = useSupabase();


    const { 
        data: posts, 
        isLoading, 
        error,
        refetch, 
        isRefetching
    } = useQuery({
        queryKey: ['posts'],
        queryFn: async () => fetchPosts(supabase),
        staleTime: 10000,
    })
    
    // const [posts, setPosts] = useState<Post[]>([]);
    // const [isLoading, setIsLoading] = useState(false);


    

    if (isLoading) return <ActivityIndicator />;

    if(error) return <Text>Error fetching</Text>

    // useEffect(()=>{
    //     fetchPosts();
    // },[]);

    return (
        <View>
            <FlatList
                data={posts}
                renderItem={({item}) => <PostListItems post={item}/>}
                onRefresh={refetch} 
                refreshing={isRefetching}
            />

        </View>
    )
}

