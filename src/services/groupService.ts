import { supabase } from "../lib/supabase"

export const fetchGroups = async(search: string)=> {
    const {data: groups, error} = await supabase
        .from('groups')
        .select('*').
        ilike('name', `%${search}%`);
    console.log(error);
    console.log(JSON.stringify(groups));
    if(error) throw error;
    else return groups;
}