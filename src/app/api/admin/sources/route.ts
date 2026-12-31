import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
export const runtime = "nodejs";
export async function GET(request:Request) {
 if(!isAdminRequest(request)) return NextResponse.json({error:"No autorizado."},{status:401});
 if(!supabase) return NextResponse.json({error:"Configura Supabase y SUPABASE_SERVICE_ROLE_KEY."},{status:503});
 const {data,error}=await supabase.from("news_sources").select("*").order("created_at",{ascending:false});
 if(error) return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({sources:data});
}
export async function POST(request:Request) {
 if(!isAdminRequest(request)) return NextResponse.json({error:"No autorizado."},{status:401});
 if(!supabase) return NextResponse.json({error:"Supabase no está configurado."},{status:503});
 const b=await request.json().catch(()=>({}));
 const name=String(b.name||"").trim().slice(0,120), feedUrl=String(b.feedUrl||"").trim(), gameName=String(b.gameName||"Roblox").trim().slice(0,100);
 const gameSlug=String(b.gameSlug||"roblox").toLowerCase().replace(/[^a-z0-9-]/g,"-").slice(0,100);
 const category=["update","event","announcement","community"].includes(b.category)?b.category:"announcement";
 let url:URL; try{url=new URL(feedUrl);}catch{return NextResponse.json({error:"URL RSS no válida."},{status:400});}
 if(url.protocol!=="https:"||!name||!gameSlug) return NextResponse.json({error:"Completa los campos y usa una URL HTTPS."},{status:400});
 const {data,error}=await supabase.from("news_sources").insert({name,feed_url:url.toString(),game_name:gameName,game_slug:gameSlug,category,trusted:false,active:true}).select().single();
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({source:data,message:"Fuente añadida sin verificar. Revísala antes de aprobar sus noticias."},{status:201});
}
export async function PATCH(request:Request) {
 if(!isAdminRequest(request))return NextResponse.json({error:"No autorizado."},{status:401});
 if(!supabase)return NextResponse.json({error:"Supabase no está configurado."},{status:503});
 const b=await request.json().catch(()=>({}));
 if(typeof b.id!=="string"||(typeof b.active!=="boolean"&&typeof b.trusted!=="boolean"))return NextResponse.json({error:"Cambio no válido."},{status:400});
 const update:Record<string,boolean>={}; if(typeof b.active==="boolean")update.active=b.active;if(typeof b.trusted==="boolean")update.trusted=b.trusted;
 const {data,error}=await supabase.from("news_sources").update(update).eq("id",b.id).select().single();
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({source:data});
}
