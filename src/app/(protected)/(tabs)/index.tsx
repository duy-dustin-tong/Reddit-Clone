import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import PostListItems from '../../../components/PostListItem'
// import posts from '../../../../assets/data/posts.json';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Tables } from '../../../types/database.types';
import { useQuery } from '@tanstack/react-query';


type Post = Tables<'posts'> & {
    user: Tables<'users'>;
    group: Tables<'groups'>;
};

export default function HomeScreen() {
    
    const { data: posts, isLoading, error } = useQuery({
        queryKey: ['posts'],
        queryFn: async () => fetchPosts(),
    })
    
    // const [posts, setPosts] = useState<Post[]>([]);
    // const [isLoading, setIsLoading] = useState(false);


    const fetchPosts = async() =>{
        const { data, error } = await supabase.from('posts').select('*, group:groups(*), user:users!posts_user_id_fkey(*)');
        console.log(error);
        console.log(JSON.stringify(data, null, 2));
        if(error) throw error;
        else return data;
    }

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
            />

        </View>
    )
}

