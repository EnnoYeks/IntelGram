import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {getPublicEnv} from "@/lib/env";
export async function createClient(){const store=await cookies();const env=getPublicEnv();return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{cookies:{getAll(){return store.getAll();},setAll(values){try{values.forEach(({name,value,options})=>store.set(name,value,options));}catch{/* Server Components cannot write cookies; middleware refreshes sessions. */}}}});}