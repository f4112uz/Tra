# Voiceover

The narrator for the films is **George**, a British male voice from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M).
It is free, runs on an ordinary computer, and its Apache 2.0 licence allows commercial use.

```bash
pip install kokoro-onnx soundfile scipy      # Python 3.10 to 3.13
python voice.py example.txt example.wav      # the model (about 350 MB) downloads to models/ on first use
```

`example.txt` shows the script format: a start time in seconds, a bar, then the sentence.
Pauses come from the gaps between lines. Kokoro takes no acting directions, so shape the delivery with punctuation and timing.
