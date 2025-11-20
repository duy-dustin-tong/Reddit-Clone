import { View, FlatList } from 'react-native';
import PostListItems from '../../../components/PostListItem'
// import posts from '../../../../assets/data/posts.json';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Tables } from '../../../types/database.types';

type Post = Tables<'posts'> & {
    user: Tables<'users'>;
    group: Tables<'groups'>;
};

export default function HomeScreen() {
    const [posts, setPosts] = useState<Post[]>([])

    const fetchPosts = async() =>{
        const { data, error } = await supabase.from('posts').select('*, group:groups(*), user:users!posts_user_id_fkey(*)');
        console.log(error);
        console.log(JSON.stringify(data, null, 2));
        if(error){
            console.log(error);
        }
        else setPosts(data);
    }

    useEffect(()=>{
        fetchPosts();
    },[]);

    return (
        <View>
            <FlatList
                data={posts}
                renderItem={({item}) => <PostListItems post={item}/>}
            />

        </View>
    )
}

