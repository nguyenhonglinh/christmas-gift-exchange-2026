import './style.css';
import { inject } from '@vercel/analytics';
import { ChristmasInvitationApp } from './app';

inject();

const appRoot = document.getElementById('app');
if (!appRoot) {
  throw new Error('Root element #app not found');
}

const app = new ChristmasInvitationApp(appRoot);
app.init();
