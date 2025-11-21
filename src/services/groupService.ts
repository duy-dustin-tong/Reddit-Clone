import { SupabaseClient } from "@supabase/supabase-js";
import { useSupabase } from "../lib/supabase"
import { Database } from "../types/database.types";

export const fetchGroups = async(search: string, supabase: SupabaseClient<Database>)=> {
    const {data: groups, error} = await supabase
        .from('groups')
        .select('*').
        ilike('name', `%${search}%`);
    console.log(error);
    console.log(JSON.stringify(groups));
    if(error) throw error;
    else return groups;
}