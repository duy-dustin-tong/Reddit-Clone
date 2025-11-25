import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "../types/database.types";

export const downloadImage = async(imagePath: string, supabase: SupabaseClient<Database>) =>{
    return new Promise(async (resolve, reject)=>{
        try{
            const { error, data } = await supabase.storage
                .from('images')
                .download(imagePath);
            
                if(error) return reject(error);
                const fr = new FileReader();
                fr.readAsDataURL(data);
                fr.onload = () =>{
                    resolve(fr.result as string);
                }
        }
        catch(error){
            reject(error);
        }

    });
    
    
    
}

export const uploadImage = async(localURI:string, supabase: SupabaseClient<Database>) =>{
        const fileRes = await fetch(localURI);
        const arrayBuffer = await fileRes.arrayBuffer();

        const fileExt = localURI.split('.').pop()?.toLowerCase() ?? 'jpeg';
        const path = `${Date.now()}.${fileExt}`;

        const { data, error } = await supabase.storage
            .from('images')
            .upload(path, arrayBuffer);

        if(error) throw error;
        return data.path;
    }
