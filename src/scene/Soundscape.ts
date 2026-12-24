import dunes from './sound/dunes.mp3?inline';
import source from './sound/source.mp3?inline';
import canopy from './sound/canopy.mp3?inline';
import forest from './sound/forest.mp3?inline';
import wind from './sound/wind.mp3?inline';
import step from './sound/step.mp3?inline';
import sprout from './sound/sprout.mp3?inline';
import retract from './sound/retract.mp3?inline';
import stone from './sound/stone.mp3?inline';

const clips = { dunes, source, canopy, forest, wind, step, sprout, retract, stone };
type Clip = keyof typeof clips;
type Effect = 'step' | 'sprout' | 'retract' | 'stone';

// Shared with the existing gameplay cues. The first input authorizes playback.
export class Soundscape {
  private context?: AudioContext;
  private master?: GainNode;
  private buffers = new Map<Clip, Promise<AudioBuffer>>();
  private loops = new Map<Clip, GainNode>();
  private sources = new Set<AudioBufferSourceNode>();
  private muted = false;
  private progress = 0;

  start(ctx: AudioContext, output: AudioNode) {
    if (this.context) return;
    this.context = ctx;
    this.master = ctx.createGain();
    this.master.connect(output);
    document.addEventListener('visibilitychange', this.sync);
    this.sync();
  }

  private buffer(key: Clip) {
    const ctx = this.context!;
    if (!this.buffers.has(key)) {
      this.buffers.set(key, fetch(clips[key]).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
        .catch(error=>{this.buffers.delete(key); throw error;}));
    }
    return this.buffers.get(key)!;
  }

  private loop(key: Clip, volume: number) {
    const ctx = this.context!;
    let gain = this.loops.get(key);
    if (!gain) {
      if (!volume) return;
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.master!);
      this.loops.set(key,gain);
      this.buffer(key).then(buffer=>{
        if (this.context !== ctx || this.loops.get(key) !== gain) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        src.connect(gain!);
        this.sources.add(src);
        src.start();
      }).catch(()=>{if (this.loops.get(key) === gain) this.loops.delete(key);});
    }
    gain.gain.setTargetAtTime(volume,ctx.currentTime,.75);
  }

  private sync = () => {
    if (!this.context) return;
    const off = this.muted || document.hidden;
    this.master!.gain.setTargetAtTime(off ? 0 : 1,this.context.currentTime,.025);
    if (off) return;
    const p = this.progress;
    this.loop('wind',.065*(1-p));
    this.loop('forest',.29*p);
    this.loop('dunes',p<.33 ? .54 : 0);
    this.loop('source',p>=.33 && p<.67 ? .54 : 0);
    this.loop('canopy',p>=.67 ? .54 : 0);
  };

  setProgress(value: number) {
    this.progress = Math.max(0,Math.min(1,value));
    this.sync();
  }

  setMuted(value: boolean) {
    this.muted = value;
    this.sync();
  }

  async play(key: Effect) {
    const ctx = this.context;
    if (!ctx || this.muted || document.hidden) return;
    const buffer = await this.buffer(key).catch(()=>null);
    if (!buffer || ctx !== this.context || this.muted || document.hidden) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = key === 'step' ? .26 : .48;
    src.connect(gain).connect(this.master!);
    src.start();
  }

  dispose() {
    document.removeEventListener('visibilitychange', this.sync);
    for (const src of this.sources) src.stop();
    this.sources.clear();
    this.master?.disconnect();
    this.master = undefined;
    this.context = undefined;
    this.loops.clear();
    this.buffers.clear();
  }
}
