import { FRIEND_API_URL, FRIEND_API_KEY, FRIEND_API_KEY_2, SUPUN_API_URL, SUPUN_API_KEY } from '../config';

// Route එකේ target එක අනුව upstream URL එකයි key එකයි තෝරනවා
//  primary   -> යාළුවාගේ API, පරණ key එක
//  primary2  -> යාළුවාගේ API, අලුත් key එක
//  secondary -> Supun ගේ API
export function upstreamFor(route) {
  if (route.target === 'secondary') return { base: SUPUN_API_URL, keyParam: 'apikey', key: SUPUN_API_KEY };
  if (route.target === 'primary2') return { base: FRIEND_API_URL, keyParam: 'api_key', key: FRIEND_API_KEY_2 };
  return { base: FRIEND_API_URL, keyParam: 'api_key', key: FRIEND_API_KEY };
}
