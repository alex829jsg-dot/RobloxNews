import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
export const runtime = "nodejs";
export async function GET(request:Request) {
 if(!isAdminRequest(request))return NextResponse.json({error:"No autorizado."},{status:401});
 if(!supabase)return NextResponse.json({error:"Supabase no está configurado."},{status:503});
 const {data,error}=await supabase.from("articles").select("*").order("published_at",{ascending:false}).limit(100);
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({articles:data});
}
export async function PATCH(request:Request) {
 if(!isAdminRequest(request))return NextResponse.json({error:"No autorizado."},{status:401});
 if(!supabase)return NextResponse.json({error:"Supabase no está configurado."},{status:503});
 const b=await request.json().catch(()=>({}));
 if(typeof b.id!=="string"||!["published","draft","rejected"].includes(b.status))return NextResponse.json({error:"Estado no válido."},{status:400});
 const {data,error}=await supabase.from("articles").update({status:b.status,verified:b.status==="published"}).eq("id",b.id).select().single();
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({article:data});
}
