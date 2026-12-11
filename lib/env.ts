import {z} from "zod";
const schema=z.object({NEXT_PUBLIC_SUPABASE_URL:z.string().url(),NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:z.string().min(1)});
export function getPublicEnv(){return schema.parse({NEXT_PUBLIC_SUPABASE_URL:process.env.NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY});}
export function getServiceRoleKey(){const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("Missing server environment variable: SUPABASE_SERVICE_ROLE_KEY");return key;}