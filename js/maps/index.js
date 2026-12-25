// マップを増やすときは、このフォルダにファイルを1つ作り、ここに1行足すだけ。
import sento from './sento.js';
import ichiba from './ichiba.js';
import gakko from './gakko.js';
import mori from './mori.js';
import bijutsu from './bijutsu.js';
import dungeon from './dungeon.js';
import okashi from './okashi.js';
import omocha from './omocha.js';
import rakugaki from './rakugaki.js';

export const MAPS = [sento, ichiba, gakko, mori, bijutsu, dungeon, okashi, omocha, rakugaki];
export const mapById = id => MAPS.find(m => m.id === id) || MAPS[0];
