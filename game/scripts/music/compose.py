"""Render the original Dorm Village location scores. Python 3 + numpy + FFmpeg
with libmp3lame (or pip install numpy imageio-ffmpeg). No soundbanks, samples,
external MIDI or network access. Run from game/ with python scripts/music/compose.py.
"""
from pathlib import Path
import re
import shutil
import subprocess
import sys

import numpy as np

FF = shutil.which("ffmpeg")
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT = Path(__file__).resolve().parents[2] / "dist/audio/music"
SR = 44100
TAU = 2 * np.pi
R = np.random.default_rng
sin, exp = np.sin, np.exp


def midi(note):
    return (int(note[-1])+1)*12 + "C D EF G A B".index(note[0]) + note.count("#") - note.count("b")


def pitch(key):
    return 440*2**((key-69)/12)


def noise(rng, n, smooth=1):
    x = rng.standard_normal(n)
    if smooth > 1:
        x = np.convolve(x, np.ones(smooth)/np.sqrt(smooth), mode="same")
    return x


def voice(inst, key, length, rng):
    # Every oscillator starts from silence and rings across the loop boundary.
    sustain = inst in ("reed", "bow", "flute")
    tail = dict(box=1.15, rose=.48, wood=.34, bow=.38, nylon=.34, piano=1.06).get(inst, .16)
    t = np.arange(round(SR*(length+tail)))/SR
    f = pitch(key) * rng.uniform(.999, 1.001)
    p = TAU*f*t
    if sustain:
        # Vibrato that grows gently as the phrase settles.
        p += .00072*f*sin(TAU*rng.uniform(4.4, 5.4)*t)*(1-exp(-6*t))
    attack = .004
    if inst == "piano":
        # Soft hammer, a slowly beating pair of strings, then shorter, slightly
        # stretched upper partials. Bass strings keep ringing under the melody.
        attack = .011
        decay = .72 + .00094*f
        y = (.70*sin(p)+.30*sin(1.00145*p))*exp(-decay*t)
        y += .39*sin(2.001*p)*exp(-(decay+.9)*t)
        y += .18*sin(3.006*p)*exp(-(decay+2.1)*t)
        y += .068*sin(4.014*p)*exp(-(decay+4.3)*t)
        y += .019*noise(rng,len(t),17)*exp(-64*t)
    elif inst == "rose":
        y = sin(p + (.5*exp(-6*t)+.08)*sin(2.006*p)) + .2*sin(2*p)*exp(-7*t)
        y = y*exp(-1.37*t) + .077*sin(5.05*p)*exp(-14*t)
        attack = .009
    elif inst == "bass":
        # Finger on an upright string, slightly sharp on the initial pluck.
        p += .27*(1-exp(-27*t))
        y = (sin(p)+.46*sin(2.002*p)*exp(-4*t)+.19*sin(3*p)*exp(-8*t))*exp(-2.45*t)
        y += .071*noise(rng,len(t),40)*exp(-44*t)
        attack = .007
    elif inst == "groove":
        y = np.tanh(1.5*(sin(p)+.27*sin(2*p)*exp(-6*t)+.17*sin(3*p)*exp(-12*t)))*exp(-2.72*t)
    elif inst == "nylon":
        y = (sin(p)+.39*sin(2.002*p)*exp(-2*t)+.135*sin(3.006*p)+.05*sin(4.008*p))*exp(-2.96*t)
        y += .083*noise(rng,len(t),9)*exp(-75*t)
    elif inst == "wood":
        y = .98*sin(p)*exp(-5.3*t)+.24*sin(3.98*p)*exp(-19*t)+.078*sin(9.81*p)*exp(-49*t)
        y += .035*noise(rng,len(t),10)*exp(-72*t)
    elif inst == "box":
        # Tuned comb, short resonant tine and faint beating between tines.
        y = (sin(p)+.16*sin(1.003*p))*exp(-2.8*t)
        y += .22*sin(2.74*p)*exp(-7*t)+.07*sin(5.39*p)*exp(-18*t)
        attack = .003
    elif inst == "flute":
        y = sin(p)+.135*sin(2*p)+.055*sin(3*p)+.038*noise(rng,len(t),24)
        attack = .047
    elif inst == "reed":
        attack = .023
        y = sin(p)+.32*sin(2*p)+.31*sin(3*p)+.105*sin(4*p)+.06*sin(5*p)
        y = np.tanh(y*1.07)*(.82+.18*exp(-10*t))
    elif inst == "bow":
        attack = .145
        y = sum(sin(p*d + i*.6) + .29*sin(2*d*p) + .14*sin(3*d*p)
                for i,d in enumerate((.996,1.001,1.005)))/2.45
    else:
        raise ValueError(inst)
    release = np.clip(1-(t-length)/tail,0,1)
    return y * np.sin(np.minimum(1,t/attack)*np.pi/2)**2 * release**2


def drum(inst, rng):
    t = np.arange(round(.82*SR))/SR
    if inst == "kick":
        y = sin(TAU*56*t+10*(1-exp(-54*t)))*exp(-11*t)
        y += .1*noise(rng,len(t),11)*exp(-83*t)
    elif inst == "clap":
        y = 0
        for start in (0,.012,.027):
            u = t-start
            y += (u>=0)*(1-exp(-700*np.maximum(0,u)))*noise(rng,len(t),5)*exp(-30*u)
        y *= .44
    elif inst == "snare":
        y = .53*noise(rng,len(t),4)*exp(-23*t)+.69*sin(TAU*t*193)*exp(-26*t)
    elif inst == "rim":
        y = (sin(TAU*t*790)+.54*sin(TAU*t*1317)+.36*noise(rng,len(t),5))*exp(-54*t)
    elif inst == "tom":
        y = sin(TAU*t*127+6*(1-exp(-40*t)))*exp(-13*t)
    elif inst in ("brush","hat","open"):
        raw = noise(rng,len(t),2)
        y = (raw-np.convolve(raw,np.ones(9)/9,"same"))*exp(-t*dict(brush=11,hat=54,open=16)[inst])
        if inst == "brush":
            y *= 1-exp(-t*13)
    else:
        raise ValueError(inst)
    return y*np.minimum(1,t/.0018)*np.minimum(1,(.82-t)/.025)


class Score:
    def __init__(self, name, title, bpm, bars, beats, seed, swing=0):
        self.name,self.title,self.bpm,self.bars,self.beats=name,title,bpm,bars,beats
        self.sec,self.swing=60/bpm,swing
        self.n=round(self.sec*SR*beats*bars)
        self.mix=np.zeros((2,self.n))
        self.rng=R(seed)
        self.perc={}

    def add(self, beat, y, gain, pan, human=.006):
        i=round((beat*self.sec+self.rng.uniform(-human,human))*SR)%self.n
        a=y*gain*self.rng.uniform(.946,1.043)
        signal=np.sqrt(np.array([[1-pan],[1+pan]])*.5)*a
        size=min(len(y),self.n-i)
        self.mix[:,i:i+size]+=signal[:,:size]
        self.mix[:,:len(y)-size]+=signal[:,size:]

    def note(self, inst, at, key, beats, gain, pan=0):
        if isinstance(key,str): key=midi(key)
        self.add(at,voice(inst,key,beats*self.sec,self.rng),gain,pan)

    def chord(self, inst, at, chord, dur, gain, pan=0, spread=.021):
        for j,k in enumerate(chord):
            self.note(inst,at+spread*j,k,dur,gain,pan+(j-1.5)*.083)

    def drum(self, inst, at, gain, pan=0):
        key=(inst,int(self.rng.integers(4)))
        if key not in self.perc: self.perc[key]=drum(inst,self.rng)
        self.add(at,self.perc[key],gain,pan,.003)

    def tune(self, bar, phrase, inst, gain, pan=0, octave=0):
        notes=phrase.split()
        assert len(notes)==2*self.beats, phrase
        def start(i): return i*.5+(i%2)*self.swing
        for i,key in enumerate(notes):
            if key in (".","-"):continue
            j=i+1
            while j<len(notes) and notes[j]=="-":j+=1
            self.note(inst,bar*self.beats+start(i),midi(key)+12*octave,
                      (start(j)-start(i))*.92,gain*(.9 if i%2 else 1),pan)

    def shore(self):
        for c in (0,1):
            x=np.arange(self.n)/self.n
            surf=(.52+.29*sin(TAU*6*x+.26*c)+.14*sin(TAU*11*x+.68*c))
            surf*=.74+.25*sin(TAU*2*x+1)
            hiss=noise(self.rng,self.n,13)-.47*noise(self.rng,self.n,72)
            self.mix[c]+=hiss*surf*.016

    def render(self, wet, loudness, bitrate="160k"):
        # Circular convolution lets late reflections spill into the next downbeat.
        n=self.n
        data=self.mix
        mono=data.mean(axis=0)
        spectrum=np.fft.rfft(mono)
        for c in (0,1):
            time=np.arange(int(SR*1.22))/SR
            room=noise(self.rng,len(time),4)*exp(-5*time)*(time>.032)
            room/=np.linalg.norm(room)
            response=np.fft.irfft(spectrum*np.fft.rfft(room,n),n)
            data[c]+=wet*(response+.4*np.roll(mono,int(SR*(.076+.03*c))))
        data-=data.mean(axis=1)[:,None]
        # Smooth out the hardest attacks before matching the loudness of the village.
        data=np.tanh(data*(.235/np.std(data)))
        # A four-millisecond raised cosine suppresses codec-edge impulses.
        # This is shorter than the onset of a pluck and adds no silent samples.
        edge = np.sin(np.linspace(0,np.pi/2,round(.004*SR)))**2
        data[:,:len(edge)]*=edge
        data[:,-len(edge):]*=edge[::-1]
        def ff(args,pcm=None):
            return subprocess.run([FF,"-hide_banner","-nostats","-y",*args],
                input=pcm,capture_output=True,check=True)
        raw=["-f","f32le","-ar",str(SR),"-ac","2","-i","pipe:0"]
        meter=["-af","ebur128=peak=true","-f","null","-"]
        def measure(result):
            summary=result.stderr.decode().split("Summary:")[-1]
            return [float(re.search(label+r":\s+(-?[.\d]+)",summary)[1]) for label in ["I","Peak"]]
        pcm=lambda: data.T.astype("<f4").tobytes()
        before,peak=measure(ff(raw+meter,pcm()))
        data*=10**(min(loudness-before+.27,-6-peak)/20)
        dest=OUT/(self.name+".mp3")
        ff(raw+["-map_metadata","-1","-metadata","title="+self.title,"-metadata","album=도름마을",
                "-c:a","libmp3lame","-b:a",bitrate,"-write_xing","1",str(dest)],pcm())
        level,top=measure(ff(["-i",str(dest)]+meter))
        dec=np.frombuffer(ff(["-v","error","-i",str(dest),"-f","f32le","pipe:1"]).stdout,"<f4").reshape(-1,2)
        assert len(dec)==n and np.isfinite(dec).all() and top < -3
        seam=np.abs(dec[0]-dec[-1]).max()
        delta=np.std(np.diff(dec,axis=0))
        assert seam < delta, (self.name,seam,delta)
        print(f"{self.name}  {n/SR:.5f}s  {self.bpm} bpm  {level:.1f} LUFS  peak {top:.1f} dBFS  seam {seam:.5f} / rms diff {delta:.5f}",flush=True)


# Chords use a separate bass note and an upper voicing.
def harmony(text):
    return [[midi(token) for token in bar.split()] for bar in text.split("|")]


def melody(text):
    return [bar.strip() for bar in text.split("|")]


def cafe():
    m=Score("cafe-cream","크림빛 오후",80,16,4,109,.095)
    # F major. The answer to the first four bars lands a beat late.
    chords=harmony("""
    F2 A3 C4 E4 G4 | E2 G3 Bb3 D4 G4 | D2 F3 A3 C4 E4 | C2 A3 C4 E4 G4 |
    Bb1 A3 C4 D4 F4 | A1 G3 C4 E4 G4 | G1 F3 A3 Bb3 D4 | C2 E3 Bb3 D4 G4 |
    D2 C4 E4 F4 A4 | G1 B3 D4 F4 A4 | C2 Bb3 D4 E4 G4 | F2 A3 C4 Eb4 G4 |
    Bb1 A3 C4 D4 F4 | A1 G3 C4 F4 A4 | G1 F3 Bb3 D4 A4 | C2 E3 Bb3 D4 F4""")
    lead=melody("""
    . C5 A4 - . G4 A4 C5 | D5 - . Bb4 G4 - . . | . A4 C5 E5 D5 - C5 . | G4 - - . E4 G4 . . |
    . D5 C5 - A4 . F4 A4 | C5 - . G4 . A4 G4 E4 | F4 - A4 Bb4 D5 - . C5 | . G4 Bb4 - A4 G4 . . |
    F5 - E5 D5 . C5 A4 - | B4 . D5 F5 E5 D5 . B4 | G4 - . Bb4 D5 . E5 G5 | Eb5 - C5 . A4 - . . |
    D5 - . C5 A4 F4 . A4 | C5 E5 F5 - . E5 C5 . | Bb4 . D5 - A4 Bb4 G4 . | E4 - G4 . Bb4 G4 . .""")
    for i,(root,*chord) in enumerate(chords):
        t=4*i
        m.tune(i,lead[i],"rose",.30,.12)
        for b,d,v in ((0,1.24,.112),(1.59,.49,.081),(3.59,.33,.064)) if i%2==0 else ((.59,.75,.105),(2,.87,.089)):
            m.chord("rose",t+b,chord,d,v,-.27)
        for b,k,d,g in [(0,root,1.55,.36),(2,root+7,1.13,.26),(3.59,chords[(i+1)%16][0]-1,.31,.17)]:
            m.note("bass",t+b,k,d,g)
        for b in (1,3):
            m.drum("brush",t+b-.07,.09,.33)
            if i>3:m.drum("rim",t+b,.043,-.31)
        for b in (0,1.59,2,3.59):m.drum("hat",t+b,.029,-.26)
        if i in (3,7,11,15):
            m.note("nylon",t+2.59,chord[0]+12,.4,.12,-.45)
            m.note("nylon",t+3.59,chord[2]+12,.37,.115,-.45)
    m.render(.11,-21.3)


def field():
    m=Score("field-sun","햇살 응원단",120,24,4,182)
    # D major, a short rally, a lighter middle eight, then a higher reply.
    chords=harmony("""
    D2 A3 D4 F#4 | A1 A3 C#4 E4 | B1 B3 D4 F#4 | G1 G3 B3 D4 |
    D2 A3 D4 F#4 | E2 G3 B3 E4 | G1 G3 B3 D4 | A1 A3 C#4 E4 |
    B1 B3 D4 F#4 | F#2 A3 C#4 F#4 | G1 G3 B3 D4 | D2 A3 D4 F#4 |
    E2 G3 B3 E4 | B1 B3 D4 F#4 | G1 G3 B3 D4 | A1 G3 C#4 E4""")
    chords+=chords[:8]
    lead=melody("""
    D5 - . A4 B4 D5 . F#5 | E5 - C#5 . A4 - . . | B4 D5 F#5 - D5 B4 . A4 | G4 - B4 D5 - . . . |
    F#4 A4 D5 - . D5 E5 F#5 | G5 - F#5 E5 B4 - . . | D5 . B4 G4 . A4 B4 D5 | C#5 - E5 . A4 - . . |
    . F#4 B4 C#5 D5 - F#5 . | . E5 C#5 A4 C#5 - . . | B4 - A4 G4 . B4 D5 - | A4 . D5 E5 F#5 - . . |
    . B4 G4 A4 B4 E5 . G5 | F#5 - D5 B4 . A4 B4 . | G4 B4 D5 - F#5 E5 D5 B4 | A4 - C#5 E5 . . A4 . |
    F#5 - . D5 A4 D5 . F#5 | E5 - C#5 . A4 C#5 E5 . | D5 F#5 B5 - F#5 D5 . A4 | G4 - B4 D5 . B4 G4 . |
    A4 D5 F#5 - . D5 E5 F#5 | G5 . E5 B4 E5 - . . | B4 . D5 G5 . F#5 E5 D5 | E5 - C#5 . A4 . . .""")
    for i,(root,*chord) in enumerate(chords):
        t=i*4
        mid=8<=i<16
        m.tune(i,lead[i],"wood" if mid else "reed",.26 if mid else .202,.11)
        if not mid:m.tune(i,lead[i],"nylon",.109,-.12,-1)
        for b in ([0,2.5] if mid else [0,1.5,2.5]):
            m.drum("kick",t+b,.38)
        for b in (1,3):
            m.drum("snare",t+b,.161)
            m.drum("clap",t+b+.019,.105,.29)
        for x in range(8):
            m.drum("hat",t+x*.5,.035 if x%2 else .058,-.29)
        for b,k in ((0,root),(1.5,root+7),(2,root+12),(3.5,root+7)):
            m.note("bass",t+b,k,.53,.322 if b==0 else .25)
        for b in ((.5,2.5) if mid else (.5,1.5,2.5,3.5)):
            m.chord("nylon",t+b,chord,.28,.107,-.36,.014)
        if i%2==1:
            for j,k in enumerate(chord):m.note("wood",t+2.5+.5*j,k+12,.37,.162,.46)
        if i%8==7:
            for b in (2.75,3.25,3.5,3.75):m.drum("tom",t+b,.13,.19)
    m.render(.095,-20.15)


def gym():
    m=Score("gym-bounce","통통 체육관",112,20,4,214,.027)
    # A minor / Dorian. An extra four-bar break lets the drums answer the keys.
    chords=harmony("""
    A1 G3 B3 C4 E4 | D2 F#3 A3 C4 E4 | G1 G3 B3 D4 F#4 | C2 G3 B3 D4 E4 |
    A1 G3 B3 C4 E4 | D2 F#3 A3 C4 E4 | F2 A3 C4 E4 G4 | E2 G#3 B3 D4 E4 |
    F2 A3 C4 E4 G4 | G1 G3 B3 D4 E4 | E2 G3 B3 D4 E4 | A1 G3 B3 C4 E4 |
    F2 A3 C4 E4 G4 | D2 F#3 A3 C4 E4 | G1 G3 B3 D4 F#4 | E2 G#3 B3 D4 E4""")
    chords+=chords[:2]+chords[6:8]
    lead=melody("""
    . E5 . C5 E5 A4 . G4 | . F#4 A4 C5 . D5 - . | B4 . D5 . A4 B4 D5 . | . G4 E4 G4 C5 - . . |
    A4 . C5 E5 . B4 A4 . | F#4 A4 . C5 D5 F#5 . E5 | . C5 A4 . G4 C5 . A4 | B4 . G#4 B4 E5 . . . |
    C5 - . E5 G5 . E5 C5 | . B4 D5 . E5 - . D5 | . G4 B4 D5 . E5 B4 . | C5 - E5 . A5 G5 E5 . |
    . C5 E5 . G5 E5 . C5 | F#5 - E5 D5 . A4 C5 . | B4 D5 . G5 E5 . D5 B4 | . G#4 B4 E5 . . . . |
    . . . . . A4 C5 . | . . F#4 A4 C5 . . . | . E5 . C5 A4 G4 F4 . | B4 G#4 . E4 . G#4 B4 .""")
    for i,(root,*chord) in enumerate(chords):
        t=i*4
        m.tune(i,lead[i],"wood" if i<8 or i>=16 else "rose",.305,.1)
        for b in [0,1.75,2.5] if i%2==0 else [0,.75,2,3.5]:
            m.drum("kick",t+b,.462)
        for b in (1,3):
            m.drum("snare",t+b,.153)
            m.drum("clap",t+b+.019,.134,.23)
        for x in range(8):
            m.drum("open" if x==7 and i%2 else "hat",t+x*.5,.068 if x%2 else .039,-.29)
        for b,k,d in ((0,root,.58),(.75,root+12,.22),(1.5,root+7,.34),(2.5,root,.63),(3.5,root+12,.34)):
            m.note("groove",t+b,k,d,.37 if b in (0,2.5) else .254)
        for b in (.5,1.75,3.25) if i%2==0 else (.75,2.25):
            m.chord("rose" if i<8 else "nylon",t+b,chord,.182,.113,-.26,.007)
        if i%4==3:
            for j,b in enumerate((2.75,3.25,3.5,3.75)):
                m.drum("rim" if j%2 else "tom",t+b,.132,.31)
    m.render(.071,-20.25)


def cloud():
    m=Score("cloud-carousel","구름 회전목마",108,24,3,329)
    # A lilting Bb waltz. Each turn of the comb answers a low picked string.
    chords=harmony("""
    Bb2 F3 Bb3 D4 | A2 F3 A3 C4 | G2 G3 Bb3 D4 | D2 A3 D4 F4 |
    Eb2 G3 Bb3 Eb4 | Bb2 F3 Bb3 D4 | C2 G3 Bb3 Eb4 | F2 A3 C4 Eb4 |
    G2 G3 Bb3 D4 | D2 A3 D4 F4 | Eb2 G3 Bb3 Eb4 | Bb2 F3 Bb3 D4 |
    C2 G3 Bb3 Eb4 | G2 G3 Bb3 D4 | C2 G3 C4 E4 | F2 A3 C4 Eb4""")
    chords+=chords[:6]+[chords[7],chords[0]]
    lead=melody("""
    D5 F5 Bb5 - A5 F5 | C5 - . F5 A5 - | G5 D5 Bb4 - D5 G5 | F5 - D5 C5 A4 . |
    G4 Bb4 Eb5 G5 F5 Eb5 | D5 - F5 Bb5 . F5 | Eb5 D5 C5 - G5 - | A4 C5 F5 - . . |
    Bb4 D5 G5 Bb5 A5 G5 | A5 - F5 D5 . A4 | Bb4 Eb5 G5 - F5 Eb5 | F5 D5 Bb4 - . . |
    C5 Eb5 G5 - Bb5 G5 | D5 - G5 F5 D5 . | E5 G5 C6 - Bb5 G5 | A5 - F5 C5 . . |
    D5 F5 Bb5 - D6 Bb5 | A5 - F5 C5 . F5 | G5 D5 Bb4 D5 G5 Bb5 | A5 F5 D5 - C5 A4 |
    G4 Bb4 Eb5 - G5 Eb5 | D5 - F5 Bb5 . F5 | C5 Eb5 F5 A5 G5 F5 | Bb4 - D5 F5 . .""")
    for i,(root,*chord) in enumerate(chords):
        t=3*i
        m.tune(i,lead[i],"box",.189,.17)
        m.note("bass",t,root,.98,.253)
        for b in (1,2):m.chord("nylon",t+b,chord,.44,.085 if b==1 else .073,-.32)
        if 8<=i<16:m.chord("bow",t,chord,2.7,.043,-.16)
        if i%2:
            m.note("box",t+1.5,chord[0]+12,.58,.088,-.47)
            m.note("box",t+2.5,chord[2]+12,.61,.106,-.47)
        if i%4==0:m.drum("brush",t,.055,.38)
    m.render(.153,-21.4)


def sea():
    m=Score("sea-breeze","수평선의 바람",80,16,4,445)
    chords=harmony("""
    D2 A3 D4 E4 F#4 | A2 A3 C#4 E4 F#4 | B1 A3 B3 D4 F#4 | G2 A3 B3 D4 F#4 |
    E2 G3 B3 D4 F#4 | D2 A3 D4 E4 F#4 | G2 A3 B3 D4 G4 | A2 A3 B3 D4 E4 |
    B1 A3 B3 D4 F#4 | F#2 A3 C#4 E4 F#4 | G2 G3 B3 D4 F#4 | D2 A3 D4 E4 F#4 |
    E2 G3 B3 D4 F#4 | B1 A3 B3 D4 F#4 | G2 A3 B3 D4 F#4 | A2 A3 C#4 E4 B4""")
    lead=melody("""
    . . A4 D5 . F#5 E5 . | C#5 - . B4 . A4 . . | D5 . F#5 . B5 A5 F#5 . | . D5 B4 . A4 - . . |
    G4 . B4 D5 . F#5 . D5 | A4 D5 E5 . F#5 . E5 . | B4 . D5 G5 F#5 D5 . . | E5 . . D5 B4 A4 . . |
    F#5 - D5 . B4 - A4 . | C#5 - E5 - F#5 . . . | G5 - B4 . D5 E5 F#5 . | E5 . D5 - A4 . . . |
    . B4 D5 E5 . G5 F#5 D5 | B4 . A4 B4 . D5 F#5 . | G5 - F#5 D5 B4 - . . | C#5 . B4 A4 . E5 . .""")
    for i,(root,*chord) in enumerate(chords):
        t=4*i
        m.tune(i,lead[i],"flute" if 8<=i<12 else "wood",.166 if 8<=i<12 else .235,.10)
        m.note("bass",t,root,2.1,.219)
        m.chord("bow",t,chord,3.69,.044,-.12,.074)
        for j,n in enumerate((0,2,1,3,2)):
            m.note("nylon",t+[0,.5,1.5,2.5,3][j],chord[n],.87,.113,(-.5,.38)[j%2])
        if i%2==1:
            m.note("wood",t+2.5,chord[0]+12,1,.118,-.41)
            m.note("wood",t+3.5,chord[1]+12,.88,.12,-.41)
    m.shore()
    m.render(.179,-21.3)


def cove():
    # The music and the moving shore have independent volume controls.
    m=Score("moonlit-cove","달빛 포구",80,16,4,713)
    chords=harmony("""
    F2 C3 A3 E4 | E2 C3 G3 D4 | D2 A2 F3 C4 | C2 G2 F3 A3 |
    Bb2 F3 A3 D4 | A2 E3 G3 C4 | G2 D3 Bb3 F4 | C2 G2 Bb3 E4 |
    D2 A2 F3 C4 | A2 E3 A3 C4 | Bb2 F3 A3 D4 | A2 F3 A3 C4 |
    G2 D3 Bb3 F4 | A2 E3 G3 C4 | Bb2 F3 A3 D4 | C2 G2 Bb3 E4""")
    lead=melody("""
    . A4 C5 - G4 - A4 - | G4 - - . E4 G4 D5 - |
    C5 - A4 - - . F4 A4 | G4 - - - . . . . |
    . F4 A4 - D5 - C5 - | E5 - C5 - - . A4 G4 |
    Bb4 - - A4 G4 - D4 - | E4 - G4 - - - . . |
    A4 C5 F5 - - E5 D5 - | C5 - E5 - A4 - - . |
    . D5 F5 - A5 - G5 F5 | E5 - C5 - - . A4 - |
    Bb4 - D5 - A4 - G4 - | C5 - - G4 A4 - E4 - |
    . F4 A4 - D5 C5 A4 - | G4 - - . E4 - . .""")
    # Return to the opening interval after a higher, more open middle phrase.
    dynamics=(.88,.78,.83,.70,.84,.86,.77,.69,.93,.80,1,.83,.86,.76,.81,.65)
    for i,(root,low,mid,top) in enumerate(chords):
        t=4*i
        m.note("piano",t,root,3.45,.145,-.19)
        m.note("piano",t+.52,low,2.72,.083,-.13)
        m.note("piano",t+1.16,mid,2.10,.092,-.05)
        if i not in (3,7,15):
            m.note("piano",t+1.96,top,1.55,.065,.03)
            m.note("piano",t+3.02,mid,.84,.055,-.05)
        else:
            m.chord("piano",t+2.04,[mid,top],1.32,.062,.05,.068)
        m.tune(i,lead[i],"piano",.256*dynamics[i],.15)
    m.render(.24,-21.8,"128k")


if __name__=="__main__":
    songs={"cafe-cream":cafe,"field-sun":field,"gym-bounce":gym,"cloud-carousel":cloud,"sea-breeze":sea,"moonlit-cove":cove}
    for name in (sys.argv[1:] or songs):
        songs[name]()
