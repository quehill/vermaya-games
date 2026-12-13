import { render } from 'preact';
import { App } from './app/App';
import { installSpeechUnlock } from './engine/speech';
import './styles.css';

installSpeechUnlock();
render(<App />, document.getElementById('app')!);
