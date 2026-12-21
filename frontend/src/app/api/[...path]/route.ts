import { NextRequest, NextResponse } from 'next/server';
async function forward(req:NextRequest,ctx:{params:Promise<{path:string[]}>}){
 const {path}=await ctx.params;const base=process.env.API_URL||'http://backend:4000';
 const headers=new Headers(req.headers);headers.delete('host');
 const res=await fetch(`${base}/api/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:await req.arrayBuffer(),cache:'no-store'});
 const out=new NextResponse(res.body,{status:res.status,headers:res.headers});return out;
}
export const GET=forward,POST=forward,PATCH=forward,DELETE=forward,PUT=forward;
