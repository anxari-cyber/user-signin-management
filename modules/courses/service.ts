import { db } from '@/modules/core/db';
import type { Prisma } from '@prisma/client';
export function derivedStatus(start: Date, end: Date, status: string, now = new Date()) {
 if (status === 'CANCELLED') return 'CANCELLED';
 const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
 const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
 const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
 if (today < startDay) return 'UPCOMING';
 if (today > endDay) return 'COMPLETED';
 return 'RUNNING';
}
export async function refreshBatchStatuses(where: Prisma.BatchWhereInput = {}) {
 const batches = await db.batch.findMany({where, select:{id:true,startDate:true,endDate:true,status:true}});
 for(const b of batches) { const status=derivedStatus(b.startDate,b.endDate,b.status); if(status!==b.status) await db.batch.update({where:{id:b.id},data:{status}}); }
}
export function timeOnDate(date: string, time: string) { return new Date(`${date}T${time}:00.000Z`); }
export async function nextCode(kind:'course'|'batch') { const rows=kind==='course'?await db.$queryRaw<Array<{value:bigint}>>`SELECT nextval('course_code_seq') AS value`:await db.$queryRaw<Array<{value:bigint}>>`SELECT nextval('batch_code_seq') AS value`; return `${kind==='course'?'CRS':'BAT'}-${String(rows[0].value).padStart(4,'0')}`; }
export function serializeBatch<T extends {startTime:Date;endTime:Date;startDate:Date;endDate:Date;status:string}>(batch:T) {
 return {...batch,startTime:batch.startTime.toISOString().slice(11,16),endTime:batch.endTime.toISOString().slice(11,16),status:derivedStatus(batch.startDate,batch.endDate,batch.status)};
}
export async function checkTeacherConflict(teacherId:string|undefined|null, days:string[], startTime:string, endTime:string, startDate:string, endDate:string, excludeId?:string) {
 if(!teacherId)return null;
 const batches=await db.batch.findMany({where:{teacherId,status:{not:'CANCELLED'},...(excludeId?{id:{not:excludeId}}:{}),startDate:{lte:new Date(`${endDate}T00:00:00.000Z`)},endDate:{gte:new Date(`${startDate}T00:00:00.000Z`)}}});
 const clock=(d:Date)=>`${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;const match=batches.find(b=>b.days.some(d=>days.includes(d))&&startTime<clock(b.endTime)&&endTime>clock(b.startTime));
 return match?`Teacher already has an overlapping ${match.code} schedule on matching days. Choose another time or teacher.`:null;
}
