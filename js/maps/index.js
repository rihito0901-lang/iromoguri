// マップを増やすときは、このフォルダにファイルを1つ作り、ここに1行足すだけ。
import sento from './sento.js';
import ichiba from './ichiba.js';

export const MAPS = [sento, ichiba];
export const mapById = id => MAPS.find(m => m.id === id) || MAPS[0];
