import { TablesInsert } from './../types/database.types';
import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "../types/database.types";

export const fetchComments = async(postId:string, supabase: SupabaseClient<Database>) =>{
    const { data, error } = await supabase
        .from('comments')
        .select('*, replies:comments(*)')
        .eq('post_id', postId)
        .is('parent_id', null);

    console.log(JSON.stringify(data, null, 2));

    if(error) throw error;
    else return data;
}


export const fetchCommentReplies = async(parentId:string, supabase: SupabaseClient<Database>) =>{
    const { data, error } = await supabase
        .from('comments')
        .select('*, replies:comments(*)')
        .eq('parent_id', parentId);

    console.log(JSON.stringify(data, null, 2));

    if(error) throw error;
    else return data;
}

export const insertComment = async(newComment: TablesInsert<'comments'>, supabase: SupabaseClient<Database>) =>{
    const { data, error } = await supabase
        .from('comments')
        .insert(newComment)
        .select()
        .single();

    if(error) throw error;
    return data;
}

export const deleteComment = async(commentId: string, supabase: SupabaseClient<Database>) =>{
    const { data, error } = await supabase.from('comments').delete().eq('id', commentId);
    if(error) throw error;
    return data;
}