import {FRIENDS} from '../village/friendships.js';

// The save retains one actual answer per friend. Later stories replace it.
export function rabbitPromise(friend){
 if(!friend||![0,1].includes(friend.choice))return null;
 const rabbit=FRIENDS['athletic-rabbit'];
 if(friend.talks===1)return {start:rabbit.story.choices[friend.choice].label};
 if(friend.talks===2)return {finish:rabbit.sequel.choices[friend.choice].label};
 return null;
}
