import { downloadText, copyLink, exportCards } from './export-bridge.js';
import {
  createTreeScene,
  updateTreeScene,
  installBotanical,
  viewTreeScene,
  destroyTreeScene,
  saveTreeScene,
} from './tree-bridge.js';

globalThis.__noelBridge = {
  downloadText,
  copyLink,
  exportCards,
  createTreeScene,
  updateTreeScene,
  installBotanical,
  viewTreeScene,
  destroyTreeScene,
  saveTreeScene,
};
