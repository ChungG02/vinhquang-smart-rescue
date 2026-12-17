import {bad} from './core.mjs';
export const MAX_PHOTO=614400;
export const PHOTO_JSON_LIMIT=825000;
export const SHARE_MS=86400000;
export const DAY=86400000;
export const vietnamDayStart=t=>Math.floor((t+25200000)/DAY)*DAY-25200000;
export function slaMinutes(value){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=60?n:5;}
export function coordinates(x){if(!x||typeof x.latitude!=='number'||!Number.isFinite(x.latitude)||Math.abs(x.latitude)>90||typeof x.longitude!=='number'||!Number.isFinite(x.longitude)||Math.abs(x.longitude)>180)bad('Tọa độ không hợp lệ.');return {latitude:x.latitude,longitude:x.longitude};}
export function decodePhoto(x){const s=x?.jpeg;if(typeof s!=='string'||s.length>Math.ceil(MAX_PHOTO/3)*4||!s.length||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))bad('Ảnh JPEG không hợp lệ hoặc vượt 600 KiB.');const bytes=Buffer.from(s,'base64');if(bytes.length<4||bytes.length>MAX_PHOTO||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)bad('Chỉ nhận ảnh JPEG hợp lệ, tối đa 600 KiB.');return bytes;}
export function reportPeriod(raw,t){const days=Number(raw??30);if(![7,30,90].includes(days))bad('Chỉ hỗ trợ 7, 30 hoặc 90 ngày.');return {days,start:vietnamDayStart(t)-(days-1)*DAY,end:t+1};}
