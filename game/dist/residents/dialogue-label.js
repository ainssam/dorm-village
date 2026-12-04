export function dialogueLabel(name){
 const last=name.trimEnd().normalize('NFC').slice(-1).charCodeAt(0);
 if(!(last>=0xac00&&last<=0xd7a3))return `이야기하기 · ${name}`;
 const particle=(last-0xac00)%28===0?'와':'과';
 return `${name}${particle} 이야기하기`;
}
