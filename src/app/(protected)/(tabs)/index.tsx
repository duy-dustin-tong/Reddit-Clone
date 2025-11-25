import { View, FlatList, ActivityIndicator, Text, Button } from 'react-native';
import PostListItems from '../../../components/PostListItem'
// import posts from '../../../../assets/data/posts.json';
import { useState, useEffect } from 'react';
import { useSupabase } from '../../../lib/supabase';
import { Tables } from '../../../types/database.types';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { fetchPosts } from '../../../services/postService';



export default function HomeScreen() {
    const supabase = useSupabase();


    const {
        data,
        isLoading,
        error,
        refetch,
        isRefetching,
        fetchNextPage,
        isFetchingNextPage,
        hasNextPage,
    } = useInfiniteQuery({
        queryKey: ["posts"],
        queryFn: ({ pageParam }) => fetchPosts(pageParam, supabase),
        initialPageParam: { limit: 2, offset: 0 },
        getNextPageParam: (lastPage, allPages) => {
        if (lastPage.length === 0) {
            return undefined;
        }
        return {
            limit: 2,
            offset: allPages.flat().length,
        };
        },
    });
    
    // const [posts, setPosts] = useState<Post[]>([]);
    // const [isLoading, setIsLoading] = useState(false);


    

    if (isLoading) return <ActivityIndicator />;

    if(error) return <Text>Error fetching</Text>

    // useEffect(()=>{
    //     fetchPosts();
    // },[]);

    const posts = data?.pages.flat();

    return (
        <View>
            <FlatList
                data={posts}
                renderItem={({item}) => <PostListItems post={item}/>}
                onRefresh={refetch} 
                refreshing={isRefetching}
                onEndReached={()=> !isFetchingNextPage && fetchNextPage()}
                ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
            />

        </View>
    )
}

