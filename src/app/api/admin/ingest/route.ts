import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { ingestTrustedFeeds } from "@/lib/news";
export const runtime="nodejs";
export const maxDuration=60;
export async function POST(request:Request) {
 if(!isAdminRequest(request))return NextResponse.json({error:"No autorizado."},{status:401});
 try{return NextResponse.json({ok:true,...await ingestTrustedFeeds()});}
 catch(e){return NextResponse.json({ok:false,error:e instanceof Error?e.message:"Error de recopilación."},{status:503});}
}
