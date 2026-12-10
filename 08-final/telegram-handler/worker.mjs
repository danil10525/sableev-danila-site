const machines = new Map([
  ['excavator', ['Гусеничный экскаватор',18000]], ['loader',['Фронтальный погрузчик',15000]],
  ['roller',['Дорожный каток',16000]], ['snowplow',['Мини-погрузчик для уборки снега',14000]],
  ['truck',['Самосвал для вывоза снега',17000]], ['generator',['Генератор',6000]],
  ['manipulator',['Манипулятор',16000]], ['crane',['Автокран',22000]]
]);
export default {
 async fetch(request, env) {
  const origin=request.headers.get('Origin');
  const allowed=env.ALLOWED_ORIGIN || 'https://danil10525.github.io';
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
  if(origin===allowed) headers['Access-Control-Allow-Origin']=allowed;
  const reply=(status,message)=>new Response(JSON.stringify({ok:status===200,message}),{status,headers});
  if(origin!==allowed)return reply(403,'Этот источник не разрешён.');
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}});
  if(request.method!=='POST')return reply(405,'Используйте POST.');
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply(415,'Ожидается JSON.');
  const raw=await request.text();if(raw.length>6000)return reply(413,'Заявка слишком большая.');
  let order;try{order=JSON.parse(raw)}catch{return reply(400,'Некорректная заявка.')}
  if(!order||typeof order!=='object')return reply(400,'Некорректная заявка.');
  if(order.website)return reply(400,'Заявка отклонена.');
  const clean=(v,max)=>typeof v==='string'?v.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max):'';
  const name=clean(order.name,80),phone=clean(order.phone,30),task=clean(order.task,1500);
  const machine=machines.get(order.machine),days=order.days,date=order.date;
  if(!machine||!Number.isInteger(days)||days<1||days>90||name.length<2||!/^\+?[0-9][0-9 ()-]{8,18}$/.test(phone)||order.consent!==true)return reply(400,'Проверьте поля заявки и согласие.');
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return reply(400,'Проверьте дату.');
  const parsed=new Date(date+'T00:00:00Z');
  if(!Number.isFinite(parsed.valueOf())||parsed.toISOString().slice(0,10)!==date)return reply(400,'Проверьте дату.');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(date<today)return reply(400,'Дата уже прошла.');
  if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHAT_ID)return reply(503,'Приём заявок пока не настроен.');
  const text=['Новая заявка — ТехноСезон',`Техника: ${machine[0]}`,`Начало: ${date}`,`Смены: ${days}`,`Ориентир: ${machine[1]*days} ₽ (без доставки)`,`Имя: ${name}`,`Телефон: ${phone}`,`Задача: ${task||'Не указана'}`].join('\n');
  try{
   const response=await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text}),signal:AbortSignal.timeout(10000)});
   const result=await response.json();
   if(!response.ok||result.ok!==true)return reply(502,'Не удалось доставить заявку. Попробуйте позже.');
   return reply(200,'Заявка передана в Telegram.');
  }catch{return reply(502,'Не удалось подтвердить доставку. Повторная отправка может создать дубликат.')}
 }
};
