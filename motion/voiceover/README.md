# Voiceover

The narrator for the films is **George**, a British male voice from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M).
It is free, runs on an ordinary computer, and its Apache 2.0 licence allows commercial use.

```bash
pip install kokoro-onnx soundfile scipy      # Python 3.10 to 3.13
python voice.py example.txt example.wav      # the model (about 350 MB) downloads to models/ on first use
```

`example.txt` shows the script format: a start time in seconds, a bar, then the sentence.
Write `5.60-8.50 | ...` to give a line a latest end; it is read up to 15% faster if it needs to be.

To add him to a finished film, rebuild its soundtrack and remix. The picture is copied, not re-rendered:

```bash
python ../the-signal/tools/audio.py bed.wav -6           # the drive value is in each film's README
python narrate.py ../the-signal/final/the-signal.mp4 bed.wav ../the-signal/narration.txt ../the-signal/final/the-signal-narrated.mp4
```

The soundtrack dips under each line only as far as that line needs, and the result is levelled to -14 LUFS.

Pauses come from the gaps between lines. Kokoro takes no acting directions, so shape the delivery with punctuation and timing.
