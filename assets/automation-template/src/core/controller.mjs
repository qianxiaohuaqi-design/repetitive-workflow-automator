import process from 'node:process';
import { emitKeypressEvents } from 'node:readline';

export class RunController {
  constructor(input = process.stdin) {
    this.input = input;
    this.status = 'running';
    this.resume = null;
    this.enabled = Boolean(input.isTTY && typeof input.setRawMode === 'function');
    this.onKey = this.onKey.bind(this);
    if (!this.enabled) return;
    emitKeypressEvents(input);
    input.setRawMode(true);
    input.resume();
    input.on('keypress', this.onKey);
    console.log('Controls: P pause/resume, S safe stop, Ctrl+C emergency stop.');
  }

  onKey(_text, key = {}) {
    if (key.ctrl && key.name === 'c') {
      this.dispose();
      process.exit(130);
    }
    const name = String(key.name || '').toLowerCase();
    if (name === 's') {
      this.status = 'stop-requested';
      this.resume?.();
    } else if (name === 'p') {
      this.status = this.status === 'running' ? 'pause-requested' : 'running';
      this.resume?.();
    }
  }

  async checkpoint() {
    if (this.status === 'stop-requested') return 'stop';
    if (this.status !== 'pause-requested') return 'continue';
    this.status = 'paused';
    console.log('Paused safely. Press P to resume or S to stop.');
    await new Promise(resolve => { this.resume = resolve; });
    this.resume = null;
    return this.status === 'stop-requested' ? 'stop' : 'continue';
  }

  dispose() {
    if (!this.enabled) return;
    this.input.off('keypress', this.onKey);
    if (this.input.isRaw) this.input.setRawMode(false);
    this.input.pause();
    this.enabled = false;
  }
}
