import { getStore } from '@netlify/blobs';
import { answer } from '../../lib/game.mjs';

// The live site and test deploys keep separate games, so trying something out never touches a real one.
export default (request, context) => {
  const live = context.deploy?.context === 'production';
  return answer(getStore({ name: live ? 'lego' : 'lego-test', consistency: 'strong' }), request);
};

export const config = { path: '/api' };
