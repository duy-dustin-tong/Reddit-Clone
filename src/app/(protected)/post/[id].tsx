import { View, Text, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import posts from '../../../../assets/data/posts.json';
import PostListItem from '../../../components/PostListItem';

export default function DetailedPost() {
    const { id } = useLocalSearchParams();

    const detailedPost = posts.find((post)=> post.id === id);
    if(!detailedPost){
        return <Text> post not found</Text>
    }

    return(
        <ScrollView> 
            <PostListItem post={detailedPost} isDetailedPost = {true} />
        </ScrollView>
    )
}